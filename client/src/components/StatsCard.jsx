export function StatsCard({ label, value, meta, icon: Icon, tone = 'blue' }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <div className={`stat-icon ${tone}`} aria-hidden="true">
            <Icon size={17} />
          </div>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {meta && <div className="stat-meta">{meta}</div>}
    </div>
  );
}
