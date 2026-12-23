const STATUS_TONE_MAP = {
  available: 'success',
  confirmed: 'info',
  successful: 'success',
  completed: 'success',
  ongoing: 'info',
  booked: 'warning',
  pending: 'warning',
  maintenance: 'danger',
  cancelled: 'danger',
  failed: 'danger',
  refunded: 'neutral',
  admin: 'neutral',
  customer: 'info',
};

export default function StatusBadge({ status }) {
  const normalized = (status || 'unknown').toLowerCase();
  const tone = STATUS_TONE_MAP[normalized] || 'neutral';
  return <span className={`badge badge-${tone}`}>{status || 'Unknown'}</span>;
}
