import { clamp, getMetricStatus, getStatusClasses } from '../utils/format';

/**
 * Horizontal progress bar with automatic status coloring (green/yellow/red).
 * Use showLabel=false for compact table cells.
 */
export default function ProgressBar({
  value = 0,
  label,
  warnThreshold = 70,
  critThreshold = 85,
  status: explicitStatus,
  size = 'sm',
  showPercent = true,
}) {
  const pct = clamp(Number(value) || 0, 0, 100);
  const status = explicitStatus || getMetricStatus(pct, warnThreshold, critThreshold);
  const styles = getStatusClasses(status);
  const heightClass = size === 'xs' ? 'h-1.5' : size === 'md' ? 'h-2.5' : 'h-2';

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="mb-1 flex items-center justify-between text-xs">
          {label ? <span className="text-content-muted">{label}</span> : <span />}
          {showPercent && (
            <span className="font-mono font-medium tabular-nums text-content">
              {pct.toFixed(0)}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-elevated ${heightClass}`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Usage percentage'}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${styles.bar}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
