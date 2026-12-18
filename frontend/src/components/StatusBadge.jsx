import { getStatusClasses } from '../utils/format';

/**
 * Simple color-coded badge: green (healthy/online), yellow (warning),
 * red (critical/offline), blue (info).
 */
export default function StatusBadge({ status = 'info', label, size = 'sm' }) {
  const styles = getStatusClasses(status);
  const text = label || status.charAt(0).toUpperCase() + status.slice(1);
  const sizeClass = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${sizeClass} ${styles.bg} ${styles.text} ${styles.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
      {text}
    </span>
  );
}
