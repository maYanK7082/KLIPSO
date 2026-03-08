/**
 * TIMELINE CONTEXT - Video/Audio Timeline State with Undo/Redo
 * ============================================================
 */

import React, { createContext, useContext, useReducer, useMemo, useCallback, useRef } from 'react';

// ----------------------------------------------------------------------
// 1. CONTEXT CREATION
// ----------------------------------------------------------------------
const TimelineContext = createContext();

// ----------------------------------------------------------------------
// 2. HISTORY STACK - Custom Undo/Redo Implementation
// ----------------------------------------------------------------------
const createHistoryStack = () => {
  let past = [];
  let future = [];
  let currentState = null;

  return {
    push: (state) => {
      if (currentState) {
        past = [...past, currentState];
      }
      currentState = state;
      future = [];
    },
    undo: () => {
      if (past.length > 0) {
        future = [currentState, ...future];
        currentState = past[past.length - 1];
        past = past.slice(0, -1);
      }
      return currentState;
    },
    redo: () => {
      if (future.length > 0) {
        past = [...past, currentState];
        currentState = future[0];
        future = future.slice(1);
      }
      return currentState;
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
    reset: (state) => {
      past = [];
      future = [];
      currentState = state;
    }
  };
};

// ----------------------------------------------------------------------
// 3. INITIAL TIMELINE STATE
// ----------------------------------------------------------------------
const initialState = {
  tracks: [
    {
      id: 'video-1',
      type: 'video',
      name: 'Video Track 1',
      muted: false,
      locked: false,
      clips: []
    },
    {
      id: 'video-2',
      type: 'video',
      name: 'Video Track 2',
      muted: false,
      locked: false,
      clips: []
    },
    {
      id: 'audio-1',
      type: 'audio',
      name: 'Audio Track 1',
      muted: false,
      locked: false,
      clips: []
    }
  ],
  duration: 120,
  zoom: 1,
  currentTime: 0,
  selectedClips: [],
  scrollX: 0,
  scrollY: 0,
  isDragging: false,
  isResizing: false
};

// ----------------------------------------------------------------------
// 4. TIMELINE REDUCER - All Timeline Operations
// ----------------------------------------------------------------------
const timelineReducer = (state, action) => {
  switch (action.type) {
    case 'SET_TRACKS':
      return { ...state, tracks: action.payload };

    case 'ADD_TRACK':
      return { ...state, tracks: [...state.tracks, action.payload] };

    case 'UPDATE_TRACK':
      return {
        ...state,
        tracks: state.tracks.map(track =>
          track.id === action.payload.id ? action.payload : track
        )
      };

    // Clip operations with Duration Validation FIX
    case 'ADD_CLIP': {
      const { trackId, clip } = action.payload;
      
      const newTracks = state.tracks.map(track =>
        track.id === trackId
          ? { ...track, clips: [...track.clips, clip] }
          : track
      );
      
      const clipEndTime = clip.start + clip.duration;
      const validEndTime = !isNaN(clipEndTime) && isFinite(clipEndTime) ? clipEndTime : 0;
      const newDuration = Math.max(state.duration, validEndTime);
      
      return { ...state, tracks: newTracks, duration: newDuration };
    }

    case 'UPDATE_CLIP': {
      const { clipId, updates } = action.payload;
      
      const newTracks = state.tracks.map(track => ({
        ...track,
        clips: track.clips.map(clip =>
          clip.id === clipId ? { ...clip, ...updates } : clip
        )
      }));
      
      let maxEndTime = 0;
      newTracks.forEach(track => {
        track.clips.forEach(clip => {
          const endTime = clip.start + clip.duration;
          if (!isNaN(endTime) && isFinite(endTime) && endTime > maxEndTime) {
            maxEndTime = endTime;
          }
        });
      });
      
      const newDuration = Math.max(state.duration, maxEndTime);
      return { ...state, tracks: newTracks, duration: newDuration };
    }

    case 'REMOVE_CLIP': {
      const newTracks = state.tracks.map(track => ({
        ...track,
        clips: track.clips.filter(clip => clip.id !== action.payload)
      }));
      
      let maxEndTime = 0;
      newTracks.forEach(track => {
        track.clips.forEach(clip => {
          const endTime = clip.start + clip.duration;
          if (!isNaN(endTime) && isFinite(endTime) && endTime > maxEndTime) {
            maxEndTime = endTime;
          }
        });
      });
      
      const newDuration = Math.max(30, maxEndTime + 5);
      return { ...state, tracks: newTracks, duration: newDuration };
    }

    case 'MOVE_CLIP': {
      const { clipId, newTrackId, newStart } = action.payload;
      let movedClip = null;
      
      const newTracks = state.tracks.map(track => {
        const clipIndex = track.clips.findIndex(c => c.id === clipId);
        if (clipIndex !== -1) {
          movedClip = { ...track.clips[clipIndex], start: newStart };
          return {
            ...track,
            clips: track.clips.filter((_, i) => i !== clipIndex)
          };
        }
        return track;
      });

      if (movedClip) {
        const finalTracks = newTracks.map(track =>
          track.id === newTrackId
            ? { 
                ...track, 
                clips: [...track.clips, movedClip].sort((a, b) => a.start - b.start) 
              }
            : track
        );
        
        let maxEndTime = 0;
        finalTracks.forEach(track => {
          track.clips.forEach(clip => {
            const endTime = clip.start + clip.duration;
            if (endTime > maxEndTime) {
              maxEndTime = endTime;
            }
          });
        });
        
        const newDuration = Math.max(state.duration, maxEndTime);
        return { ...state, tracks: finalTracks, duration: newDuration };
      }
      return state;
    }

    case 'SET_CURRENT_TIME':
      return { 
        ...state, 
        currentTime: Math.max(0, Math.min(state.duration, action.payload)) 
      };

    case 'SET_ZOOM':
      return { 
        ...state, 
        zoom: Math.max(0.5, Math.min(5, action.payload)) 
      };

    case 'SET_DURATION':
      return { ...state, duration: action.payload };

    case 'SET_SELECTED_CLIPS':
      return { ...state, selectedClips: action.payload };

    case 'SET_DRAGGING':
      return { ...state, isDragging: action.payload };

    case 'SET_RESIZING':
      return { ...state, isResizing: action.payload };

    default:
      return state;
  }
};

// ----------------------------------------------------------------------
// 5. TIMELINE PROVIDER - With Undo/Redo Integration
// ----------------------------------------------------------------------
export const TimelineProvider = ({ children }) => {
  const [state, dispatch] = useReducer(timelineReducer, initialState);
  const historyStack = useRef(createHistoryStack());
  
  React.useEffect(() => {
    historyStack.current.reset(state);
  }, []);

  const dispatchWithHistory = useCallback((action) => {
    const ignoreActions = [
      'SET_CURRENT_TIME', 'SET_ZOOM', 'SET_SCROLL_X', 
      'SET_SCROLL_Y', 'SET_DRAGGING', 'SET_RESIZING'
    ];
    
    if (!ignoreActions.includes(action.type)) {
      historyStack.current.push(state);
    }
    
    dispatch(action);
  }, [state]);

  const undo = useCallback(() => {
    if (historyStack.current.canUndo()) {
      const previousState = historyStack.current.undo();
      if (previousState) {
        dispatch({ type: 'SET_TRACKS', payload: previousState.tracks });
        dispatch({ type: 'SET_DURATION', payload: previousState.duration });
        dispatch({ type: 'SET_SELECTED_CLIPS', payload: previousState.selectedClips });
      }
    }
  }, []);

  const redo = useCallback(() => {
    if (historyStack.current.canRedo()) {
      const nextState = historyStack.current.redo();
      if (nextState) {
        dispatch({ type: 'SET_TRACKS', payload: nextState.tracks });
        dispatch({ type: 'SET_DURATION', payload: nextState.duration });
        dispatch({ type: 'SET_SELECTED_CLIPS', payload: nextState.selectedClips });
      }
    }
  }, []);

  const canUndo = useCallback(() => historyStack.current.canUndo(), []);
  const canRedo = useCallback(() => historyStack.current.canRedo(), []);

  const value = useMemo(() => ({
    state,
    dispatch: dispatchWithHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    setTracks: (tracks) => dispatchWithHistory({ type: 'SET_TRACKS', payload: tracks }),
    addTrack: (type) => {
      const newTrack = {
        id: `${type}-${Date.now()}`,
        type,
        name: `${type === 'video' ? 'Video' : 'Audio'} Track ${state.tracks.filter(t => t.type === type).length + 1}`,
        muted: false,
        locked: false,
        clips: []
      };
      dispatchWithHistory({ type: 'ADD_TRACK', payload: newTrack });
    },
    updateTrack: (track) => dispatchWithHistory({ type: 'UPDATE_TRACK', payload: track }),
    addClip: (trackId, clip) => dispatchWithHistory({ 
      type: 'ADD_CLIP', 
      payload: { trackId, clip } 
    }),
    updateClip: (clipId, updates) => dispatchWithHistory({ 
      type: 'UPDATE_CLIP', 
      payload: { clipId, updates } 
    }),
    removeClip: (clipId) => dispatchWithHistory({ 
      type: 'REMOVE_CLIP', 
      payload: clipId 
    }),
    moveClip: (clipId, newTrackId, newStart) => dispatchWithHistory({ 
      type: 'MOVE_CLIP', 
      payload: { clipId, newTrackId, newStart } 
    }),
    setCurrentTime: (time) => dispatch({ type: 'SET_CURRENT_TIME', payload: time }),
    setZoom: (zoom) => dispatch({ type: 'SET_ZOOM', payload: zoom }),
    setDuration: (duration) => dispatchWithHistory({ type: 'SET_DURATION', payload: duration }),
    setSelectedClips: (clips) => dispatch({ type: 'SET_SELECTED_CLIPS', payload: clips }),
    setDragging: (isDragging) => dispatch({ type: 'SET_DRAGGING', payload: isDragging }),
    setResizing: (isResizing) => dispatch({ type: 'SET_RESIZING', payload: isResizing })
  }), [state, dispatchWithHistory, undo, redo, canUndo, canRedo]);

  return (
    <TimelineContext.Provider value={value}>
      {children}
    </TimelineContext.Provider>
  );
};

export const useTimeline = () => {
  const context = useContext(TimelineContext);
  if (!context) {
    throw new Error('useTimeline must be used within TimelineProvider');
  }
  return context;
};