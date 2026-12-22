import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Crosshair,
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
import { Badge, PriorityBadge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

type SortKey = 'id' | 'status' | 'priority' | 'category';
type GroupMode = 'none' | 'status' | 'category';

const STATUS_RANK: Record<RequirementStatus, number> = { confirmed: 0, unclear: 1, missing: 2 };
const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

interface ExplorerProps {
  onListScroll?: () => void;
}

export function RequirementExplorer({ onListScroll }: ExplorerProps) {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const filters = useScopeZeroStore((s) => s.filters);
  const selectedId = useScopeZeroStore((s) => s.selectedRequirementId);

  const setFilters = useScopeZeroStore((s) => s.setFilters);
  const resetFilters = useScopeZeroStore((s) => s.resetFilters);
  const setSelectedRequirementId = useScopeZeroStore((s) => s.setSelectedRequirementId);
  const setHoveredRequirementId = useScopeZeroStore((s) => s.setHoveredRequirementId);

  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [groupMode, setGroupMode] = useState<GroupMode>('none');

  const categoriesPresent = useMemo(() => {
    if (!analysis) return [];
    return Array.from(new Set(analysis.requirements.map((r) => r.category))).sort();
  }, [analysis]);

  const filtered = useMemo(() => {
    if (!analysis) return [];
    const q = filters.search.trim().toLowerCase();
    const list = analysis.requirements.filter((r) => {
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

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'id') cmp = a.id.localeCompare(b.id);
      else if (sortKey === 'status') cmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      else if (sortKey === 'priority') cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      else if (sortKey === 'category') cmp = a.category.localeCompare(b.category);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [analysis, filters, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const groups = useMemo<Array<{ label: string; items: Requirement[] }>>(() => {
    if (groupMode === 'none') return [{ label: '', items: filtered }];
    if (groupMode === 'status') {
      return (['confirmed', 'unclear', 'missing'] as const)
        .map((st) => ({
          label: st === 'confirmed' ? 'Confirmed' : st === 'unclear' ? 'Unclear' : 'Missing',
          items: filtered.filter((r) => r.status === st),
        }))
        .filter((g) => g.items.length > 0);
    }
    const map = new Map<RequirementCategory, Requirement[]>();
    for (const r of filtered) {
      const arr = map.get(r.category) ?? [];
      arr.push(r);
      map.set(r.category, arr);
    }
    return Array.from(map.entries()).map(([cat, items]) => ({
      label: CATEGORY_LABELS[cat],
      items,
    }));
  }, [filtered, groupMode]);

  if (!analysis) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center bg-bg sz-hex-subtle">
        <div className="max-w-sm space-y-2 rounded-[3px] border border-border bg-surface p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-fg-subtle">
            Requirement Explorer
          </p>
          <p className="text-[13px] text-fg-muted leading-relaxed">
            Run analysis on a client request in the Source Document panel to populate extracted
            requirements and evidence mappings.
          </p>
        </div>
      </div>
    );
  }

  const hasFilters =
    filters.status !== 'all' ||
    filters.category !== 'all' ||
    filters.priority !== 'all' ||
    filters.obligation !== 'all' ||
    filters.search.trim().length > 0;

  return (
    <section
      className="flex flex-col h-full bg-bg min-w-0"
      aria-label="Requirement Intelligence Explorer"
    >
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 h-10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-fg truncate">
            Requirements
          </h1>
          <span className="font-mono text-[10px] text-fg-subtle border border-border bg-bg-2 px-1.5 py-0.5 rounded-[2px]">
            {filtered.length}/{analysis.requirements.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <select
            aria-label="Group requirements"
            value={groupMode}
            onChange={(e) => setGroupMode(e.target.value as GroupMode)}
            className="h-6 rounded-[2px] border border-border bg-bg px-1.5 font-mono text-[10px] uppercase text-fg-muted focus:border-accent focus:outline-none"
          >
            <option value="none">Flat</option>
            <option value="status">Group: Status</option>
            <option value="category">Group: Category</option>
          </select>
        </div>
      </div>

      {/* Filter rail */}
      <div className="border-b border-border bg-bg-2 px-3 py-2 flex flex-wrap items-center gap-1.5 shrink-0">
        <div className="relative flex-1 min-w-[140px]">
          <Search className="w-3 h-3 text-fg-subtle absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Filter ID, title, evidence..."
            aria-label="Search requirements"
            className="w-full h-7 rounded-[2px] border border-border bg-bg pl-6 pr-2 text-[12px] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(e) => setFilters({ status: e.target.value as RequirementStatus | 'all' })}
          className="h-7 rounded-[2px] border border-border bg-bg px-2 text-[11px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">Status: All</option>
          <option value="confirmed">Confirmed</option>
          <option value="unclear">Unclear</option>
          <option value="missing">Missing</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => setFilters({ priority: e.target.value as Priority | 'all' })}
          className="h-7 rounded-[2px] border border-border bg-bg px-2 text-[11px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">Priority: All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => setFilters({ category: e.target.value as RequirementCategory | 'all' })}
          className="h-7 rounded-[2px] border border-border bg-bg px-2 text-[11px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">Category: All</option>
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
          className="h-7 rounded-[2px] border border-border bg-bg px-2 text-[11px] text-fg focus:border-accent focus:outline-none"
        >
          <option value="all">Obligation: All</option>
          <option value="mandatory">Mandatory</option>
          <option value="optional">Optional</option>
          <option value="excluded">Excluded</option>
        </select>

        {hasFilters && (
          <Button variant="ghost" size="xs" onClick={resetFilters}>
            <RotateCcw className="w-3 h-3" />
            Reset
          </Button>
        )}
      </div>

      {/* High-density table */}
      <div className="flex-1 overflow-auto" onScroll={() => onListScroll?.()}>
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-[13px] font-medium text-fg">No matching requirements</p>
            <p className="text-[12px] text-fg-subtle">Adjust filters or search terms.</p>
            {hasFilters && (
              <Button variant="secondary" size="xs" onClick={resetFilters}>
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead className="sticky top-0 z-10 bg-surface-2 border-b border-border">
              <tr className="font-mono text-[10px] uppercase tracking-[0.08em] text-fg-subtle">
                <th className="py-2 px-3 w-[82px]">
                  <button
                    type="button"
                    onClick={() => toggleSort('id')}
                    className="inline-flex items-center gap-1 hover:text-fg cursor-pointer"
                  >
                    ID <ArrowUpDown className="w-2.5 h-2.5" />
                  </button>
                </th>
                <th className="py-2 px-3">Requirement</th>
                <th className="py-2 px-2.5 hidden sm:table-cell">
                  <button
                    type="button"
                    onClick={() => toggleSort('category')}
                    className="inline-flex items-center gap-1 hover:text-fg cursor-pointer"
                  >
                    Cat <ArrowUpDown className="w-2.5 h-2.5" />
                  </button>
                </th>
                <th className="py-2 px-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('status')}
                    className="inline-flex items-center gap-1 hover:text-fg cursor-pointer"
                  >
                    Class <ArrowUpDown className="w-2.5 h-2.5" />
                  </button>
                </th>
                <th className="py-2 px-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('priority')}
                    className="inline-flex items-center gap-1 hover:text-fg cursor-pointer"
                  >
                    Pri <ArrowUpDown className="w-2.5 h-2.5" />
                  </button>
                </th>
                <th className="py-2 px-3 text-right w-[52px]">Ref</th>
              </tr>
            </thead>
            {groups.map((grp) => (
              <tbody key={grp.label || 'all'} className="divide-y divide-border/70">
                {grp.label && (
                  <tr className="bg-bg-2">
                    <td
                      colSpan={6}
                      className="px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-fg-muted"
                    >
                      {grp.label} ({grp.items.length})
                    </td>
                  </tr>
                )}
                {grp.items.map((req) => {
                  const isSelected = selectedId === req.id;
                  return (
                    <tr
                      key={req.id}
                      data-req-row={req.id}
                      tabIndex={0}
                      onClick={() => setSelectedRequirementId(req.id, false)}
                      onMouseEnter={() => setHoveredRequirementId(req.id)}
                      onMouseLeave={() => setHoveredRequirementId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedRequirementId(req.id, false);
                        }
                      }}
                      className={cn(
                        'cursor-pointer transition-colors relative text-[12.5px]',
                        isSelected
                          ? 'bg-accent-soft/80'
                          : 'hover:bg-hover/65'
                      )}
                    >
                      <td
                        className={cn(
                          'py-2.5 px-3 font-mono text-[11px] whitespace-nowrap border-l-2',
                          isSelected
                            ? 'border-l-accent text-accent-bright font-semibold'
                            : 'border-l-transparent text-fg-subtle'
                        )}
                      >
                        {req.id}
                      </td>
                      <td className="py-2.5 px-3 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={cn(
                              'font-medium text-fg truncate',
                              req.obligation === 'excluded' && 'line-through text-fg-muted'
                            )}
                          >
                            {req.title}
                          </span>
                          {req.obligation === 'optional' && (
                            <Badge variant="accent" className="text-[9px] px-1 py-0">OPT</Badge>
                          )}
                          {req.obligation === 'excluded' && (
                            <Badge variant="neutral" className="text-[9px] px-1 py-0">EXCL</Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 hidden sm:table-cell text-[11px] text-fg-subtle whitespace-nowrap">
                        {CATEGORY_LABELS[req.category]}
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <PriorityBadge priority={req.priority} />
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        {req.evidence.length > 0 ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-accent-bright">
                            <Crosshair className="w-3 h-3" />
                            {req.evidence.length}
                          </span>
                        ) : (
                          <span className="font-mono text-[10.5px] text-fg-subtle">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        )}
      </div>
    </section>
  );
}
