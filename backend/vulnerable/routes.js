const express = require('express');
const db = require('./db');

const router = express.Router();

router.post('/register', (req, res) => {
  const { username, password, role } = req.body;

  const checkQuery = `SELECT id FROM users WHERE username = '${username}' LIMIT 1`;

  db.query(checkQuery, (checkErr, checkRows) => {
    if (checkErr) {
      return res.status(500).json({ error: checkErr.message });
    }

    if (checkRows.length > 0) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    // UNSAFE: Direct string concatenation allows attacker-controlled SQL fragments.
    // Example attack value: username = "admin' -- " can break query logic.
    const query = `INSERT INTO users (username, password, role) VALUES ('${username}', '${password}', '${role}')`;

    db.query(query, (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ message: 'Username already exists' });
        }

        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'User registered (vulnerable mode)', userId: result.insertId });
    });
  });
});

router.post('/login/admin', (req, res) => {
  const { username, password } = req.body;

  // UNSAFE: This query is fully built from user input and can be injected.
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}' AND role = 'admin'`;

  db.query(query, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }
    res.json({ message: 'Admin login successful (vulnerable mode)', user: rows[0] });
  });
});

router.post('/login/staff', (req, res) => {
  const { username, password } = req.body;

  // UNSAFE: Attackers can inject operators like OR to bypass authentication.
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}' AND role = 'staff'`;

  db.query(query, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid staff credentials' });
    }
    res.json({ message: 'Staff login successful (vulnerable mode)', user: rows[0] });
  });
});

router.get('/users', (req, res) => {
  const role = (req.headers['x-user-role'] || '').toString().toLowerCase();
  if (role !== 'admin') {
    return res.status(403).json({ message: 'Only admin can view registered users' });
  }

  const query = 'SELECT id, username, password, role FROM users';

  db.query(query, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

module.exports = router;
