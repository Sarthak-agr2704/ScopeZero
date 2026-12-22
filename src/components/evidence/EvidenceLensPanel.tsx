import { useEffect, useMemo, useRef } from 'react';
import {
  AlertTriangle,
  ClipboardPaste,
  Crosshair,
  Edit3,
  Play,
  Sparkles,
  Trash2,
  FileWarning,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { SAMPLE_REQUESTS } from '../../data/sampleRequests';
import { readFromClipboard } from '../../utils/clipboard';
import { MAX_REQUEST_LENGTH, SHORT_REQUEST_WORD_THRESHOLD, type EvidenceReference, type Requirement } from '../../types/analysis';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import { Badge, StatusBadge } from '../ui/Badge';

interface RenderedSpan {
  text: string;
  req?: Requirement;
  evidence?: EvidenceReference;
}

function buildLensSegments(
  originalText: string,
  requirements: Requirement[],
  activeReqId: string | null
): RenderedSpan[] {
  const candidates: Array<{ start: number; end: number; req: Requirement; ev: EvidenceReference }> = [];

  for (const req of requirements) {
    if (req.status === 'missing') continue;
    for (const ev of req.evidence) {
      if (originalText.slice(ev.startIndex, ev.endIndex) !== ev.text) continue;
      candidates.push({ start: ev.startIndex, end: ev.endIndex, req, ev });
    }
  }

  candidates.sort((a, b) => {
    const aActive = a.req.id === activeReqId ? 1 : 0;
    const bActive = b.req.id === activeReqId ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    if (a.start !== b.start) return a.start - b.start;
    return (b.end - b.start) - (a.end - a.start);
  });

  const accepted: typeof candidates = [];
  for (const c of candidates) {
    const overlaps = accepted.some((a) => c.start < a.end && c.end > a.start);
    if (!overlaps) accepted.push(c);
  }
  accepted.sort((a, b) => a.start - b.start);

  const out: RenderedSpan[] = [];
  let cursor = 0;
  for (const item of accepted) {
    if (item.start > cursor) {
      out.push({ text: originalText.slice(cursor, item.start) });
    }
    out.push({
      text: originalText.slice(item.start, item.end),
      req: item.req,
      evidence: item.ev,
    });
    cursor = item.end;
  }
  if (cursor < originalText.length) {
    out.push({ text: originalText.slice(cursor) });
  }
  return out;
}

export function EvidenceLensPanel() {
  const projectName = useScopeZeroStore((s) => s.projectName);
  const rawRequest = useScopeZeroStore((s) => s.rawRequest);
  const requestPanelMode = useScopeZeroStore((s) => s.requestPanelMode);
  const analysis = useScopeZeroStore((s) => s.analysis);
  const analysisError = useScopeZeroStore((s) => s.analysisError);
  const isAnalyzing = useScopeZeroStore((s) => s.isAnalyzing);
  const selectedRequirementId = useScopeZeroStore((s) => s.selectedRequirementId);
  const hoveredRequirementId = useScopeZeroStore((s) => s.hoveredRequirementId);

  const setProjectName = useScopeZeroStore((s) => s.setProjectName);
  const setRawRequest = useScopeZeroStore((s) => s.setRawRequest);
  const setRequestPanelMode = useScopeZeroStore((s) => s.setRequestPanelMode);
  const runAnalysis = useScopeZeroStore((s) => s.runAnalysis);
  const clearRequest = useScopeZeroStore((s) => s.clearRequest);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const setSamplesModalOpen = useScopeZeroStore((s) => s.setSamplesModalOpen);
  const loadSampleAndAnalyze = useScopeZeroStore((s) => s.loadSampleAndAnalyze);
  const pushToast = useScopeZeroStore((s) => s.pushToast);

  const activeReqId = hoveredRequirementId ?? selectedRequirementId;
  const activeReq = useMemo(
    () => analysis?.requirements.find((r) => r.id === activeReqId) ?? null,
    [analysis, activeReqId]
  );

  const markRefs = useRef<Map<string, HTMLElement>>(new Map());
  const evidenceScrollRef = useRef<HTMLDivElement>(null);

  // Scroll highlighted passage into view when selected requirement changes
  useEffect(() => {
    if (requestPanelMode !== 'evidence' || !selectedRequirementId) return;
    const el = markRefs.current.get(selectedRequirementId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selectedRequirementId, requestPanelMode]);

  const trimmed = rawRequest.trim();
  const wordCount = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
  const charCount = rawRequest.length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const isShort = wordCount > 0 && wordCount < SHORT_REQUEST_WORD_THRESHOLD;

  const lensSegments = useMemo(() => {
    if (!analysis) return [];
    return buildLensSegments(analysis.request.rawText, analysis.requirements, activeReqId);
  }, [analysis, activeReqId]);

  const handlePaste = async () => {
    const text = await readFromClipboard();
    if (text === null) {
      pushToast({
        title: 'Clipboard access unavailable',
        description: 'Paste directly into the text editor using Ctrl/Cmd + V.',
        variant: 'warning',
      });
      return;
    }
    setRawRequest(text);
    setRequestPanelMode('edit');
    pushToast({ title: 'Pasted from clipboard', variant: 'info' });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      runAnalysis();
    }
  };

  const canShowEvidence = Boolean(analysis) && requestPanelMode === 'evidence';

  return (
    <section
      className="flex flex-col h-full bg-surface border-border"
      aria-label="Original Client Request and Evidence Lens"
    >
      {/* Panel header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 bg-surface-2/40 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-4 h-4 text-accent shrink-0" />
          <h2 className="text-[13px] font-semibold text-fg truncate">
            {canShowEvidence ? 'Evidence Lens' : 'Client Request Input'}
          </h2>
          {analysis && (
            <Badge variant="outline" className="hidden sm:inline-flex font-mono text-[10px]">
              {analysis.validation.validEvidenceCount}/{analysis.validation.totalEvidenceChecked} verified
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-[7px] border border-border bg-surface p-0.5">
          <button
            type="button"
            onClick={() => setRequestPanelMode('edit')}
            className={cn(
              'inline-flex items-center gap-1 rounded-[5px] px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
              !canShowEvidence ? 'bg-surface-2 text-fg' : 'text-fg-muted hover:text-fg'
            )}
          >
            <Edit3 className="w-3 h-3" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setRequestPanelMode('evidence')}
            disabled={!analysis}
            className={cn(
              'inline-flex items-center gap-1 rounded-[5px] px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none',
              canShowEvidence ? 'bg-accent-soft text-accent' : 'text-fg-muted hover:text-fg'
            )}
          >
            <Crosshair className="w-3 h-3" />
            Evidence
          </button>
        </div>
      </div>

      {/* Project Name input */}
      <div className="border-b border-border px-4 py-2.5 shrink-0">
        <label htmlFor="sz-project-name" className="sr-only">
          Project name
        </label>
        <input
          id="sz-project-name"
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="Project name (optional, auto-detected if blank)"
          className="w-full rounded-[7px] border border-border bg-bg px-3 py-1.5 text-[13px] text-fg placeholder:text-fg-muted/70 focus:border-accent focus:outline-none"
        />
      </div>

      {/* Main body: either Input Editor or Evidence Lens */}
      {!canShowEvidence ? (
        <div className="flex-1 flex flex-col min-h-0 p-4 gap-3 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-fg-muted">
              Unstructured Request
            </span>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="xs" onClick={() => setSamplesModalOpen(true)}>
                <Sparkles className="w-3 h-3 text-accent" />
                Samples
              </Button>
              <Button variant="ghost" size="xs" onClick={handlePaste}>
                <ClipboardPaste className="w-3 h-3" />
                Paste
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={clearRequest}
                disabled={rawRequest.length === 0}
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </Button>
            </div>
          </div>

          <label htmlFor="sz-request-textarea" className="sr-only">
            Client project request text
          </label>
          <textarea
            id="sz-request-textarea"
            value={rawRequest}
            onChange={(e) => setRawRequest(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              'Paste an email, WhatsApp message, or meeting notes here...\n\nExample: "I need a modern e-commerce website for my clothing business. It should be fast, affordable and ready as soon as possible. I also want online payments."'
            }
            className="flex-1 min-h-[220px] w-full resize-none rounded-[8px] border border-border bg-bg p-3.5 text-[13.5px] leading-[1.7] text-fg placeholder:text-fg-muted/65 focus:border-accent focus:outline-none"
          />

          {/* Validation & status warnings */}
          {analysisError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[8px] border border-missing-border bg-missing-bg px-3 py-2 text-[12px] text-missing"
            >
              <FileWarning className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{analysisError}</span>
            </div>
          )}

          {!analysisError && isShort && (
            <div className="flex items-start gap-2 rounded-[8px] border border-unclear-border bg-unclear-bg px-3 py-2 text-[12px] text-unclear">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                This request is very brief ({wordCount} word{wordCount === 1 ? '' : 's'}). Add more
                context for more specific requirement extraction.
              </span>
            </div>
          )}

          {isOverLimit && (
            <div className="flex items-start gap-2 rounded-[8px] border border-missing-border bg-missing-bg px-3 py-2 text-[12px] text-missing">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Input exceeds {MAX_REQUEST_LENGTH.toLocaleString()} characters and will be truncated
                during analysis.
              </span>
            </div>
          )}

          {/* Quick empty-state sample pills */}
          {rawRequest.length === 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-fg-muted">Try a sample request:</p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_REQUESTS.slice(0, 4).map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => loadSampleAndAnalyze(sample.text, sample.projectName)}
                    className="rounded-[6px] border border-border bg-surface-2/60 px-2.5 py-1 text-[11.5px] font-medium text-fg hover:border-accent hover:bg-accent-soft transition-colors cursor-pointer"
                  >
                    {sample.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="font-mono text-[11px] text-fg-muted">
              {wordCount.toLocaleString()} words · {charCount.toLocaleString()} chars
              <span className="hidden sm:inline text-fg-muted/70"> (limit {MAX_REQUEST_LENGTH.toLocaleString()})</span>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => runAnalysis()}
              disabled={isAnalyzing}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {isAnalyzing ? 'Analysing...' : 'Analyse Requirements'}
            </Button>
          </div>
          <p className="text-[11px] text-fg-muted text-right">
            Shortcut: <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px]">Ctrl/Cmd + Enter</kbd> to analyse
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Legend strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-bg/60 px-4 py-2 text-[11px] text-fg-muted shrink-0">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--sz-evidence-confirmed)] border-b border-confirmed" />
                Confirmed evidence
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-[var(--sz-evidence-unclear)] border-b border-dashed border-unclear" />
                Unclear evidence
              </span>
            </div>
            <span className="font-mono text-[10px]">Read-only exact source</span>
          </div>

          {/* Highlighted original text */}
          <div
            ref={evidenceScrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 bg-bg/30"
          >
            <div className="rounded-[9px] border border-border bg-surface p-4 text-[14px] leading-[1.9] text-fg whitespace-pre-wrap break-words font-normal">
              {lensSegments.map((seg, idx) => {
                if (!seg.req) {
                  return <span key={idx}>{seg.text}</span>;
                }
                const isActive = seg.req.id === activeReqId;
                return (
                  <mark
                    key={`${seg.req.id}-${idx}`}
                    ref={(el) => {
                      if (el && !markRefs.current.has(seg.req!.id)) {
                        markRefs.current.set(seg.req!.id, el);
                      } else if (!el && markRefs.current.has(seg.req!.id)) {
                        markRefs.current.delete(seg.req!.id);
                      }
                    }}
                    onClick={() => setSelectedRequirementId(seg.req!.id, true)}
                    className={cn(
                      'ev-mark',
                      seg.req.status === 'confirmed' ? 'ev-mark-confirmed' : 'ev-mark-unclear',
                      isActive && 'ev-mark-active'
                    )}
                    title={`${seg.req.id}: ${seg.req.title}`}
                    tabIndex={0}
                    role="button"
                    aria-label={`Evidence for ${seg.req.id}: ${seg.req.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRequirementId(seg.req!.id, true);
                      }
                    }}
                  >
                    {seg.text}
                  </mark>
                );
              })}
            </div>

            {/* Active requirement evidence inspector card */}
            {activeReq ? (
              <div className="mt-3 rounded-[9px] border border-border bg-surface p-3.5 space-y-1.5 shadow-[var(--sz-shadow-xs)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-accent">
                      {activeReq.id}
                    </span>
                    <span className="text-[12.5px] font-semibold text-fg truncate">
                      {activeReq.title}
                    </span>
                  </div>
                  <StatusBadge status={activeReq.status} />
                </div>

                {activeReq.status === 'missing' || activeReq.evidence.length === 0 ? (
                  <p className="text-[12px] text-missing bg-missing-bg border border-missing-border rounded-[6px] px-2.5 py-1.5">
                    No corresponding information found in the original request.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {activeReq.evidence.map((ev, i) => (
                      <div
                        key={`${ev.startIndex}-${ev.endIndex}-${i}`}
                        className="rounded-[6px] bg-surface-2/70 border border-border px-2.5 py-1.5 text-[11.5px] font-mono text-fg"
                      >
                        <span className="text-fg-muted">[{ev.startIndex}:{ev.endIndex}]</span>{' '}
                        “{ev.text}”
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[12px] text-fg-muted leading-snug">{activeReq.reasoning}</p>
              </div>
            ) : (
              <p className="mt-3 text-[12px] text-fg-muted">
                Click or hover any highlighted phrase above or any requirement on the right to inspect its source evidence mapping.
              </p>
            )}
          </div>

          {/* Bottom bar */}
          <div className="border-t border-border px-4 py-2.5 bg-surface flex items-center justify-between gap-2 shrink-0">
            <span className="font-mono text-[11px] text-fg-muted">
              {analysis?.validation.allInvariantsPass
                ? 'All evidence offsets verified'
                : 'Evidence validation warning'}
            </span>
            <Button variant="secondary" size="xs" onClick={() => setRequestPanelMode('edit')}>
              <Edit3 className="w-3 h-3" />
              Edit &amp; Re-analyse
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
