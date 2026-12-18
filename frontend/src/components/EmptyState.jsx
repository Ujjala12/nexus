import { Inbox } from 'lucide-react';

/**
 * Friendly empty-state block shown when a table, search, or list has no results.
 */
export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing to show yet',
  description = 'Once data arrives or filters are cleared, items will appear here.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
      <div className="rounded-full border border-line bg-elevated p-3.5 mb-3">
        <Icon className="h-6 w-6 text-content-muted" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-content">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-content-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
