// Realistic mock dataset for NEXUS when VITE_USE_MOCK=true.
// Gives every page rich, believable data without needing the backend running.

import { clamp } from '../utils/format';

export const MOCK_SETTINGS = {
  cpuWarnThreshold: 70,
  cpuCritThreshold: 85,
  ramWarnThreshold: 75,
  ramCritThreshold: 90,
  diskWarnThreshold: 75,
  diskCritThreshold: 90,
  monitoringIntervalSec: 5,
  theme: 'dark',
  emailAlerts: true,
};

export const INITIAL_SERVERS = [
  {
    id: 1,
    name: 'prod-web-01',
    ip: '192.168.1.10',
    os: 'Ubuntu 22.04 LTS',
    location: 'Rack A · Node 1',
    status: 'online',
    cpu: 42,
    ram: 61,
    disk: 54,
    networkIn: 124.6,
    networkOut: 89.2,
    uptimeSeconds: 1842300,
    diskHealth: 'Low',
    diskDaysTo90: 68,
    lastSeen: new Date().toISOString(),
  },
  {
    id: 2,
    name: 'prod-db-01',
    ip: '192.168.1.12',
    os: 'Ubuntu 22.04 LTS',
    location: 'Rack A · Node 2',
    status: 'warning',
    cpu: 74,
    ram: 82,
    disk: 86,
    networkIn: 245.1,
    networkOut: 312.8,
    uptimeSeconds: 3294100,
    diskHealth: 'High',
    diskDaysTo90: 3,
    lastSeen: new Date().toISOString(),
  },
  {
    id: 3,
    name: 'api-gateway-01',
    ip: '192.168.1.15',
    os: 'Debian 12',
    location: 'Rack A · Node 3',
    status: 'online',
    cpu: 38,
    ram: 49,
    disk: 41,
    networkIn: 410.3,
    networkOut: 398.5,
    uptimeSeconds: 982100,
    diskHealth: 'Low',
    diskDaysTo90: 95,
    lastSeen: new Date().toISOString(),
  },
  {
    id: 4,
    name: 'ml-worker-01',
    ip: '192.168.1.20',
    os: 'Ubuntu 24.04 LTS',
    location: 'Rack B · Node 1',
    status: 'critical',
    cpu: 91,
    ram: 88,
    disk: 72,
    networkIn: 88.4,
    networkOut: 64.9,
    uptimeSeconds: 412800,
    diskHealth: 'Medium',
    diskDaysTo90: 14,
    lastSeen: new Date().toISOString(),
  },
  {
    id: 5,
    name: 'cache-redis-01',
    ip: '192.168.1.22',
    os: 'Alpine 3.19',
    location: 'Rack B · Node 2',
    status: 'online',
    cpu: 24,
    ram: 68,
    disk: 33,
    networkIn: 520.0,
    networkOut: 495.2,
    uptimeSeconds: 4110200,
    diskHealth: 'Low',
    diskDaysTo90: 120,
    lastSeen: new Date().toISOString(),
  },
  {
    id: 6,
    name: 'backup-nas-01',
    ip: '192.168.1.30',
    os: 'TrueNAS Scale',
    location: 'Rack C · Storage',
    status: 'warning',
    cpu: 18,
    ram: 52,
    disk: 79,
    networkIn: 62.7,
    networkOut: 29.4,
    uptimeSeconds: 5184000,
    diskHealth: 'Medium',
    diskDaysTo90: 9,
    lastSeen: new Date().toISOString(),
  },
  {
    id: 7,
    name: 'staging-app-01',
    ip: '192.168.1.40',
    os: 'Debian 12',
    location: 'Rack C · Node 2',
    status: 'offline',
    cpu: 0,
    ram: 0,
    disk: 46,
    networkIn: 0,
    networkOut: 0,
    uptimeSeconds: 0,
    diskHealth: 'Low',
    diskDaysTo90: null,
    lastSeen: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 8,
    name: 'monitoring-01',
    ip: '192.168.1.50',
    os: 'Ubuntu 22.04 LTS',
    location: 'Rack C · Node 3',
    status: 'online',
    cpu: 31,
    ram: 44,
    disk: 58,
    networkIn: 76.2,
    networkOut: 48.1,
    uptimeSeconds: 2592000,
    diskHealth: 'Low',
    diskDaysTo90: 42,
    lastSeen: new Date().toISOString(),
  },
];

