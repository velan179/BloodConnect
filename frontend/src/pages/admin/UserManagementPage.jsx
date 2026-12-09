import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import apiClient from '../../api/client';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/admin/users', {
        params: {
          role: roleFilter || undefined,
          search: search.trim() || undefined,
        },
      });
      setUsers(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (user) => {
    const nextStatus = user.accountStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await apiClient.put(`/admin/users/${user.id}/status`, {
        accountStatus: nextStatus,
      });
      setMessage(res.data?.message || 'User status updated.');
      loadUsers();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="Manage donor, receiver, and administrator accounts across BloodConnect"
    >
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or city..."
              className="input-field pl-9 py-2 text-xs"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input-field w-44 py-2 text-xs"
          >
            <option value="">All Roles</option>
            <option value="donor">Donors</option>
            <option value="receiver">Receivers</option>
            <option value="admin">Administrators</option>
          </select>
        </div>

        {message && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-700">
            {message}
          </div>
        )}

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading users...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email / Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {u.name}
                      {u.isDemoAccount && (
                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          DEMO
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{u.email}</div>
                      <div className="text-slate-400">{u.phone}</div>
                    </td>
                    <td className="px-4 py-3 capitalize text-xs font-semibold text-slate-700">
                      {u.role}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{u.city || '--'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.accountStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(u)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        {u.accountStatus === 'active' ? 'Suspend' : 'Activate'}
                      </button>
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
