/**
 * FEATURES PANEL COMPONENT
 * ========================
 * Displays feature grids for different editing modes:
 * - Edit mode: trim, speed, crop
 * - Text mode: titles, subtitles, templates
 * - Audio mode: music, effects, sync
 * - Effects mode: filters, transitions, animations
 * 
 * @param {Object} props
 * @param {string} props.activeTab - Current active tab ('edit', 'text', 'audio', 'effects')
 */

import React, { useState, useCallback, memo } from 'react';
import { useEditor } from '../../../context/EditorContext';

// ----------------------------------------------------------------------
// 1. FEATURE CATEGORIES CONFIGURATION
// ----------------------------------------------------------------------
/**
 * Centralized feature configuration
 * Makes it easy to add/modify features without touching component logic
 */
const featureCategories = {
  edit: [
    { 
      id: 'media', 
      name: 'Media Library', 
      items: ['Import Video', 'Import Image', 'Record', 'Stock Videos'],
      icon: '📁'
    },
    { 
      id: 'trim', 
      name: 'Trim & Cut', 
      items: ['Trim Clip', 'Split Clip', 'Cut Section', 'Remove Silence'],
      icon: '✂️'
    },
    { 
      id: 'speed', 
      name: 'Speed Control', 
      items: ['Speed Up', 'Slow Down', 'Reverse', 'Freeze Frame'],
      icon: '⚡'
    },
    { 
      id: 'crop', 
      name: 'Crop & Rotate', 
      items: ['Crop', 'Rotate', 'Flip', 'Aspect Ratio'],
      icon: '🔄'
    }
  ],
  text: [
    { 
      id: 'addText', 
      name: 'Add Text', 
      items: ['Title', 'Subtitle', 'Caption', 'Lower Third'],
      icon: '📝'
    },
    { 
      id: 'styles', 
      name: 'Text Styles', 
      items: ['Fonts', 'Colors', 'Size', 'Animation'],
      icon: '🎨'
    },
    { 
      id: 'templates', 
      name: 'Templates', 
      items: ['Intro', 'Outro', 'Credits', 'Call to Action'],
      icon: '📋'
    }
  ],
  audio: [
    { 
      id: 'music', 
      name: 'Background Music', 
      items: ['Add Music', 'Adjust Volume', 'Fade In/Out', 'Loop'],
      icon: '🎵'
    },
    { 
      id: 'effects', 
      name: 'Sound Effects', 
      items: ['SFX Library', 'Record Voice', 'Noise Reduction', 'Equalizer'],
      icon: '🔊'
    },
    { 
      id: 'sync', 
      name: 'Audio Sync', 
      items: ['Sync to Beat', 'Auto Ducking', 'Lip Sync', 'Voice Isolation'],
      icon: '🔄'
    }
  ],
  effects: [
    { 
      id: 'filters', 
      name: 'Filters', 
      items: ['Color Grading', 'LUTs', 'Adjustments', 'Presets'],
      icon: '🎨'
    },
    { 
      id: 'transitions', 
      name: 'Transitions', 
      items: ['Fade', 'Slide', 'Zoom', 'Wipe'],
      icon: '🔄'
    },
    { 
      id: 'animations', 
      name: 'Animations', 
      items: ['Keyframes', 'Motion', 'Stabilization', 'Tracking'],
      icon: '✨'
    },
    { 
      id: 'overlays', 
      name: 'Overlays', 
      items: ['Blend Modes', 'PIP', 'Green Screen', 'Masking'],
      icon: '🖼️'
    }
  ]
};

// ----------------------------------------------------------------------
// 2. MAIN COMPONENT
// ----------------------------------------------------------------------
const FeaturesPanel = memo(({ activeTab }) => {
  // --------------------------------------------------------------------
  // 2.1 Hooks and State
  // --------------------------------------------------------------------
  const { addChatMessage } = useEditor();
  const [processing, setProcessing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  // --------------------------------------------------------------------
  // 2.2 Feature Click Handler
  // --------------------------------------------------------------------
  /**
   * Handle feature selection
   * Simulates processing and provides feedback via chat
   * 
   * @param {Object} category - Category object
   * @param {string} feature - Feature name
   */
  const handleFeatureClick = useCallback(async (category, feature) => {
    setSelectedCategory(category.id);
    setProcessing(true);

    // Simulate processing delay
    // TODO: Replace with actual feature implementation
    setTimeout(() => {
      addChatMessage({
        id: Date.now(),
        type: 'bot',
        message: `✨ Applied "${feature}" from ${category.name}.`,
        timestamp: new Date().toLocaleTimeString()
      });
      setProcessing(false);
      setSelectedCategory(null);
    }, 800);
  }, [addChatMessage]);

  // --------------------------------------------------------------------
  // 2.3 Get categories for current tab
  // --------------------------------------------------------------------
  const categories = featureCategories[activeTab] || [];

  // --------------------------------------------------------------------
  // 2.4 Empty State
  // --------------------------------------------------------------------
  if (categories.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center py-12">
          <p className="text-gray-500">No features available for this tab</p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------
  // 2.5 Main Render
  // --------------------------------------------------------------------
  return (
    <div className="h-full overflow-y-auto scrollbar-custom">
      <div className="p-4 space-y-6">
        {categories.map(category => (
          <div key={category.id} className="space-y-3">
            {/* Category Header */}
            <div className="flex items-center gap-2">
              <span className="text-xl">{category.icon}</span>
              <h4 className="text-sm font-medium text-gray-300">{category.name}</h4>
            </div>

            {/* Feature Grid - 2 columns */}
            <div className="grid grid-cols-2 gap-2">
              {category.items.map((item, index) => (
                <button
                  key={`${category.id}-${index}`}
                  onClick={() => handleFeatureClick(category, item)}
                  disabled={processing && selectedCategory === category.id}
                  className={`
                    p-3 bg-white/5 rounded-lg text-xs text-left
                    transition-all duration-200
                    hover:bg-white/10 hover:scale-[1.02]
                    active:scale-[0.98]
                    disabled:opacity-50 disabled:cursor-not-allowed
                    ${processing && selectedCategory === category.id ? 'animate-pulse' : ''}
                  `}
                >
                  <span className="block truncate">{item}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Processing Indicator - Sticky at bottom */}
      {processing && (
        <div className="sticky bottom-0 left-0 right-0 p-3 bg-surface/90 backdrop-blur-sm border-t border-white/10">
          <div className="flex items-center gap-2 text-sm text-blue-400">
            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            <span>Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
});

// Set display name for debugging
FeaturesPanel.displayName = 'FeaturesPanel';

export default FeaturesPanel;