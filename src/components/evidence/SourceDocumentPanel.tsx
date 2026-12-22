import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ClipboardPaste,
  Crosshair,
  Edit3,
  FileWarning,
  Maximize2,
  Minimize2,
  Play,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { SAMPLE_REQUESTS } from '../../data/sampleRequests';
import { readFromClipboard } from '../../utils/clipboard';
import {
  MAX_REQUEST_LENGTH,
  SHORT_REQUEST_WORD_THRESHOLD,
  type EvidenceReference,
  type Requirement,
} from '../../types/analysis';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';

interface LineChunk {
  text: string;
  req?: Requirement;
  ev?: EvidenceReference;
  isSearchHit?: boolean;
}

interface DocumentLine {
  number: number;
  startIndex: number;
  endIndex: number;
  chunks: LineChunk[];
}

function buildDocumentLines(
  originalText: string,
  requirements: Requirement[],
  activeReqId: string | null,
  searchTerm: string
): DocumentLine[] {
  const spans: Array<{ start: number; end: number; req: Requirement; ev: EvidenceReference }> = [];
  for (const req of requirements) {
    if (req.status === 'missing') continue;
    for (const ev of req.evidence) {
      if (originalText.slice(ev.startIndex, ev.endIndex) !== ev.text) continue;
      spans.push({ start: ev.startIndex, end: ev.endIndex, req, ev });
    }
  }

  // Prefer activeReqId on overlaps
  spans.sort((a, b) => {
    const aAct = a.req.id === activeReqId ? 1 : 0;
    const bAct = b.req.id === activeReqId ? 1 : 0;
    if (aAct !== bAct) return bAct - aAct;
    if (a.start !== b.start) return a.start - b.start;
    return (b.end - b.start) - (a.end - a.start);
  });

  const accepted: typeof spans = [];
  for (const sp of spans) {
    if (!accepted.some((a) => sp.start < a.end && sp.end > a.start)) {
      accepted.push(sp);
    }
  }
  accepted.sort((a, b) => a.start - b.start);

  const rawLines = originalText.split('\n');
  const needle = searchTerm.trim().toLowerCase();
  const lines: DocumentLine[] = [];
  let offset = 0;

  rawLines.forEach((rawLine, idx) => {
    const lineStart = offset;
    const lineEnd = offset + rawLine.length;
    offset = lineEnd + 1;

    const lineSpans = accepted.filter((s) => s.start < lineEnd && s.end > lineStart);
    const chunks: LineChunk[] = [];
    let cursor = lineStart;

    const pushPlain = (txt: string) => {
      if (!txt) return;
      if (!needle) {
        chunks.push({ text: txt });
        return;
      }
      const lower = txt.toLowerCase();
      let pos = 0;
      let hit = lower.indexOf(needle, pos);
      while (hit !== -1) {
        if (hit > pos) chunks.push({ text: txt.slice(pos, hit) });
        chunks.push({ text: txt.slice(hit, hit + needle.length), isSearchHit: true });
        pos = hit + needle.length;
        hit = lower.indexOf(needle, pos);
      }
      if (pos < txt.length) chunks.push({ text: txt.slice(pos) });
    };

    for (const sp of lineSpans) {
      const s = Math.max(lineStart, sp.start);
      const e = Math.min(lineEnd, sp.end);
      if (s > cursor) pushPlain(originalText.slice(cursor, s));
      chunks.push({ text: originalText.slice(s, e), req: sp.req, ev: sp.ev });
      cursor = e;
    }
    if (cursor < lineEnd) pushPlain(originalText.slice(cursor, lineEnd));
    if (chunks.length === 0) chunks.push({ text: '' });

    lines.push({ number: idx + 1, startIndex: lineStart, endIndex: lineEnd, chunks });
  });

  return lines;
}

interface SourceDocumentPanelProps {
  expanded?: boolean;
  onToggleExpand?: () => void;
  onEvidenceScroll?: () => void;
  panelRef?: React.RefObject<HTMLDivElement | null>;
}

