/**
 * RIGHT PANEL COMPONENT
 * =====================
 * Simple wrapper for Chatbot component
 * Maintains consistent interface with LeftPanel
 * 
 * @param {Object} props
 * @param {boolean} props.collapsed - Panel collapsed state
 * @param {Function} props.onCollapse - Toggle collapse callback
 */

import React from 'react';
import Chatbot from './Chatbot';

export const RightPanel = ({ collapsed, onCollapse }) => {
  // Simply pass props through to Chatbot
  return <Chatbot collapsed={collapsed} onCollapse={onCollapse} />;
};