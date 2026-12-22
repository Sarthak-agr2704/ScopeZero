import { useEffect } from 'react';
import { useScopeZeroStore } from '../store/useScopeZeroStore';

export function useThemeSync() {
  const theme = useScopeZeroStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
      const isDark = theme === 'dark' || (theme === 'system' && systemDark);
      root.classList.toggle('dark', isDark);
    };

    apply();

    if (theme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => apply();
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, [theme]);
}
