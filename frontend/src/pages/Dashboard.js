import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchLogs, fetchUsers } from '../services/api';

function Dashboard({ backendMode, backendStatus }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState('');

  const sessionUser = JSON.parse(localStorage.getItem('sessionUser') || 'null');
  const isAdmin = sessionUser?.role === 'admin';

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    } else {
      setUsers([]);
    }

    if (backendMode === 'secure') {
      loadLogs();
    }
  }, [backendMode, isAdmin]);

  const loadUsers = async () => {
    try {
      const response = await fetchUsers();
      setUsers(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load users');
    }
  };

  const loadLogs = async () => {
    try {
      const response = await fetchLogs();
      setLogs(response.data.logs || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load IDS logs');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sessionUser');
    navigate('/');
  };

  return (
    <section className="dashboard-layout">
      <div className="dashboard-hero card glass-panel">
        <div>
          <p className="eyebrow">Workspace</p>
          <h2>Live security dashboard</h2>
        </div>
        <div className="dashboard-badge">
          <span className="status-label">Mode</span>
          <strong>{backendMode === 'secure' ? 'Secure' : 'Vulnerable'}</strong>
        </div>
      </div>

      {backendStatus && <div className="card glass-panel backend-status-banner">{backendStatus}</div>}

      <section className="card glass-panel">
        <div className="dashboard-action-row">
          <div>
            <p className="eyebrow">Session</p>
            <h3>{sessionUser ? 'Active account' : 'No active account'}</h3>
          </div>
          <div className="dashboard-action-buttons">
            {sessionUser ? (
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            ) : (
              <>
                <Link to="/login/admin" className="btn btn-secondary">Login as Admin</Link>
                <Link to="/login/staff" className="btn btn-secondary">Login as Staff</Link>
              </>
            )}
          </div>
        </div>

        {sessionUser ? (
          <p className="mode-text">
            Welcome <strong>{sessionUser.username}</strong>. You are logged in as{' '}
            <strong>{sessionUser.role}</strong>.
          </p>
        ) : (
          <p className="mode-text">No active session. Login first to personalize this view.</p>
        )}

        <p className="dashboard-note">
          Switch modes from the top bar to compare vulnerable and secure responses.
        </p>

        <div className="dashboard-panel-grid">
          <div className="dashboard-panel">
            <h3>Registered Users</h3>
            {isAdmin ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Username</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.username}</td>
                        <td>{user.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="access-note">Only admin can view registered users.</p>
            )}
          </div>

          <div className="dashboard-panel">
            <h3>Role Permissions</h3>
            <ul className="permission-list">
              <li><strong>Admin:</strong> Can view all registered users and access security insights.</li>
              <li><strong>Staff:</strong> Can log in and monitor session status, but cannot view user records.</li>
              <li><strong>Mode switch:</strong> Applies globally and updates API behavior live.</li>
            </ul>
          </div>
        </div>

        {backendMode === 'secure' && (
          <>
            <h3>IDS Logs</h3>
            <div className="logs-box">
              {logs.length === 0 ? (
                <p>No IDS events yet.</p>
              ) : (
                logs.map((entry, index) => <p key={`${entry}-${index}`}>{entry}</p>)
              )}
            </div>
          </>
        )}

        {message && <p className="feedback">{message}</p>}
      </section>
    </section>
  );
}

export default Dashboard;
