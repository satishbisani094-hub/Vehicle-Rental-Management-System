import { useState, useEffect, useCallback, useRef } from 'react';
import { AuthContext } from './useAuth';
import {
  loginUser as loginApi,
  registerUser as registerApi,
  getAuthProfile,
  verifyRoleAccess,
} from '../services/authService';

const TOKEN_KEY = 'vr_token';
const USER_KEY = 'vr_user';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
  const justLoggedInTokenRef = useRef(null);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Verify persisted JWT against /api/auth/profile on mount
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      if (justLoggedInTokenRef.current === token) {
        justLoggedInTokenRef.current = null;
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await getAuthProfile();
        if (!active) return;

        if (res?.success && res.user) {
          const verifiedRole = res.user.role;
          if (verifiedRole === 'admin' || verifiedRole === 'customer') {
            await verifyRoleAccess(verifiedRole);
          }

          setUser((prev) => {
            const merged = {
              ...(prev || {}),
              id: res.user.id || prev?.id,
              role: verifiedRole,
            };
            localStorage.setItem(USER_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      } catch (err) {
        // Clear session only when backend explicitly rejects token (401/403)
        if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          if (active) clearSession();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [token, clearSession]);

  // Listen for 401 expiration events from Axios interceptor
  useEffect(() => {
    const handleExpired = () => {
      clearSession();
    };
    window.addEventListener('vr-auth-expired', handleExpired);
    return () => window.removeEventListener('vr-auth-expired', handleExpired);
  }, [clearSession]);

  const login = async (credentials) => {
    const data = await loginApi(credentials);
    if (data?.token && data?.user) {
      justLoggedInTokenRef.current = data.token;
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const register = async (payload) => {
    return registerApi(payload);
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const updateStoredUser = useCallback((updatedUser) => {
    setUser((prev) => {
      const merged = {
        ...(prev || {}),
        ...updatedUser,
        id: updatedUser._id || updatedUser.id || prev?.id,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
        login,
        register,
        logout,
        updateStoredUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
