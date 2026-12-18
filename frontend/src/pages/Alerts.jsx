import { useEffect, useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { getAlerts, resolveAlert } from '../api';
import { StatusBadge, EmptyState, ErrorState, SkeletonTable } from '../components';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';

const TABS = ['all', 'critical', 'warning', 'resolved'];

/**
 * Alerts Management page with severity tabs, expandable details, and resolve button.
 */
export default function Alerts() {
  const { resolveAlertLocal } = useOutletContext() || {};
  const { toast } = useToast();

  const [alerts, setAlerts] = useState([]);
  const [tab, setTab] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAlerts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAlerts();
      setAlerts(data);
    } catch (err) {
      setError(err.message || 'Could not load alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleResolve = async (alert) => {
    try {
      await resolveAlert(alert.id);
      setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, resolved: true } : a)));
      resolveAlertLocal?.(alert.id);
      toast.success('Alert resolved', alert.serverName);
    } catch (err) {
      toast.error('Failed to resolve alert', err.message);
    }
  };

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (tab === 'all') return true;
      if (tab === 'resolved') return a.resolved;
      return !a.resolved && a.severity === tab;
    });
  }, [alerts, tab]);

  if (error) {
    return <ErrorState title="Could not load alerts" message={error} onRetry={fetchAlerts} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-content">Alerts</h1>
        <p className="text-sm text-content-muted">
          Review threshold warnings, offline hosts, and ML anomalies.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const count = alerts.filter((a) => {
            if (t === 'all') return true;
            if (t === 'resolved') return a.resolved;
            return !a.resolved && a.severity === t;
          }).length;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                tab === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-surface border border-line text-content-muted hover:text-content'
              }`}
            >
              {t} ({count})
            </button>
          );
        })}
      </div>

      {/* Alert list */}
      {loading ? (
        <SkeletonTable rows={5} cols={4} />
      ) : filtered.length === 0 ? (
        <div className="nexus-card p-8">
          <EmptyState title="No alerts in this tab" description="Everything looks clean here." />
        </div>
      ) : (
        <div className="nexus-card divide-y divide-line overflow-hidden">
          {filtered.map((alert) => {
            const isExpanded = expandedId === alert.id;
            return (
              <div key={alert.id} className="p-4 hover:bg-elevated/40 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0"
                  >
                    <StatusBadge
                      status={alert.resolved ? 'resolved' : alert.severity}
                      size="xs"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-content">{alert.message}</p>
                      <p className="text-xs text-content-subtle mt-0.5">
                        {alert.serverName} · {alert.type} · {formatRelativeTime(alert.createdAt)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    {!alert.resolved && (
                      <button
                        type="button"
                        onClick={() => handleResolve(alert)}
                        className="nexus-btn-secondary py-1.5 px-3 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-healthy" />
                        Resolve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                      aria-label="Toggle alert details"
                      className="rounded-lg p-1.5 text-content-muted hover:bg-elevated"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-3 ml-1 rounded-xl bg-elevated px-4 py-3 text-xs text-content-muted">
                    {alert.details || 'No additional details recorded for this alert.'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
