import { useMemo, useState } from 'react';
import { ArrowRight, Crosshair } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { analyzeRequest } from '../../engine/analyzer';
import { SAMPLE_REQUESTS } from '../../data/sampleRequests';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { cn } from '../../utils/cn';
import { Badge, StatusBadge } from '../ui/Badge';
import type { EvidenceReference, Requirement } from '../../types/analysis';

interface HighlightSegment {
  text: string;
  req?: Requirement;
  evidence?: EvidenceReference;
}

function buildHighlightedText(
  text: string,
  requirements: Requirement[],
  activeReqId: string | null
): HighlightSegment[] {
  const allSpans: Array<{ start: number; end: number; req: Requirement; ev: EvidenceReference }> = [];
  for (const req of requirements) {
    if (req.status === 'missing') continue;
    for (const ev of req.evidence) {
      if (text.slice(ev.startIndex, ev.endIndex) !== ev.text) continue;
      allSpans.push({ start: ev.startIndex, end: ev.endIndex, req, ev });
    }
  }

  allSpans.sort((a, b) => {
    const aActive = a.req.id === activeReqId ? 1 : 0;
    const bActive = b.req.id === activeReqId ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    if (a.start !== b.start) return a.start - b.start;
    return (b.end - b.start) - (a.end - a.start);
  });

  const accepted: typeof allSpans = [];
  for (const span of allSpans) {
    const overlaps = accepted.some((s) => span.start < s.end && span.end > s.start);
    if (!overlaps) accepted.push(span);
  }
  accepted.sort((a, b) => a.start - b.start);

  const parts: HighlightSegment[] = [];
  let cursor = 0;
  for (const span of accepted) {
    if (span.start > cursor) parts.push({ text: text.slice(cursor, span.start) });
    parts.push({ text: text.slice(span.start, span.end), req: span.req, evidence: span.ev });
    cursor = span.end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  return parts;
}

/**
 * Hero & Landing Interactive Product Preview rendered inside a precision
 * metallic industrial frame powered by the REAL analyzeRequest() engine.
 */
export function InteractivePreview() {
  const navigate = useNavigate();
  const loadSampleAndAnalyze = useScopeZeroStore((s) => s.loadSampleAndAnalyze);
  const [sampleIdx, setSampleIdx] = useState(0);

  const activeSample = SAMPLE_REQUESTS[sampleIdx];
  const analysis = useMemo(
    () => analyzeRequest(activeSample.text, { projectName: activeSample.projectName }),
    [activeSample]
  );

  const [selectedReqId, setSelectedReqId] = useState<string | null>(
    () => analysis.requirements.find((r) => r.status === 'unclear')?.id ?? null
  );

  const effectiveId = useMemo(() => {
    if (selectedReqId && analysis.requirements.some((r) => r.id === selectedReqId)) {
      return selectedReqId;
    }
    return analysis.requirements.find((r) => r.evidence.length > 0)?.id ?? null;
  }, [analysis, selectedReqId]);

  const selectedReq = analysis.requirements.find((r) => r.id === effectiveId) ?? null;

  const segments = useMemo(
    () => buildHighlightedText(activeSample.text, analysis.requirements, effectiveId),
    [activeSample.text, analysis.requirements, effectiveId]
  );

  const confirmedCount = analysis.requirements.filter((r) => r.status === 'confirmed').length;
  const unclearCount = analysis.requirements.filter((r) => r.status === 'unclear').length;
  const missingCount = analysis.requirements.filter((r) => r.status === 'missing').length;

  const openFull = () => {
    loadSampleAndAnalyze(activeSample.text, activeSample.projectName);
    navigate('/workspace');
  };

  return (
    <div className="relative rounded-[4px] border border-border-strong bg-bg-2 sz-seam-top shadow-[var(--sz-shadow-md)] overflow-hidden">
      {/* Industrial metallic corner bracket accents */}
      <span className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-accent" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b-2 border-r-2 border-accent/70" aria-hidden="true" />

      {/* Top instrument bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-2 px-3.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Crosshair className="w-3.5 h-3.5 text-accent shrink-0" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-fg truncate">
            Live Workbench · {analysis.projectDetection.label}
          </span>
        </div>

        <div className="flex items-center gap-1" role="tablist" aria-label="Preview sample selector">
          {SAMPLE_REQUESTS.slice(0, 3).map((sample, idx) => (
            <button
              key={sample.id}
              type="button"
              role="tab"
              aria-selected={sampleIdx === idx}
              onClick={() => {
                setSampleIdx(idx);
                setSelectedReqId(null);
              }}
              className={cn(
                'px-2 py-1 font-mono text-[10px] uppercase tracking-[0.05em] rounded-[2px] border transition-colors cursor-pointer',
                sampleIdx === idx
                  ? 'border-accent/60 bg-accent-soft text-fg'
                  : 'border-transparent text-fg-subtle hover:text-fg hover:bg-hover'
              )}
            >
              {sample.categoryLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Source Document + Requirement Rows */}
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-border bg-doc flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
              <span>Source Document</span>
              <span>{analysis.validation.validEvidenceCount}/{analysis.validation.totalEvidenceChecked} verified</span>
            </div>

            <div className="flex px-2 py-3 text-[12.5px] leading-[1.85] text-fg">
              <div
                aria-hidden="true"
                className="select-none pr-2.5 mr-2.5 border-r border-border/70 font-mono text-[10.5px] text-fg-subtle text-right leading-[1.85]"
              >
                01
                <br />
                02
                <br />
                03
              </div>
              <p className="flex-1 whitespace-pre-wrap break-words">
                {segments.map((seg, i) => {
                  if (!seg.req) return <span key={i}>{seg.text}</span>;
                  const active = seg.req.id === effectiveId;
                  return (
                    <mark
                      key={i}
                      onClick={() => setSelectedReqId(seg.req!.id)}
                      className={cn(
                        'ev-mark',
                        seg.req.status === 'confirmed' ? 'ev-mark-confirmed' : 'ev-mark-unclear',
                        active && 'ev-mark-active'
                      )}
                      title={`${seg.req.id}: ${seg.req.title}`}
                    >
                      {seg.text}
                    </mark>
                  );
                })}
              </p>
            </div>
          </div>

          {/* Contextual mini-inspector footer */}
          {selectedReq && (
            <div className="border-t border-border bg-surface px-3 py-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-semibold text-accent-bright">
                  {selectedReq.id}
                </span>
                <StatusBadge status={selectedReq.status} />
              </div>
              <p className="text-[12px] font-medium text-fg leading-snug">{selectedReq.title}</p>
              <p className="text-[11px] text-fg-muted leading-snug line-clamp-2">
                {selectedReq.reasoning}
              </p>
            </div>
          )}
        </div>

        {/* High-density requirement rows */}
        <div className="md:col-span-7 flex flex-col justify-between bg-surface">
          <div>
            <div className="flex items-center justify-between border-b border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
              <span>Extracted Requirements</span>
              <div className="flex items-center gap-2.5">
                <span className="text-confirmed">{confirmedCount} OK</span>
                <span className="text-unclear">{unclearCount} UNC</span>
                <span className="text-missing">{missingCount} MIS</span>
              </div>
            </div>

            <div className="divide-y divide-border/80 max-h-[250px] overflow-y-auto">
              {[...analysis.requirements.filter((r) => r.status !== 'missing').slice(0, 6), ...analysis.requirements.filter((r) => r.status === 'missing').slice(0, 2)].map((req) => {
                const active = req.id === effectiveId;
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => setSelectedReqId(req.id)}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition-colors cursor-pointer relative',
                      active ? 'bg-accent-soft/75' : 'hover:bg-hover/70'
                    )}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-0 bottom-0 w-[2px] bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="font-mono text-[10.5px] text-fg-subtle shrink-0">
                        {req.id}
                      </span>
                      <span className="text-[12px] font-medium text-fg truncate">{req.title}</span>
                    </div>
                    <StatusBadge status={req.status} className="shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Readiness strip + Open action */}
          <div className="flex items-center justify-between gap-3 border-t border-border bg-bg-2 px-3 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-fg-subtle">
                Readiness
              </span>
              <div className="flex h-1.5 w-24 overflow-hidden bg-surface-2 rounded-[1px]">
                <div
                  className="bg-confirmed h-full"
                  style={{
                    width: `${(analysis.readiness.confirmedCount / Math.max(1, analysis.readiness.applicableCount)) * 100}%`,
                  }}
                />
                <div
                  className="bg-unclear h-full"
                  style={{
                    width: `${(analysis.readiness.unclearCount / Math.max(1, analysis.readiness.applicableCount)) * 100}%`,
                  }}
                />
                <div
                  className="bg-missing h-full"
                  style={{
                    width: `${(analysis.readiness.missingCount / Math.max(1, analysis.readiness.applicableCount)) * 100}%`,
                  }}
                />
              </div>
              <Badge variant="outline" className="text-[10px]">
                {analysis.readiness.score}%
              </Badge>
            </div>

            <button
              type="button"
              onClick={openFull}
              className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.04em] text-accent-bright hover:text-fg transition-colors cursor-pointer shrink-0"
            >
              Inspect
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
