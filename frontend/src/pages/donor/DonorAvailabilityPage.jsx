import { useState } from 'react';
import { CheckCircle2, Clock, PauseCircle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const AVAILABILITY_OPTIONS = [
  {
    value: 'available',
    title: 'Available to Donate',
    desc: 'You appear in nearby compatible donor searches and receive real-time emergency alerts.',
    icon: CheckCircle2,
    ring: 'border-emerald-300 bg-emerald-50/50',
  },
  {
    value: 'unavailable',
    title: 'Temporarily Unavailable',
    desc: 'Pause all matching and emergency alerts while travelling, unwell, or busy.',
    icon: PauseCircle,
    ring: 'border-slate-300 bg-slate-50',
  },
  {
    value: 'cooldown',
    title: 'Post-Donation Cooldown',
    desc: 'Recommended recovery period after a recent whole-blood or component donation.',
    icon: Clock,
    ring: 'border-orange-300 bg-orange-50/60',
  },
];

export default function DonorAvailabilityPage() {
  const { donorProfile, setDonorProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSelect = async (availability) => {
    setSaving(true);
    setFeedback('');
    try {
      const res = await apiClient.put('/donors/availability', { availability });
      setDonorProfile(res.data.data);
      setFeedback(`Availability status successfully updated to "${availability}".`);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Availability Management"
      subtitle="Control when you can be matched with nearby emergency blood requests"
    >
      <div className="max-w-3xl space-y-6">
        <div className="card flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Current Status
            </p>
            <div className="mt-1.5 flex items-center gap-3">
              <StatusBadge status={donorProfile?.availability || 'available'} />
              <span className="text-xs text-slate-500">
                Last updated:{' '}
                {donorProfile?.lastAvailabilityUpdate
                  ? new Date(donorProfile.lastAvailabilityUpdate).toLocaleString()
                  : 'Recently'}
              </span>
            </div>
          </div>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
            {feedback}
          </div>
        )}

        <div className="grid gap-4">
          {AVAILABILITY_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = donorProfile?.availability === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={saving}
                onClick={() => handleSelect(opt.value)}
                className={`card flex items-start gap-4 text-left transition-all hover:border-medical-red/40 ${
                  isSelected ? `ring-2 ring-medical-red/30 ${opt.ring}` : ''
                }`}
              >
                <div className="mt-0.5 rounded-xl bg-white p-2.5 shadow-sm">
                  <Icon className="h-5 w-5 text-medical-red" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">{opt.title}</h3>
                    {isSelected && (
                      <span className="rounded-full bg-medical-red px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
