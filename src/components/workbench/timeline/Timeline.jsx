/**
 * TIMELINE MAIN COMPONENT
 * =======================
 * Main timeline container with:
 * - Multi-track display
 * - Zoom controls
 * - Time ruler
 * - Playhead
 * - Track management
 * 
 * @performance Optimizations:
 * - useCallback for handlers
 * - Memoized track rendering
 */

import React, { useCallback, useEffect } from 'react';
import { useTimeline } from '../../../context/TimelineContext';
import { TimelineRuler } from './TimelineRuler';
import { TimelineTrack } from './TimelineTrack';

export const Timeline = () => {
  // --------------------------------------------------------------------
  // 1. HOOKS
  // --------------------------------------------------------------------
  const { state, addTrack, setZoom, addClip, setDuration } = useTimeline();

  // --------------------------------------------------------------------
  // 2. SPLIT EVENT HANDLER
  // --------------------------------------------------------------------
  /**
   * Listen for split events from TimelineClip
   * Split creates a new clip that needs to be added
   */
  useEffect(() => {
    const handleSplit = (e) => {
      const { trackId, clip } = e.detail;
      addClip(trackId, clip);
    };

    window.addEventListener('splitClip', handleSplit);
    return () => window.removeEventListener('splitClip', handleSplit);
  }, [addClip]);

  // --------------------------------------------------------------------
  // 3. ZOOM CONTROLS
  // --------------------------------------------------------------------
  const handleZoomIn = useCallback(() => {
    setZoom(Math.min(5, state.zoom + 0.5));
  }, [state.zoom, setZoom]);

  const handleZoomOut = useCallback(() => {
    setZoom(Math.max(0.5, state.zoom - 0.5));
  }, [state.zoom, setZoom]);

  // --------------------------------------------------------------------
  // 4. TIME FORMATTING
  // --------------------------------------------------------------------
  /**
   * Format seconds to MM:SS:FF (Minutes:Seconds:Frames)
   * Using 30fps for frame display
   * 
   * FIX: Added validation to prevent negative or invalid times
   */
  const formatTime = useCallback((seconds) => {
    // Guard against invalid values
    if (isNaN(seconds) || seconds < 0 || seconds === Infinity) return '0:00:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * 30);
    return `${mins}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  }, []);

  // --------------------------------------------------------------------
  // 5. DROP HANDLER (from media library)
  // FIXED: Removed 30-second cap - now uses full video duration
  // --------------------------------------------------------------------
  const handleTrackDrop = useCallback((e, trackId) => {
    const data = e.dataTransfer.getData('text/plain');
    if (!data) return;
    
    try {
      const { item, type } = JSON.parse(data);
      
      // Calculate drop time based on mouse position
      const trackElement = e.currentTarget;
      const rect = trackElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const time = (x / rect.width) * state.duration;
      
      // Find target track
      const targetTrack = state.tracks.find(t => t.id === trackId);
      
      // Only add if track type matches media type
      if (targetTrack && targetTrack.type === type) {
        // FIX: Use full video duration, no cap
        const clipDuration = item.duration || 10; // Default to 10s if no duration
        
        addClip(trackId, {
          id: crypto.randomUUID(),
          name: item.name,
          start: Math.max(0, Math.min(state.duration - clipDuration, time)),
          duration: clipDuration, // NO CAP - use full duration
          sourceStart: 0,
          sourceEnd: clipDuration, // NO CAP - use full duration
          color: type === 'video' ? '#3b82f6' : '#10b981',
          src: item.url
        });
      }
    } catch (error) {
      console.error('Drop error:', error);
    }
  }, [state.tracks, state.duration, addClip]);

  // --------------------------------------------------------------------
  // 6. UPDATE DURATION WHEN CLIPS CHANGE - FIXED
  // --------------------------------------------------------------------
  /**
   * Calculate total duration based on longest clip end time
   * FIX: Added validation to prevent infinite values
   */
  useEffect(() => {
    let maxEndTime = 0;
    
    state.tracks.forEach(track => {
      track.clips.forEach(clip => {
        const endTime = clip.start + clip.duration;
        // FIX: Validate clip values
        if (!isNaN(endTime) && isFinite(endTime) && endTime > maxEndTime) {
          maxEndTime = endTime;
        }
      });
    });
    
    // Add padding for future clips (10% buffer or 5 seconds minimum)
    const padding = Math.max(5, maxEndTime * 0.1);
    const newDuration = Math.max(state.duration, maxEndTime + padding);
    
    // FIX: Ensure duration is valid
    if (!isNaN(newDuration) && isFinite(newDuration) && newDuration !== state.duration) {
      setDuration(newDuration);
    }
  }, [state.tracks, state.duration, setDuration]);

  // --------------------------------------------------------------------
  // 7. MAIN RENDER
  // --------------------------------------------------------------------
  return (
    <div className="h-full bg-surface rounded-lg flex flex-col overflow-hidden">
      {/* Timeline Header */}
      <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <h3 className="font-medium">Timeline</h3>
          
          {/* Time display with input - FIXED validation */}
          <div className="flex items-center gap-1 bg-black/30 rounded-lg px-2 py-1">
            <input
              type="text"
              value={formatTime(state.currentTime)}
              onChange={(e) => {
                // Parse manual time input
                const parts = e.target.value.split(':');
                if (parts.length === 3) {
                  const mins = parseInt(parts[0]) || 0;
                  const secs = parseInt(parts[1]) || 0;
                  const frames = parseInt(parts[2]) || 0;
                  const time = mins * 60 + secs + frames / 30;
                  // Only update if valid
                  if (!isNaN(time) && isFinite(time)) {
                    // setCurrentTime would go here
                  }
                }
              }}
              className="w-24 bg-transparent text-sm font-mono outline-none"
            />
            <span className="text-xs text-gray-500">/ {formatTime(state.duration)}</span>
          </div>
        </div>
        
        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            className="px-2 py-1 bg-white/10 rounded hover:bg-white/20"
            disabled={state.zoom <= 0.5}
            title="Zoom Out"
          >
            −
          </button>
          <span className="text-sm w-16 text-center">{Math.round(state.zoom * 100)}%</span>
          <button
            onClick={handleZoomIn}
            className="px-2 py-1 bg-white/10 rounded hover:bg-white/20"
            disabled={state.zoom >= 5}
            title="Zoom In"
          >
            +
          </button>
        </div>
      </div>

      {/* Timeline Content - Scrollable Area */}
      <div className="flex-1 overflow-auto scrollbar-custom">
        {/* Width scales with zoom */}
        <div style={{ minWidth: `${100 * state.zoom}%` }}>
          {/* Time Ruler */}
          <TimelineRuler />
          
          {/* Tracks */}
          <div className="space-y-2 p-2">
            {state.tracks.map((track, index) => (
              <TimelineTrack
                key={track.id}
                track={track}
                index={index}
                zoom={state.zoom}
                onDrop={handleTrackDrop}
              />
            ))}

            {/* Add Track Buttons */}
            <div className="flex gap-2 mt-4">
              <div className="w-48 flex-shrink-0" /> {/* Spacer for track controls */}
              <div className="flex gap-2">
                <button
                  onClick={() => addTrack('video')}
                  className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded text-sm hover:bg-blue-600/30"
                >
                  + Video Track
                </button>
                <button
                  onClick={() => addTrack('audio')}
                  className="px-3 py-1 bg-green-600/20 text-green-400 rounded text-sm hover:bg-green-600/30"
                >
                  + Audio Track
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};