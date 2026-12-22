import { ShieldCheck } from 'lucide-react';
import { SAMPLE_REQUESTS } from '../../data/sampleRequests';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';
import { ThemeToggle } from '../layout/ThemeToggle';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export function WorkspaceModals() {
  const samplesModalOpen = useScopeZeroStore((s) => s.samplesModalOpen);
  const setSamplesModalOpen = useScopeZeroStore((s) => s.setSamplesModalOpen);
  const loadSampleAndAnalyze = useScopeZeroStore((s) => s.loadSampleAndAnalyze);

  const settingsModalOpen = useScopeZeroStore((s) => s.settingsModalOpen);
  const setSettingsModalOpen = useScopeZeroStore((s) => s.setSettingsModalOpen);

  const resetConfirmOpen = useScopeZeroStore((s) => s.resetConfirmOpen);
  const setResetConfirmOpen = useScopeZeroStore((s) => s.setResetConfirmOpen);
  const resetWorkspace = useScopeZeroStore((s) => s.resetWorkspace);

  return (
    <>
      <Modal
        open={samplesModalOpen}
        onClose={() => setSamplesModalOpen(false)}
        title="Sample Client Requests"
        description="Execute any sample directly through the local TypeScript requirement engine."
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-2">
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSampleAndAnalyze(sample.text, sample.projectName)}
              className="w-full text-left rounded-[2px] border border-border bg-surface p-3.5 hover:border-accent/60 hover:bg-hover/60 transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-fg">{sample.name}</span>
                <Badge variant="outline">{sample.categoryLabel}</Badge>
              </div>
              <p className="text-[12px] text-fg-muted">{sample.summary}</p>
              <p className="font-mono text-[11px] text-fg-subtle bg-doc border border-border rounded-[2px] px-2.5 py-1.5 line-clamp-2">
                “{sample.text}”
              </p>
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        title="Workspace Settings"
        description="Non-sensitive display preferences and ephemeral data controls."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-fg-subtle">
              Interface Mode
            </p>
            <ThemeToggle />
            <p className="text-[11.5px] text-fg-subtle">
              Only your theme mode is persisted in localStorage.
            </p>
          </div>

          <div className="rounded-[2px] border border-confirmed-border bg-confirmed-bg p-3 flex items-start gap-2.5 text-[12px] text-confirmed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Requests, briefs, and checklist items remain exclusively in browser memory and clear
              immediately on reset or tab close.
            </p>
          </div>

          <div className="border-t border-border pt-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-fg">Purge Workspace</p>
              <p className="text-[11.5px] text-fg-subtle">Clear active request and results.</p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                setSettingsModalOpen(false);
                setResetConfirmOpen(true);
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Start a new analysis?"
        description="This clears the active client request, extracted requirements, brief edits, and deliverables from memory."
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setResetConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={resetWorkspace}>
            Clear &amp; Start New
          </Button>
        </div>
      </Modal>
    </>
  );
}
