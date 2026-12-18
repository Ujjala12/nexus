import { useState, useMemo } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { LayoutGrid, List, Search } from 'lucide-react';
import {
  ServerCard,
  DataTable,
  StatusBadge,
  ProgressBar,
  EmptyState,
} from '../components';
import { formatUptime } from '../utils/format';

const STATUS_FILTERS = ['all', 'online', 'warning', 'critical', 'offline'];

/**
 * Live Servers page with card/table toggle, search, status filter, and sorting.
 */
export default function LiveServers() {
  const { servers = [], searchQuery = '' } = useOutletContext() || {};
  const navigate = useNavigate();

  const [view, setView] = useState('grid'); // 'grid' | 'table'
  const [statusFilter, setStatusFilter] = useState('all');
  const [localSearch, setLocalSearch] = useState('');

  const query = (localSearch || searchQuery).trim().toLowerCase();

  const filtered = useMemo(() => {
    return servers.filter((srv) => {
      const matchesStatus = statusFilter === 'all' || srv.status === statusFilter;
      const matchesQuery =
        !query ||
        srv.name.toLowerCase().includes(query) ||
        srv.ip.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [servers, statusFilter, query]);

  const columns = [
    {
      key: 'name',
      label: 'Server',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-content">{r.name}</p>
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
      render: (r) => (
        <div className="w-24">
          <ProgressBar value={r.status === 'offline' ? 0 : r.disk} warnThreshold={75} critThreshold={90} size="xs" />
        </div>
      ),
    },
    {
      key: 'uptimeSeconds',
      label: 'Uptime',
      sortable: true,
      render: (r) => (
        <span className="text-xs text-content-muted tabular-nums">
          {formatUptime(r.status === 'offline' ? 0 : r.uptimeSeconds)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-content">Live Servers</h1>
          <p className="text-sm text-content-muted">
            Click any server to inspect charts, anomalies, and forecasts.
          </p>
        </div>

        {/* View toggle */}
        <div className="flex items-center rounded-xl border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              view === 'grid' ? 'bg-blue-600 text-white' : 'text-content-muted hover:text-content'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Cards
          </button>
          <button
            type="button"
            onClick={() => setView('table')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              view === 'table' ? 'bg-blue-600 text-white' : 'text-content-muted hover:text-content'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-surface border border-line text-content-muted hover:text-content'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-subtle" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by name or IP…"
            className="nexus-input pl-9 py-1.5"
          />
        </div>
      </div>

      {/* Content */}
      {view === 'table' ? (
        <DataTable
          columns={columns}
          data={filtered}
          initialSort={{ key: 'cpu', dir: 'desc' }}
          onRowClick={(srv) => navigate(`/servers/${srv.id}`)}
        />
      ) : filtered.length === 0 ? (
        <div className="nexus-card p-8">
          <EmptyState
            title="No matching servers"
            description="Try clearing your search or status filter."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((srv) => (
            <ServerCard
              key={srv.id}
              server={srv}
              onClick={() => navigate(`/servers/${srv.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
