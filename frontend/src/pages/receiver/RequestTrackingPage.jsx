import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Flag, Phone } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import apiClient from '../../api/client';
import { useSocket } from '../../context/SocketContext';

export default function RequestTrackingPage() {
  const { lastLiveEventAt } = useSocket();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    try {
      const res = await apiClient.get('/requests');
      setRequests(res.data?.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests, lastLiveEventAt]);

  const handleStatusChange = async (id, status) => {
    setFeedback('');
    setError('');
    try {
      const res = await apiClient.put(`/requests/${id}/status`, { status });
      setFeedback(res.data?.message || 'Status updated.');
      loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReportDonor = async (donorUserId) => {
    const reason = window.prompt('Briefly describe the issue with this account (min 3 chars):');
    if (!reason || reason.trim().length < 3) return;
    try {
      const res = await apiClient.post('/reports', {
        reportedUserId: donorUserId,
        reason: reason.trim(),
      });
      setFeedback(res.data?.message || 'Report submitted.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Emergency Request Tracking"
      subtitle="Monitor donor responses, contact unlocked accepted donors, and update request status"
    >
      <div className="space-y-6">
        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            {feedback}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading requests...</p>
        ) : requests.length === 0 ? (
          <div className="card py-12 text-center">
            <Activity className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-base font-semibold text-slate-800">
              You have not created any blood requests yet.
            </p>
            <Link to="/receiver/create-request" className="btn-primary mt-4">
              Create Emergency Request
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((req) => {
              const progressPct = Math.min(
                100,
                Math.round(((req.unitsFulfilled || 0) / (req.unitsRequired || 1)) * 100)
              );

              return (
                <div key={req._id} className="card space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <BloodGroupBadge group={req.bloodGroup} />
                        <span className="text-xs font-semibold text-slate-600">
                          {req.bloodComponent}
                        </span>
                        <StatusBadge status={req.urgency} />
                        <StatusBadge status={req.status} />
                      </div>
                      <h2 className="text-lg font-bold text-slate-900">{req.hospitalName}</h2>
                      <p className="text-xs text-slate-500">
                        {req.hospitalAddress} · Created {new Date(req.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/receiver/donor-map?requestId=${req._id}`}
                        className="btn-secondary text-xs"
                      >
                        View Donor Map
                      </Link>
                      <select
                        value={req.status}
                        onChange={(e) => handleStatusChange(req._id, e.target.value)}
                        aria-label="Update request status"
                        className="input-field w-44 py-2 text-xs"
                      >
                        <option value="open">Open</option>
                        <option value="matching">Matching</option>
                        <option value="partially_fulfilled">Partially Fulfilled</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                  {/* Units Fulfillment Bar */}
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-600 mb-1.5">
                      <span>
                        Units Committed: {req.unitsFulfilled || 0} / {req.unitsRequired}
                      </span>
                      <span>
                        Notified Donors: {req.notifiedDonorIds?.length || 0} (Radius:{' '}
                        {req.effectiveRadius} km)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Donor Responses */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Donor Responses ({req.donorResponses?.length || 0})
                    </h3>
                    {(!req.donorResponses || req.donorResponses.length === 0) ? (
                      <p className="mt-2 text-xs text-slate-500">
                        Awaiting donor responses. Real-time updates appear automatically here.
                      </p>
                    ) : (
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        {req.donorResponses.map((resp, idx) => (
                          <div
                            key={`${resp.donorUserId}-${idx}`}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-slate-900">
                                  {resp.donorName}
                                </span>
                                <StatusBadge status={resp.status} />
                              </div>
                              <p className="mt-0.5 text-xs text-slate-500">
                                Distance: ~{resp.approximateDistanceKm || '?'} km ·{' '}
                                {new Date(resp.respondedAt).toLocaleTimeString()}
                              </p>
                              {resp.donorPhone && (
                                <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                  <Phone className="h-3 w-3" />
                                  {resp.donorPhone}
                                </p>
                              )}
                            </div>

                            {resp.status === 'accepted' && resp.donorUserId && (
                              <button
                                type="button"
                                onClick={() => handleReportDonor(resp.donorUserId)}
                                title="Report issue with account"
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-medical-red"
                              >
                                <Flag className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
