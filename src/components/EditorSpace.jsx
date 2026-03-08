/**
 * EDITOR SPACE - Workbench Integration Wrapper
 * =============================================
 * Replaces the old monolithic editor with the new modular workbench editor.
 * Wraps EditorPage with required context providers (EditorProvider, TimelineProvider)
 * and ErrorBoundary for crash protection.
 * 
 * @param {Object} props
 * @param {Function} props.setCurrentView - Function to navigate back to landing page
 */

import React, { lazy, Suspense } from 'react';
import { EditorProvider } from '../context/EditorContext';
import { TimelineProvider } from '../context/TimelineContext';
import { ErrorBoundary } from './workbench/common/ErrorBoundary';
import { LoadingSpinner } from './workbench/common/LoadingSpinner';

// Lazy load the editor page for better initial load performance
const EditorPage = lazy(() => import('../pages/EditorPage'));

const EditorSpace = ({ setCurrentView }) => {
  return (
    <ErrorBoundary>
      <EditorProvider>
        <TimelineProvider>
          <Suspense fallback={
            <div className="h-screen flex items-center justify-center bg-background">
              <LoadingSpinner size="lg" />
            </div>
          }>
            <EditorPage onBackToHome={() => setCurrentView('landing')} />
          </Suspense>
        </TimelineProvider>
      </EditorProvider>
    </ErrorBoundary>
  );
};

export default EditorSpace;