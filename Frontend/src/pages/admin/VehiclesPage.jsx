import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Trash2,
  Car,
  RefreshCw,
} from 'lucide-react';
import VehicleCard from '../../components/VehicleCard';
import VehicleFormModal from '../../components/VehicleFormModal';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import {
  getAllVehicles,
  getVehicleById,
  addVehicle,
  updateVehicle,
  deleteVehicle,
} from '../../services/vehicleService';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';

export default function VehiclesPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewMode, setViewMode] = useState('grid');
  const search = searchParams.get('q') || '';
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [viewingVehicle, setViewingVehicle] = useState(null);
  const [deletingVehicle, setDeletingVehicle] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadVehicles = useCallback(async () => {
    try {
      const data = await getAllVehicles();
      setVehicles(data.vehicles || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load vehicles'));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    setError('');
    loadVehicles();
  };

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadVehicles();
    })();
    return () => {
      active = false;
    };
  }, [loadVehicles]);

  const handleSearchChange = (value) => {
    if (value) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesSearch =
        !term ||
        v.vehicleName?.toLowerCase().includes(term) ||
        v.brand?.toLowerCase().includes(term) ||
        v.model?.toLowerCase().includes(term) ||
        v.registrationNumber?.toLowerCase().includes(term);

      const matchesType = typeFilter === 'all' || v.vehicleType === typeFilter;
      const matchesStatus = statusFilter === 'all' || v.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [vehicles, search, typeFilter, statusFilter]);

  const handleViewVehicle = async (vehicle) => {
    setViewingVehicle(vehicle);
    try {
      const res = await getVehicleById(vehicle._id);
      if (res?.vehicle) setViewingVehicle(res.vehicle);
    } catch {
      // Keep card/table row data if detail refresh fails
    }
  };

  const handleSaveVehicle = async (payload) => {
    setSubmitting(true);
    try {
      if (editingVehicle) {
        const res = await updateVehicle(editingVehicle._id, payload);
        setVehicles((prev) =>
          prev.map((v) => (v._id === editingVehicle._id ? res.vehicle : v))
        );
        showToast('Vehicle updated successfully', 'success');
      } else {
        const res = await addVehicle(payload);
        setVehicles((prev) => [res.vehicle, ...prev]);
        showToast('Vehicle added successfully', 'success');
      }
      setFormOpen(false);
      setEditingVehicle(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to save vehicle'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingVehicle) return;
    setDeleting(true);
    try {
      await deleteVehicle(deletingVehicle._id);
      setVehicles((prev) => prev.filter((v) => v._id !== deletingVehicle._id));
      showToast('Vehicle deleted successfully', 'success');
      setDeletingVehicle(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to delete vehicle'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicle Management</h1>
          <p className="page-subtitle">
            Add, update, inspect, and manage fleet availability ({vehicles.length} vehicles)
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={handleRefresh}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setEditingVehicle(null);
              setFormOpen(true);
            }}
          >
            <Plus size={16} />
            Add Vehicle
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={handleRefresh}>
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
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search name, brand, model, or reg #..."
                  aria-label="Search vehicles"
                />
              </div>

              <select
                className="select select-compact"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by vehicle type"
              >
                <option value="all">All Types</option>
                <option value="car">Car</option>
                <option value="suv">SUV</option>
                <option value="bike">Bike</option>
                <option value="van">Van</option>
              </select>

              <select
                className="select select-compact"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by availability status"
              >
                <option value="all">All Statuses</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            <div className="segmented-control" role="group" aria-label="View mode">
              <button
                type="button"
                className={`segmented-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={14} />
                Grid
              </button>
              <button
                type="button"
                className={`segmented-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
              >
                <List size={14} />
                Table
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading fleet vehicles..." />
      ) : filteredVehicles.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Car}
            title="No vehicles match your filters"
            description="Try adjusting your search or filter criteria, or add a new vehicle to your fleet."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingVehicle(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={15} />
                Add Vehicle
              </button>
            }
          />
        </div>
      ) : viewMode === 'grid' ? (
        <div className="vehicles-grid">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle._id}
              vehicle={vehicle}
              isAdmin
              onView={handleViewVehicle}
              onEdit={(v) => {
                setEditingVehicle(v);
                setFormOpen(true);
              }}
              onDelete={setDeletingVehicle}
            />
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Type</th>
                  <th>Reg. Number</th>
                  <th>Specs</th>
                  <th>Price / Day</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredVehicles.map((v) => (
                  <tr key={v._id}>
                    <td>
                      <div className="fw-600">{v.vehicleName}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {v.brand} {v.model} ({v.manufacturingYear})
                      </div>
                    </td>
                    <td style={{ textTransform: 'uppercase', fontWeight: 600, fontSize: 12 }}>
                      {v.vehicleType}
                    </td>
                    <td>
                      <span className="mono-id">{v.registrationNumber}</span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>
                      {v.fuelType} • {v.transmission} • {v.seatingCapacity} seats
                    </td>
                    <td className="fw-700">{formatCurrency(v.pricePerDay)}</td>
                    <td>
                      <StatusBadge status={v.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleViewVehicle(v)}
                          aria-label={`View ${v.vehicleName}`}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setEditingVehicle(v);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${v.vehicleName}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost-danger btn-sm"
                          onClick={() => setDeletingVehicle(v)}
                          aria-label={`Delete ${v.vehicleName}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formOpen && (
        <VehicleFormModal
          key={editingVehicle?._id || 'new-vehicle'}
          isOpen={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditingVehicle(null);
          }}
          onSubmit={handleSaveVehicle}
          initialVehicle={editingVehicle}
          submitting={submitting}
        />
      )}

      <Modal
        isOpen={Boolean(viewingVehicle)}
        onClose={() => setViewingVehicle(null)}
        title={viewingVehicle?.vehicleName || 'Vehicle Details'}
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setViewingVehicle(null)}
          >
            Close
          </button>
        }
      >
        {viewingVehicle && (
          <div style={{ display: 'grid', gap: 16 }}>
            {viewingVehicle.imageUrl && (
              <img
                src={viewingVehicle.imageUrl}
                alt={viewingVehicle.vehicleName}
                style={{
                  width: '100%',
                  height: 210,
                  objectFit: 'cover',
                  borderRadius: 12,
                  border: '1px solid var(--color-border)',
                }}
              />
            )}
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Brand &amp; Model</div>
                <div className="detail-item-value">
                  {viewingVehicle.brand} {viewingVehicle.model}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Registration Number</div>
                <div className="detail-item-value">{viewingVehicle.registrationNumber}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Vehicle Type</div>
                <div className="detail-item-value" style={{ textTransform: 'uppercase' }}>
                  {viewingVehicle.vehicleType}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Status</div>
                <div className="detail-item-value">
                  <StatusBadge status={viewingVehicle.status} />
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Price Per Day</div>
                <div className="detail-item-value">
                  {formatCurrency(viewingVehicle.pricePerDay)}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Manufacturing Year</div>
                <div className="detail-item-value">{viewingVehicle.manufacturingYear}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Fuel &amp; Transmission</div>
                <div className="detail-item-value" style={{ textTransform: 'capitalize' }}>
                  {viewingVehicle.fuelType} • {viewingVehicle.transmission}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Seating Capacity</div>
                <div className="detail-item-value">{viewingVehicle.seatingCapacity} seats</div>
              </div>
            </div>

            {viewingVehicle.description && (
              <div className="detail-item">
                <div className="detail-item-label">Description</div>
                <div className="detail-item-value" style={{ fontWeight: 500 }}>
                  {viewingVehicle.description}
                </div>
              </div>
            )}

            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              Added on {formatDate(viewingVehicle.createdAt)}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingVehicle)}
        onClose={() => setDeletingVehicle(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Vehicle"
        message={`Are you sure you want to delete "${deletingVehicle?.vehicleName}" (${deletingVehicle?.registrationNumber})? Vehicles with existing booking or rental records cannot be deleted.`}
        confirmLabel="Delete Vehicle"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
}
