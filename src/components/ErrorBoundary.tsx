import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static sanitizeUserMessage(rawMessage: string): string {
    const trimmed = (rawMessage || '').trim();
    if (!trimmed) {
      return 'An unexpected application error occurred.';
    }
    const looksLikeInternalJson =
      trimmed.startsWith('{') &&
      (trimmed.includes('operationType') || trimmed.includes('authInfo') || trimmed.includes('providerInfo'));
    const containsSensitivePattern =
      /AIza[0-9A-Za-z_-]{20,}|Bearer\s+[A-Za-z0-9._-]+|firebase-applet-config/i.test(trimmed);

    if (looksLikeInternalJson || containsSensitivePattern) {
      return 'We encountered a temporary workspace permissions or connection issue. Please reload or sign in again.';
    }
    return trimmed.length > 220
      ? 'We encountered a temporary workspace issue. Please reload to continue.'
      : trimmed;
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: ErrorBoundary.sanitizeUserMessage(error.message || ''),
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ManaLearn ErrorBoundary:', error.name, info.componentStack ? '(layout captured)' : '');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
          <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Something interrupted your learning session
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 break-words">
              {this.state.errorMessage}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
