import { Link } from 'react-router-dom';
import { BellRing, CheckCircle, MapPin, Radar, ShieldAlert, UserPlus } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';

export default function HowItWorksPage() {
  const steps = [
    {
      title: '1. Donor & Receiver Registration',
      desc: 'Donors register with their blood group and opt in to consent-based location sharing. Receivers register to create verified emergency requests.',
      icon: UserPlus,
    },
    {
      title: '2. Pin the Hospital on the Map',
      desc: 'Receivers select a verified hospital from our directory or click directly on the OpenStreetMap picker to set exact hospital coordinates.',
      icon: MapPin,
    },
    {
      title: '3. Progressive Radius Matching',
      desc: 'The matching engine searches compatible donors within 5 km first. If fewer than 3 candidates are found, it automatically expands to 10 km and then 20 km.',
      icon: Radar,
    },
    {
      title: '4. Real-Time Private Socket.IO Alerts',
      desc: 'Each matched donor receives an instant notification inside their private authenticated Socket.IO room with approximate distance only.',
      icon: BellRing,
    },
    {
      title: '5. One-Tap Accept or Reject',
      desc: 'Donors accept or reject requests without duplicate acceptances. Receivers get instant live updates as units are fulfilled.',
      icon: CheckCircle,
    },
    {
      title: '6. Hospital Blood Bank Verification',
      desc: 'Once connected, the donor visits the hospital blood bank where qualified clinicians perform formal screening, grouping, and crossmatching.',
      icon: ShieldAlert,
    },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            How BloodConnect Works
          </h1>
          <p className="mt-3 text-slate-600">
            A transparent 6-stage workflow designed for speed, privacy, and medical accuracy.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="card">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-medical-red">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10">
          <MedicalDisclaimerBanner />
        </div>

        <div className="mt-8 flex justify-center gap-4">
          <Link to="/register?role=receiver" className="btn-primary">
            Create an Emergency Request
          </Link>
          <Link to="/register?role=donor" className="btn-secondary">
            Join as Voluntary Donor
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
