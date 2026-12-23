import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  Eye,
  CheckCircle2,
  KeyRound,
  Plus,
  RefreshCw,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import {
  getAllRentals,
  getRentalById,
  startRental,
  completeRental,
} from '../../services/rentalService';
import { getAllBookings } from '../../services/bookingService';
import {
  formatCurrency,
  formatDate,
  formatDateInput,
  getTodayDateInput,
  shortId,
  getErrorMessage,
} from '../../utils/formatters';

const LATE_FEE_PER_DAY = 500;

export default function RentalsPage() {
  const { showToast } = useToast();

  const [rentals, setRentals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [viewingRental, setViewingRental] = useState(null);
  const [completingRental, setCompletingRental] = useState(null);
  const [actualReturnDate, setActualReturnDate] = useState(getTodayDateInput());
  const [completing, setCompleting] = useState(false);

  const [startModalOpen, setStartModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [starting, setStarting] = useState(false);

  const loadRentalsData = useCallback(async () => {
    try {
      const [rentalRes, bookingRes] = await Promise.all([
        getAllRentals(),
        getAllBookings(),
      ]);
      setRentals(rentalRes.rentals || []);
      setBookings(bookingRes.bookings || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load rentals'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError('');
    return loadRentalsData();
  }, [loadRentalsData]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadRentalsData();
    })();
    return () => {
      active = false;
    };
  }, [loadRentalsData]);

  const filteredRentals = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rentals.filter((r) => {
      const matchesSearch =
        !term ||
        r._id?.toLowerCase().includes(term) ||
        r.customer?.name?.toLowerCase().includes(term) ||
        r.customer?.email?.toLowerCase().includes(term) ||
        r.vehicle?.vehicleName?.toLowerCase().includes(term) ||
        r.vehicle?.registrationNumber?.toLowerCase().includes(term);

      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rentals, search, statusFilter]);

  const eligibleBookings = useMemo(() => {
    const rentedBookingIds = new Set(
      rentals.map((r) => (typeof r.booking === 'object' ? r.booking?._id : r.booking))
    );
    return bookings.filter(
      (b) => b.status === 'confirmed' && !rentedBookingIds.has(b._id)
    );
  }, [bookings, rentals]);

  const lateFeePreview = useMemo(() => {
    if (!completingRental || !actualReturnDate) return { daysLate: 0, lateFee: 0 };
    const exp = new Date(completingRental.expectedReturnDate);
    const act = new Date(`${actualReturnDate}T00:00:00.000Z`);
    if (Number.isNaN(exp.getTime()) || Number.isNaN(act.getTime())) {
      return { daysLate: 0, lateFee: 0 };
    }
    const expDay = Date.UTC(exp.getUTCFullYear(), exp.getUTCMonth(), exp.getUTCDate());
    const actDay = Date.UTC(act.getUTCFullYear(), act.getUTCMonth(), act.getUTCDate());
    const daysLate = Math.max(0, Math.ceil((actDay - expDay) / (1000 * 60 * 60 * 24)));
    return {
      daysLate,
      lateFee: daysLate * LATE_FEE_PER_DAY,
    };
  }, [completingRental, actualReturnDate]);

  const handleStartRental = async (e) => {
    e.preventDefault();
    if (!selectedBookingId) {
      showToast('Please select a confirmed booking', 'warning');
      return;
    }
    setStarting(true);
    try {
      await startRental(selectedBookingId);
      showToast('Rental started successfully!', 'success');
      setStartModalOpen(false);
      setSelectedBookingId('');
      await fetchData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to start rental'), 'error');
    } finally {
      setStarting(false);
    }
  };

  const handleViewRental = async (rental) => {
    setViewingRental(rental);
    try {
      const res = await getRentalById(rental._id);
      if (res?.rental) setViewingRental(res.rental);
    } catch {
      // Keep list row details if detail refresh fails
    }
  };

  const handleCompleteRental = async (e) => {
    e.preventDefault();
    if (!completingRental) return;
    const pickupDateOnly = formatDateInput(completingRental.actualPickupDate);
    if (actualReturnDate && pickupDateOnly && actualReturnDate < pickupDateOnly) {
      showToast('Actual return date cannot be before pickup date', 'error');
      return;
    }
    setCompleting(true);
    try {
      const payload = actualReturnDate ? { actualReturnDate } : {};
      const res = await completeRental(completingRental._id, payload);
      showToast(
        `Rental completed! Late fee: ${formatCurrency(res.lateFee || 0)}`,
        'success'
      );
      setCompletingRental(null);
      await fetchData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to complete rental'), 'error');
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rental Management</h1>
          <p className="page-subtitle">
            Track active vehicle handovers, calculate late fees, and complete rentals
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchData}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSelectedBookingId(eligibleBookings[0]?._id || '');
              setStartModalOpen(true);
            }}
          >
            <Plus size={16} />
            Start Rental
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchData}>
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
                  placeholder="Search rental ID, customer, or vehicle..."
                  aria-label="Search rentals"
                />
              </div>

              <select
                className="select select-compact"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by rental status"
              >
                <option value="all">All Statuses</option>
                <option value="ongoing">Ongoing (Active)</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading rentals..." />
        ) : filteredRentals.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="No rentals found"
            description="Start a rental from a confirmed and paid booking to track it here."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rental ID</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Actual Pickup</th>
                  <th>Expected Return</th>
                  <th>Actual Return</th>
                  <th>Rental Amt</th>
                  <th>Late Fee</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRentals.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <span className="mono-id">{shortId(r._id)}</span>
                    </td>
                    <td>
                      <div className="fw-600">{r.customer?.name || 'Customer'}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {r.customer?.phone || r.customer?.email || ''}
                      </div>
                    </td>
                    <td>
                      <div className="fw-600">{r.vehicle?.vehicleName || 'Vehicle'}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {r.vehicle?.registrationNumber || ''}
                      </div>
                    </td>
                    <td>{formatDate(r.actualPickupDate)}</td>
                    <td>{formatDate(r.expectedReturnDate)}</td>
                    <td>{r.actualReturnDate ? formatDate(r.actualReturnDate) : '—'}</td>
                    <td>{formatCurrency(r.rentalAmount)}</td>
                    <td className={r.lateFee > 0 ? 'text-danger fw-600' : ''}>
                      {formatCurrency(r.lateFee)}
                    </td>
                    <td className="fw-700">{formatCurrency(r.totalAmount)}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleViewRental(r)}
                          aria-label="View rental details"
                        >
                          <Eye size={14} />
                        </button>
                        {r.status === 'ongoing' && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => {
                              setCompletingRental(r);
                              setActualReturnDate(getTodayDateInput());
                            }}
                          >
                            <CheckCircle2 size={14} />
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Rental Details Modal */}
      <Modal
        isOpen={Boolean(viewingRental)}
        onClose={() => setViewingRental(null)}
        title="Rental Details"
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setViewingRental(null)}
          >
            Close
          </button>
        }
      >
        {viewingRental && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">Rental ID</div>
              <div className="detail-item-value">{viewingRental._id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingRental.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Customer</div>
              <div className="detail-item-value">
                {viewingRental.customer?.name || '—'} ({viewingRental.customer?.email || '—'})
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Vehicle</div>
              <div className="detail-item-value">
                {viewingRental.vehicle?.vehicleName || '—'} ({viewingRental.vehicle?.registrationNumber || '—'})
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Actual Pickup Date</div>
              <div className="detail-item-value">{formatDate(viewingRental.actualPickupDate)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Expected Return Date</div>
              <div className="detail-item-value">{formatDate(viewingRental.expectedReturnDate)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Actual Return Date</div>
              <div className="detail-item-value">
                {viewingRental.actualReturnDate
                  ? formatDate(viewingRental.actualReturnDate)
                  : 'Ongoing'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Total Amount (incl. Late Fee)</div>
              <div className="detail-item-value">
                {formatCurrency(viewingRental.totalAmount)} (Late Fee: {formatCurrency(viewingRental.lateFee)})
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Start Rental Modal */}
      <Modal
        isOpen={startModalOpen}
        onClose={() => !starting && setStartModalOpen(false)}
        title="Start New Rental"
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setStartModalOpen(false)}
              disabled={starting}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="start-rental-form"
              className="btn btn-secondary"
              disabled={starting || eligibleBookings.length === 0}
            >
              {starting ? 'Starting...' : 'Start Rental'}
            </button>
          </>
        }
      >
        <form id="start-rental-form" onSubmit={handleStartRental}>
          {eligibleBookings.length === 0 ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              No confirmed bookings without an active rental are available. Confirm a booking and ensure customer payment is completed first.
            </div>
          ) : (
            <div className="form-field">
              <label className="form-label" htmlFor="booking-select">
                Select Confirmed Booking
              </label>
              <select
                id="booking-select"
                className="select"
                value={selectedBookingId}
                onChange={(e) => setSelectedBookingId(e.target.value)}
              >
                {eligibleBookings.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.customer?.name || 'Customer'} — {b.vehicle?.vehicleName || 'Vehicle'} ({formatDate(b.pickupDate)} → {formatDate(b.returnDate)})
                  </option>
                ))}
              </select>
              <span className="form-hint">
                Note: The backend verifies a successful payment and available vehicle status before starting.
              </span>
            </div>
          )}
        </form>
      </Modal>

      {/* Complete Rental Modal */}
      <Modal
        isOpen={Boolean(completingRental)}
        onClose={() => !completing && setCompletingRental(null)}
        title="Complete Rental"
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCompletingRental(null)}
              disabled={completing}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="complete-rental-form"
              className="btn btn-success"
              disabled={completing}
            >
              {completing ? 'Completing...' : 'Mark Completed'}
            </button>
          </>
        }
      >
        {completingRental && (
          <form
            id="complete-rental-form"
            onSubmit={handleCompleteRental}
            style={{ display: 'grid', gap: 14 }}
          >
            <div className="detail-item">
              <div className="detail-item-label">Vehicle &amp; Customer</div>
              <div className="detail-item-value">
                {completingRental.vehicle?.vehicleName} • {completingRental.customer?.name}
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="actual-return-date">
                Actual Return Date
              </label>
              <input
                id="actual-return-date"
                type="date"
                className="input"
                min={formatDateInput(completingRental.actualPickupDate) || undefined}
                max={getTodayDateInput()}
                value={actualReturnDate}
                onChange={(e) => setActualReturnDate(e.target.value)}
              />
              <span className="form-hint">
                Expected return: {formatDate(completingRental.expectedReturnDate)}
              </span>
            </div>

            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Estimated Late Fee</div>
                <div className="detail-item-value">
                  {formatCurrency(lateFeePreview.lateFee)} ({lateFeePreview.daysLate} day(s) late)
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Final Total</div>
                <div className="detail-item-value">
                  {formatCurrency(Number(completingRental.rentalAmount || 0) + lateFeePreview.lateFee)}
                </div>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
