import { useState, useEffect } from 'react';
import { Server, ShieldCheck, Activity, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { getApiBaseUrl } from '../../services/api';
import { checkApiHealth, verifyRoleAccess } from '../../services/authService';
import { getUserById } from '../../services/userService';
import { formatDate, getErrorMessage } from '../../utils/formatters';

export default function SettingsPage() {
  const { user, updateStoredUser } = useAuth();
  const { showToast } = useToast();

  const [adminRecord, setAdminRecord] = useState(null);
  const [checking, setChecking] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);

  useEffect(() => {
    let active = true;
    if (!user?.id) return undefined;
    getUserById(user.id)
      .then((res) => {
        if (!active || !res?.user) return;
        setAdminRecord(res.user);
        updateStoredUser(res.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, updateStoredUser]);

  const handleTestConnection = async () => {
    setChecking(true);
    try {
      const [healthRes, roleRes] = await Promise.all([
        checkApiHealth(),
        verifyRoleAccess('admin'),
      ]);
      setHealthStatus({
        ok: true,
        message: `${healthRes?.message || 'Backend API reachable'} • ${roleRes?.message || 'Admin role verified'}`,
      });
      showToast('Backend API & admin authorization verified!', 'success');
    } catch (err) {
      const msg = getErrorMessage(err, 'Backend unreachable');
      setHealthStatus({ ok: false, message: msg });
      showToast(msg, 'error');
    } finally {
      setChecking(false);
    }
  };

  const displayUser = adminRecord || user;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">
            Review admin session details, API configuration, and system health
          </p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card col-span-6">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ShieldCheck size={18} style={{ color: 'var(--color-primary)' }} />
              <h2 className="card-title">Admin Session</h2>
            </div>
          </div>
          <div className="card-body">
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Name</div>
                <div className="detail-item-value">{displayUser?.name || 'Admin'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Role</div>
                <div className="detail-item-value" style={{ textTransform: 'capitalize' }}>
                  {displayUser?.role || 'admin'}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Email</div>
                <div className="detail-item-value">{displayUser?.email || 'Verified via JWT'}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Member Since</div>
                <div className="detail-item-value">
                  {displayUser?.createdAt ? formatDate(displayUser.createdAt) : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card col-span-6">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Server size={18} style={{ color: 'var(--color-secondary)' }} />
              <h2 className="card-title">Backend API Connection</h2>
            </div>
          </div>
          <div className="card-body" style={{ display: 'grid', gap: 16 }}>
            <div className="detail-item">
              <div className="detail-item-label">Configured API Base URL</div>
              <div className="detail-item-value">{getApiBaseUrl()}</div>
            </div>

            {healthStatus && (
              <div
                className={`alert ${healthStatus.ok ? 'alert-success' : 'alert-danger'}`}
                style={{ marginBottom: 0 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {healthStatus.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                  <span>{healthStatus.message}</span>
                </div>
              </div>
            )}

            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleTestConnection}
                disabled={checking}
              >
                <Activity size={16} />
                {checking ? 'Testing Connection...' : 'Test Backend Connection'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
