import { useEffect, useState } from 'react';
import { Building2, PlusCircle, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import HospitalPickerMap from '../../components/maps/HospitalPickerMap';
import apiClient from '../../api/client';

export default function HospitalManagementPage() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    phone: '',
    hasBloodBank: true,
    verified: true,
    coordinates: [77.6212, 12.9295],
  });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadHospitals = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/hospitals');
      setHospitals(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      const res = await apiClient.post('/admin/hospitals', form);
      setFeedback(res.data?.message || 'Hospital added.');
      setForm({
        name: '',
        address: '',
        city: '',
        phone: '',
        hasBloodBank: true,
        verified: true,
        coordinates: [77.6212, 12.9295],
      });
      loadHospitals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this hospital record?')) return;
    try {
      await apiClient.delete(`/admin/hospitals/${id}`);
      loadHospitals();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Hospital Management"
      subtitle="Add and manage verified hospitals and blood bank locations"
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleCreate} className="card space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-medical-red" />
            <h2 className="text-lg font-bold text-slate-900">Add Hospital</h2>
          </div>

          {feedback && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              {feedback}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="label-text">Hospital Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="Apollo Regional Hospital"
            />
          </div>

          <div>
            <label className="label-text">Street Address</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="input-field"
              placeholder="154 Bannerghatta Road"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <HospitalPickerMap
            coordinates={form.coordinates}
            onChange={(coords) => setForm({ ...form, coordinates: coords })}
            popupLabel={form.name || 'Hospital Pin'}
            heightClass="h-48"
          />

          <button type="submit" className="btn-primary w-full">
            Save Hospital Record
          </button>
        </form>

        <div className="card space-y-4 lg:col-span-3">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="h-5 w-5 text-medical-red" />
            <h2 className="text-lg font-bold text-slate-900">
              Registered Hospitals ({hospitals.length})
            </h2>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading hospitals...</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {hospitals.map((h) => (
                <div key={h._id} className="flex items-start justify-between gap-4 py-3.5">
                  <div>
                    <p className="font-bold text-slate-900">{h.name}</p>
                    <p className="text-xs text-slate-600">
                      {h.address}, {h.city}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Phone: {h.phone} · Blood Bank: {h.hasBloodBank ? 'Yes' : 'No'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(h._id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-medical-red"
                    aria-label="Delete hospital"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
