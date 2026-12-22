import { useMemo, useState } from 'react';
import {
  Copy,
  Crosshair,
  RotateCcw,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { formatClientMessage } from '../../engine/questionGenerator';
import { copyToClipboard } from '../../utils/clipboard';
import { CATEGORY_LABELS, type Priority } from '../../types/analysis';
import { Badge, PriorityBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

/**
 * Clarification Communication Studio:
 * Split-pane — Left: prioritised editable questions & selection checkboxes;
 * Right: live formatted Client-Ready Message preview with one-click copy.
 */
export function QuestionsView() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const updateQuestionText = useScopeZeroStore((s) => s.updateQuestionText);
  const toggleQuestionSelected = useScopeZeroStore((s) => s.toggleQuestionSelected);
  const selectAllQuestionsForMessage = useScopeZeroStore((s) => s.selectAllQuestionsForMessage);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const setRequestPanelMode = useScopeZeroStore((s) => s.setRequestPanelMode);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const pushToast = useScopeZeroStore((s) => s.pushToast);

  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');

  const clientMessage = useMemo(() => {
    if (!analysis) return '';
    return formatClientMessage(analysis.questions, analysis.request.projectName);
  }, [analysis]);

  if (!analysis) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center sz-hex-subtle">
        <div className="max-w-sm rounded-[3px] border border-border bg-surface p-6 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            Clarification Studio
          </p>
          <p className="text-[13px] text-fg-muted">
            Analyse a client request to generate prioritised questions and a ready-to-send client
            message.
          </p>
        </div>
      </div>
    );
  }

  if (analysis.questions.length === 0) {
    return (
      <div className="p-10 text-center space-y-2">
        <p className="font-display text-[17px] font-semibold text-fg">
          No open clarification questions
        </p>
        <p className="text-[13px] text-fg-muted max-w-md mx-auto">
          No vague expressions or missing template decisions were detected. Still perform a manual
          human review before committing to delivery.
        </p>
      </div>
    );
  }

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyToClipboard(text);
    pushToast(
      ok
        ? { title: label, variant: 'success' }
        : { title: 'Clipboard access failed', variant: 'error' }
    );
  };

  const visible =
    priorityFilter === 'all'
      ? analysis.questions
      : analysis.questions.filter((q) => q.priority === priorityFilter);

  const selectedCount = analysis.questions.filter((q) => q.selectedForMessage).length;

  return (
    <div className="flex flex-col h-full bg-bg">
      {/* Studio toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-fg">
            Clarification Studio
          </h1>
          <div className="hidden sm:flex items-center gap-1" role="group" aria-label="Filter priority">
            {(['all', 'high', 'medium', 'low'] as const).map((p) => {
              const count =
                p === 'all'
                  ? analysis.questions.length
                  : analysis.questions.filter((q) => q.priority === p).length;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriorityFilter(p)}
                  className={cn(
                    'px-2 py-0.5 rounded-[2px] font-mono text-[10px] uppercase border transition-colors cursor-pointer',
                    priorityFilter === p
                      ? 'border-accent/50 bg-accent-soft text-accent-bright'
                      : 'border-transparent text-fg-subtle hover:bg-hover hover:text-fg'
                  )}
                >
                  {p} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => selectAllQuestionsForMessage(true)}
            className="font-mono text-[10px] uppercase text-fg-subtle hover:text-fg cursor-pointer"
          >
            All
          </button>
          <span className="text-border-strong">/</span>
          <button
            type="button"
            onClick={() => selectAllQuestionsForMessage(false)}
            className="font-mono text-[10px] uppercase text-fg-subtle hover:text-fg cursor-pointer"
          >
            None
          </button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() =>
              handleCopy(
                visible.map((q, idx) => `${idx + 1}. [${q.priority.toUpperCase()}] ${q.text}`).join('\n'),
                'Questions copied'
              )
            }
          >
            <Copy className="w-3 h-3" />
            Copy List
          </Button>
        </div>
      </div>

      {/* Split Studio Body */}
      <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 overflow-hidden">
        {/* Left: Prioritised Questions */}
        <div className="xl:col-span-7 overflow-y-auto divide-y divide-border border-b xl:border-b-0 xl:border-r border-border">
          {visible.map((q) => (
            <div
              key={q.id}
              className={cn(
                'p-4 space-y-2 transition-colors border-l-2',
                q.selectedForMessage
                  ? 'border-l-accent bg-accent-soft/[0.18]'
                  : 'border-l-transparent bg-bg'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="checkbox"
                    checked={q.selectedForMessage}
                    onChange={() => toggleQuestionSelected(q.id)}
                    aria-label={`Include ${q.id} in client message`}
                    className="h-3.5 w-3.5 accent-[#E50914] cursor-pointer"
                  />
                  <span className="font-mono text-[10.5px] font-semibold text-accent-bright">
                    {q.id}
                  </span>
                  <PriorityBadge priority={q.priority} />
                  <Badge variant="outline">{CATEGORY_LABELS[q.category]}</Badge>
                  {q.isEdited && <Badge variant="accent">Edited</Badge>}
                </div>

                <div className="flex items-center gap-1">
                  {q.isEdited && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => updateQuestionText(q.id, q.originalText)}
                      title="Restore generated wording"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setSelectedRequirementId(q.relatedRequirementId, false);
                      setRequestPanelMode('evidence');
                      setActiveTab('requirements');
                    }}
                    title={`Inspect ${q.relatedRequirementId}`}
                  >
                    <Crosshair className="w-3 h-3" />
                    <span className="font-mono text-[10px]">{q.relatedRequirementId}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => handleCopy(q.text, 'Question copied')}
                    title="Copy question"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              <label htmlFor={`q-input-${q.id}`} className="sr-only">
                Question text for {q.id}
              </label>
              <textarea
                id={`q-input-${q.id}`}
                rows={2}
                value={q.text}
                onChange={(e) => updateQuestionText(q.id, e.target.value)}
                className="w-full rounded-[2px] border border-border bg-doc px-3 py-2 text-[13px] leading-relaxed text-fg focus:border-accent focus:outline-none resize-y"
              />

              <p className="text-[11.5px] text-fg-subtle leading-snug">
                <span className="font-mono uppercase text-[10px] text-fg-muted mr-1.5">Why:</span>
                {q.reason}
              </p>
            </div>
          ))}
        </div>

        {/* Right: Live Client-Ready Message Preview */}
        <div className="xl:col-span-5 flex flex-col bg-bg-2 min-h-[280px] overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5 shrink-0">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-fg block">
                Live Client Message Preview
              </span>
              <span className="font-mono text-[10px] text-fg-subtle">
                {selectedCount} question{selectedCount === 1 ? '' : 's'} included
              </span>
            </div>
            <Button
              variant="primary"
              size="xs"
              className="sz-cut-sm"
              onClick={() => handleCopy(clientMessage, 'Client message copied')}
            >
              <Copy className="w-3 h-3" />
              Copy Message
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="rounded-[3px] border border-border-strong bg-surface p-5 sz-seam-top">
              <pre className="whitespace-pre-wrap font-sans text-[13px] leading-[1.75] text-fg">
                {clientMessage}
              </pre>
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.06em] text-fg-subtle">
              Round 3 note: Automatic answer-driven requirement updates are reserved for Round 3.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
