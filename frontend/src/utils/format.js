// Small formatting and status helper functions used across the app.

/**
 * Clamp a number between min and max.
 */
export function clamp(val, min = 0, max = 100) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Return status level based on percentage and threshold settings.
 * Default thresholds match standard NOC rules: 70% warning, 85% critical.
 */
export function getMetricStatus(value, warnThreshold = 70, critThreshold = 85) {
  if (value >= critThreshold) return 'critical';
  if (value >= warnThreshold) return 'warning';
  return 'healthy';
}

/**
 * Map a status string to Tailwind text/bg classes using our 4-color system:
 * green = healthy, yellow = warning, red = critical, blue = info.
 */
export function getStatusClasses(status = 'info') {
  const s = String(status).toLowerCase();
  if (['online', 'healthy', 'low', 'resolved', 'ok'].includes(s)) {
    return {
      text: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/25',
      dot: 'bg-healthy',
      bar: 'bg-healthy',
    };
  }
  if (['warning', 'degraded', 'medium', 'high-load'].includes(s)) {
    return {
      text: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/25',
      dot: 'bg-warning',
      bar: 'bg-warning',
    };
  }
  if (['critical', 'offline', 'down', 'high', 'error', 'anomaly'].includes(s)) {
    return {
      text: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/25',
      dot: 'bg-critical',
      bar: 'bg-critical',
    };
  }
  return {
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/25',
    dot: 'bg-info',
    bar: 'bg-info',
  };
}

/**
 * Format uptime seconds into "14d 6h 22m".
 */
export function formatUptime(seconds = 0) {
  if (!seconds || seconds <= 0) return 'Offline';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

/**
 * Turn an ISO date string into a friendly relative label like "2m ago".
 */
export function formatRelativeTime(isoString) {
  if (!isoString) return 'Never';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

/**
 * Format a timestamp for chart axis labels based on selected range.
 */
export function formatChartTime(isoString, range = '1h') {
  const d = new Date(isoString);
  if (range === '7d') {
    return d.toLocaleDateString(undefined, { weekday: 'short', hour: '2-digit' });
  }
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

/**
 * Format network throughput in Mbps.
 */
export function formatMbps(value = 0) {
  return `${Number(value).toFixed(1)} Mbps`;
}
