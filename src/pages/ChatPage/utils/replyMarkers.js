import { GAME_TITLES } from '../constants/gameTitles';
import { REPLY_MARKER_START, REPLY_MARKER_END } from '../constants/replyMarkers';

// Helper function to safely extract and clean reply markers from text
export const extractAndCleanReplyMarkers = (textWithMarkers) => {
  if (!textWithMarkers || typeof textWithMarkers !== 'string') {
    return { replyObj: null, cleanText: textWithMarkers };
  }

  let replyObj = null;
  let cleanText = textWithMarkers;

  if (cleanText.startsWith(REPLY_MARKER_START)) {
    try {
      const endIdx = cleanText.indexOf(REPLY_MARKER_END);
      if (endIdx !== -1) {
        const jsonPart = cleanText.substring(REPLY_MARKER_START.length, endIdx);
        try {
          replyObj = JSON.parse(jsonPart);
        } catch (e) {
          replyObj = { originalContent: jsonPart };
        }
        cleanText = cleanText.substring(endIdx + REPLY_MARKER_END.length).trim();
      }
    } catch (e) {
      console.warn('Error extracting reply markers:', e);
    }
  }

  return { replyObj, cleanText };
};

export const formatReplyContent = (content) => {
  if (content && typeof content === 'string' && content.startsWith('JUICY_GAME:')) {
    try {
      const jsonStr = content.indexOf('{') !== -1 ? content.slice(content.indexOf('{')) : content.substring(11);
      const gameData = JSON.parse(jsonStr);
      const gameType = gameData.gameType;
      const gameName = GAME_TITLES[gameType] || 'Arcade Game 3D';
      return `🎮 Game: ${gameName}`;
    } catch (e) {
      return '🎮 Game';
    }
  }
  return content;
};
