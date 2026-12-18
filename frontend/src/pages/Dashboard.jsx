import { useEffect, useState } from 'react';
import { Link, useOutletContext, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Server,
  Wifi,
  Cpu,
  MemoryStick,
  HardDrive,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  StatCard,
  ChartCard,
  StatusBadge,
  ProgressBar,
  EmptyState,
} from '../components';
import { formatRelativeTime } from '../utils/format';

const HEALTH_COLORS = {
  Healthy: '#10b981',
  Warning: '#f59e0b',
  Critical: '#ef4444',
  Offline: '#94a3b8',
};

/**
 * Main bright Dashboard page:
 * 6 stat cards, live CPU/RAM area chart, health donut, recent alerts, top 5 busiest servers.
 */
export default function Dashboard() {
  const { servers = [], alerts = [] } = useOutletContext() || {};
  const navigate = useNavigate();

  // Keep a rolling list of recent cluster averages for the live AreaChart
  const [liveHistory, setLiveHistory] = useState([]);

  const online = servers.filter((s) => s.status !== 'offline');
  const offlineCount = servers.length - online.length;
  const avgCpu = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.cpu, 0) / online.length)
    : 0;
  const avgRam = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.ram, 0) / online.length)
    : 0;
  const avgDisk = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.disk, 0) / online.length)
    : 0;
  const activeAlerts = alerts.filter((a) => !a.resolved);

  useEffect(() => {
    if (!servers.length) return;
    const label = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLiveHistory((prev) => {
      // Seed 8 initial points on first render so the chart looks rich immediately
      if (prev.length === 0) {
        const now = Date.now();
        return Array.from({ length: 8 }).map((_, i) => ({
          time: new Date(now - (7 - i) * 4000).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          cpu: Math.max(5, Math.min(98, avgCpu + Math.round((Math.random() - 0.5) * 10))),
          ram: Math.max(10, Math.min(98, avgRam + Math.round((Math.random() - 0.5) * 6))),
        }));
      }
      return [...prev.slice(-14), { time: label, cpu: avgCpu, ram: avgRam }];
    });
  }, [servers, avgCpu, avgRam]);

  // Donut chart data
  const healthCounts = [
    { name: 'Healthy', value: servers.filter((s) => s.status === 'online').length },
    { name: 'Warning', value: servers.filter((s) => s.status === 'warning').length },
    { name: 'Critical', value: servers.filter((s) => s.status === 'critical').length },
    { name: 'Offline', value: offlineCount },
  ].filter((d) => d.value > 0);

  const topBusiest = [...online].sort((a, b) => b.cpu - a.cpu).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-content">Dashboard</h1>
          <p className="text-sm text-content-muted">
            Live overview of your servers, health, and active alerts.
          </p>
        </div>
        <Link to="/servers" className="nexus-btn-primary">
          View Servers
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 6 KPI stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Total Servers" value={servers.length} icon={Server} color="info" />
        <StatCard
          title="Online / Offline"
          value={`${online.length} / ${offlineCount}`}
          icon={Wifi}
          color={offlineCount > 0 ? 'warning' : 'healthy'}
        />
        <StatCard
          title="Avg CPU"
          value={`${avgCpu}%`}
          icon={Cpu}
          color={avgCpu >= 85 ? 'critical' : avgCpu >= 70 ? 'warning' : 'healthy'}
        />
        <StatCard
          title="Avg RAM"
          value={`${avgRam}%`}
          icon={MemoryStick}
          color={avgRam >= 85 ? 'critical' : avgRam >= 70 ? 'warning' : 'healthy'}
        />
        <StatCard
          title="Avg Disk"
          value={`${avgDisk}%`}
          icon={HardDrive}
          color={avgDisk >= 85 ? 'critical' : avgDisk >= 70 ? 'warning' : 'healthy'}
        />
        <StatCard
          title="Active Alerts"
          value={activeAlerts.length}
          icon={AlertTriangle}
          color={activeAlerts.length > 0 ? 'critical' : 'healthy'}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ChartCard
          title="Live CPU & RAM Usage"
          subtitle="Cluster average updating in real time"
          className="lg:col-span-2"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={liveHistory}>
                <defs>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgb(var(--color-surface))',
                    borderColor: 'rgb(var(--color-line))',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#3b82f6" strokeWidth={2.5} fill="url(#cpuGrad)" />
                <Area type="monotone" dataKey="ram" name="RAM %" stroke="#10b981" strokeWidth={2.5} fill="url(#ramGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Server Health" subtitle="Status breakdown across all hosts">
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={healthCounts}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {healthCounts.map((entry) => (
                    <Cell key={entry.name} fill={HEALTH_COLORS[entry.name] || '#3b82f6'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {healthCounts.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-lg bg-elevated px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 text-content-muted">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: HEALTH_COLORS[item.name] }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold tabular-nums text-content">{item.value}</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Bottom row: recent alerts + top 5 busiest servers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Recent Alerts"
          subtitle="Latest issues needing attention"
          action={
            <Link to="/alerts" className="text-xs font-medium text-blue-600 hover:underline">
              View all
            </Link>
          }
        >
          {activeAlerts.length === 0 ? (
            <EmptyState
              title="All systems healthy"
              description="No active alerts right now."
            />
          ) : (
            <ul className="divide-y divide-line">
              {activeAlerts.slice(0, 5).map((alert) => (
                <li key={alert.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-content truncate">{alert.message}</p>
                    <p className="text-xs text-content-subtle mt-0.5">
                      {alert.serverName} · {formatRelativeTime(alert.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={alert.severity} size="xs" />
                </li>
              ))}
            </ul>
          )}
        </ChartCard>

        <ChartCard
          title="Top 5 Busiest Servers"
          subtitle="Sorted by live CPU usage"
          action={
            <Link to="/servers" className="text-xs font-medium text-blue-600 hover:underline">
              See all
            </Link>
          }
        >
          {topBusiest.length === 0 ? (
            <EmptyState title="No online servers" description="Start the agent or enable mock data." />
          ) : (
            <div className="space-y-3">
              {topBusiest.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => navigate(`/servers/${srv.id}`)}
                  className="w-full rounded-xl border border-line p-3 text-left hover:bg-elevated transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-content">{srv.name}</span>
                    <StatusBadge status={srv.status} size="xs" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <ProgressBar label="CPU" value={srv.cpu} size="xs" />
                    <ProgressBar label="RAM" value={srv.ram} warnThreshold={75} critThreshold={90} size="xs" />
                    <ProgressBar label="Disk" value={srv.disk} warnThreshold={75} critThreshold={90} size="xs" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
