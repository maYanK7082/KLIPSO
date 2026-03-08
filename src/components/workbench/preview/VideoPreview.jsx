/**
 * VIDEO PREVIEW COMPONENT - Real-time Multi-track Playback
 * =========================================================
 * Handles synchronized playback of:
 * - Video from topmost visible video track
 * - Audio from ALL unmuted audio tracks simultaneously
 * 
 * @performance Optimizations:
 * - useMemo for active clip calculation
 * - useCallback for event handlers
 * - Cleanup of audio elements and URLs
 * - Conditional rendering to prevent unnecessary operations
 */

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useTimeline } from '../../../context/TimelineContext';

export const VideoPreview = () => {
  // --------------------------------------------------------------------
  // 1. HOOKS AND STATE
  // --------------------------------------------------------------------
  const { state, setCurrentTime } = useTimeline();
  
  // Refs for media elements
  const videoRef = useRef(null);                    // Main video element for top video
  const audioElementsRef = useRef({});               // Dynamic audio elements for each clip
  
  // Local UI state
  const [isPlaying, setIsPlaying] = useState(false); // Playback state
  const [volume, setVolume] = useState(1);            // Master volume (0-1)

  // --------------------------------------------------------------------
  // 2. UTILITY FUNCTIONS
  // --------------------------------------------------------------------
  /**
   * Format seconds to MM:SS.S format for display
   * @param {number} seconds - Time in seconds
   * @returns {string} Formatted time
   */
  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    return `${mins}:${secs.padStart(4, '0')}`;
  }, []);

  // --------------------------------------------------------------------
  // 3. ACTIVE CLIP DETECTION (MEMOIZED - CRITICAL PERFORMANCE)
  // --------------------------------------------------------------------
  /**
   * Find all clips that are active at currentTime
   * useMemo prevents recalculation on every render
   * Only recalculates when tracks or currentTime change
   */
  const { topVideoClip, activeAudioClips } = useMemo(() => {
    let topVideo = null;           // Highest priority video clip
    const activeAudios = [];        // All active audio clips

    // Check video tracks in order (track 0 = highest priority)
    for (let i = 0; i < state.tracks.length; i++) {
      const track = state.tracks[i];
      
      // Only consider unmuted, unlocked video tracks
      if (track.type === 'video' && !track.muted && !track.locked) {
        const clip = track.clips.find(c => 
          state.currentTime >= c.start && state.currentTime <= c.start + c.duration
        );
        
        if (clip) {
          topVideo = { ...clip, trackIndex: i }; // Store track index for debugging
          break; // Stop at first video (highest priority)
        }
      }
    }

    // Collect ALL active audio clips (they all play simultaneously)
    state.tracks.forEach(track => {
      if (track.type === 'audio' && !track.muted && !track.locked) {
        track.clips.forEach(clip => {
          if (state.currentTime >= clip.start && state.currentTime <= clip.start + clip.duration) {
            activeAudios.push(clip);
          }
        });
      }
    });

    return { topVideoClip: topVideo, activeAudioClips: activeAudios };
  }, [state.tracks, state.currentTime]); // Dependencies

  // --------------------------------------------------------------------
  // 4. NEXT CLIP DETECTION (FOR AUTO-PLAY)
  // --------------------------------------------------------------------
  /**
   * Find the next video clip after currentTime
   * Used to auto-advance when current clip ends
   */
  const findNextClip = useCallback(() => {
    let nextClip = null;
    let nextStart = Infinity;

    state.tracks.forEach(track => {
      if (track.type === 'video' && !track.muted && !track.locked) {
        track.clips.forEach(clip => {
          // Find clip with start time greater than currentTime
          if (clip.start > state.currentTime + 0.1 && clip.start < nextStart) {
            nextClip = clip;
            nextStart = clip.start;
          }
        });
      }
    });
    return nextClip;
  }, [state.tracks, state.currentTime]);

  // --------------------------------------------------------------------
  // 5. VIDEO END HANDLER
  // --------------------------------------------------------------------
  const handleVideoEnded = useCallback(() => {
    const nextClip = findNextClip();
    if (nextClip) {
      setCurrentTime(nextClip.start); // Jump to next clip
    } else {
      setCurrentTime(0); // Loop to start
      setIsPlaying(false); // Stop playback
    }
  }, [findNextClip, setCurrentTime]);

  // --------------------------------------------------------------------
  // 6. VIDEO SYNC EFFECT
  // --------------------------------------------------------------------
  /**
   * Effect 1: Sync main video element with currentTime and topVideoClip
   * Handles:
   * - Changing video source when clip changes
   * - Setting currentTime within clip
   * - Play/pause state
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Sync volume
    video.volume = volume;

    if (topVideoClip) {
      // Check if source needs to change
      const shouldChangeSrc = !video.src || !video.src.includes(topVideoClip.src);
      
      if (shouldChangeSrc) {
        video.src = topVideoClip.src;
        video.load(); // Required after src change
      }
      
      // Calculate time within clip
      const clipTime = state.currentTime - topVideoClip.start;
      
      // Only update if difference is significant (prevents constant seeking)
      if (Math.abs(video.currentTime - clipTime) > 0.1) {
        video.currentTime = clipTime;
      }
      
      // Sync play state
      if (isPlaying && video.paused) {
        video.play().catch(() => {}); // Suppress autoplay errors
      }
    } else if (isPlaying) {
      // No video to play, but we might have audio
      video.pause();
    }
  }, [topVideoClip, state.currentTime, isPlaying, volume]);

  // --------------------------------------------------------------------
  // 7. PLAYBACK STATE SYNC
  // --------------------------------------------------------------------
  /**
   * Effect 2: Ensure video play state matches isPlaying
   * Separate from above to avoid race conditions
   */
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !topVideoClip) return;
    
    if (isPlaying && video.paused) {
      video.play().catch(() => {});
    } else if (!isPlaying && !video.paused) {
      video.pause();
    }
  }, [isPlaying, topVideoClip]);

  // --------------------------------------------------------------------
  // 8. AUDIO MANAGEMENT EFFECT (MOST COMPLEX)
  // --------------------------------------------------------------------
  /**
   * Effect 3: Manage dynamic audio elements for each active audio clip
   * 
   * Strategy:
   * 1. Create Audio elements for new active clips
   * 2. Remove elements for inactive clips
   * 3. Sync time and play state for all active clips
   */
  useEffect(() => {
    const audioElements = audioElementsRef.current;
    const activeIds = new Set(activeAudioClips.map(c => c.id));

    // Cleanup: Remove inactive audio elements
    Object.keys(audioElements).forEach(id => {
      if (!activeIds.has(id)) {
        audioElements[id].pause();
        audioElements[id].src = ''; // Clear source for garbage collection
        delete audioElements[id];
      }
    });

    // Create/update active audio clips
    activeAudioClips.forEach(clip => {
      // Create element if it doesn't exist
      if (!audioElements[clip.id]) {
        audioElements[clip.id] = new Audio(clip.src);
      }
      
      const audio = audioElements[clip.id];
      
      // Sync properties
      audio.volume = volume;
      
      // Calculate time within clip
      const clipTime = state.currentTime - clip.start;
      if (Math.abs(audio.currentTime - clipTime) > 0.1) {
        audio.currentTime = clipTime;
      }
      
      // Sync play state
      if (isPlaying && audio.paused) {
        audio.play().catch(() => {});
      } else if (!isPlaying && !audio.paused) {
        audio.pause();
      }
    });
  }, [activeAudioClips, state.currentTime, isPlaying, volume]);

  // --------------------------------------------------------------------
  // 9. VIDEO TIME UPDATE HANDLER
  // --------------------------------------------------------------------
  /**
   * Update global currentTime as video plays
   * This syncs the playhead with video playback
   */
  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current && topVideoClip && isPlaying) {
      // Convert video time to global timeline time
      setCurrentTime(topVideoClip.start + videoRef.current.currentTime);
    }
  }, [topVideoClip, isPlaying, setCurrentTime]);

  // --------------------------------------------------------------------
  // 10. PLAYBACK CONTROLS
  // --------------------------------------------------------------------
  const togglePlay = useCallback(() => setIsPlaying(prev => !prev), []);

  /**
   * Handle click on preview to seek
   * Converts click position to percentage of current clip
   */
  const handlePreviewClick = useCallback((e) => {
    if (!topVideoClip && activeAudioClips.length === 0) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    
    // Calculate global time based on current clip
    let globalTime = topVideoClip 
      ? topVideoClip.start + (percentage * topVideoClip.duration)
      : activeAudioClips[0].start + (percentage * activeAudioClips[0].duration);
    
    setCurrentTime(globalTime);
  }, [topVideoClip, activeAudioClips, setCurrentTime]);

  // --------------------------------------------------------------------
  // 11. CLEANUP ON UNMOUNT
  // --------------------------------------------------------------------
  /**
   * Critical: Clean up all audio elements when component unmounts
   * Prevents memory leaks from lingering audio elements
   */
  useEffect(() => {
    return () => {
      Object.values(audioElementsRef.current).forEach(audio => {
        audio.pause();
        audio.src = ''; // Clear source for garbage collection
      });
    };
  }, []);

  // --------------------------------------------------------------------
  // 12. EMPTY STATE RENDERING
  // --------------------------------------------------------------------
  if (!topVideoClip && activeAudioClips.length === 0) {
    return (
      <div className="h-full bg-surface rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-3">🎬</div>
          <p className="text-gray-400">Add clips to timeline to preview</p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------
  // 13. MAIN RENDER
  // --------------------------------------------------------------------
  return (
    <div className="h-full bg-surface rounded-lg flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10">
        <h3 className="font-medium flex items-center gap-2">
          Preview
          {topVideoClip && (
            <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded">
              Track {topVideoClip.trackIndex + 1}
            </span>
          )}
        </h3>
      </div>
      
      {/* Video Container - Click to seek */}
      <div className="flex-1 p-4 overflow-hidden cursor-pointer" onClick={handlePreviewClick}>
        <div className="w-full h-full bg-black rounded-lg overflow-hidden flex items-center justify-center">
          {topVideoClip ? (
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleVideoEnded}
              onClick={(e) => e.stopPropagation()} // Prevent click from bubbling to container
            />
          ) : (
            <div className="text-gray-600 flex flex-col items-center gap-2">
              <span className="text-4xl">🎵</span>
              <span>Audio Playing</span>
            </div>
          )}
        </div>
      </div>

      {/* Controls Section */}
      <div className="px-4 py-3 border-t border-white/10 bg-black/20">
        {/* Playback Controls */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {/* Jump to start */}
            <button 
              onClick={() => setCurrentTime(0)}
              className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded"
              title="Jump to start"
            >
              <span className="text-lg">⏮️</span>
            </button>
            
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '⏸️' : '▶️'}
            </button>
            
            {/* Jump to next clip */}
            <button 
              onClick={() => {
                const next = findNextClip();
                if (next) setCurrentTime(next.start);
              }}
              className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded"
              title="Next clip"
            >
              <span className="text-lg">⏭️</span>
            </button>
          </div>
          
          {/* Playback options */}
          <div className="flex items-center gap-2">
            <button className="px-2 py-1 text-xs bg-white/10 rounded hover:bg-white/20 text-gray-300">
              Loop
            </button>
            <select className="bg-white/10 rounded px-2 py-1 text-xs text-gray-300 outline-none">
              <option className="bg-zinc-800">1x</option>
              <option className="bg-zinc-800">1.5x</option>
              <option className="bg-zinc-800">2x</option>
              <option className="bg-zinc-800">0.5x</option>
            </select>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative h-2 bg-white/10 rounded-full mb-3 overflow-hidden cursor-pointer">
          <div 
            className="absolute top-0 bottom-0 bg-blue-500"
            style={{ width: `${(state.currentTime / state.duration) * 100}%` }}
          />
        </div>

        {/* Time Display */}
        <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-3">
          <span>{formatTime(state.currentTime)}</span>
          <span>{formatTime(state.duration)}</span>
        </div>

        {/* Volume and Settings */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <button 
              className="text-gray-400 hover:text-white transition-colors"
              onClick={() => setVolume(v => v === 0 ? 1 : 0)}
              title={volume === 0 ? 'Unmute' : 'Mute'}
            >
              {volume === 0 ? '🔇' : '🔊'}
            </button>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-24 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500" 
              title="Volume"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <button className="text-gray-400 hover:text-white" title="Settings">⚙️</button>
            <button className="text-gray-400 hover:text-white" title="Fullscreen">⛶</button>
          </div>
        </div>
      </div>
    </div>
  );
};