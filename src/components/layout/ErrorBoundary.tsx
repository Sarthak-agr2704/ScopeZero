import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg p-6 text-center sz-hex-subtle">
          <div className="max-w-md rounded-[4px] border border-border-strong bg-surface p-6 space-y-3 sz-seam-top shadow-[var(--sz-shadow-md)]">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent">
              Runtime Fault
            </p>
            <h1 className="font-display text-[20px] font-semibold text-fg">
              Something went wrong
            </h1>
            <p className="text-[13px] text-fg-muted leading-relaxed">{this.state.message}</p>
            <div className="pt-2">
              <Button
                variant="primary"
                size="sm"
                className="sz-cut-sm"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.hash = '#/';
                }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
