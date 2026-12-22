import { cn } from '../../utils/cn';
import type { Obligation, Priority, RequirementStatus } from '../../types/analysis';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'accent' | 'confirmed' | 'unclear' | 'missing' | 'outline';
  className?: string;
}

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    neutral: 'bg-surface-2 text-fg-muted border-border',
    accent: 'bg-accent-soft text-accent-bright border-accent/35',
    confirmed: 'bg-confirmed-bg text-confirmed border-confirmed-border',
    unclear: 'bg-unclear-bg text-unclear border-unclear-border',
    missing: 'bg-missing-bg text-missing border-missing-border',
    outline: 'bg-transparent text-fg-muted border-border',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] border px-1.5 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.04em] leading-3.5 whitespace-nowrap',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: RequirementStatus; className?: string }) {
  const labels: Record<RequirementStatus, string> = {
    confirmed: 'Confirmed',
    unclear: 'Unclear',
    missing: 'Missing',
  };
  const barColors: Record<RequirementStatus, string> = {
    confirmed: 'bg-confirmed',
    unclear: 'bg-unclear',
    missing: 'bg-missing',
  };

  return (
    <Badge variant={status} className={className}>
      <span className={cn('h-1.5 w-1.5 rotate-45 shrink-0', barColors[status])} aria-hidden="true" />
      {labels[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const styles: Record<Priority, BadgeProps['variant']> = {
    high: 'missing',
    medium: 'unclear',
    low: 'neutral',
  };
  const labels: Record<Priority, string> = {
    high: 'High',
    medium: 'Med',
    low: 'Low',
  };

  return (
    <Badge variant={styles[priority]} className={className}>
      {labels[priority]}
    </Badge>
  );
}

export function ObligationBadge({ obligation }: { obligation: Obligation }) {
  if (obligation === 'unspecified') return null;
  const map: Record<Exclude<Obligation, 'unspecified'>, { label: string; variant: BadgeProps['variant'] }> = {
    mandatory: { label: 'Mandatory', variant: 'outline' },
    optional: { label: 'Optional', variant: 'accent' },
    excluded: { label: 'Excluded', variant: 'neutral' },
  };
  const entry = map[obligation];
  return (
    <Badge variant={entry.variant} className={obligation === 'excluded' ? 'line-through opacity-80' : undefined}>
      {entry.label}
    </Badge>
  );
}
