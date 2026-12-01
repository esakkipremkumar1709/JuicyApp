import { useRef, useEffect, useCallback } from 'react';

export default function useReadReceipts({
  selectedUser,
  user,
  socket,
  messagesRef,
  messages,
  setMessages,
  playedWishesRef,
  detectWishType,
  detectHeartKeyword,
  triggerPopAnimation,
  triggerHeartAnimation
}) {
  // Ref to track message IDs already emitted as read — prevents double-emitting on re-renders
  const markedReadRef = useRef(new Set());

  // Reset markedReadRef whenever we switch to a different conversation
  useEffect(() => {
    markedReadRef.current = new Set();
  }, [selectedUser?._id]);

  // Core helper: marks unread messages from the selected user as seen (local + socket)
  // Safe to call multiple times — uses markedReadRef to skip already-emitted IDs
  const markVisibleMessagesRead = useCallback(() => {
    if (!selectedUser || !user || !socket) return;
    const targetUserId = String(selectedUser._id);

    // Instantly notify server that current user has opened and viewed target user's conversation (WhatsApp Blue Tick)
    socket.emit('mark_conversation_read', {
      senderId: targetUserId,
      receiverId: String(user._id)
    });

    const currentMsgs = (messagesRef.current && messagesRef.current[targetUserId]) || (messages && messages[targetUserId]) || [];
    const unreadMessages = currentMsgs.filter(
      msg =>
        String(msg.senderId) === targetUserId &&
        !msg.read &&
        !markedReadRef.current.has(String(msg.id)) &&
        !markedReadRef.current.has(String(msg._id))
    );

    if (unreadMessages.length === 0) return;

    // Animations for wish/heart keywords
    let firstWishType = null;
    const heartTriggerIds = [];
    for (const msg of unreadMessages) {
      if (msg.text) {
        const wishType = detectWishType(msg.text);
        if (wishType && !playedWishesRef.current.has(msg.id)) {
          playedWishesRef.current.add(msg.id);
          firstWishType = wishType;
        }
        if (detectHeartKeyword(msg.text) && !playedWishesRef.current.has(msg.id)) {
          playedWishesRef.current.add(msg.id);
          heartTriggerIds.push(msg.id);
        }
      }
    }
    if (firstWishType) setTimeout(() => triggerPopAnimation(firstWishType), 400);
    heartTriggerIds.forEach(id => setTimeout(() => triggerHeartAnimation(id), 400));

    // Mark all found unread messages as emitted BEFORE state update to prevent race
    unreadMessages.forEach(msg => {
      markedReadRef.current.add(String(msg.id));
      if (msg._id) markedReadRef.current.add(String(msg._id));
    });

    // Update local state: flip read=false → read=true
    setMessages(prev => {
      const updated = { ...prev };
      if (updated[targetUserId]) {
        const unreadIds = new Set(unreadMessages.map(m => String(m.id)));
        unreadMessages.forEach(m => { if (m._id) unreadIds.add(String(m._id)); });
        updated[targetUserId] = updated[targetUserId].map(msg =>
          (unreadIds.has(String(msg.id)) || (msg._id && unreadIds.has(String(msg._id))))
            ? { ...msg, read: true, delivered: true, readAt: new Date() }
            : msg
        );
      }
      return updated;
    });

    // Emit socket read receipts to sender (WhatsApp-style real-time tick update)
    unreadMessages.forEach(msg => {
      socket.emit('mark_message_read', {
        messageId: msg._id || msg.id,
        localId: msg.localId,
        senderId: msg.senderId
      });
    });
  }, [selectedUser, user, socket, detectWishType, detectHeartKeyword, triggerPopAnimation, triggerHeartAnimation]);

  // Effect 1: Trigger mark-as-read whenever the active chat or socket changes
  useEffect(() => {
    markVisibleMessagesRead();
  }, [selectedUser, user, socket, markVisibleMessagesRead]);

  // Effect 2: WhatsApp real-time — re-trigger whenever the message list for the active
  // chat updates (e.g. fetchHistoricalMessages loads DB messages with read:false AFTER
  // the chat is opened, or a new incoming message arrives while chat is open)
  const selectedUserMsgsKey = selectedUser
    ? (messages[selectedUser._id] || []).map(m => `${m.id}:${m.read}`).join(',')
    : '';
  useEffect(() => {
    if (!selectedUser || !user || !socket) return;
    markVisibleMessagesRead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUserMsgsKey]);

  return { markedReadRef, markVisibleMessagesRead };
}
