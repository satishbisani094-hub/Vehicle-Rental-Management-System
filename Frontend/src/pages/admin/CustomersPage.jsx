import { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Eye, Pencil, Trash2, Users, RefreshCw } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import { useAuth } from '../../context/useAuth';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../../services/userService';
import { formatDate, getErrorMessage, shortId } from '../../utils/formatters';

export default function CustomersPage() {
  const { showToast } = useToast();
  const { user: currentUser, updateStoredUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('customer');

  const [viewingUser, setViewingUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', role: 'customer' });
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingUser, setDeletingUser] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const data = await getAllUsers();
      setUsers(data.users || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load users'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(() => {
    setLoading(true);
    setError('');
    return loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadUsers();
    })();
    return () => {
      active = false;
    };
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !term ||
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.phone?.toLowerCase().includes(term);
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const handleViewUser = async (u) => {
    setViewingUser(u);
    try {
      const res = await getUserById(u._id);
      if (res?.user) setViewingUser(res.user);
    } catch {
      // Keep list data if single lookup fails
    }
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setEditForm({
      name: u.name || '',
      phone: u.phone || '',
      role: u.role || 'customer',
    });
    setEditError('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      setEditError('Name cannot be empty');
      return;
    }
    setSaving(true);
    setEditError('');
    try {
      const res = await updateUser(editingUser._id, {
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        role: editForm.role,
      });
      setUsers((prev) =>
        prev.map((item) =>
          item._id === editingUser._id ? { ...item, ...res.user } : item
        )
      );
      if (editingUser._id === currentUser?.id && res?.user) {
        updateStoredUser(res.user);
      }
      showToast('User updated successfully', 'success');
      setEditingUser(null);
    } catch (err) {
      setEditError(getErrorMessage(err, 'Failed to update user'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      await deleteUser(deletingUser._id);
      setUsers((prev) => prev.filter((u) => u._id !== deletingUser._id));
      showToast('User deleted successfully', 'success');
      setDeletingUser(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete user'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Management</h1>
          <p className="page-subtitle">
            View registered customers, inspect account profiles, edit details, or remove accounts
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchUsers}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchUsers}>
            Retry
          </button>
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ padding: 16 }}>
          <div className="toolbar" style={{ marginBottom: 0 }}>
            <div className="toolbar-group">
              <div className="search-input-wrap">
                <Search size={16} />
                <input
                  type="search"
                  className="input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, or phone..."
                  aria-label="Search customers"
                />
              </div>

              <select
                className="select select-compact"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by role"
              >
                <option value="customer">Customers Only</option>
                <option value="admin">Admins Only</option>
                <option value="all">All Accounts</option>
              </select>
            </div>

            <div style={{ fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 600 }}>
              {filteredUsers.length} account(s)
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading accounts..." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No accounts found"
            description="Try adjusting your search or role filter."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Registration Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const isSelf = u._id === currentUser?.id;
                  return (
                    <tr key={u._id}>
                      <td>
                        <span className="mono-id">{shortId(u._id)}</span>
                      </td>
                      <td className="fw-600">{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        <StatusBadge status={u.role} />
                      </td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleViewUser(u)}
                            aria-label={`View ${u.name}`}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => openEditModal(u)}
                            aria-label={`Edit ${u.name}`}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost-danger btn-sm"
                            disabled={isSelf}
                            title={isSelf ? 'Cannot delete active admin session' : 'Delete user'}
                            onClick={() => setDeletingUser(u)}
                            aria-label={`Delete ${u.name}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Profile Modal */}
      <Modal
        isOpen={Boolean(viewingUser)}
        onClose={() => setViewingUser(null)}
        title="Customer Profile"
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setViewingUser(null)}
          >
            Close
          </button>
        }
      >
        {viewingUser && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">User ID</div>
              <div className="detail-item-value">{viewingUser._id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Role</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingUser.role} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Full Name</div>
              <div className="detail-item-value">{viewingUser.name}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Email</div>
              <div className="detail-item-value">{viewingUser.email}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Phone</div>
              <div className="detail-item-value">{viewingUser.phone || 'Not provided'}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Registered On</div>
              <div className="detail-item-value">{formatDate(viewingUser.createdAt)}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => !saving && setEditingUser(null)}
        title={`Edit User — ${editingUser?.name || ''}`}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setEditingUser(null)}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-user-form"
              className="btn btn-secondary"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="edit-user-form" onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 14 }}>
          {editError && (
            <div className="alert alert-danger" style={{ marginBottom: 4 }}>
              {editError}
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="edit-user-name">Full Name *</label>
            <input
              id="edit-user-name"
              className="input"
              value={editForm.name}
              onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="edit-user-phone">Phone Number</label>
            <input
              id="edit-user-phone"
              className="input"
              value={editForm.phone}
              onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="edit-user-role">Role</label>
            <select
              id="edit-user-role"
              className="select"
              value={editForm.role}
              onChange={(e) => setEditForm((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete "${deletingUser?.name}" (${deletingUser?.email})?`}
        confirmLabel="Delete Account"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
}
