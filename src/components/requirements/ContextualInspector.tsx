import { ArrowRight, Crosshair, HelpCircle, PanelRightClose } from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { CATEGORY_LABELS } from '../../types/analysis';
import { Badge, ObligationBadge, PriorityBadge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface ContextualInspectorProps {
  onLocateSource?: () => void;
  onClose?: () => void;
}

export function ContextualInspector({ onLocateSource, onClose }: ContextualInspectorProps) {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const selectedId = useScopeZeroStore((s) => s.selectedRequirementId);
  const setRequestPanelMode = useScopeZeroStore((s) => s.setRequestPanelMode);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);

  const req =
    analysis?.requirements.find((r) => r.id === selectedId) ??
    analysis?.requirements[0] ??
    null;

  const relatedQuestion = req?.relatedQuestionId
    ? analysis?.questions.find((q) => q.id === req.relatedQuestionId)
    : undefined;

  return (
    <aside
      className="flex flex-col h-full bg-rail border-l border-border min-w-0"
      aria-label="Contextual Requirement Inspector"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 h-10 shrink-0">
        <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-fg truncate">
          Contextual Inspector
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] text-fg-subtle hover:bg-hover hover:text-fg transition-colors cursor-pointer"
            title="Collapse inspector"
            aria-label="Collapse inspector"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {!req ? (
        <div className="flex-1 flex items-center justify-center p-6 text-center sz-hex-subtle">
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-fg-subtle">
            Select a requirement row to inspect its source evidence and reasoning.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto divide-y divide-border text-[12.5px]">
          {/* Header identity */}
          <div className="p-4 space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] font-semibold text-accent-bright mr-1">
                {req.id}
              </span>
              <StatusBadge status={req.status} />
              <PriorityBadge priority={req.priority} />
            </div>

            <h2 className="font-display text-[15.5px] font-semibold text-fg leading-snug">
              {req.title}
            </h2>

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <Badge variant="outline">{CATEGORY_LABELS[req.category]}</Badge>
              <ObligationBadge obligation={req.obligation} />
              {req.meta?.sourceType && (
                <Badge variant="neutral">
                  {req.meta.sourceType === 'original-request' ? 'Extracted' : 'Template Gap'}
                </Badge>
              )}
            </div>
          </div>

          {/* Supporting source statement */}
          <div className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle">
                Supporting Source Statement
              </span>
              {req.evidence.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRequestPanelMode('evidence');
                    onLocateSource?.();
                  }}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-accent-bright hover:text-fg cursor-pointer"
                >
                  <Crosshair className="w-3 h-3" />
                  Locate
                </button>
              )}
            </div>

            {req.status === 'missing' || req.evidence.length === 0 ? (
              <div className="rounded-[2px] border border-missing-border bg-missing-bg p-3 text-[12px] text-missing leading-snug">
                No corresponding information found in the original request.
              </div>
            ) : (
              <div className="space-y-1.5">
                {req.evidence.map((ev, idx) => (
                  <div
                    key={idx}
                    className="rounded-[2px] border border-border bg-doc p-2.5 space-y-1"
                  >
                    <p className="font-mono text-[12px] text-fg leading-relaxed">
                      “{ev.text}”
                    </p>
                    <p className="font-mono text-[10px] text-fg-subtle">
                      OFFSET [{ev.startIndex}:{ev.endIndex}]
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Extraction reasoning */}
          <div className="p-4 space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle block">
              Extraction Reasoning
            </span>
            <p className="text-[12.5px] leading-relaxed text-fg-muted">{req.reasoning}</p>
          </div>

          {/* Description */}
          <div className="p-4 space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle block">
              Scope Description
            </span>
            <p className="text-[12.5px] leading-relaxed text-fg-muted">{req.description}</p>
          </div>

          {/* Outstanding / Ambiguity info */}
          {req.ambiguity && (
            <div className="p-4 space-y-2 bg-unclear-bg/40">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-unclear block">
                Outstanding Information
              </span>
              <p className="text-[12px] text-fg">
                <span className="text-fg-subtle">Vague phrase:</span> “{req.ambiguity.expression}”
              </p>
              <p className="text-[12px] text-fg-muted leading-snug">
                {req.ambiguity.informationRequired}
              </p>
            </div>
          )}

          {/* Related clarification question */}
          {relatedQuestion && (
            <div className="p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-fg-subtle">
                <HelpCircle className="w-3.5 h-3.5 text-accent" />
                Clarification Question · {relatedQuestion.id}
              </div>
              <p className="text-[12.5px] leading-snug text-fg border-l-2 border-accent pl-3">
                {relatedQuestion.text}
              </p>
              <Button
                variant="secondary"
                size="xs"
                className="w-full"
                onClick={() => setActiveTab('questions')}
              >
                Open Clarification Studio
                <ArrowRight className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
