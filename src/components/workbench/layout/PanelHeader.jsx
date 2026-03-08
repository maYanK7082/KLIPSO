/**
 * PANEL HEADER COMPONENT
 * ======================
 * Reusable header for collapsible panels
 * 
 * @param {Object} props
 * @param {string} props.title - Panel title
 * @param {string} props.icon - Optional icon
 * @param {boolean} props.collapsed - Collapsed state
 * @param {Function} props.onCollapse - Toggle collapse callback
 */

import React from 'react';

export const PanelHeader = ({ title, icon, collapsed, onCollapse }) => {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
      {/* Title with optional icon */}
      <div className="flex items-center gap-2">
        {icon && <span>{icon}</span>}
        {!collapsed && <h3 className="font-medium">{title}</h3>}
      </div>
      
      {/* Collapse toggle button */}
      <button
        onClick={onCollapse}
        className="p-1 hover:bg-white/10 rounded-lg transition"
        title={collapsed ? 'Expand' : 'Collapse'}
      >
        {collapsed ? '→' : '←'}
      </button>
    </div>
  );
};