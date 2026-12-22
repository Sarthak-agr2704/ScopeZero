import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Copy,
  FileText,
  Gauge,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { formatBriefAsMarkdown } from '../../engine/briefGenerator';
import { SAMPLE_REQUESTS } from '../../data/sampleRequests';
import { copyToClipboard } from '../../utils/clipboard';
import { cn } from '../../utils/cn';

interface PaletteAction {
  id: string;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export function CommandPalette() {
  const open = useScopeZeroStore((s) => s.commandPaletteOpen);
  const setOpen = useScopeZeroStore((s) => s.setCommandPaletteOpen);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const setResetConfirmOpen = useScopeZeroStore((s) => s.setResetConfirmOpen);
  const loadSampleAndAnalyze = useScopeZeroStore((s) => s.loadSampleAndAnalyze);
  const analysis = useScopeZeroStore((s) => s.analysis);
  const pushToast = useScopeZeroStore((s) => s.pushToast);

  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const actions = useMemo<PaletteAction[]>(() => {
    const goTab = (tab: Parameters<typeof setActiveTab>[0]) => {
      navigate('/workspace');
      setActiveTab(tab);
      setOpen(false);
    };

    const items: PaletteAction[] = [
      {
        id: 'new',
        label: 'New analysis',
        group: 'Workspace',
        icon: RotateCcw,
        onSelect: () => {
          setOpen(false);
          navigate('/workspace');
          setResetConfirmOpen(true);
        },
      },
      { id: 'overview', label: 'Open overview briefing', group: 'Nav', icon: LayoutDashboard, onSelect: () => goTab('overview') },
      { id: 'req', label: 'Open requirement explorer', group: 'Nav', icon: ListChecks, onSelect: () => goTab('requirements') },
      { id: 'questions', label: 'Open clarification studio', group: 'Nav', icon: HelpCircle, onSelect: () => goTab('questions') },
      { id: 'brief', label: 'Open project brief studio', group: 'Nav', icon: FileText, onSelect: () => goTab('brief') },
      { id: 'readiness', label: 'Open readiness assessment', group: 'Nav', icon: Gauge, onSelect: () => goTab('readiness') },
    ];

    if (analysis) {
      items.push({
        id: 'copy-brief',
        label: 'Copy project brief (Markdown)',
        group: 'Export',
        icon: Copy,
        onSelect: async () => {
          const ok = await copyToClipboard(formatBriefAsMarkdown(analysis.brief));
          pushToast(ok ? { title: 'Brief copied', variant: 'success' } : { title: 'Clipboard access failed', variant: 'error' });
          setOpen(false);
        },
      });
    }

    for (const s of SAMPLE_REQUESTS) {
      items.push({
        id: `sample-${s.id}`,
        label: `Load sample: ${s.name}`,
        group: 'Samples',
        icon: Sparkles,
        onSelect: () => {
          loadSampleAndAnalyze(s.text, s.projectName);
          navigate('/workspace');
        },
      });
    }

    return items;
  }, [analysis, loadSampleAndAnalyze, navigate, pushToast, setActiveTab, setOpen, setResetConfirmOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => `${a.label} ${a.group}`.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="no-print fixed inset-0 z-[75] flex items-start justify-center pt-[14vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.985, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.985, y: -6 }}
            transition={{ duration: 0.14 }}
            className="relative z-10 w-full max-w-lg rounded-[4px] border border-border-strong bg-surface sz-seam-top shadow-[var(--sz-shadow-md)] overflow-hidden"
          >
            <div className="flex items-center gap-2.5 border-b border-border bg-bg-2 px-3.5 py-2.5">
              <Search className="w-4 h-4 text-accent shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && filtered[activeIndex]) {
                    e.preventDefault();
                    filtered[activeIndex].onSelect();
                  }
                }}
                placeholder="Execute command or load sample..."
                className="flex-1 bg-transparent font-mono text-[13px] text-fg placeholder:text-fg-subtle focus:outline-none"
              />
              <kbd className="rounded-[2px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-fg-subtle">
                ESC
              </kbd>
            </div>

            <div className="max-h-[320px] overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center font-mono text-[12px] text-fg-subtle">
                  NO MATCHING COMMANDS
                </p>
              ) : (
                filtered.map((action, idx) => {
                  const Icon = action.icon;
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={action.onSelect}
                      className={cn(
                        'w-full flex items-center justify-between gap-3 rounded-[2px] px-3 py-2 text-[12.5px] transition-colors cursor-pointer text-left border-l-2',
                        active
                          ? 'border-l-accent bg-accent-soft text-fg'
                          : 'border-l-transparent text-fg-muted hover:bg-hover hover:text-fg'
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={cn('w-3.5 h-3.5 shrink-0', active && 'text-accent-bright')} />
                        <span className="truncate font-medium">{action.label}</span>
                      </span>
                      <span className="font-mono text-[9.5px] uppercase text-fg-subtle shrink-0">
                        {action.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
