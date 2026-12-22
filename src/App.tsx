import { Suspense, lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Landing from './pages/Landing';
import { ToastContainer } from './components/ui/ToastContainer';
import { CommandPalette } from './components/workspace/CommandPalette';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { useThemeSync } from './hooks/useTheme';
import { useGlobalShortcuts } from './hooks/useKeyboardShortcuts';

// Lazy-load secondary & workspace routes to keep initial landing bundle compact
const Workspace = lazy(() => import('./pages/Workspace'));
const Methodology = lazy(() => import('./pages/Methodology'));
const Privacy = lazy(() => import('./pages/Privacy'));

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-fg-muted text-[13px]">
      Loading ScopeZero...
    </div>
  );
}

function AppShell() {
  useThemeSync();
  useGlobalShortcuts();

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/workspace" element={<Workspace />} />
            <Route path="/methodology" element={<Methodology />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <CommandPalette />
        <ToastContainer />
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  );
}
