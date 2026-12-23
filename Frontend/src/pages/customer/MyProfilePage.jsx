import { useState, useEffect, useCallback } from 'react';
import { Save, User as UserIcon } from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { getMyProfile, updateMyProfile } from '../../services/userService';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function MyProfilePage() {
  const { updateStoredUser } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    try {
      const data = await getMyProfile();
      setProfile(data.user);
      setForm({
        name: data.user?.name || '',
        phone: data.user?.phone || '',
      });
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load profile'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadProfile();
    })();
    return () => {
      active = false;
    };
  }, [loadProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Name cannot be empty');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await updateMyProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
      });
      setProfile(res.user);
      updateStoredUser(res.user);
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to update profile'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your profile..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal details and view account status</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="charts-grid">
        <div className="card col-span-6">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <UserIcon size={18} style={{ color: 'var(--color-primary)' }} />
              <h2 className="card-title">Edit Personal Information</h2>
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="profile-name">Full Name *</label>
                <input
                  id="profile-name"
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  className="input"
                  value={profile?.email || ''}
                  disabled
                />
                <span className="form-hint">Email address cannot be changed.</span>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="profile-phone">Phone Number</label>
                <input
                  id="profile-phone"
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <button type="submit" className="btn btn-secondary" disabled={saving}>
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="card col-span-6">
          <div className="card-header">
            <h2 className="card-title">Account Summary</h2>
          </div>
          <div className="card-body">
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Account Role</div>
                <div className="detail-item-value">
                  <StatusBadge status={profile?.role || 'customer'} />
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Member Since</div>
                <div className="detail-item-value">{formatDate(profile?.createdAt)}</div>
              </div>
              <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                <div className="detail-item-label">User ID</div>
                <div className="detail-item-value">{profile?._id || '—'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
