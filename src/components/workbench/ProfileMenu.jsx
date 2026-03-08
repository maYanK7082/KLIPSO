/**
 * PROFILE MENU COMPONENT
 * ======================
 * User profile dropdown with 3 tabs:
 * - Profile: User info and stats
 * - Settings: App preferences
 * - Billing: Subscription details
 * 
 * @param {Object} props
 * @param {Function} props.onClose - Close menu callback
 */

import React, { useState, useCallback, memo } from 'react';
import { useEditor } from '../../context/EditorContext';

function ProfileMenu({ onClose }) {
  // --------------------------------------------------------------------
  // 1. HOOKS AND STATE
  // --------------------------------------------------------------------
  const { state, updateUser } = useEditor();
  const [activeTab, setActiveTab] = useState('profile');
  
  // Local settings state
  const [settings, setSettings] = useState({
    theme: 'dark',
    autoSave: true,
    shortcuts: true,
    quality: '1080p',
    exportPath: '/Downloads'
  });

  // --------------------------------------------------------------------
  // 2. HANDLERS
  // --------------------------------------------------------------------
  const handleSettingChange = useCallback((key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSaveSettings = useCallback(() => {
    // TODO: Save to backend
    console.log('Settings saved:', settings);
  }, [settings]);

  const handleLogout = useCallback(() => {
    // TODO: Implement actual logout
    console.log('Logging out...');
    onClose();
  }, [onClose]);

  // --------------------------------------------------------------------
  // 3. TAB CONTENT RENDERERS
  // --------------------------------------------------------------------
  
  /**
   * Profile Tab Content
   */
  const renderProfile = () => (
    <div className="space-y-6">
      {/* Avatar */}
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 to-purple-400 flex items-center justify-center text-4xl border-4 border-white/10">
            {state.user.avatar || '👤'}
          </div>
          <button className="absolute bottom-0 right-0 w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center text-sm hover:bg-pink-600 transition border-2 border-[#1a1a22]">
            📷
          </button>
        </div>
      </div>

      {/* User Info */}
      <div className="space-y-4">
        <div>
          <label className="text-xs text-gray-400 block mb-2">Display Name</label>
          <input
            type="text"
            value={state.user.name}
            onChange={(e) => updateUser({ name: e.target.value })}
            className="w-full bg-black/30 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500/50 border border-white/10"
          />
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-2">Email</label>
          <input
            type="email"
            value={state.user.email}
            onChange={(e) => updateUser({ email: e.target.value })}
            className="w-full bg-black/30 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500/50 border border-white/10"
          />
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-2">Current Plan</label>
          <div className="flex items-center justify-between bg-black/30 rounded-lg px-4 py-2.5 border border-white/10">
            <span className="text-sm font-medium text-white">{state.user.plan}</span>
            <span className="text-xs bg-pink-500/20 text-pink-400 px-3 py-1 rounded-full cursor-pointer hover:bg-pink-500/30 transition">
              Upgrade
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Projects', value: '12' },
          { label: 'Exports', value: '5' },
          { label: 'Storage', value: '2GB' }
        ].map((stat, i) => (
          <div key={i} className="bg-black/30 rounded-lg p-3 text-center border border-white/5">
            <div className="text-lg font-bold text-white">{stat.value}</div>
            <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );

  /**
   * Settings Tab Content
   */
  const renderSettings = () => (
    <div className="space-y-6">
      {/* Theme Select */}
      <div>
        <label className="text-xs text-gray-400 block mb-2">Theme</label>
        <select 
          value={settings.theme}
          onChange={(e) => handleSettingChange('theme', e.target.value)}
          className="w-full bg-black/30 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500/50 border border-white/10"
        >
          <option value="dark">Dark</option>
          <option value="light">Light</option>
          <option value="system">System</option>
        </select>
      </div>

      {/* Export Quality */}
      <div>
        <label className="text-xs text-gray-400 block mb-2">Export Quality</label>
        <select 
          value={settings.quality}
          onChange={(e) => handleSettingChange('quality', e.target.value)}
          className="w-full bg-black/30 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500/50 border border-white/10"
        >
          <option value="720p">720p</option>
          <option value="1080p">1080p</option>
          <option value="4k">4K</option>
        </select>
      </div>

      {/* Toggle Switches */}
      <div className="space-y-4">
        {/* Auto Save Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-sm">Auto Save</span>
          <button
            onClick={() => handleSettingChange('autoSave', !settings.autoSave)}
            className={`w-12 h-6 rounded-full transition-colors ${
              settings.autoSave ? 'bg-pink-500' : 'bg-gray-600'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${
              settings.autoSave ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
          </button>
        </div>

        {/* Keyboard Shortcuts Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-sm">Keyboard Shortcuts</span>
          <button
            onClick={() => handleSettingChange('shortcuts', !settings.shortcuts)}
            className={`w-12 h-6 rounded-full transition-colors ${
              settings.shortcuts ? 'bg-pink-500' : 'bg-gray-600'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${
              settings.shortcuts ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
          </button>
        </div>
      </div>

      {/* Export Path */}
      <div>
        <label className="text-xs text-gray-400 block mb-2">Export Path</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={settings.exportPath}
            onChange={(e) => handleSettingChange('exportPath', e.target.value)}
            className="flex-1 bg-black/30 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-pink-500/50 border border-white/10"
          />
          <button className="px-4 bg-gray-700 rounded-lg text-sm hover:bg-gray-600 transition border border-white/10">
            Browse
          </button>
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSaveSettings}
        className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-400 rounded-lg font-medium hover:opacity-90 transition text-white shadow-lg shadow-pink-500/20"
      >
        Save Settings
      </button>
    </div>
  );

  /**
   * Billing Tab Content
   */
  const renderBilling = () => (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <div className="bg-gradient-to-br from-pink-600/20 to-purple-400/20 rounded-lg p-5 border border-pink-500/30">
        <div className="text-sm font-medium text-white mb-2">Current Plan: {state.user.plan}</div>
        <div className="text-xs text-gray-400 mb-4">Renews on March 1, 2024</div>
        <button className="text-xs bg-pink-500/20 text-pink-400 px-4 py-2 rounded-lg hover:bg-pink-500/30 transition border border-pink-500/30">
          Manage Subscription
        </button>
      </div>

      {/* Billing History */}
      <div>
        <h4 className="text-sm font-medium text-white mb-3">Billing History</h4>
        <div className="space-y-2">
          {[
            { date: 'Pro Plan - Feb 2024', amount: '$19.99' },
            { date: 'Pro Plan - Jan 2024', amount: '$19.99' },
            { date: 'Pro Plan - Dec 2023', amount: '$19.99' }
          ].map((item, i) => (
            <div key={i} className="flex justify-between items-center text-sm p-3 bg-black/30 rounded-lg border border-white/5">
              <span className="text-gray-300">{item.date}</span>
              <span className="text-white font-medium">{item.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // --------------------------------------------------------------------
  // 4. MAIN RENDER
  // --------------------------------------------------------------------
  return (
    <div className="fixed right-4 top-16 w-96 bg-[#1a1a22] rounded-xl shadow-2xl border border-white/10 animate-slideIn z-50 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-pink-600/20 to-purple-400/20 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <span className="text-xl">⚙️</span>
            Account Settings
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition p-1 hover:bg-white/10 rounded-lg"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/10 bg-black/20">
        {['profile', 'settings', 'billing'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors relative capitalize ${
              activeTab === tab 
                ? 'text-pink-400' 
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-pink-500 to-purple-400" />
            )}
          </button>
        ))}
      </div>

      {/* Content Area - Scrollable */}
      <div className="p-6 max-h-96 overflow-y-auto scrollbar-custom">
        {activeTab === 'profile' && renderProfile()}
        {activeTab === 'settings' && renderSettings()}
        {activeTab === 'billing' && renderBilling()}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 bg-black/20 flex justify-between">
        <button 
          onClick={handleLogout}
          className="px-5 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm hover:bg-red-500/30 transition border border-red-500/30"
        >
          Log Out
        </button>
        <button className="px-5 py-2 bg-gray-700/30 rounded-lg text-sm hover:bg-gray-700/50 transition border border-white/10">
          Help
        </button>
      </div>
    </div>
  );
}

export default memo(ProfileMenu);