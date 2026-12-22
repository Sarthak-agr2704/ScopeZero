import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { ScopeZeroLogo } from '../ui/Logo';

export function SiteFooter() {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="no-print border-t border-border bg-bg-2 sz-seam-top">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <ScopeZeroLogo size="sm" />
            <p className="text-[13px] leading-relaxed text-fg-muted">
              Deterministic requirement intelligence engineered for clarity before execution.
              Traceable evidence, zero assumptions, zero external API calls.
            </p>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-confirmed">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Local browser runtime · No external AI API</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 text-[12.5px]">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-subtle mb-3">
                System
              </p>
              <ul className="space-y-2 text-fg-muted">
                <li>
                  <Link to="/workspace" className="hover:text-fg transition-colors">
                    Command Workspace
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('evidence-lens')}
                    className="hover:text-fg transition-colors cursor-pointer"
                  >
                    Evidence Lens
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('chaos-to-clarity')}
                    className="hover:text-fg transition-colors cursor-pointer"
                  >
                    Pipeline
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-subtle mb-3">
                Documentation
              </p>
              <ul className="space-y-2 text-fg-muted">
                <li>
                  <Link to="/methodology" className="hover:text-fg transition-colors">
                    Methodology
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-fg transition-colors">
                    Privacy &amp; Limitations
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-fg-subtle mb-3">
                Engine
              </p>
              <ul className="space-y-2 font-mono text-[11.5px] text-fg-muted">
                <li>TypeScript v5</li>
                <li>Rule Engine v2.0</li>
                <li>10 Project Templates</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-border pt-6 font-mono text-[11px] text-fg-subtle">
          <p>SCOPEZERO — REQUIREMENT INTELLIGENCE SYSTEM</p>
          <p>HUMAN REVIEW REQUIRED BEFORE SIGN-OFF OR DELIVERY</p>
        </div>
      </div>
    </footer>
  );
}
