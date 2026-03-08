/**
 * TIMELINE RULER COMPONENT
 * ========================
 * Displays time markers and playhead
 * Allows clicking to set current time
 * 
 * @param {Object} props
 * @param {number} props.height - Ruler height in pixels
 */

import React, { useRef } from 'react';
import { useTimeline } from '../../../context/TimelineContext';

export const TimelineRuler = ({ height = 30 }) => {
  // --------------------------------------------------------------------
  // 1. HOOKS
  // --------------------------------------------------------------------
  const { state, setCurrentTime } = useTimeline();
  const rulerRef = useRef(null);

  // --------------------------------------------------------------------
  // 2. TIME FORMATTING
  // --------------------------------------------------------------------
  /**
   * Format seconds to MM:SS:FF (30fps frame display)
   */
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * 30);
    return `${mins}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  };

  // --------------------------------------------------------------------
  // 3. CLICK HANDLER - Seek to clicked position
  // --------------------------------------------------------------------
  const handleRulerClick = (e) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = (x / rect.width) * state.duration;
    setCurrentTime(time);
  };

  // --------------------------------------------------------------------
  // 4. MARKER GENERATION
  // --------------------------------------------------------------------
  /**
   * Generate time markers based on timeline duration
   * Adjusts step size for readability
   */
  const getMarkers = () => {
    const markers = [];
    let step = 1; // Default 1 second
    
    // Adjust step based on duration to avoid overcrowding
    if (state.duration > 120) step = 10;
    else if (state.duration > 60) step = 5;
    else if (state.duration > 30) step = 2;
    else step = 1;
    
    for (let i = 0; i <= state.duration; i += step) {
      markers.push(i);
    }
    return markers;
  };

  // --------------------------------------------------------------------
  // 5. RENDER
  // --------------------------------------------------------------------
  return (
    <div
      ref={rulerRef}
      className="sticky top-0 z-20 bg-surface border-b border-white/10"
      style={{ height }}
      onClick={handleRulerClick}
    >
      {/* Ruler content - width scales with zoom */}
      <div className="relative h-full" style={{ width: `${100 * state.zoom}%` }}>
        {/* Time markers */}
        {getMarkers().map((time, i) => (
          <div
            key={i}
            className="absolute flex flex-col items-center"
            style={{
              left: `${(time / state.duration) * 100}%`,
              transform: 'translateX(-50%)'
            }}
          >
            {/* Tick mark */}
            <div className={`h-2 w-px ${time % 5 === 0 ? 'bg-gray-400' : 'bg-gray-600'}`} />
            {/* Time label (only for 5-second intervals) */}
            {time % 5 === 0 && (
              <span className="text-[10px] text-gray-400 mt-1 whitespace-nowrap">
                {formatTime(time)}
              </span>
            )}
          </div>
        ))}

        {/* Playhead */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-30 pointer-events-none"
          style={{
            left: `${(state.currentTime / state.duration) * 100}%`,
            transform: 'translateX(-50%)'
          }}
        >
          {/* Playhead handle */}
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full" />
        </div>
      </div>
    </div>
  );
};