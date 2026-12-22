import { Crosshair, HelpCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { CATEGORY_LABELS } from '../../types/analysis';
import { Badge, ObligationBadge, PriorityBadge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface DrawerProps {
  onShowEvidenceMobile?: () => void;
}

export function RequirementDetailsDrawer({ onShowEvidenceMobile }: DrawerProps) {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const selectedId = useScopeZeroStore((s) => s.selectedRequirementId);
  const open = useScopeZeroStore((s) => s.detailsDrawerOpen);
  const setOpen = useScopeZeroStore((s) => s.setDetailsDrawerOpen);
  const setRequestPanelMode = useScopeZeroStore((s) => s.setRequestPanelMode);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);

  const req = analysis?.requirements.find((r) => r.id === selectedId) ?? null;
  const relatedQuestion = req?.relatedQuestionId
    ? analysis?.questions.find((q) => q.id === req.relatedQuestionId)
    : undefined;

  const handleViewEvidence = () => {
    setRequestPanelMode('evidence');
    setOpen(false);
    if (onShowEvidenceMobile) onShowEvidenceMobile();
  };

  return (
    <AnimatePresence>
      {open && req && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${req.id}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border-strong bg-bg-2 sz-seam-top shadow-[var(--sz-shadow-md)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border bg-surface px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-[11px] font-semibold text-accent-bright">
                    {req.id}
                  </span>
                  <StatusBadge status={req.status} />
                  <PriorityBadge priority={req.priority} />
                </div>
                <h2 className="mt-2 font-display text-[16px] font-semibold text-fg leading-snug">
                  {req.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-[2px] p-1 text-fg-subtle hover:bg-hover hover:text-fg cursor-pointer"
                aria-label="Close requirement details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-[12.5px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="outline">{CATEGORY_LABELS[req.category]}</Badge>
                <ObligationBadge obligation={req.obligation} />
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle mb-1.5">
                  Description
                </p>
                <p className="leading-relaxed text-fg">{req.description}</p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle mb-1.5">
                  Original Client Statement
                </p>
                {req.status === 'missing' || req.evidence.length === 0 ? (
                  <div className="rounded-[2px] border border-missing-border bg-missing-bg p-3 text-[12px] text-missing">
                    No corresponding information found in the original request.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {req.evidence.map((ev, idx) => (
                      <div
                        key={idx}
                        className="rounded-[2px] border border-border bg-doc p-3 space-y-1"
                      >
                        <p className="font-mono text-[12px] text-fg leading-relaxed">“{ev.text}”</p>
                        <p className="font-mono text-[10px] text-fg-subtle">
                          OFFSET [{ev.startIndex}:{ev.endIndex}]
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle mb-1.5">
                  Reason for Classification
                </p>
                <p className="leading-relaxed text-fg-muted">{req.reasoning}</p>
              </div>

              {relatedQuestion && (
                <div className="rounded-[2px] border border-border bg-surface p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
                    <HelpCircle className="w-3.5 h-3.5 text-accent" />
                    Clarification · {relatedQuestion.id}
                  </div>
                  <p className="text-[12.5px] text-fg leading-snug">{relatedQuestion.text}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setActiveTab('questions');
                    }}
                    className="font-mono text-[10.5px] uppercase text-accent-bright hover:underline cursor-pointer"
                  >
                    Open Clarification Studio →
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-border px-5 py-3 flex items-center justify-between gap-2 bg-surface">
              <Button variant="ghost" size="xs" onClick={() => setOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="xs"
                className="sz-cut-sm"
                onClick={handleViewEvidence}
                disabled={req.evidence.length === 0}
              >
                <Crosshair className="w-3 h-3" />
                View Original Evidence
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
