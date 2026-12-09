import { Link } from 'react-router-dom';
import { HeartHandshake, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="card p-8 sm:p-10">
          <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-medical-red">
            About BloodConnect
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Bridging Critical Time Gaps in Emergency Blood Coordination
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            During medical emergencies, finding a compatible voluntary blood donor near a specific
            hospital often relies on scattered phone calls and unverified social media posts.
            BloodConnect replaces guesswork with structured, location-aware, privacy-respecting
            coordination.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {[
              {
                title: 'Location-First Matching',
                desc: 'Uses MongoDB 2dsphere geospatial indexing to locate compatible donors within 5 km, 10 km, or 20 km of the target hospital.',
                icon: HeartHandshake,
              },
              {
                title: 'Medical Safety Boundary',
                desc: 'We coordinate communication only. Licensed blood banks always conduct ABO/Rh confirmation, crossmatching, and donor health screening.',
                icon: ShieldCheck,
              },
              {
                title: 'Privacy by Design',
                desc: 'Donors share location strictly with explicit consent, and receivers only see approximate distance until a donor accepts.',
                icon: Lock,
              },
              {
                title: 'Ready for Mobile Expansion',
                desc: 'All matching, authentication, and notification logic lives inside our REST + Socket.IO backend so Flutter mobile apps can connect seamlessly.',
                icon: Smartphone,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-medical-bg p-5">
                  <Icon className="h-6 w-6 text-medical-red" />
                  <h2 className="mt-3 text-lg font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <MedicalDisclaimerBanner />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register?role=donor" className="btn-primary">
              Register as a Donor
            </Link>
            <Link to="/how-it-works" className="btn-secondary">
              Explore How It Works
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
