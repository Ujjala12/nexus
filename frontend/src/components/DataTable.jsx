import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import EmptyState from './EmptyState';
import { SkeletonTable } from './Skeleton';

/**
 * Reusable sortable, responsive data table.
 * columns: [{ key, label, sortable?, align?, render?: (row) => ReactNode }]
 */
export default function DataTable({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  emptyTitle = 'No data found',
  emptyDescription = 'Try adjusting your filters or search query.',
  onRowClick,
  initialSort, // { key: 'cpu', dir: 'desc' }
}) {
  const [sort, setSort] = useState(initialSort || { key: null, dir: 'asc' });

  const handleSort = (col) => {
    if (!col.sortable) return;
    setSort((prev) => {
      if (prev.key === col.key) {
        return { key: col.key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      }
      return { key: col.key, dir: 'asc' };
    });
  };

  const sortedData = useMemo(() => {
    if (!sort.key) return data;
    const copy = [...data];
    copy.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return sort.dir === 'asc' ? av - bv : bv - av;
      }
      return sort.dir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
    return copy;
  }, [data, sort]);

  if (loading) {
    return <SkeletonTable rows={5} cols={columns.length || 5} />;
  }

  if (!sortedData.length) {
    return (
      <div className="nexus-card p-8">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div className="nexus-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-elevated/60 text-[11px] uppercase tracking-wider text-content-muted">
            <tr>
              {columns.map((col) => {
                const isSorted = sort.key === col.key;
                const align = col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left';
                return (
                  <th key={col.key} scope="col" className={`px-4 py-3 font-semibold ${align}`}>
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col)}
                        className={`inline-flex items-center gap-1 hover:text-content transition-colors ${
                          col.align === 'right' ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sort.dir === 'asc' ? (
                            <ChevronUp className="h-3.5 w-3.5 text-info" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5 text-info" />
                          )
                        ) : (
                          <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sortedData.map((row) => (
              <tr
                key={row[keyField]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === 'Enter') onRowClick(row);
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
                className={`transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-elevated/70' : 'hover:bg-elevated/40'
                }`}
              >
                {columns.map((col) => {
                  const align =
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left';
                  return (
                    <td key={col.key} className={`px-4 py-3.5 whitespace-nowrap ${align}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
