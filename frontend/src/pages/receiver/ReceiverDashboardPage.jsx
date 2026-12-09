import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Bell, CheckCircle2, MapPin, PlusCircle, Search } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function ReceiverDashboardPage() {
  const { user } = useAuth();
  const { unreadCount, lastLiveEventAt, notifications } = useSocket();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = useCallback(async () => {
    try {
      const res = await apiClient.get('/requests');
      setRequests(res.data?.data || []);
    } catch (_err) {
      // Handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests, lastLiveEventAt]);

  const activeRequests = requests.filter((r) =>
    ['open', 'matching', 'partially_fulfilled'].includes(r.status)
  );
  const fulfilledCount = requests.filter((r) => r.status === 'fulfilled').length;
  const acceptedResponsesCount = requests.reduce(
    (sum, r) => sum + (r.donorResponses || []).filter((d) => d.status === 'accepted').length,
    0
  );

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Receiver'}`}
      subtitle="Create emergency blood requests, search nearby compatible donors, and track responses live"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-red-50/60 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Need Blood Urgently?</h2>
            <p className="text-sm text-slate-600">
              Create an emergency request to automatically notify nearby compatible donors in real time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/receiver/create-request" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Blood Request
            </Link>
            <Link to="/receiver/find-donors" className="btn-secondary">
              <Search className="h-4 w-4" />
              Find Nearby Donors
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Active Requests</span>
              <Activity className="h-4 w-4 text-medical-red" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {loading ? '...' : activeRequests.length}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Donor Acceptances</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {loading ? '...' : acceptedResponsesCount}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Fulfilled Requests</span>
              <MapPin className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {loading ? '...' : fulfilledCount}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Unread Notifications</span>
              <Bell className="h-4 w-4 text-orange-500" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{unreadCount}</p>
          </div>
        </div>

        {/* Active Requests & Recent Notifications */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">Active Emergency Requests</h2>
              <Link to="/receiver/tracking" className="text-xs font-semibold text-medical-red hover:underline">
                Track All →
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-sm text-slate-500">Loading requests...</p>
            ) : activeRequests.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No active emergency blood requests. Create one above if needed.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {activeRequests.slice(0, 4).map((req) => (
                  <div key={req._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <BloodGroupBadge group={req.bloodGroup} />
                        <span className="font-semibold text-slate-900">{req.hospitalName}</span>
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Units: {req.unitsFulfilled}/{req.unitsRequired} · Search radius: {req.effectiveRadius} km
                        {req.radiusAutoExpanded ? ' (auto-expanded)' : ''}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/receiver/donor-map?requestId=${req._id}`}
                        className="btn-secondary text-xs"
                      >
                        Donor Map
                      </Link>
                      <Link to="/receiver/tracking" className="btn-primary text-xs">
                        Track
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">
              Recent Live Updates
            </h2>
            {notifications.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Donor response notifications will appear here in real time.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {notifications.slice(0, 5).map((n) => (
                  <div key={n._id || n.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-xs font-bold text-slate-900">{n.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <MedicalDisclaimerBanner compact />
      </div>
    </DashboardLayout>
  );
}
