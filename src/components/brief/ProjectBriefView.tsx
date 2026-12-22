import { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { formatBriefAsMarkdown } from '../../engine/briefGenerator';
import { copyToClipboard } from '../../utils/clipboard';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { cn } from '../../utils/cn';

/**
 * Project Brief Studio:
 * Charcoal environment with Document Outline navigation + clean readable editable canvas.
 * Prints / saves to PDF in normal professional white-paper format.
 */
export function ProjectBriefView() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const updateBriefSection = useScopeZeroStore((s) => s.updateBriefSection);
  const resetBriefToGenerated = useScopeZeroStore((s) => s.resetBriefToGenerated);
  const hasUnsavedBriefChanges = useScopeZeroStore((s) => s.hasUnsavedBriefChanges);
  const pushToast = useScopeZeroStore((s) => s.pushToast);

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');

  if (!analysis) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center sz-hex-subtle">
        <div className="max-w-sm rounded-[3px] border border-border bg-surface p-6 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            Project Brief Studio
          </p>
          <p className="text-[13px] text-fg-muted">
            Analyse a client request to assemble an editable brief strictly from confirmed details.
          </p>
        </div>
      </div>
    );
  }

  const brief = analysis.brief;
  const editedCount = brief.sections.filter((s) => s.isUserEdited).length;

  const handleCopyBrief = async () => {
    const ok = await copyToClipboard(formatBriefAsMarkdown(brief));
    pushToast(
      ok
        ? { title: 'Brief copied', description: 'Copied latest Markdown brief.', variant: 'success' }
        : { title: 'Clipboard access failed', variant: 'error' }
    );
  };

  const jumpToSection = (id: string) => {
    setActiveSectionId(id);
    document.getElementById(`brief-anchor-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col h-full bg-bg print:block print:bg-white">
      {/* Studio Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2.5 shrink-0">
        <div className="flex items-center gap-2.5">
          <h1 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-fg">
            Project Brief Studio
          </h1>
          {hasUnsavedBriefChanges && (
            <Badge variant="unclear">
              {editedCount} edited
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="ghost"
            size="xs"
            disabled={!hasUnsavedBriefChanges}
            onClick={() => setConfirmResetOpen(true)}
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </Button>
          <Button variant="secondary" size="xs" onClick={() => window.print()}>
            <Printer className="w-3 h-3" />
            Print / PDF
          </Button>
          <Button variant="primary" size="xs" className="sz-cut-sm" onClick={handleCopyBrief}>
            <Copy className="w-3 h-3" />
            Copy Brief
          </Button>
        </div>
      </div>

      {/* Studio Layout: Left Outline + Right Document Canvas */}
      <div className="flex-1 min-h-0 flex overflow-hidden print:block print:overflow-visible">
        {/* Document Outline */}
        <aside
          className="no-print hidden xl:flex w-[210px] shrink-0 flex-col border-r border-border bg-rail overflow-y-auto py-3 px-2"
          aria-label="Brief document outline"
        >
          <p className="px-2 pb-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-subtle">
            Outline
          </p>
          <ul className="space-y-0.5">
            {brief.sections.map((sec) => {
              const isActive = activeSectionId === sec.id;
              return (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => jumpToSection(sec.id)}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[2px] text-[11.5px] text-left transition-colors cursor-pointer border-l-2',
                      isActive
                        ? 'border-l-accent bg-accent-soft text-fg font-medium'
                        : 'border-l-transparent text-fg-muted hover:bg-hover hover:text-fg'
                    )}
                  >
                    <span className="truncate">{sec.title}</span>
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full shrink-0',
                        sec.status === 'confirmed'
                          ? 'bg-confirmed'
                          : sec.status === 'partial'
                            ? 'bg-unclear'
                            : 'bg-missing'
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Editable Document Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-bg-2 print:p-0 print:bg-white">
          {hasUnsavedBriefChanges && (
            <div className="no-print mx-auto max-w-3xl mb-4 flex items-start gap-2 rounded-[2px] border border-unclear-border bg-unclear-bg px-3.5 py-2 text-[12px] text-unclear">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Manual edits are user-provided and not verified against the original client request.
                White-paper print and Markdown exports reflect your latest edits.
              </span>
            </div>
          )}

          <article className="brief-print-container mx-auto max-w-3xl rounded-[3px] border border-border-strong bg-surface p-6 sm:p-9 sz-seam-top shadow-[var(--sz-shadow-md)] space-y-6">
            <header className="border-b border-border pb-5">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-subtle">
                ScopeZero Project Brief · {brief.projectTypeLabel}
              </p>
              <h2 className="mt-2 font-display text-[26px] font-semibold tracking-[-0.025em] text-fg">
                {brief.projectName}
              </h2>
              <p className="mt-1.5 font-mono text-[11px] text-fg-subtle">
                Generated {new Date(brief.generatedAt).toLocaleString()} · Unresolved fields marked
                “To be confirmed”
              </p>
            </header>

            <div className="space-y-6">
              {brief.sections.map((section) => {
                const lines = Math.max(2, Math.min(14, section.content.split('\n').length + 1));
                return (
                  <section
                    key={section.id}
                    id={`brief-anchor-${section.id}`}
                    className="space-y-1.5 scroll-mt-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-[14.5px] font-semibold text-fg">
                        {section.title}
                      </h3>
                      <div className="no-print flex items-center gap-1.5">
                        {section.isUserEdited && (
                          <Badge variant="accent">User-edited (unverified)</Badge>
                        )}
                        <Badge
                          variant={
                            section.status === 'confirmed'
                              ? 'confirmed'
                              : section.status === 'partial'
                                ? 'unclear'
                                : 'missing'
                          }
                        >
                          {section.status === 'confirmed'
                            ? 'Confirmed'
                            : section.status === 'partial'
                              ? 'Partial'
                              : 'To be confirmed'}
                        </Badge>
                      </div>
                    </div>

                    <label htmlFor={`brief-sec-${section.id}`} className="sr-only">
                      {section.title}
                    </label>
                    <textarea
                      id={`brief-sec-${section.id}`}
                      rows={lines}
                      value={section.content}
                      onFocus={() => setActiveSectionId(section.id)}
                      onChange={(e) => updateBriefSection(section.id, e.target.value)}
                      className="no-print w-full rounded-[2px] border border-border bg-bg-2 hover:border-border-strong focus:border-accent focus:bg-doc px-3.5 py-2.5 text-[13px] leading-[1.7] text-fg focus:outline-none resize-y transition-colors"
                    />

                    {/* White-paper print view */}
                    <div className="print-only whitespace-pre-wrap text-[12.5px] leading-[1.65] text-black">
                      {section.isUserEdited && (
                        <p className="text-[10px] italic text-gray-600 mb-1">
                          (User-edited — not verified against original request)
                        </p>
                      )}
                      {section.content}
                    </div>
                  </section>
                );
              })}
            </div>
          </article>
        </div>
      </div>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Discard manual brief edits?"
        description="Restores every brief section back to the generated version derived from the current analysis."
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfirmResetOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              resetBriefToGenerated();
              setConfirmResetOpen(false);
            }}
          >
            Discard Edits &amp; Reset
          </Button>
        </div>
      </Modal>
    </div>
  );
}
