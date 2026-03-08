/**
 * CHATBOT COMPONENT - AI Assistant
 * =================================
 * Provides natural language interface for video editing
 * Features:
 * - Command processing for common editing tasks
 * - Context-aware suggestions based on timeline state
 * - Quick actions grid (collapsible)
 * - Message history with timestamps
 * 
 * @param {Object} props - Component props
 * @param {boolean} props.collapsed - Whether panel is collapsed
 * @param {Function} props.onCollapse - Toggle collapse callback
 */

import React, { useState, useCallback, useRef, useEffect, memo } from 'react';
import { useEditor } from '../../../context/EditorContext';
import { useTimeline } from '../../../context/TimelineContext';

// ----------------------------------------------------------------------
// 1. COMMAND HANDLERS - Centralized Command Processing
// ----------------------------------------------------------------------
/**
 * Each command handler is a pure function that takes args and context
 * This makes commands easy to test and extend
 */
const commandHandlers = {
  /**
   * Add text command - opens text tab
   */
  addtext: async (args, context) => {
    const { setActiveTab, addChatMessage } = context;
    setActiveTab('text');
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "I've opened the Text panel. You can now choose from Titles, Subtitles, or Captions.",
      timestamp: new Date().toLocaleTimeString()
    });
    return "Text panel opened";
  },

  /**
   * Add music command - opens audio tab
   */
  addmusic: async (args, context) => {
    const { setActiveTab, addChatMessage } = context;
    setActiveTab('audio');
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "Audio panel opened. You can add music from your Media Library.",
      timestamp: new Date().toLocaleTimeString()
    });
    return "Audio panel opened";
  },

  /**
   * Add filter command - opens effects tab
   */
  addfilter: async (args, context) => {
    const { setActiveTab, addChatMessage } = context;
    setActiveTab('effects');
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "Effects panel opened. Select a clip and choose a filter to apply.",
      timestamp: new Date().toLocaleTimeString()
    });
    return "Effects panel opened";
  },

  /**
   * Speed up command - provides guidance
   */
  speedup: async (args, context) => {
    const { addChatMessage } = context;
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "🚀 Select a clip on the timeline and use the speed controls in the Edit panel.",
      timestamp: new Date().toLocaleTimeString()
    });
    return "Speed guide";
  },

  /**
   * Export command - shows export options
   */
  export: async (args, context) => {
    const { addChatMessage } = context;
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "📤 Export options: MP4 (1080p), MOV, or GIF. What would you like?",
      timestamp: new Date().toLocaleTimeString()
    });
    return "Export options shown";
  },

  /**
   * Add track command - creates new track
   */
  addtrack: async (args, context) => {
    const { addTrack, addChatMessage } = context;
    const type = args?.includes('audio') ? 'audio' : 'video';
    if (addTrack) {
      addTrack(type);
      addChatMessage({
        id: Date.now(),
        type: 'bot',
        message: `🎞️ New ${type} track added to the timeline.`,
        timestamp: new Date().toLocaleTimeString()
      });
    }
    return "Track added";
  },

  /**
   * Help command - lists all available commands
   */
  help: async (args, context) => {
    const { addChatMessage } = context;
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: `🤖 I can help with:\n• "Add text" - Open text panel\n• "Add title" - Start a new title\n• "Add music" - Open audio panel\n• "Add filter" - Open effects\n• "Speed up" - Speed control\n• "Export" - Export options\n• "Add track" - New video/audio track`,
      timestamp: new Date().toLocaleTimeString()
    });
    return "Help shown";
  }
};

// ----------------------------------------------------------------------
// 2. QUICK ACTIONS - Predefined commands for UI buttons
// ----------------------------------------------------------------------
const quickActions = [
  { id: 'text', label: 'Add Text', command: 'add text' },
  { id: 'music', label: 'Add Music', command: 'add music' },
  { id: 'filter', label: 'Add Filter', command: 'add filter' },
  { id: 'speed', label: 'Speed Up', command: 'speed up' },
  { id: 'export', label: 'Export', command: 'export' },
  { id: 'track', label: 'Add Track', command: 'add track' },
  { id: 'help', label: 'Help', command: 'help' }
];

