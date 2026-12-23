import { useState, useEffect, useCallback } from 'react';
import { KeyRound, RefreshCw } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { getMyRentals } from '../../services/rentalService';
import {
  formatCurrency,
  formatDate,
  shortId,
  getErrorMessage,
} from '../../utils/formatters';

export default function MyRentalsPage() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRentals = useCallback(async () => {
    try {
      const data = await getMyRentals();
      setRentals(data.rentals || []);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch your rentals'));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRentals = useCallback(() => {
    setLoading(true);
    setError('');
    return loadRentals();
  }, [loadRentals]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadRentals();
    })();
    return () => {
      active = false;
    };
  }, [loadRentals]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Rentals</h1>
          <p className="page-subtitle">
            View active vehicle handovers, return dates, late fees, and completed trips
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={fetchRentals}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={fetchRentals}>
            Retry
          </button>
        </div>
      )}

      <div className="card">
        {loading ? (
          <LoadingSpinner label="Loading your rentals..." />
        ) : rentals.length === 0 ? (
          <EmptyState
            icon={KeyRound}
            title="No rentals yet"
            description="Your active and completed vehicle rentals will appear here once handover begins."
          />
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rental ID</th>
                  <th>Vehicle</th>
                  <th>Pickup Date</th>
                  <th>Expected Return</th>
                  <th>Actual Return</th>
                  <th>Rental Amt</th>
                  <th>Late Fee</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rentals.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <span className="mono-id">{shortId(r._id)}</span>
                    </td>
                    <td>
                      <div className="fw-600">{r.vehicle?.vehicleName || 'Vehicle'}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        {r.vehicle?.registrationNumber || ''}
                      </div>
                    </td>
                    <td>{formatDate(r.actualPickupDate)}</td>
                    <td>{formatDate(r.expectedReturnDate)}</td>
                    <td>{r.actualReturnDate ? formatDate(r.actualReturnDate) : 'In progress'}</td>
                    <td>{formatCurrency(r.rentalAmount)}</td>
                    <td className={r.lateFee > 0 ? 'text-danger fw-600' : ''}>
                      {formatCurrency(r.lateFee)}
                    </td>
                    <td className="fw-700">{formatCurrency(r.totalAmount)}</td>
                    <td>
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
