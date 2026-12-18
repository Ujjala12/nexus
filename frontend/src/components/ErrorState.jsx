import { AlertOctagon, RefreshCw } from 'lucide-react';

/**
 * Consistent error-state component with optional Retry button.
 */
export default function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this data. Please check your connection and try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="nexus-card flex flex-col items-center justify-center border-red-500/30 py-10 px-4 text-center"
    >
      <div className="rounded-full border border-red-500/30 bg-red-500/10 p-3.5 mb-3">
        <AlertOctagon className="h-6 w-6 text-critical" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-content">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-content-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="nexus-btn-secondary mt-4">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
