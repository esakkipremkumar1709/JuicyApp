import { useEffect } from 'react';
import { prefetchCallLogs } from '../../../call';
import {
  getUserProfileLocally,
  getFriendsLocally,
  getAllMessagesLocally
} from '../../../db/offlineDb';
import API_BASE_URL from '../../../config/apiConfig';
import { saveMessagesToStorage } from '../utils/storage';
import { REPLY_MARKER_START } from '../constants/replyMarkers';
import { extractAndCleanReplyMarkers } from '../utils/replyMarkers';
import { formatDate, formatTime } from '../utils/timeFormat';

// How often the open chat silently re-syncs with the server (ms).
// Messages, ticks and reactions update without a page reload.
const CHAT_POLL_MS = 1000;

// Cheap fingerprint of a message list, used to skip re-renders when nothing changed.
const messagesSignature = (list) =>
  (list || [])
    .map(m => [m.id, m.read, m.delivered, m.text, m.deletedForEveryone, (m.reactions || []).length, m.readAt ? 1 : 0].join('|'))
    .join(';');

export default function useMessageHistory({
  user,
  setUser,
  dbFriends,
  setDbFriends,
  messages,
  setMessages,
  messagesRef,
  selectedUser
}) {
  // Offline-first: Load friends, messages, and user from local SQLite on mount
  useEffect(() => {
    const currentUserId = localStorage.getItem('userId');
    if (!currentUserId) return;

    // ⚡ Instant Call Logs: Prefetch in background so Calls tab opens with 0ms delay
    if (typeof prefetchCallLogs === 'function') {
      prefetchCallLogs(currentUserId);
    }

    // Load cached user profile if missing
    if (!user) {
      getUserProfileLocally(currentUserId)
        .then(profile => {
          if (profile && !user) setUser(profile);
        })
        .catch(e => console.warn('SQLite user load notice:', e));
    }

    // Load friends from local SQLite
    getFriendsLocally(currentUserId)
      .then(sqliteFriends => {
        if (Array.isArray(sqliteFriends) && sqliteFriends.length > 0) {
          setDbFriends(prev => (prev && prev.length > 0 ? prev : sqliteFriends));
        }
      })
      .catch(e => console.warn('SQLite friends load notice:', e));

    // Load messages from local SQLite
    getAllMessagesLocally(currentUserId)
      .then(sqliteMessages => {
        if (sqliteMessages && Object.keys(sqliteMessages).length > 0) {
          setMessages(prev => {
            const merged = { ...prev };
            for (const [chatId, msgs] of Object.entries(sqliteMessages)) {
              if (!merged[chatId] || merged[chatId].length === 0) {
                merged[chatId] = msgs;
              } else {
                const existingIds = new Set(merged[chatId].map(m => String(m._id || m.id || m.timestamp)));
                const toAdd = msgs.filter(m => !existingIds.has(String(m._id || m.id || m.timestamp)));
                if (toAdd.length > 0) {
                  merged[chatId] = [...merged[chatId], ...toAdd].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
                }
              }
            }
            return merged;
          });
        }
      })
      .catch(err => console.warn('SQLite messages load notice:', err));
  }, []);

  useEffect(() => {
    if (!user || !Array.isArray(dbFriends) || dbFriends.length === 0) return;

    dbFriends.forEach(friend => {
      const friendIdStr = String(friend._id);
      // Use messagesRef.current (always fresh) to avoid stale closure causing re-fetch
      const currentMsgs = messagesRef.current;
      if (!currentMsgs[friendIdStr] || currentMsgs[friendIdStr].length === 0) {
        fetch(`${API_BASE_URL}/api/messages/${user._id}/${friend._id}`)
          .then(res => {
            if (res.ok) return res.json();
          })
          .then(dbMessages => {
            if (dbMessages && dbMessages.length > 0) {
              setMessages(prev => {
                const updated = { ...prev };
                const newMapped = dbMessages.map(msg => {
                  const senderId = String(msg.senderId);
                  let replyObj = null;
                  let cleanText = msg.text || '';

                  if (cleanText.startsWith(REPLY_MARKER_START)) {
                    const { replyObj: extracted, cleanText: cleaned } = extractAndCleanReplyMarkers(cleanText);
                    if (extracted) {
                      replyObj = extracted;
                      cleanText = cleaned;
                    }
                  }

                  return {
                    id: String(msg._id),
                    sender: msg.senderUsername || senderId,
                    senderId: senderId,
                    receiverId: String(msg.receiverId),
                    text: msg.deletedForEveryone
                      ? (String(senderId) === String(user?._id) ? 'You deleted this message' : 'This message was deleted')
                      : cleanText,
                    image: msg.image || '',
                    audio: msg.audio || '',
                    youtube: msg.youtube || null,
                    type: msg.type || (msg.youtube ? 'youtube' : null),
                    document: msg.document || '',
                    documentData: msg.documentData || '',
                    contact: msg.contact || null,
                    replyTo: replyObj,
                    read: msg.read || false,
                    readAt: msg.readAt || null,
                    reactions: msg.reactions || [],
                    timestamp: formatTime(new Date(msg.timestamp)),
                    date: formatDate(new Date(msg.timestamp)),
                    createdAt: msg.timestamp,
                    deletedForEveryone: msg.deletedForEveryone || false,
                    originalText: msg.originalText || ''
                  };
                });

                const dbMessagesMap = new Map(newMapped.map(m => [m.id, m]));
                const localMessages = updated[friendIdStr] || [];
                const merged = [...newMapped];

                localMessages.forEach(localMsg => {
                  const isTempId = !/^[0-9a-fA-F]{24}$/.test(String(localMsg.id));
                  if (isTempId && !dbMessagesMap.has(localMsg.id)) {
                    merged.push(localMsg);
                  }
                });

                merged.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
                updated[friendIdStr] = merged;
                saveMessagesToStorage(updated);
                return updated;
              });
            }
          })
          .catch(err => console.warn('Failed to pre-fetch messages for friend:', friend._id, err));
      }
    });
  }, [dbFriends, user]);

  useEffect(() => {
    if (!selectedUser) {
      setMessages(prev => {
        const updated = { ...prev };
        return updated;
      });
    } else if (user && selectedUser._id) {
      // Fetch historical messages from database when conversation is opened
      const fetchHistoricalMessages = async () => {
        try {
          const response = await fetch(
            `${API_BASE_URL}/api/messages/${user._id}/${selectedUser._id}`
          );
          if (response.ok) {
            const dbMessages = await response.json();

            setMessages(prev => {
              const updated = { ...prev };
              const userId = String(selectedUser._id);

              const mappedDbMessages = dbMessages.map(msg => {
                const senderId = String(msg.senderId);
                let replyObj = null;
                let cleanText = msg.text || '';

                if (cleanText.startsWith(REPLY_MARKER_START)) {
                  const { replyObj: extracted, cleanText: cleaned } = extractAndCleanReplyMarkers(cleanText);
                  if (extracted) {
                    replyObj = extracted;
                    cleanText = cleaned;
                  }
                }

                return {
                  id: String(msg._id),
                  _id: String(msg._id),
                  sender: msg.senderUsername || senderId,
                  senderId: senderId,
                  receiverId: String(msg.receiverId),
                  text: msg.deletedForEveryone
                    ? (String(senderId) === String(user?._id) ? 'You deleted this message' : 'This message was deleted')
                    : cleanText,
                  image: msg.image || '',
                  audio: msg.audio || '',
                  youtube: msg.youtube || null,
                  type: msg.type || (msg.youtube ? 'youtube' : null),
                  document: msg.document || '',
                  documentData: msg.documentData || '',
                  contact: msg.contact || null,
                  replyTo: replyObj,
                  delivered: msg.delivered ?? (msg.read ? true : false),
                  read: msg.read || false,
                  readAt: msg.readAt || null,
                  reactions: msg.reactions || [],
                  timestamp: formatTime(new Date(msg.timestamp)),
                  date: formatDate(new Date(msg.timestamp)),
                  createdAt: msg.timestamp,
                  deletedForEveryone: msg.deletedForEveryone || false,
                  originalText: msg.originalText || ''
                };
              });

              const dbMessagesMap = new Map(mappedDbMessages.map(m => [m.id, m]));
              const localMessages = updated[userId] || [];
              const merged = [...mappedDbMessages];

              // Each saved DB message can "claim" at most one local temp copy, so a copy that the
              // server already stored (e.g. the send echo never swapped its temp id) is not shown twice.
              const claimedDbIds = new Set();
              localMessages.forEach(localMsg => {
                const isTempId = !/^[0-9a-fA-F]{24}$/.test(String(localMsg.id));
                if (!isTempId || dbMessagesMap.has(localMsg.id)) return;

                const localTime = new Date(localMsg.createdAt || 0).getTime();
                const savedCopy = mappedDbMessages.find(dbMsg =>
                  !claimedDbIds.has(dbMsg.id) &&
                  String(dbMsg.senderId) === String(localMsg.senderId) &&
                  (
                    (localMsg.text && dbMsg.text === localMsg.text) ||
                    (localMsg.image && dbMsg.image === localMsg.image) ||
                    (localMsg.audio && dbMsg.audio === localMsg.audio) ||
                    (localMsg.document && dbMsg.document === localMsg.document)
                  ) &&
                  Math.abs(new Date(dbMsg.createdAt).getTime() - localTime) < 10000
                );

                if (savedCopy) {
                  claimedDbIds.add(savedCopy.id);
                  return;
                }
                merged.push(localMsg);
              });

              merged.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

              // Nothing changed since the last poll -> keep the same state object (no re-render)
              if (messagesSignature(prev[userId]) === messagesSignature(merged)) return prev;

              updated[userId] = merged;
              return updated;
            });
          }
        } catch (err) {
          console.warn('Failed to fetch historical messages:', err);
        }
      };

      fetchHistoricalMessages();

      // Silent live sync: re-fetch while this chat is open. Skips when the tab is hidden
      // and never runs two requests at once.
      let pollBusy = false;
      const pollId = setInterval(() => {
        if (document.hidden || pollBusy) return;
        pollBusy = true;
        fetchHistoricalMessages().finally(() => {
          pollBusy = false;
        });
      }, CHAT_POLL_MS);

      return () => clearInterval(pollId);
    }
  }, [selectedUser, user]);
}