export function SourceDocumentPanel({
  expanded = false,
  onToggleExpand,
  onEvidenceScroll,
  panelRef,
}: SourceDocumentPanelProps) {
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

  const [docSearch, setDocSearch] = useState('');
  const markRefs = useRef<Map<string, HTMLElement>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeReqId = hoveredRequirementId ?? selectedRequirementId;
  const canShowEvidence = Boolean(analysis) && requestPanelMode === 'evidence';

  // Auto-scroll highlighted source phrase into view when selection changes
  useEffect(() => {
    if (!canShowEvidence || !selectedRequirementId) return;
    const el = markRefs.current.get(selectedRequirementId);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    onEvidenceScroll?.();
  }, [selectedRequirementId, canShowEvidence, onEvidenceScroll]);

  const trimmed = rawRequest.trim();
  const wordCount = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;
  const charCount = rawRequest.length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const isShort = wordCount > 0 && wordCount < SHORT_REQUEST_WORD_THRESHOLD;

  const docLines = useMemo(() => {
    if (!analysis) return [];
    return buildDocumentLines(analysis.request.rawText, analysis.requirements, activeReqId, docSearch);
  }, [analysis, activeReqId, docSearch]);

  const searchHitCount = useMemo(() => {
    if (!docSearch.trim() || !analysis) return 0;
    const lower = analysis.request.rawText.toLowerCase();
    const q = docSearch.trim().toLowerCase();
    let count = 0;
    let idx = lower.indexOf(q);
    while (idx !== -1) {
      count++;
      idx = lower.indexOf(q, idx + q.length);
    }
    return count;
  }, [analysis, docSearch]);

  const handlePaste = async () => {
    const text = await readFromClipboard();
    if (text === null) {
      pushToast({
        title: 'Clipboard access unavailable',
        description: 'Paste directly using Ctrl/Cmd + V.',
        variant: 'warning',
      });
      return;
    }
    setRawRequest(text);
    setRequestPanelMode('edit');
    pushToast({ title: 'Pasted from clipboard', variant: 'info' });
  };

  return (
    <section
      ref={panelRef}
      className="flex flex-col h-full bg-doc min-w-0"
      aria-label="Source Document and Evidence Lens"
    >
      {/* Panel top bar */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 h-10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-3.5 h-3.5 text-accent shrink-0" />
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-fg truncate">
            {canShowEvidence ? 'Source · Evidence Lens' : 'Source Document'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div className="inline-flex border border-border rounded-[2px] bg-bg p-0.5">
            <button
              type="button"
              onClick={() => setRequestPanelMode('edit')}
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase rounded-[1px] transition-colors cursor-pointer',
                !canShowEvidence ? 'bg-surface-2 text-fg' : 'text-fg-subtle hover:text-fg'
              )}
            >
              <Edit3 className="w-2.5 h-2.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setRequestPanelMode('evidence')}
              disabled={!analysis}
              className={cn(
                'inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase rounded-[1px] transition-colors cursor-pointer disabled:opacity-35 disabled:pointer-events-none',
                canShowEvidence ? 'bg-accent-soft text-accent-bright' : 'text-fg-subtle hover:text-fg'
              )}
            >
              <Crosshair className="w-2.5 h-2.5" />
              Lens
            </button>
          </div>

          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              className="hidden lg:inline-flex h-6 w-6 items-center justify-center rounded-[2px] text-fg-subtle hover:bg-hover hover:text-fg transition-colors cursor-pointer"
              title={expanded ? 'Restore panel size' : 'Expand source document'}
              aria-label={expanded ? 'Restore panel size' : 'Expand source document'}
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Project name recessed strip */}
      <div className="border-b border-border bg-bg-2 px-3 py-2 shrink-0">
        <label htmlFor="sz-project-name" className="sr-only">
          Project name
        </label>
        <input
          id="sz-project-name"
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="Project identifier (auto-detected if blank)"
          className="w-full h-7 rounded-[2px] border border-border bg-bg px-2.5 text-[12px] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
        />
      </div>

      {!canShowEvidence ? (
        <div className="flex-1 flex flex-col min-h-0 p-3 gap-2.5 overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
              Raw Client Input
            </span>
            <div className="flex items-center gap-1">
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
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                runAnalysis();
              }
            }}
            placeholder={
              'Paste raw client email, WhatsApp chat, or meeting notes...\n\nExample: "I need a modern e-commerce website for my clothing business. It should be fast, affordable and ready as soon as possible. I also want online payments."'
            }
            className="flex-1 min-h-[220px] w-full resize-none rounded-[2px] border border-border bg-bg p-3 text-[13px] leading-[1.75] text-fg placeholder:text-fg-subtle/80 focus:border-accent focus:outline-none"
          />

          {analysisError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[2px] border border-missing-border bg-missing-bg px-3 py-2 text-[12px] text-missing"
            >
              <FileWarning className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{analysisError}</span>
            </div>
          )}

          {!analysisError && isShort && (
            <div className="flex items-start gap-2 rounded-[2px] border border-unclear-border bg-unclear-bg px-3 py-2 text-[11.5px] text-unclear">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Brief request ({wordCount} words). Add context for deeper extraction.</span>
            </div>
          )}

          {isOverLimit && (
            <div className="flex items-start gap-2 rounded-[2px] border border-missing-border bg-missing-bg px-3 py-2 text-[11.5px] text-missing">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Exceeds {MAX_REQUEST_LENGTH.toLocaleString()} char limit; will truncate.</span>
            </div>
          )}

          {rawRequest.length === 0 && (
            <div className="rounded-[2px] border border-border bg-bg-2 sz-hex-subtle p-3 space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
                Quick-Load Test Request
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_REQUESTS.slice(0, 4).map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => loadSampleAndAnalyze(sample.text, sample.projectName)}
                    className="rounded-[2px] border border-border bg-surface px-2 py-1 text-[11px] font-medium text-fg-muted hover:border-accent/60 hover:text-fg transition-colors cursor-pointer"
                  >
                    {sample.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-border">
            <span className="font-mono text-[10.5px] text-fg-subtle">
              {wordCount} W · {charCount} C
            </span>
            <Button
              variant="primary"
              size="sm"
              className="sz-cut-sm"
              onClick={() => runAnalysis()}
              disabled={isAnalyzing}
            >
              <Play className="w-3 h-3 fill-current" />
              {isAnalyzing ? 'Analysing...' : 'Analyse Requirements'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Document search + legend bar */}
          <div className="flex items-center gap-2 border-b border-border bg-bg-2 px-3 py-1.5 shrink-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3 h-3 text-fg-subtle absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                placeholder="Find in source..."
                aria-label="Search source document"
                className="w-full h-6 rounded-[2px] border border-border bg-bg pl-6 pr-2 font-mono text-[11px] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
              />
            </div>
            {docSearch.trim() && (
              <span className="font-mono text-[10px] text-fg-subtle shrink-0">
                {searchHitCount} hit{searchHitCount === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between border-b border-border bg-bar px-3 py-1.5 font-mono text-[10px] text-fg-subtle shrink-0">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[1px] bg-[var(--sz-evidence-confirmed)] border-b border-confirmed" />
                CONFIRMED
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-[1px] bg-[var(--sz-evidence-unclear)] border-b border-dashed border-unclear" />
                UNCLEAR
              </span>
            </div>
            <span>{analysis?.validation.validEvidenceCount}/{analysis?.validation.totalEvidenceChecked} SLICE OK</span>
          </div>

          {/* Line-numbered Evidence Lens viewer */}
          <div
            ref={scrollRef}
            onScroll={() => onEvidenceScroll?.()}
            className="flex-1 overflow-y-auto bg-doc py-3"
          >
            <div className="min-w-0">
              {docLines.map((line) => (
                <div
                  key={line.number}
                  className="flex items-stretch px-2 hover:bg-[var(--sz-line-hover)] transition-colors"
                >
                  <span
                    aria-hidden="true"
                    className="w-9 shrink-0 select-none pr-2.5 mr-2.5 border-r border-border/60 font-mono text-[10.5px] leading-[1.9] text-right text-fg-subtle/75"
                  >
                    {String(line.number).padStart(2, '0')}
                  </span>

                  <p className="flex-1 min-w-0 text-[13px] leading-[1.9] text-fg whitespace-pre-wrap break-words pr-2">
                    {line.chunks.map((chunk, cIdx) => {
                      if (chunk.isSearchHit) {
                        return (
                          <span
                            key={cIdx}
                            className="bg-accent/35 text-white rounded-[1px] px-0.5"
                          >
                            {chunk.text}
                          </span>
                        );
                      }
                      if (!chunk.req) {
                        return <span key={cIdx}>{chunk.text}</span>;
                      }
                      const isActive = chunk.req.id === activeReqId;
                      return (
                        <mark
                          key={`${chunk.req.id}-${cIdx}`}
                          data-evidence-req={chunk.req.id}
                          ref={(el) => {
                            if (el && !markRefs.current.has(chunk.req!.id)) {
                              markRefs.current.set(chunk.req!.id, el);
                            } else if (!el && markRefs.current.has(chunk.req!.id)) {
                              markRefs.current.delete(chunk.req!.id);
                            }
                          }}
                          onClick={() => setSelectedRequirementId(chunk.req!.id, false)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedRequirementId(chunk.req!.id, false);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`Evidence for ${chunk.req.id}: ${chunk.req.title}`}
                          title={`${chunk.req.id} — ${chunk.req.title}`}
                          className={cn(
                            'ev-mark',
                            chunk.req.status === 'confirmed'
                              ? 'ev-mark-confirmed'
                              : 'ev-mark-unclear',
                            isActive && 'ev-mark-active'
                          )}
                        >
                          {chunk.text}
                        </mark>
                      );
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-border bg-bg-2 px-3 py-2 flex items-center justify-between gap-2 shrink-0">
            <span className="font-mono text-[10px] text-fg-subtle uppercase">
              {analysis?.validation.allInvariantsPass ? 'Read-only · Offsets verified' : 'Offset warning'}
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
