import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { useAuth } from './context/useAuth';
import { getDashboardRoute } from './utils/formatters';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin Pages
import AdminOverview from './pages/admin/AdminOverview';
import VehiclesPage from './pages/admin/VehiclesPage';
import BookingsPage from './pages/admin/BookingsPage';
import CustomersPage from './pages/admin/CustomersPage';
import PaymentsPage from './pages/admin/PaymentsPage';
import RentalsPage from './pages/admin/RentalsPage';
import ReportsPage from './pages/admin/ReportsPage';
import SettingsPage from './pages/admin/SettingsPage';

// Customer Pages
import CustomerOverview from './pages/customer/CustomerOverview';
import BrowseVehiclesPage from './pages/customer/BrowseVehiclesPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import MyPaymentsPage from './pages/customer/MyPaymentsPage';
import MyRentalsPage from './pages/customer/MyRentalsPage';
import MyProfilePage from './pages/customer/MyProfilePage';

const ADMIN_ROLES = ['admin'];
const CUSTOMER_ROLES = ['customer'];

function RootRedirect() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={getDashboardRoute(user?.role)} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Admin Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<AdminOverview />} />
              <Route path="overview" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="vehicles" element={<VehiclesPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="rentals" element={<RentalsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Customer Protected Routes */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={CUSTOMER_ROLES}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<CustomerOverview />} />
              <Route path="overview" element={<Navigate to="/customer/dashboard" replace />} />
              <Route path="vehicles" element={<BrowseVehiclesPage />} />
              <Route path="bookings" element={<MyBookingsPage />} />
              <Route path="payments" element={<MyPaymentsPage />} />
              <Route path="rentals" element={<MyRentalsPage />} />
              <Route path="profile" element={<MyProfilePage />} />
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
