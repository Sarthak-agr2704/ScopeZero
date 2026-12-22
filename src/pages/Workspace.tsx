import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckSquare,
  FileText,
  Gauge,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  PanelRightOpen,
  TextQuote,
} from 'lucide-react';
import { useScopeZeroStore, type WorkspaceTab } from '../store/useScopeZeroStore';
import { WorkspaceHeader } from '../components/workspace/WorkspaceHeader';
import { WorkspaceSidebar } from '../components/workspace/WorkspaceSidebar';
import { WorkspaceStatusBar } from '../components/workspace/WorkspaceStatusBar';
import { SourceDocumentPanel } from '../components/evidence/SourceDocumentPanel';
import { EvidenceConnectorOverlay } from '../components/evidence/EvidenceConnectorOverlay';
import { OverviewView } from '../components/workspace/OverviewView';
import { RequirementExplorer } from '../components/requirements/RequirementExplorer';
import { ContextualInspector } from '../components/requirements/ContextualInspector';
import { RequirementDetailsDrawer } from '../components/requirements/RequirementDetailsDrawer';
import { QuestionsView } from '../components/questions/QuestionsView';
import { ProjectBriefView } from '../components/brief/ProjectBriefView';
import { DeliverablesView } from '../components/checklist/DeliverablesView';
import { ReadinessView } from '../components/readiness/ReadinessView';
import { WorkspaceModals } from '../components/workspace/WorkspaceModals';
import { cn } from '../utils/cn';

const MOBILE_TABS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'request', label: 'Source', icon: TextQuote },
  { id: 'requirements', label: 'Reqs', icon: ListChecks },
  { id: 'questions', label: 'Clarify', icon: HelpCircle },
  { id: 'brief', label: 'Brief', icon: FileText },
  { id: 'deliverables', label: 'Tasks', icon: CheckSquare },
  { id: 'readiness', label: 'Ready', icon: Gauge },
];

