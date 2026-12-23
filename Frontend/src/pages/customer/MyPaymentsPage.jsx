import { useState, useEffect, useMemo, useCallback } from 'react';
import { CreditCard, Eye, Plus, RefreshCw } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import {
  getMyPayments,
  getMyPaymentById,
  makePayment,
} from '../../services/paymentService';
import { getMyBookings } from '../../services/bookingService';
import {
  formatCurrency,
  formatDate,
  formatMethodLabel,
  shortId,
  getErrorMessage,
} from '../../utils/formatters';

export default function MyPaymentsPage() {
  const { showToast } = useToast();

  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewingPayment, setViewingPayment] = useState(null);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paying, setPaying] = useState(false);

  const loadPaymentsData = useCallback(async () => {
    try {
      const [pRes, bRes] = await Promise.all([getMyPayments(), getMyBookings()]);
      setPayments(pRes.payments || []);
      setBookings(bRes.bookings || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch payment history'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError('');
    return loadPaymentsData();
  }, [loadPaymentsData]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadPaymentsData();
    })();
    return () => {
      active = false;
    };
  }, [loadPaymentsData]);

  const unpaidConfirmedBookings = useMemo(() => {
    const paidIds = new Set(
      payments
        .filter((p) => p.status === 'successful')
        .map((p) => (typeof p.booking === 'object' ? p.booking?._id : p.booking))
    );
    return bookings.filter((b) => b.status === 'confirmed' && !paidIds.has(b._id));
  }, [bookings, payments]);

  const handleViewPayment = async (p) => {
    setViewingPayment(p);
    try {
      const res = await getMyPaymentById(p._id);
      if (res?.payment) setViewingPayment(res.payment);
    } catch {
      // Keep row details if single lookup fails
    }
  };

  const handleMakePayment = async (e) => {
    e.preventDefault();
    if (!selectedBookingId) return;
    setPaying(true);
    try {
      await makePayment({ bookingId: selectedBookingId, paymentMethod });
      showToast('Simulated payment completed successfully!', 'success');
      setPayModalOpen(false);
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
          <h1 className="page-title">My Payments</h1>
          <p className="page-subtitle">
            View payment receipts and complete payments for confirmed bookings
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
              setSelectedBookingId(unpaidConfirmedBookings[0]?._id || '');
              setPaymentMethod('upi');
              setPayModalOpen(true);
            }}
          >
            <Plus size={16} />
            Make Payment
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

      {unpaidConfirmedBookings.length > 0 && (
        <div className="alert alert-info">
          <span>
            You have <strong>{unpaidConfirmedBookings.length}</strong> confirmed booking(s) awaiting payment.
          </span>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              setSelectedBookingId(unpaidConfirmedBookings[0]._id);
              setPayModalOpen(true);
            }}
          >
            Pay Now
          </button>
        </div>
      )}

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading payment history..." />
        ) : payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payment records yet"
            description="Once your booking is confirmed by an admin, you can complete a simulated payment here."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Transaction ID</th>
                  <th>Booking ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const bookingId =
                    typeof p.booking === 'object' ? p.booking?._id : p.booking;
                  return (
                    <tr key={p._id}>
                      <td>
                        <span className="mono-id">{shortId(p._id)}</span>
                      </td>
                      <td>
                        <span className="mono-id">{p.transactionId}</span>
                      </td>
                      <td>
                        <span className="mono-id">{shortId(bookingId)}</span>
                      </td>
                      <td className="fw-700">{formatCurrency(p.amount)}</td>
                      <td>{formatMethodLabel(p.paymentMethod)}</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td>{formatDate(p.paymentDate || p.createdAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleViewPayment(p)}
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      <Modal
        isOpen={Boolean(viewingPayment)}
        onClose={() => setViewingPayment(null)}
        title="Payment Receipt"
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setViewingPayment(null)}
          >
            Close
          </button>
        }
      >
        {viewingPayment && (
          <div className="detail-grid">
            <div className="detail-item">
              <div className="detail-item-label">Transaction ID</div>
              <div className="detail-item-value">{viewingPayment.transactionId}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingPayment.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Amount</div>
              <div className="detail-item-value">{formatCurrency(viewingPayment.amount)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Method</div>
              <div className="detail-item-value">
                {formatMethodLabel(viewingPayment.paymentMethod)}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Payment Date</div>
              <div className="detail-item-value">
                {formatDate(viewingPayment.paymentDate || viewingPayment.createdAt)}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Booking ID</div>
              <div className="detail-item-value">
                {typeof viewingPayment.booking === 'object'
                  ? viewingPayment.booking?._id
                  : viewingPayment.booking}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Make Payment Modal */}
      <Modal
        isOpen={payModalOpen}
        onClose={() => !paying && setPayModalOpen(false)}
        title="Make Simulated Payment"
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setPayModalOpen(false)}
              disabled={paying}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="customer-pay-form"
              className="btn btn-success"
              disabled={paying || unpaidConfirmedBookings.length === 0}
            >
              {paying ? 'Processing...' : 'Submit Payment'}
            </button>
          </>
        }
      >
        <form
          id="customer-pay-form"
          onSubmit={handleMakePayment}
          style={{ display: 'grid', gap: 14 }}
        >
          {unpaidConfirmedBookings.length === 0 ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              You have no confirmed bookings awaiting payment. Bookings must be confirmed by an admin before payment.
            </div>
          ) : (
            <>
              <div className="form-field">
                <label className="form-label" htmlFor="pay-booking-select">
                  Select Confirmed Booking
                </label>
                <select
                  id="pay-booking-select"
                  className="select"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                >
                  {unpaidConfirmedBookings.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.vehicle?.vehicleName || 'Vehicle'} — {formatCurrency(b.totalAmount)} ({formatDate(b.pickupDate)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pay-method-select">
                  Payment Method
                </label>
                <select
                  id="pay-method-select"
                  className="select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="upi">UPI</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="net_banking">Net Banking</option>
                </select>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
}
