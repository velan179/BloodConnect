import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import apiClient from '../../api/client';

export default function DonationHistoryPage() {
  const [history, setHistory] = useState({ donations: [], respondedRequests: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/donors/history')
      .then((res) => setHistory(res.data?.data || { donations: [], respondedRequests: [] }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title="Donation & Response History"
      subtitle="Track accepted commitments, completed donations, and past request responses"
    >
      <div className="space-y-6">
        <div className="card">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <History className="h-5 w-5 text-medical-red" />
            <h2 className="text-lg font-bold text-slate-900">Accepted Commitments &amp; Donations</h2>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading history...</p>
          ) : history.donations.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              You have not accepted any blood requests yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Hospital</th>
                    <th className="px-4 py-3">Blood Group</th>
                    <th className="px-4 py-3">Component</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.donations.map((d) => (
                    <tr key={d._id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{d.hospitalName}</td>
                      <td className="px-4 py-3">
                        <BloodGroupBadge group={d.bloodGroup} />
                      </td>
                      <td className="px-4 py-3 text-slate-600">{d.bloodComponent}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(d.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">
            All Request Responses
          </h2>
          {history.respondedRequests.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No responses recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {history.respondedRequests.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <BloodGroupBadge group={item.bloodGroup} />
                      <span className="font-semibold text-slate-900">{item.hospitalName}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Responded: {new Date(item.respondedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Decision:</span>
                    <StatusBadge status={item.myDecision} />
                    <StatusBadge status={item.requestStatus} />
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
