import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Github, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { ScopeZeroLogo } from '../ui/Logo';
import { Button } from '../ui/Button';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '../../utils/cn';

export function SiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinkClass = (active: boolean) =>
    cn(
      'relative h-full inline-flex items-center text-[12.5px] font-medium tracking-[0.01em] transition-colors cursor-pointer px-1',
      active ? 'text-fg' : 'text-fg-muted hover:text-fg'
    );

  return (
    <header className="no-print sticky top-0 z-40 h-13 border-b border-border bg-bar/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center focus-visible:outline-offset-4">
          <ScopeZeroLogo size="md" />
        </Link>

        <nav className="hidden md:flex h-full items-center gap-7" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => scrollToSection('evidence-lens')}
            className={navLinkClass(location.pathname === '/')}
          >
            Product
            {location.pathname === '/' && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-accent" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('chaos-to-clarity')}
            className={navLinkClass(false)}
          >
            How it works
          </button>

          <Link to="/methodology" className={navLinkClass(location.pathname === '/methodology')}>
            Methodology
            {location.pathname === '/methodology' && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-accent" aria-hidden="true" />
            )}
          </Link>

          <Link to="/privacy" className={navLinkClass(location.pathname === '/privacy')}>
            Privacy
            {location.pathname === '/privacy' && (
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-accent" aria-hidden="true" />
            )}
          </Link>

          <a
            href="https://github.com/Sarthak-agr2704/ScopeZero"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-fg-muted hover:text-fg transition-colors"
            title="GitHub repository"
          >
            <Github className="w-3.5 h-3.5" />
            GitHub
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle compact />
          <Link to="/workspace">
            <Button variant="primary" size="sm" className="sz-cut-sm px-4">
              Launch Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-surface text-fg cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-b border-border bg-bg-2 px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => scrollToSection('evidence-lens')}
            className="block w-full text-left px-3 py-2 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg"
          >
            Product
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('chaos-to-clarity')}
            className="block w-full text-left px-3 py-2 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg"
          >
            How it works
          </button>
          <Link
            to="/methodology"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg"
          >
            Methodology
          </Link>
          <Link
            to="/privacy"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg"
          >
            Privacy
          </Link>
          <div className="pt-2">
            <Link to="/workspace" onClick={() => setMobileOpen(false)} className="block">
              <Button variant="primary" size="md" className="w-full">
                Launch Workspace
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
