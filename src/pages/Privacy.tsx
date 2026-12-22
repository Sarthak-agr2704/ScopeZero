import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Lock, EyeOff, AlertTriangle } from 'lucide-react';
import { SiteNavbar } from '../components/layout/SiteNavbar';
import { SiteFooter } from '../components/layout/SiteFooter';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-fg">
      <SiteNavbar />

      <main className="flex-1 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <div className="space-y-3 border-b border-border pb-8">
          <Badge variant="confirmed">Privacy &amp; Limitations</Badge>
          <h1 className="font-display text-[34px] sm:text-[42px] font-semibold tracking-[-0.03em] leading-tight text-fg">
            Privacy-first by architecture
          </h1>
          <p className="text-[15px] leading-relaxed text-fg-muted max-w-2xl">
            Client requests frequently carry sensitive scope, pricing, and product plans. ScopeZero
            executes every analysis step locally inside your browser tab.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-[3px] border border-border bg-surface p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-confirmed" />
            <h2 className="font-display text-[15.5px] font-semibold text-fg">Zero external API calls</h2>
            <p className="text-[13px] leading-relaxed text-fg-muted">
              No backend server, database, analytics tracker, or external AI API receives your
              client text.
            </p>
          </div>

          <div className="rounded-[3px] border border-border bg-surface p-5 space-y-2">
            <EyeOff className="w-5 h-5 text-accent-bright" />
            <h2 className="font-display text-[15.5px] font-semibold text-fg">Ephemeral memory by default</h2>
            <p className="text-[13px] leading-relaxed text-fg-muted">
              Requests, briefs, and checklists stay purely in memory and clear on reset or tab close.
              Only your theme mode persists in localStorage.
            </p>
          </div>

          <div className="rounded-[3px] border border-border bg-surface p-5 space-y-2">
            <Lock className="w-5 h-5 text-accent-bright" />
            <h2 className="font-display text-[15.5px] font-semibold text-fg">XSS-safe rendering</h2>
            <p className="text-[13px] leading-relaxed text-fg-muted">
              Untrusted input is never executed or injected via raw HTML. Source highlights render
              exclusively as safe React elements.
            </p>
          </div>

          <div className="rounded-[3px] border border-border bg-surface p-5 space-y-2">
            <AlertTriangle className="w-5 h-5 text-unclear" />
            <h2 className="font-display text-[15.5px] font-semibold text-fg">Responsible use</h2>
            <p className="text-[13px] leading-relaxed text-fg-muted">
              Deterministic rules cannot guarantee complete accuracy or eliminate all ambiguity.
              Always review generated outputs with a human before committing to delivery.
            </p>
          </div>
        </div>

        <section className="rounded-[3px] border border-border-strong bg-bg-2 p-6 sz-seam-top space-y-3">
          <h2 className="font-display text-[17px] font-semibold text-fg">Keyboard Shortcuts</h2>
          <ul className="space-y-2 font-mono text-[12px] text-fg-muted">
            <li>
              <kbd className="rounded-[2px] border border-border bg-surface px-1.5 py-0.5 text-fg">Ctrl/Cmd + Enter</kbd>{' '}
              — Run analysis from the Source Document editor.
            </li>
            <li>
              <kbd className="rounded-[2px] border border-border bg-surface px-1.5 py-0.5 text-fg">Ctrl/Cmd + K</kbd>{' '}
              — Open Command Palette.
            </li>
            <li>
              <kbd className="rounded-[2px] border border-border bg-surface px-1.5 py-0.5 text-fg">Escape</kbd>{' '}
              — Close active modal, palette, or drawer.
            </li>
          </ul>
        </section>

        <div>
          <Link to="/workspace">
            <Button variant="primary" size="md" className="sz-cut-sm">
              Return to Command Workspace
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
