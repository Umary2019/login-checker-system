import React from 'react';
import { Link } from 'react-router-dom';

function Home({ backendMode, backendStatus }) {
  return (
    <section className="home-layout">
      <div className="home-hero card glass-panel">
        <div className="home-copy">
          <p className="eyebrow">Cybersecurity learning lab</p>
          <h2>Authentication playground for red-team and blue-team scenarios.</h2>
          <p className="hero-text">
            Compare <strong>Vulnerable</strong> and <strong>Secure</strong> behavior in real time.
            Test account creation, login controls, and IDS visibility from one guided workspace.
          </p>

          <div className="hero-status">
            <span className="status-label">Active mode</span>
            <strong>{backendMode === 'secure' ? 'Secure' : 'Vulnerable'}</strong>
          </div>

          {backendStatus && <p className="backend-status">{backendStatus}</p>}

          <div className="button-grid hero-actions">
            <Link to="/register" className="btn">Create Account</Link>
            <Link to="/dashboard" className="btn btn-ghost">Open Dashboard</Link>
          </div>
        </div>

        <div className="hero-metrics">
          <article>
            <span>Mode switch</span>
            <strong>Instant</strong>
            <p>Toggle security posture from the navbar and compare responses side by side.</p>
          </article>
          <article>
            <span>Attack simulation</span>
            <strong>Hands-on</strong>
            <p>Run normal and malicious payloads to inspect acceptance, failure, and IDS blocking.</p>
          </article>
          <article>
            <span>Role testing</span>
            <strong>Admin vs Staff</strong>
            <p>Verify access boundaries, session behavior, and visibility rules in dashboards.</p>
          </article>
        </div>
      </div>

      <section className="info-strip card glass-panel home-strip">
        <div>
          <span className="strip-label">What to test</span>
          <p>Normal login, invalid login, and suspicious payloads such as SQL injection attempts.</p>
        </div>
        <div>
          <span className="strip-label">What you will see</span>
          <p>Successful access, rejection, or a blocked request with IDS logging in secure mode.</p>
        </div>
      </section>
    </section>
  );
}

export default Home;
