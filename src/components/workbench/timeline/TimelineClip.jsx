/**
 * TIMELINE CLIP COMPONENT
 * =======================
 * Represents a single clip on the timeline with full interaction capabilities:
 * - Drag to move (within track or between tracks)
 * - Resize from edges (trim)
 * - Split at playhead
 * - Delete
 * - Hover controls overlay
 * 
 * @performance Optimizations:
 * - useRef for DOM access
 * - Event listener cleanup
 * - Conditional rendering of controls
 * - useCallback for event handlers
 */

import React, { useRef, useState, useCallback } from 'react';
import { useTimeline } from '../../../context/TimelineContext';

export const TimelineClip = ({ clip, track, zoom }) => {
  // --------------------------------------------------------------------
  // 1. HOOKS AND STATE
  // --------------------------------------------------------------------
  const { state, updateClip, removeClip, moveClip, setDragging, setResizing } = useTimeline();
  const clipRef = useRef(null);
  
  // UI state
  const [isHovered, setIsHovered] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  // --------------------------------------------------------------------
  // 2. UTILITY FUNCTIONS
  // --------------------------------------------------------------------
  /**
   * Get clip color based on track type
   * @returns {string} Tailwind gradient classes
   */
  const getClipColor = useCallback(() => {
    if (track.type === 'video') {
      return 'bg-gradient-to-r from-blue-600 to-blue-500 border-blue-400';
    }
    return 'bg-gradient-to-r from-green-600 to-green-500 border-green-400';
  }, [track.type]);

  // --------------------------------------------------------------------
  // 3. DELETE HANDLER
  // --------------------------------------------------------------------
  const handleDelete = useCallback((e) => {
    e.stopPropagation(); // Prevent triggering parent events
    
    // Confirm deletion (user-friendly)
    if (window.confirm(`Delete "${clip.name}"?`)) {
      removeClip(clip.id);
    }
  }, [clip.id, clip.name, removeClip]);

  // --------------------------------------------------------------------
  // 4. DRAG HANDLERS (COMPLEX INTERACTION)
  // --------------------------------------------------------------------
  /**
   * Handle start of drag operation
   * Sets up mousemove and mouseup listeners for smooth dragging
   */
  const handleDragStart = useCallback((e) => {
    e.stopPropagation();
    setDragging(true);
    
    // Store initial positions
    const startX = e.clientX;
    const startY = e.clientY;
    const startTime = clip.start;
    const startTrackId = track.id;
    
    // Calculate offset within clip for smooth dragging
    const rect = clipRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    setDragOffset(offsetX);

    /**
     * Handle mouse movement during drag
     * Updates clip position in real-time
     */
    const handleDragMove = (e) => {
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      // Calculate new time based on horizontal movement
      const trackWidth = clipRef.current.parentElement.offsetWidth;
      const timeDelta = (deltaX / trackWidth) * state.duration * (1 / zoom);
      const newStart = Math.max(0, Math.min(
        state.duration - clip.duration,
        startTime + timeDelta
      ));
      
      // Detect target track based on vertical position
      const tracks = document.querySelectorAll('[data-track-id]');
      let targetTrackId = startTrackId;
      
      for (let i = 0; i < tracks.length; i++) {
        const rect = tracks[i].getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          targetTrackId = tracks[i].dataset.trackId;
          break;
        }
      }
      
      // Provide visual feedback for track change
      if (targetTrackId !== startTrackId) {
        clipRef.current.style.opacity = '0.6';
      } else {
        clipRef.current.style.opacity = '1';
        // Update position in real-time for same track
        updateClip(clip.id, { start: newStart });
      }
    };

    /**
     * Handle end of drag operation
     * Finalizes clip position and cleans up listeners
     */
    const handleDragEnd = (e) => {
      setDragging(false);
      clipRef.current.style.opacity = '1';
      
      // Calculate final position
      const deltaX = e.clientX - startX;
      const trackWidth = clipRef.current.parentElement.offsetWidth;
      const timeDelta = (deltaX / trackWidth) * state.duration * (1 / zoom);
      const newStart = Math.max(0, Math.min(
        state.duration - clip.duration,
        startTime + timeDelta
      ));
      
      // Find final target track
      const tracks = document.querySelectorAll('[data-track-id]');
      let targetTrackId = startTrackId;
      
      for (let i = 0; i < tracks.length; i++) {
        const rect = tracks[i].getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          targetTrackId = tracks[i].dataset.trackId;
          break;
        }
      }
      
      // Execute move if track changed, otherwise update position
      if (targetTrackId !== startTrackId) {
        moveClip(clip.id, targetTrackId, newStart);
      } else {
        updateClip(clip.id, { start: newStart });
      }
      
      // Clean up listeners
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
    };

    // Add temporary listeners
    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragEnd);
  }, [clip, track.id, state.duration, zoom, setDragging, updateClip, moveClip]);

  // --------------------------------------------------------------------
  // 5. RESIZE HANDLERS
  // --------------------------------------------------------------------
  /**
   * Handle start of resize operation (trimming)
   * @param {Object} e - Mouse event
   * @param {string} edge - 'left' or 'right' edge being dragged
   */
  const handleResizeStart = useCallback((e, edge) => {
    e.stopPropagation();
    setResizing(true);
    
    const startX = e.clientX;
    const startDuration = clip.duration;
    const startStart = clip.start;

    /**
     * Handle mouse movement during resize
     * Updates clip duration in real-time
     */
    const handleResizeMove = (e) => {
      const deltaX = e.clientX - startX;
      const trackWidth = clipRef.current.parentElement.offsetWidth;
      const timeDelta = (deltaX / trackWidth) * state.duration * (1 / zoom);

      if (edge === 'right') {
        // Resizing right edge - change duration only
        // FIX: Allow full duration up to source length (no arbitrary cap)
        const maxDuration = (clip.sourceEnd || 9999) - clip.sourceStart;
        const newDuration = Math.max(0.5, Math.min(
          maxDuration,
          startDuration + timeDelta
        ));
        updateClip(clip.id, { duration: newDuration });
      } else {
        // Resizing left edge - change start and duration
        // FIX: Allow full duration up to source length
        const maxDuration = (clip.sourceEnd || 9999) - clip.sourceStart;
        const newDuration = Math.max(0.5, Math.min(
          maxDuration,
          startDuration - timeDelta
        ));
        const newStart = Math.max(0, startStart + timeDelta);
        updateClip(clip.id, { start: newStart, duration: newDuration });
      }
    };

    /**
     * Handle end of resize operation
     */
    const handleResizeEnd = () => {
      setResizing(false);
      window.removeEventListener('mousemove', handleResizeMove);
      window.removeEventListener('mouseup', handleResizeEnd);
    };

    window.addEventListener('mousemove', handleResizeMove);
    window.addEventListener('mouseup', handleResizeEnd);
  }, [clip, state.duration, zoom, setResizing, updateClip]);

  // --------------------------------------------------------------------
  // 6. TRIM HANDLERS (Alternative trim via prompt)
  // --------------------------------------------------------------------
  const handleTrimStart = useCallback((e) => {
    e.stopPropagation();
    const newStart = window.prompt('Enter new start time (seconds):', clip.start.toFixed(1));
    if (newStart && !isNaN(newStart)) {
      const start = parseFloat(newStart);
      const duration = clip.duration - (start - clip.start);
      if (duration >= 0.5) {
        updateClip(clip.id, { start, duration });
      }
    }
  }, [clip, updateClip]);

  const handleTrimEnd = useCallback((e) => {
    e.stopPropagation();
    const newEnd = window.prompt('Enter new end time (seconds):', (clip.start + clip.duration).toFixed(1));
    if (newEnd && !isNaN(newEnd)) {
      const duration = parseFloat(newEnd) - clip.start;
      if (duration >= 0.5) {
        updateClip(clip.id, { duration });
      }
    }
  }, [clip, updateClip]);

  // --------------------------------------------------------------------
  // 7. SPLIT HANDLER
  // --------------------------------------------------------------------
  /**
   * Split clip at current playhead position
   * Creates new clip and dispatches event for parent to handle
   */
  const handleSplit = useCallback((e) => {
    e.stopPropagation();
    const splitTime = state.currentTime;
    
    // Check if playhead is within this clip
    if (splitTime > clip.start && splitTime < clip.start + clip.duration) {
      // Create new clip (second half)
      const newClip = {
        ...clip,
        id: crypto.randomUUID(),
        start: splitTime,
        duration: clip.duration - (splitTime - clip.start)
      };
      
      // Trim current clip (first half)
      updateClip(clip.id, { duration: splitTime - clip.start });
      
      // Dispatch custom event for parent to add new clip
      const event = new CustomEvent('splitClip', { 
        detail: { trackId: track.id, clip: newClip } 
      });
      window.dispatchEvent(event);
    }
  }, [clip, track.id, state.currentTime, updateClip]);

  // --------------------------------------------------------------------
  // 8. RENDER
  // --------------------------------------------------------------------
  return (
    <div
      ref={clipRef}
      className={`absolute h-10 top-1/2 -translate-y-1/2 rounded-lg cursor-move group ${getClipColor()}`}
      style={{
        // Position and size based on timeline duration and zoom
        left: `${(clip.start / state.duration) * 100 * zoom}%`,
        width: `${(clip.duration / state.duration) * 100 * zoom}%`,
        minWidth: '40px', // Minimum visible size
        opacity: track.locked ? 0.5 : 1,
        pointerEvents: track.locked ? 'none' : 'auto'
      }}
      onMouseEnter={() => {
        setIsHovered(true);
        setShowControls(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowControls(false);
      }}
      onMouseDown={handleDragStart}
      data-clip-id={clip.id}
      data-track-id={track.id}
    >
      {/* Clip Content */}
      <div className="px-2 py-1 text-xs truncate flex items-center gap-1 h-full">
        <span>{track.type === 'video' ? '🎬' : '🎵'}</span>
        <span className="truncate">{clip.name}</span>
        <span className="ml-auto text-white/70 text-[10px]">
          {clip.start.toFixed(1)}s - {(clip.start + clip.duration).toFixed(1)}s
        </span>
      </div>

      {/* Hover Controls - Appears above clip */}
      {showControls && !track.locked && (
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-surface rounded-lg shadow-lg border border-white/10 flex gap-1 p-1 z-50">
          <button
            onClick={handleTrimStart}
            className="p-1 hover:bg-white/10 rounded text-xs"
            title="Trim start"
          >
            ←
          </button>
          <button
            onClick={handleSplit}
            className="p-1 hover:bg-white/10 rounded text-xs"
            title="Split at playhead"
          >
            ✂️
          </button>
          <button
            onClick={handleTrimEnd}
            className="p-1 hover:bg-white/10 rounded text-xs"
            title="Trim end"
          >
            →
          </button>
          <button
            onClick={handleDelete}
            className="p-1 hover:bg-red-500/20 text-red-400 rounded text-xs"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      )}

      {/* Resize Handles - Visible on hover or during resize */}
      {(isHovered || state.isResizing) && (
        <>
          {/* Left resize handle */}
          <div
            className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30 rounded-l-lg"
            onMouseDown={(e) => handleResizeStart(e, 'left')}
          />
          {/* Right resize handle */}
          <div
            className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30 rounded-r-lg"
            onMouseDown={(e) => handleResizeStart(e, 'right')}
          />
        </>
      )}
    </div>
  );
};