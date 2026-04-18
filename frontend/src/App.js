import React, { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import LoginAdmin from './pages/LoginAdmin';
import LoginStaff from './pages/LoginStaff';
import Dashboard from './pages/Dashboard';
import { pingBackend, setBackendMode } from './services/api';

function App() {
  const [backendMode, setBackendModeState] = useState(() => localStorage.getItem('backendMode') || 'vulnerable');
  const [backendStatus, setBackendStatus] = useState('');

  useEffect(() => {
    setBackendMode(backendMode);
    setBackendStatus('Switching mode...');

    pingBackend(backendMode)
      .then(() => {
        setBackendStatus(`${backendMode === 'secure' ? 'Secure' : 'Vulnerable'} mode is active and ready.`);
      })
      .catch(() => {
        setBackendStatus(`${backendMode === 'secure' ? 'Secure' : 'Vulnerable'} mode selected, but the backend did not respond.`);
      });
  }, [backendMode]);

  const handleModeChange = (mode) => {
    setBackendModeState(mode);
  };

  return (
    <div className="app-shell">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <Navbar backendMode={backendMode} onModeChange={handleModeChange} />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home backendMode={backendMode} backendStatus={backendStatus} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login/admin" element={<LoginAdmin />} />
          <Route path="/login/staff" element={<LoginStaff />} />
          <Route path="/dashboard" element={<Dashboard backendMode={backendMode} backendStatus={backendStatus} />} />
        </Routes>
      </main>
      <footer className="footer">
        <p>Login Checker System for cybersecurity learning and demonstration.</p>
      </footer>
    </div>
  );
}

export default App;
