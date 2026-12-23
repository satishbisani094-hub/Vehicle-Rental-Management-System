import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  KeyRound,
  IndianRupee,
  Car,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { useAuth } from '../../context/useAuth';
import { getMyBookings } from '../../services/bookingService';
import { getMyPayments } from '../../services/paymentService';
import { getMyRentals } from '../../services/rentalService';
import { getAllVehicles } from '../../services/vehicleService';
import {
  formatCurrency,
  formatDate,
  formatMethodLabel,
  getErrorMessage,
} from '../../utils/formatters';

export default function CustomerOverview() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [availableCount, setAvailableCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomerOverview = useCallback(async () => {
    try {
      const [bRes, pRes, rRes, vRes] = await Promise.all([
        getMyBookings(),
        getMyPayments(),
        getMyRentals(),
        getAllVehicles(),
      ]);
      setBookings(bRes.bookings || []);
      setPayments(pRes.payments || []);
      setRentals(rRes.rentals || []);
      setAvailableCount(
        (vRes.vehicles || []).filter((v) => v.status === 'available').length
      );
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadData = useCallback(() => {
    setLoading(true);
    setError('');
    return fetchCustomerOverview();
  }, [fetchCustomerOverview]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await fetchCustomerOverview();
    })();
    return () => {
      active = false;
    };
  }, [fetchCustomerOverview]);

  const stats = useMemo(() => {
    const pendingOrConfirmed = bookings.filter(
      (b) => b.status === 'pending' || b.status === 'confirmed'
    ).length;
    const activeRentals = rentals.filter((r) => r.status === 'ongoing').length;
    const totalPaid = payments
      .filter((p) => p.status === 'successful')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    return {
      totalBookings: bookings.length,
      pendingOrConfirmed,
      activeRentals,
      totalPaid,
    };
  }, [bookings, payments, rentals]);

  if (loading) {
    return <LoadingSpinner label="Loading your customer dashboard..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name || 'Customer'}</h1>
          <p className="page-subtitle">
            Track your bookings, payments, active rentals, and explore {availableCount} available vehicles
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={loadData}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <Link to="/customer/vehicles" className="btn btn-secondary">
            <Car size={16} />
            Browse Vehicles
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      <div className="kpi-grid">
        <StatCard
          label="My Bookings"
          value={stats.totalBookings}
          subtext="Total trips requested"
          icon={CalendarCheck}
          tone="navy"
        />
        <StatCard
          label="Active Bookings"
          value={stats.pendingOrConfirmed}
          subtext="Pending & confirmed"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Active Rentals"
          value={stats.activeRentals}
          subtext="Currently on the road"
          icon={KeyRound}
          tone="orange"
        />
        <StatCard
          label="Total Spent"
          value={formatCurrency(stats.totalPaid)}
          subtext="Successful payments"
          icon={IndianRupee}
          tone="success"
        />
      </div>

      <div className="charts-grid">
        <div className="card col-span-8">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Bookings</h2>
              <p className="card-subtitle">Your latest vehicle reservations</p>
            </div>
            <Link to="/customer/bookings" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          {bookings.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No bookings yet"
              description="Browse our fleet and book your first vehicle in minutes."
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
                    <th>Vehicle</th>
                    <th>Pickup</th>
                    <th>Return</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 5).map((b) => (
                    <tr key={b._id}>
                      <td className="fw-600">{b.vehicle?.vehicleName || 'Vehicle'}</td>
                      <td>{formatDate(b.pickupDate)}</td>
                      <td>{formatDate(b.returnDate)}</td>
                      <td className="fw-700">{formatCurrency(b.totalAmount)}</td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card col-span-4">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Payments</h2>
              <p className="card-subtitle">Your payment history</p>
            </div>
            <Link to="/customer/payments" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          {payments.length === 0 ? (
            <EmptyState
              title="No payments yet"
              description="Confirmed bookings can be paid from My Bookings or My Payments."
            />
          ) : (
            <div className="card-body" style={{ display: 'grid', gap: 12 }}>
              {payments.slice(0, 4).map((p) => (
                <div
                  key={p._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <div className="fw-600" style={{ fontSize: 13.5 }}>
                      {formatMethodLabel(p.paymentMethod)}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {formatDate(p.paymentDate || p.createdAt)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="fw-700" style={{ color: 'var(--color-primary)' }}>
                      {formatCurrency(p.amount)}
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
