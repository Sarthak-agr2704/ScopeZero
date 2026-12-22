import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  FileText,
  Gauge,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  TextQuote,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useScopeZeroStore, type WorkspaceTab } from '../../store/useScopeZeroStore';
import { cn } from '../../utils/cn';

const PRIMARY_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'request', label: 'Source Doc', icon: TextQuote },
  { id: 'requirements', label: 'Requirements', icon: ListChecks },
  { id: 'questions', label: 'Clarifications', icon: HelpCircle },
  { id: 'brief', label: 'Project Brief', icon: FileText },
  { id: 'deliverables', label: 'Deliverables', icon: CheckSquare },
  { id: 'readiness', label: 'Readiness', icon: Gauge },
];

export function WorkspaceSidebar() {
  const activeTab = useScopeZeroStore((s) => s.activeTab);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const sidebarCollapsed = useScopeZeroStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useScopeZeroStore((s) => s.toggleSidebar);
  const analysis = useScopeZeroStore((s) => s.analysis);
  const setSamplesModalOpen = useScopeZeroStore((s) => s.setSamplesModalOpen);
  const setSettingsModalOpen = useScopeZeroStore((s) => s.setSettingsModalOpen);
  const setRequestPanelMode = useScopeZeroStore((s) => s.setRequestPanelMode);

  const reqCount = analysis?.requirements.length ?? 0;
  const qCount = analysis?.questions.length ?? 0;
  const delCount = analysis?.deliverables.length ?? 0;

  return (
    <aside
      className={cn(
        'no-print hidden lg:flex flex-col justify-between border-r border-border bg-rail transition-[width] duration-200 shrink-0',
        sidebarCollapsed ? 'w-[54px]' : 'w-[196px]'
      )}
      aria-label="Workspace navigation"
    >
      <nav className="py-2 flex flex-col gap-0.5">
        <div className={cn('flex items-center px-2.5 pb-1.5 mb-1 border-b border-border/60', sidebarCollapsed ? 'justify-center' : 'justify-between')}>
          {!sidebarCollapsed && (
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-fg-subtle">
              Navigation
            </span>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            className="inline-flex h-6 w-6 items-center justify-center rounded-[2px] text-fg-subtle hover:bg-hover hover:text-fg transition-colors cursor-pointer"
            aria-label={sidebarCollapsed ? 'Expand navigation rail' : 'Collapse navigation rail'}
            title={sidebarCollapsed ? 'Expand labels' : 'Collapse labels'}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-3.5 h-3.5" />
            ) : (
              <PanelLeftClose className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {PRIMARY_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const count =
            item.id === 'requirements'
              ? reqCount
              : item.id === 'questions'
                ? qCount
                : item.id === 'deliverables'
                  ? delCount
                  : null;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                if (item.id === 'request' && analysis) {
                  setRequestPanelMode('evidence');
                }
              }}
              title={sidebarCollapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative flex items-center justify-between gap-2 mx-1.5 rounded-[2px] px-2.5 py-2 text-[12.5px] font-medium transition-colors cursor-pointer',
                sidebarCollapsed && 'justify-center px-0',
                isActive
                  ? 'bg-accent-soft text-fg'
                  : 'text-fg-muted hover:bg-hover hover:text-fg'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="sz-rail-indicator"
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="absolute -left-1.5 top-1 bottom-1 w-[2px] bg-accent shadow-[0_0_8px_rgba(229,9,20,0.6)]"
                  aria-hidden="true"
                />
              )}
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-accent-bright' : 'text-fg-subtle')} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </span>

              {!sidebarCollapsed && count !== null && analysis && (
                <span
                  className={cn(
                    'font-mono text-[10px] leading-none px-1.5 py-0.5 rounded-[2px] border',
                    isActive
                      ? 'border-accent/40 bg-accent/15 text-accent-bright'
                      : 'border-border bg-surface text-fg-subtle'
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-border py-2 flex flex-col gap-0.5">
        <button
          type="button"
          onClick={() => setSamplesModalOpen(true)}
          title="Sample Requests"
          aria-label="Sample Requests"
          className={cn(
            'flex items-center gap-2.5 mx-1.5 rounded-[2px] px-2.5 py-2 text-[12px] font-medium text-fg-muted hover:bg-hover hover:text-fg transition-colors cursor-pointer',
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0 text-accent" />
          {!sidebarCollapsed && <span>Samples</span>}
        </button>

        <Link
          to="/methodology"
          title="Methodology"
          aria-label="Methodology"
          className={cn(
            'flex items-center gap-2.5 mx-1.5 rounded-[2px] px-2.5 py-2 text-[12px] font-medium text-fg-muted hover:bg-hover hover:text-fg transition-colors',
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0 text-fg-subtle" />
          {!sidebarCollapsed && <span>Methodology</span>}
        </Link>

        <button
          type="button"
          onClick={() => setSettingsModalOpen(true)}
          title="Settings"
          aria-label="Settings"
          className={cn(
            'flex items-center gap-2.5 mx-1.5 rounded-[2px] px-2.5 py-2 text-[12px] font-medium text-fg-muted hover:bg-hover hover:text-fg transition-colors cursor-pointer',
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          <Settings className="w-3.5 h-3.5 shrink-0 text-fg-subtle" />
          {!sidebarCollapsed && <span>Settings</span>}
        </button>
      </div>
    </aside>
  );
}
