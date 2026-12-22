import { Monitor, Moon, Sun } from 'lucide-react';
import { useScopeZeroStore, type ThemeMode } from '../../store/useScopeZeroStore';
import { cn } from '../../utils/cn';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const theme = useScopeZeroStore((s) => s.theme);
  const setTheme = useScopeZeroStore((s) => s.setTheme);

  const cycle = () => {
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    setTheme(isDark ? 'light' : 'dark');
  };

  if (compact) {
    const isDark =
      theme === 'dark' ||
      (theme === 'system' &&
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    return (
      <button
        type="button"
        onClick={cycle}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-surface text-fg-muted hover:bg-hover hover:text-fg transition-colors cursor-pointer',
          className
        )}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </button>
    );
  }

  const options: Array<{ mode: ThemeMode; label: string; icon: React.ReactNode }> = [
    { mode: 'dark', label: 'Obsidian', icon: <Moon className="w-3 h-3" /> },
    { mode: 'light', label: 'Light', icon: <Sun className="w-3 h-3" /> },
    { mode: 'system', label: 'System', icon: <Monitor className="w-3 h-3" /> },
  ];

  return (
    <div
      className={cn('inline-flex items-center rounded-[2px] border border-border bg-bg p-0.5', className)}
      role="group"
      aria-label="Theme preference"
    >
      {options.map((opt) => (
        <button
          key={opt.mode}
          type="button"
          onClick={() => setTheme(opt.mode)}
          aria-pressed={theme === opt.mode}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.04em] transition-colors cursor-pointer',
            theme === opt.mode
              ? 'bg-accent-soft text-accent-bright border border-accent/40'
              : 'text-fg-subtle hover:text-fg border border-transparent'
          )}
        >
          {opt.icon}
          {opt.label}
        </button>
      ))}
    </div>
  );
}
