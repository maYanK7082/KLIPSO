/**
 * ERROR MESSAGE COMPONENT
 * =======================
 * Simple error display with optional retry button
 * 
 * @param {Object} props
 * @param {string} props.message - Error message to display
 * @param {Function} props.onRetry - Optional retry callback
 */

import React from 'react';

export const ErrorMessage = ({ message, onRetry }) => {
  return (
    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
      <p className="text-red-400 text-sm mb-3">{message}</p>
      {onRetry && (
        <button 
          onClick={onRetry}
          className="px-3 py-1 bg-red-500/20 text-red-400 rounded text-sm hover:bg-red-500/30 transition"
        >
          Try Again
        </button>
      )}
    </div>
  );
};