import React, { useState, useRef, useEffect } from 'react';

const EditorSpace = ({ setCurrentView }) => {
  const [isNavbarVisible, setIsNavbarVisible] = useState(false);
  const [videoClips, setVideoClips] = useState([]);
  const [importedVideos, setImportedVideos] = useState([]);
  const [currentClip, setCurrentClip] = useState(0);
  const [textOverlays, setTextOverlays] = useState([]);
  const [currentText, setCurrentText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('none'); 
  const [volume, setVolume] = useState(100);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [frameRate, setFrameRate] = useState(30);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [workspace, setWorkspace] = useState('editing');
  const [selectedTool, setSelectedTool] = useState('select');
  const [isLoading, setIsLoading] = useState(false);
  const [timelineZoom, setTimelineZoom] = useState(1);
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [waveformData, setWaveformData] = useState([]);
  const [showAudioWaveform, setShowAudioWaveform] = useState(true);
  const [audioMuted, setAudioMuted] = useState(false);

  const [panelSizes, setPanelSizes] = useState({
    leftPanel: 300,
    rightPanel: 350,
    topPanel: 50,
    timeline: 250,
  });

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const timelineRef = useRef(null);

  const tools = [
    { id: 'select', name: 'Selection Tool', icon: '↖️', shortcut: 'V', action: () => console.log('Select tool active') },
    { id: 'razor', name: 'Razor Tool', icon: '✂️', shortcut: 'C', action: () => console.log('Razor tool active') },
    { id: 'slip', name: 'Slip Tool', icon: '↔️', shortcut: 'Y', action: () => console.log('Slip tool active') },
    { id: 'pen', name: 'Pen Tool', icon: '🖋️', shortcut: 'P', action: () => console.log('Pen tool active') },
    { id: 'hand', name: 'Hand Tool', icon: '✋', shortcut: 'H', action: () => console.log('Hand tool active') },
    { id: 'type', name: 'Type Tool', icon: 'T', shortcut: 'T', action: () => console.log('Type tool active') }
  ];

  const advancedFilters = [
    { id: 'none', name: 'Original', css: {} },
    { id: 'warm', name: 'Warm', css: { filter: 'sepia(0.3) saturate(1.4) hue-rotate(-10deg)' } },
    { id: 'cool', name: 'Cool', css: { filter: 'brightness(1.1) hue-rotate(180deg) saturate(1.3)' } },
    { id: 'bw', name: 'Black & White', css: { filter: 'grayscale(1)' } },
    { id: 'vintage', name: 'Vintage', css: { filter: 'sepia(0.5) contrast(1.2) brightness(0.9)' } },
    { id: 'cinematic', name: 'Cinematic', css: { filter: 'contrast(1.3) brightness(0.9) saturate(1.1)' } },
    { id: 'dramatic', name: 'Dramatic', css: { filter: 'contrast(1.5) brightness(0.8) saturate(1.2)' } },
    { id: 'vibrant', name: 'Vibrant', css: { filter: 'saturate(1.8) contrast(1.2) brightness(1.1)' } }
  ];

  const workspaceButtons = [
    { id: 'editing', label: 'Editing' },
    { id: 'color', label: 'Color' },
    { id: 'audio', label: 'Audio' },
    { id: 'effects', label: 'Effects' },
    { id: 'export', label: 'AI Tools' }
  ];

  const handleVideoImport = (event) => {
    const files = event.target.files;
    if (files.length > 0) {
      setIsLoading(true);
      const file = files[0];
      if (file.type.startsWith('video/')) {
        const videoUrl = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.src = videoUrl;
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          const duration = Math.round(video.duration);
          const newVideo = {
            id: Date.now(),
            name: file.name,
            url: videoUrl,
            duration: duration,
            type: 'video',
            thumbnail: ' 📹 ',
            file: file,
            hasAudio: true
          };
          const newClip = {
            id: Date.now() + 1,
            name: file.name.replace(/\.[^/.]+$/, ""),
            start: 0,
            end: duration,
            duration: duration,
            videoUrl: videoUrl,
            type: 'video',
            volume: 100,
            selected: true,
            trimStart: 0,
            trimEnd: duration
          };
          setImportedVideos([newVideo]);
          setVideoClips([newClip]);
          setVideoDuration(duration);
          setCurrentClip(0);
          const waveform = Array.from({ length: 200 }, () => Math.random() * 40 + 10);
          setWaveformData(waveform);
          setIsLoading(false);
        };
      }
    }
    event.target.value = '';
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const togglePlayback = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(err => console.error(err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = (e) => {
    const time = e.target.currentTime;
    setCurrentTime(time);
    setCurrentFrame(Math.round(time * frameRate));
  };

  const formatTime = (seconds) => {
    if (!seconds && seconds !== 0) return '00:00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * frameRate);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  };

  const handleSave = () => {
    const projectData = {
      videoClips,
      importedVideos,
      textOverlays,
      workspace
    };
    localStorage.setItem('videoEditorProject', JSON.stringify(projectData));
    alert('Project saved successfully!');
  };

  return (
    <div className="h-screen flex flex-col bg-gray-950 text-white font-sans overflow-hidden">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleVideoImport} 
        accept="video/*" 
        className="hidden" 
      />

      {/* TOP MENU BAR */}
      <div className="flex-shrink-0 flex items-center justify-between px-3 py-2 bg-gray-900 border-b border-gray-800 z-50">
        <div className="flex items-center space-x-6">
          <button 
            onClick={() => setCurrentView('landing')}
            className="flex items-center space-x-2 px-3 py-1 hover:bg-gray-800 rounded text-gray-400 hover:text-white transition-colors"
          >
            <span className="text-lg">←</span>
            <span className="text-xs font-medium">Back to Home</span>
          </button>
          
          <div className="flex items-center space-x-1">
            {workspaceButtons.map((ws) => (
              <button
                key={ws.id}
                onClick={() => setWorkspace(ws.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  workspace === ws.id 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
              >
                {ws.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={triggerFileInput}
            className="flex items-center space-x-2 bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded text-xs font-medium border border-gray-700 transition-colors"
          >
            <span>Import</span>
          </button>
          <button 
            onClick={handleSave}
            className="flex items-center space-x-2 bg-green-600 hover:bg-green-500 px-3 py-1.5 rounded text-xs font-bold transition-all shadow-md"
          >
            <span>Save Project</span>
          </button>
        </div>
      </div>

      {/* MAIN EDITING AREA */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT PANEL */}
        <div 
          className="h-full flex flex-col border-r border-gray-800 bg-gray-900 z-10 shadow-xl"
          style={{ width: `${panelSizes.leftPanel}px` }}
        >
          <div className="flex-shrink-0 p-3 border-b border-gray-800">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Tools</h3>
            <div className="grid grid-cols-3 gap-1">
              {tools.map(tool => (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  title={tool.name}
                  className={`flex flex-col items-center justify-center p-2 rounded transition-all ${
                    selectedTool === tool.id 
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
                      : 'text-gray-500 hover:bg-gray-800 hover:text-gray-300'
                  }`}
                >
                  <span className="text-lg mb-0.5">{tool.icon}</span>
                  <span className="text-[9px] font-bold">{tool.shortcut}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div className="flex border-b border-gray-800 bg-gray-900/50">
              <button className="px-4 py-2 text-xs font-bold border-b-2 border-blue-500 text-white">Project Media</button>
              <button className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-300">Effects</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {importedVideos.length === 0 ? (
                <div 
                  className="h-40 border-2 border-dashed border-gray-800 rounded-lg flex flex-col items-center justify-center p-4 text-center cursor-pointer hover:border-gray-700 transition-colors"
                  onClick={triggerFileInput}
                >
                  <span className="text-2xl mb-2 text-gray-700">📁</span>
                  <p className="text-xs text-gray-500 font-medium">Click to import video</p>
                </div>
              ) : (
                importedVideos.map(video => (
                  <div 
                    key={video.id}
                    className="group relative bg-gray-800 rounded-md overflow-hidden border border-gray-700 hover:border-blue-500/50 transition-all cursor-move"
                  >
                    <div className="aspect-video bg-black flex items-center justify-center text-2xl group-hover:scale-105 transition-transform duration-300">
                      {video.thumbnail}
                    </div>
                    <div className="p-2 bg-gray-800/90 backdrop-blur-sm border-t border-gray-700">
                      <div className="text-[11px] font-medium truncate text-gray-200">{video.name}</div>
                      <div className="text-[10px] text-gray-500 flex justify-between mt-1">
                        <span>{video.type.toUpperCase()}</span>
                        <span>{formatTime(video.duration)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* CENTER PREVIEW AREA */}
        <div className="flex-1 flex flex-col bg-black relative">
          <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
            <div className="w-full h-full max-w-5xl max-h-full flex items-center justify-center bg-gray-950 shadow-2xl relative group overflow-hidden rounded-sm border border-gray-800">
              {videoClips.length > 0 ? (
                <video
                  ref={videoRef}
                  src={videoClips[0].videoUrl}
                  className="max-w-full max-h-full object-contain"
                  style={advancedFilters.find(f => f.id === selectedFilter)?.css}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => setIsPlaying(false)}
                />
              ) : (
                <div className="flex flex-col items-center text-gray-800">
                  <div className="text-6xl mb-4 opacity-20">🎬</div>
                  <p className="text-sm font-bold tracking-widest opacity-30">PREVIEW MONITOR</p>
                </div>
              )}
            </div>
          </div>

          <div className="h-12 flex-shrink-0 bg-gray-900 border-t border-gray-800 flex items-center justify-between px-6">
            <div className="flex items-center space-x-6">
              <button className="text-gray-400 hover:text-white transition-colors text-sm">⏮</button>
              <button 
                onClick={togglePlayback}
                className="w-8 h-8 flex items-center justify-center bg-white text-black rounded-full hover:scale-110 transition-transform shadow-lg"
              >
                {isPlaying ? '⏸' : '▶'}
              </button>
              <button className="text-gray-400 hover:text-white transition-colors text-sm">⏭</button>
            </div>
            
            <div className="absolute left-1/2 -translate-x-1/2 font-mono text-xs tracking-widest text-blue-400 bg-black/40 px-3 py-1 rounded-full border border-gray-800">
              {formatTime(currentTime)} <span className="text-gray-600 mx-1">/</span> {formatTime(videoDuration)}
            </div>

            <div className="flex items-center space-x-4">
              <button className="text-[10px] font-bold text-gray-500 hover:text-white px-2 py-1 border border-gray-800 rounded">100%</button>
              <button className="text-gray-400 hover:text-white text-sm">⚙️</button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL - MODIFIED FOR AI TOOLS */}
        <div 
          className="h-full flex flex-col border-l border-gray-800 bg-gray-900 z-10 shadow-2xl"
          style={{ width: `${panelSizes.rightPanel}px` }}
        >
          {workspace === 'export' ? (
            <div className="p-4 flex flex-col h-full">
              <h2 className="text-sm font-bold uppercase tracking-wider mb-6 text-blue-400">AI Tools</h2>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-lg text-sm font-bold transition-all shadow-lg active:scale-95">
                  Auto Summarize
                </button>
                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-lg text-sm font-bold transition-all shadow-lg active:scale-95">
                  Enhancement
                </button>
                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white p-3 rounded-lg text-sm font-bold transition-all shadow-lg active:scale-95">
                  Auto Captions
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/50">
                <h2 className="text-sm font-bold uppercase tracking-wider">Inspector</h2>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                  <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {videoClips.length > 0 ? (
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase block mb-3 tracking-widest">Filters</label>
                      <div className="grid grid-cols-2 gap-2">
                        {advancedFilters.map(filter => (
                          <button
                            key={filter.id}
                            onClick={() => setSelectedFilter(filter.id)}
                            className={`p-2 text-[10px] rounded border transition-all ${
                              selectedFilter === filter.id 
                                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
                                : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700'
                            }`}
                          >
                            {filter.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-800">
                      <button className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-xs font-bold transition-all shadow-lg">
                        Export Video
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4">
                    <span className="text-3xl mb-3 opacity-20">⚙️</span>
                    <p className="text-xs text-gray-600 font-medium italic">Select a clip to adjust properties</p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* AUDIO METERS */}
          {videoClips.length > 0 && (
            <div className="p-3 border-t border-gray-800 bg-black/20">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[10px] font-bold text-gray-500 uppercase">Audio Level</h3>
                <span className="text-[10px] font-mono text-green-500">-{100-volume}dB</span>
              </div>
              <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden flex space-x-0.5 p-0.5">
                <div className="h-full bg-green-500 transition-all duration-100" style={{ width: `${volume * 0.7}%` }}></div>
                <div className="h-full bg-yellow-500 transition-all duration-100" style={{ width: `${volume * 0.2}%` }}></div>
                <div className="h-full bg-red-500 transition-all duration-100" style={{ width: `${volume * 0.1}%` }}></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TIMELINE AREA */}
      <div 
        className="bg-gray-900 border-t border-gray-800 flex flex-col z-20 shadow-2xl"
        style={{ height: `${panelSizes.timeline}px` }}
      >
        <div className="h-10 flex-shrink-0 flex items-center justify-between px-4 bg-gray-900 border-b border-gray-800">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setAudioMuted(!audioMuted)}
              className={`text-sm transition-colors ${audioMuted ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
            >
              {audioMuted ? '🔇' : '🔉'}
            </button>
            <input 
              type="range" 
              min="0" max="100"
              value={volume}
              onChange={(e) => setVolume(parseInt(e.target.value))}
              className="w-24 h-1 bg-gray-800 appearance-none rounded-full accent-blue-500 cursor-pointer" 
            />
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 bg-black/30 px-3 py-1 rounded-md border border-gray-800">
              <span className="text-[10px] font-bold text-gray-500">ZOOM</span>
              <input 
                type="range" 
                min="0.5" max="3" step="0.1" 
                value={timelineZoom}
                onChange={(e) => setTimelineZoom(parseFloat(e.target.value))}
                className="w-20 h-1 bg-gray-700 appearance-none rounded-full accent-blue-500 cursor-pointer" 
              />
            </div>
            <div className="flex space-x-2">
              <button className="w-6 h-6 flex items-center justify-center rounded bg-gray-800 text-xs hover:bg-gray-700">🔍</button>
              <button className="w-6 h-6 flex items-center justify-center rounded bg-gray-800 text-xs hover:bg-gray-700">📋</button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-hidden bg-gray-950 relative custom-scrollbar scroll-smooth">
          <div className="h-6 w-[5000px] border-b border-gray-900 flex relative bg-gray-900/30">
            {Array.from({ length: 50 }).map((_, i) => (
              <div 
                key={i} 
                className="absolute border-l border-gray-800 h-full flex flex-col justify-end"
                style={{ left: `${i * 100 * timelineZoom}px` }}
              >
                <span className="text-[8px] text-gray-600 font-mono mb-0.5 pl-1">{formatTime(i * 5)}</span>
                <div className="h-1 w-px bg-gray-700"></div>
              </div>
            ))}
          </div>

          <div className="p-2 w-[5000px] space-y-1 mt-2">
            <div className="h-16 bg-gray-900/40 rounded-md flex items-center relative border border-gray-800/50 group hover:bg-gray-900/60 transition-colors">
              <div className="sticky left-0 w-24 h-full bg-gray-800/90 backdrop-blur-sm flex flex-col items-center justify-center text-[9px] font-black text-gray-500 border-r border-gray-700 z-10 shadow-lg">
                <span className="mb-1 text-blue-500">V1</span>
                <span>VIDEO</span>
              </div>
              {videoClips.map(clip => (
                <div 
                  key={clip.id}
                  className={`absolute h-12 bg-blue-600/30 border-y border-x border-blue-500/50 rounded flex items-center px-3 cursor-pointer transition-all hover:bg-blue-600/40 ${clip.selected ? 'ring-2 ring-blue-400 ring-inset' : ''}`}
                  style={{ 
                    left: `${100 + (clip.start * 20 * timelineZoom)}px`, 
                    width: `${clip.duration * 20 * timelineZoom}px` 
                  }}
                >
                  <div className="flex items-center space-x-2 overflow-hidden">
                    <span className="text-[10px] font-bold text-blue-200 truncate">{clip.name}</span>
                  </div>
                  <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-blue-500/30 cursor-ew-resize hover:bg-blue-400"></div>
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-500/30 cursor-ew-resize hover:bg-blue-400"></div>
                </div>
              ))}
            </div>

            <div className="h-12 bg-gray-900/40 rounded-md flex items-center relative border border-gray-800/50 group hover:bg-gray-900/60 transition-colors">
              <div className="sticky left-0 w-24 h-full bg-gray-800/90 backdrop-blur-sm flex flex-col items-center justify-center text-[9px] font-black text-gray-500 border-r border-gray-700 z-10 shadow-lg">
                <span className="mb-1 text-green-500">A1</span>
                <span>AUDIO</span>
              </div>
              {videoClips.map(clip => (
                <div 
                  key={`audio-${clip.id}`}
                  className="absolute h-8 bg-green-600/20 border border-green-500/30 rounded flex items-center px-1 overflow-hidden"
                  style={{ 
                    left: `${100 + (clip.start * 20 * timelineZoom)}px`, 
                    width: `${clip.duration * 20 * timelineZoom}px` 
                  }}
                >
                  <div className="flex items-center space-x-[1px] w-full h-full opacity-40">
                    {waveformData.map((h, i) => (
                      <div key={i} className="bg-green-400 flex-1 rounded-full" style={{ height: `${h}%` }}></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div 
            className="absolute top-0 bottom-0 w-px bg-red-500 z-30 shadow-[0_0_10px_rgba(239,68,68,0.5)] pointer-events-none"
            style={{ left: `${100 + (currentTime * 20 * timelineZoom)}px` }}
          >
            <div className="w-3 h-3 bg-red-500 rounded-b-sm -ml-[6px] relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-screen bg-red-500/30"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorSpace;