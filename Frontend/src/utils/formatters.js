export const getDashboardRoute = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'customer') return '/customer/dashboard';
  return '/login';
};

export const formatCurrency = (value) => {
  const numeric = Number(value || 0);
  if (!Number.isFinite(numeric)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
};

export const getTodayDateInput = () => {
  return new Date().toISOString().slice(0, 10);
};

export const formatMethodLabel = (method) => {
  const map = {
    upi: 'UPI',
    credit_card: 'Credit Card',
    debit_card: 'Debit Card',
    net_banking: 'Net Banking',
  };
  return map[method] || method || '—';
};

export const shortId = (id) => {
  if (!id || typeof id !== 'string') return '—';
  if (id.length <= 10) return id;
  return `${id.slice(0, 6)}...${id.slice(-4)}`;
};

export const getErrorMessage = (error, fallback = 'Something went wrong') => {
  if (!error) return fallback;
  const data = error.response?.data;
  if (data?.message) {
    if (Array.isArray(data.missingFields) && data.missingFields.length > 0) {
      return `${data.message}: ${data.missingFields.join(', ')}`;
    }
    return data.message;
  }
  if (error.message === 'Network Error') {
    return 'Cannot connect to backend server (http://localhost:5000). Please make sure Express is running.';
  }
  return error.message || fallback;
};

export const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'VR';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const calculateDaysBetween = (startStr, endStr) => {
  if (!startStr || !endStr) return 0;
  const start = new Date(`${startStr}T00:00:00.000Z`);
  const end = new Date(`${endStr}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = end.getTime() - start.getTime();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const buildMonthlySeries = (bookings = [], payments = []) => {
  const monthBuckets = new Map();
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    monthBuckets.set(key, { key, month: label, revenue: 0, bookings: 0 });
  }

  bookings.forEach((b) => {
    const dateVal = b.createdAt || b.pickupDate;
    if (!dateVal) return;
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthBuckets.has(key)) {
      monthBuckets.get(key).bookings += 1;
    }
  });

  payments.forEach((p) => {
    if (p.status !== 'successful') return;
    const dateVal = p.paymentDate || p.createdAt;
    if (!dateVal) return;
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthBuckets.has(key)) {
      monthBuckets.get(key).revenue += Number(p.amount || 0);
    }
  });

  return Array.from(monthBuckets.values());
};
