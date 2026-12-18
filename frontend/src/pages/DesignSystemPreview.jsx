import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Server, Cpu, HardDrive, AlertTriangle } from 'lucide-react';
import {
  StatCard,
  StatusBadge,
  ProgressBar,
  ServerCard,
  DataTable,
  Modal,
} from '../components';

/**
 * Simple Phase 1 preview page.
 * Shows the core layout, theme, stat cards, server cards, and table.
 * Replaced by the full Dashboard page in Phase 2.
 */
export default function DesignSystemPreview() {
  const { servers = [], alerts = [] } = useOutletContext() || {};
  const [selected, setSelected] = useState(null);

  const online = servers.filter((s) => s.status !== 'offline');
  const avgCpu = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.cpu, 0) / online.length)
    : 0;
  const avgDisk = online.length
    ? Math.round(online.reduce((sum, s) => sum + s.disk, 0) / online.length)
    : 0;
  const openAlerts = alerts.filter((a) => !a.resolved).length;

  const columns = [
    {
      key: 'name',
      label: 'Server',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-content">{r.name}</p>
          <p className="font-mono text-xs text-content-subtle">{r.ip}</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} size="xs" />,
    },
    {
      key: 'cpu',
      label: 'CPU',
      sortable: true,
      render: (r) => (
        <div className="w-24">
          <ProgressBar value={r.status === 'offline' ? 0 : r.cpu} size="xs" />
        </div>
      ),
    },
    {
      key: 'ram',
      label: 'RAM',
      sortable: true,
      render: (r) => (
        <div className="w-24">
          <ProgressBar value={r.status === 'offline' ? 0 : r.ram} warnThreshold={75} critThreshold={90} size="xs" />
        </div>
      ),
    },
    {
      key: 'disk',
      label: 'Disk',
      sortable: true,
      render: (r) => <span className="font-mono text-xs tabular-nums">{r.disk}%</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-content">Overview</h1>
        <p className="text-sm text-content-muted">
          Phase 1 preview — live mock data updates every 4 seconds.
        </p>
      </div>

      {/* 4 simple stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Servers" value={servers.length} subtitle={`${online.length} online`} icon={Server} color="info" />
        <StatCard
          title="Avg CPU"
          value={`${avgCpu}%`}
          icon={Cpu}
          color={avgCpu >= 85 ? 'critical' : avgCpu >= 70 ? 'warning' : 'healthy'}
        />
        <StatCard
          title="Avg Disk"
          value={`${avgDisk}%`}
          icon={HardDrive}
          color={avgDisk >= 85 ? 'critical' : avgDisk >= 70 ? 'warning' : 'healthy'}
        />
        <StatCard
          title="Active Alerts"
          value={openAlerts}
          icon={AlertTriangle}
          color={openAlerts > 0 ? 'critical' : 'healthy'}
        />
      </div>

      {/* 4 server cards */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-content">Servers</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {servers.slice(0, 4).map((srv) => (
            <ServerCard key={srv.id} server={srv} onClick={setSelected} />
          ))}
        </div>
      </section>

      {/* Simple sortable table */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-content">All Servers</h2>
        <DataTable
          columns={columns}
          data={servers}
          initialSort={{ key: 'cpu', dir: 'desc' }}
          onRowClick={setSelected}
        />
      </section>

      {/* Quick detail modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected?.ip || ''}
        footer={
          <button type="button" onClick={() => setSelected(null)} className="nexus-btn-secondary">
            Close
          </button>
        }
      >
        {selected && (
          <div className="space-y-3">
            <StatusBadge status={selected.status} />
            <ProgressBar label="CPU" value={selected.status === 'offline' ? 0 : selected.cpu} />
            <ProgressBar label="RAM" value={selected.status === 'offline' ? 0 : selected.ram} warnThreshold={75} critThreshold={90} />
            <ProgressBar label="Disk" value={selected.status === 'offline' ? 0 : selected.disk} warnThreshold={75} critThreshold={90} />
          </div>
        )}
      </Modal>
    </div>
  );
}