export default function Workspace() {
  const activeTab = useScopeZeroStore((s) => s.activeTab);
  const setActiveTab = useScopeZeroStore((s) => s.setActiveTab);
  const analysis = useScopeZeroStore((s) => s.analysis);
  const inspectorOpen = useScopeZeroStore((s) => s.inspectorOpen);
  const setInspectorOpen = useScopeZeroStore((s) => s.setInspectorOpen);

  // Resizable panel ratios (%)
  const [sourcePct, setSourcePct] = useState(32);
  const [inspectorWidth, setInspectorWidth] = useState(300);
  const [sourceExpanded, setSourceExpanded] = useState(false);
  const [draggingHandle, setDraggingHandle] = useState<'source' | 'inspector' | null>(null);
  const [connectorRev, setConnectorRev] = useState(0);

  const workbenchRef = useRef<HTMLDivElement>(null);

  const bumpConnector = useCallback(() => {
    setConnectorRev((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!draggingHandle) return;
    const onMove = (e: MouseEvent) => {
      const box = workbenchRef.current?.getBoundingClientRect();
      if (!box || box.width === 0) return;

      if (draggingHandle === 'source') {
        const next = ((e.clientX - box.left) / box.width) * 100;
        setSourcePct(Math.max(22, Math.min(50, next)));
      } else {
        const nextW = box.right - e.clientX;
        setInspectorWidth(Math.max(240, Math.min(440, nextW)));
      }
      bumpConnector();
    };
    const onUp = () => setDraggingHandle(null);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [draggingHandle, bumpConnector]);

  const renderSegmentationView = () => (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl">
      <div>
        <h1 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-fg">
          Source Segmentation &amp; Offsets
        </h1>
        <p className="mt-1 text-[12.5px] text-fg-muted">
          Exact sentence, bullet, and heading boundaries referencing the untouched original request.
        </p>
      </div>

      {analysis ? (
        <div className="rounded-[3px] border border-border bg-surface overflow-hidden">
          <div className="border-b border-border bg-surface-2 px-4 py-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
            <span className="text-fg">Detected Segments</span>
            <span className="text-fg-subtle">{analysis.segments.length} total</span>
          </div>
          <ul className="divide-y divide-border/75">
            {analysis.segments.map((seg, i) => (
              <li key={i} className="px-4 py-2.5 flex items-start gap-3 text-[12.5px]">
                <span className="font-mono text-[10.5px] text-accent-bright shrink-0 pt-0.5 w-[72px]">
                  [{seg.startIndex}:{seg.endIndex}]
                </span>
                <span className="text-fg flex-1 leading-relaxed">{seg.text}</span>
                <span className="font-mono text-[9.5px] uppercase text-fg-subtle border border-border px-1.5 py-0.5 rounded-[2px] shrink-0">
                  {seg.kind}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="rounded-[3px] border border-dashed border-border bg-surface p-8 text-center text-[12.5px] text-fg-subtle sz-hex-subtle">
          Run analysis on a request in the Source Document panel to inspect segment indices.
        </div>
      )}
    </div>
  );

  const renderCentreView = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="h-full overflow-y-auto bg-bg">
            <OverviewView />
          </div>
        );
      case 'request':
        return (
          <div className="h-full overflow-y-auto bg-bg">
            {renderSegmentationView()}
          </div>
        );
      case 'requirements':
        return <RequirementExplorer onListScroll={bumpConnector} />;
      case 'questions':
        return <QuestionsView />;
      case 'brief':
        return <ProjectBriefView />;
      case 'deliverables':
        return (
          <div className="h-full overflow-y-auto bg-bg">
            <DeliverablesView />
          </div>
        );
      case 'readiness':
        return (
          <div className="h-full overflow-y-auto bg-bg">
            <ReadinessView />
          </div>
        );
      default:
        return (
          <div className="h-full overflow-y-auto bg-bg">
            <OverviewView />
          </div>
        );
    }
  };

  const showThreePanelInspector = activeTab === 'requirements' && inspectorOpen;

  return (
    <div className="h-screen flex flex-col bg-bg text-fg overflow-hidden print:h-auto print:overflow-visible">
      <WorkspaceHeader />

      {/* Mobile / Tablet compact tab rail */}
      <nav
        className="no-print lg:hidden flex items-center gap-1 overflow-x-auto border-b border-border bg-bar px-2 py-1.5 shrink-0"
        aria-label="Mobile workspace navigation"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[2px] px-2.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.04em] whitespace-nowrap transition-colors shrink-0 cursor-pointer border',
                active
                  ? 'border-accent/50 bg-accent-soft text-fg'
                  : 'border-transparent text-fg-subtle hover:bg-hover hover:text-fg'
              )}
            >
              <Icon className={cn('w-3.5 h-3.5', active && 'text-accent-bright')} />
              {tab.label}
              {tab.id === 'requirements' && analysis && (
                <span className="text-[9.5px] text-fg-subtle">({analysis.requirements.length})</span>
              )}
              {tab.id === 'questions' && analysis && (
                <span className="text-[9.5px] text-fg-subtle">({analysis.questions.length})</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Main Edge-to-Edge Workbench */}
      <div className="flex flex-1 min-h-0 overflow-hidden print:overflow-visible">
        <WorkspaceSidebar />

        {/* Desktop Three-Panel Analytical Workbench */}
        <div
          ref={workbenchRef}
          className="hidden lg:flex flex-1 min-w-0 min-h-0 overflow-hidden relative print:block print:overflow-visible"
        >
          {/* Left Panel — Source Document */}
          <div
            className="no-print h-full min-w-0 shrink-0 border-r border-border transition-[width] duration-150"
            style={{ width: sourceExpanded ? '60%' : `${sourcePct}%` }}
          >
            <SourceDocumentPanel
              expanded={sourceExpanded}
              onToggleExpand={() => {
                setSourceExpanded((v) => !v);
                window.setTimeout(bumpConnector, 160);
              }}
              onEvidenceScroll={bumpConnector}
            />
          </div>

          {/* Left Drag Divider */}
          {!sourceExpanded && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize source document panel"
              onMouseDown={(e) => {
                e.preventDefault();
                setDraggingHandle('source');
              }}
              className={cn(
                'no-print w-1 -ml-[2px] z-30 cursor-col-resize transition-colors shrink-0 hover:bg-accent/60',
                draggingHandle === 'source' && 'bg-accent'
              )}
            />
          )}

          {/* Centre Panel — Active View / Requirement Intelligence Explorer */}
          <main className="flex-1 min-w-0 h-full overflow-hidden relative print:h-auto print:overflow-visible print:bg-white">
            {renderCentreView()}

            {/* Re-open inspector floating tab when collapsed inside Requirements */}
            {activeTab === 'requirements' && !inspectorOpen && (
              <button
                type="button"
                onClick={() => setInspectorOpen(true)}
                className="no-print absolute top-2 right-2 z-20 inline-flex items-center gap-1.5 rounded-[2px] border border-border-strong bg-surface-2 px-2 py-1 font-mono text-[10px] uppercase text-fg-muted hover:text-fg hover:border-accent/60 transition-colors cursor-pointer"
                title="Open Contextual Inspector"
              >
                <PanelRightOpen className="w-3 h-3 text-accent" />
                Inspector
              </button>
            )}
          </main>

          {/* Right Panel — Contextual Inspector (3-panel Evidence Lens workbench) */}
          {showThreePanelInspector && !sourceExpanded && (
            <>
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize contextual inspector panel"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setDraggingHandle('inspector');
                }}
                className={cn(
                  'no-print w-1 -mr-[2px] z-30 cursor-col-resize transition-colors shrink-0 hover:bg-accent/60',
                  draggingHandle === 'inspector' && 'bg-accent'
                )}
              />
              <div
                className="no-print h-full shrink-0 min-w-0 hidden xl:block"
                style={{ width: `${inspectorWidth}px` }}
              >
                <ContextualInspector
                  onLocateSource={() => bumpConnector()}
                  onClose={() => setInspectorOpen(false)}
                />
              </div>
            </>
          )}

          {/* Signature dynamic SVG Evidence Lens connector */}
          {!sourceExpanded && (
            <EvidenceConnectorOverlay containerRef={workbenchRef} revision={connectorRev} />
          )}
        </div>

        {/* Tablet / Mobile Single Active Panel */}
        <div className="flex lg:hidden flex-1 min-w-0 min-h-0 overflow-hidden print:block">
          <div className="w-full h-full min-h-0 overflow-y-auto">
            {activeTab === 'request' ? (
              <div className="h-[calc(100vh-124px)] min-h-[460px]">
                <SourceDocumentPanel />
              </div>
            ) : (
              renderCentreView()
            )}
          </div>
        </div>
      </div>

      <WorkspaceStatusBar />

      <RequirementDetailsDrawer
        onShowEvidenceMobile={() => {
          if (window.innerWidth < 1024) setActiveTab('request');
        }}
      />
      <WorkspaceModals />
    </div>
  );
}
