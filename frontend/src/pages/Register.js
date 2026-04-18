import React, { useState } from 'react';
import { registerUser } from '../services/api';

function Register() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'staff'
  });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const response = await registerUser(formData);
      setMessage(response.data.message || 'Registration successful');
      setFormData({ username: '', password: '', role: 'staff' });
    } catch (error) {
      setMessage(error.response?.data?.message || error.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <section className="register-layout">
      <article className="card glass-panel register-info">
        <p className="eyebrow">Account setup</p>
        <h2>Register a new user identity</h2>
        <p>
          Usernames are unique across all roles. If a username exists, registration will be blocked
          for both admin and staff.
        </p>
        <ul className="register-list">
          <li>Choose <strong>admin</strong> for user management access.</li>
          <li>Choose <strong>staff</strong> for limited dashboard access.</li>
          <li>Switch backend mode to compare vulnerable vs secure behavior.</li>
        </ul>
      </article>

      <article className="card form-shell glass-panel register-form-shell">
        <div className="section-heading">
          <p className="eyebrow">Create account</p>
          <h2>Registration form</h2>
        </div>
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <select name="role" value={formData.role} onChange={handleChange}>
            <option value="admin">admin</option>
            <option value="staff">staff</option>
          </select>
          <button type="submit" className="btn">Register</button>
        </form>
        {message && <p className="feedback">{message}</p>}
      </article>
    </section>
  );
}

export default Register;
