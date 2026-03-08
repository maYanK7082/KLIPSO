/**
 * TIMELINE TRACK COMPONENT
 * ========================
 * Represents a single track in the timeline:
 * - Displays track controls (mute, lock, solo)
 * - Contains clips
 * - Drop zone for media
 * 
 * @param {Object} props
 * @param {Object} props.track - Track data
 * @param {number} props.index - Track index
 * @param {number} props.zoom - Current zoom level
 * @param {Function} props.onDrop - Drop handler
 */

import React from 'react';
import { TimelineClip } from './TimelineClip';
import { useTimeline } from '../../../context/TimelineContext';

export const TimelineTrack = ({ track, index, zoom, onDrop }) => {
  const { state, updateTrack } = useTimeline();

  // --------------------------------------------------------------------
  // 1. DROP ZONE HANDLERS
  // --------------------------------------------------------------------
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    onDrop?.(e, track.id);
  };

  // --------------------------------------------------------------------
  // 2. TRACK CONTROL HANDLERS
  // --------------------------------------------------------------------
  const toggleMute = () => {
    updateTrack({ ...track, muted: !track.muted });
  };

  const toggleLock = () => {
    updateTrack({ ...track, locked: !track.locked });
  };

  // --------------------------------------------------------------------
  // 3. RENDER
  // --------------------------------------------------------------------
  return (
    <div className="flex gap-2 group">
      {/* Track Controls */}
      <div className="w-48 flex-shrink-0 bg-surface-light/30 rounded-lg p-2 flex items-center gap-2">
        {/* Track type indicator */}
        <div className={`w-2 h-2 rounded-full ${track.type === 'video' ? 'bg-blue-500' : 'bg-green-500'}`} />
        
        {/* Track name */}
        <span className="text-sm truncate flex-1">{track.name}</span>
        
        {/* Track control buttons */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={toggleMute}
            className={`p-1 rounded hover:bg-white/10 text-xs ${
              track.muted ? 'text-red-400' : 'text-gray-400'
            }`}
            title={track.muted ? 'Unmute' : 'Mute'}
          >
            {track.muted ? '🔇' : '🔊'}
          </button>
          <button
            onClick={toggleLock}
            className={`p-1 rounded hover:bg-white/10 text-xs ${
              track.locked ? 'text-yellow-400' : 'text-gray-400'
            }`}
            title={track.locked ? 'Unlock' : 'Lock'}
          >
            {track.locked ? '🔒' : '🔓'}
          </button>
        </div>
      </div>

      {/* Track Content - Drop Zone */}
      <div
        data-track-id={track.id}
        className="flex-1 h-16 bg-black/30 rounded-lg relative transition-colors hover:bg-black/50"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Playhead line (semi-transparent) */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-red-500/50 z-10 pointer-events-none"
          style={{
            left: `${(state.currentTime / state.duration) * 100 * zoom}%`,
            transform: 'translateX(-50%)'
          }}
        />
        
        {/* Drop zone visual indicator */}
        <div className="absolute inset-0 border-2 border-transparent hover:border-dashed hover:border-blue-500/50 rounded-lg pointer-events-none" />
        
        {/* Clips */}
        {track.clips.map(clip => (
          <TimelineClip
            key={clip.id}
            clip={clip}
            track={track}
            zoom={zoom}
          />
        ))}
      </div>
    </div>
  );
};