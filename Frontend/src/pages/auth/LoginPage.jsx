import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Car, ShieldCheck, CalendarCheck, CreditCard, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { getErrorMessage, getDashboardRoute } from '../../utils/formatters';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const registeredNotice = location.state?.registeredEmail
    ? `Account created for ${location.state.registeredEmail}. Please sign in.`
    : '';

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(getDashboardRoute(user.role), {
        replace: true,
      });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address';
    }
    if (!form.password || form.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError('');

    try {
      const data = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const role = data?.user?.role;
      if (role !== 'admin' && role !== 'customer') {
        setApiError('Unable to determine user role from server response');
        return;
      }

      showToast('Signed in successfully!', 'success');
      navigate(getDashboardRoute(role), {
        replace: true,
      });
    } catch (err) {
      setApiError(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="brand-logo">
            <Car size={22} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 19 }}>
              FleetPulse
            </div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Vehicle Rental Management System</div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="auth-hero-title">
            Smart Fleet, Booking &amp; Rental Operations
          </h1>
          <p className="auth-hero-sub">
            Manage vehicles, prevent booking date conflicts, track simulated payments,
            and oversee active rentals in one unified dashboard.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <ShieldCheck size={18} style={{ color: 'var(--color-secondary)', flexShrink: 0 }} />
              <span>Custom JWT &amp; bcryptjs authentication with role-based access</span>
            </div>
            <div className="auth-feature-item">
              <CalendarCheck size={18} style={{ color: 'var(--color-secondary)', flexShrink: 0 }} />
              <span>Real-time booking conflict prevention &amp; rental lifecycle tracking</span>
            </div>
            <div className="auth-feature-item">
              <CreditCard size={18} style={{ color: 'var(--color-secondary)', flexShrink: 0 }} />
              <span>Integrated simulated payments, late-fee calculation &amp; analytics</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, opacity: 0.65 }}>
          Connected to Express + MongoDB Atlas Backend
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="auth-card-sub">Sign in with your Admin or Customer account</p>

          {registeredNotice && (
            <div className="alert alert-success" role="status">
              <span>{registeredNotice}</span>
            </div>
          )}

          {apiError && (
            <div className="alert alert-danger" role="alert">
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: 16 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                className={`input ${errors.email ? 'error' : ''}`}
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`input ${errors.password ? 'error' : ''}`}
                  style={{ paddingRight: 40 }}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', height: 44, marginTop: 4 }}
            >
              <LogIn size={17} />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: 20, fontSize: 13.5, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            New customer?{' '}
            <Link
              to="/register"
              style={{ color: 'var(--color-secondary)', fontWeight: 600, textDecoration: 'none' }}
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