// ----------------------------------------------------------------------
// 3. MAIN COMPONENT
// ----------------------------------------------------------------------
function Chatbot({ collapsed, onCollapse }) {
  // --------------------------------------------------------------------
  // 3.1 State
  // --------------------------------------------------------------------
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [suggestions, setSuggestions] = useState([
    "How do I add text?",
    "Add background music",
    "Apply a filter",
    "Export video",
    "Help"
  ]);
  
  // --------------------------------------------------------------------
  // 3.2 Context Hooks
  // --------------------------------------------------------------------
  const editor = useEditor();
  const timeline = useTimeline();
  
  const { state, addChatMessage, setActiveTab, addTrack } = editor;
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Check if timeline has any clips (for context-aware suggestions)
  const hasClips = timeline?.state?.tracks?.some?.(t => t.clips?.length > 0) || false;

  // --------------------------------------------------------------------
  // 3.3 Auto-scroll to bottom when new messages arrive
  // --------------------------------------------------------------------
  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [state?.chatMessages, scrollToBottom]);

  // --------------------------------------------------------------------
  // 3.4 Update suggestions based on timeline state
  // --------------------------------------------------------------------
  useEffect(() => {
    if (!hasClips) {
      // No clips - onboarding suggestions
      setSuggestions([
        "Import a video to start",
        "How do I add media?",
        "Add background music",
        "Help me get started"
      ]);
    } else {
      // Has clips - editing suggestions
      setSuggestions([
        "Add text to video",
        "Apply vintage filter",
        "Speed up clip",
        "Export video",
        "Add another track"
      ]);
    }
  }, [hasClips]);

  // --------------------------------------------------------------------
  // 3.5 Command Processing Logic
  // --------------------------------------------------------------------
  /**
   * Process user message and execute appropriate command
   * @param {string} message - User input
   */
  const processCommand = useCallback(async (message) => {
    const lowerMsg = message.toLowerCase();
    
    // Build context object for command handlers
    const context = { 
      setActiveTab, 
      addChatMessage, 
      addTrack,
      state: { ...state, ...timeline?.state }
    };
    
    // Command detection using string matching
    if (lowerMsg.includes('add text') || lowerMsg.includes('add title')) {
      return await commandHandlers.addtext(null, context);
    }
    if (lowerMsg.includes('add music') || lowerMsg.includes('background music')) {
      return await commandHandlers.addmusic(null, context);
    }
    if (lowerMsg.includes('add filter') || lowerMsg.includes('apply filter')) {
      return await commandHandlers.addfilter(null, context);
    }
    if (lowerMsg.includes('speed up')) {
      return await commandHandlers.speedup(null, context);
    }
    if (lowerMsg.includes('export')) {
      return await commandHandlers.export(null, context);
    }
    if (lowerMsg.includes('add track')) {
      return await commandHandlers.addtrack(message, context);
    }
    if (lowerMsg.includes('help')) {
      return await commandHandlers.help(null, context);
    }
    
    // No command matched - show help
    addChatMessage({
      id: Date.now(),
      type: 'bot',
      message: "I'm not sure how to help. Try 'add text', 'add music', or 'help'.",
      timestamp: new Date().toLocaleTimeString()
    });
    return "Unrecognized command";
  }, [setActiveTab, addChatMessage, addTrack, state, timeline?.state]);

  // --------------------------------------------------------------------
  // 3.6 Send Message Handler
  // --------------------------------------------------------------------
  const handleSend = useCallback(async () => {
    if (!input.trim() || isTyping) return;

    // Add user message to chat
    addChatMessage({
      id: Date.now(),
      type: 'user',
      message: input,
      timestamp: new Date().toLocaleTimeString()
    });

    const userInput = input;
    setInput('');
    setIsTyping(true);

    // Simulate typing delay (better UX)
    setTimeout(async () => {
      await processCommand(userInput);
      setIsTyping(false);
    }, 500);
  }, [input, isTyping, addChatMessage, processCommand]);

  // --------------------------------------------------------------------
  // 3.7 Keyboard Handler (Enter to send)
  // --------------------------------------------------------------------
  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  // --------------------------------------------------------------------
  // 3.8 Quick Action Handler
  // --------------------------------------------------------------------
  const handleQuickAction = useCallback((command) => {
    setInput(command);
    // Small delay to simulate typing
    setTimeout(() => handleSend(), 100);
  }, [handleSend]);

  // --------------------------------------------------------------------
  // 3.9 Collapsed State Render
  // --------------------------------------------------------------------
  if (collapsed) {
    return (
      <div className="h-full bg-surface rounded-lg flex flex-col items-center py-4">
        <button
          onClick={onCollapse}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-lg mb-4"
          title="Expand"
        >
          ←
        </button>
        <button 
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-lg" 
          title="AI Assistant"
        >
          AI
        </button>
      </div>
    );
  }

  // --------------------------------------------------------------------
  // 3.10 Expanded State Render
  // --------------------------------------------------------------------
  return (
    <div className="h-full bg-surface rounded-lg flex flex-col overflow-hidden">
      {/* Header with AI avatar */}
      <div className="px-4 py-3 border-b border-white/10 bg-gradient-to-r from-pink-600/10 to-purple-600/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-lg font-bold">
            AI
          </div>
          <div>
            <h3 className="font-semibold">AI Assistant</h3>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <p className="text-xs text-gray-400">Online • Ready to help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-custom">
        {state?.chatMessages?.map(msg => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-slideIn`}
          >
            {/* Bot avatar (only for bot messages) */}
            {msg.type === 'bot' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-sm mr-2 flex-shrink-0 font-bold">
                AI
              </div>
            )}
            
            {/* Message bubble */}
            <div
              className={`max-w-[80%] p-3 rounded-2xl ${
                msg.type === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none ml-auto'
                  : 'bg-white/10 text-gray-200 rounded-bl-none'
              }`}
            >
              <p className="text-sm whitespace-pre-line leading-relaxed">{msg.message}</p>
              <span className="text-[10px] opacity-50 mt-2 block">
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-sm mr-2 font-bold">
              AI
            </div>
            <div className="bg-white/10 p-4 rounded-2xl rounded-bl-none">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        
        {/* Invisible element for scrolling to bottom */}
        <div ref={chatEndRef} />
      </div>

      {/* Collapsible Quick Actions */}
      <div className="border-t border-white/10">
        <button
          onClick={() => setShowQuickActions(!showQuickActions)}
          className="w-full px-4 py-2 flex items-center justify-between text-xs text-gray-400 hover:text-white transition"
        >
          <span>Quick Actions</span>
          <span>{showQuickActions ? '▼' : '▲'}</span>
        </button>
        
        {showQuickActions && (
          <div className="px-4 pb-3">
            <div className="grid grid-cols-4 gap-2">
              {quickActions.map(action => (
                <button
                  key={action.id}
                  onClick={() => handleQuickAction(action.command)}
                  className="flex flex-col items-center p-2 bg-white/5 hover:bg-white/10 rounded-lg transition group"
                  title={action.label}
                >
                  <span className="text-xs font-medium text-gray-300 group-hover:text-white">
                    {action.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Contextual Suggestions */}
      <div className="px-4 py-2 border-t border-white/10">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-custom">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleQuickAction(suggestion)}
              className="flex-shrink-0 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-xs whitespace-nowrap transition"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything..."
              className="w-full bg-white/5 rounded-lg px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-blue-500 pr-12"
              disabled={isTyping}
            />
            {input.length > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-500">
                ↵
              </span>
            )}
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="px-6 py-3 bg-blue-600 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

// Memoize component to prevent unnecessary re-renders
export default memo(Chatbot);