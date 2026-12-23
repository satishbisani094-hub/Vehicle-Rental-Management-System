import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { verifyRoleAccess } from '../services/authService';
import { getDashboardRoute } from '../utils/formatters';
import LoadingSpinner from './LoadingSpinner';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading, logout } = useAuth();
  const location = useLocation();
  const [roleVerified, setRoleVerified] = useState(true);
  const rolesKey = (allowedRoles || []).join(',');

  useEffect(() => {
    let active = true;
    const allowedList = rolesKey ? rolesKey.split(',') : [];
    if (!isAuthenticated || !user?.role || !allowedList.includes(user.role)) {
      return undefined;
    }

    verifyRoleAccess(user.role)
      .then(() => {
        if (active) setRoleVerified(true);
      })
      .catch((err) => {
        if (!active) return;
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          setRoleVerified(false);
          logout();
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, user?.role, rolesKey, logout]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner label="Verifying your session..." />
      </div>
    );
  }

  if (!isAuthenticated || !roleVerified) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getDashboardRoute(user?.role)} replace />;
  }

  return children;
}
