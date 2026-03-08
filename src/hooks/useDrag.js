/**
 * USE DRAG HOOK
 * =============
 * Custom hook for drag operations
 * Provides:
 * - Drag start/move/end handlers
 * - Position tracking
 * - Delta calculations
 * - Event cleanup
 * 
 * @param {Object} config - Configuration object
 * @param {Function} config.onDragStart - Called when drag starts
 * @param {Function} config.onDragMove - Called during drag (with delta)
 * @param {Function} config.onDragEnd - Called when drag ends
 * @param {boolean} config.enabled - Whether drag is enabled
 * @returns {Object} Drag handlers and state
 */

import { useState, useCallback, useRef, useEffect } from 'react';

export const useDrag = ({
  onDragStart,
  onDragMove,
  onDragEnd,
  enabled = true
}) => {
  // --------------------------------------------------------------------
  // 1. STATE
  // --------------------------------------------------------------------
  const [isDragging, setIsDragging] = useState(false);
  
  // Refs for storing drag data (prevents closure issues)
  const startPosRef = useRef({ x: 0, y: 0 });
  const dragDataRef = useRef(null);

  // --------------------------------------------------------------------
  // 2. DRAG START HANDLER
  // --------------------------------------------------------------------
  const handleDragStart = useCallback((e, data) => {
    if (!enabled) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // Store start position
    startPosRef.current = { x: e.clientX, y: e.clientY };
    dragDataRef.current = data;
    
    setIsDragging(true);
    onDragStart?.(e, data);
    
    // Add global event listeners
    window.addEventListener('mousemove', handleDragMove);
    window.addEventListener('mouseup', handleDragEnd);
  }, [enabled, onDragStart]);

  // --------------------------------------------------------------------
  // 3. DRAG MOVE HANDLER
  // --------------------------------------------------------------------
  const handleDragMove = useCallback((e) => {
    if (!isDragging) return;
    
    // Calculate delta from start
    const delta = {
      x: e.clientX - startPosRef.current.x,
      y: e.clientY - startPosRef.current.y
    };
    
    onDragMove?.(e, delta, dragDataRef.current);
  }, [isDragging, onDragMove]);

  // --------------------------------------------------------------------
  // 4. DRAG END HANDLER
  // --------------------------------------------------------------------
  const handleDragEnd = useCallback((e) => {
    if (!isDragging) return;
    
    setIsDragging(false);
    onDragEnd?.(e, dragDataRef.current);
    
    // Clean up listeners
    window.removeEventListener('mousemove', handleDragMove);
    window.removeEventListener('mouseup', handleDragEnd);
    
    dragDataRef.current = null;
  }, [isDragging, onDragEnd]);

  // --------------------------------------------------------------------
  // 5. CLEANUP
  // --------------------------------------------------------------------
  useEffect(() => {
    return () => {
      // Clean up listeners on unmount
      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', handleDragEnd);
    };
  }, [handleDragMove, handleDragEnd]);

  // --------------------------------------------------------------------
  // 6. RETURN VALUE
  // --------------------------------------------------------------------
  return {
    isDragging,
    dragHandlers: {
      onMouseDown: handleDragStart
    }
  };
};