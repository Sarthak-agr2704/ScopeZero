import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  Command,
  Copy,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Settings,
  CheckSquare,
  MessageSquareText,
} from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { formatBriefAsMarkdown } from '../../engine/briefGenerator';
import { formatClientMessage } from '../../engine/questionGenerator';
import { formatDeliverablesAsText } from '../../engine/checklistGenerator';
import { copyToClipboard } from '../../utils/clipboard';
import { ScopeZeroLogo } from '../ui/Logo';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ThemeToggle } from '../layout/ThemeToggle';

export function WorkspaceHeader() {
  const projectName = useScopeZeroStore((s) => s.projectName);
  const analysis = useScopeZeroStore((s) => s.analysis);
  const isAnalyzing = useScopeZeroStore((s) => s.isAnalyzing);
  const activeTab = useScopeZeroStore((s) => s.activeTab);
  const setResetConfirmOpen = useScopeZeroStore((s) => s.setResetConfirmOpen);
  const setCommandPaletteOpen = useScopeZeroStore((s) => s.setCommandPaletteOpen);
  const setSettingsModalOpen = useScopeZeroStore((s) => s.setSettingsModalOpen);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const pushToast = useScopeZeroStore((s) => s.pushToast);

  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!exportOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [exportOpen]);

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyToClipboard(text);
    setExportOpen(false);
    pushToast(
      ok
        ? { title: label, variant: 'success' }
        : { title: 'Clipboard access failed', variant: 'error' }
    );
  };

  const tabLabels: Record<string, string> = {
    overview: 'Overview',
    request: 'Source Document',
    requirements: 'Requirements',
    questions: 'Clarifications',
    brief: 'Project Brief',
    deliverables: 'Deliverables',
    readiness: 'Readiness',
  };

  return (
    <header className="no-print sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 sz-metal-header px-3 sm:px-4 shrink-0 relative">
      {/* Subtle thin crimson active seam at bottom-left */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[1px] w-44 bg-gradient-to-r from-accent via-accent/60 to-transparent"
      />

      <div className="flex items-center gap-2.5 min-w-0">
        <Link to="/" className="shrink-0 flex items-center" title="Back to ScopeZero home">
          <span className="hidden sm:inline-flex">
            <ScopeZeroLogo variant="wordmark" size="sm" />
          </span>
          <span className="inline-flex sm:hidden">
            <ScopeZeroLogo variant="icon" size="sm" />
          </span>
        </Link>

        <span className="hidden sm:inline-block h-4 w-px bg-border mx-1" aria-hidden="true" />

        <div className="hidden md:flex items-center gap-1.5 text-[12px] min-w-0">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-fg-subtle">
            Workspace
          </span>
          <span className="text-border-strong">/</span>
          <span className="font-medium text-fg truncate max-w-[180px] lg:max-w-[260px]">
            {projectName.trim() || analysis?.request.projectName || 'Untitled Request'}
          </span>
          <span className="text-border-strong">/</span>
          <span className="font-mono text-[11px] text-accent-bright">
            {tabLabels[activeTab] ?? activeTab}
          </span>
        </div>

        <div className="hidden lg:flex items-center ml-1">
          {isAnalyzing ? (
            <Badge variant="accent">Analysing</Badge>
          ) : analysis ? (
            <Badge variant="confirmed">Verified</Badge>
          ) : (
            <Badge variant="neutral">Idle</Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setResetConfirmOpen(true)}
          title="Clear workspace and start a new analysis"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Analysis</span>
        </Button>

        {/* Export Menu */}
        <div ref={exportRef} className="relative">
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setExportOpen((v) => !v)}
            disabled={!analysis}
            aria-expanded={exportOpen}
            aria-haspopup="menu"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
            <ChevronDown className="w-3 h-3 text-fg-subtle" />
          </Button>

          {exportOpen && analysis && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-1.5 w-52 rounded-[3px] border border-border-strong bg-surface-2 py-1 shadow-[var(--sz-shadow-md)] z-50"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => handleCopy(formatBriefAsMarkdown(analysis.brief), 'Brief copied')}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-fg hover:bg-hover transition-colors cursor-pointer text-left"
              >
                <FileText className="w-3.5 h-3.5 text-fg-muted" />
                Copy Project Brief (MD)
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  handleCopy(
                    formatClientMessage(analysis.questions, analysis.request.projectName),
                    'Client message copied'
                  )
                }
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-fg hover:bg-hover transition-colors cursor-pointer text-left"
              >
                <MessageSquareText className="w-3.5 h-3.5 text-fg-muted" />
                Copy Client Message
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() =>
                  handleCopy(formatDeliverablesAsText(analysis.deliverables), 'Checklist copied')
                }
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-fg hover:bg-hover transition-colors cursor-pointer text-left"
              >
                <CheckSquare className="w-3.5 h-3.5 text-fg-muted" />
                Copy Deliverables
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setExportOpen(false);
                  setActiveTab('brief');
                  window.setTimeout(() => window.print(), 80);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[12px] text-fg hover:bg-hover transition-colors cursor-pointer text-left"
              >
                <Printer className="w-3.5 h-3.5 text-accent-bright" />
                Print / Save Brief PDF
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden sm:inline-flex h-7 items-center gap-1.5 rounded-[3px] border border-border bg-bg px-2 font-mono text-[11px] text-fg-muted hover:text-fg hover:border-border-strong transition-colors cursor-pointer"
          aria-label="Open command palette"
          title="Command Palette (Ctrl/Cmd + K)"
        >
          <Command className="w-3 h-3" />
          <span>K</span>
        </button>

        <ThemeToggle compact className="h-7 w-7" />

        <Button
          variant="ghost"
          size="xs"
          onClick={() => setSettingsModalOpen(true)}
          className="px-2"
          aria-label="Open settings"
          title="Settings"
        >
          <Settings className="w-3.5 h-3.5" />
        </Button>

        {analysis && (
          <Button
            variant="primary"
            size="xs"
            className="hidden xl:inline-flex sz-cut-sm"
            onClick={() => handleCopy(formatBriefAsMarkdown(analysis.brief), 'Brief copied')}
            title="Copy Project Brief"
          >
            <Copy className="w-3 h-3" />
            Copy Brief
          </Button>
        )}
      </div>
    </header>
  );
}
