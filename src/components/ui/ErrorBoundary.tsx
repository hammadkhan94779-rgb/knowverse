import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallbackTitle?: string }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="empty-state" role="alert" style={{ margin: '1rem' }}>
          <div className="empty-state-icon">
            <AlertTriangle size={22} color="var(--error)" aria-hidden="true" />
          </div>
          <h2>{this.props.fallbackTitle ?? 'Something went wrong'}</h2>
          <p className="muted-text" style={{ maxWidth: '48ch' }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
          >
            <RotateCcw size={16} aria-hidden="true" />
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
