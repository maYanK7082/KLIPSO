/**
 * LOADING OVERLAY COMPONENT
 * =========================
 * Full-screen overlay with spinner and message
 * Used during async operations (import, export)
 * 
 * @param {Object} props
 * @param {string} props.message - Loading message to display
 */

import React from 'react';

export const LoadingOverlay = ({ message = 'Processing...' }) => {
  return (
    <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-surface rounded-lg p-6 text-center">
        {/* Spinner */}
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        {/* Message */}
        <p className="text-gray-300">{message}</p>
      </div>
    </div>
  );
};