export const INITIAL_ALERTS = [
  {
    id: 101,
    serverId: 4,
    serverName: 'ml-worker-01',
    severity: 'critical',
    type: 'CPU Threshold',
    message: 'CPU usage exceeded 85% (currently 91%)',
    details: 'Sustained high CPU load detected over the last 10 minutes. Possible runaway training job.',
    resolved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 4).toISOString(),
  },
  {
    id: 102,
    serverId: 7,
    serverName: 'staging-app-01',
    severity: 'critical',
    type: 'Server Offline',
    message: 'Heartbeat lost — host unreachable for 14m',
    details: 'Last metric received 14 minutes ago from 192.168.1.40. Check power or agent service.',
    resolved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 103,
    serverId: 2,
    serverName: 'prod-db-01',
    severity: 'warning',
    type: 'Disk Usage',
    message: 'Disk partition /var/lib/postgresql at 86%',
    details: 'Linear regression forecasts 90% capacity in approximately 3 days.',
    resolved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 27).toISOString(),
  },
  {
    id: 104,
    serverId: 4,
    serverName: 'ml-worker-01',
    severity: 'warning',
    type: 'Anomaly Detected',
    message: 'Unusual RAM spike detected by Isolation Forest (score: -0.74)',
    details: 'Memory jumped +28% above rolling baseline within 2 minutes.',
    resolved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 105,
    serverId: 6,
    serverName: 'backup-nas-01',
    severity: 'warning',
    type: 'Disk Usage',
    message: 'Backup pool usage reached 79%',
    details: 'Consider archiving older snapshots to keep headroom above 20%.',
    resolved: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: 106,
    serverId: 1,
    serverName: 'prod-web-01',
    severity: 'info',
    type: 'Resolved',
    message: 'Brief traffic spike stabilized on eth0',
    details: 'Auto-cleared after traffic returned below baseline.',
    resolved: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
];

export const INITIAL_LAN_DEVICES = [
  { id: 1, ip: '192.168.1.1', hostname: 'gw-router.local', mac: 'A4:2B:8C:11:04:F1', vendor: 'Ubiquiti', status: 'online', latencyMs: 1.2, lastSeen: new Date().toISOString() },
  { id: 2, ip: '192.168.1.10', hostname: 'prod-web-01', mac: '00:1A:2B:3C:4D:10', vendor: 'Dell Inc.', status: 'online', latencyMs: 0.8, lastSeen: new Date().toISOString() },
  { id: 3, ip: '192.168.1.12', hostname: 'prod-db-01', mac: '00:1A:2B:3C:4D:12', vendor: 'Dell Inc.', status: 'online', latencyMs: 0.9, lastSeen: new Date().toISOString() },
  { id: 4, ip: '192.168.1.15', hostname: 'api-gateway-01', mac: '00:1A:2B:3C:4D:15', vendor: 'Supermicro', status: 'online', latencyMs: 1.1, lastSeen: new Date().toISOString() },
  { id: 5, ip: '192.168.1.20', hostname: 'ml-worker-01', mac: 'BC:5F:F4:88:21:20', vendor: 'Lenovo', status: 'online', latencyMs: 1.4, lastSeen: new Date().toISOString() },
  { id: 6, ip: '192.168.1.25', hostname: 'core-switch-01', mac: 'D8:B1:90:44:12:01', vendor: 'Cisco', status: 'online', latencyMs: 0.6, lastSeen: new Date().toISOString() },
  { id: 7, ip: '192.168.1.40', hostname: 'staging-app-01', mac: '00:1A:2B:3C:4D:40', vendor: 'HP Enterprise', status: 'offline', latencyMs: null, lastSeen: new Date(Date.now() - 1000 * 60 * 14).toISOString() },
  { id: 8, ip: '192.168.1.63', hostname: 'noc-printer-02', mac: '3C:2A:F4:09:71:AA', vendor: 'Brother', status: 'online', latencyMs: 4.5, lastSeen: new Date().toISOString() },
  { id: 9, ip: '192.168.1.77', hostname: 'admin-laptop.local', mac: 'F0:18:98:22:6B:3D', vendor: 'Apple', status: 'online', latencyMs: 3.1, lastSeen: new Date().toISOString() },
  { id: 10, ip: '192.168.1.88', hostname: 'lab-pi-04', mac: 'DC:A6:32:55:10:88', vendor: 'Raspberry Pi', status: 'offline', latencyMs: null, lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
];

/**
 * Randomly nudges online servers slightly so live charts & cards feel alive.
 */
export function simulateServerTick(servers) {
  const now = new Date().toISOString();
  return servers.map((srv) => {
    if (srv.status === 'offline') return srv;
    const cpu = clamp(Math.round(srv.cpu + (Math.random() - 0.5) * 8), 5, 98);
    const ram = clamp(Math.round(srv.ram + (Math.random() - 0.5) * 4), 10, 96);
    const disk = clamp(Number((srv.disk + Math.random() * 0.15).toFixed(1)), 5, 99);
    const networkIn = Math.max(5, Number((srv.networkIn + (Math.random() - 0.5) * 24).toFixed(1)));
    const networkOut = Math.max(5, Number((srv.networkOut + (Math.random() - 0.5) * 20).toFixed(1)));

    let status = 'online';
    if (cpu >= 85 || ram >= 90 || disk >= 90) status = 'critical';
    else if (cpu >= 70 || ram >= 75 || disk >= 75) status = 'warning';

    return {
      ...srv,
      cpu,
      ram,
      disk,
      networkIn,
      networkOut,
      status,
      uptimeSeconds: srv.uptimeSeconds + 4,
      lastSeen: now,
    };
  });
}

/**
 * Generates historical metric time-series for a server + optional anomalies.
 * range: '1h' | '24h' | '7d'
 */
export function generateMetricsHistory(server, range = '1h') {
  const baseCpu = server?.cpu || 42;
  const baseRam = server?.ram || 58;
  const baseDisk = server?.disk || 54;

  const pointsCount = range === '7d' ? 42 : range === '24h' ? 36 : 30;
  const stepMs =
    range === '7d'
      ? (7 * 24 * 60 * 60 * 1000) / pointsCount
      : range === '24h'
      ? (24 * 60 * 60 * 1000) / pointsCount
      : (60 * 60 * 1000) / pointsCount;

  const now = Date.now();
  const data = [];

  for (let i = pointsCount - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * stepMs).toISOString();
    const wave = Math.sin(i * 0.55) * 8;
    const isAnomaly = i === 7 || i === 19; // Two injected spike anomalies for demo clarity
    const spike = isAnomaly ? 22 : 0;

    const cpu = clamp(Math.round(baseCpu + wave + (Math.random() - 0.5) * 9 + spike), 4, 99);
    const ram = clamp(Math.round(baseRam + wave * 0.5 + (Math.random() - 0.5) * 6 + spike * 0.5), 10, 98);
    const disk = clamp(Number((baseDisk - (i / pointsCount) * (range === '7d' ? 4.5 : 0.6)).toFixed(1)), 5, 99);

    data.push({
      timestamp,
      cpu,
      ram,
      disk,
      networkIn: Math.max(10, Number(((server?.networkIn || 100) + wave * 4 + Math.random() * 20).toFixed(1))),
      networkOut: Math.max(10, Number(((server?.networkOut || 80) + wave * 3 + Math.random() * 18).toFixed(1))),
      isAnomaly,
      anomalyScore: isAnomaly ? Number((-0.62 - Math.random() * 0.25).toFixed(2)) : Number((0.05 + Math.random() * 0.15).toFixed(2)),
    });
  }

  return data;
}

