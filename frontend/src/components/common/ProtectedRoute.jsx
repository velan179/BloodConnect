import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'donor':
      return '/donor/dashboard';
    case 'receiver':
      return '/receiver/dashboard';
    case 'admin':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-medical-bg">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-red-200 border-t-medical-red" />
          <p className="text-sm font-medium text-slate-600">Loading your BloodConnect workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getDashboardPathForRole(user?.role)} replace />;
  }

  return children;
}
