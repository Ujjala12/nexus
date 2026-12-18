import { useEffect, useState, useMemo } from 'react';
import { Radar, Wifi, WifiOff } from 'lucide-react';
import { getLanDevices, scanLanNetwork } from '../api';
import { DataTable, StatusBadge, StatCard, ErrorState } from '../components';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/format';

/**
 * LAN Devices page: scan button with animation, online/offline filter, and device table.
 */
export default function LanDevices() {
  const [devices, setDevices] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'online' | 'offline'
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();

  const fetchDevices = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getLanDevices();
      setDevices(data);
    } catch (err) {
      setError(err.message || 'Could not load LAN devices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleScan = async () => {
    setScanning(true);
    try {
      const result = await scanLanNetwork();
      setDevices(result);
      const onlineCount = result.filter((d) => d.status === 'online').length;
      toast.success('Scan complete', `Found ${onlineCount} online devices.`);
    } catch (err) {
      toast.error('Scan failed', err.message || 'Could not scan network.');
    } finally {
      setScanning(false);
    }
  };

  const onlineCount = devices.filter((d) => d.status === 'online').length;
  const offlineCount = devices.length - onlineCount;

  const filtered = useMemo(() => {
    if (filter === 'all') return devices;
    return devices.filter((d) => d.status === filter);
  }, [devices, filter]);

  const columns = [
    {
      key: 'ip',
      label: 'IP Address',
      sortable: true,
      render: (r) => <span className="font-mono text-xs font-semibold text-content">{r.ip}</span>,
    },
    {
      key: 'hostname',
      label: 'Hostname',
      sortable: true,
      render: (r) => <span className="font-medium text-content">{r.hostname}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} size="xs" />,
    },
    {
      key: 'latencyMs',
      label: 'Latency',
      sortable: true,
      render: (r) => (
        <span className="font-mono text-xs text-content-muted">
          {r.latencyMs != null ? `${r.latencyMs} ms` : '—'}
        </span>
      ),
    },
    {
      key: 'lastSeen',
      label: 'Last Seen',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-content-muted">{formatRelativeTime(r.lastSeen)}</span>
      ),
    },
  ];

  if (error) {
    return <ErrorState title="Could not load LAN devices" message={error} onRetry={fetchDevices} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-content">LAN Devices</h1>
          <p className="text-sm text-content-muted">
            Devices discovered on your local network via ping sweep.
          </p>
        </div>

        <button
          type="button"
          onClick={handleScan}
          disabled={scanning}
          className="nexus-btn-primary"
        >
          <Radar className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
          {scanning ? 'Scanning…' : 'Scan Network'}
        </button>
      </div>

      {/* Summary counts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total Devices" value={devices.length} icon={Radar} color="info" />
        <StatCard title="Online" value={onlineCount} icon={Wifi} color="healthy" />
        <StatCard title="Offline" value={offlineCount} icon={WifiOff} color={offlineCount > 0 ? 'critical' : 'healthy'} />
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2">
        {['all', 'online', 'offline'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === tab
                ? 'bg-blue-600 text-white'
                : 'bg-surface border border-line text-content-muted hover:text-content'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        initialSort={{ key: 'ip', dir: 'asc' }}
        emptyTitle="No LAN devices found"
        emptyDescription="Click Scan Network to discover active devices."
      />
    </div>
  );
}
