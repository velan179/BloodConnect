import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5009';

export default function App() {
  const [donors, setDonors] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [available, setAvailable] = useState('');
  const [sortBy, setSortBy] = useState('donationsCount');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = useCallback(async () => {
    const [donorsRes, analyticsRes] = await Promise.all([
      axios.get(`${API_URL}/api/donors`, {
        params: { search, bloodGroup, available, sortBy, order, page, limit: 5 },
      }),
      axios.get(`${API_URL}/api/donors/analytics`),
    ]);
    setDonors(donorsRes.data.data || []);
    setPagination(donorsRes.data.pagination || { page: 1, totalPages: 1, total: 0 });
    setAnalytics(analyticsRes.data.data || []);
  }, [search, bloodGroup, available, sortBy, order, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleAvailable = async (donor) => {
    await axios.put(`${API_URL}/api/donors/${donor._id}`, {
      available: !donor.available,
    });
    setStatusMsg(`Updated availability for ${donor.name}.`);
    loadData();
  };

  const handleDelete = async (donor) => {
    await axios.delete(`${API_URL}/api/donors/${donor._id}`);
    setStatusMsg(`Deleted record for ${donor.name}.`);
    loadData();
  };

  return (
    <div className="page">
      <div className="card">
        <span className="badge">Experiment 09 • Advanced MongoDB Operations</span>
        <h2>Aggregation Analytics by Blood Group</h2>
        <div className="agg-grid">
          {analytics.map((item) => (
            <div className="agg-box" key={item.bloodGroup}>
              <strong style={{ color: '#dc2626', fontSize: '18px' }}>{item.bloodGroup}</strong>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}>
                Donors: <strong>{item.donorCount}</strong> ({item.availableCount} avail)
              </div>
              <div style={{ fontSize: '12px', color: '#475569' }}>
                Total Donations: <strong>{item.totalDonations}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Filter, Search, Sort, Paginate, Update & Delete</h2>

        {statusMsg && (
          <div style={{ marginTop: '10px', color: '#166534', fontSize: '13px', fontWeight: 600 }}>
            {statusMsg}
          </div>
        )}

        <div className="filters">
          <input
            className="input"
            type="text"
            placeholder="Search name or city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="select"
            value={bloodGroup}
            onChange={(e) => {
              setBloodGroup(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Blood Groups</option>
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
          <select
            className="select"
            value={available}
            onChange={(e) => {
              setAvailable(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Status</option>
            <option value="true">Available Only</option>
            <option value="false">Unavailable Only</option>
          </select>
          <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="donationsCount">Sort by Donations</option>
            <option value="name">Sort by Name</option>
            <option value="city">Sort by City</option>
          </select>
          <select className="select" value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Blood Group</th>
              <th>City</th>
              <th>Donations</th>
              <th>Status</th>
              <th>Actions (Update / Delete)</th>
            </tr>
          </thead>
          <tbody>
            {donors.map((d) => (
              <tr key={d._id}>
                <td>
                  <strong>{d.name}</strong>
                </td>
                <td>{d.bloodGroup}</td>
                <td>{d.city}</td>
                <td>{d.donationsCount}</td>
                <td>{d.available ? 'Available' : 'Unavailable'}</td>
                <td>
                  <button
                    type="button"
                    className="btn-sm"
                    onClick={() => handleToggleAvailable(d)}
                  >
                    Toggle Status
                  </button>
                  <button
                    type="button"
                    className="btn-sm btn-danger"
                    onClick={() => handleDelete(d)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pagination">
          <span>
            Showing page <strong>{pagination.page}</strong> of{' '}
            <strong>{pagination.totalPages}</strong> (Total matching: {pagination.total})
          </span>
          <div>
            <button
              type="button"
              className="btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
