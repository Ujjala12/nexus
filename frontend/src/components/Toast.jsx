import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ICONS = {
  success: { icon: CheckCircle2, color: 'text-healthy', border: 'border-emerald-500/30' },
  warning: { icon: AlertTriangle, color: 'text-warning', border: 'border-amber-500/30' },
  error: { icon: XCircle, color: 'text-critical', border: 'border-red-500/30' },
  info: { icon: Info, color: 'text-info', border: 'border-blue-500/30' },
};

/**
 * Renders the stack of active toast notifications in the bottom-right corner.
 * Place once at the root of the app inside ToastProvider.
 */
export default function Toast() {
  const { toasts, removeToast } = useToast();
  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 pointer-events-none px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((t) => {
        const cfg = ICONS[t.type] || ICONS.info;
        const Icon = cfg.icon;
        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto nexus-card flex items-start gap-3 border ${cfg.border} p-3.5 shadow-lg animate-slide-up`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${cfg.color}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-content">{t.title}</p>
              {t.message && <p className="mt-0.5 text-xs text-content-muted">{t.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-content-subtle hover:bg-elevated hover:text-content transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
