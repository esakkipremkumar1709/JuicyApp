import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useSocket } from '../../context/socketContext';
import {
  AppBar, Toolbar, Typography, IconButton, Avatar, List,
  ListItem, ListItemButton, ListItemAvatar, ListItemText, Box, Paper, useMediaQuery,
  Button, BottomNavigation, BottomNavigationAction, Tooltip, TextField,
  InputAdornment, Dialog, Card, Badge, Snackbar, Grid, Slider, Menu, MenuItem,
  DialogTitle, DialogContent, DialogActions, Divider,
  Slide, Fab, Checkbox, CircularProgress, SvgIcon
} from '@mui/material';
import ContactSyncDialog from '../../components/ContactSyncDialog';
import Scanner from '../../Scanner';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import LogoutIcon from '@mui/icons-material/Logout';
import {
  Search as SearchIcon, ArrowBack as ArrowBackIcon, Settings as SettingsIcon,
  Phone as PhoneIcon, Chat as ChatIcon, AccountCircle as AccountCircleIcon, Info as InfoIcon,
  Videocam as VideocamIcon, PhoneInTalk as PhoneInTalkIcon, VideoCall as VideoCallIcon,
  Mic as MicIcon, Send as SendIcon, Add as AddIcon, FormatUnderlined as FormatUnderlinedIcon,
  Image as ImageIcon, Description as DocumentIcon, Contacts as ContactIcon,
  Notifications as NotificationsIcon, VolumeUp as VolumeUpIcon, FormatItalic as FormatItalicIcon,
  PauseCircleFilled as PauseCircleFilledIcon, MicOff as MicOffIcon, FormatBold as FormatBoldIcon,
  Close as CloseIcon, Save as SaveIcon, Delete as DeleteIcon, MoreVert as MoreVertIcon,
  PlayArrow as PlayArrowIcon, Pause as PauseIcon, CameraAlt as CameraAltIcon, Undo as UndoIcon, Flip as FlipIcon,
  Redo as RedoIcon, Crop as CropIcon, ZoomIn as ZoomInIcon, ZoomOut as ZoomOutIcon, RotateLeft as RotateLeftIcon, RotateRight as RotateRightIcon,
  Groups as GroupsIcon, MusicNote as MusicNoteIcon, PictureInPicture as PictureInPictureIcon,
  AccessTime as AccessTimeIcon, Message as MessageIcon,
  ArrowDownward as ArrowDownwardIcon, Cancel as CancelIcon, Lock as LockIcon,
} from '@mui/icons-material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CheckIcon from '@mui/icons-material/Check';
import Chip from '@mui/material/Chip';
import GestureIcon from '@mui/icons-material/Gesture';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import LayersIcon from '@mui/icons-material/Layers';
import NearMeIcon from '@mui/icons-material/NearMe';
import OpacityIcon from '@mui/icons-material/Opacity';
import TransformIcon from '@mui/icons-material/Transform';
import toast from 'react-hot-toast';
import StickerDialog from '../../Sticker';
import Drawing from '../../Drawing';
import PenTypingIndicator from '../../Type';
import { generateUniqueId, generateUniqueNumericId } from '../../utils/uniqueIdGenerator';
import { usePushNotifications } from '../../notify';
import { useMessageAnimations, HeartKeyframes, FloatingHearts, CelebrationCanvas } from '../../MessgeFormat';
import ShareFriendsDialog from '../../ShareFriends';
import { UserGuideModal, FeatureCatalogModal, USER_GUIDE_STORAGE_KEY } from '../../UserGuideModal';
import useBackNavigation from './hooks/useBackNavigation';
import useThemeAndPattern from './hooks/useThemeAndPattern';
import useKeyboardHeight from './hooks/useKeyboardHeight';
import useGameBall from './hooks/useGameBall';
import useGestureUnlock from './hooks/useGestureUnlock';
import useCameraCapture from './hooks/useCameraCapture';
import useJerryAssist from './hooks/useJerryAssist';
import useDocumentActions from './hooks/useDocumentActions';
import useMessageActions from './hooks/useMessageActions';
import useReadReceipts from './hooks/useReadReceipts';
import useFriendsSync from './hooks/useFriendsSync';
import useMessageHistory from './hooks/useMessageHistory';
import useReceiveMessage from './hooks/useReceiveMessage';
import useSocketListeners from './hooks/useSocketListeners';
import useCallEffects from './hooks/useCallEffects';
import useGameManager from './hooks/useGameManager';
import '../../ChatPage.css';
import { useInitializeCalls } from '../../initializeCalls';
import useNetworkStatus from '../../hooks/useNetworkStatus';
import { useTheme } from '@mui/material/styles';
import API_BASE_URL from '../../config/apiConfig';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { useNavigate, useLocation } from 'react-router-dom';
import Profile from '../../Profile';
import newJuicyLogo from '../../logo/juicee2.png';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';
import InsertEmoticonIcon from '@mui/icons-material/InsertEmoticon';
import callerAudioFile from '../../assets/caller.mp3';
import receiverAudioFile from '../../assets/reciver.mp3';
import { resolvePlayableRingtoneSrc } from '../../utils/ringtoneManager';
import { createGlobalStyle } from 'styled-components';
import { SketchPicker } from 'react-color';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import BrushIcon from '@mui/icons-material/Brush';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import StopIcon from '@mui/icons-material/Stop';
import ReplyIcon from '@mui/icons-material/Reply';
import TuneIcon from '@mui/icons-material/Tune';
import PaletteIcon from '@mui/icons-material/Palette';
import PrintIcon from '@mui/icons-material/Print';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DownloadIcon from '@mui/icons-material/Download';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import { VoiceMessageRecorder, VoiceMessagePlayer } from '../../VoiceMessage';
import { getLoveBotResponse } from '../../LoveBot';
import jerryBotGif from '../../bot/jerry2.gif';
import juicyGameImg from '../../X-mas/Game.png';
import { GameBubble, GameSelectorDialog } from '../../Game';
import { GameArena3D } from '../../GameArena3D';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import {
  saveSingleMessageLocally,
  saveFriendsLocally,
  saveUserProfileLocally,
  saveContactGesturesLocally,
  getBlockedUsersLocally,
  saveBlockedUsersLocally
} from '../../db/offlineDb';
import { getProfileImageSrc } from '../../utils/imageUtils';
import { REPLY_MARKER_START, REPLY_MARKER_END } from './constants/replyMarkers';
import { loadMessagesFromStorage, saveMessagesToStorage, deleteChatMessagesFromStorage } from './utils/storage';
import { getFileType, getMimeType, getOfficeColor, readTextFileContent, getBlobUrlFromDataUrl, isNativeApp } from './utils/fileHelpers';
import { formatDate, formatTime, formatLastSeen, formatDuration, isMessageExpired, getTimeUntilExpiry } from './utils/timeFormat';
import { extractAndCleanReplyMarkers, formatReplyContent } from './utils/replyMarkers';
import { domainPattern, platformPattern } from './utils/socialFilter';
import { SidebarChatIcon, SidebarPhoneIcon, SidebarMoodIcon, SidebarSettingsIcon } from './icons/SidebarIcons';
import { SantaHat, FestiveHollySprig, FestiveChatStarIcon, ChristmasSnowfall, ChristmasChatScene } from './festive/ChristmasDecor';
import { isNewYearThemeId, NewYearChatScene, NEW_YEAR_COLORS } from './festive/NewYearDecor';
import SlideToAnswer from './components/SlideToAnswer';
import NotifBanner from './components/NotifBanner';
import SignOutDialog from './components/SignOutDialog';
import EditMessageDialog from './components/EditMessageDialog';
import UnblockDialog from './components/UnblockDialog';
import GestureOverlay from './components/GestureOverlay';
import DocumentOpenDialog from './components/DocumentOpenDialog';
import DocumentPreviewDialog from './components/DocumentPreviewDialog';
import FullScreenImageViewer from './components/FullScreenImageViewer';
import CameraDialog from './components/CameraDialog';
import ImagePreviewDialog from './components/ImagePreviewDialog';
import AppTopBar from './components/AppTopBar';
import DesktopSidebarNav from './components/DesktopSidebarNav';
import ChatHeader from './components/ChatHeader';
import ChatListColumn from './components/ChatListColumn';
import ProfileDialog from './components/ProfileDialog';
import MobileTabPages from './components/MobileTabPages';
import DesktopTabPages from './components/DesktopTabPages';
import MessageList from './components/MessageList';
import QuickProfileDialog from './components/QuickProfileDialog';
import MessageMenu from './components/MessageMenu';
import MessageInputBar from './components/MessageInputBar';
import OutgoingCallDialog from './calls/OutgoingCallDialog';
import BusyCallDialog from './calls/BusyCallDialog';
import IncomingCallDialog from './calls/IncomingCallDialog';
import MinimizedCallBanner from './calls/MinimizedCallBanner';
import ActiveCallDialog from './calls/ActiveCallDialog';

const loveBotUser = {
  _id: 'lovebot',
  username: 'jerry Bot ✨',
  name: 'jerry Bot',
  profilePic: jerryBotGif,
  isBot: true,
  online: true
};







