import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const STACK_DETAILS = [
  { name: 'MongoDB', role: 'NoSQL Document Database' },
  { name: 'Express.js', role: 'Backend REST API Framework' },
  { name: 'React.js', role: 'Frontend User Interface' },
  { name: 'Node.js', role: 'JavaScript Server Runtime' },
];

export default function App() {
  const [backendData, setBackendData] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBackendMessage = async () => {
    setLoading(true);
    setError('');
    try {
      const [msgRes, healthRes] = await Promise.all([
        fetch(`${API_URL}/api/message`),
        fetch(`${API_URL}/api/health`),
      ]);

      if (!msgRes.ok || !healthRes.ok) {
        throw new Error('Failed to fetch data from Express backend.');
      }

      const msgJson = await msgRes.json();
      const healthJson = await healthRes.json();

      setBackendData(msgJson.data);
      setHealth(healthJson);
    } catch (err) {
      setError(err.message || 'Unable to connect to Express backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackendMessage();
  }, []);

  return (
    <div className="container">
      <div className="card">
        <span className="badge">Experiment 01 • MERN Stack</span>
        <h1>Introduction to MERN Stack</h1>
        <p className="subtitle">
          Demonstrating MongoDB, Express.js, React.js, and Node.js working together in an
          independent BloodConnect lab application.
        </p>

        {loading && <p>Connecting to Express backend and MongoDB...</p>}

        {error && (
          <div className="error-box">
            <strong>Connection Error:</strong> {error}
          </div>
        )}

        {!loading && !error && backendData && (
          <div className="message-box">
            <h2>{backendData.title}</h2>
            <p>{backendData.message}</p>
            <div className="meta">
              <div>
                <strong>MongoDB Status:</strong> {health?.databaseState} (DB: {backendData.database})
              </div>
              <div>
                <strong>Backend API:</strong> {API_URL}/api/message
              </div>
              <div>
                <strong>Server Timestamp:</strong> {new Date(backendData.serverTime).toLocaleString()}
              </div>
            </div>
          </div>
        )}

        <h3>MERN Stack Architecture</h3>
        <div className="stack-grid">
          {STACK_DETAILS.map((item) => (
            <div className="stack-item" key={item.name}>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </div>
          ))}
        </div>

        <button className="btn" onClick={fetchBackendMessage} type="button">
          Refresh Message from Backend
        </button>
      </div>
    </div>
  );
}
