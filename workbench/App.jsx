/**
 * APP ROOT COMPONENT
 * ==================
 * Main application wrapper with:
 * - Error Boundary for crash protection
 * - Context Providers for state management
 * - Lazy loading with Suspense
 * 
 * @performance Optimizations:
 * - Lazy loading for EditorPage
 * - Suspense fallback with loading spinner
 * - Error boundary for graceful failure
 */

import React, { lazy, Suspense } from 'react';
import { EditorProvider } from './context/EditorContext';
import { TimelineProvider } from './context/TimelineContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// Lazy load main editor page
// This reduces initial bundle size
const EditorPage = lazy(() => import('./pages/EditorPage'));

function App() {
  return (
    // Top-level error boundary catches any unhandled errors
    <ErrorBoundary>
      {/* Global app state */}
      <EditorProvider>
        {/* Timeline-specific state with undo/redo */}
        <TimelineProvider>
          
          {/* Suspense for lazy loading */}
          <Suspense fallback={
            <div className="h-screen flex items-center justify-center bg-background">
              <LoadingSpinner size="lg" />
            </div>
          }>
            <EditorPage />
          </Suspense>
          
        </TimelineProvider>
      </EditorProvider>
    </ErrorBoundary>
  );
}

export default App;