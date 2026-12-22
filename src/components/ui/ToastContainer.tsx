import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { cn } from '../../utils/cn';

export function ToastContainer() {
  const toasts = useScopeZeroStore((s) => s.toasts);
  const dismissToast = useScopeZeroStore((s) => s.dismissToast);

  return (
    <div
      className="no-print fixed bottom-9 right-4 z-[80] flex flex-col gap-2 max-w-[350px] w-[calc(100vw-2rem)] pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const accentBar =
            toast.variant === 'success'
              ? 'border-l-confirmed'
              : toast.variant === 'error'
                ? 'border-l-missing'
                : toast.variant === 'warning'
                  ? 'border-l-unclear'
                  : 'border-l-accent';
          const icon =
            toast.variant === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-confirmed shrink-0 mt-0.5" />
            ) : toast.variant === 'error' ? (
              <XCircle className="w-4 h-4 text-missing shrink-0 mt-0.5" />
            ) : toast.variant === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-unclear shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-accent-bright shrink-0 mt-0.5" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.985 }}
              transition={{ duration: 0.14 }}
              className={cn(
                'pointer-events-auto flex items-start gap-2.5 rounded-[3px] border border-border-strong border-l-2 bg-surface-2 p-3 shadow-[var(--sz-shadow-md)]',
                accentBar
              )}
            >
              {icon}
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-medium text-fg leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="text-[11.5px] text-fg-muted mt-0.5 leading-snug">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-fg-subtle hover:text-fg rounded-[2px] p-0.5 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
