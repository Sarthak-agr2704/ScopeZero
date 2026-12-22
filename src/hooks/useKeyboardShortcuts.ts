import { useEffect } from 'react';
import { useScopeZeroStore } from '../store/useScopeZeroStore';

export function useGlobalShortcuts(onEscapeFallback?: () => void) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;

      // Ctrl/Cmd + K -> Command Palette
      if (isMod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const open = useScopeZeroStore.getState().commandPaletteOpen;
        useScopeZeroStore.getState().setCommandPaletteOpen(!open);
        return;
      }

      // Escape -> Close topmost modal / drawer
      if (e.key === 'Escape') {
        const s = useScopeZeroStore.getState();
        if (s.commandPaletteOpen) {
          s.setCommandPaletteOpen(false);
        } else if (s.clientMessageModalOpen) {
          s.setClientMessageModalOpen(false);
        } else if (s.resetConfirmOpen) {
          s.setResetConfirmOpen(false);
        } else if (s.samplesModalOpen) {
          s.setSamplesModalOpen(false);
        } else if (s.settingsModalOpen) {
          s.setSettingsModalOpen(false);
        } else if (s.detailsDrawerOpen) {
          s.setDetailsDrawerOpen(false);
        } else if (onEscapeFallback) {
          onEscapeFallback();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEscapeFallback]);
}
