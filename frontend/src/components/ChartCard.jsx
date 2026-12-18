/**
 * Consistent wrapper card for every Recharts visualization.
 * Provides title, subtitle, optional right-hand controls (e.g. 1h / 24h / 7d),
 * and a padded body container.
 */
export default function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`nexus-card flex flex-col ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-content truncate">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-content-muted truncate">{subtitle}</p>}
        </div>
        {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
      </div>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}
