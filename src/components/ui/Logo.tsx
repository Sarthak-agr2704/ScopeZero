import { cn } from '../../utils/cn';

interface LogoProps {
  variant?: 'wordmark' | 'icon';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ScopeZeroLogo({ variant = 'wordmark', size = 'md', className }: LogoProps) {
  const iconSizes = { sm: 'w-6 h-6', md: 'w-7 h-7', lg: 'w-9 h-9' };
  const textSizes = { sm: 'text-[14px]', md: 'text-[16px]', lg: 'text-[20px]' };

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none shrink-0', className)}>
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSizes[size], 'shrink-0')}
        aria-hidden="true"
      >
        {/* Outer precision-cut hexagonal armour frame */}
        <polygon
          points="18,1.5 32.5,9.75 32.5,26.25 18,34.5 3.5,26.25 3.5,9.75"
          className="fill-[#101010] stroke-[#3D3D3D]"
          strokeWidth="1.2"
        />
        {/* Inner crimson seam */}
        <polygon
          points="18,4.2 30.1,11.1 30.1,24.9 18,31.8 5.9,24.9 5.9,11.1"
          className="fill-[#080808] stroke-[#E50914]"
          strokeWidth="1.15"
          strokeOpacity="0.85"
        />
        {/* Stylized angular zero */}
        <polygon
          points="18,9.2 24.4,12.9 24.4,23.1 18,26.8 11.6,23.1 11.6,12.9"
          className="stroke-[#F1F1F1]"
          strokeWidth="2"
          fill="none"
        />
        {/* Central targeting ticks */}
        <line x1="18" y1="6.2" x2="18" y2="9.3" className="stroke-[#FF2636]" strokeWidth="1.5" />
        <line x1="18" y1="26.7" x2="18" y2="29.8" className="stroke-[#FF2636]" strokeWidth="1.5" />
        <line x1="8.8" y1="18" x2="11.7" y2="18" className="stroke-[#777777]" strokeWidth="1.2" />
        <line x1="24.3" y1="18" x2="27.2" y2="18" className="stroke-[#777777]" strokeWidth="1.2" />
        {/* Core crimson hex reticle */}
        <polygon
          points="18,15.6 20.1,16.8 20.1,19.2 18,20.4 15.9,19.2 15.9,16.8"
          className="fill-[#E50914]"
        />
      </svg>

      {variant === 'wordmark' && (
        <span
          className={cn(
            'font-display font-semibold tracking-[0.04em] uppercase text-fg leading-none',
            textSizes[size]
          )}
        >
          Scope<span className="text-accent">Zero</span>
        </span>
      )}
    </span>
  );
}
