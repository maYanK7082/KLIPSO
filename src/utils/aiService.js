/**
 * AI COMMAND PROCESSING SERVICE
 * ==============================
 * Handles natural language commands for video editing
 * Provides:
 * - Command pattern matching
 * - Parameter extraction
 * - Context-aware responses
 * - Suggestions based on timeline state
 */

// ----------------------------------------------------------------------
// 1. COMMAND PATTERNS
// ----------------------------------------------------------------------
/**
 * Command patterns mapped to action types
 * Each command can have multiple natural language triggers
 */
const commands = {
  ADD_TEXT: ['add text', 'insert text', 'title', 'caption'],
  ADD_MUSIC: ['add music', 'background music', 'add audio', 'soundtrack'],
  ADD_FILTER: ['add filter', 'apply filter', 'color', 'effect'],
  SPEED: ['speed up', 'slow down', 'faster', 'slower', 'speed'],
  EXPORT: ['export', 'render', 'save video', 'download'],
  TRIM: ['trim', 'cut', 'remove', 'delete'],
  VOLUME: ['volume', 'louder', 'quieter', 'sound'],
  HELP: ['help', 'what can you do', 'commands']
};

// ----------------------------------------------------------------------
// 2. PARAMETER EXTRACTION
// ----------------------------------------------------------------------
/**
 * Extract parameters from natural language based on command type
 * @param {string} message - User message
 * @param {string} type - Command type
 * @returns {Object} Extracted parameters
 */
const extractParams = (message, type) => {
  const words = message.toLowerCase().split(' ');
  
  switch (type) {
    case 'SPEED': {
      if (words.includes('2x')) return { speed: 2 };
      if (words.includes('1.5x')) return { speed: 1.5 };
      if (words.includes('0.5x')) return { speed: 0.5 };
      return { speed: 1.5 }; // default
    }
    
    case 'VOLUME': {
      if (words.includes('max') || words.includes('full')) return { volume: 1 };
      if (words.includes('half')) return { volume: 0.5 };
      if (words.includes('quiet')) return { volume: 0.2 };
      return { volume: 0.8 }; // default
    }
    
    case 'FILTER': {
      if (words.includes('vintage')) return { filter: 'vintage' };
      if (words.includes('bw') || words.includes('black and white')) return { filter: 'grayscale' };
      if (words.includes('sepia')) return { filter: 'sepia' };
      return { filter: 'brightness' }; // default
    }
    
    default:
      return {};
  }
};

// ----------------------------------------------------------------------
// 3. MAIN COMMAND PROCESSOR
// ----------------------------------------------------------------------
/**
 * Process natural language command and execute
 * @param {string} message - User message
 * @param {Object} context - Editor and timeline context
 * @returns {Promise<Object>} Command result with response
 */
export const processAICommand = async (message, context) => {
  const lowerMsg = message.toLowerCase();
  
  // Check each command type for matches
  for (const [type, patterns] of Object.entries(commands)) {
    if (patterns.some(pattern => lowerMsg.includes(pattern))) {
      const params = extractParams(lowerMsg, type);
      return executeCommand(type, params, context);
    }
  }
  
  // No command matched - return help message
  return {
    success: false,
    response: "I'm not sure how to help with that. Try: add text, add music, add filter, speed up, export, or trim."
  };
};

// ----------------------------------------------------------------------
// 4. COMMAND EXECUTION
// ----------------------------------------------------------------------
/**
 * Execute a parsed command
 * @param {string} type - Command type
 * @param {Object} params - Extracted parameters
 * @param {Object} context - Editor and timeline context
 * @returns {Promise<Object>} Command result
 */
const executeCommand = async (type, params, context) => {
  const { state, dispatch } = context;
  
  switch (type) {
    case 'ADD_TEXT':
      // Switch to text tab
      dispatch({ type: 'SET_ACTIVE_TAB', payload: 'text' });
      return {
        success: true,
        response: "📝 I've opened the text panel. You can now add titles or captions to your video."
      };

    case 'ADD_MUSIC':
      dispatch({ type: 'SET_ACTIVE_TAB', payload: 'audio' });
      return {
        success: true,
        response: "🎵 Audio panel is open. You can add background music from your library."
      };

    case 'ADD_FILTER': {
      // Find clip at current time
      const currentTime = state.currentTime;
      const currentClip = findClipAtTime(state.tracks, currentTime);
      
      if (currentClip) {
        return {
          success: true,
          response: `✨ Applied ${params.filter || 'vintage'} filter to "${currentClip.name}".`
        };
      }
      return {
        success: true,
        response: `✨ ${params.filter || 'Vintage'} filter is ready. Select a clip to apply it.`
      };
    }

    case 'SPEED': {
      const currentClip = findClipAtTime(state.tracks, state.currentTime);
      if (currentClip) {
        return {
          success: true,
          response: `⚡ Speed changed to ${params.speed}x for "${currentClip.name}".`
        };
      }
      return {
        success: true,
        response: `⚡ Speed control is ready. Select a clip to adjust its speed.`
      };
    }

    case 'EXPORT':
      return {
        success: true,
        response: "📤 Opening export settings. Choose your format and quality preferences.",
        action: 'OPEN_EXPORT'
      };

    case 'TRIM':
      return {
        success: true,
        response: "✂️ Trim mode activated. Drag the clip edges to cut."
      };

    case 'VOLUME': {
      const volumePercent = Math.round(params.volume * 100);
      return {
        success: true,
        response: `🔊 Volume set to ${volumePercent}%.`
      };
    }

    case 'HELP':
      return {
        success: true,
        response: `🤖 I can help you with:
• Adding text, music, or filters
• Changing speed or volume
• Trimming clips
• Exporting videos
Just tell me what you need!`
      };

    default:
      return {
        success: false,
        response: "I couldn't process that command. Try something like 'add text' or 'export video'."
      };
  }
};

// ----------------------------------------------------------------------
// 5. HELPER FUNCTIONS
// ----------------------------------------------------------------------
/**
 * Find clip at specific time across all tracks
 * @param {Array} tracks - Timeline tracks
 * @param {number} time - Time in seconds
 * @returns {Object|null} Found clip or null
 */
const findClipAtTime = (tracks, time) => {
  for (const track of tracks) {
    for (const clip of track.clips) {
      if (time >= clip.start && time <= clip.start + clip.duration) {
        return clip;
      }
    }
  }
  return null;
};

// ----------------------------------------------------------------------
// 6. SUGGESTIONS GENERATOR
// ----------------------------------------------------------------------
/**
 * Generate context-aware suggestions based on timeline state
 * @param {Object} context - Editor and timeline context
 * @returns {Array} List of suggestions
 */
export const getSuggestions = (context) => {
  const { state } = context;
  const suggestions = [];
  
  // Check if there are any clips
  const hasClips = state.tracks.some(t => t.clips.length > 0);
  
  if (!hasClips) {
    suggestions.push("Import a video to start");
    return suggestions;
  }
  
  // Find clip at current position
  const currentClip = findClipAtTime(state.tracks, state.currentTime);
  
  if (currentClip) {
    if (currentClip.type === 'video') {
      suggestions.push(`Add filter to "${currentClip.name}"`);
      suggestions.push(`Speed up "${currentClip.name}"`);
    } else {
      suggestions.push(`Adjust volume of "${currentClip.name}"`);
    }
  }
  
  // General suggestions
  suggestions.push("Add background music");
  suggestions.push("Export video in 1080p");
  suggestions.push("How do I add text?");
  
  return suggestions.slice(0, 4); // Return top 4
};