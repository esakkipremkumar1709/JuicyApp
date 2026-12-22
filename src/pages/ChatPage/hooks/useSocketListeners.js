import { useEffect } from 'react';
import toast from 'react-hot-toast';

export default function useSocketListeners({
  socket,
  user,
  selectedUser,
  selectedUserRef,
  handleReceiveMessage,
  setConnectionStatus,
  setUserTyping,
  setMessages,
  setOnlineUserIds,
  setLastSeenTimes,
  setUsersInChat,
  setFriendRequestsList,
  dbFriends,
  navigate
}) {
  useEffect(() => {
    if (!socket || !user) return;

    const handleTypingEvent = ({ senderId }) => {
      if (senderId && String(senderId) !== String(user._id)) {
        setUserTyping(senderId, true);
      }
    };

    const handleStopTyping = ({ senderId }) => {
      if (senderId && String(senderId) !== String(user._id)) {
        setUserTyping(senderId, false);
      }
    };

    socket.on('typing', handleTypingEvent);
    socket.on('stop_typing', handleStopTyping);

    return () => {
      socket.off('typing', handleTypingEvent);
      socket.off('stop_typing', handleStopTyping);
    };
  }, [socket, user, setUserTyping]);

  useEffect(() => {
    // Use socket from context - don't create a new one!
    if (!socket) {
      console.log('⚠️  Socket not ready yet');
      return;
    }

    console.log('📡 [ChatPage] Setting up socket listeners');
    setConnectionStatus(socket.connected ? 'connected' : 'disconnected');

    // Update connection status when socket connects/disconnects
    const handleConnect = () => {
      console.log('✅ [ChatPage] Socket connected to:', socket.id);
      setConnectionStatus('connected');
    };

    const handleConnectError = (error) => {
      console.error('❌ [ChatPage] Socket connection error:', error);
      setConnectionStatus('disconnected');
    };

    const handleDisconnect = (reason) => {
      console.log('⚠️  [ChatPage] Socket disconnected:', reason);
      setConnectionStatus('disconnected');
    };

    const handleReceiveMessageWrapper = (message) => {
      handleReceiveMessage(message);

      if (message && message.senderId && user && String(message.receiverId) === String(user._id)) {
        const msgDocId = message._id || message.id;
        // 1. Instantly acknowledge message delivery to sender (WhatsApp Double Grey Tick)
        socket.emit('message_delivered', {
          messageId: msgDocId,
          localId: message.localId,
          senderId: message.senderId
        });

        // 2. If receiver is actively inside this conversation, emit read receipt immediately (WhatsApp Double Blue Tick)
        const isActivelyViewingChat = selectedUserRef.current && String(selectedUserRef.current._id) === String(message.senderId);
        if (isActivelyViewingChat) {
          socket.emit('mark_message_read', {
            messageId: msgDocId,
            localId: message.localId,
            senderId: message.senderId
          });
          socket.emit('mark_conversation_read', {
            senderId: message.senderId,
            receiverId: user._id
          });
        }
      }
    };

    // listen for server delete (supporting WhatsApp style deletion)
    const handleServerDelete = ({ id, deletedForEveryone }) => {
      if (!id) return;
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (deletedForEveryone) {
            updated[key] = updated[key].map(m =>
              String(m.id) === String(id)
                ? {
                  ...m,
                  originalText: m.text || (m.image ? '📷 Photo' : m.audio ? '🎵 Voice message' : m.document ? `📄 ${m.document}` : ''),
                  text: (String(m.senderId) === String(user?._id) || m.sender === 'You')
                    ? 'You deleted this message'
                    : 'This message was deleted',
                  type: 'deleted',
                  deletedForEveryone: true,
                  image: '',
                  audio: '',
                  document: '',
                  documentData: '',
                  contact: null,
                  youtube: null
                }
                : m
            );
          } else {
            updated[key] = updated[key].filter(m => String(m.id) !== String(id));
          }
        });
        return updated;
      });
    };

    // Listen for server message edits
    const handleMessageEdited = ({ messageId, newText }) => {
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          updated[key] = updated[key].map(msg =>
            (msg.id === messageId || String(msg.id) === String(messageId))
              ? { ...msg, text: newText, edited: true }
              : msg
          );
        });
        return updated;
      });
    };

    // Listen for real-time read receipts from receiver (WhatsApp Double Blue Tick)
    const handleMessageRead = (data) => {
      if (!data) return;
      const targetId = data.messageId ? String(data.messageId) : null;
      const targetLocalId = data.localId ? String(data.localId) : null;
      const idList = Array.isArray(data.messageIds) ? data.messageIds.map(String) : (targetId ? [targetId] : []);
      const idSet = new Set(idList);

      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (!Array.isArray(updated[key])) return;
          updated[key] = updated[key].map(msg => {
            const mId = String(msg.id);
            const m_Id = msg._id ? String(msg._id) : null;
            const mLocalId = msg.localId ? String(msg.localId) : null;

            const isMatch =
              (targetId && (mId === targetId || m_Id === targetId || mLocalId === targetId)) ||
              (targetLocalId && (mId === targetLocalId || mLocalId === targetLocalId)) ||
              (idSet.size > 0 && (idSet.has(mId) || (m_Id && idSet.has(m_Id)) || (mLocalId && idSet.has(mLocalId))));

            if (isMatch) {
              return { ...msg, read: true, delivered: true, readAt: msg.readAt || new Date() };
            }
            return msg;
          });
        });
        return updated;
      });
    };

    const handleMessagesRead = ({ senderId, receiverId, messageIds }) => {
      setMessages(prev => {
        const updated = { ...prev };
        const idSet = Array.isArray(messageIds) ? new Set(messageIds.map(String)) : null;
        const targetKeys = receiverId ? [String(receiverId)] : Object.keys(updated);

        targetKeys.forEach(key => {
          if (!Array.isArray(updated[key])) return;
          updated[key] = updated[key].map(msg => {
            const isSentByMe = (user && String(msg.senderId) === String(user._id)) || msg.sender === 'You';
            if (!isSentByMe) return msg;

            const mId = String(msg.id);
            const m_Id = msg._id ? String(msg._id) : null;
            const mLocalId = msg.localId ? String(msg.localId) : null;

            const shouldMark = !idSet || idSet.has(mId) || (m_Id && idSet.has(m_Id)) || (mLocalId && idSet.has(mLocalId));
            if (shouldMark) {
              return { ...msg, read: true, delivered: true, readAt: msg.readAt || new Date() };
            }
            return msg;
          });
        });
        return updated;
      });
    };

    // Listen for delivery receipts (WhatsApp Double Grey Tick)
    const handleMessageDelivered = (data) => {
      if (!data) return;
      const targetId = data.messageId ? String(data.messageId) : null;
      const targetLocalId = data.localId ? String(data.localId) : null;
      const idList = Array.isArray(data.messageIds) ? data.messageIds.map(String) : (targetId ? [targetId] : []);
      const idSet = new Set(idList);

      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (!Array.isArray(updated[key])) return;
          updated[key] = updated[key].map(msg => {
            const mId = String(msg.id);
            const m_Id = msg._id ? String(msg._id) : null;
            const mLocalId = msg.localId ? String(msg.localId) : null;

            const isMatch =
              (targetId && (mId === targetId || m_Id === targetId || mLocalId === targetId)) ||
              (targetLocalId && (mId === targetLocalId || mLocalId === targetLocalId)) ||
              (idSet.size > 0 && (idSet.has(mId) || (m_Id && idSet.has(m_Id)) || (mLocalId && idSet.has(mLocalId))));

            if (isMatch && !msg.read) {
              return { ...msg, delivered: true };
            }
            return msg;
          });
        });
        return updated;
      });
    };

    const handleMessagesDelivered = ({ messageIds, receiverId }) => {
      setMessages(prev => {
        const updated = { ...prev };
        const idSet = Array.isArray(messageIds) ? new Set(messageIds.map(String)) : null;
        const targetKeys = receiverId ? [String(receiverId)] : Object.keys(updated);

        targetKeys.forEach(key => {
          if (!Array.isArray(updated[key])) return;
          updated[key] = updated[key].map(msg => {
            const isSentByMe = (user && String(msg.senderId) === String(user._id)) || msg.sender === 'You';
            if (!isSentByMe) return msg;

            const mId = String(msg.id);
            const m_Id = msg._id ? String(msg._id) : null;
            const mLocalId = msg.localId ? String(msg.localId) : null;

            const shouldMark = !idSet || idSet.has(mId) || (m_Id && idSet.has(m_Id)) || (mLocalId && idSet.has(mLocalId));
            if (shouldMark && !msg.read) {
              return { ...msg, delivered: true };
            }
            return msg;
          });
        });
        return updated;
      });
    };

    // Listen for real-time emoji reactions
    const handleMessageReacted = ({ messageId, reactions }) => {
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          updated[key] = updated[key].map(msg =>
            (msg.id === messageId || String(msg.id) === String(messageId))
              ? { ...msg, reactions: reactions || [] }
              : msg
          );
        });
        return updated;
      });
    };

    // Listen for friend requests in real-time
    const handleFriendRequestReceived = (request) => {
      if (!request) return;
      const currentUserId = user && user._id ? String(user._id) : localStorage.getItem('userId');
      if (request.receiverId && currentUserId && String(request.receiverId) !== currentUserId) {
        return; // Ignore if request is intended for another user
      }
      const reqSenderId = String(request.senderId || request.from || request._id || request);
      if (!reqSenderId || (currentUserId && reqSenderId === currentUserId)) return;

      // Check if already friends or blocked
      const isFriend = Array.isArray(dbFriends) && dbFriends.some(f => String(f._id || f.friendId || f) === reqSenderId);
      if (isFriend) return;

      setFriendRequestsList(prev => {
        const exists = (prev || []).some(r => {
          const sId = String(r.senderId || r.from || r._id || r);
          return sId === reqSenderId;
        });
        if (exists) return prev;
        return [request, ...(prev || [])];
      });
    };

    const handleLogoutDevice = (data) => {
      const currentToken = localStorage.getItem('token');
      if (data && data.token === currentToken) {
        toast.error('This device has been remotely unlinked.');
        const currentUserId = localStorage.getItem('userId');
        if (typeof window !== 'undefined' && window.Capacitor) {
          const { AudioRoute } = window.Capacitor.Plugins || {};
          if (AudioRoute && typeof AudioRoute.clearSession === 'function') {
            AudioRoute.clearSession().catch(() => { });
          }
        }
        if (socket) {
          try {
            socket.disconnect();
          } catch (e) { }
        }
        try {
          const savedTheme = localStorage.getItem('appTheme');
          const xmasMigrated = localStorage.getItem('juicy_xmas_2026_default_applied');
          localStorage.clear();
          if (savedTheme) {
            localStorage.setItem('appTheme', savedTheme);
          }
          if (xmasMigrated) {
            localStorage.setItem('juicy_xmas_2026_default_applied', xmasMigrated);
          }
        } catch (e) { }
        try {
          sessionStorage.clear();
        } catch (e) { }
        try {
          window.dispatchEvent(new CustomEvent('juicy_user_logged_out', { detail: { userId: currentUserId } }));
          window.dispatchEvent(new Event('storage'));
        } catch (e) { }
        navigate('/signin', { replace: true });
        setTimeout(() => {
          if (window.location.pathname !== '/signin') {
            window.location.replace('/signin');
          }
        }, 150);
      }
    };

    // Attach listeners
    socket.on('connect', handleConnect);
    socket.on('connect_error', handleConnectError);
    socket.on('disconnect', handleDisconnect);
    socket.on('receive_message', handleReceiveMessageWrapper);
    socket.on('delete_message', handleServerDelete);
    socket.on('message_edited', handleMessageEdited);
    socket.on('message_read', handleMessageRead);
    socket.on('messages_read', handleMessagesRead);
    socket.on('message_delivered', handleMessageDelivered);
    socket.on('messages_delivered', handleMessagesDelivered);
    socket.on('message_reacted', handleMessageReacted);
    socket.on('friend_request_received', handleFriendRequestReceived);
    socket.on('logout_device', handleLogoutDevice);

    // Cleanup
    return () => {
      socket.off('connect', handleConnect);
      socket.off('connect_error', handleConnectError);
      socket.off('disconnect', handleDisconnect);
      socket.off('receive_message', handleReceiveMessageWrapper);
      socket.off('delete_message', handleServerDelete);
      socket.off('message_edited', handleMessageEdited);
      socket.off('message_read', handleMessageRead);
      socket.off('messages_read', handleMessagesRead);
      socket.off('message_delivered', handleMessageDelivered);
      socket.off('messages_delivered', handleMessagesDelivered);
      socket.off('message_reacted', handleMessageReacted);
      socket.off('friend_request_received', handleFriendRequestReceived);
      socket.off('logout_device', handleLogoutDevice);
    };
  }, [socket, handleReceiveMessage, user]);

  useEffect(() => {
    if (!socket || !user || !selectedUser) return;
    const roomId = [user._id, selectedUser._id].sort().join('-');
    // Join conversation chat room via join_chat_room to avoid polluting online status tracking
    socket.emit('join_chat_room', { userId: user._id, chatWithId: selectedUser._id });

    return () => {
      socket.emit('leave_room', roomId);
    };
  }, [socket, user, selectedUser]);

  useEffect(() => {
    if (!socket || !user || !user._id) return;
    socket.emit('join_room', user._id, user.username);
  }, [socket, user]);

  useEffect(() => {
    if (!socket) return;

    const handleOnlineUsers = (ids) => {
      console.log('📡 [Socket] Received online_users:', ids);
      const stringIds = ids.map(String);
      console.log('✅ [State] Setting onlineUserIds:', stringIds);
      setOnlineUserIds((prevOnlineIds) => {
        const now = new Date().toISOString();
        setLastSeenTimes((prevLastSeen) => {
          const updated = { ...prevLastSeen };
          prevOnlineIds.forEach((id) => {
            if (!stringIds.includes(id)) {
              updated[id] = now;
            }
          });
          stringIds.forEach((id) => {
            if (updated[id]) {
              delete updated[id];
            }
          });
          return updated;
        });
        return stringIds;
      });
    };

    socket.on('online_users', handleOnlineUsers);

    // 🟢 CRITICAL FIX: Request current online users on mount/reconnect
    // This ensures we always have the latest list even if initial broadcast was missed
    socket.emit('request_online_users');
    console.log('🔄 [Client] Requested current online users from server');

    return () => socket.off('online_users', handleOnlineUsers);
  }, [socket]);

  useEffect(() => {
    if (!socket) return;
    const handleUsersInChat = (data) => setUsersInChat(data);
    socket.on('users_in_chat', handleUsersInChat);
    return () => socket.off('users_in_chat', handleUsersInChat);
  }, [socket]);

  useEffect(() => {
    if (!socket || !user || !selectedUser) return;
    socket.emit('in_chat', { userId: user._id, chatWith: selectedUser._id });
    return () => {
      socket.emit('left_chat', { userId: user._id });
    };
  }, [socket, user, selectedUser]);

  useEffect(() => {
    if (!socket) return;
    // ensure server-side deletion events also mark viewed locally
    const handleDelete = ({ id }) => {
      if (!id) return;
      setMessages(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(k => {
          updated[k] = updated[k].filter(m => m.id !== id);
        });
        return updated;
      });
    };
    socket.on('delete_message', handleDelete);
    return () => socket.off('delete_message', handleDelete);
  }, [socket]);
}
