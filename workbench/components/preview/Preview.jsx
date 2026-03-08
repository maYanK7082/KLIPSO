import React from 'react';

export const Preview = () => {
  return (
    <div className="h-full bg-surface rounded-lg flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/10 flex-shrink-0">
        <h3 className="font-medium">Preview</h3>
      </div>
      
      {/* Fixed: This container properly handles overflow */}
      <div className="flex-1 min-h-0 p-4 overflow-hidden">
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-full max-w-4xl aspect-video bg-black rounded-lg flex items-center justify-center">
            <span className="text-gray-600">Video Preview</span>
          </div>
        </div>
      </div>
      
      <div className="p-4 border-t border-white/10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
            ▶️
          </button>
          <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="w-0 h-full bg-blue-600 rounded-full" />
          </div>
          <span className="text-sm text-gray-400 flex-shrink-0">00:00 / 00:00</span>
        </div>
      </div>
    </div>
  );
};