import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5008';

export default function App() {
  const [hospitals, setHospitals] = useState([]);
  const [viewMode, setViewMode] = useState('table');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHospitals = async (simulateError = false) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_URL}/api/hospitals`, {
        params: simulateError ? { simulateError: 'true' } : {},
      });
      setHospitals(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load MongoDB records.');
      setHospitals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  return (
    <div className="page">
      <div className="card">
        <div className="header-row">
          <div>
            <span className="badge">Experiment 08 • MongoDB + React Data Display</span>
            <h2>Verified Hospitals & Blood Bank Inventory</h2>
          </div>

          <div className="btn-group">
            <button
              type="button"
              className={`btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table View
            </button>
            <button
              type="button"
              className={`btn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => setViewMode('card')}
            >
              Card View
            </button>
            <button type="button" className="btn" onClick={() => fetchHospitals(false)}>
              Reload Data
            </button>
            <button type="button" className="btn" onClick={() => fetchHospitals(true)}>
              Test Error State
            </button>
          </div>
        </div>

        {loading && (
          <div className="loading-box">Loading hospital records from MongoDB...</div>
        )}

        {!loading && error && (
          <div className="error-box">
            <strong>Error Fetching Data:</strong> {error}
          </div>
        )}

        {!loading && !error && hospitals.length === 0 && (
          <p>No hospital records found in MongoDB.</p>
        )}

        {!loading && !error && hospitals.length > 0 && viewMode === 'table' && (
          <table>
            <thead>
              <tr>
                <th>Hospital Name</th>
                <th>City</th>
                <th>Phone</th>
                <th>O+ Units</th>
                <th>O- Units</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((h) => (
                <tr key={h._id}>
                  <td>
                    <strong>{h.name}</strong>
                  </td>
                  <td>{h.city}</td>
                  <td>{h.phone}</td>
                  <td>{h.availableUnitsOPlus}</td>
                  <td>{h.availableUnitsONeg}</td>
                  <td>
                    <span className="pill-green">
                      {h.verified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!loading && !error && hospitals.length > 0 && viewMode === 'card' && (
          <div className="grid">
            {hospitals.map((h) => (
              <div className="hospital-card" key={h._id}>
                <div style={{ marginBottom: '8px' }}>
                  <strong>{h.name}</strong>
                </div>
                <div style={{ fontSize: '13px', color: '#475569' }}>
                  <div>City: {h.city}</div>
                  <div>Phone: {h.phone}</div>
                  <div>
                    Stock: O+ ({h.availableUnitsOPlus} units), O- ({h.availableUnitsONeg} units)
                  </div>
                </div>
                <div style={{ marginTop: '10px' }}>
                  <span className="pill-green">
                    {h.bloodBankAvailable ? 'Blood Bank Active' : 'No Blood Bank'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
