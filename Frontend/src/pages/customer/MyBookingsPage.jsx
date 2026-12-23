import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Eye,
  XCircle,
  CreditCard,
  CalendarCheck,
  RefreshCw,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import { getMyBookings, cancelMyBooking } from '../../services/bookingService';
import { getMyPayments, makePayment } from '../../services/paymentService';
import {
  formatCurrency,
  formatDate,
  shortId,
  getErrorMessage,
} from '../../utils/formatters';

export default function MyBookingsPage() {
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [viewingBooking, setViewingBooking] = useState(null);
  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [payingBooking, setPayingBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paying, setPaying] = useState(false);

  const loadBookingsAndPayments = useCallback(async () => {
    try {
      const [bRes, pRes] = await Promise.all([
        getMyBookings(statusFilter !== 'all' ? statusFilter : undefined),
        getMyPayments(),
      ]);
      setBookings(bRes.bookings || []);
      setPayments(pRes.payments || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch your bookings'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError('');
    return loadBookingsAndPayments();
  }, [loadBookingsAndPayments]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadBookingsAndPayments();
    })();
    return () => {
      active = false;
    };
  }, [loadBookingsAndPayments]);

  const paidBookingIds = useMemo(() => {
    const ids = new Set();
    payments.forEach((p) => {
      if (p.status === 'successful') {
        const bId = typeof p.booking === 'object' ? p.booking?._id : p.booking;
        if (bId) ids.add(bId);
      }
    });
    return ids;
  }, [payments]);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (!term) return true;
      return (
        b._id?.toLowerCase().includes(term) ||
        b.vehicle?.vehicleName?.toLowerCase().includes(term) ||
        b.vehicle?.registrationNumber?.toLowerCase().includes(term)
      );
    });
  }, [bookings, search]);

  const handleCancelBooking = async () => {
    if (!cancellingBooking) return;
    setCancelling(true);
    try {
      await cancelMyBooking(cancellingBooking._id);
      showToast('Booking cancelled successfully', 'success');
      setCancellingBooking(null);
      await fetchData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to cancel booking'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleMakePayment = async (e) => {
    e.preventDefault();
    if (!payingBooking) return;
    setPaying(true);
    try {
      await makePayment({
        bookingId: payingBooking._id,
        paymentMethod,
      });
      showToast('Simulated payment successful!', 'success');
      setPayingBooking(null);
      await fetchData();
    } catch (err) {
      showToast(getErrorMessage(err, 'Payment failed'), 'error');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">
            Track your reservation status, pay for confirmed bookings, or cancel upcoming trips
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchData}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <Link to="/customer/vehicles" className="btn btn-secondary">
            Book Vehicle
          </Link>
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
                  placeholder="Search booking ID or vehicle..."
                  aria-label="Search my bookings"
                />
              </div>

              <select
                className="select select-compact"
                value={statusFilter}
                onChange={(e) => {
                  setLoading(true);
                  setStatusFilter(e.target.value);
                }}
                aria-label="Filter bookings by status"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading your bookings..." />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No bookings found"
            description="You have no bookings matching the selected filter."
            action={
              <Link to="/customer/vehicles" className="btn btn-secondary btn-sm">
                Browse Vehicles
              </Link>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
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
                {filteredBookings.map((b) => {
                  const isPaid = paidBookingIds.has(b._id);
                  return (
                    <tr key={b._id}>
                      <td>
                        <span className="mono-id">{shortId(b._id)}</span>
                      </td>
                      <td>
                        <div className="fw-600">{b.vehicle?.vehicleName || 'Vehicle'}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                          {b.vehicle?.registrationNumber || ''}
                        </div>
                      </td>
                      <td>{formatDate(b.pickupDate)}</td>
                      <td>{formatDate(b.returnDate)}</td>
                      <td>{b.numberOfDays}</td>
                      <td className="fw-700">{formatCurrency(b.totalAmount)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <StatusBadge status={b.status} />
                          {isPaid && <StatusBadge status="successful" />}
                        </div>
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

                          {b.status === 'confirmed' && !isPaid && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => {
                                setPayingBooking(b);
                                setPaymentMethod('upi');
                              }}
                            >
                              <CreditCard size={14} />
                              Pay Now
                            </button>
                          )}

                          {(b.status === 'pending' || b.status === 'confirmed') && (
                            <button
                              type="button"
                              className="btn btn-ghost-danger btn-sm"
                              onClick={() => setCancellingBooking(b)}
                            >
                              <XCircle size={14} />
                              Cancel
                            </button>
                          )}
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

      {/* Booking Details Modal */}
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

      {/* Simulated Payment Modal */}
      <Modal
        isOpen={Boolean(payingBooking)}
        onClose={() => !paying && setPayingBooking(null)}
        title="Complete Simulated Payment"
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setPayingBooking(null)}
              disabled={paying}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="booking-pay-form"
              className="btn btn-success"
              disabled={paying}
            >
              {paying ? 'Processing...' : `Pay ${formatCurrency(payingBooking?.totalAmount)}`}
            </button>
          </>
        }
      >
        {payingBooking && (
          <form
            id="booking-pay-form"
            onSubmit={handleMakePayment}
            style={{ display: 'grid', gap: 14 }}
          >
            <div className="detail-item">
              <div className="detail-item-label">Vehicle</div>
              <div className="detail-item-value">
                {payingBooking.vehicle?.vehicleName || 'Vehicle'}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Amount Due</div>
              <div className="detail-item-value" style={{ color: 'var(--color-secondary)' }}>
                {formatCurrency(payingBooking.totalAmount)}
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="pay-method">Payment Method</label>
              <select
                id="pay-method"
                className="select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="upi">UPI</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="net_banking">Net Banking</option>
              </select>
              <span className="form-hint">
                Simulated payment record — no real card or bank charge is performed.
              </span>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Booking Dialog */}
      <ConfirmDialog
        isOpen={Boolean(cancellingBooking)}
        onClose={() => setCancellingBooking(null)}
        onConfirm={handleCancelBooking}
        title="Cancel Booking"
        message={`Are you sure you want to cancel your booking for ${cancellingBooking?.vehicle?.vehicleName || 'this vehicle'} (${formatDate(cancellingBooking?.pickupDate)} → ${formatDate(cancellingBooking?.returnDate)})?`}
        confirmLabel="Cancel Booking"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
}
