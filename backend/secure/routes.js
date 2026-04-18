const express = require('express');
const fs = require('fs');
const bcrypt = require('bcrypt');
const db = require('./db');
const { detectSQLInjection, logIDSEvent, logFilePath } = require('./ids');

const router = express.Router();
const SALT_ROUNDS = 10;

function sanitizeInput(input) {
  if (typeof input !== 'string') {
    return '';
  }

  // Trim and neutralize characters often used in injection payload crafting.
  return input.trim().replace(/["'`;]/g, '');
}

function checkForAttack(req, fields) {
  const ip = req.ip || req.socket.remoteAddress;

  for (const field of fields) {
    if (detectSQLInjection(field)) {
      logIDSEvent(ip, 'Suspicious input detected', field);
      return true;
    }
  }

  return false;
}

router.post('/register', async (req, res) => {
  try {
    const rawUsername = req.body.username;
    const rawPassword = req.body.password;
    const rawRole = req.body.role;

    if (checkForAttack(req, [rawUsername, rawPassword, rawRole])) {
      return res.status(400).json({ message: 'Request blocked: suspicious input detected' });
    }

    const username = sanitizeInput(rawUsername);
    const password = sanitizeInput(rawPassword);
    const role = sanitizeInput(rawRole);

    if (!username || !password || !['admin', 'staff'].includes(role)) {
      return res.status(400).json({ message: 'Invalid registration input' });
    }

    const duplicateCheckSql = 'SELECT id FROM users WHERE username = ? LIMIT 1';
    const [existingUsers] = await db.execute(duplicateCheckSql, [username]);

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const sql = 'INSERT INTO users (username, password, role) VALUES (?, ?, ?)';
    const [result] = await db.execute(sql, [username, hashedPassword, role]);

    res.json({ message: 'User registered (secure mode)', userId: result.insertId });
  } catch (error) {
    if (error && error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username already exists' });
    }

    res.status(500).json({ error: error.message });
  }
});

router.post('/login/admin', async (req, res) => {
  try {
    const rawUsername = req.body.username;
    const rawPassword = req.body.password;

    if (checkForAttack(req, [rawUsername, rawPassword])) {
      return res.status(400).json({ message: 'Request blocked: suspicious input detected' });
    }

    const username = sanitizeInput(rawUsername);
    const password = sanitizeInput(rawPassword);

    const sql = 'SELECT id, username, password, role FROM users WHERE username = ? AND role = ? LIMIT 1';
    const [rows] = await db.execute(sql, [username, 'admin']);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }

    res.json({
      message: 'Admin login successful (secure mode)',
      user: { id: user.id, username: user.username, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login/staff', async (req, res) => {
  try {
    const rawUsername = req.body.username;
    const rawPassword = req.body.password;

    if (checkForAttack(req, [rawUsername, rawPassword])) {
      return res.status(400).json({ message: 'Request blocked: suspicious input detected' });
    }

    const username = sanitizeInput(rawUsername);
    const password = sanitizeInput(rawPassword);

    const sql = 'SELECT id, username, password, role FROM users WHERE username = ? AND role = ? LIMIT 1';
    const [rows] = await db.execute(sql, [username, 'staff']);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid staff credentials' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid staff credentials' });
    }

    res.json({
      message: 'Staff login successful (secure mode)',
      user: { id: user.id, username: user.username, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const role = (req.headers['x-user-role'] || '').toString().toLowerCase();
    if (role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can view registered users' });
    }

    const sql = 'SELECT id, username, role FROM users';
    const [rows] = await db.execute(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/logs', (req, res) => {
  try {
    if (!fs.existsSync(logFilePath)) {
      return res.json({ logs: [] });
    }

    const content = fs.readFileSync(logFilePath, 'utf8');
    const logs = content.split('\n').filter(Boolean);
    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
