import { saveMessagesLocally } from '../../../db/offlineDb';

// Utility functions for localStorage persistence
export const loadMessagesFromStorage = () => {
  try {
    const currentUserId = localStorage.getItem('userId');
    const userKey = currentUserId ? `chatMessages_${currentUserId}` : null;
    const stored = (userKey && localStorage.getItem(userKey)) || localStorage.getItem('chatMessages');
    return stored ? JSON.parse(stored) : {};
  } catch (e) {
    console.warn('Failed to load messages from localStorage:', e);
    return {};
  }
};

export const saveMessagesToStorage = (messagesObj) => {
  if (!messagesObj || (typeof messagesObj === 'object' && Object.keys(messagesObj).length === 0)) {
    // Guard against wiping valid messages with empty object
    return;
  }
  try {
    const currentUserId = localStorage.getItem('userId');
    if (currentUserId) {
      localStorage.setItem(`chatMessages_${currentUserId}`, JSON.stringify(messagesObj));
    }
    localStorage.setItem('chatMessages', JSON.stringify(messagesObj));
  } catch (e) {
    console.warn('Failed to save messages to localStorage:', e);
  }
  try {
    const currentUserId = localStorage.getItem('userId');
    if (currentUserId) {
      saveMessagesLocally(currentUserId, messagesObj);
    }
  } catch (e) {
    console.warn('Failed to save messages to local SQLite:', e);
  }
};
