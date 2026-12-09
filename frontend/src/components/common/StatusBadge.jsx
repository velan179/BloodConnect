export function BloodGroupBadge({ group }) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-bold text-medical-red">
      {group}
    </span>
  );
}

const STATUS_STYLES = {
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unavailable: 'bg-slate-100 text-slate-600 border-slate-200',
  cooldown: 'bg-orange-50 text-orange-700 border-orange-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  suspended: 'bg-red-50 text-red-700 border-red-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unverified: 'bg-slate-100 text-slate-600 border-slate-200',
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  matching: 'bg-blue-50 text-blue-700 border-blue-200',
  partially_fulfilled: 'bg-orange-50 text-orange-700 border-orange-200',
  fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  expired: 'bg-slate-100 text-slate-500 border-slate-200',
  critical: 'bg-red-50 text-red-700 border-red-200',
  urgent: 'bg-orange-50 text-orange-700 border-orange-200',
  standard: 'bg-slate-100 text-slate-700 border-slate-200',
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-slate-100 text-slate-600 border-slate-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  under_review: 'bg-blue-50 text-blue-700 border-blue-200',
  dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  const classes = STATUS_STYLES[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = (status || 'unknown').replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${classes}`}
    >
      {label}
    </span>
  );
}
