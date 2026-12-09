import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Droplets,
  History,
  MapPin,
  ToggleRight,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function DonorDashboardPage() {
  const { user, donorProfile, setDonorProfile } = useAuth();
  const { unreadCount, lastLiveEventAt } = useSocket();

  const [nearbyData, setNearbyData] = useState({ requiresLocation: false, requests: [] });
  const [historyCount, setHistoryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingAvail, setUpdatingAvail] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      const [profileRes, nearbyRes, historyRes] = await Promise.all([
        apiClient.get('/donors/profile'),
        apiClient.get('/donors/nearby-requests?radiusKm=25'),
        apiClient.get('/donors/history'),
      ]);
      if (profileRes.data?.data?.profile) {
        setDonorProfile(profileRes.data.data.profile);
      }
      setNearbyData(nearbyRes.data?.data || { requiresLocation: false, requests: [] });
      setHistoryCount((historyRes.data?.data?.donations || []).length);
    } catch (_err) {
      // Errors handled gracefully
    } finally {
      setLoading(false);
    }
  }, [setDonorProfile]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, lastLiveEventAt]);

  const handleToggleAvailability = async (nextState) => {
    setUpdatingAvail(true);
    setActionMessage('');
    try {
      const res = await apiClient.put('/donors/availability', { availability: nextState });
      setDonorProfile(res.data.data);
      setActionMessage(`Availability updated to "${nextState}".`);
    } catch (err) {
      setActionMessage(err.message);
    } finally {
      setUpdatingAvail(false);
    }
  };

  const handleRespond = async (requestId, decision) => {
    try {
      const res = await apiClient.post(`/donors/requests/${requestId}/respond`, { decision });
      setActionMessage(res.data?.message || 'Response submitted.');
      loadDashboard();
    } catch (err) {
      setActionMessage(err.message);
    }
  };

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Donor'}`}
      subtitle="Monitor nearby emergency requests and manage your donation readiness"
    >
      <div className="space-y-6">
        {actionMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {actionMessage}
          </div>
        )}

        {nearbyData.requiresLocation && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
              <div>
                <p className="font-semibold">Location Permission Needed for Matching</p>
                <p className="text-xs text-orange-800">
                  Enable consent-based location sharing in your Donor Profile to see nearby
                  emergency requests.
                </p>
              </div>
            </div>
            <Link to="/donor/profile" className="btn-primary text-xs">
              Update Location
            </Link>
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Blood Group</span>
              <Droplets className="h-4 w-4 text-medical-red" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                {donorProfile?.bloodGroup || '--'}
              </span>
              <StatusBadge status={donorProfile?.verificationStatus || 'pending'} />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Availability Status</span>
              <ToggleRight className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <StatusBadge status={donorProfile?.availability || 'available'} />
              <button
                type="button"
                disabled={updatingAvail}
                onClick={() =>
                  handleToggleAvailability(
                    donorProfile?.availability === 'available' ? 'unavailable' : 'available'
                  )
                }
                className="text-xs font-semibold text-medical-red hover:underline"
              >
                {donorProfile?.availability === 'available' ? 'Set Unavailable' : 'Go Available'}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Nearby Compatible Alerts</span>
              <MapPin className="h-4 w-4 text-medical-red" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {loading ? '...' : nearbyData.requests?.length || 0}
            </p>
            <Link
              to="/donor/nearby-requests"
              className="mt-1 inline-block text-xs font-semibold text-medical-red hover:underline"
            >
              View all requests →
            </Link>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Unread Alerts / Commitments</span>
              <Bell className="h-4 w-4 text-orange-500" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {unreadCount} <span className="text-sm font-medium text-slate-400">/ {historyCount}</span>
            </p>
            <Link
              to="/donor/notifications"
              className="mt-1 inline-block text-xs font-semibold text-medical-red hover:underline"
            >
              Open notifications →
            </Link>
          </div>
        </div>

        {/* Nearby Emergency Blood Requests Preview */}
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Nearby Emergency Blood Requests</h2>
              <p className="text-xs text-slate-500">
                Filtered automatically for blood component compatibility with {donorProfile?.bloodGroup}.
              </p>
            </div>
            <Link to="/donor/nearby-requests" className="btn-secondary text-xs">
              Full List &amp; Filters
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading nearby requests...</p>
          ) : nearbyData.requests?.length === 0 ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                No active compatible emergency requests nearby right now.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Keep your availability active to receive instant Socket.IO alerts when someone nearby needs help.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {nearbyData.requests.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <BloodGroupBadge group={req.bloodGroup} />
                      <span className="text-xs font-semibold text-slate-700">
                        {req.bloodComponentLabel}
                      </span>
                      <StatusBadge status={req.urgency} />
                      <span className="text-xs font-medium text-slate-500">
                        ~{req.approximateDistanceKm} km away
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{req.hospitalName}</p>
                    <p className="text-xs text-slate-500">
                      {req.hospitalAddress} · Needed: {req.unitsFulfilled}/{req.unitsRequired} units
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {req.myResponse ? (
                      <StatusBadge status={req.myResponse} />
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRespond(req.id, 'accepted')}
                          className="btn-success text-xs"
                        >
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRespond(req.id, 'rejected')}
                          className="btn-secondary text-xs"
                        >
                          Decline
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/donor/availability" className="btn-secondary text-xs">
            <ToggleRight className="h-4 w-4 text-medical-red" />
            Manage Availability
          </Link>
          <Link to="/donor/history" className="btn-secondary text-xs">
            <History className="h-4 w-4 text-medical-red" />
            View Donation History
          </Link>
        </div>

        <MedicalDisclaimerBanner compact />
      </div>
    </DashboardLayout>
  );
}
