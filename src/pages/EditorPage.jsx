/**
 * EDITOR PAGE COMPONENT
 * =====================
 * Main editor layout with keyboard shortcuts
 * Assembles all major components:
 * - Navbar
 * - MainLayout with panels
 * - Timeline
 * 
 * Keyboard Shortcuts:
 * - Ctrl+Z: Undo
 * - Ctrl+Shift+Z / Ctrl+Y: Redo
 * - Delete/Backspace: Delete selected clips
 */

import React, { useEffect } from 'react';
import { MainLayout } from '../components/workbench/layout/MainLayout';
import { LeftPanel } from '../components/workbench/panels/LeftPanel';
import { RightPanel } from '../components/workbench/panels/RightPanel';
import { VideoPreview } from '../components/workbench/preview/VideoPreview';
import { Timeline } from '../components/workbench/timeline/Timeline';
import Navbar from '../components/workbench/Navbar';
import { useTimeline } from '../context/TimelineContext';

export default function EditorPage({ onBackToHome }) {
  // --------------------------------------------------------------------
  // 1. HOOKS
  // --------------------------------------------------------------------
  const { 
    state: timelineState, 
    undo, 
    redo, 
    canUndo, 
    canRedo, 
    removeClip 
  } = useTimeline();

  // --------------------------------------------------------------------
  // 2. KEYBOARD SHORTCUTS
  // --------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger shortcuts when typing in inputs
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        return;
      }

      // Undo: Ctrl+Z (or Cmd+Z on Mac)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo()) undo();
      }
      
      // Redo: Ctrl+Shift+Z or Ctrl+Y
      if (((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z') || 
          ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y')) {
        e.preventDefault();
        if (canRedo()) redo();
      }
      
      // Delete selected clips: Delete or Backspace
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (timelineState.selectedClips.length > 0) {
          e.preventDefault();
          // Remove each selected clip
          timelineState.selectedClips.forEach(clipId => {
            removeClip(clipId);
          });
        }
      }
    };

    // Add event listener
    window.addEventListener('keydown', handleKeyDown);
    
    // Cleanup
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, canUndo, canRedo, removeClip, timelineState.selectedClips]);

  // --------------------------------------------------------------------
  // 3. RENDER
  // --------------------------------------------------------------------
  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar onBackToHome={onBackToHome} />
      <MainLayout
        leftPanel={<LeftPanel />}
        centerPanel={<VideoPreview />}
        rightPanel={<RightPanel />}
        timeline={<Timeline />}
      />
    </div>
  );
}
