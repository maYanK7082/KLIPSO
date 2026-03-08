/**
 * USE DEBOUNCE HOOK
 * =================
 * Debounces function calls to prevent excessive execution
 * Useful for:
 * - Auto-save while typing
 * - Search inputs
 * - Resize handlers
 * 
 * @param {Function} callback - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 * 
 * @example
 * const debouncedSave = useDebounce((text) => saveToServer(text), 1000);
 */

import { useCallback, useRef } from 'react';

export function useDebounce(callback, delay) {
  // Use ref to store timeout ID across renders
  const timeoutRef = useRef();

  return useCallback((...args) => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]);
}