import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'secondary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'sz-btn-crimson font-medium tracking-[0.01em]',
      secondary:
        'bg-surface-2 text-fg border border-border hover:bg-hover hover:border-border-strong shadow-[var(--sz-shadow-xs)]',
      outline:
        'bg-transparent text-fg border border-border-strong hover:bg-hover hover:border-fg-subtle',
      ghost:
        'bg-transparent text-fg-muted border border-transparent hover:bg-hover hover:text-fg',
      danger:
        'bg-missing-bg text-missing border border-missing-border hover:bg-missing/20',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      xs: 'h-7 px-2.5 text-[11.5px] gap-1.5 rounded-[3px]',
      sm: 'h-8 px-3 text-[12.5px] gap-1.5 rounded-[3px]',
      md: 'h-9 px-3.5 text-[13px] gap-2 rounded-[3px]',
      lg: 'h-10 px-5 text-[13.5px] gap-2 rounded-[3px]',
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap select-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
