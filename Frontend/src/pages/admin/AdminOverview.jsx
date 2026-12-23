import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  CheckCircle2,
  KeyRound,
  Users,
  CalendarCheck,
  Clock,
  IndianRupee,
  Activity,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { getAllVehicles } from '../../services/vehicleService';
import { getAllUsers } from '../../services/userService';
import { getAllBookings } from '../../services/bookingService';
import { getAllPayments } from '../../services/paymentService';
import { getAllRentals } from '../../services/rentalService';
import {
  formatCurrency,
  formatDate,
  formatMethodLabel,
  shortId,
  buildMonthlySeries,
  getErrorMessage,
} from '../../utils/formatters';

const CATEGORY_COLORS = ['#142D4E', '#F47735', '#16A36A', '#F2A93B'];

export default function AdminOverview() {
  const [data, setData] = useState({
    vehicles: [],
    users: [],
    bookings: [],
    payments: [],
    rentals: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOverviewData = useCallback(async () => {
    const results = await Promise.allSettled([
      getAllVehicles(),
      getAllUsers(),
      getAllBookings(),
      getAllPayments(),
      getAllRentals(),
    ]);

    const rejected = results.filter((r) => r.status === 'rejected');
    if (rejected.length === results.length) {
      setError(
        getErrorMessage(
          rejected[0].reason,
          'Unable to load dashboard data from backend API'
        )
      );
    } else if (rejected.length > 0) {
      setError(
        `Some metrics failed to load: ${getErrorMessage(rejected[0].reason)}`
      );
    } else {
      setError('');
    }

    setData({
      vehicles: results[0].status === 'fulfilled' ? results[0].value.vehicles || [] : [],
      users: results[1].status === 'fulfilled' ? results[1].value.users || [] : [],
      bookings: results[2].status === 'fulfilled' ? results[2].value.bookings || [] : [],
      payments: results[3].status === 'fulfilled' ? results[3].value.payments || [] : [],
      rentals: results[4].status === 'fulfilled' ? results[4].value.rentals || [] : [],
    });
    setLoading(false);
  }, []);

  const loadDashboard = useCallback(() => {
    setLoading(true);
    setError('');
    fetchOverviewData();
  }, [fetchOverviewData]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await fetchOverviewData();
    })();
    return () => {
      active = false;
    };
  }, [fetchOverviewData]);

  const metrics = useMemo(() => {
    const { vehicles, users, bookings, payments, rentals } = data;
    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter((v) => v.status === 'available').length;
    const rentedVehicles = vehicles.filter((v) => v.status === 'booked').length;
    const maintenanceVehicles = vehicles.filter((v) => v.status === 'maintenance').length;
    const totalCustomers = users.filter((u) => u.role === 'customer').length;
    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    const totalRevenue = payments
      .filter((p) => p.status === 'successful')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const activeRentals = rentals.filter((r) => r.status === 'ongoing').length;

    return {
      totalVehicles,
      availableVehicles,
      rentedVehicles,
      maintenanceVehicles,
      totalCustomers,
      totalBookings,
      pendingBookings,
      totalRevenue,
      activeRentals,
    };
  }, [data]);

  const monthlySeries = useMemo(
    () => buildMonthlySeries(data.bookings, data.payments),
    [data.bookings, data.payments]
  );

  const categoryDistribution = useMemo(() => {
    const counts = { car: 0, suv: 0, bike: 0, van: 0 };
    data.vehicles.forEach((v) => {
      const key = (v.vehicleType || '').toLowerCase();
      if (key in counts) counts[key] += 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name: name.toUpperCase(), value }))
      .filter((item) => item.value > 0);
  }, [data.vehicles]);

  const recentBookings = data.bookings.slice(0, 5);
  const recentPayments = data.payments.slice(0, 5);

  if (loading) {
    return <LoadingSpinner label="Loading fleet overview..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Overview</h1>
          <p className="page-subtitle">
            Real-time snapshot of your fleet, bookings, revenue, and active rentals
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={loadDashboard}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <Link to="/admin/vehicles" className="btn btn-secondary">
            Manage Fleet
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline" onClick={loadDashboard}>
            Retry
          </button>
        </div>
      )}

      {/* 8 KPI Cards */}
      <div className="kpi-grid">
        <StatCard
          label="Total Vehicles"
          value={metrics.totalVehicles}
          subtext={`${metrics.maintenanceVehicles} in maintenance`}
          icon={Car}
          tone="navy"
        />
        <StatCard
          label="Available Vehicles"
          value={metrics.availableVehicles}
          subtext="Ready for booking"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Rented Vehicles"
          value={metrics.rentedVehicles}
          subtext="Currently on trip"
          icon={KeyRound}
          tone="orange"
        />
        <StatCard
          label="Total Customers"
          value={metrics.totalCustomers}
          subtext="Registered accounts"
          icon={Users}
          tone="navy"
        />
        <StatCard
          label="Total Bookings"
          value={metrics.totalBookings}
          subtext="All-time reservations"
          icon={CalendarCheck}
          tone="navy"
        />
        <StatCard
          label="Pending Bookings"
          value={metrics.pendingBookings}
          subtext="Awaiting admin review"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          label="Total Revenue"
          value={formatCurrency(metrics.totalRevenue)}
          subtext="Successful payments"
          icon={IndianRupee}
          tone="success"
        />
        <StatCard
          label="Active Rentals"
          value={metrics.activeRentals}
          subtext="Ongoing handovers"
          icon={Activity}
          tone="orange"
        />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card col-span-8">
          <div className="card-header">
            <div>
              <h2 className="card-title">Revenue Overview</h2>
              <p className="card-subtitle">Successful payment totals across the last 6 months</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#142D4E"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#F47735', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card col-span-4">
          <div className="card-header">
            <div>
              <h2 className="card-title">Vehicle Categories</h2>
              <p className="card-subtitle">Fleet split by vehicle type</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 290 }}>
            {categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {categoryDistribution.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No fleet data" description="Add vehicles to view category split." />
            )}
          </div>
        </div>

        <div className="card col-span-6">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Bookings</h2>
              <p className="card-subtitle">Booking volume over the last 6 months</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Bar dataKey="bookings" name="Bookings" fill="#F47735" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card col-span-6">
          <div className="card-header">
            <div>
              <h2 className="card-title">Vehicle Availability Summary</h2>
              <p className="card-subtitle">Live status breakdown across the fleet</p>
            </div>
            <Link to="/admin/vehicles" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          <div className="card-body" style={{ display: 'grid', gap: 14 }}>
            {[
              {
                label: 'Available for Rent',
                count: metrics.availableVehicles,
                color: 'var(--color-success)',
              },
              {
                label: 'Currently Rented / Booked',
                count: metrics.rentedVehicles,
                color: 'var(--color-secondary)',
              },
              {
                label: 'Under Maintenance',
                count: metrics.maintenanceVehicles,
                color: 'var(--color-danger)',
              },
            ].map((row) => {
              const pct = metrics.totalVehicles
                ? Math.round((row.count / metrics.totalVehicles) * 100)
                : 0;
              return (
                <div key={row.label}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13.5,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    <span>{row.label}</span>
                    <span>
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: 10,
                      background: 'var(--color-bg)',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: row.color,
                        borderRadius: 999,
                        transition: 'width 300ms ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Bookings & Recent Payments */}
      <div className="charts-grid">
        <div className="card col-span-8">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Bookings</h2>
              <p className="card-subtitle">Latest reservations across all customers</p>
            </div>
            <Link to="/admin/bookings" className="btn btn-sm btn-outline">
              All Bookings
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              description="Customer bookings will appear here once created."
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Customer</th>
                    <th>Vehicle</th>
                    <th>Dates</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b._id}>
                      <td>
                        <span className="mono-id">{shortId(b._id)}</span>
                      </td>
                      <td>{b.customer?.name || 'Customer'}</td>
                      <td>{b.vehicle?.vehicleName || 'Vehicle'}</td>
                      <td>
                        {formatDate(b.pickupDate)} → {formatDate(b.returnDate)}
                      </td>
                      <td className="fw-600">{formatCurrency(b.totalAmount)}</td>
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
              <p className="card-subtitle">Latest simulated transactions</p>
            </div>
            <Link to="/admin/payments" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          {recentPayments.length === 0 ? (
            <EmptyState
              title="No payments yet"
              description="Confirmed booking payments will appear here."
            />
          ) : (
            <div className="card-body" style={{ display: 'grid', gap: 12 }}>
              {recentPayments.map((p) => (
                <div
                  key={p._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <div className="fw-600" style={{ fontSize: 13.5 }}>
                      {p.customer?.name || 'Customer'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {formatMethodLabel(p.paymentMethod)} • {formatDate(p.paymentDate)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="fw-700" style={{ color: 'var(--color-primary)', fontSize: 14 }}>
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
