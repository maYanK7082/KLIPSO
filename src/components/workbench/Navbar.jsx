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
import { useEditor } from '../../context/EditorContext';
import { exportVideo, importVideo } from '../../utils/videoProcessor';
import { useDebounce } from '../../hooks/useDebounce';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import ProfileMenu from './ProfileMenu';
import { useTimeline } from '../../context/TimelineContext';

// ----------------------------------------------------------------------
// 1. NAV LINK COMPONENT — Matches old Header.tsx style
// ----------------------------------------------------------------------
const NavLink = memo(({ active, children, onClick, className = '', disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`relative px-3 py-2 md:px-4 rounded-md transition-all duration-200 text-sm font-medium whitespace-nowrap ${
      active 
        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10' 
        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
  >
    {children}
    {/* Active indicator — gradient bottom bar */}
    {active && (
      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full" />
    )}
  </button>
));

NavLink.displayName = 'NavLink';

// ----------------------------------------------------------------------
// 2. MAIN NAVBAR COMPONENT
// ----------------------------------------------------------------------
function Navbar({ onBackToHome }) {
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
  const [activeNav, setActiveNav] = useState('edit');
  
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
    setActiveNav('import');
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
    setActiveNav('edit');
  }, [addMediaItem, addChatMessage]);

  // --------------------------------------------------------------------
  // 2.5 Export Handler
  // --------------------------------------------------------------------
  const handleExport = useCallback(async () => {
    setIsExporting(true);
    setActiveNav('export');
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
      setActiveNav('edit');
    }
  }, [setExportStatus, addChatMessage]);

  // --------------------------------------------------------------------
  // 2.6 Render — Styled to match old Header.tsx
  // --------------------------------------------------------------------
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl shadow-sm transition-all duration-300">
      <nav className="mx-auto flex h-14 w-full items-center justify-between px-4">
        
        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-5">
          {/* Gradient K Logo — matches old Header */}
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); onBackToHome?.(); }}
            className="hover:opacity-80 transition-opacity rounded-md p-1"
            title="Back to Home"
          >
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-sm">K</span>
            </div>
          </a>

          {/* Navigation Links — hidden on mobile */}
          <div className="hidden md:flex items-center gap-1">
            {onBackToHome && (
              <NavLink onClick={onBackToHome}>
                Home
              </NavLink>
            )}
            <NavLink 
              active={activeNav === 'edit'} 
              onClick={() => setActiveNav('edit')}
            >
              AI Editor
            </NavLink>
            <NavLink 
              active={activeNav === 'import'} 
              onClick={handleImportClick}
            >
              Import
            </NavLink>
            <NavLink 
              active={activeNav === 'export'} 
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? 'Exporting...' : 'Export'}
            </NavLink>
          </div>
        </div>

        {/* Center: Project Name (desktop only) */}
        {!isMobile && (
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 rounded-lg px-3 py-1.5 border border-gray-200 dark:border-white/10 mx-4">
            <input
              type="text"
              value={projectName}
              onChange={handleProjectNameChange}
              className="bg-transparent border-none outline-none text-sm w-28 md:w-40 text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-gray-600"
              placeholder="Project name"
            />
            <span className={`text-xs whitespace-nowrap transition-colors ${
              autoSaveIndicator === 'Saved' 
                ? 'text-green-500' 
                : 'text-amber-500'
            }`}>
              {autoSaveIndicator === 'Saved' ? '✓ Saved' : '● Saving...'}
            </span>
          </div>
        )}

        {/* Right: Undo/Redo + Profile */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Undo */}
          <button 
            onClick={undo}
            disabled={!canUndo()}
            className={`p-2 rounded-md transition-all duration-200 text-base ${
              canUndo() 
                ? 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10' 
                : 'text-gray-300 dark:text-gray-700 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            ↺
          </button>

          {/* Redo */}
          <button 
            onClick={redo}
            disabled={!canRedo()}
            className={`p-2 rounded-md transition-all duration-200 text-base ${
              canRedo() 
                ? 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10' 
                : 'text-gray-300 dark:text-gray-700 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Shift+Z)"
          >
            ↻
          </button>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-200 dark:bg-white/10 mx-1" />

          {/* Profile Button — gradient avatar matches old Header style */}
          <button 
            onClick={toggleProfileMenu}
            className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-sm hover:opacity-90 hover:scale-105 transition-all flex-shrink-0 border-2 border-white/20 shadow-md"
          >
            <span className="text-white font-bold text-xs">👤</span>
          </button>
        </div>
      </nav>

      {/* Hidden file input for import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="video/*,image/*,audio/*"
        className="hidden"
      />

      {/* Profile Menu (conditionally rendered) */}
      {state.ui.profileOpen && <ProfileMenu onClose={toggleProfileMenu} />}
    </header>
  );
}

// Memoize entire component
export default memo(Navbar);