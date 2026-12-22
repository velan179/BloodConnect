import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5006';

export default function App() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    patientName: '',
    hospitalName: '',
    bloodGroup: 'O+',
    unitsRequired: 1,
    urgency: 'Urgent',
  });

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_URL}/api/requests`);
      setRequests(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback('');
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/requests`, form);
      setFeedback(response.data.message);
      setForm({
        patientName: '',
        hospitalName: '',
        bloodGroup: 'O+',
        unitsRequired: 1,
        urgency: 'Urgent',
      });
      await loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="layout">
      <div className="card">
        <span className="badge">Experiment 06 • Full-Stack Axios + Express</span>
        <h2 style={{ marginBottom: '6px' }}>Submit Blood Request</h2>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
          Submits React form data via Axios to Express API and saves it in MongoDB.
        </p>

        {feedback && <div className="alert-ok">{feedback}</div>}
        {error && <div className="alert-err">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="patientName">Patient Name</label>
            <input
              id="patientName"
              type="text"
              required
              value={form.patientName}
              onChange={(e) => setForm({ ...form, patientName: e.target.value })}
              placeholder="e.g., Suresh Babu"
            />
          </div>

          <div className="field">
            <label htmlFor="hospitalName">Hospital Name</label>
            <input
              id="hospitalName"
              type="text"
              required
              value={form.hospitalName}
              onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
              placeholder="e.g., Kauvery Hospital, Chennai"
            />
          </div>

          <div className="field">
            <label htmlFor="bloodGroup">Blood Group</label>
            <select
              id="bloodGroup"
              value={form.bloodGroup}
              onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            >
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="unitsRequired">Units Required</label>
            <input
              id="unitsRequired"
              type="number"
              min="1"
              max="10"
              required
              value={form.unitsRequired}
              onChange={(e) => setForm({ ...form, unitsRequired: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="urgency">Urgency Level</label>
            <select
              id="urgency"
              value={form.urgency}
              onChange={(e) => setForm({ ...form, urgency: e.target.value })}
            >
              <option value="Normal">Normal</option>
              <option value="Urgent">Urgent</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit to MongoDB'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '6px' }}>Live MongoDB Blood Requests ({requests.length})</h2>
        <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
          Dynamically retrieved from Express API (<code>GET /api/requests</code>).
        </p>

        {loading ? (
          <p>Loading records from MongoDB...</p>
        ) : requests.length === 0 ? (
          <p>No requests stored yet.</p>
        ) : (
          requests.map((reqItem) => (
            <div className="request-item" key={reqItem._id}>
              <div className="request-top">
                <strong>{reqItem.patientName}</strong>
                <span className="group-pill">{reqItem.bloodGroup}</span>
              </div>
              <div style={{ fontSize: '13px', color: '#475569' }}>
                <div>Hospital: {reqItem.hospitalName}</div>
                <div>
                  Units: {reqItem.unitsRequired} • Urgency: <strong>{reqItem.urgency}</strong>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
