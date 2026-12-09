import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import apiClient from '../../api/client';

export default function RequestHistoryPage() {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/requests')
      .then((res) => setRequests(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    statusFilter === 'all' ? requests : requests.filter((r) => r.status === statusFilter);

  return (
    <DashboardLayout
      title="Blood Request History"
      subtitle="Archive of all previous and active emergency blood requests"
    >
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">Filter by Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-44 py-2 text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="matching">Matching</option>
              <option value="partially_fulfilled">Partially Fulfilled</option>
              <option value="fulfilled">Fulfilled</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <Link to="/receiver/create-request" className="btn-primary text-xs">
            New Blood Request
          </Link>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading request history...</p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No requests match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Blood Group</th>
                  <th className="px-4 py-3">Component</th>
                  <th className="px-4 py-3">Hospital</th>
                  <th className="px-4 py-3">Units</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <BloodGroupBadge group={r.bloodGroup} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{r.bloodComponent}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{r.hospitalName}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {r.unitsFulfilled || 0}/{r.unitsRequired}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/receiver/donor-map?requestId=${r._id}`}
                        className="text-xs font-semibold text-medical-red hover:underline"
                      >
                        View Map
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
