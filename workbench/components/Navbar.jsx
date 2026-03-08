/**
 * NAVBAR COMPONENT
 * ================
 * Main navigation bar with:
 * - Logo and branding
 * - Navigation buttons
 * - Project name with auto-save
 * - Import/Export controls
 * - Undo/Redo buttons
 * - Profile menu
 * 
 * @performance Optimizations:
 * - memo for component memoization
 * - useCallback for all handlers
 * - useDebounce for auto-save
 */

import React, { useState, useCallback, memo, useRef } from 'react';
import { useEditor } from '../context/EditorContext';
import { exportVideo, importVideo } from '../utils/videoProcessor';
import { useDebounce } from '../hooks/useDebounce';
import { useMediaQuery } from '../hooks/useMediaQuery';
import ProfileMenu from './ProfileMenu';
import { useTimeline } from '../context/TimelineContext';

// ----------------------------------------------------------------------
// 1. NAV BUTTON COMPONENT (Memoized)
// ----------------------------------------------------------------------
const NavButton = memo(({ active, children, onClick, className = '', disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-3 py-1.5 md:px-4 md:py-2 rounded-lg transition-all duration-200 text-sm md:text-base whitespace-nowrap ${
      active 
        ? 'bg-pink-500 text-white' 
        : 'text-gray-300 hover:text-white hover:bg-white/10'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
  >
    {children}
  </button>
));

NavButton.displayName = 'NavButton';

// ----------------------------------------------------------------------
// 2. MAIN NAVBAR COMPONENT
// ----------------------------------------------------------------------
function Navbar() {
  // --------------------------------------------------------------------
  // 2.1 Hooks
  // --------------------------------------------------------------------
  const { state, setProjectName, toggleProfileMenu, setExportStatus, addMediaItem, addChatMessage } = useEditor();
  const { undo, redo, canUndo, canRedo } = useTimeline();
  
  // --------------------------------------------------------------------
  // 2.2 Local State
  // --------------------------------------------------------------------
  const [projectName, setLocalProjectName] = useState(state.project.name);
  const [autoSaveIndicator, setAutoSaveIndicator] = useState('Saved');
  const [isExporting, setIsExporting] = useState(false);
  
  // Refs
  const fileInputRef = useRef(null);
  
  // Responsive detection
  const isMobile = useMediaQuery('(max-width: 768px)');

  // --------------------------------------------------------------------
  // 2.3 Auto-save with debounce
  // --------------------------------------------------------------------
  const debouncedSave = useDebounce((name) => {
    setProjectName(name);
    setAutoSaveIndicator('Saved');
  }, 1000);

  const handleProjectNameChange = useCallback((e) => {
    const newName = e.target.value;
    setLocalProjectName(newName);
    setAutoSaveIndicator('Saving...');
    debouncedSave(newName);
  }, [debouncedSave]);

  // --------------------------------------------------------------------
  // 2.4 Import Handlers
  // --------------------------------------------------------------------
  const handleImportClick = useCallback(() => {
    fileInputRef.current.click();
  }, []);

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const importedVideo = await importVideo(file);
        addMediaItem('videos', importedVideo);
        
        // Notify user via chat
        addChatMessage({
          id: Date.now(),
          type: 'bot',
          message: `✅ Successfully imported "${file.name}". You can now drag it to the timeline!`,
          timestamp: new Date().toLocaleTimeString()
        });
      } catch (error) {
        console.error('Import failed:', error);
      }
    }
  }, [addMediaItem, addChatMessage]);

  // --------------------------------------------------------------------
  // 2.5 Export Handler
  // --------------------------------------------------------------------
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    setExportStatus('processing');
    
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "🔄 Starting export process. This may take a moment...",
      timestamp: new Date().toLocaleTimeString()
    });

    try {
      const result = await exportVideo('mp4', '1080p');
      setExportStatus('completed');
      
      addChatMessage({
        id: Date.now() + 1,
        type: 'bot',
        message: `✅ ${result.message}. Your video is ready for download!`,
        timestamp: new Date().toLocaleTimeString()
      });

      // Follow-up message
      setTimeout(() => {
        addChatMessage({
          id: Date.now() + 2,
          type: 'bot',
          message: "📥 Download should start automatically. Check your downloads folder.",
          timestamp: new Date().toLocaleTimeString()
        });
      }, 1000);

    } catch (error) {
      setExportStatus('failed');
      addChatMessage({
        id: Date.now() + 1,
        type: 'bot',
        message: "❌ Export failed. Please try again.",
        timestamp: new Date().toLocaleTimeString()
      });
    } finally {
      setIsExporting(false);
    }
  }, [setExportStatus, addChatMessage]);

  // --------------------------------------------------------------------
  // 2.6 Render
  // --------------------------------------------------------------------
  return (
    <nav className="sticky top-0 bg-[#1a1a22] border-b border-white/10 flex items-center px-2 md:px-4 py-2 z-50">
      {/* Logo Section */}
      <div className="flex items-center gap-3 flex-shrink-0 group cursor-pointer">
        <img 
          src='/logo_black.png'
          alt="Klipso Logo" 
          className="w-8 h-8 md:w-9 md:h-9 object-contain rounded-lg"
        />
        <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-400 bg-clip-text text-transparent">
          Klipso
        </span>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center ml-2 md:ml-8 gap-1 overflow-x-auto flex-1 scrollbar-custom">
        <NavButton>Buy</NavButton>
        <NavButton active>Edit</NavButton>
        <NavButton>Login</NavButton>
        <NavButton onClick={handleImportClick}>Import</NavButton>
        <NavButton 
          onClick={handleExport} 
          disabled={isExporting}
          className={isExporting ? 'opacity-50 cursor-wait' : ''}
        >
          {isExporting ? 'Exporting...' : 'Export'}
        </NavButton>
        
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/*,image/*,audio/*"
          className="hidden"
        />
      </div>

      {/* Right Section */}
      <div className="flex items-center ml-auto gap-2 md:gap-4 flex-shrink-0">
        {/* Undo Button */}
        <button 
          onClick={undo}
          disabled={!canUndo()}
          className={`p-1.5 md:p-2 rounded-lg transition-colors text-sm md:text-base ${
            canUndo() 
              ? 'text-gray-400 hover:text-white hover:bg-white/10' 
              : 'text-gray-600 cursor-not-allowed'
          }`}
          title="Undo (Ctrl+Z)"
        >
          ↺
        </button>

        {/* Redo Button */}
        <button 
          onClick={redo}
          disabled={!canRedo()}
          className={`p-1.5 md:p-2 rounded-lg transition-colors text-sm md:text-base ${
            canRedo() 
              ? 'text-gray-400 hover:text-white hover:bg-white/10' 
              : 'text-gray-600 cursor-not-allowed'
          }`}
          title="Redo (Ctrl+Shift+Z)"
        >
          ↻
        </button>
        
        {/* Project Name Input (desktop only) */}
        {!isMobile && (
          <div className="flex items-center gap-2 bg-black/30 rounded-lg px-3 py-1.5 border border-white/5">
            <input
              type="text"
              value={projectName}
              onChange={handleProjectNameChange}
              className="bg-transparent border-none outline-none text-sm w-24 md:w-32 text-gray-300 placeholder-gray-600"
              placeholder="Project name"
            />
            <span className="text-xs text-gray-500 whitespace-nowrap">{autoSaveIndicator}</span>
          </div>
        )}

        {/* Profile Button */}
        <button 
          onClick={toggleProfileMenu}
          className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-400 flex items-center justify-center text-sm md:text-base hover:opacity-90 transition flex-shrink-0 border-2 border-transparent hover:border-white/20"
        >
          👤
        </button>
      </div>

      {/* Profile Menu (conditionally rendered) */}
      {state.ui.profileOpen && <ProfileMenu onClose={toggleProfileMenu} />}
    </nav>
  );
}

// Memoize entire component
export default memo(Navbar);