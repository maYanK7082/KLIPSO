/**
 * ERROR BOUNDARY COMPONENT
 * ========================
 * Catches JavaScript errors anywhere in child component tree
 * Prevents entire app from crashing
 * Displays fallback UI with error details
 * 
 * @see https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary
 */

import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    // Initialize error state
    this.state = { hasError: false, error: null };
  }

  /**
   * Static method called when error occurs
   * Updates state to render fallback UI
   */
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  /**
   * Lifecycle method for logging errors
   * Can send to error reporting service
   */
  componentDidCatch(error, errorInfo) {
    // Log error to console in development
    console.error('Error caught by boundary:', error, errorInfo);
    
    // TODO: Send to error reporting service (Sentry, etc.)
  }

  render() {
    if (this.state.hasError) {
      // Fallback UI when error occurs
      return (
        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg text-center">
          <div className="text-red-400 text-4xl mb-3">⚠️</div>
          <h3 className="text-red-400 font-medium mb-2">Something went wrong</h3>
          <p className="text-gray-400 text-sm mb-4">
            {this.state.error?.message || 'Failed to load component'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition text-sm"
          >
            Try Again
          </button>
        </div>
      );
    }

    // No error - render children normally
    return this.props.children;
  }
}

/**
 * Higher-order component wrapper for easy error boundary addition
 * @param {React.Component} Component - Component to wrap
 * @returns {React.Component} Wrapped component with error boundary
 */
export const withErrorBoundary = (Component) => (props) => (
  <ErrorBoundary>
    <Component {...props} />
  </ErrorBoundary>
);