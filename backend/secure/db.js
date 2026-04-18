const mysql = require('mysql2/promise');
const localStore = require('../shared/localStore');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'login_checker',
  waitForConnections: true,
  connectionLimit: 10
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

async function executeFallback(sql, params) {
  const normalizedSql = sql.trim().toLowerCase();

  if (normalizedSql === 'select id from users where username = ? limit 1') {
    const [username] = params;
    const user = localStore.findByUsername(username);
    return [user ? [{ id: user.id }] : []];
  }

  if (normalizedSql.startsWith('insert into users')) {
    const [username, password, role] = params;
    const inserted = localStore.insertUser({ username, password, role });
    return [{ insertId: inserted.id, affectedRows: 1 }];
  }

  if (normalizedSql === 'select id, username, password, role from users where username = ? and role = ? limit 1') {
    const [username, role] = params;
    const user = localStore.findByUsernameAndRole(username, role);
    return [user ? [user] : []];
  }

  if (normalizedSql === 'select id, username, role from users') {
    return [localStore.getUsers().map((user) => ({ id: user.id, username: user.username, role: user.role }))];
  }

  throw new Error(`Unsupported fallback query: ${sql}`);
}

async function execute(sql, params = []) {
  if (useFallbackStore) {
    return executeFallback(sql, params);
  }

  try {
    return await pool.execute(sql, params);
  } catch (error) {
    if (isConnectionError(error)) {
      useFallbackStore = true;
      return executeFallback(sql, params);
    }

    throw error;
  }
}

module.exports = { execute };
