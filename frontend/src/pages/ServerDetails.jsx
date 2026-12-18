import { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useOutletContext } from 'react-router-dom';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
} from 'recharts';
import { ArrowLeft, Clock, HardDrive, Server } from 'lucide-react';
import { getServerById, getServerMetrics, getAnalytics } from '../api';
import {
  ChartCard,
  StatusBadge,
  ProgressBar,
  SkeletonChart,
  ErrorState,
  EmptyState,
} from '../components';
import { formatChartTime, formatUptime, formatRelativeTime } from '../utils/format';

const RANGES = ['1h', '24h', '7d'];

/**
 * Server Details page:
 * status/uptime header, CPU/RAM/Disk charts with 1h/24h/7d range selector,
 * anomaly points highlighted in red, forecast shown as dashed line, and server alerts.
 */
export default function ServerDetails() {
  const { id } = useParams();
  const { alerts = [] } = useOutletContext() || {};

  const [range, setRange] = useState('1h');
  const [server, setServer] = useState(null);
  const [history, setHistory] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [diskHealth, setDiskHealth] = useState('Low');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [srv, metrics, analytics] = await Promise.all([
        getServerById(id),
        getServerMetrics(id, range),
        getAnalytics(id),
      ]);
      setServer(srv);
      setHistory(metrics);
      setForecast(analytics.forecast || []);
      setDiskHealth(analytics.diskHealth || srv.diskHealth || 'Low');
    } catch (err) {
      setError(err.message || 'Could not load server details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, range]);

  // Combine history + forecast into one chart dataset (dashed forecast line continues smoothly)
  const chartData = useMemo(() => {
    const past = history.map((pt, idx) => {
      const isLast = idx === history.length - 1;
      return {
        ...pt,
        label: formatChartTime(pt.timestamp, range),
        cpuForecast: isLast ? pt.cpu : null,
        ramForecast: isLast ? pt.ram : null,
        diskForecast: isLast ? pt.disk : null,
      };
    });
    const future = forecast.map((pt) => ({
      ...pt,
      label: formatChartTime(pt.timestamp, '1h'),
    }));
    return [...past, ...future];
  }, [history, forecast, range]);

  const anomalies = chartData.filter((pt) => pt.isAnomaly);
  const serverAlerts = alerts.filter((a) => String(a.serverId) === String(id));

  if (error) {
    return <ErrorState title="Failed to load server" message={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        to="/servers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-content-muted hover:text-blue-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Servers
      </Link>

      {/* Header card */}
      <div className="nexus-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3">
            <Server className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-content">{server?.name || 'Loading…'}</h1>
              {server && <StatusBadge status={server.status} />}
            </div>
            <p className="text-xs text-content-muted mt-1 font-mono">
              {server?.ip} · {server?.os}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-xs text-content-muted">
            <Clock className="h-3.5 w-3.5" />
            Uptime: <span className="font-semibold text-content">{formatUptime(server?.uptimeSeconds)}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-elevated px-3 py-2 text-xs text-content-muted">
            <HardDrive className="h-3.5 w-3.5" />
            Disk Risk: <StatusBadge status={diskHealth} label={diskHealth} size="xs" />
          </div>
        </div>
      </div>

      {/* Live mini summary bars */}
      {server && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="nexus-card p-4">
            <ProgressBar label="Current CPU" value={server.status === 'offline' ? 0 : server.cpu} />
          </div>
          <div className="nexus-card p-4">
            <ProgressBar label="Current RAM" value={server.status === 'offline' ? 0 : server.ram} warnThreshold={75} critThreshold={90} />
          </div>
          <div className="nexus-card p-4">
            <ProgressBar label="Current Disk" value={server.status === 'offline' ? 0 : server.disk} warnThreshold={75} critThreshold={90} />
          </div>
        </div>
      )}

      {/* Time range selector */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-xs text-content-muted">
          Solid line = actual · <span className="font-semibold">Dashed line</span> = 1h forecast ·{' '}
          <span className="text-red-500 font-semibold">Red dot</span> = anomaly
        </p>
        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                range === r ? 'bg-blue-600 text-white' : 'text-content-muted hover:text-content'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Charts */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <SkeletonChart />
          <SkeletonChart />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ChartCard title="CPU Usage & Forecast" subtitle={`Range: ${range}`}>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                  <Tooltip />
                  <Line type="monotone" dataKey="cpu" name="CPU %" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="cpuForecast" name="Forecast %" stroke="#3b82f6" strokeWidth={2} strokeDasharray="6 4" dot={false} />
                  {anomalies.map((pt, i) => (
                    <ReferenceDot key={i} x={pt.label} y={pt.cpu} r={5} fill="#ef4444" stroke="#fff" strokeWidth={1.5} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="RAM Usage & Forecast" subtitle={`Range: ${range}`}>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                  <Tooltip />
                  <Line type="monotone" dataKey="ram" name="RAM %" stroke="#10b981" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="ramForecast" name="Forecast %" stroke="#10b981" strokeWidth={2} strokeDasharray="6 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Disk Usage & Forecast" subtitle={`Range: ${range}`} className="lg:col-span-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                  <Tooltip />
                  <Line type="monotone" dataKey="disk" name="Disk %" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="diskForecast" name="Forecast %" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 4" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* This server's alerts */}
      <ChartCard title="Server Alerts" subtitle="Alerts triggered by this host">
        {serverAlerts.length === 0 ? (
          <EmptyState title="No alerts for this server" description="Everything looks healthy." />
        ) : (
          <ul className="divide-y divide-line">
            {serverAlerts.map((alert) => (
              <li key={alert.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-content">{alert.message}</p>
                  <p className="text-xs text-content-subtle mt-0.5">
                    {alert.type} · {formatRelativeTime(alert.createdAt)}
                  </p>
                </div>
                <StatusBadge status={alert.resolved ? 'resolved' : alert.severity} size="xs" />
              </li>
            ))}
          </ul>
        )}
      </ChartCard>
    </div>
  );
}
