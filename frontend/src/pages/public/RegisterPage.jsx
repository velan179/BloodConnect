import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LocateFixed, UserPlus } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../../components/common/ProtectedRoute';
import { BLOOD_GROUPS } from '../../utils/constants';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'receiver' ? 'receiver' : 'donor';

  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: initialRole,
    name: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    bloodGroup: 'O+',
    locationConsentGiven: false,
    coordinates: null,
  });

  const [locating, setLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLocationStatus('Requesting location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lng = Number(pos.coords.longitude.toFixed(5));
        const lat = Number(pos.coords.latitude.toFixed(5));
        setForm((prev) => ({
          ...prev,
          coordinates: [lng, lat],
          locationConsentGiven: true,
        }));
        setLocationStatus(`Location captured (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        setLocating(false);
      },
      () => {
        setLocationStatus('Permission denied or unavailable. You can set your location later in Donor Profile.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        role: form.role,
        name: form.name,
        email: form.email,
        phone: form.phone,
        city: form.city,
        password: form.password,
      };
      if (form.role === 'donor') {
        payload.bloodGroup = form.bloodGroup;
        payload.locationConsentGiven = form.locationConsentGiven;
        if (form.coordinates && form.locationConsentGiven) {
          payload.coordinates = form.coordinates;
        }
      }

      const createdUser = await register(payload);
      navigate(getDashboardPathForRole(createdUser.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="card p-7 sm:p-9">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-slate-900">Create Your BloodConnect Account</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Choose whether you want to register as a Voluntary Blood Donor or a Blood Receiver.
            </p>
          </div>

          {/* Role Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-slate-100 p-1.5">
            {[
              { value: 'donor', label: 'Blood Donor' },
              { value: 'receiver', label: 'Blood Receiver' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, role: option.value }))}
                className={`rounded-xl py-2.5 text-sm font-semibold transition-all ${
                  form.role === option.value
                    ? 'bg-white text-medical-red shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text" htmlFor="reg-name">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text" htmlFor="reg-phone">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98000 00000"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text" htmlFor="reg-email">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text" htmlFor="reg-city">
                  City
                </label>
                <input
                  id="reg-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Bengaluru"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label-text" htmlFor="reg-password">
                Password (min. 6 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a secure password"
                className="input-field"
              />
            </div>

            {form.role === 'donor' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div>
                  <label className="label-text" htmlFor="reg-bloodgroup">
                    Your Blood Group
                  </label>
                  <select
                    id="reg-bloodgroup"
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
                  <p className="text-sm font-medium text-slate-700">Location Permission (Optional now)</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Used only to calculate approximate distance to nearby hospitals. Exact coordinates
                    are never shared publicly.
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCaptureLocation}
                      disabled={locating}
                      className="btn-secondary text-xs"
                    >
                      <LocateFixed className="h-4 w-4 text-medical-red" />
                      {locating ? 'Locating...' : 'Share Current Location'}
                    </button>
                    {locationStatus && (
                      <span className="text-xs text-slate-600">{locationStatus}</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              <UserPlus className="h-4 w-4" />
              {loading
                ? 'Creating Account...'
                : `Register as ${form.role === 'donor' ? 'Blood Donor' : 'Blood Receiver'}`}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-medical-red hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
