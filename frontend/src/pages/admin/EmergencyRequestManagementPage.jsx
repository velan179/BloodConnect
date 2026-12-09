import { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import apiClient from '../../api/client';

export default function EmergencyRequestManagementPage() {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/requests', {
        params: { status: statusFilter || undefined },
      });
      setRequests(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await apiClient.put(`/requests/${id}/status`, { status });
      setFeedback(res.data?.message || 'Status updated.');
      loadRequests();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Emergency Request Management"
      subtitle="Monitor and oversee all active and historical emergency blood requests"
    >
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-48 py-2 text-xs"
          >
            <option value="">All Request Statuses</option>
            <option value="open">Open</option>
            <option value="matching">Matching</option>
            <option value="partially_fulfilled">Partially Fulfilled</option>
            <option value="fulfilled">Fulfilled</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <span className="text-xs text-slate-500">Total: {requests.length}</span>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading requests...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Receiver</th>
                  <th className="px-4 py-3">Blood Group</th>
                  <th className="px-4 py-3">Hospital</th>
                  <th className="px-4 py-3">Units</th>
                  <th className="px-4 py-3">Urgency</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{r.receiverId?.name}</div>
                      <div className="text-xs text-slate-500">{r.receiverId?.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <BloodGroupBadge group={r.bloodGroup} />
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-800">
                      {r.hospitalName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {r.unitsFulfilled || 0}/{r.unitsRequired}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.urgency} />
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={r.status}
                        onChange={(e) => handleStatusChange(r._id, e.target.value)}
                        className="input-field w-40 py-1.5 text-xs"
                      >
                        <option value="open">Open</option>
                        <option value="matching">Matching</option>
                        <option value="partially_fulfilled">Partially Fulfilled</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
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
