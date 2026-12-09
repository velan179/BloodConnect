import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MapPin, RefreshCw, X } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import { useSocket } from '../../context/SocketContext';

export default function NearbyRequestsPage() {
  const { lastLiveEventAt } = useSocket();
  const [radiusKm, setRadiusKm] = useState(25);
  const [data, setData] = useState({ requiresLocation: false, requests: [] });
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get(`/donors/nearby-requests?radiusKm=${radiusKm}`);
      setData(res.data?.data || { requiresLocation: false, requests: [] });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [radiusKm]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests, lastLiveEventAt]);

  const handleRespond = async (requestId, decision) => {
    setSubmittingId(requestId);
    setFeedback('');
    setError('');
    try {
      const res = await apiClient.post(`/donors/requests/${requestId}/respond`, { decision });
      setFeedback(res.data?.message || 'Response recorded.');
      fetchRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Nearby Emergency Blood Requests"
      subtitle="Requests matched to your blood component compatibility and approximate distance"
    >
      <div className="space-y-6">
        <div className="card flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-semibold text-slate-700" htmlFor="donor-radius">
              Search Radius:
            </label>
            <select
              id="donor-radius"
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="input-field w-36 py-2"
            >
              <option value={5}>Within 5 km</option>
              <option value={10}>Within 10 km</option>
              <option value={20}>Within 20 km</option>
              <option value={25}>Within 25 km</option>
              <option value={50}>Within 50 km</option>
            </select>
          </div>
          <button type="button" onClick={fetchRequests} className="btn-secondary text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh List
          </button>
        </div>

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

        {data.requiresLocation ? (
          <div className="card text-center py-10">
            <MapPin className="mx-auto h-10 w-10 text-medical-red" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">Location Sharing Not Enabled</h2>
            <p className="mt-1 text-sm text-slate-600">
              Please enable location consent and set your location in your Donor Profile first.
            </p>
            <Link to="/donor/profile" className="btn-primary mt-5">
              Go to Donor Profile
            </Link>
          </div>
        ) : loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Searching for compatible nearby requests...
          </p>
        ) : data.requests?.length === 0 ? (
          <div className="card py-12 text-center">
            <p className="text-base font-semibold text-slate-800">
              No compatible emergency requests within {radiusKm} km.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try increasing the search radius above or check back soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {data.requests.map((req) => (
              <div
                key={req.id}
                className="card flex flex-col justify-between gap-4 md:flex-row md:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <BloodGroupBadge group={req.bloodGroup} />
                    <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {req.bloodComponentLabel}
                    </span>
                    <StatusBadge status={req.urgency} />
                    <StatusBadge status={req.status} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{req.hospitalName}</h3>
                  <p className="text-xs text-slate-600">{req.hospitalAddress}</p>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-500">
                    <span>Approximate Distance: ~{req.approximateDistanceKm} km</span>
                    <span>
                      Units Needed: {req.unitsFulfilled}/{req.unitsRequired} fulfilled
                    </span>
                    <span>Posted: {new Date(req.createdAt).toLocaleString()}</span>
                  </div>
                  {req.notes && (
                    <p className="mt-1 text-xs italic text-slate-500">Note: {req.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {req.myResponse ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Your Response:</span>
                      <StatusBadge status={req.myResponse} />
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={submittingId === req.id}
                        onClick={() => handleRespond(req.id, 'accepted')}
                        className="btn-success text-xs"
                      >
                        <Check className="h-4 w-4" />
                        Accept Request
                      </button>
                      <button
                        type="button"
                        disabled={submittingId === req.id}
                        onClick={() => handleRespond(req.id, 'rejected')}
                        className="btn-secondary text-xs"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <MedicalDisclaimerBanner compact />
      </div>
    </DashboardLayout>
  );
}
