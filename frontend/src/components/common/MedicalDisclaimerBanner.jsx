import { ShieldAlert } from 'lucide-react';
import { MEDICAL_DISCLAIMER } from '../../utils/constants';

export default function MedicalDisclaimerBanner({ compact = false }) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 text-amber-900 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'p-4 text-sm'
      }`}
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <div>
        <span className="font-semibold">Clinical Coordination Notice: </span>
        {MEDICAL_DISCLAIMER}
      </div>
    </div>
  );
}