/**
 * Generates forecast points extending 1 hour ahead as dashed chart series.
 */
export function generateForecast(history, steps = 6) {
  if (!history.length) return [];
  const last = history[history.length - 1];
  const lastTime = new Date(last.timestamp).getTime();
  const points = [];

  for (let i = 1; i <= steps; i++) {
    points.push({
      timestamp: new Date(lastTime + i * 10 * 60 * 1000).toISOString(),
      cpuForecast: clamp(Math.round(last.cpu + i * 1.4), 5, 99),
      ramForecast: clamp(Math.round(last.ram + i * 0.9), 10, 99),
      diskForecast: clamp(Number((last.disk + i * 0.25).toFixed(1)), 5, 99),
      isForecast: true,
    });
  }
  return points;
}

/**
 * Builds plain-language AI insight cards based on current server state.
 */
export function generateInsights(servers) {
  const insights = [];
  servers.forEach((srv) => {
    if (srv.status === 'offline') {
      insights.push({
        id: `off-${srv.id}`,
        severity: 'critical',
        serverName: srv.name,
        title: `${srv.name} is offline`,
        text: `No agent heartbeat received since ${new Date(srv.lastSeen).toLocaleTimeString()}. Verify power and network link.`,
      });
    } else if (srv.diskDaysTo90 !== null && srv.diskDaysTo90 <= 7) {
      insights.push({
        id: `disk-${srv.id}`,
        severity: 'critical',
        serverName: srv.name,
        title: `${srv.name} disk may reach 90% in ~${srv.diskDaysTo90} days`,
        text: `Current disk usage is ${srv.disk}% with steady upward growth. Clean old logs or expand volume soon.`,
      });
    } else if (srv.cpu >= 85) {
      insights.push({
        id: `cpu-${srv.id}`,
        severity: 'warning',
        serverName: srv.name,
        title: `${srv.name} sustained CPU saturation`,
        text: `CPU is averaging ${srv.cpu}%. Consider load balancing or investigating top processes.`,
      });
    } else if (srv.diskDaysTo90 !== null && srv.diskDaysTo90 <= 15) {
      insights.push({
        id: `disk-warn-${srv.id}`,
        severity: 'warning',
        serverName: srv.name,
        title: `${srv.name} storage growing moderately`,
        text: `Projected to approach 90% disk usage in ~${srv.diskDaysTo90} days at the current write rate.`,
      });
    }
  });

  if (!insights.length) {
    insights.push({
      id: 'all-good',
      severity: 'healthy',
      serverName: 'All Hosts',
      title: 'Infrastructure operating normally',
      text: 'No critical anomalies or imminent disk exhaustion detected across your cluster.',
    });
  }
  return insights;
}
