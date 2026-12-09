import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertOctagon, Building2, Droplets, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import apiClient from '../../api/client';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/admin/dashboard')
      .then((res) => setData(res.data?.data || null))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || {};
  const maxGroupCount = Math.max(
    1,
    ...(data?.bloodGroupDistribution || []).map((g) => g.count)
  );

  return (
    <DashboardLayout
      title="Administrator Dashboard"
      subtitle="Platform-wide oversight of users, active donors, hospitals, and emergency requests"
    >
      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { label: 'Total Users', value: summary.totalUsers ?? 0, icon: Users, to: '/admin/users' },
            { label: 'Active Donors', value: summary.activeDonors ?? 0, icon: Droplets, to: '/admin/donors' },
            { label: 'Open Requests', value: summary.openRequests ?? 0, icon: Activity, to: '/admin/requests' },
            { label: 'Hospitals', value: summary.totalHospitals ?? 0, icon: Building2, to: '/admin/hospitals' },
            { label: 'Open Reports', value: summary.openReports ?? 0, icon: AlertOctagon, to: '/admin/analytics' },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link key={card.label} to={card.to} className="card hover:border-red-200 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{card.label}</span>
                  <Icon className="h-4 w-4 text-medical-red" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {loading ? '...' : card.value}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Donor Blood Group Distribution</h2>
            {loading ? (
              <p className="text-sm text-slate-500">Loading chart...</p>
            ) : (data?.bloodGroupDistribution || []).length === 0 ? (
              <p className="text-sm text-slate-500">No donor profiles registered yet.</p>
            ) : (
              <div className="space-y-3">
                {data.bloodGroupDistribution.map((item) => {
                  const widthPct = Math.round((item.count / maxGroupCount) * 100);
                  return (
                    <div key={item.bloodGroup} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700">{item.bloodGroup}</span>
                        <span className="text-slate-500">{item.count} donor(s)</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-medical-red"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent Emergency Requests</h2>
              <Link to="/admin/requests" className="text-xs font-semibold text-medical-red hover:underline">
                Manage All →
              </Link>
            </div>
            {(data?.recentRequests || []).length === 0 ? (
              <p className="text-sm text-slate-500">No emergency requests recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.recentRequests.slice(0, 5).map((req) => (
                  <div key={req._id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <BloodGroupBadge group={req.bloodGroup} />
                        <span className="text-sm font-semibold text-slate-900">
                          {req.hospitalName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        By: {req.receiverId?.name || 'Receiver'} · {req.unitsFulfilled}/{req.unitsRequired} units
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
