import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  IndianRupee,
  TrendingUp,
  Car,
  Users,
  Download,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { getAllVehicles } from '../../services/vehicleService';
import { getAllUsers } from '../../services/userService';
import { getAllBookings } from '../../services/bookingService';
import { getAllPayments } from '../../services/paymentService';
import { getAllRentals } from '../../services/rentalService';
import {
  formatCurrency,
  formatMethodLabel,
  buildMonthlySeries,
  getErrorMessage,
} from '../../utils/formatters';

const COLORS = ['#142D4E', '#F47735', '#16A36A', '#F2A93B', '#E74C3C'];

export default function ReportsPage() {
  const [data, setData] = useState({
    vehicles: [],
    users: [],
    bookings: [],
    payments: [],
    rentals: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReportsData = useCallback(async () => {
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
          'Unable to load report data from backend API'
        )
      );
    } else if (rejected.length > 0) {
      setError(
        `Some report datasets failed to load: ${getErrorMessage(rejected[0].reason)}`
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

  const loadReports = useCallback(() => {
    setLoading(true);
    setError('');
    return fetchReportsData();
  }, [fetchReportsData]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await fetchReportsData();
    })();
    return () => {
      active = false;
    };
  }, [fetchReportsData]);

  const analytics = useMemo(() => {
    const { vehicles, users, bookings, payments, rentals } = data;

    const totalRevenue = payments
      .filter((p) => p.status === 'successful')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const refundedTotal = payments
      .filter((p) => p.status === 'refunded')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const lateFeesCollected = rentals.reduce((sum, r) => sum + Number(r.lateFee || 0), 0);

    const customers = users.filter((u) => u.role === 'customer');
    const bookedOrRented = vehicles.filter((v) => v.status === 'booked').length;
    const utilizationPct = vehicles.length
      ? Math.round((bookedOrRented / vehicles.length) * 100)
      : 0;

    // Most rented vehicles
    const vehicleCounts = new Map();
    bookings.forEach((b) => {
      if (b.status === 'cancelled') return;
      const vName = b.vehicle?.vehicleName || 'Unknown Vehicle';
      const current = vehicleCounts.get(vName) || { name: vName, bookings: 0, revenue: 0 };
      current.bookings += 1;
      current.revenue += Number(b.totalAmount || 0);
      vehicleCounts.set(vName, current);
    });
    const topVehicles = Array.from(vehicleCounts.values())
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 6);

    // Payment method stats
    const methodMap = new Map();
    payments.forEach((p) => {
      const label = formatMethodLabel(p.paymentMethod);
      const cur = methodMap.get(label) || { name: label, count: 0, amount: 0 };
      cur.count += 1;
      cur.amount += Number(p.amount || 0);
      methodMap.set(label, cur);
    });
    const paymentMethods = Array.from(methodMap.values());

    // Booking status breakdown
    const bookingStatuses = ['pending', 'confirmed', 'completed', 'cancelled'].map((s) => ({
      name: s.toUpperCase(),
      value: bookings.filter((b) => b.status === s).length,
    })).filter((item) => item.value > 0);

    return {
      totalRevenue,
      refundedTotal,
      lateFeesCollected,
      customerCount: customers.length,
      utilizationPct,
      topVehicles,
      paymentMethods,
      bookingStatuses,
      monthlySeries: buildMonthlySeries(bookings, payments),
    };
  }, [data]);

  const handleExportCsv = () => {
    const rows = [
      ['Month', 'Bookings', 'Revenue (INR)'],
      ...analytics.monthlySeries.map((m) => [m.month, m.bookings, m.revenue]),
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vehicle-rental-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LoadingSpinner label="Generating analytics & reports..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports &amp; Analytics</h1>
          <p className="page-subtitle">
            Revenue trends, most rented vehicles, fleet utilization, and payment insights
          </p>
        </div>

        <div className="page-actions">
          <button type="button" className="btn btn-outline" onClick={loadReports}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={handleExportCsv}>
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-sm btn-outline" onClick={loadReports}>
            Retry
          </button>
        </div>
      )}

      <div className="kpi-grid">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(analytics.totalRevenue)}
          subtext={`Late fees: ${formatCurrency(analytics.lateFeesCollected)}`}
          icon={IndianRupee}
          tone="success"
        />
        <StatCard
          label="Refunded Volume"
          value={formatCurrency(analytics.refundedTotal)}
          subtext="Processed simulated refunds"
          icon={TrendingUp}
          tone="warning"
        />
        <StatCard
          label="Fleet Utilization"
          value={`${analytics.utilizationPct}%`}
          subtext="Vehicles currently booked"
          icon={Car}
          tone="orange"
        />
        <StatCard
          label="Registered Customers"
          value={analytics.customerCount}
          subtext={`${data.bookings.length} total bookings`}
          icon={Users}
          tone="navy"
        />
      </div>

      <div className="charts-grid">
        <div className="card col-span-8">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monthly Revenue &amp; Booking Trends</h2>
              <p className="card-subtitle">6-month revenue trajectory</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlySeries}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#142D4E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#142D4E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#142D4E"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card col-span-4">
          <div className="card-header">
            <div>
              <h2 className="card-title">Booking Status Mix</h2>
              <p className="card-subtitle">Distribution across all statuses</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 300 }}>
            {analytics.bookingStatuses.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.bookingStatuses}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={50}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {analytics.bookingStatuses.map((entry, idx) => (
                      <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No bookings yet" description="Booking distribution will appear here." />
            )}
          </div>
        </div>

        <div className="card col-span-6">
          <div className="card-header">
            <div>
              <h2 className="card-title">Most Rented Vehicles</h2>
              <p className="card-subtitle">Top fleet units by non-cancelled bookings</p>
            </div>
          </div>
          <div className="card-body" style={{ height: 280 }}>
            {analytics.topVehicles.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topVehicles} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} stroke="#64748B" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={140}
                    stroke="#64748B"
                    fontSize={12}
                  />
                  <Tooltip />
                  <Bar dataKey="bookings" name="Bookings" fill="#F47735" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No vehicle rental stats" description="Bookings will populate top rented vehicles." />
            )}
          </div>
        </div>

        <div className="card col-span-6">
          <div className="card-header">
            <div>
              <h2 className="card-title">Payment Statistics by Method</h2>
              <p className="card-subtitle">Breakdown across UPI, Cards, and Net Banking</p>
            </div>
          </div>
          {analytics.paymentMethods.length > 0 ? (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Payment Method</th>
                    <th>Transactions</th>
                    <th>Total Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.paymentMethods.map((m) => (
                    <tr key={m.name}>
                      <td className="fw-600">{m.name}</td>
                      <td>{m.count}</td>
                      <td className="fw-700">{formatCurrency(m.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No payments recorded" description="Payment method breakdown appears here." />
          )}
        </div>
      </div>
    </div>
  );
}
