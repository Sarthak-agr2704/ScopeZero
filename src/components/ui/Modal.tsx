import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../utils/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-xl',
}: ModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="no-print fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sz-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.985, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.985, y: 4 }}
            transition={{ duration: 0.16 }}
            className={cn(
              'relative z-10 w-full rounded-[4px] border border-border-strong bg-surface sz-seam-top shadow-[var(--sz-shadow-md)] overflow-hidden flex flex-col max-h-[88vh]',
              maxWidthClass
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border bg-surface-2 px-5 py-3.5">
              <div className="min-w-0">
                <h2 id="sz-modal-title" className="font-display text-[15px] font-semibold tracking-[-0.01em] text-fg leading-tight">
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-[12.5px] text-fg-muted leading-snug">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-[2px] p-1 text-fg-muted hover:bg-hover hover:text-fg transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4 bg-bg-2">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
