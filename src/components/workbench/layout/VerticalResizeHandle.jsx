/**
 * VERTICAL RESIZE HANDLE COMPONENT
 * =================================
 * Visual handle for vertical resizing (timeline)
 * 
 * @param {Object} props
 * @param {Function} props.onMouseDown - Mouse down handler to start resize
 * @param {boolean} props.isResizing - Whether resize is in progress
 * @param {string} props.position - 'top' or 'bottom' for handle placement
 */

import React from 'react';

export const VerticalResizeHandle = ({ onMouseDown, isResizing, position = 'top' }) => {
  // Position classes for handle placement
  const positionClasses = {
    top: 'top-0 -translate-y-1/2',
    bottom: 'bottom-0 translate-y-1/2'
  };

  return (
    <div
      onMouseDown={onMouseDown}
      className={`absolute left-0 right-0 h-4 cursor-row-resize group z-20 ${positionClasses[position]}`}
    >
      {/* Visual handle line */}
      <div className={`
        absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2
        transition-all duration-150
        ${isResizing 
          ? 'bg-blue-500 scale-y-150' 
          : 'bg-transparent group-hover:bg-blue-400/50'
        }
      `} />
      
      {/* Invisible expanded hit area */}
      <div className="absolute inset-0" />
    </div>
  );
};