import React, { useEffect, useCallback, useRef } from 'react';
import API_BASE_URL from '../../../config/apiConfig';
import toast from 'react-hot-toast';
import { deleteChatMessagesFromStorage } from '../utils/storage';

export default function useFriendsSync({
  user,
  dbFriends,
  setDbFriends,
  setMessages,
  setUnread,
  setOrderedChatIds,
  hideChatIds,
  selectedUser,
  setSelectedUser,
  setContactSyncDialogOpen,
  setShowFinder,
  isMobile,
  setIsInChat,
  hasLoadedFriends,
  setHasLoadedFriends,
  friendRequestsList,
  setFriendRequestsList,
  dbFriendsRef,
  blockedUsers,
  bottomNav,
  onFriendsSynced
}) {
  const lastFriendsFetchRef = useRef(0);

  const handleDeleteChats = async (selectedIds) => {
    try {
      const loggedInUserId = user?._id || localStorage.getItem('userId');
      if (!loggedInUserId) return;

      for (const friendId of selectedIds) {
        // Delete messages in database between current user and friend (keep friendship intact)
        await fetch(`${API_BASE_URL}/api/messages/${loggedInUserId}/${friendId}`, {
          method: 'DELETE'
        });
      }

      // Convert selected IDs to string list for reliable filtering
      const stringSelectedIds = selectedIds.map(id => String(id));
      const selectedIdSet = new Set(stringSelectedIds);

      // Hide deleted chats only from the ChatList section without unfriending
      if (hideChatIds) {
        hideChatIds(stringSelectedIds);
      }

      // Update local state: delete messages from state and storage (localStorage + SQLite)
      setMessages((prev) => {
        const updated = { ...prev };
        stringSelectedIds.forEach(id => {
          delete updated[id];
        });
        return updated;
      });
      deleteChatMessagesFromStorage(stringSelectedIds);

      // Remove from orderedChatIds so deleted chats don't linger in chat order
      if (setOrderedChatIds) {
        setOrderedChatIds((prev) => {
          const next = (Array.isArray(prev) ? prev : []).filter(id => !selectedIdSet.has(String(id)));
          try {
            localStorage.setItem(`juicy_chat_order_${loggedInUserId}`, JSON.stringify(next));
          } catch (e) { }
          return next;
        });
      }

      // Clear unread counts for these deleted chats
      setUnread((prev) => {
        const updated = { ...prev };
        stringSelectedIds.forEach(id => {
          delete updated[id];
        });
        return updated;
      });

      // If currently active chat is one of the deleted chats, close it
      if (selectedUser && stringSelectedIds.includes(String(selectedUser._id))) {
        setSelectedUser(null);
      }

      toast.success('Selected chats deleted successfully');
    } catch (err) {
      console.error('Error deleting chats:', err);
      toast.error('Failed to delete selected chats');
    }
  };

  const handleSelectFromContacts = async (contactUser) => {
    setContactSyncDialogOpen(false);
    setShowFinder(false);

    // Check if this user is already in our friends list
    const isAlreadyFriend = dbFriends.some(f => String(f._id) === String(contactUser._id));

    if (!isAlreadyFriend) {
      try {
        const loggedInUserId = user?._id || localStorage.getItem('userId');
        if (!loggedInUserId) throw new Error('No user ID found');
        const response = await fetch(`${API_BASE_URL}/api/user/${loggedInUserId}/add-friend`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ friendId: contactUser._id })
        });

        if (response.ok) {
          const friendsRes = await fetch(`${API_BASE_URL}/api/user/${loggedInUserId}/friends`);
          if (friendsRes.ok) {
            const friendsData = await friendsRes.json();
            setDbFriends(friendsData);
          }
          toast.success(`Started chat with ${contactUser.username}`);
        }
      } catch (err) {
        console.error('Error adding friend from contacts:', err);
      }
    }

    setSelectedUser({
      _id: contactUser._id,
      username: contactUser.username,
      profilePic: contactUser.profileImage || '',
      name: contactUser.name || contactUser.username
    });

    if (isMobile) {
      setIsInChat(true);
    }
  };

  const handleSelectAllFromContacts = async (contactUsers) => {
    setContactSyncDialogOpen(false);
    setShowFinder(false);

    if (!contactUsers || contactUsers.length === 0) return;

    const newContacts = contactUsers.filter(contactUser =>
      !dbFriends.some(f => String(f._id) === String(contactUser._id))
    );

    if (newContacts.length === 0) {
      toast.success('All contacts are already imported.');
      return;
    }

    try {
      const loggedInUserId = user?._id || localStorage.getItem('userId');
      if (!loggedInUserId) throw new Error('No user ID found');
      await Promise.all(newContacts.map(contactUser =>
        fetch(`${API_BASE_URL}/api/user/${loggedInUserId}/add-friend`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ friendId: contactUser._id })
        })
      ));

      const friendsRes = await fetch(`${API_BASE_URL}/api/user/${loggedInUserId}/friends`);
      if (friendsRes.ok) {
        const friendsData = await friendsRes.json();
        setDbFriends(friendsData);
      }
      toast.success(`Successfully imported ${newContacts.length} new contact${newContacts.length !== 1 ? 's' : ''}`);
    } catch (err) {
      console.error('Error adding friends from contacts:', err);
      toast.error('Failed to import some contacts');
    }
  };

  const fetchFriendsList = useCallback((force = false) => {
    const currentUserId = localStorage.getItem('userId');
    if (!currentUserId) return;

    const now = Date.now();
    if (!force && now - lastFriendsFetchRef.current < 3000) return;
    lastFriendsFetchRef.current = now;

    fetch(`${API_BASE_URL}/api/user/${currentUserId}/friends`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          const prevIds = (Array.isArray(dbFriendsRef.current) ? dbFriendsRef.current : [])
            .map(f => f && f._id ? String(f._id) : null)
            .filter(Boolean);
          const nextIdSet = new Set(data.map(f => f && f._id ? String(f._id) : null).filter(Boolean));
          const removedIds = prevIds.filter(id => !nextIdSet.has(id));

          setDbFriends(data);
          setHasLoadedFriends(true);
          try {
            localStorage.setItem(`juicy_cached_friends_${currentUserId}`, JSON.stringify(data));
          } catch (e) { }

          if (removedIds.length > 0 && typeof onFriendsSynced === 'function') {
            onFriendsSynced(removedIds);
          }
        } else {
          console.warn('Friends data is not an array:', data);
        }
      })
      .catch(err => {
        console.warn('Failed to fetch friends (offline):', err);
        // Preserve cached friends when offline instead of wiping with setDbFriends([])
      });
  }, [dbFriendsRef, onFriendsSynced, setDbFriends, setHasLoadedFriends]);

  useEffect(() => {
    fetchFriendsList(true);
  }, [friendRequestsList, selectedUser, bottomNav, fetchFriendsList]);

  useEffect(() => {
    const handleFocus = () => fetchFriendsList(false);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchFriendsList(false);
      }
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchFriendsList]);

  useEffect(() => {
    dbFriendsRef.current = dbFriends;
  }, [dbFriends]);

  // Auto-prompt new user (with 0 friends) to sync contacts once
  useEffect(() => {
    if (hasLoadedFriends && dbFriends.length === 0 && user) {
      const promptedKey = `contacts_prompted_${user._id}`;
      if (!localStorage.getItem(promptedKey)) {
        setContactSyncDialogOpen(true);
        localStorage.setItem(promptedKey, 'true');
      }
    }
  }, [hasLoadedFriends, dbFriends, user]);

  // Background function to sync new registered contacts silently
  const syncNewRegisteredContacts = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
      const rawNumbers = localStorage.getItem(`synced_phone_numbers_${userId}`);
      if (!rawNumbers) return;

      const phoneNumbers = JSON.parse(rawNumbers);
      if (!Array.isArray(phoneNumbers) || phoneNumbers.length === 0) return;

      const response = await fetch(`${API_BASE_URL}/api/search-by-phones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumbers,
          userId
        })
      });

      if (!response.ok) return;

      const matchedUsers = await response.json();
      if (!Array.isArray(matchedUsers) || matchedUsers.length === 0) return;

      // Filter matched users that are not already friends
      const currentFriendIds = new Set(Array.isArray(dbFriendsRef.current) ? dbFriendsRef.current.map(f => String(f._id)) : []);
      const newContacts = matchedUsers.filter(u => !currentFriendIds.has(String(u._id)));

      if (newContacts.length === 0) return;

      console.log(`[Auto Sync] Found ${newContacts.length} new registered contacts! Adding as friends...`);

      // Add each new contact as a friend
      await Promise.all(newContacts.map(contactUser =>
        fetch(`${API_BASE_URL}/api/user/${userId}/add-friend`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ friendId: contactUser._id })
        })
      ));

      // Refresh friends list
      const friendsRes = await fetch(`${API_BASE_URL}/api/user/${userId}/friends`);
      if (friendsRes.ok) {
        const friendsData = await friendsRes.json();
        setDbFriends(friendsData);
        toast.success(`Automatically synced ${newContacts.length} new contact${newContacts.length !== 1 ? 's' : ''}!`);
      }
    } catch (err) {
      console.warn('Background contact sync failed:', err);
    }
  };

  // Run initial background check & setup periodic interval check
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    if (hasLoadedFriends) {
      syncNewRegisteredContacts();
    }

    const intervalId = setInterval(() => {
      syncNewRegisteredContacts();
    }, 60000);

    return () => clearInterval(intervalId);
  }, [hasLoadedFriends]);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      fetch(`${API_BASE_URL}/api/user/${userId}/friendRequests`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (Array.isArray(data)) {
            setFriendRequestsList(data);
          } else {
            console.warn('Friend requests is not an array:', data);
            setFriendRequestsList([]);
          }
        })
        .catch(err => {
          console.warn('Failed to fetch friend requests:', err);
          setFriendRequestsList([]);
        });
    }
  }, []);

  // Derive clean pending incoming friend requests (filters out accepted friends, blocked users, non-receivers)
  const pendingIncomingRequests = React.useMemo(() => {
    if (!Array.isArray(friendRequestsList)) return [];

    const friendIdsSet = new Set(
      (Array.isArray(dbFriends) ? dbFriends : []).map(f => String(f._id || f.friendId || f))
    );
    const blockedIdsSet = new Set(
      (Array.isArray(blockedUsers) ? blockedUsers : []).map(b => String(b.userId || b._id || b))
    );
    const currentUserId = user && user._id ? String(user._id) : localStorage.getItem('userId');

    const uniqueMap = new Map();

    friendRequestsList.forEach(req => {
      if (!req) return;
      const sId = String(req.senderId || req.from || req._id || req);
      if (!sId) return;

      // Do not count if sender is current user (outgoing)
      if (currentUserId && sId === currentUserId) return;
      // Do not count if receiverId is explicitly specified and doesn't match current user
      if (req.receiverId && currentUserId && String(req.receiverId) !== currentUserId) return;
      // Do not count if sender is already a friend
      if (friendIdsSet.has(sId)) return;
      // Do not count if sender is blocked
      if (blockedIdsSet.has(sId)) return;

      if (!uniqueMap.has(sId)) {
        uniqueMap.set(sId, {
          ...req,
          senderId: sId
        });
      }
    });

    return Array.from(uniqueMap.values());
  }, [friendRequestsList, dbFriends, blockedUsers, user]);

  const handleAcceptFriend = async (req) => {
    const userId = localStorage.getItem('userId') || (user && user._id);
    const targetSenderId = req.senderId || req._id;
    if (!userId || !targetSenderId) return;

    // Optimistically remove accepted request from state immediately
    setFriendRequestsList(prev => (prev || []).filter(r => {
      const sId = String(r.senderId || r.from || r._id || r);
      return sId !== String(targetSenderId);
    }));

    try {
      await fetch(`${API_BASE_URL}/api/friendRequests/${targetSenderId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: userId }),
      });
      fetch(`${API_BASE_URL}/api/user/${userId}/friendRequests`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (Array.isArray(data)) setFriendRequestsList(data);
        })
        .catch(err => console.warn('Failed to fetch friend requests:', err));
      fetch(`${API_BASE_URL}/api/user/${userId}/friends`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (Array.isArray(data)) setDbFriends(data);
        })
        .catch(err => console.warn('Failed to fetch friends:', err));
    } catch (err) {
      console.error('Error accepting friend:', err);
    }
  };

  return {
    handleDeleteChats,
    handleSelectFromContacts,
    handleSelectAllFromContacts,
    pendingIncomingRequests,
    handleAcceptFriend
  };
}
