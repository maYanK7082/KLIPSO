/**
 * MAIN LAYOUT COMPONENT
 * =====================
 * Core layout manager for the entire editor
 * Handles:
 * - 3-panel resizable layout (left, center, right)
 * - Collapsible panels with localStorage persistence
 * - Timeline with vertical resize
 * - Responsive design for mobile
 * 
 * @param {Object} props - Component props
 * @param {ReactNode} props.leftPanel - Left panel component
 * @param {ReactNode} props.centerPanel - Center preview component
 * @param {ReactNode} props.rightPanel - Right panel component
 * @param {ReactNode} props.timeline - Timeline component
 */

import React, { useState, useEffect } from 'react';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useResize } from '../../../hooks/useResize';

export const MainLayout = ({ leftPanel, centerPanel, rightPanel, timeline }) => {
  // --------------------------------------------------------------------
  // 1. RESPONSIVE DETECTION
  // --------------------------------------------------------------------
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  // --------------------------------------------------------------------
  // 2. PANEL STATE WITH LOCALSTORAGE PERSISTENCE
  // --------------------------------------------------------------------
  /**
   * Load saved collapse states from localStorage
   * This provides persistent layout preferences across sessions
   */
  const [leftCollapsed, setLeftCollapsed] = useState(() => 
    JSON.parse(localStorage.getItem('leftCollapsed') || 'false')
  );
  const [rightCollapsed, setRightCollapsed] = useState(() => 
    JSON.parse(localStorage.getItem('rightCollapsed') || 'false')
  );
  
  /**
   * Store expanded widths separately from current widths
   * This allows us to remember the expanded size when collapsed
   */
  const [leftExpandedWidth, setLeftExpandedWidth] = useState(() => 
    parseInt(localStorage.getItem('leftWidth') || '320')
  );
  const [rightExpandedWidth, setRightExpandedWidth] = useState(() => 
    parseInt(localStorage.getItem('rightWidth') || '320')
  );
  
  /**
   * Current widths - may be collapsed values
   */
  const [leftWidth, setLeftWidth] = useState(leftCollapsed ? 60 : leftExpandedWidth);
  const [rightWidth, setRightWidth] = useState(rightCollapsed ? 60 : rightExpandedWidth);
  
  /**
   * Timeline height with localStorage persistence
   */
  const [timelineHeight, setTimelineHeight] = useState(() => 
    parseInt(localStorage.getItem('timelineHeight') || '240')
  );

  // --------------------------------------------------------------------
  // 3. PERSISTENCE EFFECT
  // --------------------------------------------------------------------
  /**
   * Save all layout preferences to localStorage whenever they change
   */
  useEffect(() => {
    localStorage.setItem('leftCollapsed', leftCollapsed);
    localStorage.setItem('rightCollapsed', rightCollapsed);
    localStorage.setItem('leftWidth', leftExpandedWidth);
    localStorage.setItem('rightWidth', rightExpandedWidth);
    localStorage.setItem('timelineHeight', timelineHeight);
  }, [leftCollapsed, rightCollapsed, leftExpandedWidth, rightExpandedWidth, timelineHeight]);

  // --------------------------------------------------------------------
  // 4. RESIZE HANDLERS
  // --------------------------------------------------------------------
  /**
   * Left panel resize handler
   * Uses useResize hook for all resize logic
   */
  const leftResize = useResize({
    initialSize: leftWidth,
    minSize: 200,
    maxSize: 600,
    direction: 'horizontal',
    position: 'right',
    onResizeEnd: (size) => {
      if (!leftCollapsed) {
        setLeftWidth(size);
        setLeftExpandedWidth(size);
      }
    }
  });

  /**
   * Right panel resize handler
   * Note: position: 'left' because handle is on left side
   */
  const rightResize = useResize({
    initialSize: rightWidth,
    minSize: 200,
    maxSize: 600,
    direction: 'horizontal',
    position: 'left',
    onResizeEnd: (size) => {
      if (!rightCollapsed) {
        setRightWidth(size);
        setRightExpandedWidth(size);
      }
    }
  });

  /**
   * Timeline resize handler (vertical)
   */
  const timelineResize = useResize({
    initialSize: timelineHeight,
    minSize: 150,
    maxSize: window.innerHeight * 0.7, // Max 70% of viewport
    direction: 'vertical',
    position: 'top',
    onResizeEnd: setTimelineHeight
  });

  // --------------------------------------------------------------------
  // 5. TOGGLE FUNCTIONS
  // --------------------------------------------------------------------
  /**
   * Toggle left panel collapse state
   * Switches between collapsed (60px) and expanded (saved width)
   */
  const toggleLeft = () => {
    if (leftCollapsed) {
      // Expand
      setLeftCollapsed(false);
      setLeftWidth(leftExpandedWidth);
    } else {
      // Collapse
      setLeftCollapsed(true);
      setLeftExpandedWidth(leftWidth); // Remember current width
      setLeftWidth(60); // Collapsed width
    }
  };

  /**
   * Toggle right panel collapse state
   */
  const toggleRight = () => {
    if (rightCollapsed) {
      // Expand
      setRightCollapsed(false);
      setRightWidth(rightExpandedWidth);
    } else {
      // Collapse
      setRightCollapsed(true);
      setRightExpandedWidth(rightWidth); // Remember current width
      setRightWidth(60); // Collapsed width
    }
  };

  // --------------------------------------------------------------------
  // 6. MOBILE LAYOUT
  // --------------------------------------------------------------------
  /**
   * Simplified layout for mobile devices
   * Stacked layout with fixed timeline height
   */
  if (isMobile) {
    return (
      <div className="h-full flex flex-col">
        {/* Center panel takes remaining space */}
        <div className="flex-1 min-h-0 p-2">
          {centerPanel}
        </div>
        {/* Timeline at bottom with fixed height */}
        <div className="h-48 flex-shrink-0 overflow-hidden">
          {timeline}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------
  // 7. DESKTOP LAYOUT
  // --------------------------------------------------------------------
  return (
    <div className="h-full flex flex-col">
      {/* Main row - 3 panels */}
      <div className="flex-1 flex min-h-0">
        
        {/* LEFT PANEL */}
        <div style={{ width: leftWidth }} className="h-full flex-shrink-0 relative transition-all duration-300">
          {/* Inject collapse props into panel component */}
          {React.cloneElement(leftPanel, { 
            collapsed: leftCollapsed, 
            onCollapse: toggleLeft 
          })}
          
          {/* Resize handle - only visible when expanded */}
          {!leftCollapsed && (
            <div
              onMouseDown={leftResize.handlers.onMouseDown}
              className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 z-10"
              title="Drag to resize"
            />
          )}
        </div>

        {/* CENTER PANEL - PREVIEW */}
        <div className="flex-1 min-w-0 h-full overflow-hidden">
          {centerPanel}
        </div>

        {/* RIGHT PANEL */}
        <div style={{ width: rightCollapsed ? 60 : rightWidth }} className="h-full flex-shrink-0 relative transition-all duration-300">
          {React.cloneElement(rightPanel, { 
            collapsed: rightCollapsed, 
            onCollapse: toggleRight,
            width: rightCollapsed ? 60 : rightWidth
          })}
          
          {/* Resize handle - on left side for right panel */}
          {!rightCollapsed && (
            <div
              onMouseDown={rightResize.handlers.onMouseDown}
              className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 z-10"
              title="Drag to resize"
            />
          )}
        </div>
      </div>

      {/* TIMELINE SECTION */}
      <div className="flex-shrink-0 relative">
        {/* Resize handle for timeline */}
        <div
          onMouseDown={timelineResize.handlers.onMouseDown}
          className="absolute -top-1 left-0 right-0 h-2 cursor-row-resize hover:bg-blue-500 z-10"
          title="Drag to resize timeline"
        />
        {/* Timeline container with dynamic height */}
        <div style={{ height: timelineHeight }} className="bg-surface rounded-lg mt-1 overflow-hidden">
          {timeline}
        </div>
      </div>
    </div>
  );
};