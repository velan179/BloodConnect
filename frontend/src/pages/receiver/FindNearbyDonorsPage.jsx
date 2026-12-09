import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import HospitalPickerMap from '../../components/maps/HospitalPickerMap';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import { BLOOD_COMPONENTS, BLOOD_GROUPS, SEARCH_RADII_KM } from '../../utils/constants';

export default function FindNearbyDonorsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [bloodComponent, setBloodComponent] = useState('PRBC');
  const [radiusKm, setRadiusKm] = useState(5);
  const [autoExpand, setAutoExpand] = useState(true);
  const [coordinates, setCoordinates] = useState([77.6212, 12.9295]);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/public/hospitals')
      .then((res) => setHospitals(res.data?.data || []))
      .catch(() => {});
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/requests/search-donors', {
        params: {
          bloodGroup,
          bloodComponent,
          lng: coordinates[0],
          lat: coordinates[1],
          radiusKm,
          autoExpand,
        },
      });
      setResult(res.data?.data || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Find Nearby Potential Donors"
      subtitle="Preview compatible available donors around a hospital location before or during an emergency"
    >
      <div className="space-y-6">
        <form onSubmit={handleSearch} className="card space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="label-text">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="input-field"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Blood Component</label>
              <select
                value={bloodComponent}
                onChange={(e) => setBloodComponent(e.target.value)}
                className="input-field"
              >
                {BLOOD_COMPONENTS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Search Radius (km)</label>
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="input-field"
              >
                {SEARCH_RADII_KM.map((r) => (
                  <option key={r} value={r}>
                    {r} km
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Verified Hospital Center</label>
              <select
                onChange={(e) => {
                  const found = hospitals.find((h) => h._id === e.target.value);
                  if (found?.location?.coordinates) {
                    setCoordinates(found.location.coordinates);
                  }
                }}
                className="input-field"
              >
                <option value="">Click map or select hospital</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <HospitalPickerMap
            coordinates={coordinates}
            onChange={setCoordinates}
            popupLabel="Search Center"
            heightClass="h-60"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={autoExpand}
                onChange={(e) => setAutoExpand(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-medical-red focus:ring-medical-red"
              />
              Auto-expand radius (5 → 10 → 20 km) if fewer than 3 donors found
            </label>
            <button type="submit" disabled={loading} className="btn-primary">
              <Search className="h-4 w-4" />
              {loading ? 'Searching...' : 'Search Nearby Donors'}
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {result.totalMatched} Compatible Donor(s) Found
                </h2>
                <p className="text-xs text-slate-500">
                  Compatible donor groups for {bloodGroup} ({result.bloodComponentLabel}):{' '}
                  <span className="font-semibold text-slate-700">
                    {result.compatibleBloodGroups.join(', ')}
                  </span>{' '}
                  · Effective radius: {result.effectiveRadius} km
                  {result.radiusAutoExpanded ? ' (auto-expanded)' : ''}
                </p>
              </div>
              <Link to="/receiver/create-request" className="btn-primary text-xs">
                Create Emergency Request to Notify
              </Link>
            </div>

            {result.donors.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No available compatible donors found within {result.effectiveRadius} km. Try
                increasing the search radius.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.donors.map((d) => (
                  <div
                    key={d.donorProfileId}
                    className="rounded-2xl border border-slate-200 bg-medical-bg p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <BloodGroupBadge group={d.bloodGroup} />
                      <StatusBadge status={d.availability} />
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{d.name}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-medical-red" />
                      <span>Approx. ~{d.approximateDistanceKm} km away</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        {d.verificationStatus}
                      </span>
                      <span>Donations: {d.totalDonations}</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Contact shared only after donor accepts an emergency request.
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <MedicalDisclaimerBanner compact />
      </div>
    </DashboardLayout>
  );
}
