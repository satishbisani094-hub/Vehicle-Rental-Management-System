import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, UserPlus, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { getErrorMessage, getDashboardRoute } from '../../utils/formatters';

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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
    if (!form.name.trim()) next.name = 'Full name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please provide a valid email address';
    }
    if (form.phone.trim() && !/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number';
    }
    if (!form.password || form.password.length < 6 || !form.password.trim()) {
      next.password = 'Password must contain at least 6 non-whitespace characters';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match';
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
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim() || undefined,
      });

      showToast('Registration successful! Please sign in.', 'success');
      navigate('/login', {
        replace: true,
        state: { registeredEmail: form.email.trim().toLowerCase() },
      });
    } catch (err) {
      setApiError(getErrorMessage(err, 'Registration failed'));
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
            <div style={{ fontSize: 12, opacity: 0.7 }}>Customer Registration</div>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="auth-hero-title">Book Your Next Ride in Minutes</h1>
          <p className="auth-hero-sub">
            Create a customer account to browse available cars, SUVs, bikes, and vans,
            check instant pricing, and manage your bookings online.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <CheckCircle2 size={18} style={{ color: 'var(--color-secondary)', flexShrink: 0 }} />
              <span>Instant daily rate calculation and conflict-free date booking</span>
            </div>
            <div className="auth-feature-item">
              <CheckCircle2 size={18} style={{ color: 'var(--color-secondary)', flexShrink: 0 }} />
              <span>Track booking approvals, payments, and active rentals</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, opacity: 0.65 }}>
          All new accounts are securely registered as Customer role
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <h2>Create customer account</h2>
          <p className="auth-card-sub">Fill in your details below to get started</p>

          {apiError && (
            <div className="alert alert-danger" role="alert">
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: 14 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name"
                name="name"
                className={`input ${errors.name ? 'error' : ''}`}
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">Email Address *</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className={`input ${errors.email ? 'error' : ''}`}
                value={form.email}
                onChange={handleChange}
                placeholder="john@example.com"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-phone">Phone Number</label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                className={`input ${errors.phone ? 'error' : ''}`}
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-password">Password *</label>
              <div className="password-wrap">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${errors.password ? 'error' : ''}`}
                  style={{ paddingRight: 40 }}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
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

            <div className="form-field">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password *</label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className={`input ${errors.confirmPassword ? 'error' : ''}`}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              disabled={submitting}
              style={{ width: '100%', height: 44, marginTop: 4 }}
            >
              <UserPlus size={17} />
              {submitting ? 'Creating account...' : 'Register Account'}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: 13.5, textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Already have an account?{' '}
            <Link
              to="/login"
              style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
