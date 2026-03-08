/**
 * USE MEDIA QUERY HOOK
 * ====================
 * React hook for responsive design
 * Listens to media query changes and returns match state
 * 
 * @param {string} query - CSS media query (e.g., '(max-width: 768px)')
 * @returns {boolean} Whether media query matches
 * 
 * @example
 * const isMobile = useMediaQuery('(max-width: 768px)');
 */

import { useState, useEffect } from 'react';

export function useMediaQuery(query) {
  // Initialize state with current match
  const [matches, setMatches] = useState(() => {
    // Check if window exists (for SSR compatibility)
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });

  useEffect(() => {
    // Create media query list
    const media = window.matchMedia(query);
    
    // Update state if initial value changed
    if (media.matches !== matches) {
      setMatches(media.matches);
    }

    // Listener for changes
    const listener = (e) => setMatches(e.matches);
    
    // Add listener (modern API)
    media.addEventListener('change', listener);
    
    // Cleanup
    return () => media.removeEventListener('change', listener);
  }, [matches, query]); // Re-run if query changes

  return matches;
}