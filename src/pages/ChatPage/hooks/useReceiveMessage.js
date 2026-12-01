import { useCallback } from 'react';
import { formatDate, formatTime } from '../utils/timeFormat';
import { extractAndCleanReplyMarkers } from '../utils/replyMarkers';

export default function useReceiveMessage({
  selectedUser,
  user,
  moveChatToTop,
  setMessages,
  setUnread,
  setShowNotifBanner,
  setNotifBannerData,
  notifBannerTimerRef,
  dbFriendsRef,
  activeGameDataRef,
  activeGameData,
  setActiveGameData,
  setGameArenaOpen,
  playedWishesRef,
  detectWishType,
  detectHeartKeyword,
  triggerPopAnimation,
  triggerHeartAnimation,
  socket
}) {
  const handleReceiveMessage = useCallback((message) => {
    const msgId = message._id || message.id || String(Date.now());
    const senderId = message.senderId;
    const receiverId = message.receiverId;
    if (!senderId || !receiverId) return;

    // Determine conversation key relative to current user
    let otherId;
    let isSenderCurrentUser = false;

    if (user && String(senderId) === String(user._id)) {
      // This is current user's sent message - use database ID to track read receipts
      isSenderCurrentUser = true;
      otherId = String(receiverId);
    } else {
      // This is a received message
      otherId = String(senderId);
    }

    // Extract reply marker from text if present
    let replyObj = message.replyTo || message.replyMetadata || null;
    let cleanedText = message.text || '';

    // Use helper to parse reply markers if not already provided
    if (!replyObj && cleanedText) {
      const { replyObj: extracted, cleanText: cleaned } = extractAndCleanReplyMarkers(cleanedText);
      if (extracted) {
        replyObj = extracted;
        cleanedText = cleaned;
      }
    }

    // Also normalize if server provided separate replyTo property (best-effort)
    if (!replyObj) {
      let maybe = message.replyTo || message.reply || message.replyMetadata || null;
      if (maybe && typeof maybe === 'string') {
        try { maybe = JSON.parse(maybe); } catch (e) { maybe = { originalContent: maybe }; }
      }
      if (maybe) replyObj = maybe;
    }

    // Handle live 3D game sync on incoming socket messages
    if (cleanedText && cleanedText.startsWith('JUICY_GAME:')) {
      try {
        const jsonStr = cleanedText.indexOf('{') !== -1 ? cleanedText.slice(cleanedText.indexOf('{')) : cleanedText.substring(11);
        const incomingGameData = JSON.parse(jsonStr);
        const myIdStr = user ? String(user._id) : '';
        const p1IdStr = String(incomingGameData.player1?.id || incomingGameData.player1Id || '');
        const p2IdStr = String(incomingGameData.player2?.id || incomingGameData.player2Id || '');

        if (myIdStr && (myIdStr === p1IdStr || myIdStr === p2IdStr)) {
          const isChallengeGame = [
            'highstriker', 'fallingboxes', 'fruitcutting', 'fluffyjump', 'beerpong',
            'miniarchery', 'pogobowling', 'minigolf', 'carrace', 'watersort',
            'wordgame', 'spacebattle', 'jumpchicken', 'whackamole', 'drawandguess', 'challengedraw', 'templerun', 'tinyfishing', 'tetries', 'tetris'
          ].includes(incomingGameData.gameType);

          const isCurrentGameActiveInArena = Boolean(
            activeGameDataRef.current &&
            incomingGameData.gameId &&
            String(activeGameDataRef.current.gameId) === String(incomingGameData.gameId)
          );

          if (incomingGameData.status === 'declined' || incomingGameData.status === 'ended' || incomingGameData.status === 'closed') {
            if (isCurrentGameActiveInArena) {
              activeGameDataRef.current = null;
              setActiveGameData(null);
              setGameArenaOpen(false);
            }
          } else if (incomingGameData.status === 'p1_done' || (incomingGameData.status === 'invited' && isChallengeGame)) {
            // P1 finished challenge: if arena was open for P1, close it
            if (isCurrentGameActiveInArena) {
              activeGameDataRef.current = incomingGameData;
              setActiveGameData(incomingGameData);
              setGameArenaOpen(false);
            }
          } else if (isCurrentGameActiveInArena) {
            // Only update activeGameData if user is actively in GameArena3D for this game
            activeGameDataRef.current = incomingGameData;
            setActiveGameData(incomingGameData);

            // If challenge game P2 phase logic requires closing for P1
            const isP1 = myIdStr === p1IdStr;
            const p2Phases = ['p2', 'p2_challenge', 'p2_racing', 'p2_running', 'p2_sorting', 'p2_finding', 'p2_battle', 'p2_jumping'];
            const isP1WaitingForP2 = isChallengeGame && isP1 && p2Phases.includes(incomingGameData.phase);
            if (isP1WaitingForP2) {
              setGameArenaOpen(false);
            }
          }
        }
      } catch (err) {
        console.error('Error parsing incoming JUICY_GAME data:', err);
      }
    }

    setMessages(prev => {
      const updated = { ...prev };
      if (!updated[otherId]) updated[otherId] = [];

      // For sender's own messages, check if it exists with a local ID and update it with database ID
      if (isSenderCurrentUser) {
        // Try to match by the original message.id or localId (which the client set when sending)
        const originalId = message.localId || message.id;
        let msgIndex = -1;
        if (originalId) {
          msgIndex = updated[otherId].findIndex(m =>
            String(m.id) === String(originalId) || String(m.localId) === String(originalId)
          );
        }
        if (msgIndex === -1 && message.localId) {
          msgIndex = updated[otherId].findIndex(m =>
            String(m.id) === String(message.localId) || String(m.localId) === String(message.localId)
          );
        }
        // Fallback: match by senderId + receiverId + content for messages without localId (e.g., images/stickers/doodles)
        // NOTE: We must also match on content (image/audio/document) to avoid matching the WRONG pending message
        if (msgIndex === -1) {
          msgIndex = updated[otherId].findIndex(m =>
            String(m.senderId) === String(senderId) &&
            String(m.receiverId) === String(receiverId) &&
            String(m.id) !== String(message._id) &&
            String(m.id) !== String(msgId) &&
            // Content must match too — otherwise we could grab a different image sent earlier
            (
              (message.image && m.image && m.image === message.image) ||
              (message.audio && m.audio && m.audio === message.audio) ||
              (message.document && m.document && m.document === message.document) ||
              (message.text && m.text && m.text === cleanedText) ||
              (!message.image && !message.audio && !message.document && !m.image && !m.audio && !m.document)
            )
          );
        }

        if (msgIndex !== -1) {
          // Update existing local message with database ID for proper read receipt tracking
          updated[otherId][msgIndex] = {
            ...updated[otherId][msgIndex],
            id: String(message._id || msgId),
            _id: String(message._id || msgId),
            // Single tick until the receiver's device confirms delivery (WhatsApp behaviour)
            delivered: message.delivered === true || updated[otherId][msgIndex].delivered === true,
            read: message.read ?? updated[otherId][msgIndex].read,
            readAt: message.readAt || updated[otherId][msgIndex].readAt
          };
          return updated;
        }
      }

      // avoid duplicates by checking local ID, database ID, localId, and content signature
      const msgTimestamp = new Date(message.timestamp || Date.now()).getTime();
      const isDuplicate = updated[otherId].some(m => {
        // 1. ID-based checks
        if (msgId && String(m.id) === String(msgId)) return true;
        if (message._id && String(m.id) === String(message._id)) return true;
        if (message.id && String(m.id) === String(message.id)) return true;
        if (m.localId && (
          String(m.localId) === String(message.id) ||
          String(m.localId) === String(message._id) ||
          String(m.localId) === String(msgId)
        )) return true;

        // 2. Content + sender + time-window check (catches images/stickers/doodles too)
        const timeDiff = Math.abs(new Date(m.createdAt || m.timestamp || 0).getTime() - msgTimestamp);
        if (timeDiff >= 8000) return false; // outside 8s window — definitely not a dup
        if (String(m.senderId) !== String(senderId)) return false;

        // Text messages
        if (m.text && cleanedText && m.text === cleanedText) return true;
        // Image messages (doodles/stickers/photos)
        if (message.image && m.image && m.image === message.image) return true;
        // Audio messages
        if (message.audio && m.audio && m.audio === message.audio) return true;
        // Document messages
        if (message.document && m.document && m.document === message.document) return true;

        return false;
      });
      if (!isDuplicate) {
        // Move conversation to top of stable chat list on new message
        moveChatToTop(otherId);

        const newEntry = {
          id: msgId,
          _id: message._id ? String(message._id) : msgId,
          localId: message.localId || msgId,
          sender: message.senderUsername || message.sender || senderId,
          senderId,
          receiverId,
          text: cleanedText,
          image: message.image || '',
          audio: message.audio || '',
          document: message.document || '',
          documentData: message.documentData || '',
          contact: message.contact || null,
          youtube: message.youtube || null,
          type: message.type || (message.youtube ? 'youtube' : null),
          // Attach parsed reply object so UI can render "Replying to ..." for receiver
          replyTo: replyObj || null,
          reactions: message.reactions || [],
          timestamp: formatTime(new Date(message.timestamp || Date.now())),
          date: formatDate(new Date(message.timestamp || Date.now())),
          createdAt: message.timestamp || new Date().toISOString(),
          delivered: message.delivered ?? true,
          read: message.read || false,
          readAt: message.readAt || null
        };

        // For incoming game messages:
        // If mode === 'chat', each move is a new chat message bubble
        // If live / 3D Arena game, replace existing message with same gameId to prevent duplicate bubbles
        if (cleanedText && cleanedText.startsWith('JUICY_GAME:')) {
          try {
            const jsonStr = cleanedText.indexOf('{') !== -1 ? cleanedText.slice(cleanedText.indexOf('{')) : cleanedText.substring(11);
            const incomingGd = JSON.parse(jsonStr);
            if (incomingGd.gameId && incomingGd.mode !== 'chat') {
              const existingIdx = updated[otherId].findIndex(m => {
                if (!m.text || !m.text.startsWith('JUICY_GAME:')) return false;
                try {
                  const js = m.text.indexOf('{') !== -1 ? m.text.slice(m.text.indexOf('{')) : m.text.substring(11);
                  const d = JSON.parse(js);
                  return String(d.gameId) === String(incomingGd.gameId);
                } catch { return false; }
              });
              if (existingIdx !== -1) {
                updated[otherId] = [
                  ...updated[otherId].slice(0, existingIdx),
                  newEntry,
                  ...updated[otherId].slice(existingIdx + 1)
                ];
              } else {
                updated[otherId].push(newEntry);
              }
            } else {
              updated[otherId].push(newEntry);
            }
          } catch {
            updated[otherId].push(newEntry);
          }
        } else {
          updated[otherId].push(newEntry);
        }

        // increment unread if not currently viewing that conversation (only for received messages)
        if (!isSenderCurrentUser && (!selectedUser || String(selectedUser._id) !== otherId)) {
          setUnread(prev => ({ ...prev, [otherId]: (prev[otherId] || 0) + 1 }));

          // Show WhatsApp style top card banner
          const senderUser = dbFriendsRef.current.find(f => String(f._id) === String(otherId));
          const senderName = senderUser ? (senderUser.username || senderUser.name) : (message.senderUsername || message.sender || 'New Message');
          const avatar = senderUser ? (senderUser.profilePic || senderUser.image) : (message.profilePic || '');

          let previewText = cleanedText;
          if (message.image) {
            previewText = '📷 Photo';
          } else if (message.audio) {
            previewText = '🎵 Voice message';
          } else if (message.document) {
            previewText = `📄 Document: ${message.document}`;
          } else if (message.contact) {
            previewText = '👤 Contact';
          } else if (cleanedText && cleanedText.startsWith('JUICY_GAME:')) {
            try {
              const jsonStr = cleanedText.indexOf('{') !== -1 ? cleanedText.slice(cleanedText.indexOf('{')) : cleanedText.substring(11);
              const gameData = JSON.parse(jsonStr);
              const gameType = gameData.gameType;
              const gameName = gameType === 'tictactoe'
                ? 'Tic Tac Toe'
                : (gameType === 'truthordare' ? 'Truth or Dare' : 'Rock Paper Scissors');
              previewText = `🎮 Game: ${gameName}`;
            } catch (e) {
              previewText = '🎮 Game';
            }
          }

          setNotifBannerData({
            senderId: otherId,
            senderName,
            text: previewText,
            avatar
          });
          setShowNotifBanner(true);

          if (notifBannerTimerRef.current) {
            clearTimeout(notifBannerTimerRef.current);
          }
          notifBannerTimerRef.current = setTimeout(() => {
            setShowNotifBanner(false);
          }, 4000);
        }

        // Trigger real-time Pop Animation on receive if wish keywords detected and active chat
        if (!isSenderCurrentUser && selectedUser && String(selectedUser._id) === String(senderId)) {
          const wishType = detectWishType(cleanedText);
          if (wishType && !playedWishesRef.current.has(msgId)) {
            playedWishesRef.current.add(msgId);
            setTimeout(() => triggerPopAnimation(wishType), 200);
          }

          // Trigger real-time Heart Animation on receive if love/like keywords detected
          if (detectHeartKeyword(cleanedText) && !playedWishesRef.current.has(msgId)) {
            playedWishesRef.current.add(msgId);
            setTimeout(() => triggerHeartAnimation(msgId), 200);
          }
        }
      }

      return updated;
    });
  }, [selectedUser, user, moveChatToTop]);

  return handleReceiveMessage;
}