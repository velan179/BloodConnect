import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import NotificationToast from './components/common/NotificationToast';

// Public Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import HowItWorksPage from './pages/public/HowItWorksPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Donor Pages
import DonorDashboardPage from './pages/donor/DonorDashboardPage';
import DonorProfilePage from './pages/donor/DonorProfilePage';
import DonorAvailabilityPage from './pages/donor/DonorAvailabilityPage';
import NearbyRequestsPage from './pages/donor/NearbyRequestsPage';
import DonorNotificationsPage from './pages/donor/DonorNotificationsPage';
import DonationHistoryPage from './pages/donor/DonationHistoryPage';

// Receiver Pages
import ReceiverDashboardPage from './pages/receiver/ReceiverDashboardPage';
import CreateBloodRequestPage from './pages/receiver/CreateBloodRequestPage';
import FindNearbyDonorsPage from './pages/receiver/FindNearbyDonorsPage';
import DonorMapPage from './pages/receiver/DonorMapPage';
import RequestTrackingPage from './pages/receiver/RequestTrackingPage';
import RequestHistoryPage from './pages/receiver/RequestHistoryPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import DonorManagementPage from './pages/admin/DonorManagementPage';
import HospitalManagementPage from './pages/admin/HospitalManagementPage';
import EmergencyRequestManagementPage from './pages/admin/EmergencyRequestManagementPage';
import ReportsAnalyticsPage from './pages/admin/ReportsAnalyticsPage';

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <NotificationToast />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Donor Routes */}
            <Route
              path="/donor/dashboard"
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <DonorDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/profile"
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <DonorProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/availability"
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <DonorAvailabilityPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/nearby-requests"
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <NearbyRequestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/notifications"
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <DonorNotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/donor/history"
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <DonationHistoryPage />
                </ProtectedRoute>
              }
            />

            {/* Receiver Routes */}
            <Route
              path="/receiver/dashboard"
              element={
                <ProtectedRoute allowedRoles={['receiver']}>
                  <ReceiverDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/receiver/create-request"
              element={
                <ProtectedRoute allowedRoles={['receiver']}>
                  <CreateBloodRequestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/receiver/find-donors"
              element={
                <ProtectedRoute allowedRoles={['receiver']}>
                  <FindNearbyDonorsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/receiver/donor-map"
              element={
                <ProtectedRoute allowedRoles={['receiver']}>
                  <DonorMapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/receiver/tracking"
              element={
                <ProtectedRoute allowedRoles={['receiver']}>
                  <RequestTrackingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/receiver/history"
              element={
                <ProtectedRoute allowedRoles={['receiver']}>
                  <RequestHistoryPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/donors"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DonorManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/hospitals"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <HospitalManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/requests"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <EmergencyRequestManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ReportsAnalyticsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
