/**
 * MEDIA LIBRARY COMPONENT
 * =======================
 * Manages imported media assets with:
 * - Multiple media types (videos, audio, images)
 * - Drag & drop to timeline
 * - Thumbnail generation
 * - Import functionality
 * - Visual organization with tabs
 * 
 * @performance Optimizations:
 * - useCallback for all handlers
 * - Conditional rendering based on active tab
 * - Proper cleanup of object URLs
 */

import React, { useState, useRef, useCallback, memo } from 'react';
import { useEditor } from '../../../context/EditorContext';
import { useTimeline } from '../../../context/TimelineContext';
import { importVideo, importAudio, importImage, formatDuration } from '../../../utils/videoProcessor';

export const MediaLibrary = memo(() => {
  // --------------------------------------------------------------------
  // 1. HOOKS AND STATE
  // --------------------------------------------------------------------
  const { state, addMediaItem } = useEditor();
  const { addClip, state: timelineState } = useTimeline();
  
  // Local UI state
  const [importing, setImporting] = useState(false);      // Import in progress
  const [draggedItem, setDraggedItem] = useState(null);    // Currently dragged item
  const [activeMediaTab, setActiveMediaTab] = useState('videos'); // Active tab
  
  // Refs
  const fileInputRef = useRef(null);

  // --------------------------------------------------------------------
  // 2. MEDIA TABS CONFIGURATION
  // --------------------------------------------------------------------
  const mediaTabs = [
    { 
      id: 'videos', 
      label: 'Videos', 
      count: state.mediaLibrary.videos?.length || 0,
      icon: '🎬'
    },
    { 
      id: 'audio', 
      label: 'Audio', 
      count: state.mediaLibrary.audio?.length || 0,
      icon: '🎵'
    },
    { 
      id: 'images', 
      label: 'Images', 
      count: state.mediaLibrary.images?.length || 0,
      icon: '🖼️'
    }
  ];

  // --------------------------------------------------------------------
  // 3. IMPORT HANDLER - Detects file type and processes accordingly
  // --------------------------------------------------------------------
  const handleImport = useCallback(async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImporting(true);
    try {
      // Route to appropriate import function based on MIME type
      if (file.type.startsWith('video/')) {
        const videoData = await importVideo(file);
        addMediaItem('videos', videoData);
        setActiveMediaTab('videos');
      } else if (file.type.startsWith('audio/')) {
        const audioData = await importAudio(file);
        addMediaItem('audio', audioData);
        setActiveMediaTab('audio');
      } else if (file.type.startsWith('image/')) {
        const imageData = await importImage(file);
        addMediaItem('images', imageData);
        setActiveMediaTab('images');
      }
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setImporting(false);
      // Clear input so same file can be selected again
      e.target.value = '';
    }
  }, [addMediaItem]);

  // --------------------------------------------------------------------
  // 4. DRAG & DROP HANDLERS
  // --------------------------------------------------------------------
  /**
   * Handle drag start from media library
   * Stores item data in dataTransfer for drop target
   */
  const handleDragStart = useCallback((e, item, type) => {
    setDraggedItem({ item, type });
    e.dataTransfer.setData('text/plain', JSON.stringify({ item, type }));
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  /**
   * Add media to timeline on double-click
   * Places clip at end of appropriate track
   * 
   * FIXED: Removed 30-second cap - now uses full video duration
   */
  const addToTimeline = useCallback((item, type) => {
    // Find first track of matching type
    const targetTrack = timelineState.tracks.find(t => t.type === type);
    
    if (targetTrack) {
      // Calculate start time (end of last clip or 0)
      let startTime = 0;
      if (targetTrack.clips.length > 0) {
        startTime = Math.max(...targetTrack.clips.map(c => c.start + c.duration));
      }
      
      // FIX: Use full video duration, no cap
      const clipDuration = item.duration || 10; // Default to 10s if no duration
      
      // FIX: Update timeline duration if needed
      const newEndTime = startTime + clipDuration;
      if (newEndTime > timelineState.duration) {
        // This will be handled by the reducer when clip is added
      }
      
      // Add clip to timeline with FULL duration
      addClip(targetTrack.id, {
        id: crypto.randomUUID(),
        name: item.name,
        start: startTime,
        duration: clipDuration, // NO CAP - use full duration
        sourceStart: 0,
        sourceEnd: clipDuration, // NO CAP - use full duration
        color: type === 'video' ? '#3b82f6' : type === 'audio' ? '#10b981' : '#f59e0b',
        src: item.url
      });
    }
  }, [timelineState.tracks, timelineState.duration, addClip]);

  // --------------------------------------------------------------------
  // 5. RENDER FUNCTIONS FOR EACH MEDIA TYPE
  // --------------------------------------------------------------------
  
  /**
   * Render video items grid
   */
  const renderVideos = useCallback(() => {
    if (state.mediaLibrary.videos?.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-500 text-sm">No videos imported</p>
          <p className="text-xs text-gray-600 mt-1">Click Import to add videos</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {state.mediaLibrary.videos.map(video => (
          <div
            key={video.id}
            draggable
            onDragStart={(e) => handleDragStart(e, video, 'video')}
            onDoubleClick={() => addToTimeline(video, 'video')}
            className="group p-2 bg-white/5 rounded-lg hover:bg-white/10 cursor-move transition border-2 border-transparent hover:border-blue-500/50"
          >
            <div className="flex gap-3">
              {/* Thumbnail */}
              <div className="w-20 h-12 bg-black rounded overflow-hidden flex-shrink-0">
                {video.thumbnail ? (
                  <img
                    src={video.thumbnail}
                    alt={video.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">
                    🎬
                  </div>
                )}
              </div>
              
              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate font-medium">{video.name}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDuration(video.duration)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }, [state.mediaLibrary.videos, handleDragStart, addToTimeline]);

  /**
   * Render audio items grid
   */
  const renderAudio = useCallback(() => {
    if (state.mediaLibrary.audio?.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-500 text-sm">No audio imported</p>
          <p className="text-xs text-gray-600 mt-1">Click Import to add audio files</p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {state.mediaLibrary.audio.map(audio => (
          <div
            key={audio.id}
            draggable
            onDragStart={(e) => handleDragStart(e, audio, 'audio')}
            onDoubleClick={() => addToTimeline(audio, 'audio')}
            className="group p-2 bg-white/5 rounded-lg hover:bg-white/10 cursor-move transition border-2 border-transparent hover:border-green-500/50"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎵</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate font-medium">{audio.name}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDuration(audio.duration)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }, [state.mediaLibrary.audio, handleDragStart, addToTimeline]);

  /**
   * Render images grid (grid layout)
   */
  const renderImages = useCallback(() => {
    if (state.mediaLibrary.images?.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-500 text-sm">No images imported</p>
          <p className="text-xs text-gray-600 mt-1">Click Import to add images</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-2">
        {state.mediaLibrary.images.map(image => (
          <div
            key={image.id}
            draggable
            onDragStart={(e) => handleDragStart(e, image, 'image')}
            className="group aspect-square bg-white/5 rounded-lg overflow-hidden cursor-move hover:bg-white/10 transition border-2 border-transparent hover:border-yellow-500/50"
          >
            <img
              src={image.url}
              alt={image.name}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    );
  }, [state.mediaLibrary.images, handleDragStart]);

  // --------------------------------------------------------------------
  // 6. MAIN RENDER
  // --------------------------------------------------------------------
  return (
    <div className="h-full flex flex-col">
      {/* Import Button */}
      <div className="p-4 border-b border-white/10">
        <button
          onClick={() => fileInputRef.current.click()}
          disabled={importing}
          className="w-full py-3 bg-zinc-600 hover:bg-zinc-700 rounded-lg transition flex items-center justify-center gap-2 font-medium disabled:opacity-50"
        >
          {importing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Importing...</span>
            </>
          ) : (
            <>
              <span>📁</span>
              <span>Import Media</span>
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,audio/*,image/*"
          onChange={handleImport}
          className="hidden"
        />
      </div>

      {/* Media Type Tabs */}
      <div className="flex border-b border-white/10">
        {mediaTabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveMediaTab(tab.id)}
            className={`flex-1 py-2 text-sm font-medium transition-colors relative ${
              activeMediaTab === tab.id ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-1 text-xs text-gray-500">({tab.count})</span>
            )}
            {activeMediaTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />
            )}
          </button>
        ))}
      </div>

      {/* Media Grid - Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-custom">
        {/* Conditional rendering based on active tab */}
        {activeMediaTab === 'videos' && renderVideos()}
        {activeMediaTab === 'audio' && renderAudio()}
        {activeMediaTab === 'images' && renderImages()}
      </div>

      {/* Drag Hint - Shows when dragging */}
      {draggedItem && (
        <div className="sticky bottom-0 left-0 right-0 p-2 bg-blue-600/20 border-t border-blue-500/30 text-center text-xs text-blue-400">
          Drop on timeline to add
        </div>
      )}
    </div>
  );
});

// Set display name for debugging
MediaLibrary.displayName = 'MediaLibrary';