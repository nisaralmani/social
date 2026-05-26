'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error inside boundary:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (typeof window !== 'undefined') {
      window.location.href = '/dashboard';
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white border border-zinc-200 shadow-md rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="p-3.5 bg-red-50 text-red-650 rounded-full">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <h2 className="text-lg font-bold text-zinc-900">Something went wrong</h2>
            <p className="text-xs text-zinc-500 leading-normal">
              An unexpected error occurred in your application session. 
              {this.state.error?.message && (
                <code className="block mt-2 p-2 bg-zinc-100 rounded text-[10px] text-red-600 font-mono break-all">
                  {this.state.error.message}
                </code>
              )}
            </p>
            <Button onClick={this.handleReset} className="w-full bg-zinc-950 hover:bg-zinc-900 text-white mt-2">
              Return to Safety
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
