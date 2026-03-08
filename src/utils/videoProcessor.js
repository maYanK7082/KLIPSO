/**
 * VIDEO PROCESSOR UTILITY
 * =======================
 * Handles all video/audio processing operations:
 * - Import videos with metadata extraction
 * - Thumbnail generation
 * - Frame extraction
 * - Export simulation (to be replaced with real FFmpeg)
 * 
 * @performance Optimizations:
 * - Proper cleanup of object URLs
 * - Promise-based async operations
 * - Error handling
 */

// ----------------------------------------------------------------------
// 1. VIDEO IMPORT
// ----------------------------------------------------------------------
/**
 * Imports a video file and extracts metadata
 * @param {File} file - Video file from input
 * @returns {Promise<Object>} Video object with metadata and thumbnail
 */
export const importVideo = async (file) => {
  return new Promise((resolve, reject) => {
    try {
      // Create video element to get metadata
      const video = document.createElement('video');
      video.preload = 'metadata';
      
      // Create object URL from file
      const url = URL.createObjectURL(file);
      video.src = url;

      // When metadata is loaded, we have duration and dimensions
      video.onloadedmetadata = () => {
        // Generate thumbnail
        const canvas = document.createElement('canvas');
        canvas.width = 160;  // Small thumbnail size
        canvas.height = 90;   // 16:9 aspect ratio
        const ctx = canvas.getContext('2d');
        
        // Seek to 1 second or middle of video (whichever is smaller)
        video.currentTime = Math.min(1, video.duration / 2);
        
        // When seek completes, draw frame to canvas
        video.onseeked = () => {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const thumbnail = canvas.toDataURL('image/jpeg'); // Base64 JPEG
          
          // Resolve with complete video object
          resolve({
            id: crypto.randomUUID(),        // Unique ID
            name: file.name,                 // Original filename
            url: url,                         // Object URL for playback
            thumbnail,                         // Base64 thumbnail
            duration: video.duration,          // Duration in seconds (FULL)
            width: video.videoWidth,           // Video width
            height: video.videoHeight,         // Video height
            type: file.type,                    // MIME type
            size: file.size                      // File size in bytes
          });
        };
      };

      // Handle errors
      video.onerror = () => {
        URL.revokeObjectURL(url); // Clean up URL on error
        reject(new Error('Failed to load video'));
      };
    } catch (error) {
      reject(error);
    }
  });
};

// ----------------------------------------------------------------------
// 2. AUDIO IMPORT
// ----------------------------------------------------------------------
/**
 * Imports an audio file and extracts metadata
 * @param {File} file - Audio file from input
 * @returns {Promise<Object>} Audio object with metadata
 */
export const importAudio = async (file) => {
  return new Promise((resolve) => {
    const audio = document.createElement('audio');
    const url = URL.createObjectURL(file);
    audio.src = url;

    audio.onloadedmetadata = () => {
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        url: url,
        duration: audio.duration, // FULL duration
        type: file.type,
        size: file.size
      });
    };
  });
};

// ----------------------------------------------------------------------
// 3. IMAGE IMPORT
// ----------------------------------------------------------------------
/**
 * Imports an image file
 * @param {File} file - Image file from input
 * @returns {Promise<Object>} Image object with data URL
 */
export const importImage = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        url: e.target.result, // Data URL
        type: file.type,
        size: file.size
      });
    };
    reader.readAsDataURL(file);
  });
};

// ----------------------------------------------------------------------
// 4. EXPORT SIMULATION
// ----------------------------------------------------------------------
/**
 * Simulates video export process
 * TODO: Replace with actual FFmpeg.wasm implementation
 * 
 * @param {string} format - Export format (mp4, mov, gif)
 * @param {string} quality - Export quality (720p, 1080p, 4k)
 * @param {Array} tracks - Timeline tracks (for real implementation)
 * @returns {Promise<Object>} Progress updates
 */
export const exportVideo = async (format = 'mp4', quality = '1080p', tracks) => {
  return new Promise((resolve) => {
    let progress = 0;
    
    // Simulate progress updates every 500ms
    const interval = setInterval(() => {
      progress += 10;
      
      if (progress <= 100) {
        // Progress update
        resolve({
          progress,
          message: `Exporting... ${progress}%`,
          complete: false
        });
      }
      
      if (progress >= 100) {
        // Export complete
        clearInterval(interval);
        resolve({
          progress: 100,
          message: 'Export complete!',
          complete: true,
          url: '#' // Placeholder for download URL
        });
      }
    }, 500);
  });
};

// ----------------------------------------------------------------------
// 5. FRAME EXTRACTION
// ----------------------------------------------------------------------
/**
 * Extracts a single frame from a video at specified time
 * @param {string} videoUrl - Object URL of video
 * @param {number} time - Time in seconds
 * @returns {Promise<Object>} Frame data URL
 */
export const extractFrame = async (videoUrl, time) => {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.src = videoUrl;
    video.currentTime = time;
    
    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      
      resolve({
        url: canvas.toDataURL('image/jpeg'),
        time
      });
      
      URL.revokeObjectURL(videoUrl); // Clean up
    };
  });
};

// ----------------------------------------------------------------------
// 6. FORMAT DURATION
// ----------------------------------------------------------------------
/**
 * Formats seconds to MM:SS format
 * @param {number} seconds - Duration in seconds
 * @returns {string} Formatted time
 */
export const formatDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};