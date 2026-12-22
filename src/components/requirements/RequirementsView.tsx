import { useMemo } from 'react';
import {
  Columns3,
  Crosshair,
  List,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import {
  CATEGORY_LABELS,
  type Obligation,
  type Priority,
  type Requirement,
  type RequirementCategory,
  type RequirementStatus,
} from '../../types/analysis';
import { Badge, ObligationBadge, PriorityBadge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export function RequirementsView() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const filters = useScopeZeroStore((s) => s.filters);
  const viewMode = useScopeZeroStore((s) => s.requirementsViewMode);
  const selectedId = useScopeZeroStore((s) => s.selectedRequirementId);

  const setFilters = useScopeZeroStore((s) => s.setFilters);
  const resetFilters = useScopeZeroStore((s) => s.resetFilters);
  const setViewMode = useScopeZeroStore((s) => s.setRequirementsViewMode);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const setHoveredRequirementId = useScopeZeroStore((s) => s.setHoveredRequirementId);

  const categoriesPresent = useMemo(() => {
    if (!analysis) return [];
    const set = new Set<RequirementCategory>(analysis.requirements.map((r) => r.category));
    return Array.from(set).sort();
  }, [analysis]);

  const filtered = useMemo(() => {
    if (!analysis) return [];
    const q = filters.search.trim().toLowerCase();
    return analysis.requirements.filter((r) => {
      if (filters.status !== 'all' && r.status !== filters.status) return false;
      if (filters.category !== 'all' && r.category !== filters.category) return false;
      if (filters.priority !== 'all' && r.priority !== filters.priority) return false;
      if (filters.obligation !== 'all' && r.obligation !== filters.obligation) return false;
      if (q) {
        const hay = `${r.id} ${r.title} ${r.description} ${r.category} ${r.evidence.map((e) => e.text).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [analysis, filters]);

  if (!analysis) {
    return (
      <div className="p-8 text-center">
        <p className="text-[14px] font-medium text-fg">No requirements analysed yet</p>
        <p className="mt-1 text-[13px] text-fg-muted">
          Submit a client request on the left to extract and classify requirements.
        </p>
      </div>
    );
  }

  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.category !== 'all' ||
    filters.priority !== 'all' ||
    filters.obligation !== 'all' ||
    filters.search.trim().length > 0;

  const grouped: Record<RequirementStatus, Requirement[]> = {
    confirmed: filtered.filter((r) => r.status === 'confirmed'),
    unclear: filtered.filter((r) => r.status === 'unclear'),
    missing: filtered.filter((r) => r.status === 'missing'),
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      {/* Header & View switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-fg">Requirements</h1>
          <p className="text-[12.5px] text-fg-muted">
            Showing {filtered.length} of {analysis.requirements.length} items. Select any row to
            open details and highlight its source evidence.
          </p>
        </div>

        <div className="inline-flex items-center rounded-[7px] border border-border bg-surface-2 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
              viewMode === 'list' ? 'bg-surface text-fg shadow-[var(--sz-shadow-xs)]' : 'text-fg-muted hover:text-fg'
            )}
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grouped')}
            aria-pressed={viewMode === 'grouped'}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
              viewMode === 'grouped' ? 'bg-surface text-fg shadow-[var(--sz-shadow-xs)]' : 'text-fg-muted hover:text-fg'
            )}
          >
            <Columns3 className="w-3.5 h-3.5" />
            Grouped
          </button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="rounded-[10px] border border-border bg-surface p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-fg-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Search ID, title, or evidence..."
            aria-label="Search requirements"
            className="w-full h-8 rounded-[6px] border border-border bg-bg pl-8 pr-2.5 text-[12.5px] text-fg placeholder:text-fg-muted/70 focus:border-accent focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => setFilters({ status: e.target.value as RequirementStatus | 'all' })}
          className="h-8 rounded-[6px] border border-border bg-bg px-2.5 text-[12px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="unclear">Unclear</option>
          <option value="missing">Missing</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => setFilters({ priority: e.target.value as Priority | 'all' })}
          className="h-8 rounded-[6px] border border-border bg-bg px-2.5 text-[12px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">All priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => setFilters({ category: e.target.value as RequirementCategory | 'all' })}
          className="h-8 rounded-[6px] border border-border bg-bg px-2.5 text-[12px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">All categories</option>
          {categoriesPresent.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by obligation"
          value={filters.obligation}
          onChange={(e) => setFilters({ obligation: e.target.value as Obligation | 'all' })}
          className="h-8 rounded-[6px] border border-border bg-bg px-2.5 text-[12px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">All obligations</option>
          <option value="mandatory">Mandatory</option>
          <option value="optional">Optional</option>
          <option value="excluded">Excluded</option>
          <option value="unspecified">Unspecified</option>
        </select>

        {hasActiveFilters && (
          <Button variant="ghost" size="xs" onClick={resetFilters}>
            <RotateCcw className="w-3 h-3" />
            Reset
          </Button>
        )}
      </div>

      {/* Empty search result */}
      {filtered.length === 0 ? (
        <div className="rounded-[10px] border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-[14px] font-medium text-fg">No matching requirements</p>
          <p className="mt-1 text-[12.5px] text-fg-muted">
            Adjust your filters or search terms to view other requirements.
          </p>
          {hasActiveFilters && (
            <Button variant="secondary" size="sm" onClick={resetFilters} className="mt-4">
              Clear Filters
            </Button>
          )}
        </div>
      ) : viewMode === 'list' ? (
        /* List View (Structured Table) */
        <div className="rounded-[10px] border border-border bg-surface overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="border-b border-border bg-surface-2/60 text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                <th className="py-2.5 px-3.5">ID</th>
                <th className="py-2.5 px-3.5">Requirement</th>
                <th className="py-2.5 px-3.5">Category</th>
                <th className="py-2.5 px-3.5">Status</th>
                <th className="py-2.5 px-3.5">Priority</th>
                <th className="py-2.5 px-3.5 text-right">Evidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-[13px]">
              {filtered.map((req) => {
                const isSelected = selectedId === req.id;
                return (
                  <tr
                    key={req.id}
                    onClick={() => setSelectedRequirementId(req.id, true)}
                    onMouseEnter={() => setHoveredRequirementId(req.id)}
                    onMouseLeave={() => setHoveredRequirementId(null)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRequirementId(req.id, true);
                      }
                    }}
                    className={cn(
                      'cursor-pointer transition-colors',
                      isSelected ? 'bg-accent-soft/70' : 'hover:bg-surface-2/55'
                    )}
                  >
                    <td className="py-3 px-3.5 font-mono text-[11.5px] text-fg-muted whitespace-nowrap">
                      {req.id}
                    </td>
                    <td className="py-3 px-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-fg">{req.title}</span>
                        <ObligationBadge obligation={req.obligation} />
                      </div>
                      {req.evidence[0] && (
                        <p className="mt-0.5 font-mono text-[11px] text-fg-muted line-clamp-1">
                          “{req.evidence[0].text}”
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3.5 text-[12px] text-fg-muted whitespace-nowrap">
                      {CATEGORY_LABELS[req.category]}
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <PriorityBadge priority={req.priority} />
                    </td>
                    <td className="py-3 px-3.5 text-right whitespace-nowrap">
                      {req.evidence.length > 0 ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent">
                          <Crosshair className="w-3 h-3" />
                          {req.evidence.length}
                        </span>
                      ) : (
                        <span className="text-[11px] text-fg-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grouped View (3 Columns) */
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
          {(['confirmed', 'unclear', 'missing'] as const).map((status) => {
            const list = grouped[status];
            const headerLabel =
              status === 'confirmed' ? 'Confirmed' : status === 'unclear' ? 'Unclear' : 'Missing';
            const dotColor =
              status === 'confirmed'
                ? 'bg-confirmed'
                : status === 'unclear'
                  ? 'bg-unclear'
                  : 'bg-missing';

            return (
              <div
                key={status}
                className="rounded-[10px] border border-border bg-surface-2/35 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', dotColor)} />
                    <h2 className="text-[13px] font-semibold text-fg">{headerLabel}</h2>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10.5px]">
                    {list.length}
                  </Badge>
                </div>

                {list.length === 0 ? (
                  <p className="rounded-[8px] border border-dashed border-border bg-surface/60 px-3 py-5 text-center text-[12px] text-fg-muted">
                    No {headerLabel.toLowerCase()} items.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {list.map((req) => (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => setSelectedRequirementId(req.id, true)}
                        onMouseEnter={() => setHoveredRequirementId(req.id)}
                        onMouseLeave={() => setHoveredRequirementId(null)}
                        className={cn(
                          'w-full text-left rounded-[8px] border bg-surface p-3 space-y-1.5 transition-colors cursor-pointer',
                          selectedId === req.id
                            ? 'border-accent bg-accent-soft/60'
                            : 'border-border hover:border-border-strong'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] text-fg-muted">{req.id}</span>
                          <PriorityBadge priority={req.priority} />
                        </div>
                        <p className="text-[13px] font-medium text-fg leading-snug">{req.title}</p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px]">
                            {CATEGORY_LABELS[req.category]}
                          </Badge>
                          <ObligationBadge obligation={req.obligation} />
                        </div>
                        {req.evidence[0] ? (
                          <p className="font-mono text-[10.5px] text-fg-muted line-clamp-2 pt-0.5">
                            “{req.evidence[0].text}”
                          </p>
                        ) : (
                          <p className="text-[11px] text-missing/85 pt-0.5">
                            No source evidence in request
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
