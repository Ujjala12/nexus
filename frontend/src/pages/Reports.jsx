import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Download, Printer, Cpu, MemoryStick, HardDrive } from 'lucide-react';
import { exportReportCsv } from '../api';
import { ChartCard, StatCard } from '../components';
import { useToast } from '../context/ToastContext';

/**
 * Reports page: server/range filter, summary stats, comparison bar chart,
 * CSV download, and Print / Save as PDF.
 */
export default function Reports() {
  const { servers = [] } = useOutletContext() || {};
  const { toast } = useToast();

  const [selectedServer, setSelectedServer] = useState('all');
  const [range, setRange] = useState('7d');
  const [downloading, setDownloading] = useState(false);

  const visibleServers =
    selectedServer === 'all'
      ? servers
      : servers.filter((s) => String(s.id) === String(selectedServer));

  const online = visibleServers.filter((s) => s.status !== 'offline');
  const avgCpu = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.cpu, 0) / online.length)
    : 0;
  const avgRam = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.ram, 0) / online.length)
    : 0;
  const avgDisk = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.disk, 0) / online.length)
    : 0;

  const chartData = visibleServers.map((s) => ({
    name: s.name,
    CPU: s.status === 'offline' ? 0 : s.cpu,
    RAM: s.status === 'offline' ? 0 : s.ram,
    Disk: s.disk,
  }));

  useEffect(() => {
    // Kept clean; filters apply reactively above
  }, [range]);

  const handleDownloadCsv = async () => {
    setDownloading(true);
    try {
      const csv = await exportReportCsv({ server_id: selectedServer, range });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `nexus-report-${range}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('CSV downloaded');
    } catch (err) {
      toast.error('Export failed', err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-content">Reports</h1>
          <p className="text-sm text-content-muted">
            Export server usage summaries as CSV or print to PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={downloading}
            className="nexus-btn-secondary"
          >
            <Download className="h-4 w-4" />
            {downloading ? 'Exporting…' : 'Download CSV'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="nexus-btn-primary"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="nexus-card p-4 flex flex-wrap items-center gap-4 no-print">
        <div>
          <label htmlFor="report-server" className="block text-xs font-medium text-content-muted mb-1">
            Server
          </label>
          <select
            id="report-server"
            value={selectedServer}
            onChange={(e) => setSelectedServer(e.target.value)}
            className="nexus-input w-52"
          >
            <option value="all">All Servers</option>
            {servers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-range" className="block text-xs font-medium text-content-muted mb-1">
            Date Range
          </label>
          <select
            id="report-range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="nexus-input w-40"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Average CPU" value={`${avgCpu}%`} icon={Cpu} color="info" />
        <StatCard title="Average RAM" value={`${avgRam}%`} icon={MemoryStick} color="healthy" />
        <StatCard title="Average Disk" value={`${avgDisk}%`} icon={HardDrive} color="warning" />
      </div>

      {/* Comparison bar chart */}
      <ChartCard title="Resource Usage by Server" subtitle={`Range: ${range}`}>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-line))" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="rgb(var(--color-text-subtle))" />
              <Tooltip />
              <Legend />
              <Bar dataKey="CPU" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="RAM" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Disk" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
}
