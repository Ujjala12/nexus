import { useEffect, useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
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
import { Sparkles, HardDrive, AlertTriangle } from 'lucide-react';
import { getAnalytics } from '../api';
import {
  ChartCard,
  StatusBadge,
  SkeletonChart,
  ErrorState,
  EmptyState,
} from '../components';
import { formatChartTime } from '../utils/format';

/**
 * AI Analytics page:
 * anomaly timeline + scores, CPU/RAM/Disk 1h forecast charts,
 * disk health risk cards, and plain-language insight cards.
 */
export default function AiAnalytics() {
  const { servers = [] } = useOutletContext() || {};
  const [selectedId, setSelectedId] = useState(servers[1]?.id || servers[0]?.id || 1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async (srvId) => {
    setLoading(true);
    setError('');
    try {
      const res = await getAnalytics(srvId);
      setData(res);
    } catch (err) {
      setError(err.message || 'Could not load AI analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedId) fetchAnalytics(selectedId);
  }, [selectedId]);

  const combined = useMemo(() => {
    if (!data) return [];
    const past = (data.history || []).map((pt, i, arr) => ({
      ...pt,
      label: formatChartTime(pt.timestamp, '24h'),
      cpuForecast: i === arr.length - 1 ? pt.cpu : null,
      ramForecast: i === arr.length - 1 ? pt.ram : null,
      diskForecast: i === arr.length - 1 ? pt.disk : null,
    }));
    const future = (data.forecast || []).map((pt) => ({
      ...pt,
      label: formatChartTime(pt.timestamp, '1h'),
    }));
    return [...past, ...future];
  }, [data]);

  const anomalies = data?.anomalies || [];

  if (error) {
    return (
      <ErrorState
        title="Could not load analytics"
        message={error}
        onRetry={() => fetchAnalytics(selectedId)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-content">AI Analytics</h1>
          <p className="text-sm text-content-muted">
            Anomaly detection (Isolation Forest), 1-hour forecasts (Linear Regression), and disk health risk.
          </p>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          aria-label="Select server"
          className="nexus-input w-56 font-medium"
        >
          {servers.map((srv) => (
            <option key={srv.id} value={srv.id}>
              {srv.name} ({srv.ip})
            </option>
          ))}
        </select>
      </div>

      {/* Plain-language insight cards */}
      {data?.insights?.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.insights.slice(0, 3).map((ins) => (
            <div key={ins.id} className="nexus-card p-4 flex items-start gap-3">
              <div className="rounded-xl bg-blue-500/10 p-2 shrink-0">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={ins.severity} size="xs" />
                </div>
                <p className="text-sm font-semibold text-content">{ins.title}</p>
                <p className="text-xs text-content-muted mt-0.5">{ins.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <SkeletonChart />
          <SkeletonChart />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard
              title="Anomaly Timeline & CPU Forecast"
              subtitle="Red dots show unusual spikes; dashed line shows 1h prediction"
            >
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={combined}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                    <Tooltip />
                    <Line type="monotone" dataKey="cpu" name="CPU %" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="cpuForecast" name="Forecast %" stroke="#3b82f6" strokeWidth={2} strokeDasharray="6 4" dot={false} />
                    {combined
                      .filter((p) => p.isAnomaly)
                      .map((pt, idx) => (
                        <ReferenceDot key={idx} x={pt.label} y={pt.cpu} r={5} fill="#ef4444" stroke="#fff" strokeWidth={1.5} />
                      ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard title="Detected Anomalies" subtitle="Scores below 0 indicate unusual behavior">
              {anomalies.length === 0 ? (
                <EmptyState
                  title="No anomalies detected"
                  description="This server is behaving within its normal pattern."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {anomalies.map((pt, i) => (
                    <li key={i} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-2.5">
                        <AlertTriangle className="h-4 w-4 text-critical shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-content">
                            CPU {pt.cpu}% · RAM {pt.ram}%
                          </p>
                          <p className="text-xs text-content-subtle">
                            {formatChartTime(pt.timestamp, '24h')}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-lg bg-red-500/10 px-2 py-1 font-mono text-xs font-semibold text-red-600 dark:text-red-400">
                        score: {pt.anomalyScore}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard title="RAM Forecast (Next 1 Hour)" subtitle="Linear Regression projection">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={combined}>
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

            <ChartCard title="Disk Forecast (Next 1 Hour)" subtitle="Linear Regression projection">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={combined}>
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
        </>
      )}

      {/* Disk health risk cards across all servers */}
      <ChartCard title="Disk Health Risk Summary" subtitle="Simple rule-based risk (Low / Medium / High)">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {servers.map((srv) => (
            <div key={srv.id} className="rounded-xl border border-line bg-canvas p-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <HardDrive className="h-4 w-4 text-content-muted shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-content truncate">{srv.name}</p>
                  <p className="text-[11px] text-content-subtle tabular-nums">{srv.disk}% used</p>
                </div>
              </div>
              <StatusBadge status={srv.diskHealth || 'Low'} label={srv.diskHealth || 'Low'} size="xs" />
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  );
}
