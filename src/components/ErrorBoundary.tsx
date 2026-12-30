import { Component, type ErrorInfo, type ReactNode } from 'react';
import { parseFriendlyErrorMessage } from '../lib/firebase';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: parseFriendlyErrorMessage(error),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('GENOME render error:', error, info.componentStack);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F8F7] text-[#141918] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-[#E2E6E4] rounded-lg p-8">
            <h1 className="text-xl font-semibold tracking-tight">Something interrupted this view</h1>
            <p className="mt-2 text-sm text-[#4B5452] leading-relaxed">
              {this.state.message || 'An unexpected error occurred while displaying your journal.'}
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-4 py-2 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors cursor-pointer"
              >
                Reload journal
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
