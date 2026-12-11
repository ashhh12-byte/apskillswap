import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something went wrong while syncing with the database.';
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed.error) {
          friendly = parsed.error.includes('Quota exceeded')
            ? 'Daily Firestore free-tier quota exceeded. Quota resets at midnight Pacific time.'
            : parsed.error;
        }
      } catch {
        friendly = this.state.message;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f8f8f3] p-6 text-[#1d2925]">
          <div className="w-full max-w-md rounded-2xl border border-[#e3e7e0] bg-white p-7">
            <p className="text-xs font-semibold text-[#964234]">Application Error</p>
            <h1 className="mt-1 font-display text-xl font-bold text-[#173b32]">
              Unable to complete request
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5e6c63]">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#173b32] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245546] cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
