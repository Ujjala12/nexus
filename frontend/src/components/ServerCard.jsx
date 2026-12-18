import { Server } from 'lucide-react';
import StatusBadge from './StatusBadge';
import ProgressBar from './ProgressBar';
import { formatUptime } from '../utils/format';

/**
 * Clean card showing a single server's status, CPU, RAM, and Disk.
 */
export default function ServerCard({ server, onClick }) {
  const isOffline = server.status === 'offline';

  return (
    <article
      onClick={() => onClick?.(server)}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick(server) : undefined}
      className={`nexus-card p-4 flex flex-col gap-3 ${
        onClick ? 'cursor-pointer hover:border-info/50' : ''
      } ${isOffline ? 'opacity-75' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Server className="h-4 w-4 text-info shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-content truncate">{server.name}</h3>
            <p className="font-mono text-xs text-content-subtle truncate">{server.ip}</p>
          </div>
        </div>
        <StatusBadge status={server.status} size="xs" />
      </div>

      <div className="space-y-2">
        <ProgressBar label="CPU" value={isOffline ? 0 : server.cpu} size="xs" />
        <ProgressBar label="RAM" value={isOffline ? 0 : server.ram} warnThreshold={75} critThreshold={90} size="xs" />
        <ProgressBar label="Disk" value={isOffline ? 0 : server.disk} warnThreshold={75} critThreshold={90} size="xs" />
      </div>

      <p className="text-[11px] text-content-subtle border-t border-line pt-2">
        Uptime: {formatUptime(isOffline ? 0 : server.uptimeSeconds)}
      </p>
    </article>
  );
}
