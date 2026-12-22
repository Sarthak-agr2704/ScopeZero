import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle, Info } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { CATEGORY_LABELS } from '../../types/analysis';
import { Badge, StatusBadge } from '../ui/Badge';
import { cn } from '../../utils/cn';

export function ReadinessView() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);

  if (!analysis) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center sz-hex-subtle">
        <div className="max-w-sm rounded-[3px] border border-border bg-surface p-6 space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            Readiness Assessment
          </p>
          <p className="text-[13px] text-fg-muted">
            Analyse a client request to inspect the transparent readiness formula and field
            breakdown.
          </p>
        </div>
      </div>
    );
  }

  const r = analysis.readiness;

  const chartData = [
    { name: 'Confirmed', count: r.confirmedCount, color: '#36C98F' },
    { name: 'Unclear', count: r.unclearCount, color: '#E9B44C' },
    { name: 'Missing', count: r.missingCount, color: '#FF5263' },
  ];

  const bands = [
    { range: '0–39%', label: 'Insufficient', active: r.level === 'insufficient' },
    { range: '40–69%', label: 'Clarification req.', active: r.level === 'clarification-required' },
    { range: '70–89%', label: 'Mostly defined', active: r.level === 'mostly-defined' },
    { range: '90–100%', label: 'Well defined', active: r.level === 'well-defined' },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-5xl">
      <div>
        <h1 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-fg">
          Readiness Assessment · Basic Engine v2.0
        </h1>
        <p className="mt-1 text-[12.5px] text-fg-muted">
          Information completeness evaluated against applicable template fields for{' '}
          <strong className="text-fg font-medium">{analysis.projectDetection.label}</strong>.
        </p>
      </div>

      {r.warningMessage && (
        <div className="flex items-start gap-2.5 rounded-[2px] border border-missing-border bg-missing-bg p-3.5 text-[12.5px] text-missing">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold font-mono text-[11px] uppercase tracking-[0.06em]">
              Critical Unresolved Decisions
            </p>
            <p className="mt-0.5">{r.warningMessage}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        <div className="xl:col-span-7 rounded-[3px] border border-border bg-surface p-5 space-y-4 sz-seam-top">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-fg-subtle">
                Completeness Score
              </p>
              <div className="mt-1.5 flex items-baseline gap-3">
                <span className="font-mono text-[38px] font-semibold leading-none text-fg">
                  {r.score}%
                </span>
                <Badge
                  variant={
                    r.score >= 70 ? 'confirmed' : r.score >= 40 ? 'unclear' : 'missing'
                  }
                >
                  {r.levelLabel}
                </Badge>
              </div>
            </div>

            <div className="text-right font-mono text-[11px] text-fg-subtle">
              <p className="text-confirmed">{r.confirmedCount} CONFIRMED</p>
              <p>{r.applicableCount} APPLICABLE</p>
            </div>
          </div>

          <div className="rounded-[2px] border border-border bg-bar px-3 py-2.5 font-mono text-[11.5px] text-fg">
            {r.formulaDescription}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {bands.map((b) => (
              <div
                key={b.range}
                className={cn(
                  'rounded-[2px] border px-2.5 py-2 font-mono text-[10.5px]',
                  b.active
                    ? 'border-accent/60 bg-accent-soft text-fg'
                    : 'border-border bg-bg-2 text-fg-subtle'
                )}
              >
                <p className="font-semibold">{b.range}</p>
                <p className="mt-0.5 text-[10px]">{b.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 text-[11.5px] text-fg-subtle">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-accent" />
            <p>{r.disclaimer}</p>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-[3px] border border-border bg-surface p-5 flex flex-col justify-between">
          <div>
            <h2 className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-fg">
              Field Distribution
            </h2>
            <p className="text-[11.5px] text-fg-subtle mt-0.5">
              Excluded dependencies are omitted from denominator.
            </p>
          </div>

          <div className="h-[190px] w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 4 }}>
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--sz-fg-subtle)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--sz-fg)' }} axisLine={false} tickLine={false} width={76} />
                <RechartsTooltip
                  cursor={{ fill: 'var(--sz-hover)' }}
                  contentStyle={{
                    backgroundColor: 'var(--sz-surface)',
                    borderColor: 'var(--sz-border-strong)',
                    borderRadius: '2px',
                    fontSize: '11.5px',
                    fontFamily: 'IBM Plex Mono, monospace',
                    color: 'var(--sz-fg)',
                  }}
                />
                <Bar dataKey="count" radius={[0, 2, 2, 0]} barSize={20}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Template field breakdown */}
      <div className="rounded-[3px] border border-border bg-surface overflow-x-auto">
        <div className="border-b border-border bg-surface-2 px-4 py-2 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.09em]">
          <span className="text-fg">Applicable Template Breakdown</span>
          <span className="text-fg-subtle">{r.applicableCount} fields</span>
        </div>
        <table className="w-full text-left border-collapse min-w-[500px]">
          <thead className="bg-bg-2 border-b border-border font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
            <tr>
              <th className="py-2 px-4">Field</th>
              <th className="py-2 px-4">Category</th>
              <th className="py-2 px-4">Criticality</th>
              <th className="py-2 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/75 text-[12.5px]">
            {r.fieldBreakdown.map((field) => (
              <tr
                key={field.key}
                className={cn(field.requirementId && 'cursor-pointer hover:bg-hover/60 transition-colors')}
                onClick={() => {
                  if (field.requirementId) {
                    setSelectedRequirementId(field.requirementId, false);
                    setActiveTab('requirements');
                  }
                }}
              >
                <td className="py-2.5 px-4 font-medium text-fg flex items-center gap-2">
                  {field.status === 'confirmed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-confirmed shrink-0" />
                  ) : field.status === 'unclear' ? (
                    <HelpCircle className="w-3.5 h-3.5 text-unclear shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-missing shrink-0" />
                  )}
                  {field.label}
                </td>
                <td className="py-2.5 px-4 text-[11.5px] text-fg-subtle">
                  {CATEGORY_LABELS[field.category]}
                </td>
                <td className="py-2.5 px-4">
                  {field.critical ? (
                    <Badge variant="missing">Critical</Badge>
                  ) : (
                    <Badge variant="outline">Standard</Badge>
                  )}
                </td>
                <td className="py-2.5 px-4">
                  <StatusBadge status={field.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-[2px] border border-dashed border-border-strong bg-bg-2 p-4 font-mono text-[11px] text-fg-subtle leading-relaxed">
        <span className="text-fg uppercase font-semibold mr-2">Round 3 Reserved:</span>
        Multidimensional weighted readiness validation, interactive answer-driven refinement, and
        conflict/dependency detection graph are reserved for Round 3.
      </div>
    </div>
  );
}
