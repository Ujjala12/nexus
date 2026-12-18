import apiClient, { USE_MOCK } from './client';
import {
  INITIAL_SERVERS,
  INITIAL_ALERTS,
  INITIAL_LAN_DEVICES,
  MOCK_SETTINGS,
  generateMetricsHistory,
  generateForecast,
  generateInsights,
} from '../mock/mockData';

// Small delay helper so skeleton loaders are visibly testable in mock mode
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory mock state so actions (resolve alert, save settings, LAN scan) persist across pages
let mockAlerts = [...INITIAL_ALERTS];
let mockLanDevices = [...INITIAL_LAN_DEVICES];
let mockSettings = { ...MOCK_SETTINGS };

/**
 * Auth API
 */
export async function loginRequest(email, password) {
  if (USE_MOCK) {
    await delay(500);
    if (email === 'admin@nexus.local' && password === 'admin123') {
      return {
        access_token: 'mock-jwt-token-nexus',
        token_type: 'bearer',
        user: { id: 1, name: 'Admin User', email, role: 'Administrator' },
      };
    }
    const err = new Error('Invalid email or password. Try admin@nexus.local / admin123');
    err.status = 401;
    throw err;
  }
  const { data } = await apiClient.post('/api/auth/login', { email, password });
  return data;
}

/**
 * Servers API
 */
export async function getServers() {
  if (USE_MOCK) {
    await delay(250);
    return [...INITIAL_SERVERS];
  }
  const { data } = await apiClient.get('/api/servers');
  return data;
}

export async function getServerById(id) {
  if (USE_MOCK) {
    await delay(250);
    const server = INITIAL_SERVERS.find((s) => String(s.id) === String(id));
    if (!server) throw new Error('Server not found');
    return { ...server };
  }
  const { data } = await apiClient.get(`/api/servers/${id}`);
  return data;
}

export async function getServerMetrics(id, range = '1h') {
  if (USE_MOCK) {
    await delay(300);
    const server = INITIAL_SERVERS.find((s) => String(s.id) === String(id)) || INITIAL_SERVERS[0];
    return generateMetricsHistory(server, range);
  }
  const { data } = await apiClient.get(`/api/servers/${id}/metrics`, { params: { range } });
  return data;
}

/**
 * AI Analytics API (anomalies + forecast + disk health)
 */
export async function getAnalytics(serverId) {
  if (USE_MOCK) {
    await delay(350);
    const server =
      INITIAL_SERVERS.find((s) => String(s.id) === String(serverId)) || INITIAL_SERVERS[1];
    const history = generateMetricsHistory(server, '24h');
    const forecast = generateForecast(history, 6);
    const anomalies = history.filter((pt) => pt.isAnomaly);
    return {
      server,
      history,
      forecast,
      anomalies,
      diskHealth: server.diskHealth,
      diskDaysTo90: server.diskDaysTo90,
      insights: generateInsights(INITIAL_SERVERS),
    };
  }
  const { data } = await apiClient.get(`/api/analytics/${serverId}`);
  return data;
}

/**
 * LAN Devices API
 */
export async function getLanDevices() {
  if (USE_MOCK) {
    await delay(250);
    return [...mockLanDevices];
  }
  const { data } = await apiClient.get('/api/lan/devices');
  return data;
}

export async function scanLanNetwork() {
  if (USE_MOCK) {
    await delay(1800);
    const now = new Date().toISOString();
    mockLanDevices = mockLanDevices.map((d) =>
      d.status === 'online'
        ? { ...d, latencyMs: Number((0.5 + Math.random() * 4).toFixed(1)), lastSeen: now }
        : d
    );
    return [...mockLanDevices];
  }
  const { data } = await apiClient.post('/api/lan/scan');
  return data;
}

/**
 * Alerts API
 */
export async function getAlerts() {
  if (USE_MOCK) {
    await delay(250);
    return [...mockAlerts];
  }
  const { data } = await apiClient.get('/api/alerts');
  return data;
}

export async function resolveAlert(id) {
  if (USE_MOCK) {
    await delay(200);
    mockAlerts = mockAlerts.map((a) => (a.id === id ? { ...a, resolved: true } : a));
    return mockAlerts.find((a) => a.id === id);
  }
  const { data } = await apiClient.patch(`/api/alerts/${id}/resolve`);
  return data;
}

/**
 * Settings API
 */
export async function getSettings() {
  if (USE_MOCK) {
    await delay(200);
    return { ...mockSettings };
  }
  const { data } = await apiClient.get('/api/settings');
  return data;
}

export async function updateSettings(nextSettings) {
  if (USE_MOCK) {
    await delay(300);
    mockSettings = { ...mockSettings, ...nextSettings };
    return { ...mockSettings };
  }
  const { data } = await apiClient.put('/api/settings', nextSettings);
  return data;
}

/**
 * Reports CSV download helper
 */
export async function exportReportCsv(params = {}) {
  if (USE_MOCK) {
    await delay(300);
    const rows = [
      ['Timestamp', 'Server', 'CPU (%)', 'RAM (%)', 'Disk (%)', 'Status'],
      ...INITIAL_SERVERS.map((s) => [
        new Date().toISOString(),
        s.name,
        s.cpu,
        s.ram,
        s.disk,
        s.status,
      ]),
    ];
    return rows.map((r) => r.join(',')).join('\n');
  }
  const { data } = await apiClient.get('/api/reports/export', {
    params,
    responseType: 'text',
  });
  return data;
}
