/**
 * LEFT PANEL COMPONENT
 * ====================
 * Main navigation panel with 5 tabs:
 * - Media: Media library
 * - Edit: Editing tools
 * - Text: Text overlays
 * - Audio: Audio tools
 * - Effects: Visual effects
 * 
 * Supports collapsed/expanded states
 * 
 * @param {Object} props
 * @param {boolean} props.collapsed - Panel collapsed state
 * @param {Function} props.onCollapse - Toggle collapse callback
 */

import React from 'react';
import { PanelHeader } from '../layout/PanelHeader';
import { MediaLibrary } from './MediaLibrary';
import FeaturesPanel from './FeaturesPanel';
import { useEditor } from '../../../context/EditorContext';

export const LeftPanel = ({ collapsed, onCollapse }) => {
  // --------------------------------------------------------------------
  // 1. HOOKS AND STATE
  // --------------------------------------------------------------------
  const { state, setActiveTab } = useEditor();
  const activeMainTab = state.ui.activeTab;

  // --------------------------------------------------------------------
  // 2. TABS CONFIGURATION
  // --------------------------------------------------------------------
  const tabs = [
    { id: 'media', label: 'Media', icon: '📁' },
    { id: 'edit', label: 'Edit', icon: '✂️' },
    { id: 'text', label: 'Text', icon: '📝' },
    { id: 'audio', label: 'Audio', icon: '🎵' },
    { id: 'effects', label: 'Effects', icon: '✨' }
  ];

  // --------------------------------------------------------------------
  // 3. COLLAPSED STATE RENDER
  // --------------------------------------------------------------------
  if (collapsed) {
    return (
      <div className="h-full bg-surface rounded-lg flex flex-col items-center py-4">
        {/* Expand button */}
        <button
          onClick={onCollapse}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-lg mb-4"
          title="Expand"
        >
          →
        </button>
        
        {/* Vertical tabs - icons only */}
        <div className="flex flex-col gap-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-10 h-10 flex items-center justify-center rounded-lg transition ${
                activeMainTab === tab.id 
                  ? 'bg-blue-600 text-white' 
                  : 'hover:bg-white/10 text-gray-400'
              }`}
              title={tab.label}
            >
              {tab.icon}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------
  // 4. EXPANDED STATE RENDER
  // --------------------------------------------------------------------
  return (
    <div className="h-full bg-surface rounded-lg flex flex-col overflow-hidden">
      {/* Header with title and collapse button */}
      <PanelHeader
        title={tabs.find(t => t.id === activeMainTab)?.label || 'Media'}
        collapsed={collapsed}
        onCollapse={onCollapse}
      />
      
      {/* Main Tabs - Horizontal */}
      <div className="flex border-b border-white/10 px-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 text-sm font-medium transition-colors relative ${
              activeMainTab === tab.id 
                ? 'text-blue-400' 
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.label}
            {/* Active tab indicator */}
            {activeMainTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />
            )}
          </button>
        ))}
      </div>

      {/* Content Area - Renders appropriate panel based on active tab */}
      <div className="flex-1 overflow-hidden">
        {activeMainTab === 'media' && <MediaLibrary />}
        {activeMainTab !== 'media' && (
          <FeaturesPanel activeTab={activeMainTab} />
        )}
      </div>
    </div>
  );
};