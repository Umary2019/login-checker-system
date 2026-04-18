import React from 'react';
import { Link } from 'react-router-dom';

function Navbar({ backendMode, onModeChange }) {
  return (
    <header className="navbar">
      <Link to="/" className="brand-block">
        <span className="brand-mark">LC</span>
        <div>
          <h1>LOGIN CHECKER SYSTEM</h1>
          <p>Interactive security training environment</p>
        </div>
      </Link>

      <div className="nav-links">
        <Link to="/register">Register</Link>
        <Link to="/login/admin">Admin Login</Link>
        <Link to="/login/staff">Staff Login</Link>
        <Link to="/dashboard">Dashboard</Link>
      </div>
      <div className="toggle-group">
        <button
          type="button"
          className={backendMode === 'vulnerable' ? 'mode-pill active' : 'mode-pill'}
          onClick={() => onModeChange('vulnerable')}
        >
          Vulnerable
        </button>
        <button
          type="button"
          className={backendMode === 'secure' ? 'mode-pill active' : 'mode-pill'}
          onClick={() => onModeChange('secure')}
        >
          Secure
        </button>
      </div>
    </header>
  );
}

export default Navbar;
