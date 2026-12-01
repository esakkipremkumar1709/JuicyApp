import toast from 'react-hot-toast';
import { domainPattern, platformPattern } from '../utils/socialFilter';
import API_BASE_URL from '../../../config/apiConfig';

const useMessageActions = ({
  isLongPressActive,
  longPressTimer,
  setMessageMenuAnchor,
  selectedMenuMessage,
  setSelectedMenuMessage,
  setForwardMessage,
  setSelectedShareFriends,
  setShareDialogOpen,
  socket,
  user,
  selectedUser,
  setMessages,
  setEditingMessage,
  setEditText,
  setEditDialogOpen,
  editingMessage,
  editText,
}) => {
  const startLongPress = (e, msg) => {
    if (msg.type === 'deleted' || msg.deletedForEveryone) return;
    // Only handle left clicks for mouse events
    if (e.type === 'mousedown' && e.button !== 0) return;

    const currentTarget = e.currentTarget;
    isLongPressActive.current = false;
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    longPressTimer.current = setTimeout(() => {
      isLongPressActive.current = true;
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      handleMessageMenuOpen({ currentTarget }, msg);
      longPressTimer.current = null;
    }, 600);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleMessageMenuOpen = (event, msg) => {
    setMessageMenuAnchor(event.currentTarget);
    setSelectedMenuMessage(msg);
  };

  const handleMessageMenuClose = () => {
    setMessageMenuAnchor(null);
    setSelectedMenuMessage(null);
  };

  const handleCopyMessage = () => {
    if (!selectedMenuMessage) return;
    const textToCopy = selectedMenuMessage.text || (selectedMenuMessage.image ? 'Photo' : selectedMenuMessage.audio ? 'Voice message' : selectedMenuMessage.document || 'Message');
    try {
      navigator.clipboard.writeText(textToCopy).then(() => {
        toast.success('Copied to clipboard');
      }).catch(() => {
        const el = document.createElement('textarea');
        el.value = textToCopy;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        toast.success('Copied to clipboard');
      });
    } catch (err) {
      console.warn('Copy failed:', err);
    }
    handleMessageMenuClose();
  };

  const handleForwardMessage = () => {
    if (!selectedMenuMessage || selectedMenuMessage.type === 'deleted' || selectedMenuMessage.deletedForEveryone) return;
    setForwardMessage(selectedMenuMessage);
    setSelectedShareFriends([]);
    setShareDialogOpen(true);
    handleMessageMenuClose();
  };

  const handleReactMessage = (msg, emoji) => {
    if (!msg || !emoji || !socket || !user || !selectedUser) return;
    const roomId = [user._id, selectedUser._id].sort().join('-');

    // Emit socket event to the server
    socket.emit('react_message', {
      messageId: String(msg.id),
      emoji,
      roomId,
      userId: user._id,
      username: user.username
    });

    // Optimistic UI update: local messages state
    setMessages(prev => {
      const updated = { ...prev };
      const userIdStr = String(selectedUser._id);
      if (updated[userIdStr]) {
        updated[userIdStr] = updated[userIdStr].map(m => {
          if (String(m.id) === String(msg.id)) {
            const currentReactions = m.reactions ? [...m.reactions] : [];
            const existingIdx = currentReactions.findIndex(r => String(r.userId) === String(user._id));

            if (existingIdx !== -1) {
              if (currentReactions[existingIdx].emoji === emoji) {
                // Remove reaction if identical
                currentReactions.splice(existingIdx, 1);
              } else {
                // Update reaction if different
                currentReactions[existingIdx] = { ...currentReactions[existingIdx], emoji };
              }
            } else {
              // Add reaction
              currentReactions.push({ userId: user._id, username: user.username, emoji });
            }

            return { ...m, reactions: currentReactions };
          }
          return m;
        });
      }
      return updated;
    });

    handleMessageMenuClose();
  };

  const handleEditClick = () => {
    if (selectedMenuMessage) {
      const msgTime = new Date(selectedMenuMessage.createdAt || selectedMenuMessage.timestamp || 0).getTime();
      if (!isNaN(msgTime) && (Date.now() - msgTime > 15 * 60 * 1000)) {
        toast.error('You can only edit messages within 15 minutes');
        handleMessageMenuClose();
        return;
      }
      setEditingMessage(selectedMenuMessage);
      setEditText(selectedMenuMessage.text || '');
      setEditDialogOpen(true);
    }
    handleMessageMenuClose();
  };

  const handleSaveEdit = () => {
    if (!editingMessage || !editText.trim() || !socket || !user || !selectedUser) return;

    let textToSave = editText.trim();

    if (domainPattern.test(textToSave) || platformPattern.test(textToSave)) {
      textToSave = "Social media links are restricted";
    }

    const roomId = [user._id, selectedUser._id].sort().join('-');

    socket.emit('edit_message', {
      messageId: String(editingMessage.id),
      newText: textToSave,
      roomId
    });

    setMessages(prev => {
      const updated = { ...prev };
      const userId = String(selectedUser._id);
      if (updated[userId]) {
        updated[userId] = updated[userId].map(m =>
          String(m.id) === String(editingMessage.id) ? { ...m, text: textToSave, edited: true } : m
        );
      }
      return updated;
    });

    setEditDialogOpen(false);
    setEditingMessage(null);
  };

  const handleDeleteForMe = async () => {
    if (!selectedMenuMessage || !selectedUser) return;

    const messageId = String(selectedMenuMessage.id);
    const loggedInUserId = user?._id || localStorage.getItem('userId');

    // Optimistic UI update: local messages state
    setMessages(prev => {
      const updated = { ...prev };
      const userId = String(selectedUser._id);
      if (updated[userId]) {
        updated[userId] = updated[userId].filter(m => String(m.id) !== messageId);
      }
      return updated;
    });

    handleMessageMenuClose();

    // Call backend API to persist "Delete for Me"
    if (loggedInUserId) {
      try {
        await fetch(`${API_BASE_URL}/api/messages/${messageId}/delete-for-me`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: loggedInUserId })
        });
      } catch (err) {
        console.error('Failed to notify backend about delete-for-me:', err);
      }
    }
  };

  const handleDeleteForEveryone = () => {
    if (!selectedMenuMessage || !socket || !user || !selectedUser) return;

    // Enforce 15-minute time restriction for WhatsApp style "Delete for Everyone"
    const msgTime = new Date(selectedMenuMessage.createdAt || selectedMenuMessage.timestamp || 0).getTime();
    if (!isNaN(msgTime) && (Date.now() - msgTime > 15 * 60 * 1000)) {
      toast.error('You can only delete messages for everyone within 15 minutes');
      handleMessageMenuClose();
      return;
    }

    const roomId = [user._id, selectedUser._id].sort().join('-');

    socket.emit('delete_message', {
      messageId: String(selectedMenuMessage.id),
      roomId
    });

    setMessages(prev => {
      const updated = { ...prev };
      const userId = String(selectedUser._id);
      if (updated[userId]) {
        updated[userId] = updated[userId].map(m =>
          String(m.id) === String(selectedMenuMessage.id)
            ? {
              ...m,
              originalText: m.text || (m.image ? '📷 Photo' : m.audio ? '🎵 Voice message' : m.document ? `📄 ${m.document}` : ''),
              text: 'You deleted this message',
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
      }
      return updated;
    });

    handleMessageMenuClose();
  };

  return {
    startLongPress,
    cancelLongPress,
    handleMessageMenuOpen,
    handleMessageMenuClose,
    handleCopyMessage,
    handleForwardMessage,
    handleReactMessage,
    handleEditClick,
    handleSaveEdit,
    handleDeleteForMe,
    handleDeleteForEveryone,
  };
};

export default useMessageActions;
