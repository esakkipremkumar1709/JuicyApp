import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  IconButton,
  InputAdornment,
  useMediaQuery,
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
  Divider,
  Chip,
  Alert,
  Snackbar,
  Menu,
  MenuItem,
  Paper
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import { useTheme } from '@mui/material/styles';
import { io } from 'socket.io-client';
import * as XLSX from 'xlsx';
import { Capacitor } from '@capacitor/core';
import API_BASE_URL from './config/apiConfig';

// WhatsApp Theme Colors
const WHATSAPP_GREEN = '#25D366';
const WHATSAPP_GREEN_DARK = '#128C7E';
const WHATSAPP_GREEN_LIGHT = '#DCF8C6';
const WHATSAPP_WHITE = '#FFFFFF';
const WHATSAPP_GRAY = '#F0F2F5';
const WHATSAPP_TEXT = '#111B21';
const WHATSAPP_TEXT_SECONDARY = '#667781';

const SearchPage = () => {
  const [search, setSearch] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [friendRequests, setFriendRequests] = useState({});
  const [lastLoginUsers, setLastLoginUsers] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const currentUserId = localStorage.getItem('userId');
      if (!currentUserId) return [];
      const saved = localStorage.getItem(`recentSearches_${currentUserId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [blockedBy, setBlockedBy] = useState([]);
  
  // New state for profile dialog
  const [selectedUser, setSelectedUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // New states for synced contacts
  const [syncedUsers, setSyncedUsers] = useState([]);
  const [isSyncingContacts, setIsSyncingContacts] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [syncSuccess, setSyncSuccess] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  
  // Menu for contact sync options
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  // Socket state
  const [socket, setSocket] = useState(null);

  // User's friends
  const [userFriends, setUserFriends] = useState([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Check if browser supports Contact Picker API
  const supportsContactPicker = 'contacts' in navigator && 'ContactsManager' in window;

  // Handle opening profile dialog
  const handleOpenProfile = (user) => {
    setSelectedUser(user);
    setDialogOpen(true);
  };

  // Handle closing profile dialog
  const handleCloseProfile = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };

  // Handle menu open
  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Add friend request logic
  const handleAddFriend = async (userId) => {
    setFriendRequests((prev) => ({ ...prev, [userId]: true }));
    const user =
      filteredUsers.find(u => u._id === userId) ||
      lastLoginUsers.find(u => u._id === userId) ||
      recentSearches.find(u => u._id === userId) ||
      syncedUsers.find(u => u._id === userId);

    if (user) {
      setRecentSearches(prev => {
        const filtered = prev.filter(u => u._id !== userId);
        const updated = [user, ...filtered];
        return updated.slice(0, 5);
      });

      // Get current user's info from localStorage
      const currentUserId = localStorage.getItem('userId');
      const currentUsername = localStorage.getItem('username');
      const currentProfileImage = localStorage.getItem('profileImage');

      try {
        const API_URL = API_BASE_URL;
        const response = await fetch(`${API_URL}/api/friendRequests`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            senderId: currentUserId,
            senderUsername: currentUsername,
            senderProfilePic: currentProfileImage || '',
            receiverId: user._id
          })
        });
        
        const requestData = await response.json();
        setFriendRequests((prev) => ({ ...prev, [userId]: true }));
        
        // Emit socket event to notify friend request to recipient in real-time
        if (socket && socket.connected) {
          socket.emit('send_friend_request', {
            senderId: currentUserId,
            senderUsername: currentUsername,
            senderProfilePic: currentProfileImage || '',
            receiverId: user._id,
            requestId: requestData._id,
            timestamp: new Date()
          });
        }
        
        // Update selected user if dialog is open
        if (selectedUser && selectedUser._id === userId) {
          setSelectedUser({ ...selectedUser, friendRequestSent: true });
        }
      } catch (err) {
        console.error('Error sending friend request:', err);
      }
    }
  };

  // Remove from recent searches by userId
  const handleRemoveRecent = (userId, e) => {
    e.stopPropagation(); // Prevent opening profile
    setRecentSearches((prev) => prev.filter((u) => u._id !== userId));
  };

  const handleCancelRequest = async (userId) => {
    setFriendRequests((prev) => {
      const updated = { ...prev };
      delete updated[userId];
      return updated;
    });
    
    // Cancel friend request in backend
    const currentUserId = localStorage.getItem('userId');
    try {
      await fetch(`${API_BASE_URL}/api/friendRequests/${currentUserId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: userId })
      });
      
      // Update selected user if dialog is open
      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({ ...selectedUser, friendRequestSent: false });
      }
    } catch (err) {
      console.error('Error cancelling friend request:', err);
    }
  };

  // Remove friend
  const handleRemoveFriend = async (userId) => {
    // Remove from local state
    setUserFriends((prev) => prev.filter(f => f._id !== userId));
    
    // Remove from backend
    const currentUserId = localStorage.getItem('userId');
    try {
      await fetch(`${API_BASE_URL}/api/user/${currentUserId}/remove-friend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendId: userId })
      });
      
      // Notify ChatPage and other clients about friend removal via socket
      if (socket && socket.connected) {
        socket.emit('friend_removed', {
          removedUserId: userId,
          currentUserId: currentUserId
        });
      }
      
      // Update selected user if dialog is open
      if (selectedUser && selectedUser._id === userId) {
        setSelectedUser({ ...selectedUser });
      }
    } catch (err) {
      console.error('Error removing friend:', err);
      // Restore the friend in local state if delete failed
      setUserFriends((prev) => {
        const user = userFriends.find(f => f._id === userId);
        if (user) {
          return [...prev, user];
        }
        return prev;
      });
    }
  };

  // Format phone number for comparison
  const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    // Remove all non-digit characters
    return phone.replace(/\D/g, '');
  };

  // Extract phone numbers from vCard/VCF content
  const extractFromVCF = (content) => {
    const phones = [];
    const lines = content.split('\n');
    let currentPhone = '';
    
    for (const line of lines) {
      if (line.startsWith('TEL;') || line.startsWith('TEL:')) {
        const match = line.match(/[+\d\s-()]+/g);
        if (match) {
          const number = formatPhoneNumber(match[0]);
          if (number && number.length >= 6) {
            phones.push(number);
          }
        }
      }
    }
    return phones;
  };

  // Handle file upload for contacts
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsSyncingContacts(true);
    setSyncError('');
    setSyncSuccess('');

    try {
      const fileExt = file.name.split('.').pop().toLowerCase();
      const content = await file.text();
      let phoneNumbers = [];

      if (fileExt === 'csv') {
        // Parse CSV - simple line-by-line parser
        const lines = content.split('\n');
        lines.forEach(line => {
          // Split by comma but handle quoted fields
          const cells = line.split(',').map(cell => cell.trim());
          cells.forEach(cell => {
            if (typeof cell === 'string' && cell.length > 0) {
              // Remove quotes if present
              const cleanedCell = cell.replace(/^["']|["']$/g, '');
              const numbers = cleanedCell.match(/[+\d\s-()]{6,}/g);
              if (numbers) {
                numbers.forEach(num => {
                  const cleaned = formatPhoneNumber(num);
                  if (cleaned && cleaned.length >= 6) {
                    phoneNumbers.push(cleaned);
                  }
                });
              }
            }
          });
        });
      } else if (fileExt === 'xlsx' || fileExt === 'xls') {
        // Parse Excel
        const workbook = XLSX.read(content, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        
        data.forEach(row => {
          if (Array.isArray(row)) {
            row.forEach(cell => {
              if (typeof cell === 'string') {
                const numbers = cell.match(/[+\d\s-()]{6,}/g);
                if (numbers) {
                  numbers.forEach(num => {
                    const cleaned = formatPhoneNumber(num);
                    if (cleaned && cleaned.length >= 6) {
                      phoneNumbers.push(cleaned);
                    }
                  });
                }
              } else if (typeof cell === 'number') {
                const cleaned = formatPhoneNumber(cell.toString());
                if (cleaned && cleaned.length >= 6) {
                  phoneNumbers.push(cleaned);
                }
              }
            });
          }
        });
      } else if (fileExt === 'vcf' || fileExt === 'vcard') {
        // Parse vCard
        phoneNumbers = extractFromVCF(content);
      }

      // Remove duplicates
      phoneNumbers = [...new Set(phoneNumbers)];

      if (phoneNumbers.length === 0) {
        setSyncError('No valid phone numbers found in the file.');
        setIsSyncingContacts(false);
        return;
      }

      // Send to backend
      await searchUsersByPhones(phoneNumbers);

    } catch (error) {
      console.error('File upload error:', error);
      setSyncError(`Error parsing file: ${error.message}`);
    } finally {
      setIsSyncingContacts(false);
    }
  };

  // Search users by phone numbers
  const searchUsersByPhones = async (phoneNumbers) => {
    try {
      const currentUserId = localStorage.getItem('userId');
      
      console.log('Searching users by phones. API_URL:', API_BASE_URL);
      console.log('Phone numbers count:', phoneNumbers.length);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const response = await fetch(`${API_BASE_URL}/api/search-by-phones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phoneNumbers, 
          userId: currentUserId 
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMessage = 'Failed to search users by phone';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.details || errorMessage;
        } catch (e) {
          // If response is not JSON, use status text
          errorMessage = `Server error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      let matchedUsers = await response.json();
      console.log('Matched users count:', matchedUsers.length);

      // Filter out blocked users and ensure profile visibility
      if (Array.isArray(matchedUsers)) {
        matchedUsers = matchedUsers.filter(u => 
          String(u._id) !== String(currentUserId) && 
          !blockedUsers.includes(u._id) && 
          !blockedBy.includes(u._id) &&
          u.profileVisible !== false
        );
      }

      setSyncedUsers(matchedUsers);
      
      if (matchedUsers.length === 0) {
        setSyncError(`No app users found among ${phoneNumbers.length} contacts.`);
      } else {
        setSyncSuccess(`Found ${matchedUsers.length} app users in your contacts!`);
        setSnackbarOpen(true);
      }

    } catch (err) {
      console.error('Error searching users:', err);
      let errorMsg = err?.message || 'Unknown error occurred';
      
      // Provide specific messaging for common mobile issues
      if (err.name === 'AbortError') {
        errorMsg = 'Request timed out. Check your internet connection.';
      } else if (errorMsg.includes('Failed to fetch')) {
        errorMsg = 'Cannot reach server. Make sure you\'re connected to the internet and the server is running.';
      }
      
      setSyncError(`Error: ${errorMsg}`);
    }
  };

  // Web Contact Picker API
  const handleWebContactPicker = async () => {
    setIsSyncingContacts(true);
    setSyncError('');
    setSyncSuccess('');

    try {
      if (!supportsContactPicker) {
        throw new Error('Contact Picker API not supported in this browser');
      }

      const props = ['name', 'tel'];
      const opts = { multiple: true };
      
      // @ts-ignore - Contact Picker API types
      const contacts = await navigator.contacts.select(props, opts);
      
      const phoneNumbers = [];
      
      for (const contact of contacts) {
        if (contact.tel && Array.isArray(contact.tel)) {
          for (const number of contact.tel) {
            const cleaned = formatPhoneNumber(number);
            if (cleaned && cleaned.length >= 6) {
              phoneNumbers.push(cleaned);
            }
          }
        }
      }

      if (phoneNumbers.length === 0) {
        setSyncError('No valid phone numbers found in selected contacts.');
        setIsSyncingContacts(false);
        return;
      }

      // Remove duplicates
      const uniquePhones = [...new Set(phoneNumbers)];
      
      // Search users by phone numbers
      await searchUsersByPhones(uniquePhones);

    } catch (error) {
      console.error('Contact picker error:', error);
      if (error.name === 'NotAllowedError') {
        setSyncError('Permission denied. Please allow contact access.');
      } else if (error.name === 'NotFoundError') {
        setSyncError('No contacts selected or found.');
      } else {
        setSyncError(`Error accessing contacts: ${error.message}`);
      }
    } finally {
      setIsSyncingContacts(false);
    }
  };

  // Try to use browser's built-in contact input (for some browsers)
  const handleContactInput = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsSyncingContacts(true);
    
    try {
      // Try to parse as vCard first
      const content = await file.text();
      const phoneNumbers = extractFromVCF(content);
      
      if (phoneNumbers.length > 0) {
        await searchUsersByPhones([...new Set(phoneNumbers)]);
      } else {
        // If no vCard format, try as CSV/Excel
        await handleFileUpload(event);
      }
    } catch (error) {
      console.error('Contact input error:', error);
      setSyncError(`Error reading contacts: ${error.message}`);
    } finally {
      setIsSyncingContacts(false);
    }
  };

  // Fetch contacts from Android/iOS via Capacitor
  const fetchAndroidContacts = async () => {
    try {
      console.log('📱 Starting Android/iOS contact fetch...');
      
      // Check if running on native platform
      const isNative = typeof window !== 'undefined' && Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() !== 'web';
      if (!isNative) {
        console.log('ℹ️ Not a native platform, skipping Android contacts');
        return [];
      }

      // Dynamic import to avoid web build errors
      const ContactsModule = await import('@capacitor-community/contacts');
      const Contacts = ContactsModule.Contacts;

      // Request permissions
      console.log('🔐 Requesting contact permissions...');
      const perm = await Contacts.requestPermissions();
      console.log('📋 Permission result:', perm);
      
      const granted = 
        (perm === 'granted') || 
        (perm === 'limited') || 
        (perm && perm.contacts && (perm.contacts === 'granted' || perm.contacts === 'limited'));
      
      if (!granted) {
        console.warn('⛔ Contact permissions not granted:', perm);
        return [];
      }

      // Fetch all contacts
      console.log('📞 Fetching contacts...');
      const result = await Contacts.getContacts();
      const list = result?.contacts || result || [];
      console.log(`✅ Retrieved ${list.length} contacts`);

      // Extract phone numbers
      const phoneNumbers = [];
      for (const contact of list) {
        const phones = contact.phones || contact.phoneNumbers || contact.tel || [];
        for (const p of phones) {
          const raw = (p && (p.value || p.number || p)) || '';
          const cleaned = formatPhoneNumber(raw);
          if (cleaned && cleaned.length >= 6) {
            phoneNumbers.push(cleaned);
          }
        }
      }

      console.log(`📊 Extracted ${phoneNumbers.length} phone numbers`);
      return [...new Set(phoneNumbers)]; // Remove duplicates
    } catch (err) {
      console.error('❌ Android contact fetch failed:', err);
      return [];
    }
  };

  // Main sync function that handles all methods
  const handleSyncContacts = async (method = 'auto') => {
    setIsSyncingContacts(true);
    setSyncError('');
    setSyncSuccess('');
    handleMenuClose();

    try {
      let phoneNumbers = [];

      // First: if running on a native Capacitor platform, try the native Contacts plugin
      const isNative = typeof window !== 'undefined' && Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() !== 'web';
      if (isNative && method !== 'file') {
        phoneNumbers = await fetchAndroidContacts();
        
        if (phoneNumbers.length > 0) {
          await searchUsersByPhones(phoneNumbers);
          return;
        }
      }

      // Try Web Contact Picker API next (if supported and on web)
      if (!isNative && supportsContactPicker && method !== 'file') {
        try {
          const props = ['name', 'tel'];
          const opts = { multiple: true };
          // @ts-ignore
          const contacts = await navigator.contacts.select(props, opts);

          for (const contact of contacts) {
            if (contact.tel && Array.isArray(contact.tel)) {
              for (const number of contact.tel) {
                const cleaned = formatPhoneNumber(number);
                if (cleaned && cleaned.length >= 6) {
                  phoneNumbers.push(cleaned);
                }
              }
            }
          }

          if (phoneNumbers.length > 0) {
            phoneNumbers = [...new Set(phoneNumbers)];
            await searchUsersByPhones(phoneNumbers);
            return;
          }
        } catch (pickerError) {
          console.warn('Contact picker failed:', pickerError);
          // Fall through to next method
        }
      }

      // If no contacts from picker/native plugin, and method isn't forced to 'file', open file input
      if (phoneNumbers.length === 0 && method !== 'file') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.vcf,.vcard,.csv,.xlsx,.xls';
        input.onchange = handleContactInput;
        input.click();
        return; // onchange will handle further processing
      }

      if (phoneNumbers.length === 0 && method === 'auto') {
        setSyncError('No contacts found. Please try uploading a contacts file.');
      }

    } catch (error) {
      console.error('Contact sync error:', error);
      setSyncError(`Error: ${error.message}`);
    } finally {
      if (method !== 'file' && !supportsContactPicker) {
        setIsSyncingContacts(false);
      }
    }
  };

  // Initialize socket connection
  useEffect(() => {
    const socketUrl = API_BASE_URL;
    
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 10000,
      reconnection: true,
      autoConnect: true
    });
    
    setSocket(newSocket);
    
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, []);

  // Fetch users based on search
  useEffect(() => {
    const fetchUsers = async () => {
      if (search.trim() === '') {
        setFilteredUsers([]);
        return;
      }

      try {
        const currentUserId = localStorage.getItem('userId');
        const API_URL = API_BASE_URL;
        const res = await fetch(`${API_URL}/api/users/search?q=${search}&userId=${currentUserId}`);
        let data = await res.json();
        if (Array.isArray(data) && currentUserId) {
          data = data.filter(u => String(u._id) !== String(currentUserId));
          // Filter out users with private profiles
          data = data.filter(u => u.profileVisible !== false);
        }
        setFilteredUsers(data);
      } catch (error) {
        console.error('Error fetching users:', error);
        setFilteredUsers([]);
      }
    };

    fetchUsers();
  }, [search]);

  // Fetch last registered users
  useEffect(() => {
    const fetchLastLogins = async () => {
      try {
        const limit = isMobile ? 15 : 20;
        const currentUserId = localStorage.getItem('userId');
        const API_URL = API_BASE_URL;
        const res = await fetch(`${API_URL}/api/last-logins?limit=${limit}`);
        let data = await res.json();
        if (Array.isArray(data) && currentUserId) {
          data = data.filter(u => String(u._id) !== String(currentUserId));
          // Filter out users with private profiles
          data = data.filter(u => u.profileVisible !== false);
        }
        setLastLoginUsers(data);
      } catch (error) {
        console.error('Error fetching last logins:', error);
        setLastLoginUsers([]);
      }
    };
    fetchLastLogins();
  }, [isMobile]);

  // Fetch user's friends list
  useEffect(() => {
    const fetchUserFriends = async () => {
      const currentUserId = localStorage.getItem('userId');
      if (!currentUserId) return;
      
      try {
        const API_URL = API_BASE_URL;
        const res = await fetch(`${API_URL}/api/user/${currentUserId}/friends`);
        const data = await res.json();
        
        // Filter out blocked users
        let friends = Array.isArray(data) ? data : [];
        friends = friends.filter(u => 
          !blockedUsers.includes(u._id) && 
          !blockedBy.includes(u._id)
        );
        
        setUserFriends(friends);
      } catch (error) {
        console.error('Error fetching user friends:', error);
        setUserFriends([]);
      }
    };
    
    fetchUserFriends();
  }, [blockedUsers, blockedBy]);

  // Save recentSearches to localStorage
  useEffect(() => {
    try {
      const currentUserId = localStorage.getItem('userId');
      if (!currentUserId) return;
      localStorage.setItem(`recentSearches_${currentUserId}`, JSON.stringify(recentSearches));
    } catch (e) {
      console.error('Failed to save recent searches', e);
    }
  }, [recentSearches]);

  // Validate recent searches on mount
  useEffect(() => {
    const validateRecent = async () => {
      try {
        const currentUserId = localStorage.getItem('userId');
        if (!currentUserId) return;
        const key = `recentSearches_${currentUserId}`;
        const raw = localStorage.getItem(key);
        if (!raw) return;
        let parsed = [];
        try { parsed = JSON.parse(raw); } catch { parsed = []; }
        if (!Array.isArray(parsed) || parsed.length === 0) return;

        const validated = [];
        const API_URL = API_BASE_URL;
        
        for (const item of parsed) {
          if (!item || !item._id) continue;
          try {
            const res = await fetch(`${API_URL}/api/user/${item._id}`);
            if (res.ok) {
              const data = await res.json();
              validated.push(data);
            } else if (res.status === 404) {
              // user deleted, skip
            } else {
              // on other errors, keep existing item
              validated.push(item);
            }
          } catch (err) {
            // network error: keep item
            validated.push(item);
          }
        }

        // Only update if changed
        const same = validated.length === parsed.length && validated.every((v, i) => v._id === (parsed[i] && parsed[i]._id));
        if (!same) {
          setRecentSearches(validated);
          try { localStorage.setItem(key, JSON.stringify(validated)); } catch {}
        }
      } catch (err) {
        console.error('validateRecent error', err);
      }
    };
    validateRecent();
  }, []);

  // Fetch sent friend requests
  useEffect(() => {
    const fetchSentRequests = async () => {
      const currentUserId = localStorage.getItem('userId');
      if (!currentUserId) return;
      try {
        const API_URL = API_BASE_URL;
        const res = await fetch(`${API_URL}/api/user/${currentUserId}`);
        const data = await res.json();
        const sentRequests = {};
        if (data.friendRequests && Array.isArray(data.friendRequests)) {
          data.friendRequests.forEach(req => {
            if (req.senderId === currentUserId) {
              sentRequests[req.receiverId] = true;
            }
            if (req.receiverId === currentUserId) {
              sentRequests[req.senderId] = true;
            }
          });
        }
        setFriendRequests(sentRequests);
      } catch (err) {
        console.error('Error fetching sent friend requests:', err);
      }
    };
    fetchSentRequests();
  }, []);

  // Fetch blocked users
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    const API_URL = API_BASE_URL;
    fetch(`${API_URL}/api/user/${userId}/blocked`)
      .then(res => res.json())
      .then(data => setBlockedUsers(data.map(u => u.userId)))
      .catch(err => console.error('Error fetching blocked users:', err));
  }, []);

  // Fetch users who have blocked me
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    const API_URL = API_BASE_URL;
    fetch(`${API_URL}/api/user/${userId}/blocked-by`)
      .then(res => res.json())
      .then(data => setBlockedBy(data.map(u => u.userId)))
      .catch(err => console.error('Error fetching blocked by:', err));
  }, []);

  // Filter suggestions
  const filteredSuggestions = lastLoginUsers.filter(
    user => !blockedUsers.includes(user._id) && 
            !blockedBy.includes(user._id) &&
            !userFriends.some(f => String(f._id) === String(user._id)) // Exclude friends
  );

  // Helper to render avatar
  const renderAvatar = (user, size = 40) => {
    if (user && user.profileImage) {
      return <Avatar src={user.profileImage} sx={{ width: size, height: size }} />;
    }
    // Return a placeholder avatar with first letter of username
    return (
      <Avatar sx={{ width: size, height: size, bgcolor: WHATSAPP_GREEN_DARK }}>
        {user?.username?.charAt(0)?.toUpperCase() || '?'}
      </Avatar>
    );
  };

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflow: 'hidden',
        p: 0,
        m: 0,
        bgcolor: 'var(--surface-color, rgba(255, 255, 255, 0.85))',
        color: WHATSAPP_TEXT,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: isMobile ? '100%' : 1000,
          mx: 'auto',
          bgcolor: 'transparent',
          borderRadius: 0,
          boxShadow: 'none',
          p: isMobile ? 2 : 3,
          minHeight: isMobile ? 'auto' : 500,
          transition: 'all 0.2s',
          overflow: 'hidden',
          mt: { xs: 0, md: 1 },
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Scrollable content */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            width: '100%',
            '&::-webkit-scrollbar': {
              width: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: WHATSAPP_GRAY,
            },
            '&::-webkit-scrollbar-thumb': {
              background: WHATSAPP_GREEN,
              borderRadius: '3px',
            },
          }}
        >
          {/* Search field */}
          <TextField
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by username or phone number"
            variant="outlined"
            size="small"
            fullWidth
            sx={{ mb: 2, mt: 0 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: WHATSAPP_GREEN }} />
                </InputAdornment>
              ),
              endAdornment: search && (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="clear search"
                    onClick={() => setSearch('')}
                    edge="end"
                    size="small"
                    sx={{ color: WHATSAPP_TEXT_SECONDARY }}
                  >
                    <CloseIcon />
                  </IconButton>
                </InputAdornment>
              ),
              sx: {
                borderRadius: 8,
                bgcolor: WHATSAPP_GRAY,
                color: WHATSAPP_TEXT,
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'transparent',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: WHATSAPP_GREEN,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: WHATSAPP_GREEN,
                },
              }
            }}
          />

          {/* Your Friends Section */}
          {userFriends.length > 0 && search.trim() === '' && (
            <Box sx={{ width: '100%', mb: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: WHATSAPP_TEXT_SECONDARY, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonAddIcon fontSize="small" />
                Your Friends ({userFriends.length})
              </Typography>
              <List sx={{ bgcolor: WHATSAPP_WHITE, borderRadius: 2, p: 1, border: `1px solid ${WHATSAPP_GRAY}` }}>
                {userFriends.map((user) => (
                  <ListItem 
                    key={user._id} 
                    sx={{ 
                      px: 2, 
                      py: 1.5,
                      mb: 0.5,
                      cursor: 'pointer',
                      borderRadius: 1,
                      bgcolor: WHATSAPP_WHITE,
                      '&:hover': { bgcolor: WHATSAPP_GRAY }
                    }}
                    onClick={() => handleOpenProfile(user)}
                    secondaryAction={
                      <Button
                        size="small"
                        variant="outlined"
                        color="inherit"
                        sx={{ 
                          textTransform: 'none', 
                          borderRadius: 3,
                          borderColor: WHATSAPP_GREEN,
                          color: WHATSAPP_GREEN
                        }}
                        disabled
                      >
                        Friends
                      </Button>
                    }
                  >
                    <ListItemAvatar>
                      {renderAvatar(user, 48)}
                    </ListItemAvatar>
                    <ListItemText
                      primary={<Typography fontWeight={600} color={WHATSAPP_TEXT}>{user.name || user.username}</Typography>}
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color={WHATSAPP_TEXT_SECONDARY}>
                            @{user.username}
                          </Typography>
                          {user.phone && (
                            <Typography component="span" variant="caption" display="block" color={WHATSAPP_TEXT_SECONDARY}>
                              {user.phone}
                            </Typography>
                          )}
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
              <Divider sx={{ my: 2, borderColor: WHATSAPP_GRAY }} />
            </Box>
          )}

          {/* Search Results */}
          {search.trim() !== '' && (
            <Box sx={{ width: '100%', mt: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: WHATSAPP_TEXT_SECONDARY, fontWeight: 500 }}>
                Search Results
              </Typography>
              {filteredUsers.length > 0 ? (
                <List sx={{ bgcolor: WHATSAPP_WHITE, borderRadius: 2, p: 1, border: `1px solid ${WHATSAPP_GRAY}` }}>
                  {filteredUsers.map((user) => (
                    <ListItem 
                      key={user._id} 
                      sx={{ 
                        px: 2, 
                        py: 1.5,
                        mb: 0.5,
                        cursor: 'pointer',
                        borderRadius: 1,
                        bgcolor: WHATSAPP_WHITE,
                        '&:hover': { bgcolor: WHATSAPP_GRAY }
                      }}
                      onClick={() => handleOpenProfile(user)}
                      secondaryAction={
                        <Box>
                          {userFriends.some(f => String(f._id) === String(user._id)) ? (
                            // User is already a friend - show Remove Friend button
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<PersonRemoveIcon />}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFriend(user._id);
                              }}
                              sx={{ textTransform: 'none', borderRadius: 3 }}
                            >
                              Remove
                            </Button>
                          ) : !friendRequests[user._id] ? (
                            // Not a friend and no pending request - show Add Friend button
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<PersonAddIcon />}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddFriend(user._id);
                              }}
                              sx={{
                                bgcolor: WHATSAPP_GREEN,
                                '&:hover': { bgcolor: WHATSAPP_GREEN_DARK },
                                textTransform: 'none',
                                borderRadius: 3,
                                boxShadow: 'none'
                              }}
                            >
                              Add
                            </Button>
                          ) : (
                            // Pending friend request - show Cancel Request button
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Chip
                                label="Requested"
                                size="small"
                                variant="outlined"
                                sx={{ borderColor: WHATSAPP_GREEN, color: WHATSAPP_GREEN }}
                              />
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCancelRequest(user._id);
                                }}
                                sx={{ textTransform: 'none', borderRadius: 3 }}
                              >
                                Cancel
                              </Button>
                            </Box>
                          )}
                        </Box>
                      }
                    >
                      <ListItemAvatar>
                        {renderAvatar(user, 48)}
                      </ListItemAvatar>
                      <ListItemText
                        primary={<Typography fontWeight={600} color={WHATSAPP_TEXT}>{user.name || user.username}</Typography>}
                        secondary={<Typography fontSize={13} color={WHATSAPP_TEXT_SECONDARY}>@{user.username}</Typography>}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color={WHATSAPP_TEXT_SECONDARY} sx={{ mt: 2, textAlign: 'center' }}>
                  No users found for "{search.trim()}"
                </Typography>
              )}
            </Box>
          )}

          {/* Recent Searches */}
          {recentSearches.length > 0 && search.trim() === '' && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, color: WHATSAPP_TEXT_SECONDARY, fontWeight: 500 }}>
                Recent Searches
              </Typography>
              <List sx={{ bgcolor: WHATSAPP_WHITE, borderRadius: 2, p: 1, border: `1px solid ${WHATSAPP_GRAY}` }}>
                {recentSearches.map((user) => (
                  <ListItem
                    key={user._id}
                    sx={{ 
                      px: 2, 
                      py: 1.5,
                      mb: 0.5,
                      cursor: 'pointer',
                      borderRadius: 1,
                      bgcolor: WHATSAPP_WHITE,
                      '&:hover': { bgcolor: WHATSAPP_GRAY }
                    }}
                    onClick={() => handleOpenProfile(user)}
                    secondaryAction={
                      <IconButton 
                        edge="end" 
                        onClick={(e) => handleRemoveRecent(user._id, e)}
                        sx={{ color: WHATSAPP_TEXT_SECONDARY }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    }
                  >
                    <ListItemAvatar>
                      {renderAvatar(user, 48)}
                    </ListItemAvatar>
                    <ListItemText
                      primary={<Typography fontWeight={600} color={WHATSAPP_TEXT}>{user.name || user.username}</Typography>}
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color={WHATSAPP_TEXT_SECONDARY}>
                            @{user.username}
                          </Typography>
                          {user.phone && (
                            <Typography component="span" variant="caption" display="block" color={WHATSAPP_TEXT_SECONDARY}>
                              {user.phone}
                            </Typography>
                          )}
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Suggestions */}
          {filteredSuggestions.length > 0 && search.trim() === '' && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 2, color: WHATSAPP_TEXT_SECONDARY, fontWeight: 500 }}>
                Suggested Users
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)',
                  gap: 2
                }}
              >
                {filteredSuggestions.slice(0, 5).map((user) => (
                  <Box
                    key={user._id}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      bgcolor: WHATSAPP_WHITE,
                      borderRadius: 2,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      p: 1.5,
                      cursor: 'pointer',
                      border: `1px solid ${WHATSAPP_GRAY}`,
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        transition: 'transform 0.2s',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                      }
                    }}
                    onClick={() => handleOpenProfile(user)}
                  >
                    {renderAvatar(user, 56)}
                    <Typography
                      fontWeight={600}
                      fontSize={13}
                      sx={{
                        mt: 1,
                        textAlign: 'center',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: WHATSAPP_TEXT
                      }}
                    >
                      {user.name || user.username}
                    </Typography>
                    <Typography
                      fontSize={11}
                      color={WHATSAPP_TEXT_SECONDARY}
                      sx={{
                        textAlign: 'center',
                        mb: 1,
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      @{user.username}
                    </Typography>
                    {!friendRequests[user._id] ? (
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<PersonAddIcon />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddFriend(user._id);
                        }}
                        sx={{
                          bgcolor: WHATSAPP_GREEN,
                          '&:hover': { bgcolor: WHATSAPP_GREEN_DARK },
                          textTransform: 'none',
                          fontSize: '0.7rem',
                          py: 0.5,
                          boxShadow: 'none',
                          borderRadius: 3
                        }}
                        fullWidth
                      >
                        Add
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCancelRequest(user._id);
                        }}
                        sx={{ textTransform: 'none', fontSize: '0.7rem', py: 0.5, borderRadius: 3 }}
                        fullWidth
                      >
                        Cancel
                      </Button>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </Box>

      {/* Profile Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseProfile}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            bgcolor: WHATSAPP_WHITE
          }
        }}
      >
        {selectedUser && (
          <>
            <DialogTitle sx={{ 
              pb: 1, 
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: `1px solid ${WHATSAPP_GRAY}`
            }}>
              <Typography variant="h6" fontWeight={600} color={WHATSAPP_TEXT}>
                Profile
              </Typography>
              <IconButton onClick={handleCloseProfile} size="small" sx={{ color: WHATSAPP_TEXT_SECONDARY }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 2 }}>
                {/* Profile Image */}
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                  {selectedUser.profileImage ? (
                    <Avatar
                      src={selectedUser.profileImage}
                      sx={{
                        width: 120,
                        height: 120,
                        border: `4px solid ${WHATSAPP_GREEN}`
                      }}
                    />
                  ) : (
                    <Avatar
                      sx={{
                        width: 120,
                        height: 120,
                        bgcolor: WHATSAPP_GREEN,
                        fontSize: 40
                      }}
                    >
                      {selectedUser.username?.charAt(0)?.toUpperCase()}
                    </Avatar>
                  )}
                </Box>
                
                {/* User Info */}
                <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }} color={WHATSAPP_TEXT}>
                  {selectedUser.name || selectedUser.username}
                </Typography>
                
                <Typography variant="body1" color={WHATSAPP_TEXT_SECONDARY} sx={{ mb: 3 }}>
                  @{selectedUser.username}
                </Typography>
                
                {/* Bio if available */}
                {selectedUser.bio && (
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      mb: 3, 
                      textAlign: 'center',
                      maxWidth: 400,
                      color: WHATSAPP_TEXT
                    }}
                  >
                    {selectedUser.bio}
                  </Typography>
                )}
                
                {/* Action Buttons */}
                <Box sx={{ display: 'flex', gap: 2, width: '100%', maxWidth: 300 }}>
                  {userFriends.some(f => String(f._id) === String(selectedUser._id)) ? (
                    // User is already a friend - show Remove Friend button
                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      startIcon={<PersonRemoveIcon />}
                      onClick={() => handleRemoveFriend(selectedUser._id)}
                      sx={{ borderRadius: 3 }}
                    >
                      Remove Friend
                    </Button>
                  ) : friendRequests[selectedUser._id] ? (
                    // Pending friend request - show Cancel Request button
                    <Button
                      fullWidth
                      variant="outlined"
                      color="error"
                      startIcon={<PersonRemoveIcon />}
                      onClick={() => handleCancelRequest(selectedUser._id)}
                      sx={{ borderRadius: 3 }}
                    >
                      Cancel Request
                    </Button>
                  ) : (
                    // Not a friend and no pending request - show Add Friend button
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<PersonAddIcon />}
                      onClick={() => handleAddFriend(selectedUser._id)}
                      sx={{
                        bgcolor: WHATSAPP_GREEN,
                        '&:hover': {
                          bgcolor: WHATSAPP_GREEN_DARK
                        },
                        borderRadius: 3,
                        boxShadow: 'none'
                      }}
                    >
                      Add Friend
                    </Button>
                  )}
                  
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={handleCloseProfile}
                    sx={{ 
                      borderColor: WHATSAPP_GRAY, 
                      color: WHATSAPP_TEXT,
                      borderRadius: 3
                    }}
                  >
                    Close
                  </Button>
                </Box>
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity="success" sx={{ width: '100%', borderRadius: 2, bgcolor: WHATSAPP_GREEN_LIGHT, color: WHATSAPP_GREEN_DARK }}>
          {syncSuccess}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SearchPage;