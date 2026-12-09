import { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge, { BloodGroupBadge } from '../../components/common/StatusBadge';
import apiClient from '../../api/client';
import { BLOOD_GROUPS } from '../../utils/constants';

export default function DonorManagementPage() {
  const [donors, setDonors] = useState([]);
  const [bloodGroup, setBloodGroup] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadDonors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/donors', {
        params: { bloodGroup: bloodGroup || undefined },
      });
      setDonors(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, [bloodGroup]);

  useEffect(() => {
    loadDonors();
  }, [loadDonors]);

  const handleVerificationChange = async (donorId, verificationStatus) => {
    try {
      const res = await apiClient.put(`/admin/donors/${donorId}/verification`, {
        verificationStatus,
      });
      setFeedback(res.data?.message || 'Verification updated.');
      loadDonors();
    } catch (err) {
      setFeedback(err.message);
    }
  };

  return (
    <DashboardLayout
      title="Donor Management"
      subtitle="Verify donor profiles, review availability, and monitor blood group coverage"
    >
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="input-field w-44 py-2 text-xs"
          >
            <option value="">All Blood Groups</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500">Total matched: {donors.length}</span>
        </div>

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading donor profiles...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Donor</th>
                  <th className="px-4 py-3">Blood Group</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Location Shared</th>
                  <th className="px-4 py-3">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donors.map((d) => (
                  <tr key={d._id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{d.userId?.name}</div>
                      <div className="text-xs text-slate-500">{d.userId?.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <BloodGroupBadge group={d.bloodGroup} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.availability} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {d.locationConsentGiven ? d.locationLabel || 'Consent Given' : 'Not Shared'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={d.verificationStatus}
                        onChange={(e) => handleVerificationChange(d._id, e.target.value)}
                        className="input-field w-36 py-1.5 text-xs"
                      >
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="unverified">Unverified</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
