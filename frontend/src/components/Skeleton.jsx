/**
 * Skeleton shimmer primitives for smooth loading states on every page.
 */
export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-md bg-elevated ${className}`} aria-hidden="true" />;
}

export function SkeletonCard() {
  return (
    <div className="nexus-card p-5 space-y-3" aria-busy="true" aria-label="Loading card">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-20" />
        </div>
        <Skeleton className="h-10 w-10 rounded-lg" />
      </div>
      <Skeleton className="h-3 w-32" />
    </div>
  );
}

export function SkeletonChart({ height = 'h-64' }) {
  return (
    <div className="nexus-card p-5 space-y-4" aria-busy="true" aria-label="Loading chart">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-56" />
        </div>
        <Skeleton className="h-8 w-28 rounded-lg" />
      </div>
      <Skeleton className={`w-full rounded-lg ${height}`} />
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className="nexus-card overflow-hidden" aria-busy="true" aria-label="Loading table">
      <div className="border-b border-line bg-elevated/60 px-4 py-3 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="px-4 py-3.5 flex gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <Skeleton key={c} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Skeleton;
