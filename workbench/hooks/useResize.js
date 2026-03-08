/**
 * USE RESIZE HOOK
 * ===============
 * Custom hook for resizable panels and elements
 * Provides real-time resize with min/max constraints
 * 
 * @param {Object} config - Configuration object
 * @param {number} config.initialSize - Starting size
 * @param {number} config.minSize - Minimum allowed size
 * @param {number} config.maxSize - Maximum allowed size
 * @param {string} config.direction - 'horizontal' or 'vertical'
 * @param {string} config.position - 'left', 'right', 'top', 'bottom'
 * @param {Function} config.onResizeEnd - Callback when resize completes
 * 
 * @returns {Object} { size, isResizing, handlers: { onMouseDown } }
 */

import { useState, useCallback, useEffect, useRef } from 'react';

export const useResize = ({
  initialSize = 320,
  minSize = 200,
  maxSize = 600,
  direction = 'horizontal',
  position = 'right',
  onResizeEnd
}) => {
  // --------------------------------------------------------------------
  // 1. STATE
  // --------------------------------------------------------------------
  const [size, setSize] = useState(initialSize);
  const [isResizing, setIsResizing] = useState(false);
  
  // Refs for storing values during drag (prevents closure issues)
  const startPosRef = useRef(0);
  const startSizeRef = useRef(size);

  // --------------------------------------------------------------------
  // 2. DRAG START HANDLER
  // --------------------------------------------------------------------
  /**
   * Called when user grabs resize handle
   * Records starting position and size
   */
  const handleMouseDown = useCallback((e) => {
    e.preventDefault(); // Prevent text selection during drag
    setIsResizing(true);
    
    // Store starting values
    startPosRef.current = direction === 'horizontal' ? e.clientX : e.clientY;
    startSizeRef.current = size;
    
    // Change cursor globally for better UX
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
  }, [size, direction]);

  // --------------------------------------------------------------------
  // 3. DRAG MOVE HANDLER
  // --------------------------------------------------------------------
  /**
   * Called continuously as mouse moves
   * Updates size in real-time based on mouse delta
   */
  const handleMouseMove = useCallback((e) => {
    if (!isResizing) return;
    
    const currentPos = direction === 'horizontal' ? e.clientX : e.clientY;
    let delta = currentPos - startPosRef.current;
    
    // Adjust delta based on position (different panels move differently)
    if (direction === 'horizontal') {
      if (position === 'left') {
        delta = -delta; // Right panel drag reverses
      }
      // Left panel: position 'right' uses delta as is
    } else {
      delta = -delta; // Timeline drag reverses
    }
    
    // Calculate new size with constraints
    const newSize = Math.max(minSize, Math.min(maxSize, startSizeRef.current + delta));
    setSize(newSize);
  }, [isResizing, direction, position, minSize, maxSize]);

  // --------------------------------------------------------------------
  // 4. DRAG END HANDLER
  // --------------------------------------------------------------------
  /**
   * Called when user releases mouse
   * Cleans up and calls onResizeEnd callback
   */
  const handleMouseUp = useCallback(() => {
    if (isResizing) {
      setIsResizing(false);
      document.body.style.cursor = ''; // Restore cursor
      onResizeEnd?.(size); // Call callback if provided
    }
  }, [isResizing, size, onResizeEnd]);

  // --------------------------------------------------------------------
  // 5. EFFECT FOR EVENT LISTENERS
  // --------------------------------------------------------------------
  /**
   * Add global event listeners when resizing starts
   * Remove them when resizing ends or component unmounts
   */
  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      
      // Cleanup function
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // --------------------------------------------------------------------
  // 6. RETURN VALUE
  // --------------------------------------------------------------------
  return { 
    size,               // Current size
    isResizing,         // Whether resize is in progress
    handlers: { 
      onMouseDown: handleMouseDown  // Handler to attach to resize handle
    } 
  };
};