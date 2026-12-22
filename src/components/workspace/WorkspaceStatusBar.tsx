import { Crosshair, ShieldCheck } from 'lucide-react';
import { useScopeZeroStore } from '../../store/useScopeZeroStore';

export function WorkspaceStatusBar() {
  const analysis = useScopeZeroStore((s) => s.analysis);
  const rawRequest = useScopeZeroStore((s) => s.rawRequest);

  const trimmed = rawRequest.trim();
  const wordCount = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length;

  return (
    <footer
      className="no-print h-[28px] border-t border-border bg-bar px-3 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.06em] text-fg-subtle shrink-0 select-none overflow-x-auto"
      aria-label="Application status bar"
    >
      <div className="flex items-center gap-4 whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5 text-confirmed">
          <ShieldCheck className="w-3 h-3" />
          LOCAL RUNTIME
        </span>
        {analysis && (
          <>
            <span className="text-border-strong">|</span>
            <span className="text-fg-muted">{analysis.projectDetection.label}</span>
            <span className="text-border-strong">|</span>
            <span className="inline-flex items-center gap-1">
              <Crosshair className="w-3 h-3 text-accent" />
              EVIDENCE {analysis.validation.validEvidenceCount}/{analysis.validation.totalEvidenceChecked}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-4 whitespace-nowrap">
        {analysis && (
          <>
            <span>
              READINESS{' '}
              <strong
                className={
                  analysis.readiness.score >= 70
                    ? 'text-confirmed'
                    : analysis.readiness.score >= 40
                      ? 'text-unclear'
                      : 'text-missing'
                }
              >
                {analysis.readiness.score}%
              </strong>
            </span>
            <span className="text-border-strong">|</span>
            <span>{analysis.processingTimeMs} MS</span>
            <span className="text-border-strong">|</span>
          </>
        )}
        <span>{wordCount} W</span>
        <span className="text-border-strong">|</span>
        <span className="text-fg-muted">ENGINE v2.0</span>
      </div>
    </footer>
  );
}
