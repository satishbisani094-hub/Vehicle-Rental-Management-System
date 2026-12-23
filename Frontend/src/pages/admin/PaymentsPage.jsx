import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search,
  Eye,
  RotateCcw,
  CreditCard,
  RefreshCw,
  Edit3,
} from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/useToast';
import {
  getAllPayments,
  getPaymentById,
  updatePaymentStatus,
  refundPayment,
} from '../../services/paymentService';
import {
  formatCurrency,
  formatDate,
  formatMethodLabel,
  shortId,
  getErrorMessage,
} from '../../utils/formatters';

export default function PaymentsPage() {
  const { showToast } = useToast();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  const [viewingPayment, setViewingPayment] = useState(null);
  const [statusModalPayment, setStatusModalPayment] = useState(null);
  const [nextStatus, setNextStatus] = useState('successful');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [refundingPayment, setRefundingPayment] = useState(null);
  const [refunding, setRefunding] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      const data = await getAllPayments();
      setPayments(data.payments || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load payments'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPayments = useCallback(() => {
    setLoading(true);
    setError('');
    return loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadPayments();
    })();
    return () => {
      active = false;
    };
  }, [loadPayments]);

  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase();
    return payments.filter((p) => {
      const bookingId = typeof p.booking === 'object' ? p.booking?._id : p.booking;
      const matchesSearch =
        !term ||
        p._id?.toLowerCase().includes(term) ||
        p.transactionId?.toLowerCase().includes(term) ||
        bookingId?.toLowerCase().includes(term) ||
        p.customer?.name?.toLowerCase().includes(term) ||
        p.customer?.email?.toLowerCase().includes(term);

      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesMethod = methodFilter === 'all' || p.paymentMethod === methodFilter;
      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, search, statusFilter, methodFilter]);

  const handleViewPayment = async (p) => {
    setViewingPayment(p);
    try {
      const res = await getPaymentById(p._id);
      if (res?.payment) setViewingPayment(res.payment);
    } catch {
      // Keep table row details if detail lookup fails
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!statusModalPayment) return;
    setUpdatingStatus(true);
    try {
      const res = await updatePaymentStatus(statusModalPayment._id, nextStatus);
      setPayments((prev) =>
        prev.map((item) =>
          item._id === statusModalPayment._id
            ? { ...item, status: res.payment?.status || nextStatus }
            : item
        )
      );
      showToast('Payment status updated successfully', 'success');
      setStatusModalPayment(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to update payment status'), 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundingPayment) return;
    setRefunding(true);
    try {
      const res = await refundPayment(refundingPayment._id);
      setPayments((prev) =>
        prev.map((item) =>
          item._id === refundingPayment._id
            ? {
                ...item,
                status: res.payment?.status || 'refunded',
                refundDate: res.payment?.refundDate || new Date().toISOString(),
              }
            : item
        )
      );
      showToast('Simulated refund processed successfully', 'success');
      setRefundingPayment(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to process refund'), 'error');
    } finally {
      setRefunding(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payment Management</h1>
          <p className="page-subtitle">
            Monitor simulated payment records, update statuses, and process refunds
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchPayments}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchPayments}>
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
                  placeholder="Search payment ID, transaction ID, booking, or customer..."
                  aria-label="Search payments"
                />
              </div>

              <select
                className="select select-compact"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by payment status"
              >
                <option value="all">All Statuses</option>
                <option value="successful">Successful</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <select
                className="select select-compact"
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                aria-label="Filter by payment method"
              >
                <option value="all">All Methods</option>
                <option value="upi">UPI</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="net_banking">Net Banking</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading payment records..." />
        ) : filteredPayments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payment records found"
            description="No payments match your search or filters."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Customer</th>
                  <th>Booking ID</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Payment Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((p) => {
                  const bookingId =
                    typeof p.booking === 'object' ? p.booking?._id : p.booking;
                  return (
                    <tr key={p._id}>
                      <td>
                        <span className="mono-id" title={p._id}>{shortId(p._id)}</span>
                        <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 3 }}>
                          {p.transactionId}
                        </div>
                      </td>
                      <td>
                        <div className="fw-600">{p.customer?.name || 'Customer'}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                          {p.customer?.email || ''}
                        </div>
                      </td>
                      <td>
                        <span className="mono-id" title={bookingId}>
                          {shortId(bookingId)}
                        </span>
                      </td>
                      <td className="fw-700">{formatCurrency(p.amount)}</td>
                      <td>{formatMethodLabel(p.paymentMethod)}</td>
                      <td>
                        <StatusBadge status={p.status} />
                      </td>
                      <td>{formatDate(p.paymentDate || p.createdAt)}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleViewPayment(p)}
                            aria-label="View payment details"
                          >
                            <Eye size={14} />
                          </button>

                          {p.status !== 'refunded' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setStatusModalPayment(p);
                                setNextStatus(p.status);
                              }}
                              title="Update payment status"
                            >
                              <Edit3 size={14} />
                              Status
                            </button>
                          )}

                          {p.status === 'successful' && (
                            <button
                              type="button"
                              className="btn btn-ghost-danger btn-sm"
                              onClick={() => setRefundingPayment(p)}
                              title="Process simulated refund"
                            >
                              <RotateCcw size={14} />
                              Refund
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

      {/* View Payment Modal */}
      <Modal
        isOpen={Boolean(viewingPayment)}
        onClose={() => setViewingPayment(null)}
        title="Payment Details"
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
              <div className="detail-item-label">Payment ID</div>
              <div className="detail-item-value">{viewingPayment._id}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Transaction ID</div>
              <div className="detail-item-value">{viewingPayment.transactionId}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Customer</div>
              <div className="detail-item-value">
                {viewingPayment.customer?.name || '—'} ({viewingPayment.customer?.email || '—'})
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
            <div className="detail-item">
              <div className="detail-item-label">Amount</div>
              <div className="detail-item-value">{formatCurrency(viewingPayment.amount)}</div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Payment Method</div>
              <div className="detail-item-value">
                {formatMethodLabel(viewingPayment.paymentMethod)}
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Status</div>
              <div className="detail-item-value">
                <StatusBadge status={viewingPayment.status} />
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-item-label">Payment Date</div>
              <div className="detail-item-value">
                {formatDate(viewingPayment.paymentDate || viewingPayment.createdAt)}
              </div>
            </div>
            {viewingPayment.refundDate && (
              <div className="detail-item">
                <div className="detail-item-label">Refund Date</div>
                <div className="detail-item-value">{formatDate(viewingPayment.refundDate)}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={Boolean(statusModalPayment)}
        onClose={() => !updatingStatus && setStatusModalPayment(null)}
        title="Update Payment Status"
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setStatusModalPayment(null)}
              disabled={updatingStatus}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="payment-status-form"
              className="btn btn-secondary"
              disabled={updatingStatus}
            >
              {updatingStatus ? 'Updating...' : 'Update Status'}
            </button>
          </>
        }
      >
        <form id="payment-status-form" onSubmit={handleUpdateStatus}>
          <div className="form-field">
            <label className="form-label" htmlFor="payment-status-select">
              New Payment Status
            </label>
            <select
              id="payment-status-select"
              className="select"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="successful">Successful</option>
              <option value="failed">Failed</option>
            </select>
            <span className="form-hint">
              To refund a successful payment, use the Refund action instead.
            </span>
          </div>
        </form>
      </Modal>

      {/* Refund Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(refundingPayment)}
        onClose={() => setRefundingPayment(null)}
        onConfirm={handleConfirmRefund}
        title="Process Simulated Refund"
        message={`Refund ${formatCurrency(refundingPayment?.amount)} for transaction ${refundingPayment?.transactionId}? Refunded payments cannot be changed later.`}
        confirmLabel="Process Refund"
        confirmVariant="danger"
        loading={refunding}
      />
    </div>
  );
}
