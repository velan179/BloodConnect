import { useEffect, useState } from 'react';
import { LocateFixed, Lock, Save } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import HospitalPickerMap from '../../components/maps/HospitalPickerMap';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BLOOD_GROUPS } from '../../utils/constants';

export default function DonorProfilePage() {
  const { refreshProfile } = useAuth();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    bloodGroup: 'O+',
    locationLabel: '',
    locationConsentGiven: false,
    coordinates: [77.5946, 12.9716],
    medicalNotes: '',
    privacySettings: {
      showApproximateDistanceOnly: true,
      allowEmergencyNotifications: true,
      hidePhoneUntilAccepted: true,
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/donors/profile')
      .then((res) => {
        const { user, profile } = res.data.data;
        const coords = profile.location?.coordinates;
        const hasValidCoords = Array.isArray(coords) && (coords[0] !== 0 || coords[1] !== 0);
        setForm({
          name: user.name || '',
          phone: user.phone || '',
          city: user.city || '',
          bloodGroup: profile.bloodGroup || 'O+',
          locationLabel: profile.locationLabel || '',
          locationConsentGiven: Boolean(profile.locationConsentGiven),
          coordinates: hasValidCoords ? coords : [77.5946, 12.9716],
          medicalNotes: profile.medicalNotes || '',
          privacySettings: {
            showApproximateDistanceOnly:
              profile.privacySettings?.showApproximateDistanceOnly ?? true,
            allowEmergencyNotifications:
              profile.privacySettings?.allowEmergencyNotifications ?? true,
            hidePhoneUntilAccepted: profile.privacySettings?.hidePhoneUntilAccepted ?? true,
          },
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleUseBrowserLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lng = Number(pos.coords.longitude.toFixed(5));
        const lat = Number(pos.coords.latitude.toFixed(5));
        setForm((prev) => ({
          ...prev,
          coordinates: [lng, lat],
          locationConsentGiven: true,
        }));
        setMessage('Current coordinates captured. Click "Save Profile" to update.');
      },
      () => setError('Could not retrieve browser location. You can click directly on the map.')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await apiClient.put('/donors/profile', form);
      await refreshProfile();
      setMessage('Donor profile and privacy settings saved successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Donor Profile & Privacy"
      subtitle="Update your blood group, location consent, and privacy controls"
    >
      {loading ? (
        <p className="text-sm text-slate-500">Loading profile...</p>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
          {message && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="card space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Personal &amp; Blood Group Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">City</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Blood Group</label>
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
            </div>

            <div>
              <label className="label-text">Optional Donor Notes (e.g., preferred donation times)</label>
              <input
                type="text"
                value={form.medicalNotes}
                onChange={(e) => setForm({ ...form, medicalNotes: e.target.value })}
                placeholder="Available weekday evenings and weekends"
                className="input-field"
              />
            </div>
          </div>

          <div className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Consent-Based Location</h2>
                <p className="text-xs text-slate-500">
                  Click anywhere on the map or use GPS to set your approximate matching area.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseBrowserLocation}
                className="btn-secondary text-xs"
              >
                <LocateFixed className="h-4 w-4 text-medical-red" />
                Use My GPS Location
              </button>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.locationConsentGiven}
                onChange={(e) => setForm({ ...form, locationConsentGiven: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-medical-red focus:ring-medical-red"
              />
              <span>
                I consent to share my location for emergency blood donor matching (only approximate
                distance is visible to receivers).
              </span>
            </label>

            <div>
              <label className="label-text">Area / Neighborhood Label</label>
              <input
                type="text"
                value={form.locationLabel}
                onChange={(e) => setForm({ ...form, locationLabel: e.target.value })}
                placeholder="e.g. Koramangala, Bengaluru"
                className="input-field"
              />
            </div>

            <HospitalPickerMap
              coordinates={form.coordinates}
              onChange={(coords) =>
                setForm((prev) => ({
                  ...prev,
                  coordinates: coords,
                  locationConsentGiven: true,
                }))
              }
              popupLabel="Your Matching Zone Center"
            />
          </div>

          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-medical-red" />
              <h2 className="text-lg font-bold text-slate-900">Privacy Settings</h2>
            </div>

            {[
              {
                key: 'showApproximateDistanceOnly',
                label: 'Show only approximate distance (~km) to receivers, never exact coordinates',
              },
              {
                key: 'hidePhoneUntilAccepted',
                label: 'Keep my phone number hidden until I accept an emergency request',
              },
              {
                key: 'allowEmergencyNotifications',
                label: 'Receive real-time Socket.IO alerts for nearby compatible emergency requests',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={form.privacySettings[item.key]}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      privacySettings: {
                        ...prev.privacySettings,
                        [item.key]: e.target.checked,
                      },
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-medical-red focus:ring-medical-red"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Changes...' : 'Save Profile & Privacy Settings'}
          </button>
        </form>
      )}
    </DashboardLayout>
  );
}
