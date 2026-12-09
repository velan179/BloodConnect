import { Bell, CheckCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useSocket } from '../../context/SocketContext';

export default function DonorNotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useSocket();

  return (
    <DashboardLayout
      title="Real-Time Notifications"
      subtitle="Live Socket.IO emergency alerts and status updates"
    >
      <div className="max-w-4xl space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600">
            <span className="font-bold text-slate-900">{unreadCount}</span> unread notification(s)
          </p>
          {unreadCount > 0 && (
            <button type="button" onClick={markAllAsRead} className="btn-secondary text-xs">
              <CheckCheck className="h-4 w-4 text-emerald-600" />
              Mark All Read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="card py-12 text-center">
            <Bell className="mx-auto h-9 w-9 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">No notifications yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Emergency blood alerts matched to your location will appear here instantly.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const id = n._id || n.id;
              return (
                <div
                  key={id}
                  className={`card flex flex-col justify-between gap-3 sm:flex-row sm:items-center ${
                    !n.isRead ? 'border-l-4 border-l-medical-red bg-red-50/20' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{n.title}</p>
                      {!n.isRead && (
                        <span className="rounded-full bg-medical-red px-2 py-0.5 text-[10px] font-bold text-white">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                    <p className="mt-1.5 text-xs text-slate-400">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markAsRead(id)}
                      className="btn-secondary text-xs shrink-0"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
