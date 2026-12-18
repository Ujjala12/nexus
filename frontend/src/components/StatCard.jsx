import { getStatusClasses } from '../utils/format';

/**
 * Clean KPI stat card with label, value, optional subtitle, and icon.
 */
export default function StatCard({ title, value, subtitle, icon: Icon, color = 'info' }) {
  const accent = getStatusClasses(color);

  return (
    <div className="nexus-card p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-content-muted truncate">{title}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-content">{value}</p>
        {subtitle && <p className="mt-0.5 text-xs text-content-subtle truncate">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`shrink-0 rounded-lg p-2.5 border ${accent.bg} ${accent.border}`}>
          <Icon className={`h-5 w-5 ${accent.text}`} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
