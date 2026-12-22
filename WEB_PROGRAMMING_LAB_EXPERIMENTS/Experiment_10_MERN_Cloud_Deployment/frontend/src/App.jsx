import { useEffect, useState } from 'react';
import axios from 'axios';

// In production single-origin mode, relative '/api' works; otherwise uses VITE_API_URL
const API_BASE = import.meta.env.VITE_API_URL || '';

export default function App() {
  const [health, setHealth] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      axios.get(`${API_BASE}/api/health`),
      axios.get(`${API_BASE}/api/deployment-status`),
    ])
      .then(([healthRes, statusRes]) => {
        setHealth(healthRes.data);
        setItems(statusRes.data.data || []);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="page">
      <div className="card">
        <span className="badge">Experiment 10 • MERN Cloud Deployment Build</span>
        <h2>Production Build & Deployment Verification</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginTop: '6px' }}>
          Serving built React production bundle (<code>dist/</code>) with Express, Helmet, CORS,
          and MongoDB readiness checks.
        </p>

        {error && (
          <p style={{ color: '#b91c1c', marginTop: '14px' }}>Error: {error}</p>
        )}

        {health && (
          <div className="health-box" style={{ marginTop: '16px' }}>
            <strong>Environment:</strong> {health.environment} •{' '}
            <strong>Database:</strong> {health.database} •{' '}
            <strong>Uptime:</strong> {health.uptimeSeconds}s
          </div>
        )}

        <div className="status-grid">
          {items.map((item) => (
            <div className="item" key={item._id}>
              <strong>{item.component}</strong>
              <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                Target Cloud: {item.platform}
              </div>
              <span className="pill">{item.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
