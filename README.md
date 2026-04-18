# LOGIN CHECKER SYSTEM

Educational mini project for cybersecurity learning with two backends:

- Vulnerable backend (`backend/vulnerable`) to demonstrate SQL Injection risks
- Secure backend (`backend/secure`) to demonstrate secure coding + IDS simulation

## Tech Stack

- Frontend: React, React Router, Axios, CSS
- Backend: Node.js + Express
- Database: MySQL (`mysql2`)
- Security (secure backend only): `bcrypt` + IDS logging

## Project Structure

```text
Login-Checker/
  frontend/
  backend/
    vulnerable/
    secure/
  database/
    schema.sql
```

## 1) Database Setup

1. Start MySQL server
2. Run:

```sql
SOURCE database/schema.sql;
```

Or copy/paste the SQL from `database/schema.sql`.

## 2) Install Dependencies

### Vulnerable backend

```bash
cd backend/vulnerable
npm install
```

### Secure backend

```bash
cd ../secure
npm install
```

### Frontend

```bash
cd ../../frontend
npm install
```

## 3) Environment Variables (optional)

By default both backends use:

- `DB_HOST=localhost`
- `DB_USER=root`
- `DB_PASSWORD=`
- `DB_NAME=login_checker`

Set your shell variables before running if needed.

## 4) Run the Apps

Open 3 terminals:

### Terminal A - Vulnerable backend (port 3001)

```bash
cd backend/vulnerable
npm start
```

### Terminal B - Secure backend (port 3002)

```bash
cd backend/secure
npm start
```

### Terminal C - Frontend (port 3000)

```bash
cd frontend
npm start
```

## 5) API Endpoints

Both backends:

- `POST /register`
- `POST /login/admin`
- `POST /login/staff`
- `GET /users`

Secure backend only:

- `GET /logs`

## 6) Educational Notes

### Vulnerable backend

`backend/vulnerable/routes.js` intentionally uses unsafe SQL string concatenation.

Unsafe pattern example:

```js
const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
```

Why unsafe:

- Attackers can inject SQL fragments (`' OR '1'='1`) into inputs
- Query logic can be changed by user-controlled data
- Plain-text passwords are exposed if DB is leaked

### Secure backend

`backend/secure/routes.js` and `backend/secure/ids.js` implement protections:

- Input handling (trim + neutralization)
- IDS detection for suspicious SQL patterns
- Request blocking on suspicious payloads
- Logging to `backend/secure/logs/ids_log.txt`
- Prepared statements (`?`) to avoid query injection
- Password hashing with `bcrypt`

## 7) Testing Scenarios

1. Normal login
- Register valid user
- Login with correct credentials
- Expected: Success in both backends

2. Invalid login
- Wrong password
- Expected: `Invalid ... credentials`

3. Suspicious input (secure mode)
- Try username: `admin' OR '1'='1`
- Expected in secure backend:
  - Blocked request message
  - Event added to IDS log

4. Suspicious input (vulnerable mode)
- Try same payload
- Expected in vulnerable backend:
  - No IDS block
  - No IDS log

## 8) SIWES Report Pointers

You can explain:

- Difference between raw SQL concatenation and prepared statements
- Why plain passwords are dangerous
- How hashing and IDS improve security posture
- How input filtering complements SQL parameterization
