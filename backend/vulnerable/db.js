const mysql = require('mysql2');
const localStore = require('../shared/localStore');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'login_checker'
});

let useFallbackStore = false;

function isConnectionError(error) {
  return Boolean(
    error &&
    (error.code === 'ECONNREFUSED' ||
      error.code === 'PROTOCOL_CONNECTION_LOST' ||
      error.code === 'ER_ACCESS_DENIED_ERROR' ||
      error.code === 'ENOTFOUND')
  );
}

function parseInsertedValues(sql) {
  const match = sql.match(/VALUES\s*\('([^']*)',\s*'([^']*)',\s*'([^']*)'\)/i);
  if (!match) {
    return null;
  }

  return {
    username: match[1],
    password: match[2],
    role: match[3]
  };
}

function executeFallbackQuery(sql, callback) {
  const trimmedSql = sql.trim();

  if (/^select\s+id\s+from\s+users\s+where\s+username\s*=\s*'([^']*)'\s+limit\s+1/i.test(trimmedSql)) {
    const usernameMatch = trimmedSql.match(/^select\s+id\s+from\s+users\s+where\s+username\s*=\s*'([^']*)'\s+limit\s+1/i);
    const user = usernameMatch ? localStore.findByUsername(usernameMatch[1]) : null;
    return callback(null, user ? [{ id: user.id }] : []);
  }

  if (/^insert\s+into\s+users/i.test(trimmedSql)) {
    const values = parseInsertedValues(trimmedSql);
    if (!values) {
      return callback(new Error('Unable to parse fallback INSERT statement'));
    }

    const inserted = localStore.insertUser(values);
    return callback(null, { insertId: inserted.id, affectedRows: 1 });
  }

  if (/^select\s+\*\s+from\s+users/i.test(trimmedSql)) {
    const users = localStore.getUsers();
    const roleMatch = trimmedSql.match(/role\s*=\s*'([^']+)'/i);
    const role = roleMatch ? roleMatch[1] : null;

    if (/or\s*'1'\s*=\s*'1'/i.test(trimmedSql)) {
      const bypassUsers = role ? users.filter((user) => user.role === role) : users;
      return callback(null, bypassUsers.slice(0, 1));
    }

    const exactMatch = trimmedSql.match(
      /username\s*=\s*'([^']*)'\s*and\s*password\s*=\s*'([^']*)'\s*and\s*role\s*=\s*'([^']*)'/i
    );

    if (!exactMatch) {
      return callback(null, []);
    }

    const user = localStore.findByUsernamePasswordRole(exactMatch[1], exactMatch[2], exactMatch[3]);
    return callback(null, user ? [user] : []);
  }

  if (/^select\s+id,\s*username,\s*password,\s*role\s+from\s+users/i.test(trimmedSql)) {
    return callback(null, localStore.getUsers());
  }

  return callback(new Error(`Unsupported fallback query: ${trimmedSql}`));
}

function query(sql, callback) {
  if (useFallbackStore) {
    return process.nextTick(() => executeFallbackQuery(sql, callback));
  }

  db.query(sql, (error, rows) => {
    if (error && isConnectionError(error)) {
      useFallbackStore = true;
      return executeFallbackQuery(sql, callback);
    }

    return callback(error, rows);
  });
}

db.connect((err) => {
  if (err) {
    useFallbackStore = true;
    console.error('Vulnerable DB connection failed:', err.message);
    return;
  }
  console.log('Vulnerable backend connected to MySQL');
});

module.exports = { query };
