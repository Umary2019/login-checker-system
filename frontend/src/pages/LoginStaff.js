import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginStaff } from '../services/api';

function LoginStaff() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const response = await loginStaff(formData);
      localStorage.setItem('sessionUser', JSON.stringify(response.data.user));
      setMessage('Login success');
      navigate('/dashboard');
    } catch (error) {
      const apiMessage = error.response?.data?.message || 'Login failure';
      setMessage(apiMessage);
    }
  };

  return (
    <section className="card form-shell glass-panel">
      <div className="section-heading">
        <p className="eyebrow">Access control</p>
        <h2>Staff login</h2>
        <p>Authenticate with staff credentials.</p>
      </div>
      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          name="username"
          placeholder="Staff username"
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
        <button type="submit" className="btn">Login as Staff</button>
      </form>
      {message && <p className="feedback">{message}</p>}
    </section>
  );
}

export default LoginStaff;
