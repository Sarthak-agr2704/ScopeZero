import {
  AlertTriangle,
  ArrowRight,
  Check,
  FileText,
  HelpCircle,
  Info,
  Sparkles,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { SAMPLE_REQUESTS } from '../../data/sampleRequests';
import { Badge, PriorityBadge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Tooltip } from '../ui/Tooltip';
import { cn } from '../../utils/cn';

export function OverviewView() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const setFilters = useScopeZeroStore((s) => s.setFilters);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const loadSampleAndAnalyze = useScopeZeroStore((s) => s.loadSampleAndAnalyze);

  if (!analysis) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center bg-bg sz-hex-subtle">
        <div className="max-w-xl w-full rounded-[4px] border border-border-strong bg-surface p-6 sm:p-8 sz-seam-top space-y-5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-accent/40 bg-accent-soft text-accent-bright mx-auto">
            <Sparkles className="w-5 h-5" />
          </div>

          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-accent">
              Command Briefing
            </p>
            <h1 className="mt-1.5 font-display text-[22px] font-semibold tracking-[-0.02em] text-fg">
              Ready to validate a project request
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-fg-muted max-w-md mx-auto">
              Paste raw client input in the Source Document panel and run analysis, or load a
              verified sample request below.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
            {SAMPLE_REQUESTS.slice(0, 4).map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => loadSampleAndAnalyze(sample.text, sample.projectName)}
                className="rounded-[2px] border border-border bg-bg-2 p-3 hover:border-accent/60 hover:bg-hover transition-colors cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-fg">{sample.name}</span>
                  <span className="font-mono text-[9.5px] uppercase text-fg-subtle">
                    {sample.categoryLabel}
                  </span>
                </div>
                <p className="text-[11px] text-fg-subtle line-clamp-2">{sample.summary}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const confirmedCount = analysis.requirements.filter((r) => r.status === 'confirmed').length;
  const unclearCount = analysis.requirements.filter((r) => r.status === 'unclear').length;
  const missingCount = analysis.requirements.filter((r) => r.status === 'missing').length;
  const totalReqs = Math.max(1, analysis.requirements.length);

  const priorityDecisions = analysis.requirements
    .filter((r) => (r.status === 'missing' || r.status === 'unclear') && r.priority === 'high')
    .slice(0, 6);

  const openFiltered = (status: 'confirmed' | 'unclear' | 'missing') => {
    setFilters({ status, category: 'all', priority: 'all', obligation: 'all', search: '' });
    setActiveTab('requirements');
  };

  const nextAction =
    analysis.readiness.criticalMissing.length > 0 ||
    analysis.questions.some((q) => q.priority === 'high')
      ? {
          label: 'Resolve High-Priority Questions',
          desc: 'Critical decisions remain absent or vague. Review and send the generated client clarification message before quoting or building.',
          cta: 'Open Clarification Studio',
          onClick: () => setActiveTab('questions'),
          icon: HelpCircle,
        }
      : unclearCount > 0
        ? {
            label: 'Audit Unclear Statements',
            desc: 'Subjective or optional statements need verification in the Evidence Lens workbench.',
            cta: 'Open Unclear Requirements',
            onClick: () => openFiltered('unclear'),
            icon: AlertTriangle,
          }
        : {
            label: 'Review Project Brief',
            desc: 'Core fields are populated. Conduct a final human review before sharing the brief and checklist.',
            cta: 'Open Brief Studio',
            onClick: () => setActiveTab('brief'),
            icon: FileText,
          };

  const NextIcon = nextAction.icon;

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-5xl">
      {/* Project Identity Strip */}
      <div className="border-b border-border pb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{analysis.projectDetection.label}</Badge>
            <Badge variant="outline">CONF: {analysis.projectDetection.confidence}</Badge>
            <span className="font-mono text-[10.5px] text-fg-subtle">
              ID: {analysis.id}
            </span>
          </div>
          <h1 className="font-display text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] text-fg truncate">
            {analysis.request.projectName}
          </h1>
          <p className="text-[12.5px] text-fg-muted">{analysis.projectDetection.reasoning}</p>
        </div>

        <div className="font-mono text-[11px] text-fg-subtle sm:text-right shrink-0 space-y-0.5">
          <p className="text-fg font-medium">{analysis.requirements.length} REQUIREMENTS</p>
          <p>
            {analysis.questions.length} QUESTIONS · {analysis.processingTimeMs} MS
          </p>
        </div>
      </div>

      {/* Warnings */}
      {analysis.warnings.length > 0 && (
        <div className="space-y-1.5">
          {analysis.warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-[2px] border border-unclear-border bg-unclear-bg px-3 py-2 text-[12px] text-unclear"
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Horizontal Segmented Requirement Distribution */}
      <div className="rounded-[3px] border border-border bg-surface p-4 space-y-3 sz-seam-top">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-subtle">
            Requirement Distribution
          </span>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11.5px]">
            <button
              type="button"
              onClick={() => openFiltered('confirmed')}
              className="text-confirmed hover:underline cursor-pointer"
            >
              {confirmedCount} Confirmed
            </button>
            <button
              type="button"
              onClick={() => openFiltered('unclear')}
              className="text-unclear hover:underline cursor-pointer"
            >
              {unclearCount} Unclear
            </button>
            <button
              type="button"
              onClick={() => openFiltered('missing')}
              className="text-missing hover:underline cursor-pointer"
            >
              {missingCount} Missing
            </button>
          </div>
        </div>

        <div className="flex h-3 w-full overflow-hidden rounded-[2px] bg-bg border border-border gap-px p-0.5">
          {confirmedCount > 0 && (
            <button
              type="button"
              onClick={() => openFiltered('confirmed')}
              title={`View ${confirmedCount} confirmed`}
              className="h-full bg-confirmed hover:opacity-85 transition-opacity cursor-pointer"
              style={{ width: `${(confirmedCount / totalReqs) * 100}%` }}
            />
          )}
          {unclearCount > 0 && (
            <button
              type="button"
              onClick={() => openFiltered('unclear')}
              title={`View ${unclearCount} unclear`}
              className="h-full bg-unclear hover:opacity-85 transition-opacity cursor-pointer"
              style={{ width: `${(unclearCount / totalReqs) * 100}%` }}
            />
          )}
          {missingCount > 0 && (
            <button
              type="button"
              onClick={() => openFiltered('missing')}
              title={`View ${missingCount} missing`}
              className="h-full bg-missing hover:opacity-85 transition-opacity cursor-pointer"
              style={{ width: `${(missingCount / totalReqs) * 100}%` }}
            />
          )}
        </div>
      </div>

      {/* Compact Readiness & Metrics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-7 rounded-[3px] border border-border bg-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg-subtle">
                Project Readiness
              </span>
              <Tooltip content={analysis.readiness.formulaDescription}>
                <button
                  type="button"
                  aria-label="Readiness score formula"
                  className="text-fg-subtle hover:text-fg cursor-help"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
            </div>
            <Badge
              variant={
                analysis.readiness.score >= 70
                  ? 'confirmed'
                  : analysis.readiness.score >= 40
                    ? 'unclear'
                    : 'missing'
              }
            >
              {analysis.readiness.levelLabel}
            </Badge>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="font-mono text-[32px] font-semibold tracking-tight leading-none text-fg">
              {analysis.readiness.score}%
            </span>
            <span className="font-mono text-[11px] text-fg-subtle">
              {analysis.readiness.confirmedCount} / {analysis.readiness.applicableCount} applicable fields confirmed
            </span>
          </div>

          {/* 20-segment precision meter */}
          <div className="grid grid-cols-20 gap-1" aria-hidden="true">
            {Array.from({ length: 20 }).map((_, idx) => {
              const filled = (idx + 1) * 5 <= analysis.readiness.score;
              return (
                <span
                  key={idx}
                  className={cn(
                    'h-2 rounded-[1px]',
                    filled
                      ? analysis.readiness.score >= 70
                        ? 'bg-confirmed'
                        : analysis.readiness.score >= 40
                          ? 'bg-unclear'
                          : 'bg-accent'
                      : 'bg-surface-2'
                  )}
                />
              );
            })}
          </div>

          {analysis.readiness.warningMessage && (
            <p className="text-[11.5px] text-missing border-l-2 border-missing pl-2.5">
              {analysis.readiness.warningMessage}
            </p>
          )}
        </div>

        {/* Recommended Next Action */}
        <div className="lg:col-span-5 rounded-[3px] border border-border-strong bg-bg-2 p-4 flex flex-col justify-between gap-4 sz-seam-top">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-bright">
              <NextIcon className="w-3.5 h-3.5" />
              Next Action
            </div>
            <h2 className="font-display text-[16px] font-semibold text-fg leading-snug">
              {nextAction.label}
            </h2>
            <p className="text-[12px] leading-relaxed text-fg-muted">{nextAction.desc}</p>
          </div>
          <Button variant="primary" size="sm" className="w-full sz-cut-sm" onClick={nextAction.onClick}>
            {nextAction.cta}
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Unresolved High-Priority Decisions + Deliverables Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-7 rounded-[3px] border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-surface-2 px-4 py-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-fg">
              Unresolved High-Priority Decisions
            </span>
            <button
              type="button"
              onClick={() => openFiltered('missing')}
              className="font-mono text-[10px] uppercase text-accent-bright hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          {priorityDecisions.length === 0 ? (
            <p className="p-4 text-[12.5px] text-fg-subtle">
              No high-priority unresolved decisions flagged.
            </p>
          ) : (
            <ul className="divide-y divide-border/70">
              {priorityDecisions.map((req) => (
                <li key={req.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRequirementId(req.id, false);
                      setActiveTab('requirements');
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-hover/70 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span className="font-mono text-[10.5px] text-fg-subtle shrink-0">
                        {req.id}
                      </span>
                      <span className="text-[12.5px] font-medium text-fg truncate">
                        {req.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <PriorityBadge priority={req.priority} />
                      <StatusBadge status={req.status} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5 rounded-[3px] border border-border bg-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-surface-2 px-4 py-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-fg">
              Confirmed Deliverables ({analysis.deliverables.length})
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('deliverables')}
              className="font-mono text-[10px] uppercase text-accent-bright hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>

          {analysis.deliverables.length === 0 ? (
            <p className="p-4 text-[12.5px] text-fg-subtle">
              No confirmed build deliverables extracted yet.
            </p>
          ) : (
            <ul className="divide-y divide-border/70">
              {analysis.deliverables.slice(0, 6).map((d) => (
                <li key={d.id} className="flex items-center gap-2.5 px-4 py-2.5 text-[12.5px]">
                  <span
                    className={cn(
                      'inline-flex h-4 w-4 items-center justify-center rounded-[2px] border shrink-0',
                      d.completed
                        ? 'border-confirmed bg-confirmed-bg text-confirmed'
                        : 'border-border-strong bg-bg text-transparent'
                    )}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                  <span className={cn('truncate text-fg', d.completed && 'line-through text-fg-subtle')}>
                    {d.title}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
