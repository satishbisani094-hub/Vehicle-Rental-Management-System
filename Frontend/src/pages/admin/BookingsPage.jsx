import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  Eye,
  Check,
  XCircle,
  KeyRound,
  RefreshCw,
  CalendarCheck,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import { getAllBookings, updateBookingStatus } from '../../services/bookingService';
import { startRental } from '../../services/rentalService';
import {
  formatCurrency,
  formatDate,
  shortId,
  getErrorMessage,
} from '../../utils/formatters';

export default function BookingsPage() {
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [viewingBooking, setViewingBooking] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // { booking, type: 'confirm'|'cancel'|'startRental' }
  const [processing, setProcessing] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const data = await getAllBookings();
      setBookings(data.bookings || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch bookings'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBookings = useCallback(() => {
    setLoading(true);
    setError('');
    return loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadBookings();
    })();
    return () => {
      active = false;
    };
  }, [loadBookings]);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesSearch =
        !term ||
        b._id?.toLowerCase().includes(term) ||
        b.customer?.name?.toLowerCase().includes(term) ||
        b.customer?.email?.toLowerCase().includes(term) ||
        b.vehicle?.vehicleName?.toLowerCase().includes(term) ||
        b.vehicle?.registrationNumber?.toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const { booking, type } = pendingAction;
    setProcessing(true);

    try {
      if (type === 'confirm' || type === 'cancel') {
        const nextStatus = type === 'confirm' ? 'confirmed' : 'cancelled';
        const res = await updateBookingStatus(booking._id, nextStatus);
        setBookings((prev) =>
          prev.map((item) =>
            item._id === booking._id
              ? { ...item, status: res.booking?.status || nextStatus }
              : item
          )
        );
        showToast(`Booking ${nextStatus} successfully`, 'success');
      } else if (type === 'startRental') {
        await startRental(booking._id);
        showToast('Rental started successfully! Vehicle marked as booked.', 'success');
        await fetchBookings();
      }
      setPendingAction(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Action failed'), 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Booking Management</h1>
          <p className="page-subtitle">
            Review customer reservations, confirm or cancel pending bookings, and initiate rentals
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchBookings}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchBookings}>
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
                  placeholder="Search booking ID, customer, or vehicle..."
                  aria-label="Search bookings"
                />
              </div>

              <select
                className="select select-compact"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter bookings by status"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div style={{ fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 600 }}>
              Showing {filteredBookings.length} of {bookings.length} bookings
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading bookings..." />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No bookings found"
            description="No bookings match your current filter criteria."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Pickup Date</th>
                  <th>Return Date</th>
                  <th>Days</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <span className="mono-id" title={b._id}>{shortId(b._id)}</span>
                    </td>
                    <td>
                      <div className="fw-600">{b.customer?.name || 'Unknown'}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {b.customer?.email || ''}
                      </div>
                    </td>
                    <td>
                      <div className="fw-600">{b.vehicle?.vehicleName || 'Unknown'}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {b.vehicle?.registrationNumber || ''}
                      </div>
                    </td>
                    <td>{formatDate(b.pickupDate)}</td>
                    <td>{formatDate(b.returnDate)}</td>
                    <td>{b.numberOfDays}</td>
                    <td className="fw-700">{formatCurrency(b.totalAmount)}</td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setViewingBooking(b)}
                          aria-label="View booking details"
                        >
                          <Eye size={14} />
                        </button>

                        {b.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() =>
                                setPendingAction({ booking: b, type: 'confirm' })
                              }
                              title="Confirm booking"
                            >
                              <Check size={14} />
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost-danger btn-sm"
                              onClick={() =>
                                setPendingAction({ booking: b, type: 'cancel' })
                              }
                              title="Cancel booking"
                            >
                              <XCircle size={14} />
                            </button>
                          </>
                        )}

                        {b.status === 'confirmed' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              setPendingAction({ booking: b, type: 'startRental' })
                            }
                            title="Start rental (requires successful payment)"
                          >
                            <KeyRound size={14} />
                            Start Rental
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

      {/* Booking Detail Modal */}
      <Modal
        isOpen={Boolean(viewingBooking)}
        onClose={() => setViewingBooking(null)}
        title="Booking Details"
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setViewingBooking(null)}
          >
            Close
          </button>
        }
      >
        {viewingBooking && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">Booking ID</div>
              <div className="detail-item-value">{viewingBooking._id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingBooking.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Customer</div>
              <div className="detail-item-value">
                {viewingBooking.customer?.name || '—'} ({viewingBooking.customer?.email || '—'})
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Customer Phone</div>
              <div className="detail-item-value">
                {viewingBooking.customer?.phone || 'Not provided'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Vehicle</div>
              <div className="detail-item-value">
                {viewingBooking.vehicle?.vehicleName || '—'} ({viewingBooking.vehicle?.registrationNumber || '—'})
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Daily Rate</div>
              <div className="detail-item-value">
                {formatCurrency(viewingBooking.pricePerDay)}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Pickup Date</div>
              <div className="detail-item-value">{formatDate(viewingBooking.pickupDate)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Return Date</div>
              <div className="detail-item-value">{formatDate(viewingBooking.returnDate)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Duration</div>
              <div className="detail-item-value">{viewingBooking.numberOfDays} day(s)</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Total Amount</div>
              <div className="detail-item-value">
                {formatCurrency(viewingBooking.totalAmount)}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Action Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
        title={
          pendingAction?.type === 'confirm'
            ? 'Confirm Booking'
            : pendingAction?.type === 'cancel'
              ? 'Cancel Booking'
              : 'Start Rental'
        }
        message={
          pendingAction?.type === 'confirm'
            ? `Confirm booking ${shortId(pendingAction?.booking?._id)} for ${pendingAction?.booking?.customer?.name || 'this customer'}?`
            : pendingAction?.type === 'cancel'
              ? `Cancel booking ${shortId(pendingAction?.booking?._id)}? Cancelled bookings cannot be restored.`
              : `Start rental for booking ${shortId(pendingAction?.booking?._id)}? Note: Backend requires a successful payment and an available vehicle.`
        }
        confirmLabel={
          pendingAction?.type === 'confirm'
            ? 'Confirm Booking'
            : pendingAction?.type === 'cancel'
              ? 'Cancel Booking'
              : 'Start Rental'
        }
        confirmVariant={
          pendingAction?.type === 'cancel'
            ? 'danger'
            : pendingAction?.type === 'confirm'
              ? 'success'
              : 'secondary'
        }
        loading={processing}
      />
    </div>
  );
}
