/**
 * EDITOR CONTEXT - Global Application State
 * ==========================================
 * This context manages all non-timeline state including:
 * - Project metadata (name, timestamps)
 * - User profile and settings
 * - Media library (imported assets)
 * - UI state (active tabs, panel collapse)
 * - Chat messages for AI assistant
 * 
 * @performance Optimized with:
 * - Memoized context value to prevent unnecessary re-renders
 * - useCallback for all actions to maintain reference stability
 * - useReducer for predictable state updates
 */

import React, { createContext, useContext, useReducer, useMemo, useCallback } from 'react';

// ----------------------------------------------------------------------
// 1. CONTEXT CREATION
// ----------------------------------------------------------------------
/**
 * Create context with no default value - will be provided by EditorProvider
 * This pattern ensures consumers use the provider correctly
 */
const EditorContext = createContext();

// ----------------------------------------------------------------------
// 2. INITIAL STATE DEFINITION
// ----------------------------------------------------------------------
/**
 * Complete initial state structure with all default values
 * All fields are explicitly defined to prevent undefined errors
 */
const initialState = {
  // Project metadata - tracks current editing session
  project: {
    id: crypto.randomUUID(),        // Unique project identifier
    name: 'Untitled Project',        // User-editable project name
    createdAt: new Date().toISOString(), // Creation timestamp
    modifiedAt: new Date().toISOString()  // Last modified timestamp
  },
  
  // UI state - controls interface behavior
  ui: {
    leftCollapsed: false,    // Left panel collapse state
    rightCollapsed: false,   // Right panel collapse state
    activeTab: 'media',      // Active tab in left panel (media/edit/text/audio/effects)
    profileOpen: false,      // Profile menu visibility
    showMobileDrawer: false  // Mobile drawer visibility
  },
  
  // User profile - can be guest or authenticated
  user: {
    id: 'guest',                             // User identifier
    name: 'Guest User',                      // Display name
    email: 'guest@example.com',              // Email address
    plan: 'Free',                             // Subscription plan
    avatar: null,                             // Avatar URL or null
    settings: {                                // User preferences
      theme: 'dark',                          // UI theme preference
      autoSave: true,                          // Auto-save toggle
      exportQuality: '1080p'                   // Default export quality
    }
  },
  
  // Media library - stores all imported assets
  mediaLibrary: {
    videos: [],   // Array of video objects with metadata
    audio: [],    // Array of audio objects with metadata
    images: []    // Array of image objects with metadata
  },
  
  // Processing status - tracks async operations
  processing: {
    import: null,  // Import progress/status
    export: null,  // Export progress/status
    effects: {}    // Per-clip effect processing status
  },
  
  // Chat messages for AI assistant
  chatMessages: [
    {
      id: 1,   // Unique message ID
      type: 'bot',  // 'bot' or 'user'
      message: '👋 Hello! I\'m your AI assistant. How can I help with your video today?',
      timestamp: new Date().toLocaleTimeString() // Display timestamp
    }
  ]
};

// ----------------------------------------------------------------------
// 3. REDUCER FUNCTION - Pure State Updates
// ----------------------------------------------------------------------
/**
 * Reducer handles all state updates in a predictable way
 * Each action type corresponds to a specific state change
 * 
 * @param {Object} state - Current state
 * @param {Object} action - Action with type and payload
 * @returns {Object} New state
 */
