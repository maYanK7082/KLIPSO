/**
 * LOADING SPINNER COMPONENT
 * =========================
 * Reusable spinner with size variants
 * 
 * @param {Object} props
 * @param {string} props.size - 'sm', 'md', or 'lg'
 * @param {string} props.className - Additional CSS classes
 */

import React from 'react';

export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  // Size mapping
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div 
      className={`
        ${sizes[size]} 
        rounded-full 
        border-t-transparent 
        border-blue-500 
        animate-spin 
        ${className}
      `} 
    />
  );
};