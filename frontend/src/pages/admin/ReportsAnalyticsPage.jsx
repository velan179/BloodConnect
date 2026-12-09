import { useEffect, useState } from 'react';
import { BarChart3, ShieldAlert } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import apiClient from '../../api/client';

export default function ReportsAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, reportsRes] = await Promise.all([
        apiClient.get('/admin/dashboard'),
        apiClient.get('/admin/reports'),
      ]);
      setAnalytics(dashRes.data?.data || null);
      setReports(reportsRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolveReport = async (reportId, status, suspendReportedUser = false) => {
    try {
      const res = await apiClient.put(`/admin/reports/${reportId}`, {
        status,
        suspendReportedUser,
        adminResolutionNote: suspendReportedUser
          ? 'Account suspended following administrator review.'
          : `Report marked as ${status}.`,
      });
      setFeedback(res.data?.message || 'Report updated.');
      loadData();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Reports & Analytics"
      subtitle="Review reported accounts and analyze blood request fulfillment metrics"
    >
      <div className="space-y-6">
        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {/* Request Status Breakdown */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-medical-red" />
            <h2 className="text-lg font-bold text-slate-900">Request Status Breakdown</h2>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading analytics...</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(analytics?.requestStatusDistribution || []).map((item) => (
                <div
                  key={item.status}
                  className="rounded-xl border border-slate-200 bg-medical-bg p-4"
                >
                  <StatusBadge status={item.status} />
                  <p className="mt-2 text-2xl font-extrabold text-slate-900">{item.count}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reported Accounts Review Queue */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldAlert className="h-5 w-5 text-medical-red" />
            <h2 className="text-lg font-bold text-slate-900">
              Reported Accounts ({reports.length})
            </h2>
          </div>

          {reports.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No reported accounts pending review.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <div
                  key={rep._id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {rep.reportedUserId?.name || 'User'}
                      </span>
                      <StatusBadge status={rep.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Reason: <span className="font-medium">{rep.reason}</span>
                    </p>
                    <p className="text-xs text-slate-400">
                      Reported by: {rep.reporterUserId?.name} ({rep.reporterUserId?.email})
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(rep._id, 'resolved', true)}
                      className="btn-primary text-xs"
                    >
                      Resolve &amp; Suspend User
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(rep._id, 'dismissed', false)}
                      className="btn-secondary text-xs"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
