/**
 * HORIZONTAL RESIZE HANDLE COMPONENT
 * ===================================
 * Visual handle for horizontal resizing
 * 
 * @param {Object} props
 * @param {Function} props.onMouseDown - Mouse down handler to start resize
 * @param {boolean} props.isResizing - Whether resize is in progress
 * @param {string} props.position - 'left' or 'right' for handle placement
 */

import React from 'react';

export const HorizontalResizeHandle = ({ onMouseDown, isResizing, position = 'right' }) => {
  // Position classes for handle placement
  const positionClasses = {
    right: 'right-0 translate-x-1/2',
    left: 'left-0 -translate-x-1/2'
  };

  return (
    <div
      onMouseDown={onMouseDown}
      className={`absolute top-0 bottom-0 w-4 cursor-col-resize group z-20 ${positionClasses[position]}`}
    >
      {/* Visual handle line */}
      <div className={`
        absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2
        transition-all duration-150
        ${isResizing 
          ? 'bg-blue-500 scale-x-150' 
          : 'bg-transparent group-hover:bg-blue-400/50'
        }
      `} />
      
      {/* Invisible expanded hit area for easier grabbing */}
      <div className="absolute inset-0" />
    </div>
  );
};