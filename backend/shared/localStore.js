const fs = require('fs');
const path = require('path');

const dataFilePath = path.join(__dirname, 'users.json');

function ensureDataFile() {
  if (!fs.existsSync(dataFilePath)) {
    fs.writeFileSync(dataFilePath, JSON.stringify({ users: [], nextId: 1 }, null, 2), 'utf8');
  }
}

function readState() {
  ensureDataFile();

  try {
    const raw = fs.readFileSync(dataFilePath, 'utf8');
    const parsed = JSON.parse(raw);

    if (!parsed.users || !Array.isArray(parsed.users)) {
      return { users: [], nextId: 1 };
    }

    return {
      users: parsed.users,
      nextId: typeof parsed.nextId === 'number' ? parsed.nextId : parsed.users.length + 1
    };
  } catch (error) {
    return { users: [], nextId: 1 };
  }
}

function writeState(state) {
  fs.writeFileSync(dataFilePath, JSON.stringify(state, null, 2), 'utf8');
}

function insertUser(user) {
  const state = readState();
  const newUser = {
    id: state.nextId,
    username: user.username,
    password: user.password,
    role: user.role
  };

  state.users.push(newUser);
  state.nextId += 1;
  writeState(state);

  return newUser;
}

function getUsers() {
  const state = readState();
  return state.users;
}

function findByUsernameAndRole(username, role) {
  const state = readState();
  return state.users.find((user) => user.username === username && user.role === role) || null;
}

function findByUsername(username) {
  const state = readState();
  return state.users.find((user) => user.username === username) || null;
}

function findByUsernamePasswordRole(username, password, role) {
  const state = readState();
  return (
    state.users.find(
      (user) => user.username === username && user.password === password && user.role === role
    ) || null
  );
}

module.exports = {
  dataFilePath,
  insertUser,
  getUsers,
  findByUsername,
  findByUsernameAndRole,
  findByUsernamePasswordRole
};