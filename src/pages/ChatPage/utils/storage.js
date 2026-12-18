import { saveMessagesLocally, deleteChatMessagesLocally } from '../../../db/offlineDb';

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

export const deleteChatMessagesFromStorage = (chatIds) => {
  if (!Array.isArray(chatIds) || chatIds.length === 0) return;
  const idSet = new Set(chatIds.map(id => String(id)));
  const currentUserId = localStorage.getItem('userId');

  try {
    if (currentUserId) {
      const userKey = `chatMessages_${currentUserId}`;
      const rawUser = localStorage.getItem(userKey);
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (parsed && typeof parsed === 'object') {
          idSet.forEach(id => { delete parsed[id]; });
          localStorage.setItem(userKey, JSON.stringify(parsed));
        }
      }
    }
    const rawGlobal = localStorage.getItem('chatMessages');
    if (rawGlobal) {
      const parsed = JSON.parse(rawGlobal);
      if (parsed && typeof parsed === 'object') {
        idSet.forEach(id => { delete parsed[id]; });
        localStorage.setItem('chatMessages', JSON.stringify(parsed));
      }
    }
  } catch (e) {
    console.warn('Failed to delete chat messages from localStorage:', e);
  }

  try {
    idSet.forEach(id => {
      deleteChatMessagesLocally(currentUserId, id);
    });
  } catch (e) {
    console.warn('Failed to delete chat messages from SQLite:', e);
  }
};
