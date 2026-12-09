import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Lock, MapPin, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import DonorMatchMap from '../../components/maps/DonorMatchMap';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import { useSocket } from '../../context/SocketContext';
import { SEARCH_RADII_KM } from '../../utils/constants';

export default function DonorMapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { lastLiveEventAt } = useSocket();

  const [requests, setRequests] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(
    searchParams.get('requestId') || ''
  );
  const [radiusKm, setRadiusKm] = useState(5);
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/requests')
      .then((res) => {
        const list = res.data?.data || [];
        setRequests(list);
        if (!selectedRequestId && list.length > 0) {
          setSelectedRequestId(list[0]._id);
          setRadiusKm(list[0].effectiveRadius || 5);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedRequestId]);

  const fetchMatchedDonors = useCallback(async (reqId, customRadius) => {
    if (!reqId) return;
    setError('');
    try {
      const res = await apiClient.get(`/requests/${reqId}/donors`, {
        params: customRadius ? { radiusKm: customRadius, autoExpand: 'false' } : {},
      });
      setMatchData(res.data?.data || null);
      if (res.data?.data?.effectiveRadius && !customRadius) {
        setRadiusKm(res.data.data.effectiveRadius);
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (selectedRequestId) {
      fetchMatchedDonors(selectedRequestId);
    }
  }, [selectedRequestId, fetchMatchedDonors, lastLiveEventAt]);

  const handleRequestChange = (id) => {
    setSelectedRequestId(id);
    setSearchParams({ requestId: id });
  };

  const handleManualRadiusChange = (nextRadius) => {
    setRadiusKm(nextRadius);
    if (selectedRequestId) {
      fetchMatchedDonors(selectedRequestId, nextRadius);
    }
  };

  return (
    <DashboardLayout
      title="Interactive Donor Map"
      subtitle="Visualize hospital target, search radius, and privacy-protected donor zones"
    >
      <div className="space-y-6">
        {location.state?.createdMessage && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
            {location.state.createdMessage}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading your requests...</p>
        ) : requests.length === 0 ? (
          <div className="card py-12 text-center">
            <MapPin className="mx-auto h-10 w-10 text-medical-red" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">No Blood Requests Yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Create an emergency blood request to view matched nearby donors on the interactive map.
            </p>
            <Link to="/receiver/create-request" className="btn-primary mt-5">
              Create Blood Request
            </Link>
          </div>
        ) : (
          <>
            <div className="card flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <label className="label-text text-xs">Select Blood Request</label>
                  <select
                    value={selectedRequestId}
                    onChange={(e) => handleRequestChange(e.target.value)}
                    className="input-field py-2 text-xs sm:text-sm"
                  >
                    {requests.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.bloodGroup} ({r.bloodComponent}) — {r.hospitalName} [{r.status}]
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label-text text-xs">Adjust Search Radius</label>
                  <select
                    value={radiusKm}
                    onChange={(e) => handleManualRadiusChange(Number(e.target.value))}
                    className="input-field py-2 text-xs sm:text-sm"
                  >
                    {SEARCH_RADII_KM.map((r) => (
                      <option key={r} value={r}>
                        {r} km
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fetchMatchedDonors(selectedRequestId, radiusKm)}
                className="btn-secondary text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh Map
              </button>
            </div>

            {matchData && (
              <>
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2 card p-3">
                    <DonorMatchMap
                      hospitalCoordinates={matchData.hospitalCoordinates}
                      hospitalName={matchData.hospitalName}
                      radiusKm={matchData.effectiveRadius}
                      donors={matchData.donors}
                      heightClass="h-[430px]"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-emerald-600" />
                        Donor markers show approximate privacy-offset zones (~400m), never exact home addresses.
                      </span>
                      <span>
                        Compatible groups: {matchData.compatibleBloodGroups.join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="card space-y-3 overflow-y-auto max-h-[490px]">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="text-base font-bold text-slate-900">
                        Matched Donors ({matchData.totalMatched})
                      </h2>
                      <p className="text-xs text-slate-500">
                        Radius: {matchData.effectiveRadius} km
                        {matchData.radiusAutoExpanded ? ' (auto-expanded)' : ''}
                      </p>
                    </div>

                    {matchData.donors.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">
                        No donors matched within {matchData.effectiveRadius} km. Try expanding the radius above.
                      </p>
                    ) : (
                      matchData.donors.map((d) => (
                        <div
                          key={d.donorProfileId}
                          className="rounded-xl border border-slate-200 bg-medical-bg p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <BloodGroupBadge group={d.bloodGroup} />
                            <StatusBadge status={d.hasAccepted ? 'accepted' : d.availability} />
                          </div>
                          <p className="text-sm font-bold text-slate-900">{d.name}</p>
                          <p className="text-xs text-slate-600">
                            Distance: ~{d.approximateDistanceKm} km away
                          </p>
                          {d.phone ? (
                            <p className="text-xs font-semibold text-emerald-700">
                              Contact: {d.phone}
                            </p>
                          ) : (
                            <p className="text-[11px] text-slate-400">
                              Phone hidden until donor accepts
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        <MedicalDisclaimerBanner compact />
      </div>
    </DashboardLayout>
  );
}
