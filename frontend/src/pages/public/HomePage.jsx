import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  Droplets,
  HeartPulse,
  Hospital,
  Lock,
  MapPin,
  Radio,
  ShieldCheck,
  Users,
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import MedicalDisclaimerBanner from '../../components/common/MedicalDisclaimerBanner';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BLOOD_COMPATIBILITY_GUIDE } from '../../utils/constants';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/public/stats')
      .then((res) => {
        if (active) setStats(res.data?.data || null);
      })
      .catch(() => {
        if (active) setStats(null);
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const findDonorsLink =
    isAuthenticated && user?.role === 'receiver'
      ? '/receiver/create-request'
      : '/register?role=receiver';

  const becomeDonorLink =
    isAuthenticated && user?.role === 'donor'
      ? '/donor/dashboard'
      : '/register?role=donor';

  const processSteps = [
    {
      step: '01',
      title: 'Receiver Creates Request',
      desc: 'Select required blood group, blood component (Whole Blood, PRBC, Platelets, Plasma), units, and pin the hospital on the interactive map.',
      icon: Hospital,
    },
    {
      step: '02',
      title: 'Geospatial & Component Match',
      desc: 'MongoDB 2dsphere searches available compatible donors starting at 5 km and automatically expands to 10 km and 20 km if needed.',
      icon: MapPin,
    },
    {
      step: '03',
      title: 'Instant Socket.IO Alert',
      desc: 'Matching donors receive private real-time notifications inside their dashboard with approximate hospital distance.',
      icon: BellRing,
    },
    {
      step: '04',
      title: 'Response & Hospital Screening',
      desc: 'Donors accept or decline in one tap. Receivers track responses live while hospital blood banks complete crossmatching.',
      icon: CheckCircle2,
    },
  ];

  const whyChooseFeatures = [
    {
      title: 'Progressive Radius Search',
      desc: 'Automatically scales search from 5 km to 10 km and 20 km when nearby candidates are insufficient, with manual radius override.',
      icon: Radio,
    },
    {
      title: 'Privacy-First Location',
      desc: 'Exact donor coordinates are never shared publicly. Receivers see only approximate distance until a donor accepts.',
      icon: Lock,
    },
    {
      title: 'Component-Aware Compatibility',
      desc: 'Separates Red Cell (Whole Blood/PRBC) compatibility from Plasma (FFP) and Platelet rules for accurate clinical coordination.',
      icon: Droplets,
    },
    {
      title: 'Real-Time Socket.IO Engine',
      desc: 'Authenticated private rooms deliver emergency alerts and donor response updates instantaneously without page refreshes.',
      icon: Activity,
    },
    {
      title: 'Verified Hospital Directory',
      desc: 'Administrators maintain verified hospital blood bank coordinates while receivers can also pin any facility on OpenStreetMap.',
      icon: ShieldCheck,
    },
    {
      title: 'Web & Future Mobile Ready',
      desc: 'Decoupled REST API and Socket.IO architecture allows future Android & iOS Flutter apps to share one unified backend.',
      icon: HeartPulse,
    },
  ];

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1 text-xs font-semibold text-medical-red">
                <span className="h-2 w-2 rounded-full bg-medical-red" />
                Real-Time Emergency Blood Coordination
              </div>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Every Drop Counts.{' '}
                <span className="text-medical-red">Every Second Matters.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
                Connecting emergency blood receivers with nearby potential donors through real-time
                location technology.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to={findDonorsLink} className="btn-primary px-6 py-3.5 text-base">
                  Find Blood Donors
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to={becomeDonorLink} className="btn-secondary px-6 py-3.5 text-base">
                  Become a Donor
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-medical-red" />
                  5 km → 10 km → 20 km Smart Expansion
                </span>
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-emerald-600" />
                  Consent-Based Location Privacy
                </span>
              </div>
            </div>

            {/* Clean Clinical Emergency Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-medical-bg p-6 shadow-soft">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-medical-red">
                      Emergency Workflow Snapshot
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                      Rapid Donor Matching Pipeline
                    </h2>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-medical-red">
                    <HeartPulse className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-5 space-y-3.5">
                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Step 1 · Compatibility Filter</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        ABO/Rh &amp; Component Match
                      </p>
                    </div>
                    <span className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-medical-red">
                      PRBC / FFP
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Step 2 · MongoDB 2dsphere</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        Approximate Distance Ranking
                      </p>
                    </div>
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                      5–20 km
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Step 3 · Socket.IO</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        Live Donor Accept / Reject
                      </p>
                    </div>
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                      Real-Time
                    </span>
                  </div>
                </div>

                <div className="mt-5">
                  <MedicalDisclaimerBanner compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Database Statistics Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Live Platform Statistics</h2>
            <p className="text-sm text-slate-600">
              Real-time metrics queried directly from the BloodConnect database.
            </p>
          </div>
          {stats?.containsDemoData && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              Demonstration Mode Active (Includes Sample Demo Accounts)
            </span>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Registered Users',
              value: statsLoading ? '...' : stats?.totalUsers ?? 0,
              icon: Users,
              accent: 'text-slate-700 bg-slate-100',
            },
            {
              label: 'Available Donors (Location Shared)',
              value: statsLoading ? '...' : stats?.availableDonors ?? 0,
              icon: Droplets,
              accent: 'text-medical-red bg-red-50',
            },
            {
              label: 'Active Emergency Requests',
              value: statsLoading ? '...' : stats?.activeRequests ?? 0,
              icon: Activity,
              accent: 'text-orange-600 bg-orange-50',
            },
            {
              label: 'Verified Hospitals',
              value: statsLoading ? '...' : stats?.totalHospitals ?? 0,
              icon: Hospital,
              accent: 'text-emerald-700 bg-emerald-50',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="card flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="mt-1.5 text-3xl font-extrabold text-slate-900">{item.value}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.accent}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Emergency Blood Request Process / How It Works */}
      <section className="border-y border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900">
              Emergency Blood Request Process
            </h2>
            <p className="mt-3 text-slate-600">
              Built to minimize coordination delays while protecting donor privacy and enforcing
              clinical verification at hospitals.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200/80 bg-medical-bg p-6 transition-shadow hover:shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold tracking-widest text-medical-red">
                      STEP {item.step}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-medical-red shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blood Group & Component Information */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-bold text-slate-900">
            Blood Group &amp; Component Compatibility
          </h2>
          <p className="mt-3 text-slate-600">
            Compatibility depends on the specific blood component required. Red blood cells (Whole
            Blood / PRBC) follow different ABO rules than Fresh Frozen Plasma (FFP) and Platelets.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Blood Group</th>
                  <th className="px-5 py-3.5">Can Donate Red Cells To</th>
                  <th className="px-5 py-3.5">Can Receive Red Cells From</th>
                  <th className="px-5 py-3.5">Plasma (FFP) Compatibility Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {BLOOD_COMPATIBILITY_GUIDE.map((row) => (
                  <tr key={row.group} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-medical-red">
                        {row.group}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-800">
                      {row.canDonateRedCellsTo}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{row.canReceiveRedCellsFrom}</td>
                    <td className="px-5 py-3.5 text-slate-600">{row.plasmaNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5">
          <MedicalDisclaimerBanner />
        </div>
      </section>

      {/* Why Choose BloodConnect */}
      <section className="border-t border-slate-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900">Why Choose BloodConnect</h2>
            <p className="mt-3 text-slate-600">
              Engineered with healthcare-grade security, privacy-preserving geolocation, and
              real-time coordination.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {whyChooseFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card transition-all hover:border-red-200">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-medical-red">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
