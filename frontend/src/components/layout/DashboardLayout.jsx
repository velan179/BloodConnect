import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Building2,
  ClipboardList,
  Droplets,
  FileBarChart2,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlusCircle,
  Search,
  ToggleRight,
  UserCheck,
  UserCog,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import BloodConnectLogo from '../common/BloodConnectLogo';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

const ROLE_NAV = {
  donor: [
    { to: '/donor/dashboard', label: 'Donor Dashboard', icon: LayoutDashboard },
    { to: '/donor/profile', label: 'Donor Profile', icon: UserCog },
    { to: '/donor/availability', label: 'Availability', icon: ToggleRight },
    { to: '/donor/nearby-requests', label: 'Nearby Requests', icon: MapPin },
    { to: '/donor/notifications', label: 'Notifications', icon: Bell },
    { to: '/donor/history', label: 'Donation History', icon: History },
  ],
  receiver: [
    { to: '/receiver/dashboard', label: 'Receiver Dashboard', icon: LayoutDashboard },
    { to: '/receiver/create-request', label: 'Create Blood Request', icon: PlusCircle },
    { to: '/receiver/find-donors', label: 'Find Nearby Donors', icon: Search },
    { to: '/receiver/donor-map', label: 'Donor Map', icon: MapPin },
    { to: '/receiver/tracking', label: 'Request Tracking', icon: Activity },
    { to: '/receiver/history', label: 'Request History', icon: History },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/donors', label: 'Donor Management', icon: UserCheck },
    { to: '/admin/hospitals', label: 'Hospital Management', icon: Building2 },
    { to: '/admin/requests', label: 'Emergency Requests', icon: ClipboardList },
    { to: '/admin/analytics', label: 'Reports & Analytics', icon: FileBarChart2 },
  ],
};

export default function DashboardLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const { connected, unreadCount } = useSocket();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = ROLE_NAV[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notificationsPath =
    user?.role === 'donor'
      ? '/donor/notifications'
      : user?.role === 'receiver'
      ? '/receiver/tracking'
      : '/admin/analytics';

  return (
    <div className="flex min-h-screen bg-medical-bg text-medical-charcoal">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Link to="/" className="focus:outline-none">
            <BloodConnectLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-4 pb-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/90 px-3.5 py-2.5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {user?.role} Portal
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-red-50 text-medical-red font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.to === '/donor/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-medical-red px-2 py-0.5 text-[11px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4 space-y-2">
          <div className="flex items-center gap-2 px-2 text-xs text-slate-500">
            {connected ? (
              <>
                <Wifi className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-medium">Live Alerts Connected</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 text-slate-400" />
                <span>Reconnecting live alerts...</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-medical-red"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">{title}</h1>
                {subtitle && <p className="truncate text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={notificationsPath}
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-medical-red"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-medical-red px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:inline-flex"
              >
                <Droplets className="h-3.5 w-3.5 text-medical-red" />
                Public Home
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
