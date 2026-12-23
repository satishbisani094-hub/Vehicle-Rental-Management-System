export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'navy',
}) {
  return (
    <div className="kpi-card">
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        {subtext && <div className="kpi-sub">{subtext}</div>}
      </div>
      {Icon && (
        <div className={`kpi-icon-box ${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