const ChatPage = () => {
  // Get socket from context (initialized globally in SocketProvider)
  const socket = useSocket();
  const {
    hearts,
    setHearts,
    canvasRef,
    playedWishesRef,
    detectWishType,
    detectHeartKeyword,
    triggerPopAnimation,
    triggerHeartAnimation
  } = useMessageAnimations();
  // Monitor network status for Android
  const { isOnline, networkType, isConnecting } = useNetworkStatus();
  const videoCallRef = useRef(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [selectedUser, setSelectedUser] = useState(null);
  const selectedUserRef = useRef(null);
  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);
  // LoveBot greeting wave animation state
  const [isBotWaving, setIsBotWaving] = useState(false);
  const botWaveTimeoutRef = useRef(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [bottomNav, setBottomNav] = useState(0);
  const [isNotificationView, setIsNotificationView] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [receiverRingtoneSrc, setReceiverRingtoneSrc] = useState(receiverAudioFile);

  // Synchronize incoming call ringtone (default reciver.mp3 vs custom cropped audio)
  useEffect(() => {
    let isMounted = true;
    const updateRingtone = async () => {
      try {
        const resolved = await resolvePlayableRingtoneSrc();
        if (isMounted && resolved) {
          setReceiverRingtoneSrc(resolved);
        }
      } catch (e) {
        console.warn('updateRingtone error:', e);
      }
    };

    updateRingtone();

    const handleRingtoneChanged = () => {
      updateRingtone();
    };

    window.addEventListener('appRingtoneChanged', handleRingtoneChanged);
    return () => {
      isMounted = false;
      window.removeEventListener('appRingtoneChanged', handleRingtoneChanged);
    };
  }, []);
  const [showAttachments, setShowAttachments] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(loadMessagesFromStorage);
  const messagesRef = useRef(loadMessagesFromStorage());
  const [unread, setUnread] = useState({}); // { userId: count }
  const [isRecording, setIsRecording] = useState(false);
  const [recordingPreviewUrl, setRecordingPreviewUrl] = useState('');
  const [sidebarWidth, setSidebarWidth] = useState(350);
  const [isResizing, setIsResizing] = useState(false);

  const startResizing = React.useCallback((mouseDownEvent) => {
    mouseDownEvent.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = React.useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = React.useCallback((mouseMoveEvent) => {
    if (isResizing) {
      const newWidth = mouseMoveEvent.clientX - 64;
      const clampedWidth = Math.max(280, Math.min(newWidth, 480));
      setSidebarWidth(clampedWidth);
    }
  }, [isResizing]);

  React.useEffect(() => {
    if (isResizing) {
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }
    return () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);
  const theme = useTheme();
  const isMobile = useMediaQuery('(max-width: 1024px)');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if ((location.search && location.search.includes('tab=settings')) || location.state?.tab === 'settings' || location.state?.openSettings) {
      setBottomNav(3);
    }
  }, [location.search, location.state]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      const cachedUser = localStorage.getItem('juicy_cached_user');
      return cachedUser ? JSON.parse(cachedUser) : null;
    } catch (e) {
      return null;
    }
  });
  const [friendRequestsList, setFriendRequestsList] = useState([]);
  const [friends, setFriends] = useState([]);
  const [dbFriends, setDbFriends] = useState(() => {
    try {
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        const cached = localStorage.getItem(`juicy_cached_friends_${storedUserId}`);
        if (cached) return JSON.parse(cached);
      }
    } catch (e) {
      console.warn('Failed to load cached friends:', e);
    }
    return [];
  });
  const [isTyping, setIsTyping] = useState(false);
  const [typingByUser, setTypingByUser] = useState({});
  const botRequestCountRef = useRef(0);
  const setUserTyping = useCallback((chatId, typingState) => {
    if (!chatId) return;
    const key = String(chatId);
    setTypingByUser((prev) => {
      if (Boolean(prev[key]) === Boolean(typingState)) return prev;
      const next = { ...prev };
      if (typingState) {
        next[key] = true;
      } else {
        delete next[key];
      }
      return next;
    });
  }, []);
  const otherTyping = Boolean(selectedUser?._id && typingByUser[String(selectedUser._id)]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [lastSeenTimes, setLastSeenTimes] = useState({});
  const [orderedChatIds, setOrderedChatIds] = useState(() => {
    try {
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        const saved = localStorage.getItem(`juicy_chat_order_${storedUserId}`);
        if (saved) return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load chat order from storage:', e);
    }
    return [];
  });

  const [hiddenChatIds, setHiddenChatIds] = useState(() => {
    try {
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        const saved = localStorage.getItem(`juicy_hidden_chats_${storedUserId}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed.map(String);
        }
      }
    } catch (e) { }
    return [];
  });

  const hideChatIds = useCallback((ids) => {
    if (!Array.isArray(ids) || ids.length === 0) return;
    const toAdd = ids.map(String).filter(Boolean);
    if (toAdd.length === 0) return;
    setHiddenChatIds(prev => {
      const nextSet = new Set((Array.isArray(prev) ? prev : []).map(String));
      toAdd.forEach(id => nextSet.add(id));
      const next = Array.from(nextSet);
      const currentUserId = localStorage.getItem('userId') || (user && user._id);
      if (currentUserId) {
        try {
          localStorage.setItem(`juicy_hidden_chats_${currentUserId}`, JSON.stringify(next));
        } catch (e) { }
      }
      return next;
    });
  }, [user]);

  const unhideChatId = useCallback((chatId) => {
    if (!chatId) return;
    const idStr = String(chatId);
    setHiddenChatIds(prev => {
      if (!Array.isArray(prev) || !prev.includes(idStr)) return prev;
      const next = prev.filter(id => String(id) !== idStr);
      const currentUserId = localStorage.getItem('userId') || (user && user._id);
      if (currentUserId) {
        try {
          localStorage.setItem(`juicy_hidden_chats_${currentUserId}`, JSON.stringify(next));
        } catch (e) { }
      }
      return next;
    });
  }, [user]);

  const moveChatToTop = useCallback((chatId) => {
    if (!chatId) return;
    const idStr = String(chatId);
    unhideChatId(idStr);
    setOrderedChatIds(prev => {
      const filtered = prev.filter(id => String(id) !== idStr);
      const nextOrder = [idStr, ...filtered];
      const currentUserId = localStorage.getItem('userId') || (user && user._id);
      if (currentUserId) {
        try {
          localStorage.setItem(`juicy_chat_order_${currentUserId}`, JSON.stringify(nextOrder));
        } catch (e) { }
      }
      return nextOrder;
    });
  }, [user, unhideChatId]);

  const normalizeBlockedIds = useCallback((list) => {
    if (!Array.isArray(list)) return [];
    return list
      .map(u => (typeof u === 'string' ? u : (u?.userId || u?._id || u?.id || '')))
      .filter(Boolean)
      .map(String);
  }, []);

  const [blockedUsers, setBlockedUsers] = useState(() => {
    try {
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        const cached = localStorage.getItem(`juicy_cached_blocked_${storedUserId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) {
            return parsed
              .map(u => (typeof u === 'string' ? u : (u?.userId || u?._id || u?.id || '')))
              .filter(Boolean)
              .map(String);
          }
        }
      }
    } catch (e) { }
    return [];
  });
  const [blockedBy, setBlockedBy] = useState([]);
  const [deletedUserIds, setDeletedUserIds] = useState([]);
  const verifiedActiveUsersRef = useRef(new Set());
  const checkingUsersRef = useRef(new Set());
  const [unblockConfirmOpen, setUnblockConfirmOpen] = useState(false);
  const [userToUnblock, setUserToUnblock] = useState(null);

  const purgeDeletedUserChat = useCallback((targetId) => {
    if (!targetId) return;
    const idStr = String(targetId);

    setDeletedUserIds(prev => (prev.includes(idStr) ? prev : [...prev, idStr]));
    setDbFriends(prev => {
      if (!Array.isArray(prev)) return prev;
      const next = prev.filter(f => String(f?._id) !== idStr);
      if (next.length === prev.length) return prev;
      const currentUserId = localStorage.getItem('userId') || (user && user._id);
      if (currentUserId) {
        try {
          localStorage.setItem(`juicy_cached_friends_${currentUserId}`, JSON.stringify(next));
        } catch (e) { }
        saveFriendsLocally(currentUserId, next);
      }
      return next;
    });
    setMessages(prev => {
      if (!prev || !Object.prototype.hasOwnProperty.call(prev, idStr)) return prev;
      const updated = { ...prev };
      delete updated[idStr];
      return updated;
    });
    deleteChatMessagesFromStorage([idStr]);
    setUnread(prev => {
      if (!prev || !Object.prototype.hasOwnProperty.call(prev, idStr)) return prev;
      const updated = { ...prev };
      delete updated[idStr];
      return updated;
    });
    setOrderedChatIds(prev => {
      const next = (Array.isArray(prev) ? prev : []).filter(id => String(id) !== idStr);
      if (next.length === (prev || []).length) return prev;
      const currentUserId = localStorage.getItem('userId') || (user && user._id);
      if (currentUserId) {
        try {
          localStorage.setItem(`juicy_chat_order_${currentUserId}`, JSON.stringify(next));
        } catch (e) { }
      }
      return next;
    });
    if (selectedUserRef.current && String(selectedUserRef.current._id) === idStr) {
      setSelectedUser(null);
    }
  }, [user]);

  const fetchBlockedStatus = useCallback(() => {
    const loggedInUserId = localStorage.getItem('userId') || (user && user._id);
    if (!loggedInUserId) return;

    fetch(`${API_BASE_URL}/api/user/${loggedInUserId}/blocked`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBlockedUsers(normalizeBlockedIds(data));
          try {
            localStorage.setItem(`juicy_cached_blocked_${loggedInUserId}`, JSON.stringify(data));
          } catch (e) { }
          saveBlockedUsersLocally(loggedInUserId, data);
        }
      })
      .catch(err => console.error('Error fetching blocked users:', err));

    fetch(`${API_BASE_URL}/api/user/${loggedInUserId}/blocked-by`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setBlockedBy(normalizeBlockedIds(data));
        }
      })
      .catch(err => console.error('Error fetching blocked by:', err));
  }, [user, normalizeBlockedIds]);

  useEffect(() => {
    const loggedInUserId = localStorage.getItem('userId') || (user && user._id);
    if (loggedInUserId) {
      getBlockedUsersLocally(loggedInUserId)
        .then(localBlocked => {
          if (Array.isArray(localBlocked) && localBlocked.length > 0) {
            setBlockedUsers(prev => (prev.length > 0 ? prev : normalizeBlockedIds(localBlocked)));
          }
        })
        .catch(() => { });
    }
    fetchBlockedStatus();
  }, [fetchBlockedStatus, bottomNav, user, normalizeBlockedIds]);

  useEffect(() => {
    const handleBlockedSync = () => fetchBlockedStatus();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        verifiedActiveUsersRef.current.clear();
        fetchBlockedStatus();
      }
    };
    const handleFocus = () => {
      verifiedActiveUsersRef.current.clear();
      fetchBlockedStatus();
    };
    window.addEventListener('juicy_blocked_updated', handleBlockedSync);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('juicy_blocked_updated', handleBlockedSync);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchBlockedStatus]);

  const handleInitiateCall = (targetId, type) => {
    // ⚡ Start pre-warming media immediately on button press (before block checks)
    // This runs async in background — call logic below is unaffected
    if (prewarmCallerMedia) prewarmCallerMedia(type || 'audio');

    if (blockedUsers.includes(targetId)) {
      toast.error("Unblock this contact to make a call");
      return;
    }
    if (blockedBy.includes(targetId)) {
      toast.error("Contact is currently unavailable");
      return;
    }
    initiateCallHandler(targetId, type);
  };

  useEffect(() => {
    if (Array.isArray(dbFriends)) {
      setLastSeenTimes((prev) => {
        const updated = { ...prev };
        let hasChanges = false;
        dbFriends.forEach((friend) => {
          if (friend && friend._id && friend.lastSeen) {
            const fid = friend._id.toString();
            if (updated[fid] !== friend.lastSeen) {
              updated[fid] = friend.lastSeen;
              hasChanges = true;
            }
          }
        });
        return hasChanges ? updated : prev;
      });
    }
  }, [dbFriends]);

  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileDialogUser, setProfileDialogUser] = useState(null);
  const [signOutDialogOpen, setSignOutDialogOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [replyMetadata, setReplyMetadata] = useState(null);
  const [callLogs, setCallLogs] = useState([]);
  const [usersInChat, setUsersInChat] = useState([]);
  const [showCamera, setShowCamera] = useState(false);
  const [captureFacingMode, setCaptureFacingMode] = useState('user'); // 'user' or 'environment' for chat capture camera
  const [capturedImage, setCapturedImage] = useState(null);
  const captureInputRef = useRef(null);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);

  const [playingAudioIdx, setPlayingAudioIdx] = useState(null);
  const videoRef = useRef(null);
  const [cameraStream, setCameraStream] = useState(null); // <-- New state for camera stream
  const [savedImages, setSavedImages] = useState([]); // Add new state for saved images
  const [fullScreenImage, setFullScreenImage] = useState(null); // { src, id, senderKey, ephemeral, roomId }
  // Zoom state for fullscreen image viewer
  const [imgZoom, setImgZoom] = useState(1);
  const [imgPos, setImgPos] = useState({ x: 0, y: 0 });
  const imgDragRef = useRef({ dragging: false, startX: 0, startY: 0, lastX: 0, lastY: 0 });
  const imgPinchRef = useRef({ pinching: false, startDist: 0, startZoom: 1 });
  const imgLastTapRef = useRef(0);
  const imgZoomContainerRef = useRef(null);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [friendSnackbarOpen, setFriendSnackbarOpen] = useState(false);
  const [latestRequest, setLatestRequest] = useState(null);
  const prevFriendReqCountRef = useRef(0);
  const messagesContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const headerRef = useRef(null);
  const inputRef = useRef(null);
  const topBarRef = useRef(null);
  const mainContainerRef = useRef(null);
  const [topBarOffset, setTopBarOffset] = useState(null);
  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, []);
  const longPressTimer = useRef(null);
  const isLongPressActive = useRef(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const fileInputRef = useRef(null);
  const messageInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const attachMenuRef = useRef(null);
  const [isInChat, setIsInChat] = useState(false); // Add this state near other useState declarations
  const [showGestureOverlay, setShowGestureOverlay] = useState(false);
  const [isDrawingGesture, setIsDrawingGesture] = useState(false);
  const [gesturePoints, setGesturePoints] = useState([]);
  const [gestureStatus, setGestureStatus] = useState(null); // { success: boolean, message: string }
  const gestureCanvasRef = useRef(null);
  const [gestureUnlockTarget, setGestureUnlockTarget] = useState(null);
  const [mapKey, setMapKey] = useState(0);
  const [showStickerDialog, setShowStickerDialog] = useState(false);
  const isDraggingRef = useRef(false);
  const [mobileActiveTab, setMobileActiveTab] = React.useState(0);
  const [contactSyncDialogOpen, setContactSyncDialogOpen] = useState(false);
  const [showFinder, setShowFinder] = useState(false);
  const [hasLoadedFriends, setHasLoadedFriends] = useState(() => {
    try {
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        const cached = localStorage.getItem(`juicy_cached_friends_${storedUserId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          return Array.isArray(parsed) && parsed.length > 0;
        }
      }
    } catch (e) { }
    return false;
  });
  const dbFriendsRef = useRef([]);

  // Offline-first: Automatically persist user profile to local cache & SQLite
  useEffect(() => {
    if (user && user._id) {
      try {
        localStorage.setItem('juicy_cached_user', JSON.stringify(user));
      } catch (e) { }
      saveUserProfileLocally(user._id, user);
    }
  }, [user]);

  // Offline-first: Automatically persist friends/chats to local cache & SQLite
  useEffect(() => {
    if (Array.isArray(dbFriends)) {
      const currentUserId = localStorage.getItem('userId');
      if (currentUserId && (dbFriends.length > 0 || hasLoadedFriends)) {
        try {
          localStorage.setItem(`juicy_cached_friends_${currentUserId}`, JSON.stringify(dbFriends));
        } catch (e) { }
        saveFriendsLocally(currentUserId, dbFriends);
      }
    }
  }, [dbFriends, hasLoadedFriends]);

  useMessageHistory({
    user,
    setUser,
    dbFriends,
    setDbFriends,
    messages,
    setMessages,
    messagesRef,
    selectedUser
  });
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedShareFriends, setSelectedShareFriends] = useState([]);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [isChristmasTheme, setIsChristmasTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        const xmasId = (parsed.id || '').toLowerCase();
        return xmasId.includes('christmas') || xmasId.includes('xmas');
      }
    } catch (e) { }
    return false;
  });
  const [isNewYearTheme, setIsNewYearTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        return isNewYearThemeId(parsed?.id);
      }
    } catch (e) { }
    return false;
  });
  const [docDialogOpen, setDocDialogOpen] = useState(false);
  const [docDialogFile, setDocDialogFile] = useState(null); // { name: '', data: '' }
  const [showReaderSelection, setShowReaderSelection] = useState(false);
  const [selectedReader, setSelectedReader] = useState('browser'); // 'drive', 'office', 'browser', 'download'
  const [openingSimulated, setOpeningSimulated] = useState(false);
  const [simulatedAppName, setSimulatedAppName] = useState('');
  const typingTimeoutRef = useRef(null);

  const notifBannerTimerRef = useRef(null);
  const [showNotifBanner, setShowNotifBanner] = useState(false);
  const [notifBannerData, setNotifBannerData] = useState(null);

  // --- DOCUMENT PREVIEW STATE ---
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewType, setPreviewType] = useState('other'); // 'pdf' | 'image' | 'text' | 'other'
  const [previewTheme, setPreviewTheme] = useState('drive'); // 'drive' | 'office'
  const [previewName, setPreviewName] = useState('');
  const [previewTextContent, setPreviewTextContent] = useState('');
  const [previewZoom, setPreviewZoom] = useState(100);
  const [gameSelectorOpen, setGameSelectorOpen] = useState(false);

  // ── In-Chat Game Assistive Ball (draggable, defaultly positioned on top of Voice icon) ──
  const {
    gameBallPos,
    setGameBallPos,
    gameBallDragRef,
    gameBallMoved,
    onGameBallPointerDown,
    onGameBallPointerMove,
    onGameBallPointerUp,
    onGameBallPointerCancel
  } = useGameBall({
    selectedUser,
    setGameSelectorOpen
  });

  // ── Jerry Bot In-Chat Assist ─────────────────────────────────────────────
  const [showJerryBubble, setShowJerryBubble] = useState(false);    // floating bubble near input
  const [showJerryPanel, setShowJerryPanel] = useState(false);       // suggestion list panel
  const [jerrySuggestions, setJerrySuggestions] = useState([]);      // AI-generated reply options
  const [jerryLoading, setJerryLoading] = useState(false);           // loading state
  const jerryPanelRef = useRef(null);
  const [activeGameData, setActiveGameData] = useState(null);
  const activeGameDataRef = useRef(null);
  useEffect(() => {
    activeGameDataRef.current = activeGameData;
  }, [activeGameData]);
  const [gameArenaOpen, setGameArenaOpen] = useState(false);
  const [showUserGuide, setShowUserGuide] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);

  // Initialize push notification hook (Android/iOS only)
  usePushNotifications(user, setUnread, videoCallRef, navigate);

  const { fetchJerrySuggestions } = useJerryAssist({
    showJerryBubble,
    setShowJerryBubble,
    showJerryPanel,
    setShowJerryPanel,
    jerrySuggestions,
    setJerrySuggestions,
    jerryLoading,
    setJerryLoading,
    jerryPanelRef,
    showEmojiPicker,
    setShowEmojiPicker,
    emojiPickerRef,
    showAttachMenu,
    setShowAttachMenu,
    attachMenuRef,
    messageInputRef
  });


  // Revoke Blob URLs on change or unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(previewUrl);
        } catch (e) {
          console.warn('Failed to revoke object URL:', e);
        }
      }
    };
  }, [previewUrl]);

  // --- WHATSAPP DOCUMENT DOWNLOAD STATE ---
  const {
    downloadingDocs,
    setDownloadingDocs,
    downloadIntervalsRef,
    requestStoragePermission,
    performOpen,
    handleOpenWithApp,
    handleStartDownload,
    handleCancelDownload
  } = useDocumentActions({
    docDialogFile,
    setPreviewTextContent,
    setPreviewUrl,
    setPreviewType,
    setPreviewName,
    setPreviewTheme,
    setPreviewZoom,
    setPreviewDialogOpen,
    setSimulatedAppName,
    setOpeningSimulated,
    setDocDialogOpen,
    setShowReaderSelection
  });

  // States and Handlers for Chat Message Options Menu (Reply, Edit, Delete)
  const [messageMenuAnchor, setMessageMenuAnchor] = useState(null);
  const [selectedMenuMessage, setSelectedMenuMessage] = useState(null);
  const [forwardMessage, setForwardMessage] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editText, setEditText] = useState('');
  const [editingMessage, setEditingMessage] = useState(null);
  const [quickProfileUser, setQuickProfileUser] = useState(null);
  const [quickProfileToggleAbout, setQuickProfileToggleAbout] = useState(false);
  const [quickProfileLoadingAbout, setQuickProfileLoadingAbout] = useState(false);
  const quickProfileUserId = quickProfileUser?._id;

  // Auto-fetch profile info (specifically 'about') when quickProfileUser is opened
  useEffect(() => {
    if (!quickProfileUser || !quickProfileUser._id) {
      setQuickProfileToggleAbout(false);
      return;
    }

    if (quickProfileUser.isBot || quickProfileUser._id === 'lovebot') {
      if (!quickProfileUser.about) {
        setQuickProfileUser(prev => (prev ? { ...prev, about: 'Your friendly AI companion & love assistant ✨' } : prev));
      }
      return;
    }

    let isSubscribed = true;
    setQuickProfileLoadingAbout(true);
    fetch(`${API_BASE_URL}/api/user/${quickProfileUser._id}`)
      .then(res => {
        if (res.status === 404) {
          if (isSubscribed) {
            setQuickProfileUser(null);
            purgeDeletedUserChat(quickProfileUser._id);
          }
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then(data => {
        if (isSubscribed && data && data._id) {
          setQuickProfileUser(prev => {
            if (!prev || String(prev._id) !== String(data._id)) return prev;
            return {
              ...prev,
              ...data,
              about: data.about !== undefined ? data.about : (prev.about || ''),
              profilePic: data.profileImage || prev.profilePic || prev.image || ''
            };
          });

          // Also keep dbFriends updated so about is cached
          setDbFriends(prevFriends => {
            if (!Array.isArray(prevFriends)) return prevFriends;
            return prevFriends.map(f => {
              if (f && String(f._id) === String(data._id)) {
                return {
                  ...f,
                  about: data.about !== undefined ? data.about : f.about,
                  profilePic: data.profileImage || f.profilePic
                };
              }
              return f;
            });
          });
        }
      })
      .catch(err => console.warn('Fetch user profile error:', err))
      .finally(() => {
        if (isSubscribed) setQuickProfileLoadingAbout(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [quickProfileUserId]);

  const {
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
    handleDeleteForEveryone
  } = useMessageActions({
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
    editText
  });

  // font size in pixels
  const [backgroundPattern, setBackgroundPattern] = useState({
    id: 'none',
    pattern: 'none',
    size: '20px 20px',
    opacity: 0.05
  });

  // Ref for the new StickerDialog component
  const stickerRef = useRef(null);

  const scrollToMessage = (targetMsgId, originalContent, timestamp) => {
    let targetElement = null;

    if (targetMsgId) {
      targetElement = document.getElementById(`msg-${targetMsgId}`);
    }

    // If not found by ID, search by scanning data attributes in the DOM
    if (!targetElement && originalContent) {
      const msgElements = document.querySelectorAll('[data-msg-text]');
      for (const el of msgElements) {
        const contentText = el.getAttribute('data-msg-text');
        if (contentText === originalContent) {
          targetElement = el;
          break;
        }
      }
    }

    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Flash animation
      targetElement.classList.remove('reply-highlight-flash');
      void targetElement.offsetWidth; // force reflow
      targetElement.classList.add('reply-highlight-flash');

      setTimeout(() => {
        if (targetElement) {
          targetElement.classList.remove('reply-highlight-flash');
        }
      }, 1500);
    } else {
      toast.error('Original message not found');
    }
  };



  // --- DOODLE / DRAWING TOOL: add these near other state/ref declarations ---
  const [doodleMode, setDoodleMode] = useState(false);

  // Filter effects


  // show snackbar when a new friend request arrives
  useEffect(() => {
    const prev = prevFriendReqCountRef.current || 0;
    const curr = (friendRequestsList && friendRequestsList.length) || 0;
    if (curr > prev) {
      const newest = friendRequestsList[friendRequestsList.length - 1];
      setLatestRequest(newest);
      setFriendSnackbarOpen(true);
    }
    prevFriendReqCountRef.current = curr;
  }, [friendRequestsList]);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      // ✅ Instant tutorial check — no network wait
      const userGuideKey = `juicy_has_seen_user_guide_${userId}`;
      const hasSeenGuide = localStorage.getItem(userGuideKey) || localStorage.getItem(USER_GUIDE_STORAGE_KEY);
      if (!hasSeenGuide) {
        setShowUserGuide(true);
      }

      fetch(`${API_BASE_URL}/api/user/${userId}`)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (data && data._id) {
            setUser(data);
            if (data.gestures) {
              localStorage.setItem('juicy_contact_gestures', JSON.stringify(data.gestures));
              saveContactGesturesLocally(data._id, data.gestures, 'synced');
            }
            // Show user guide only once for new users (handled instantly at mount above)

            // 🔑 Persist session to native SharedPreferences for background FCM token refresh
            if (typeof window !== 'undefined' && window.Capacitor) {
              const { AudioRoute } = window.Capacitor.Plugins || {};
              if (AudioRoute && typeof AudioRoute.saveSession === 'function') {
                const authToken = localStorage.getItem('token') || '';
                AudioRoute.saveSession({
                  userId: data._id,
                  token: authToken,
                  username: data.username || '',
                  profileImage: data.profilePic || data.profileImage || '',
                  backendUrl: API_BASE_URL
                }).then(() => {
                  console.log('✅ Native session synced to SharedPreferences from ChatPage');
                }).catch(err => console.warn('Failed to sync session from ChatPage:', err));
              }
            }

            // 🚀 Instant Initialization: Ask for permissions and sync contacts
            if (typeof window !== 'undefined' && window.Capacitor) {
              const checkInstantSetup = async () => {
                try {
                  // 1. Ensure Push Notifications are initialized (asks for permission)
                  // We import this dynamically or rely on the hook already being called.
                  // The hook usePushNotifications is already called at the top level.
                  // We just need to trigger the contact sync dialog.

                  // 2. Prompt for Contact Sync if never done before for this user
                  const syncKey = `juicy_initial_sync_done_${data._id}`;
                  if (!localStorage.getItem(syncKey)) {
                    setContactSyncDialogOpen(true);
                    localStorage.setItem(syncKey, 'true');
                  }
                } catch (e) {
                  console.error('Error during instant initialization:', e);
                }
              };
              checkInstantSetup();
            }
          } else {
            console.warn('Invalid user data fetched:', data);
          }
        })
        .catch(err => console.warn('Failed to fetch user:', err));
    }
  }, []);

  const handleFriendsSynced = useCallback((removedIds) => {
    if (!Array.isArray(removedIds) || removedIds.length === 0) return;
    removedIds.forEach(id => {
      verifiedActiveUsersRef.current.delete(String(id));
    });
  }, []);

  const {
    handleDeleteChats,
    handleSelectFromContacts,
    handleSelectAllFromContacts,
    pendingIncomingRequests,
    handleAcceptFriend
  } = useFriendsSync({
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
    onFriendsSynced: handleFriendsSynced
  });

  // Keep messagesRef always in sync with the latest messages state
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);


  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (notifBannerTimerRef.current) {
        clearTimeout(notifBannerTimerRef.current);
      }
    };
  }, []);



  const showChatList = isMobile ? !selectedUser : true;
  const showChatPane = isMobile ? !!selectedUser : true;

  const allChatMembers = Array.isArray(dbFriends) ? dbFriends.map(f => ({
    name: f.username,
    image: f.profilePic || '',
    online: onlineUserIds.includes(f._id.toString()),
    _id: f._id,
    username: f.username,
    profilePic: f.profilePic
  })) : [];
  // filteredMembers is declared below, after sortedMembers (which merges dbFriends + unknown senders)


  const getProfileSrc = (u) => {
    if (!u) return '';
    return getProfileImageSrc(u.profileImage || u.profilePic || u.image) || '';
  };

  // Helper function to check if a user is online
  const isUserOnline = (userId) => {
    return onlineUserIds.includes(userId) || onlineUserIds.includes(userId.toString());
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };



  const handleSendBotMessage = async (customText = null) => {
    const rawContent = (typeof customText === 'string') ? customText : message;
    const textToSend = rawContent.trim();
    if (!textToSend) return;
    moveChatToTop('lovebot');
    setMessage('');
    setShowJerryBubble(false);
    setShowJerryPanel(false);

    const userMsgId = generateUniqueId();
    const botMsgId = generateUniqueId();

    const userMsg = {
      id: userMsgId,
      localId: userMsgId,
      sender: 'You',
      senderId: user._id,
      receiverId: 'lovebot',
      text: textToSend,
      timestamp: formatTime(new Date()),
      date: formatDate(new Date()),
      createdAt: new Date().toISOString(),
      read: true
    };

    setMessages(prev => {
      const updated = { ...prev };
      if (!updated['lovebot']) updated['lovebot'] = [];
      updated['lovebot'].push(userMsg);
      saveMessagesToStorage(updated);
      return updated;
    });

    // Refocus text input field to keep the keyboard open
    if (messageInputRef.current) {
      setTimeout(() => {
        messageInputRef.current.focus();
      }, 50);
    }

    setTimeout(() => {
      if (selectedUserRef.current?._id === 'lovebot' && messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 50);

    botRequestCountRef.current += 1;
    const currentBotRequest = botRequestCountRef.current;
    setUserTyping('lovebot', true);

    try {
      const currentHistory = messages['lovebot'] || [];
      const botResponseText = await getLoveBotResponse(textToSend, currentHistory);

      const botMsg = {
        id: botMsgId,
        localId: botMsgId,
        sender: 'jerry Bot',
        senderId: 'lovebot',
        receiverId: user._id,
        text: botResponseText || "⚠️ I couldn't generate a reply right now. Please try again.",
        timestamp: formatTime(new Date()),
        date: formatDate(new Date()),
        createdAt: new Date().toISOString(),
        read: true
      };

      setMessages(prev => {
        const updated = { ...prev };
        if (!updated['lovebot']) updated['lovebot'] = [];
        updated['lovebot'].push(botMsg);
        saveMessagesToStorage(updated);
        return updated;
      });

      setTimeout(() => {
        if (selectedUserRef.current?._id === 'lovebot' && messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }, 50);
    } catch (err) {
      console.error('Error fetching bot response:', err);
    } finally {
      if (botRequestCountRef.current === currentBotRequest) {
        setUserTyping('lovebot', false);
      }
    }
  };

  const handleSendMessage = (customText = null) => {
    const rawContent = (typeof customText === 'string') ? customText : message;
    if (!rawContent || !rawContent.trim() || !selectedUser || !user || !user._id) return;

    if (selectedUser.isBot) {
      handleSendBotMessage(customText);
      return;
    }

    if (!socket) return;

    moveChatToTop(selectedUser._id);

    // Build text payload. If replying to a mood, embed a small JSON marker at the start of the text.
    let textToSend = rawContent.trim();

    if (domainPattern.test(textToSend) || platformPattern.test(textToSend)) {
      textToSend = "Social media links are restricted";
    }
    if (replyMetadata) {
      try {
        const markerJson = JSON.stringify({
          type: replyMetadata.type || 'mood_reply',
          originalContent: String(replyMetadata.originalContent || ''),
          originalType: replyMetadata.originalType || 'text',
          moodId: replyMetadata.moodId || null,
          timestamp: replyMetadata.timestamp || null
        });
        textToSend = `${REPLY_MARKER_START}${markerJson}${REPLY_MARKER_END}${textToSend}`;
      } catch (e) {
        // fallback: don't block sending if JSON fails
        console.warn('Failed to serialize reply metadata', e);
      }
    }

    // Detect YouTube link and prepare a lightweight preview object (similar to WhatsApp preview)
    const extractYouTubeId = (url) => {
      if (!url) return null;
      // common YouTube URL formats
      const re = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
      const m = url.match(re);
      return m ? m[1] : null;
    };

    const youTubeId = extractYouTubeId(textToSend);

    const msgId = generateUniqueId();
    const newMessage = {
      id: msgId,
      text: textToSend,
      senderId: user._id,
      senderUsername: user.username,
      receiverId: selectedUser._id,
      receiverUsername: selectedUser.username,
      roomId: [user._id, selectedUser._id].sort().join('-'),
      timestamp: new Date().toISOString()
      // NOTE: we intentionally embed reply metadata into text so server forwards it reliably
    };

    // If it's a YouTube link, attach a small `youtube` preview object but keep `text` unchanged.
    if (youTubeId) {
      try {
        newMessage.youtube = {
          videoId: youTubeId,
          url: textToSend,
          thumbnail: `https://i.ytimg.com/vi/${youTubeId}/hqdefault.jpg`,
          embedUrl: `https://www.youtube.com/embed/${youTubeId}`
        };
        newMessage.type = 'youtube';
      } catch (e) {
        console.warn('Failed to attach YouTube preview', e);
      }
    }

    // Emit message to server
    socket.emit('send_message', newMessage);

    // Add to local messages for sender's view (store parsed replyTo separately for UI)
    setMessages(prev => {
      const updated = { ...prev };
      if (!updated[selectedUser._id]) updated[selectedUser._id] = [];

      // Extract and clean the reply markers from text
      const { replyObj: localReplyTo, cleanText: displayText } = extractAndCleanReplyMarkers(textToSend);

      const localEntry = {
        id: msgId,
        localId: msgId,
        sender: 'You',
        senderId: user._id,
        receiverId: selectedUser._id,
        text: displayText,
        replyTo: localReplyTo,
        timestamp: formatTime(new Date()),
        date: formatDate(new Date()),
        createdAt: new Date().toISOString(),
        read: false,
        readAt: null
      };

      // If we created a YouTube preview, copy that into the local entry so UI can render it immediately
      if (newMessage.youtube) {
        localEntry.youtube = { ...newMessage.youtube };
        localEntry.type = 'youtube';
      }

      updated[selectedUser._id].push(localEntry);
      return updated;
    });

    // Clear message + reply metadata after sending
    setMessage('');
    setReplyMetadata(null);
    setShowJerryBubble(false);
    setShowJerryPanel(false);

    // Refocus text input field to keep the keyboard open
    if (messageInputRef.current) {
      setTimeout(() => {
        messageInputRef.current.focus();
      }, 50);
    }

    // Scroll to bottom after sending
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }

    // Trigger Pop Animation on send if wish keywords detected
    const wishType = detectWishType(rawContent);
    if (wishType) {
      playedWishesRef.current.add(msgId);
      setTimeout(() => triggerPopAnimation(wishType), 100);
    }

    // Trigger Heart Animation on send if love/like keywords detected
    if (detectHeartKeyword(rawContent)) {
      playedWishesRef.current.add(msgId);
      setTimeout(() => triggerHeartAnimation(msgId), 100);
    }
  };

  const {
    sendGameMoveMessage,
    extractP1Score,
    extractP2Score,
    handleCloseGameArena,
    handleGameMove,
    handleAcceptGame,
    handleSelectGame
  } = useGameManager({
    socket,
    user,
    selectedUser,
    activeGameData,
    activeGameDataRef,
    setActiveGameData,
    setGameArenaOpen,
    setGameSelectorOpen,
    setMessages,
    moveChatToTop,
    messagesContainerRef
  });

  const handleMicClick = () => {
    setIsRecording(true);
  };


  const handleTyping = (e) => {
    const val = e.target.value;
    setMessage(val);

    if (!socket || !selectedUser || selectedUser.isBot || !user) return;

    const roomId = [user._id, selectedUser._id].sort().join('-');

    if (val && !isTyping) {
      socket.emit('typing', {
        roomId,
        senderId: user._id
      });
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (val) {
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', {
          roomId,
          senderId: user._id
        });
        setIsTyping(false);
      }, 2000);
    } else if (isTyping) {
      socket.emit('stop_typing', {
        roomId,
        senderId: user._id
      });
      setIsTyping(false);
    }
  };

  // ...existing code...
  const handleReceiveMessage = useReceiveMessage({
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
  });

  // Save messages to localStorage whenever they change
  useEffect(() => {
    saveMessagesToStorage(messages);
  }, [messages]);
  // ...existing code...



  useSocketListeners({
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
  });

  // ── Instantly reflect sent friend requests in bell badge + UserProfile tab ──
  useEffect(() => {
    const handleSentRequest = (e) => {
      const req = e.detail;
      if (!req) return;
      const currentUserId = user?._id ? String(user._id) : localStorage.getItem('userId');
      // Only add to list if the request is directed to the current user (self-test scenario)
      // or if receiverId matches. For real use, this shows the outgoing request preview.
      if (req.receiverId && currentUserId && String(req.receiverId) === currentUserId) {
        setFriendRequestsList(prev => {
          const reqSenderId = String(req.senderId || req._id);
          const exists = (prev || []).some(r => String(r.senderId || r._id) === reqSenderId);
          if (exists) return prev;
          return [req, ...(prev || [])];
        });
      }
    };
    window.addEventListener('juicy_friend_request_sent', handleSentRequest);
    return () => window.removeEventListener('juicy_friend_request_sent', handleSentRequest);
  }, [user]);



  // Auto-scroll to bottom of message list when chat opens or new message is added
  const prevMessagesLengthRef = useRef(0);

  // Scroll to bottom when entering a chat (instant, like WhatsApp)
  useEffect(() => {
    if (!selectedUser) {
      prevMessagesLengthRef.current = 0;
      return;
    }
    prevMessagesLengthRef.current = 0; // reset so new-message effect triggers on open
    const t = setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'instant', block: 'end' });
      } else if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 80);
    return () => clearTimeout(t);
  }, [selectedUser]);

  // Scroll to bottom when a new message arrives (smooth)
  useEffect(() => {
    if (!selectedUser) return;
    const currentMessages = messages[selectedUser._id] || [];
    const currentLength = currentMessages.length;
    if (currentLength > prevMessagesLengthRef.current) {
      prevMessagesLengthRef.current = currentLength;
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
      } else if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    } else {
      prevMessagesLengthRef.current = currentLength;
    }
  }, [selectedUser, messages]);

  const {
    markedReadRef,
    markVisibleMessagesRead
  } = useReadReceipts({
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
  });

  useEffect(() => {
    if (user && user._id) {
      console.log('Logged-in user ID:', user._id);
    }
  }, [user]);


  // Monitor network status and handle reconnection
  useEffect(() => {
    if (!socket) return;

    console.log('🌐 Network Status Changed:', {
      isOnline,
      networkType,
      isConnecting,
      socketConnected: socket?.connected
    });

    if (isOnline && isConnecting && socket && !socket.connected) {
      console.log('🔌 Network restored! Attempting to reconnect socket...');
      socket.connect();
    }

    if (!isOnline && socket && socket.connected) {
      console.log('📡 Network lost - waiting for reconnection...');
    }
  }, [isOnline, isConnecting, socket]);

  // Update mood countdown every minute
  /* useEffect(() => {
    if (!viewingMood) return;
    const timer = setInterval(() => {
      setViewingMood(prev => ({ ...prev })); // trigger re-render to update countdown
    }, 60000); // update every 60 seconds
    return () => clearInterval(timer);
  }, [viewingMood]); */

  // Build the known-friend IDs set for quick lookup
  const friendIdSet = new Set(Array.isArray(dbFriends) ? dbFriends.map(f => String(f._id)) : []);

  // Derive lockedSet of gesture-locked contact IDs
  const savedGesturesStr = localStorage.getItem('juicy_contact_gestures');
  let gestureLockedUserIds = [];
  if (savedGesturesStr) {
    try {
      gestureLockedUserIds = Object.keys(JSON.parse(savedGesturesStr));
    } catch (e) {
      console.error('Failed to parse gestures:', e);
    }
  }
  const lockedSet = new Set(gestureLockedUserIds);

  const blockedSet = React.useMemo(() => {
    return new Set(normalizeBlockedIds(blockedUsers));
  }, [blockedUsers, normalizeBlockedIds]);

  const deletedSet = React.useMemo(() => {
    return new Set((deletedUserIds || []).map(String));
  }, [deletedUserIds]);

  const hiddenChatSet = React.useMemo(() => {
    return new Set((hiddenChatIds || []).map(String));
  }, [hiddenChatIds]);

  // Derive 'ghost' entries for any incoming conversation from an unknown sender
  // (i.e. messages[senderId] exists but senderId is not in dbFriends)
  // This lets User2 see and open chats from User1 even if User2 hasn't added User1.
  const unknownSenderEntries = Object.keys(messages)
    .filter(otherId => otherId !== 'lovebot' && !friendIdSet.has(otherId) && !blockedSet.has(otherId) && !deletedSet.has(otherId) && !hiddenChatSet.has(otherId))
    .filter(otherId => {
      const conv = messages[otherId] || [];
      // Only show if there is at least one message received FROM that sender
      return conv.some(m => m.senderId && String(m.senderId) !== String(user?._id));
    })
    .map(otherId => {
      const conv = messages[otherId] || [];
      // Use sender info from the most recent message they sent
      const incoming = conv.filter(m => m.senderId && String(m.senderId) !== String(user?._id));
      const latest = incoming[incoming.length - 1] || conv[conv.length - 1] || {};
      return {
        _id: otherId,
        username: latest.sender || latest.senderUsername || 'Unknown',
        profilePic: latest.profilePic || '',
        online: onlineUserIds.includes(otherId),
        _isUnknownSender: true // flag for display differentiation if needed
      };
    });

  // Verify unknownSenderEntries exist in backend so deleted user accounts don't reappear as ghost entries
  useEffect(() => {
    const candidateIds = unknownSenderEntries
      .map(u => String(u._id))
      .filter(id =>
        id &&
        id !== 'lovebot' &&
        /^[0-9a-fA-F]{24}$/.test(id) &&
        !blockedSet.has(id) &&
        !deletedSet.has(id) &&
        !verifiedActiveUsersRef.current.has(id) &&
        !checkingUsersRef.current.has(id)
      );

    if (candidateIds.length === 0) return;

    let cancelled = false;
    candidateIds.forEach(targetId => {
      checkingUsersRef.current.add(targetId);
      fetch(`${API_BASE_URL}/api/user/${targetId}`)
        .then(async res => {
          if (cancelled) return;
          if (res.status === 404) {
            purgeDeletedUserChat(targetId);
          } else if (res.ok) {
            try {
              const data = await res.json();
              if (!data || data.deleted || data.isDeleted) {
                purgeDeletedUserChat(targetId);
              } else {
                verifiedActiveUsersRef.current.add(targetId);
              }
            } catch (e) {
              verifiedActiveUsersRef.current.add(targetId);
            }
          }
        })
        .catch(() => {
          // Offline / network error — do not treat as deleted
        })
        .finally(() => {
          checkingUsersRef.current.delete(targetId);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [unknownSenderEntries, blockedSet, deletedSet, purgeDeletedUserChat]);

  // Sync dbFriends and unknownSenderEntries into orderedChatIds without altering existing relative order
  useEffect(() => {
    if (!Array.isArray(dbFriends) && unknownSenderEntries.length === 0) return;

    setOrderedChatIds(prev => {
      const currentSet = new Set(prev.map(id => String(id)));
      const newIds = [];

      if (Array.isArray(dbFriends)) {
        dbFriends.forEach(f => {
          if (f && f._id) {
            const idStr = String(f._id);
            if (!currentSet.has(idStr) && !deletedSet.has(idStr) && !hiddenChatSet.has(idStr)) {
              currentSet.add(idStr);
              newIds.push(idStr);
            }
          }
        });
      }

      unknownSenderEntries.forEach(u => {
        if (u && u._id) {
          const idStr = String(u._id);
          if (!currentSet.has(idStr) && !deletedSet.has(idStr) && !hiddenChatSet.has(idStr)) {
            currentSet.add(idStr);
            newIds.push(idStr);
          }
        }
      });

      if (newIds.length === 0) return prev;
      const next = [...prev, ...newIds];
      const currentUserId = localStorage.getItem('userId') || (user && user._id);
      if (currentUserId) {
        try {
          localStorage.setItem(`juicy_chat_order_${currentUserId}`, JSON.stringify(next));
        } catch (e) { }
      }
      return next;
    });
  }, [dbFriends, unknownSenderEntries, user, deletedSet, hiddenChatSet]);

  // Stable WhatsApp-style chat list: derived strictly from orderedChatIds
  const sortedMembers = React.useMemo(() => {
    const membersMap = new Map();

    if (Array.isArray(dbFriends)) {
      dbFriends.forEach(f => {
        if (f && f._id) {
          const idStr = String(f._id);
          if (blockedSet.has(idStr) || deletedSet.has(idStr) || hiddenChatSet.has(idStr) || f.isDeleted || f.deleted) return;
          const resolvedPic = getProfileImageSrc(f.profilePic || f.image || f.profileImage) || undefined;
          membersMap.set(idStr, {
            ...f,
            profilePic: resolvedPic,
            online: onlineUserIds.includes(idStr)
          });
        }
      });
    }

    unknownSenderEntries.forEach(u => {
      if (u && u._id) {
        const idStr = String(u._id);
        if (blockedSet.has(idStr) || deletedSet.has(idStr) || hiddenChatSet.has(idStr)) return;
        if (!membersMap.has(idStr)) {
          const resolvedPic = getProfileImageSrc(u.profilePic || u.image || u.profileImage) || undefined;
          membersMap.set(idStr, {
            ...u,
            profilePic: resolvedPic,
            online: onlineUserIds.includes(idStr)
          });
        }
      }
    });

    const result = [];
    const addedSet = new Set();

    // 1. Add members following the exact sequence in orderedChatIds
    orderedChatIds.forEach(id => {
      const idStr = String(id);
      if (membersMap.has(idStr) && !lockedSet.has(idStr) && !blockedSet.has(idStr) && !deletedSet.has(idStr) && !hiddenChatSet.has(idStr) && !addedSet.has(idStr)) {
        result.push(membersMap.get(idStr));
        addedSet.add(idStr);
      }
    });

    // 2. Fallback: append any remaining members in membersMap not yet in orderedChatIds
    membersMap.forEach((member, idStr) => {
      if (!lockedSet.has(idStr) && !blockedSet.has(idStr) && !deletedSet.has(idStr) && !hiddenChatSet.has(idStr) && !addedSet.has(idStr)) {
        result.push(member);
        addedSet.add(idStr);
      }
    });

    return result;
  }, [orderedChatIds, dbFriends, unknownSenderEntries, onlineUserIds, lockedSet, blockedSet, deletedSet, hiddenChatSet]);

  // filteredMembers: derived from sortedMembers so search also finds unknown senders
  const filteredMembers = React.useMemo(() => {
    const term = searchTerm.toLowerCase();
    return sortedMembers.filter((member) => {
      const name = member.username || member.name || '';
      return typeof name === 'string' && name.toLowerCase().includes(term);
    });
  }, [sortedMembers, searchTerm]);

  // Initialize video call hook (moved below `iceServers` declaration)

  // Initialize call management hook and handlers
  const {
    videoCall,
    initiateCallHandler,
    handleCallEnd,
    answerCallHandler,
    prewarmCallerMedia
  } = useInitializeCalls(socket, user, selectedUser, dbFriends, setCallLogs);

  useEffect(() => {
    videoCallRef.current = videoCall;
  }, [videoCall]);

  const {
    showCallScreen,
    setShowCallScreen,
    isPipMode,
    setIsPipMode,
    showCallScreenRef
  } = useCallEffects({
    videoCall,
    videoCallRef,
    answerCallHandler,
    dbFriends,
    hasLoadedFriends,
    openChatNormally: (...args) => openChatNormally(...args)
  });




  // Note: handlePlayAudio and handlePauseAudio have been moved to VoiceMessagePlayer inside VoiceMessage.js

  const handleSaveImage = (imageUrl) => {
    setSavedImages(prev => [...prev, imageUrl]);
    // Prevent auto-deletion for saved images
    setMessages(prev => {
      const updated = { ...prev };
      if (updated[selectedUser._id]) {
        updated[selectedUser._id] = updated[selectedUser._id].map(msg => {
          if (msg.image === imageUrl) {
            return { ...msg, ephemeral: false };
          }
          return msg;
        });
      }
      return updated;
    });
  };

  const handleDeleteImage = (msgId, userId) => {
    if (!msgId || !userId) return;

    setMessages(prev => {
      const updated = { ...prev };
      if (updated[userId]) updated[userId] = updated[userId].filter(msg => msg.id !== msgId);
      return updated;
    });

    // Also remove from saved images if it was saved
    if (selectedUser && selectedUser._id === userId) {
      const message = messages[userId]?.find(msg => msg.id === msgId);
      if (message?.image) {
        setSavedImages(prev => prev.filter(img => img !== message.image));
      }
    }
  };

  const handleImageClick = (imageUrl) => {
    setFullScreenImage(imageUrl);
  };

  // view-once handler
  const handleViewImage = (msg) => {
    if (!msg || !msg.image) return;

    setFullScreenImage({
      src: msg.image,
      id: msg.id,
      isDoodle: msg.type === 'doodle',
      roomId: [user._id, selectedUser._id].sort().join('-')
    });
  };

  const handleCloseFullScreen = () => {
    setFullScreenImage(null);
    setImgZoom(1);
    setImgPos({ x: 0, y: 0 });
  }

  // Attach non-passive wheel listener for zoom (fixes passive event listener error)
  useEffect(() => {
    const el = imgZoomContainerRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      e.preventDefault();
      setImgZoom(prev => {
        const next = prev + (e.deltaY < 0 ? 0.2 : -0.2);
        const clamped = Math.min(Math.max(next, 1), 5);
        if (clamped === 1) setImgPos({ x: 0, y: 0 });
        return clamped;
      });
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  });

  const compressImage = (dataUrl, quality = 0.7) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d').drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    });
  };

  // Image sending (file or dataURL)
  const handleSendImage = (fileOrDataUrl, overrideUser = null) => {
    const targetUser = overrideUser || selectedUser;
    if (!targetUser || !socket || !user) return;
    moveChatToTop(targetUser._id);
    const sendDataUrl = (dataUrl) => {
      const msgId = generateUniqueNumericId();
      const newMessage = {
        id: msgId,
        senderId: user._id,
        senderUsername: user.username,
        receiverId: targetUser._id,
        receiverUsername: targetUser.username,
        roomId: [user._id, targetUser._id].sort().join('-'),
        image: dataUrl,
        timestamp: Date.now()
      };
      socket.emit('send_message', newMessage);

      setMessages(prev => {
        const updated = { ...prev };
        if (!updated[targetUser._id]) updated[targetUser._id] = [];
        // append to end
        updated[targetUser._id].push({
          id: msgId,
          localId: msgId,
          sender: 'You',
          senderId: user._id,
          receiverId: targetUser._id,
          image: dataUrl,
          timestamp: formatTime(new Date()),
          date: formatDate(new Date()),
          createdAt: new Date().toISOString()
        });
        return updated;
      });
    };

    if (typeof fileOrDataUrl === 'string') {
      sendDataUrl(fileOrDataUrl);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => sendDataUrl(reader.result);
    reader.readAsDataURL(fileOrDataUrl);
  };

  const {
    handleCaptureClick,
    handleSwitchCaptureCamera,
    handleCapture,
    handleCloseCamera,
    handleFileSelected,
    handleSendCaptured,
    handleCancelCaptured,
    handleRetake
  } = useCameraCapture({
    captureFacingMode,
    setCaptureFacingMode,
    cameraStream,
    setCameraStream,
    setShowCamera,
    setCapturedImage,
    setImagePreviewOpen,
    videoRef,
    captureInputRef,
    capturedImage,
    selectedUser,
    handleSendImage,
    setSelectedShareFriends,
    setShareDialogOpen
  });

  const handleForwardToFriend = (msgToForward, targetUser) => {
    if (!msgToForward || !targetUser || !socket || !user) return;
    const targetUserId = String(targetUser._id);
    moveChatToTop(targetUserId);

    let cleanText = msgToForward.text || '';
    if (cleanText) {
      const { cleanText: cleaned } = extractAndCleanReplyMarkers(cleanText);
      cleanText = cleaned;
    }

    const msgId = generateUniqueId();
    const newMessage = {
      id: msgId,
      senderId: user._id,
      senderUsername: user.username,
      receiverId: targetUser._id,
      receiverUsername: targetUser.username,
      roomId: [user._id, targetUser._id].sort().join('-'),
      timestamp: new Date().toISOString()
    };

    if (cleanText) newMessage.text = cleanText;
    if (msgToForward.image) newMessage.image = msgToForward.image;
    if (msgToForward.audio) newMessage.audio = msgToForward.audio;
    if (msgToForward.document) newMessage.document = msgToForward.document;
    if (msgToForward.documentData) newMessage.documentData = msgToForward.documentData;
    if (msgToForward.contact) newMessage.contact = msgToForward.contact;
    if (msgToForward.youtube) newMessage.youtube = msgToForward.youtube;
    if (msgToForward.location) newMessage.location = msgToForward.location;
    if (msgToForward.type) newMessage.type = msgToForward.type;

    socket.emit('send_message', newMessage);

    setMessages(prev => {
      const updated = { ...prev };
      if (!updated[targetUserId]) updated[targetUserId] = [];
      const localEntry = {
        id: msgId,
        localId: msgId,
        sender: 'You',
        senderId: user._id,
        receiverId: targetUser._id,
        text: cleanText,
        image: msgToForward.image || '',
        audio: msgToForward.audio || '',
        document: msgToForward.document || '',
        documentData: msgToForward.documentData || '',
        contact: msgToForward.contact || null,
        youtube: msgToForward.youtube || null,
        location: msgToForward.location || null,
        type: msgToForward.type || (cleanText ? 'text' : ''),
        timestamp: formatTime(new Date()),
        date: formatDate(new Date()),
        createdAt: new Date().toISOString(),
        read: false,
        readAt: null
      };
      updated[targetUserId].push(localEntry);
      return updated;
    });

    if (selectedUser && String(selectedUser._id) === targetUserId && messagesContainerRef.current) {
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }, 50);
    }
  };

  const handleConfirmShare = () => {
    if (selectedShareFriends.length === 0) return;

    if (forwardMessage) {
      selectedShareFriends.forEach(friend => {
        handleForwardToFriend(forwardMessage, friend);
      });
      setForwardMessage(null);
    } else if (capturedImage) {
      selectedShareFriends.forEach(friend => {
        handleSendImage(capturedImage, friend);
      });
      setImagePreviewOpen(false);
      setCapturedImage(null);
    }

    setShareDialogOpen(false);
    setSelectedShareFriends([]);
    toast.success(`Sent to ${selectedShareFriends.length} friend${selectedShareFriends.length > 1 ? 's' : ''}`);
  };


  // ensure isInChat is used as the single source of truth for "in a conversation"
  const handleSelectUser = (user) => {
    // Check if a gesture password is set for this user
    const savedGesturesStr = localStorage.getItem('juicy_contact_gestures');
    if (savedGesturesStr) {
      try {
        const savedGestures = JSON.parse(savedGesturesStr);
        if (savedGestures[user._id]) {
          // Yes! This chat is gesture-locked. Show the gesture overlay for this target.
          setGestureUnlockTarget(user);
          setShowGestureOverlay(true);
          return; // Block direct opening!
        }
      } catch (err) {
        console.error('Error parsing gestures:', err);
      }
    }

    openChatNormally(user);
  };

  const openChatNormally = (targetUser) => {
    if (targetUser?._id && hiddenChatSet.has(String(targetUser._id))) {
      unhideChatId(targetUser._id);
      moveChatToTop(targetUser._id);
    }
    setSelectedUser(targetUser);
    setIsInChat(true);
    setBottomNav(0);
    setShowJerryBubble(false);
    setShowJerryPanel(false);
    setJerrySuggestions([]);
    setMessages(prev => ({
      ...prev,
      [targetUser._id]: prev[targetUser._id] || []
    }));
    setUnread(prev => ({
      ...prev,
      [targetUser._id]: 0
    }));

    // Emit read receipt immediately upon opening chat (WhatsApp Blue Tick)
    if (socket && targetUser?._id && user?._id) {
      socket.emit('mark_conversation_read', {
        senderId: String(targetUser._id),
        receiverId: String(user._id)
      });
    }

    // Add small delay to ensure DOM has updated
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleBackToList = () => {
    setSelectedUser(null);
    setIsInChat(false); // leaving chat -> show top AppBar again
    setShowJerryBubble(false);
    setShowJerryPanel(false);
  };

  // WhatsApp-style back navigation: overlays → open chat → non-chat tab → (exit on chats)
  useBackNavigation({
    videoCallRef,
    showCallScreenRef,
    setShowCallScreen,
    fullScreenImage,
    setFullScreenImage,
    imagePreviewOpen,
    setImagePreviewOpen,
    showCamera,
    setShowCamera,
    cameraStream,
    setCameraStream,
    showStickerDialog,
    setShowStickerDialog,
    selectedUser,
    handleBackToList,
    bottomNav,
    setBottomNav
  });

  // Gesture Drawing Logic
  const {
    clearGestureCanvas,
    getCanvasTouchPos,
    handleGestureStart,
    handleGestureDraw,
    handleGestureEnd
  } = useGestureUnlock({
    showGestureOverlay,
    setShowGestureOverlay,
    isDrawingGesture,
    setIsDrawingGesture,
    gesturePoints,
    setGesturePoints,
    gestureStatus,
    setGestureStatus,
    gestureCanvasRef,
    gestureUnlockTarget,
    setGestureUnlockTarget,
    openChatNormally,
    dbFriends
  });


  useEffect(() => {
    if (!selectedUser) {
      setMessages(prev => {
        // If memory already has messages for any user, keep them intact!
        if (prev && Object.keys(prev).length > 0) {
          return prev;
        }
        // Fallback: restore from localStorage if state was completely empty
        const stored = loadMessagesFromStorage();
        if (stored && Object.keys(stored).length > 0) {
          messagesRef.current = stored;
          return stored;
        }
        return prev;
      });
      // Note: unread counts are intentionally preserved so badges remain visible
    }
  }, [selectedUser]);

  useEffect(() => {
    if (user && user._id) {
      console.log('Logged-in user ID:', user._id);
    }
  }, [user]);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file || !selectedUser || !socket || !user) {
      if (event.target) event.target.value = '';
      setShowAttachMenu(false);
      return;
    }

    if (file.type.startsWith('image/')) {
      // Handle image files
      const reader = new FileReader();
      reader.onload = () => {
        handleSendImage(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      // Handle other file types
      const reader = new FileReader();
      reader.onload = () => {
        const msgId = generateUniqueId();
        const newMessage = {
          id: msgId,
          senderId: user._id,
          senderUsername: user.username,
          receiverId: selectedUser._id,
          receiverUsername: selectedUser.username,
          roomId: [user._id, selectedUser._id].sort().join('-'),
          document: file.name,
          documentData: reader.result,
          type: 'document',
          timestamp: Date.now()
        };

        socket.emit('send_message', newMessage);
        moveChatToTop(selectedUser._id);

        setMessages(prev => {
          const updated = { ...prev };
          if (!updated[selectedUser._id]) updated[selectedUser._id] = [];
          updated[selectedUser._id].push({
            id: msgId,
            localId: msgId,
            sender: 'You',
            senderId: user._id,
            receiverId: selectedUser._id,
            document: file.name,
            documentData: reader.result,
            timestamp: formatTime(new Date()),
            date: formatDate(new Date()),
            createdAt: new Date().toISOString()
          });
          return updated;
        });
      };
      reader.readAsDataURL(file);
    }

    // Reset file input and close menu
    if (event.target) event.target.value = '';
    setShowAttachMenu(false);
  };

  // Sticker functions are migrated to Sticker.js

  // Doodle functions are migrated to Drawing.js

  useThemeAndPattern({
    setIsDarkTheme,
    setIsChristmasTheme,
    setIsNewYearTheme,
    setBackgroundPattern
  });

  // Background style computed inline where needed

  const inputBarHeight = isMobile ? 72 : 56;
  const topAppBarHeight = (isMobile && !isInChat) ? 120 : 64;
  const bottomNavHeight = 0;

  // Total unread message count across all chats
  const totalUnreadCount = Object.values(unread).reduce((sum, count) => sum + count, 0);


  console.log('dbFriends:', dbFriends || 'undefined');
  console.log('sortedMembers:', sortedMembers || 'undefined');
  console.log('filteredMembers:', filteredMembers || 'undefined');


  // Messages for the currently selected conversation (exclude expired, deduplicate, and sort chronologically)
  const currentConversationMessages = React.useMemo(() => {
    if (!selectedUser || !messages[selectedUser._id]) return [];
    const rawList = messages[selectedUser._id] || [];
    const seenKeys = new Set();
    const deduplicated = [];

    // For live / non-chat game messages: track the latest message per gameId so only one bubble shows per game
    const latestGameMessages = new Map(); // gameId -> msg
    for (const msg of rawList) {
      if (!msg) continue;
      if (msg.text && msg.text.startsWith('JUICY_GAME:')) {
        try {
          const js = msg.text.indexOf('{') !== -1 ? msg.text.slice(msg.text.indexOf('{')) : msg.text.substring(11);
          const gd = JSON.parse(js);
          if (gd.gameId && gd.mode !== 'chat') {
            const existing = latestGameMessages.get(String(gd.gameId));
            // Keep the message with the latest createdAt
            if (!existing || new Date(msg.createdAt || msg.timestamp || 0).getTime() >= new Date(existing.createdAt || existing.timestamp || 0).getTime()) {
              latestGameMessages.set(String(gd.gameId), msg);
            }
          }
        } catch { /* fall through to normal dedup */ }
      }
    }

    for (const msg of rawList) {
      if (!msg) continue;
      if (isMessageExpired(msg.createdAt || msg.timestamp)) continue;

      // For live / non-chat game messages, skip all but the latest per gameId
      if (msg.text && msg.text.startsWith('JUICY_GAME:')) {
        try {
          const js = msg.text.indexOf('{') !== -1 ? msg.text.slice(msg.text.indexOf('{')) : msg.text.substring(11);
          const gd = JSON.parse(js);
          if (gd.gameId && gd.mode !== 'chat') {
            const latest = latestGameMessages.get(String(gd.gameId));
            if (latest && (msg.id || msg.localId) !== (latest.id || latest.localId)) continue;
          }
        } catch { /* fall through */ }
      }

      const primaryKey = msg.id ? String(msg.id) : '';
      const localKey = msg.localId ? String(msg.localId) : '';

      if (primaryKey && seenKeys.has(primaryKey)) continue;
      if (localKey && seenKeys.has(localKey)) continue;

      const content = msg.text || msg.image || msg.audio || msg.document || '';
      const sender = String(msg.senderId || msg.sender || '');
      const timeSec = Math.floor(new Date(msg.createdAt || msg.timestamp || 0).getTime() / 4000);
      const signature = `${sender}_${content}_${timeSec}`;

      if (content && !msg.text?.startsWith('JUICY_GAME:') && seenKeys.has(signature)) continue;

      if (primaryKey) seenKeys.add(primaryKey);
      if (localKey) seenKeys.add(localKey);
      if (content && !msg.text?.startsWith('JUICY_GAME:')) seenKeys.add(signature);

      deduplicated.push(msg);
    }

    return deduplicated.sort((a, b) => {
      const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
      const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
      return timeA - timeB;
    });
  }, [selectedUser, messages]);

  // Map of the latest message ID for each gameId to know which bubble is currently active
  const latestGameMsgIds = React.useMemo(() => {
    const map = new Map();
    for (const m of currentConversationMessages) {
      if (m?.text && m.text.startsWith('JUICY_GAME:')) {
        try {
          const js = m.text.indexOf('{') !== -1 ? m.text.slice(m.text.indexOf('{')) : m.text.substring(11);
          const gd = JSON.parse(js);
          if (gd.gameId) {
            const key = m.id ? String(m.id) : (m.localId ? String(m.localId) : null);
            if (key) map.set(String(gd.gameId), key);
          }
        } catch { }
      }
    }
    return new Set(map.values());
  }, [currentConversationMessages]);

  const handleNotifBannerClick = () => {
    if (!notifBannerData) return;
    const senderId = notifBannerData.senderId;
    const senderUser = dbFriends.find(f => String(f._id) === String(senderId)) || {
      _id: senderId,
      username: notifBannerData.senderName,
      name: notifBannerData.senderName,
      profilePic: notifBannerData.avatar
    };

    handleSelectUser(senderUser);
    setShowNotifBanner(false);
    setBottomNav(0);
  };

  // Measure exact rendered AppTopBar height relative to main container to prevent gaps/double safe-area on mobile
  React.useLayoutEffect(() => {
    if (!isMobile || isInChat) {
      setTopBarOffset(0);
      return;
    }

    const measureTopBar = () => {
      const topBarEl = topBarRef.current;
      const containerEl = mainContainerRef.current;
      if (!topBarEl || !containerEl) return;
      const topBarRect = topBarEl.getBoundingClientRect();
      const containerRect = containerEl.getBoundingClientRect();
      if (topBarRect.height === 0) return;
      const nextOffset = Math.max(0, Math.round(topBarRect.bottom - containerRect.top));
      setTopBarOffset((prev) => (prev === nextOffset ? prev : nextOffset));
    };

    measureTopBar();
    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined' && topBarRef.current) {
      resizeObserver = new ResizeObserver(measureTopBar);
      resizeObserver.observe(topBarRef.current);
    }
    window.addEventListener('resize', measureTopBar);
    window.addEventListener('orientationchange', measureTopBar);

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', measureTopBar);
      window.removeEventListener('orientationchange', measureTopBar);
    };
  }, [isMobile, isInChat, isChristmasTheme, isNewYearTheme]);

  // --- KEYBOARD HANDLING ---
  useKeyboardHeight({
    scrollToBottom,
    setIsKeyboardOpen,
    setKeyboardHeight,
    keyboardHeight,
    selectedUser,
    headerRef,
    inputRef
  });

  return (
    <>
      <NotifBanner
        showNotifBanner={showNotifBanner}
        handleNotifBannerClick={handleNotifBannerClick}
        isDarkTheme={isDarkTheme}
        notifBannerData={notifBannerData}
        setShowNotifBanner={setShowNotifBanner}
      />

      <AppTopBar
        topBarRef={topBarRef}
        isMobile={isMobile}
        isInChat={isInChat}
        isChristmasTheme={isChristmasTheme}
        isNewYearTheme={isNewYearTheme}
        isDarkTheme={isDarkTheme}
        bottomNav={bottomNav}
        setBottomNav={setBottomNav}
        setSelectedUser={setSelectedUser}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        handleCaptureClick={handleCaptureClick}
        handleBackToList={handleBackToList}
        setScannerOpen={setScannerOpen}
        setIsNotificationView={setIsNotificationView}
        setGestureUnlockTarget={setGestureUnlockTarget}
        setShowGestureOverlay={setShowGestureOverlay}
        setSignOutDialogOpen={setSignOutDialogOpen}
        totalUnreadCount={totalUnreadCount}
        pendingIncomingRequests={pendingIncomingRequests}
        user={user}
        getProfileSrc={getProfileSrc}
      />

      {/* Sign Out Confirmation Dialog */}
      <SignOutDialog
        signOutDialogOpen={signOutDialogOpen}
        setSignOutDialogOpen={setSignOutDialogOpen}
        user={user}
        socket={socket}
        navigate={navigate}
      />

      {/* Linked Devices Scanner Dialog */}
      <Scanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        user={user}
        onUserScanned={handleSelectFromContacts}
      />

      <Box
        ref={mainContainerRef}
        sx={{
          height: '100%',
          bgcolor: 'var(--background-color, #fff)',
          position: 'relative',
          fontFamily: `'Poppins', sans-serif`,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          pt: (isMobile && !isInChat)
            ? (topBarOffset !== null
              ? `${topBarOffset}px`
              : { xs: '103px', sm: '114px', md: '124px' })
            : 0,
          // merge computed background style from theme portion
        }}
      >
        {/* Audio elements for call audio - always mounted */}
        <audio ref={videoCall.callerAudioRef} src={callerAudioFile} loop />
        <audio ref={videoCall.receiverAudioRef} src={receiverRingtoneSrc || receiverAudioFile} loop id="juicy-receiver-audio" />
        <audio
          ref={videoCall.remoteAudioRef}
          id="juicy-remote-audio-element"
          autoPlay={true}
          playsInline={true}
          muted={false}
          controls={false}
          crossOrigin="anonymous"
          style={{
            position: 'fixed',
            top: -9999,
            left: -9999,
            width: 1,
            height: 1,
            opacity: 0.01,
            pointerEvents: 'none'
          }}
        />

        <Box
          sx={{
            height: '100%',
            display: 'flex',
            overflow: 'hidden'
          }}
        >
          <DesktopSidebarNav
            isMobile={isMobile}
            isDarkTheme={isDarkTheme}
            isNewYearTheme={isNewYearTheme}
            bottomNav={bottomNav}
            setBottomNav={setBottomNav}
            setSelectedUser={setSelectedUser}
            handleBackToList={handleBackToList}
            setIsNotificationView={setIsNotificationView}
            totalUnreadCount={totalUnreadCount}
            user={user}
            getProfileSrc={getProfileSrc}
          />

          {/* List/Sidebar Area */}
          {/* On mobile: displayed if bottomNav === 0 AND selectedUser is null */}
          {/* On desktop: always displayed */}
          <ChatListColumn
            isMobile={isMobile}
            bottomNav={bottomNav}
            selectedUser={selectedUser}
            sidebarWidth={sidebarWidth}
            isDarkTheme={isDarkTheme}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            user={user}
            dbFriends={dbFriends}
            lockedSet={lockedSet}
            blockedUsers={blockedUsers}
            deletedUserIds={deletedUserIds}
            hiddenChatIds={hiddenChatIds}
            onlineUserIds={onlineUserIds}
            socket={socket}
            handleSelectUser={handleSelectUser}
            setReplyMetadata={setReplyMetadata}
            setMessage={setMessage}
            filteredMembers={filteredMembers}
            sortedMembers={sortedMembers}
            setQuickProfileUser={setQuickProfileUser}
            formatLastSeen={formatLastSeen}
            lastSeenTimes={lastSeenTimes}
            messages={messages}
            unread={unread}
            setShowGestureOverlay={setShowGestureOverlay}
            setContactSyncDialogOpen={setContactSyncDialogOpen}
            showFinder={showFinder}
            setShowFinder={setShowFinder}
            handleDeleteChats={handleDeleteChats}
            setSignOutDialogOpen={setSignOutDialogOpen}
            showCatalog={showCatalog}
            showUserGuide={showUserGuide}
            isChristmasTheme={isChristmasTheme}
            isNewYearTheme={isNewYearTheme}
          />

          {/* Resizable Divider Line for Desktop */}
          {!isMobile && (
            <Box
              onMouseDown={startResizing}
              sx={{
                width: '4px',
                cursor: 'col-resize',
                height: '100%',
                zIndex: 10,
                position: 'relative',
                left: '-2px',
                marginRight: '-4px',
                bgcolor: isResizing ? (isDarkTheme ? '#00a884' : '#008069') : 'transparent',
                transition: 'background-color 0.2s',
                '&:hover': {
                  bgcolor: isDarkTheme ? '#00a884' : '#008069',
                }
              }}
            />
          )}

          {/* Mobile-only page targets (SearchPage, Settings, UserProfile, Call) if bottomNav is not 0 */}
          <MobileTabPages
            isMobile={isMobile}
            bottomNav={bottomNav}
            setBottomNav={setBottomNav}
            callLogs={callLogs}
            handleInitiateCall={handleInitiateCall}
            handleSelectUser={handleSelectUser}
            isChristmasTheme={isChristmasTheme}
            isNewYearTheme={isNewYearTheme}
            isDarkTheme={isDarkTheme}
            user={user}
            dbFriends={dbFriends}
            lockedSet={lockedSet}
            onlineUserIds={onlineUserIds}
            socket={socket}
            setReplyMetadata={setReplyMetadata}
            setMessage={setMessage}
            pendingIncomingRequests={pendingIncomingRequests}
            handleAcceptFriend={handleAcceptFriend}
            fetchBlockedStatus={fetchBlockedStatus}
            isNotificationView={isNotificationView}
          />

          {/* Chat details pane (for active chat) or desktop splash screen */}
          {showChatPane && selectedUser ? (
            <Box
              className={`chat-pane-container ${isChristmasTheme ? 'christmas-chat-pane' : (isNewYearTheme ? 'newyear-chat-pane' : 'juicy-chat-ambient-bg')}`}
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden',
                position: 'relative',
                bgcolor: isChristmasTheme ? '#8C1010 !important' : (isNewYearTheme ? NEW_YEAR_COLORS.paneBg : (isDarkTheme ? '#120f17' : '#fff5f8')),
                background: isChristmasTheme
                  ? `radial-gradient(2px 2px at 30px 40px, rgba(255,255,255,0.65), transparent),
                     radial-gradient(2px 2px at 110px 120px, rgba(255,215,0,0.55), transparent),
                     radial-gradient(1.5px 1.5px at 190px 60px, rgba(255,255,255,0.65), transparent),
                     radial-gradient(2px 2px at 260px 180px, rgba(255,255,255,0.5), transparent),
                     radial-gradient(1.5px 1.5px at 320px 90px, rgba(255,215,0,0.55), transparent),
                     linear-gradient(180deg, #A81818 0%, #8C1010 100%) !important`
                  : (isNewYearTheme
                    ? NEW_YEAR_COLORS.paneGradient
                    : (isDarkTheme
                      ? 'radial-gradient(circle at 50% 8%, rgba(255, 45, 108, 0.08) 0%, transparent 65%), #120f17'
                      : 'radial-gradient(circle at 50% 8%, rgba(255, 92, 141, 0.12) 0%, rgba(255, 245, 248, 0.6) 60%), #fff7f9')),
                backgroundSize: isChristmasTheme ? '340px 240px, 340px 240px, 340px 240px, 340px 240px, 340px 240px, 100% 100% !important' : 'auto',
                paddingBottom: isMobile ? `${keyboardHeight}px` : 0,
                transition: isMobile ? 'padding-bottom 0.15s ease-out' : 'none',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: 'var(--background-pattern, none)',
                  backgroundSize: 'var(--pattern-size, 20px 20px)',
                  backgroundRepeat: 'var(--pattern-repeat, repeat)',
                  backgroundPosition: 'var(--pattern-position, center)',
                  opacity: 'var(--pattern-opacity, 0.035)',
                  pointerEvents: 'none',
                  zIndex: 0,
                }
              }}
            >
              {/* Christmas doodle background scene (animated) */}
              {isChristmasTheme && <ChristmasChatScene />}
              {/* Christmas Falling Snow (animated) */}
              {isChristmasTheme && <ChristmasSnowfall />}
              {/* New Year 2027 subtle midnight starfield backdrop */}
              {isNewYearTheme && <NewYearChatScene />}
              <ChatHeader
                headerRef={headerRef}
                isMobile={isMobile}
                isChristmasTheme={isChristmasTheme}
                isNewYearTheme={isNewYearTheme}
                isDarkTheme={isDarkTheme}
                selectedUser={selectedUser}
                handleBackToList={handleBackToList}
                isUserOnline={isUserOnline}
                lastSeenTimes={lastSeenTimes}
                videoCall={videoCall}
                handleInitiateCall={handleInitiateCall}
                setQuickProfileUser={setQuickProfileUser}
                setQuickProfileToggleAbout={setQuickProfileToggleAbout}
                getProfileSrc={getProfileSrc}
              />

              <Box
                className="chat-messages-wrapper"
                sx={{
                  flex: 1,
                  position: 'relative',
                  margin: '0 !important',
                  bgcolor: 'transparent',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Floating Hearts Defs & Keyframes */}
                <HeartKeyframes heartsCount={hearts.length} />

                {/* Scrollable messages container – NO background pattern here */}
                <Box
                  ref={messagesContainerRef}
                  className="chat-messages-scroll-area"
                  sx={{
                    position: 'relative',
                    zIndex: 1,            // so messages are above pattern
                    flex: 1,
                    overflowY: 'auto !important',
                    pl: 2,
                    pr: 2,
                    pb: 2,
                    pt: isMobile ? 'calc(10px + var(--vv-offset-top, 0px) + var(--header-height, 52px) + 12px) !important' : '16px !important',
                    height: '0 !important', // Important for proper flex scrolling
                    minHeight: '100% !important', // Ensures it takes available space
                    '&::-webkit-scrollbar': {
                      display: 'none'
                    },
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none'
                  }}
                >
                  {/* Messages mapped with date separators */}
                  <MessageList
                    currentConversationMessages={currentConversationMessages}
                    user={user}
                    selectedUser={selectedUser}
                    isChristmasTheme={isChristmasTheme}
                    isDarkTheme={isDarkTheme}
                    hearts={hearts}
                    playingAudioIdx={playingAudioIdx}
                    setPlayingAudioIdx={setPlayingAudioIdx}
                    startLongPress={startLongPress}
                    cancelLongPress={cancelLongPress}
                    handleMessageMenuOpen={handleMessageMenuOpen}
                    isLongPressActive={isLongPressActive}
                    detectWishType={detectWishType}
                    triggerPopAnimation={triggerPopAnimation}
                    detectHeartKeyword={detectHeartKeyword}
                    triggerHeartAnimation={triggerHeartAnimation}
                    scrollToMessage={scrollToMessage}
                    latestGameMsgIds={latestGameMsgIds}
                    handleGameMove={handleGameMove}
                    setActiveGameData={setActiveGameData}
                    setGameArenaOpen={setGameArenaOpen}
                    handleAcceptGame={handleAcceptGame}
                    handleViewImage={handleViewImage}
                    setDocDialogFile={setDocDialogFile}
                    setDocDialogOpen={setDocDialogOpen}
                    downloadingDocs={downloadingDocs}
                    handleStartDownload={handleStartDownload}
                    handleCancelDownload={handleCancelDownload}
                    handleReactMessage={handleReactMessage}
                    setReplyMetadata={setReplyMetadata}
                  />
                  {/* Sentinel element – scroll anchor for auto-scroll to bottom */}
                  <div ref={messagesEndRef} style={{ height: 0, width: '100%' }} />

                </Box>
              </Box>
              <MessageInputBar
                inputRef={inputRef}
                isMobile={isMobile}
                isKeyboardOpen={isKeyboardOpen || keyboardHeight > 0}
                isDarkTheme={isDarkTheme}
                isChristmasTheme={isChristmasTheme}
                blockedUsers={blockedUsers}
                selectedUser={selectedUser}
                setUserToUnblock={setUserToUnblock}
                setUnblockConfirmOpen={setUnblockConfirmOpen}
                replyMetadata={replyMetadata}
                setReplyMetadata={setReplyMetadata}
                formatReplyContent={formatReplyContent}
                otherTyping={otherTyping}
                isRecording={isRecording}
                setIsRecording={setIsRecording}
                recordingPreviewUrl={recordingPreviewUrl}
                setRecordingPreviewUrl={setRecordingPreviewUrl}
                setGameSelectorOpen={setGameSelectorOpen}
                hideGameBall={gameSelectorOpen || gameArenaOpen}
                juicyGameImg={juicyGameImg}
                showAttachMenu={showAttachMenu}
                setShowAttachMenu={setShowAttachMenu}
                attachMenuRef={attachMenuRef}
                fileInputRef={fileInputRef}
                handleCaptureClick={handleCaptureClick}
                setShowStickerDialog={setShowStickerDialog}
                setDoodleMode={setDoodleMode}
                messageInputRef={messageInputRef}
                message={message}
                handleTyping={handleTyping}
                handleKeyPress={handleKeyPress}
                setShowJerryBubble={setShowJerryBubble}
                setShowEmojiPicker={setShowEmojiPicker}
                messagesContainerRef={messagesContainerRef}
                showEmojiPicker={showEmojiPicker}
                emojiPickerRef={emojiPickerRef}
                setMessage={setMessage}
                showJerryBubble={showJerryBubble}
                messages={messages}
                user={user}
                showJerryPanel={showJerryPanel}
                setShowJerryPanel={setShowJerryPanel}
                fetchJerrySuggestions={fetchJerrySuggestions}
                onGameBallPointerDown={onGameBallPointerDown}
                onGameBallPointerMove={onGameBallPointerMove}
                onGameBallPointerUp={onGameBallPointerUp}
                onGameBallPointerCancel={onGameBallPointerCancel}
                gameBallPos={gameBallPos}
                gameBallMoved={gameBallMoved}
                gameBallDragRef={gameBallDragRef}
                handleSendMessage={handleSendMessage}
                handleMicClick={handleMicClick}
                socket={socket}
                moveChatToTop={moveChatToTop}
                setMessages={setMessages}
                handleFileSelect={handleFileSelect}
                jerryPanelRef={jerryPanelRef}
                jerryBotGif={jerryBotGif}
                jerryLoading={jerryLoading}
                jerrySuggestions={jerrySuggestions}
              />
            </Box>
          ) : (
            <DesktopTabPages
              isMobile={isMobile}
              bottomNav={bottomNav}
              setBottomNav={setBottomNav}
              callLogs={callLogs}
              handleInitiateCall={handleInitiateCall}
              handleSelectUser={handleSelectUser}
              isChristmasTheme={isChristmasTheme}
              isNewYearTheme={isNewYearTheme}
              isDarkTheme={isDarkTheme}
              user={user}
              dbFriends={dbFriends}
              lockedSet={lockedSet}
              onlineUserIds={onlineUserIds}
              socket={socket}
              setReplyMetadata={setReplyMetadata}
              setMessage={setMessage}
              pendingIncomingRequests={pendingIncomingRequests}
              handleAcceptFriend={handleAcceptFriend}
              fetchBlockedStatus={fetchBlockedStatus}
              isNotificationView={isNotificationView}
              onStartChat={() => setContactSyncDialogOpen(true)}
            />
          )}
        </Box>

      </Box>

      {/* WhatsApp-style Quick Profile Dialog */}
      <QuickProfileDialog
        quickProfileUser={quickProfileUser}
        setQuickProfileUser={setQuickProfileUser}
        quickProfileToggleAbout={quickProfileToggleAbout}
        setQuickProfileToggleAbout={setQuickProfileToggleAbout}
        isDarkTheme={isDarkTheme}
        isChristmasTheme={isChristmasTheme}
        getProfileSrc={getProfileSrc}
        setFullScreenImage={setFullScreenImage}
        quickProfileLoadingAbout={quickProfileLoadingAbout}
        handleSelectUser={handleSelectUser}
        handleInitiateCall={handleInitiateCall}
      />

      <ProfileDialog
        profileDialogOpen={profileDialogOpen}
        setProfileDialogOpen={setProfileDialogOpen}
        profileDialogUser={profileDialogUser}
        getProfileSrc={getProfileSrc}
      />

      {/* Camera dialog for capturing images */}
      <CameraDialog
        showCamera={showCamera}
        handleCloseCamera={handleCloseCamera}
        videoRef={videoRef}
        captureFacingMode={captureFacingMode}
        handleCapture={handleCapture}
        handleSwitchCaptureCamera={handleSwitchCaptureCamera}
      />

      {/* Image preview (WhatsApp-style full screen) */}
      <ImagePreviewDialog
        imagePreviewOpen={imagePreviewOpen}
        handleCancelCaptured={handleCancelCaptured}
        capturedImage={capturedImage}
        handleRetake={handleRetake}
        handleSendCaptured={handleSendCaptured}
      />

      <div>
        {/* Other UI components like chat list, messages, etc. */}

        {/* ✅ CALLING DIALOG - 3D Glassmorphic Outgoing Call Screen */}
        <OutgoingCallDialog
          videoCall={videoCall}
          selectedUser={selectedUser}
          handleCallEnd={handleCallEnd}
        />

        {/* ✅ BUSY SIGNAL DIALOG - 3D Glassmorphic Theme */}
        <BusyCallDialog
          videoCall={videoCall}
        />

        {/* ✅ INCOMING CALL DIALOG */}
        <IncomingCallDialog
          videoCall={videoCall}
          dbFriends={dbFriends}
          selectedUser={selectedUser}
          answerCallHandler={answerCallHandler}
        />

        {/* ✅ WhatsApp-style minimized in-app call banner */}
        <MinimizedCallBanner
          videoCall={videoCall}
          showCallScreen={showCallScreen}
          setShowCallScreen={setShowCallScreen}
          selectedUser={selectedUser}
          handleCallEnd={handleCallEnd}
        />

        {/* ✅ ACTIVE CALL DIALOG */}
        <ActiveCallDialog
          videoCall={videoCall}
          showCallScreen={showCallScreen}
          setShowCallScreen={setShowCallScreen}
          isPipMode={isPipMode}
          selectedUser={selectedUser}
          dbFriends={dbFriends}
          user={user}
          handleCallEnd={handleCallEnd}
        />
      </div>

      {/* Sticker dialog */}
      <StickerDialog
        ref={stickerRef}
        open={showStickerDialog}
        setOpen={setShowStickerDialog}
        user={user}
        selectedUser={selectedUser}
        socket={socket}
        setMessages={setMessages}
      />


      {/* Drawing (Doodle) Dialog */}
      <Drawing
        open={doodleMode}
        onClose={() => setDoodleMode(false)}
        user={user}
        selectedUser={selectedUser}
        socket={socket}
        setMessages={setMessages}
      />

      {/* Game Selector Dialog */}
      <GameSelectorDialog
        open={gameSelectorOpen}
        onClose={() => setGameSelectorOpen(false)}
        onSelectGame={handleSelectGame}
      />

      {/* 3D Real-time Game Arena */}
      <GameArena3D
        open={gameArenaOpen}
        onClose={handleCloseGameArena}
        gameData={activeGameData}
        userId={user?._id}
        username={user?.username}
        userAvatar={user?.profilePic || user?.image}
        opponentUser={selectedUser}
        onSendGameMessage={handleGameMove}
        isDarkTheme={isDarkTheme}
      />



      {/* WhatsApp-style Full-Screen Image Preview */}
      <FullScreenImageViewer
        fullScreenImage={fullScreenImage}
        handleCloseFullScreen={handleCloseFullScreen}
        imgZoomContainerRef={imgZoomContainerRef}
        imgZoom={imgZoom}
        setImgZoom={setImgZoom}
        imgPos={imgPos}
        setImgPos={setImgPos}
        imgDragRef={imgDragRef}
        imgPinchRef={imgPinchRef}
        imgLastTapRef={imgLastTapRef}
        isNativeApp={isNativeApp}
        requestStoragePermission={requestStoragePermission}
        toast={toast}
        Filesystem={Filesystem}
        Directory={Directory}
        setCapturedImage={setCapturedImage}
        setSelectedShareFriends={setSelectedShareFriends}
        setShareDialogOpen={setShareDialogOpen}
      />

      {/* Gesture Drawing Overlay */}
      <GestureOverlay
        showGestureOverlay={showGestureOverlay}
        gestureUnlockTarget={gestureUnlockTarget}
        setShowGestureOverlay={setShowGestureOverlay}
        setGestureUnlockTarget={setGestureUnlockTarget}
        clearGestureCanvas={clearGestureCanvas}
        gestureCanvasRef={gestureCanvasRef}
        handleGestureStart={handleGestureStart}
        handleGestureDraw={handleGestureDraw}
        handleGestureEnd={handleGestureEnd}
        navigate={navigate}
        gestureStatus={gestureStatus}
      />

      {/* WhatsApp-style Document Open Dialog */}
      <DocumentOpenDialog
        docDialogOpen={docDialogOpen}
        setDocDialogOpen={setDocDialogOpen}
        setShowReaderSelection={setShowReaderSelection}
        setOpeningSimulated={setOpeningSimulated}
        openingSimulated={openingSimulated}
        simulatedAppName={simulatedAppName}
        docDialogFile={docDialogFile}
        handleOpenWithApp={handleOpenWithApp}
        isNativeApp={isNativeApp}
      />

      {/* Premium Interactive Document Previewer Dialog (Drive & Office style) */}
      <DocumentPreviewDialog
        previewDialogOpen={previewDialogOpen}
        setPreviewDialogOpen={setPreviewDialogOpen}
        isMobile={isMobile}
        previewTheme={previewTheme}
        previewName={previewName}
        previewType={previewType}
        previewZoom={previewZoom}
        setPreviewZoom={setPreviewZoom}
        previewUrl={previewUrl}
        performOpen={performOpen}
        previewTextContent={previewTextContent}
        isNativeApp={isNativeApp}
        getOfficeColor={getOfficeColor}
      />

      {/* Contact Sync Dialog */}
      <ContactSyncDialog
        open={contactSyncDialogOpen}
        onClose={() => {
          setContactSyncDialogOpen(false);
          setShowFinder(false);
        }}
        onSelectUser={handleSelectFromContacts}
        onSelectAllUsers={handleSelectAllFromContacts}
      />

      {/* Share to Friends Dialog */}
      <ShareFriendsDialog
        open={shareDialogOpen}
        onClose={() => {
          setShareDialogOpen(false);
          setForwardMessage(null);
          setSelectedShareFriends([]);
        }}
        dbFriends={dbFriends}
        selectedShareFriends={selectedShareFriends}
        setSelectedShareFriends={setSelectedShareFriends}
        onConfirmShare={handleConfirmShare}
        getProfileSrc={getProfileSrc}
      />

      {/* Message Options Menu – Full: Emoji Reactions + Copy, Reply, Forward, Edit, Delete */}
      <MessageMenu
        messageMenuAnchor={messageMenuAnchor}
        handleMessageMenuClose={handleMessageMenuClose}
        selectedMenuMessage={selectedMenuMessage}
        handleReactMessage={handleReactMessage}
        handleCopyMessage={handleCopyMessage}
        setReplyMetadata={setReplyMetadata}
        handleForwardMessage={handleForwardMessage}
        handleEditClick={handleEditClick}
        handleDeleteForMe={handleDeleteForMe}
        handleDeleteForEveryone={handleDeleteForEveryone}
        isBotChat={Boolean(selectedUser?.isBot || selectedUser?._id === 'lovebot')}
      />

      {/* Edit Message Dialog */}
      <EditMessageDialog
        editDialogOpen={editDialogOpen}
        setEditDialogOpen={setEditDialogOpen}
        setEditingMessage={setEditingMessage}
        editText={editText}
        setEditText={setEditText}
        handleSaveEdit={handleSaveEdit}
      />

      {/* Unblock Message Dialog */}
      <UnblockDialog
        unblockConfirmOpen={unblockConfirmOpen}
        setUnblockConfirmOpen={setUnblockConfirmOpen}
        userToUnblock={userToUnblock}
        user={user}
        setBlockedUsers={setBlockedUsers}
        API_BASE_URL={API_BASE_URL}
        toast={toast}
      />

      {/* Celebration animation canvas overlay */}
      <CelebrationCanvas canvasRef={canvasRef} />

      {/* Feature Catalog Modal - shown only once for new users on first login */}
      <FeatureCatalogModal
        open={showCatalog}
        onClose={() => setShowCatalog(false)}
        isDarkTheme={isDarkTheme}
      />

      {/* User Guide Modal - accessible from Settings */}
      <UserGuideModal
        open={showUserGuide}
        onClose={() => setShowUserGuide(false)}
        initialStep={0}
        isDarkTheme={isDarkTheme}
      />
    </>
  );
};

export default ChatPage;