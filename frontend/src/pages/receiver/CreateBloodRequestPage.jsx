import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LocateFixed, Send } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import HospitalPickerMap from '../../components/maps/HospitalPickerMap';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import {
  BLOOD_COMPONENTS,
  BLOOD_GROUPS,
  SEARCH_RADII_KM,
  URGENCY_OPTIONS,
} from '../../utils/constants';

export default function CreateBloodRequestPage() {
  const navigate = useNavigate();
  const [hospitals, setHospitals] = useState([]);
  const [form, setForm] = useState({
    patientReference: '',
    bloodGroup: 'O+',
    bloodComponent: 'PRBC',
    unitsRequired: 1,
    hospitalId: '',
    hospitalName: '',
    hospitalAddress: '',
    hospitalCoordinates: [77.6212, 12.9295],
    urgency: 'critical',
    searchRadius: 5,
    allowAutoExpand: true,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/public/hospitals')
      .then((res) => {
        const list = res.data?.data || [];
        setHospitals(list);
      })
      .catch(() => {});
  }, []);

  const handleSelectVerifiedHospital = (hospitalId) => {
    const selected = hospitals.find((h) => h._id === hospitalId);
    if (!selected) {
      setForm((prev) => ({ ...prev, hospitalId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      hospitalId: selected._id,
      hospitalName: selected.name,
      hospitalAddress: `${selected.address}, ${selected.city}`,
      hospitalCoordinates: selected.location?.coordinates || prev.hospitalCoordinates,
    }));
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          hospitalCoordinates: [
            Number(pos.coords.longitude.toFixed(5)),
            Number(pos.coords.latitude.toFixed(5)),
          ],
        }));
      },
      () => setError('Unable to access GPS location. Please click the hospital on the map.')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiClient.post('/requests', {
        ...form,
        hospitalId: form.hospitalId || null,
      });
      const createdRequest = res.data?.data?.request;
      navigate(`/receiver/donor-map?requestId=${createdRequest._id}`, {
        state: { createdMessage: res.data?.message },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Create Emergency Blood Request"
      subtitle="Specify blood component requirements and select the hospital location on the map"
    >
      <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
        <MedicalDisclaimerBanner compact />

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-slate-900">1. Blood &amp; Clinical Details</h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="label-text">Blood Group Needed</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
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
                value={form.bloodComponent}
                onChange={(e) => setForm({ ...form, bloodComponent: e.target.value })}
                className="input-field"
              >
                {BLOOD_COMPONENTS.map((comp) => (
                  <option key={comp.value} value={comp.value}>
                    {comp.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Units Required</label>
              <input
                type="number"
                min={1}
                max={20}
                required
                value={form.unitsRequired}
                onChange={(e) => setForm({ ...form, unitsRequired: Number(e.target.value) })}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Urgency Level</label>
              <select
                value={form.urgency}
                onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                className="input-field"
              >
                {URGENCY_OPTIONS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Patient Case Reference (Optional)</label>
              <input
                type="text"
                value={form.patientReference}
                onChange={(e) => setForm({ ...form, patientReference: e.target.value })}
                placeholder="e.g. Ward 4 / Case #204"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Notes for Donors (Optional)</label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="e.g. Report to 2nd Floor Blood Bank Counter"
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">2. Hospital &amp; Map Location</h2>
              <p className="text-xs text-slate-500">
                Choose a verified hospital below or enter details and click on the map to pin it.
              </p>
            </div>
            <button type="button" onClick={handleUseMyLocation} className="btn-secondary text-xs">
              <LocateFixed className="h-4 w-4 text-medical-red" />
              Use Current GPS
            </button>
          </div>

          {hospitals.length > 0 && (
            <div>
              <label className="label-text">Quick-Select Verified Hospital (Optional)</label>
              <select
                value={form.hospitalId}
                onChange={(e) => handleSelectVerifiedHospital(e.target.value)}
                className="input-field"
              >
                <option value="">-- Enter hospital manually or select from directory --</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Hospital Name</label>
              <input
                type="text"
                required
                value={form.hospitalName}
                onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                placeholder="City Medical Center"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Hospital Address</label>
              <input
                type="text"
                required
                value={form.hospitalAddress}
                onChange={(e) => setForm({ ...form, hospitalAddress: e.target.value })}
                placeholder="Street, Area, City"
                className="input-field"
              />
            </div>
          </div>

          <HospitalPickerMap
            coordinates={form.hospitalCoordinates}
            onChange={(coords) => setForm((prev) => ({ ...prev, hospitalCoordinates: coords }))}
            popupLabel={form.hospitalName || 'Selected Hospital Location'}
          />
        </div>

        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-slate-900">3. Matching Search Radius</h2>
          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <div>
              <label className="label-text">Initial Search Radius</label>
              <select
                value={form.searchRadius}
                onChange={(e) => setForm({ ...form, searchRadius: Number(e.target.value) })}
                className="input-field"
              >
                {SEARCH_RADII_KM.map((r) => (
                  <option key={r} value={r}>
                    {r} km
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 mt-5 sm:mt-0">
              <input
                type="checkbox"
                checked={form.allowAutoExpand}
                onChange={(e) => setForm({ ...form, allowAutoExpand: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-medical-red focus:ring-medical-red"
              />
              <span>Automatically expand radius (5 km → 10 km → 20 km) if fewer than 3 donors match</span>
            </label>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary px-7 py-3 text-base">
          <Send className="h-4 w-4" />
          {submitting ? 'Matching & Sending Alerts...' : 'Submit Emergency Request & Notify Donors'}
        </button>
      </form>
    </DashboardLayout>
  );
}