const editorReducer = (state, action) => {
  switch (action.type) {
    // Project actions
    case 'SET_PROJECT_NAME':
      return {
        ...state,
        project: {
          ...state.project,
          name: action.payload,
          modifiedAt: new Date().toISOString() // Update timestamp on change
        }
      };
    
    // UI actions
    case 'TOGGLE_PROFILE_MENU':
      return {
        ...state,
        ui: {
          ...state.ui,
          profileOpen: !state.ui.profileOpen // Simple toggle
        }
      };
    
    case 'SET_ACTIVE_TAB':
      return {
        ...state,
        ui: { 
          ...state.ui, 
          activeTab: action.payload // Set active tab ID
        }
      };
    
    // Media library actions
    case 'ADD_MEDIA_ITEM':
      return {
        ...state,
        mediaLibrary: {
          ...state.mediaLibrary,
          // Dynamically add to correct array based on type (videos/audio/images)
          [action.payload.type]: [...state.mediaLibrary[action.payload.type], action.payload.item]
        }
      };
    
    // Chat actions
    case 'ADD_CHAT_MESSAGE':
      return {
        ...state,
        chatMessages: [...state.chatMessages, action.payload] // Append new message
      };
    
    // Processing actions
    case 'SET_EXPORT_STATUS':
      return {
        ...state,
        processing: { ...state.processing, export: action.payload } // Update export status
      };
    
    // User actions
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload } // Merge user updates
      };
    
    // Default: return unchanged state (important for performance)
    default:
      return state;
  }
};

// ----------------------------------------------------------------------
// 4. PROVIDER COMPONENT
// ----------------------------------------------------------------------
/**
 * EditorProvider wraps the app and provides state and actions to all children
 * 
 * @param {Object} props - Component props
 * @param {ReactNode} props.children - Child components
 * @returns {JSX.Element} Provider component
 */
export const EditorProvider = ({ children }) => {
  // Initialize reducer with initialState
  const [state, dispatch] = useReducer(editorReducer, initialState);

  // --------------------------------------------------------------------
  // 5. MEMOIZED ACTION CREATORS
  // --------------------------------------------------------------------
  /**
   * All actions are wrapped in useCallback to maintain reference stability
   * This prevents unnecessary re-renders of consuming components
   */
  
  // Project actions
  const setProjectName = useCallback((name) => {
    dispatch({ type: 'SET_PROJECT_NAME', payload: name });
  }, []); // No dependencies - dispatch is stable

  // UI actions
  const toggleProfileMenu = useCallback(() => {
    dispatch({ type: 'TOGGLE_PROFILE_MENU' });
  }, []);

  const setActiveTab = useCallback((tab) => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  }, []);

  // Media library actions
  const addMediaItem = useCallback((type, item) => {
    dispatch({ type: 'ADD_MEDIA_ITEM', payload: { type, item } });
  }, []);

  // Chat actions
  const addChatMessage = useCallback((message) => {
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: message });
  }, []);

  // Processing actions
  const setExportStatus = useCallback((status) => {
    dispatch({ type: 'SET_EXPORT_STATUS', payload: status });
  }, []);

  // User actions
  const updateUser = useCallback((userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  }, []);

  // --------------------------------------------------------------------
  // 6. MEMOIZED CONTEXT VALUE
  // --------------------------------------------------------------------
  /**
   * Critical performance optimization:
   * useMemo ensures context value only changes when state changes
   * Prevents ALL consumers from re-rendering on every render
   */
  const value = useMemo(() => ({
    state,           // Current state
    dispatch,        // Raw dispatch (for advanced usage)
    setProjectName,  // Action creators
    toggleProfileMenu,
    setActiveTab,
    addMediaItem,
    addChatMessage,
    setExportStatus,
    updateUser
  }), [state]); // Only recreate when state changes

  return (
    <EditorContext.Provider value={value}>
      {children}
    </EditorContext.Provider>
  );
};

// ----------------------------------------------------------------------
// 7. CUSTOM HOOK - Safe Context Consumption
// ----------------------------------------------------------------------
/**
 * useEditor hook provides easy access to EditorContext
 * Includes error checking to ensure proper usage
 * 
 * @returns {Object} Editor context value
 * @throws {Error} If used outside EditorProvider
 */
export const useEditor = () => {
  const context = useContext(EditorContext);
  
  // Guard clause - prevents silent failures
  if (!context) {
    throw new Error('useEditor must be used within EditorProvider');
  }
  
  return context;
};