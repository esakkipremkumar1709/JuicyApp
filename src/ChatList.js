import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Checkbox,
  TextField,
  InputAdornment,
  Divider,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  Phone as PhoneIcon,
  AutoAwesome as AutoAwesomeIcon,
  Check as CheckIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  MoreVert as MoreVertIcon,
  AddComment as AddCommentIcon
} from '@mui/icons-material';
import Yourmood from './Yourmood';
import loveBotImg from './bot/jerry.gif';
import logoImage from './logo/juicee2.png';
import juicyGameImg from './X-mas/November_Bell_Pins.png';
import JuicyGameHub, { getOverallTopPlayer, getTop3Players, syncGlobalBoardWithDB } from './JuicyGameHub';
import { getProfileImageSrc } from './utils/imageUtils';

const loveBotUser = {
  _id: 'lovebot',
  username: 'jerry Bot ✨',
  name: 'jerry Bot',
  profilePic: loveBotImg,
  isBot: true,
  online: true
};

// 🎅 Santa hat overlay for profile avatars (pure visual, pointer-events disabled)
const SantaHat = ({ size = 30 }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      position: 'absolute',
      top: -(size * 0.38),
      left: '50%',
      width: size,
      height: size * 0.88,
      transform: 'translateX(-38%) rotate(14deg)',
      transformOrigin: 'bottom center',
      pointerEvents: 'none',
      zIndex: 4,
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
      display: 'block',
      willChange: 'transform',
      // Hat sway (gentle wiggle, like it's swinging)
      animation: 'santaHatSway 2.8s ease-in-out infinite',
      '@keyframes santaHatSway': {
        '0%, 100%': { transform: 'translateX(-38%) rotate(14deg)' },
        '25%': { transform: 'translateX(-38%) rotate(8deg) translateY(-1px)' },
        '50%': { transform: 'translateX(-38%) rotate(17deg)' },
        '75%': { transform: 'translateX(-38%) rotate(11deg) translateY(-1px)' }
      },
      // Pom-pom bounce
      '& .santa-pom': {
        transformBox: 'fill-box',
        transformOrigin: 'center',
        animation: 'santaPomBounce 1.4s ease-in-out infinite'
      },
      '@keyframes santaPomBounce': {
        '0%, 100%': { transform: 'translateY(0) scale(1)' },
        '50%': { transform: 'translateY(2.5px) scale(1.12)' }
      },
      // Respect users who disabled motion
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
        '& .santa-pom': { animation: 'none' }
      }
    }}
  >
    <svg viewBox="0 0 64 56" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 46 C12 22 28 8 50 10 C46 18 48 30 54 46 Z" fill="#e53935" />
      <path d="M10 46 C11 34 16 24 24 17 C22 27 22 38 26 46 Z" fill="#c62828" opacity="0.55" />
      <rect x="4" y="41" width="56" height="13" rx="6.5" fill="#ffffff" />
      <circle className="santa-pom" cx="52" cy="10" r="7" fill="#ffffff" />
    </svg>
  </Box>
);

// Animated falling snow for the Christmas theme background (visual only, no logic)
const SNOW_GLYPHS = ['❄', '✦', '❅', '✧', '❆', '✦', '❄', '✧', '❅', '❆', '✦', '❄', '❅', '✧', '❆', '❄', '✦', '❅', '❆', '✧', '❄', '❅', '✦', '❆'];
const SNOW_FLAKES = SNOW_GLYPHS.map((glyph, i) => ({
  glyph,
  left: (i * 37 + 5) % 96,
  size: 10 + ((i * 7) % 5) * 3,
  duration: 11 + ((i * 5) % 9),
  delay: -((i * 13) % 17),
  sway: 14 + ((i * 11) % 28),
  opacity: 0.16 + ((i * 3) % 5) * 0.05,
  spin: i % 2 === 0 ? 360 : -360,
}));

const ChristmasSnowfall = React.memo(() => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: -1,
      '@keyframes xmasSnowFall': {
        '0%':   { transform: 'translate3d(0, -8vh, 0) rotate(0deg)' },
        '25%':  { transform: 'translate3d(var(--sway), 28vh, 0) rotate(calc(var(--spin) * 0.25))' },
        '50%':  { transform: 'translate3d(calc(var(--sway) * -0.6), 58vh, 0) rotate(calc(var(--spin) * 0.5))' },
        '75%':  { transform: 'translate3d(var(--sway), 88vh, 0) rotate(calc(var(--spin) * 0.75))' },
        '100%': { transform: 'translate3d(0, 112vh, 0) rotate(var(--spin))' },
      },
      '& .xmas-flake': {
        position: 'absolute',
        top: 0,
        color: '#fff',
        userSelect: 'none',
        willChange: 'transform',
        animationName: 'xmasSnowFall',
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      },
      '@media (prefers-reduced-motion: reduce)': {
        '& .xmas-flake': { animation: 'none', transform: 'translateY(30vh)' },
      },
    }}
  >
    {SNOW_FLAKES.map((f, i) => (
      <Box
        key={i}
        component="span"
        className="xmas-flake"
        sx={{
          left: `${f.left}%`,
          fontSize: `${f.size}px`,
          opacity: f.opacity,
          animationDuration: `${f.duration}s`,
          animationDelay: `${f.delay}s`,
          '--sway': `${f.sway}px`,
          '--spin': `${f.spin}deg`,
        }}
      >
        {f.glyph}
      </Box>
    ))}
  </Box>
));

// Festive SVG decorations for Christmas Theme
const HollySprig = ({ size = 22, style = {} }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      display: 'inline-block',
      width: size,
      height: size,
      pointerEvents: 'none',
      userSelect: 'none',
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
      zIndex: 6,
      ...style
    }}
  >
    <svg viewBox="0 0 36 36" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 18 C12 14 8 10 5 14 C7 17 5 21 9 22 C7 25 10 29 14 27 C15 30 19 28 18 18 Z" fill="#1b5e20" />
      <path d="M18 18 C22 12 26 8 30 12 C29 16 33 20 29 22 C31 25 28 29 24 27 C22 30 17 28 18 18 Z" fill="#2e7d32" />
      <circle cx="15" cy="16" r="3.8" fill="#c62828" />
      <circle cx="14" cy="15" r="1.1" fill="#ffffff" opacity="0.8" />
      <circle cx="21" cy="16" r="3.8" fill="#d32f2f" />
      <circle cx="20" cy="15" r="1.1" fill="#ffffff" opacity="0.8" />
      <circle cx="18" cy="21" r="3.8" fill="#b71c1c" />
      <circle cx="17" cy="20" r="1.1" fill="#ffffff" opacity="0.8" />
    </svg>
  </Box>
);

const PineBranch = ({ width = 50, height = 30, style = {} }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      position: 'absolute',
      display: 'inline-block',
      width,
      height,
      pointerEvents: 'none',
      userSelect: 'none',
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))',
      zIndex: 4,
      ...style
    }}
  >
    <svg viewBox="0 0 60 35" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 30 Q25 20 55 5" stroke="#4a2e18" strokeWidth="2" strokeLinecap="round" />
      <g stroke="#1b5e20" strokeWidth="1.5" strokeLinecap="round">
        <line x1="12" y1="26" x2="6" y2="18" />
        <line x1="15" y1="24" x2="11" y2="14" />
        <line x1="18" y1="23" x2="20" y2="12" stroke="#2e7d32" />
        <line x1="22" y1="21" x2="16" y2="10" />
        <line x1="25" y1="19" x2="23" y2="8" stroke="#388e3c" />
        <line x1="28" y1="18" x2="33" y2="9" />
        <line x1="32" y1="16" x2="27" y2="6" />
        <line x1="36" y1="14" x2="35" y2="4" stroke="#2e7d32" />
        <line x1="40" y1="12" x2="46" y2="5" stroke="#388e3c" />
        <line x1="45" y1="10" x2="42" y2="2" />
        <line x1="50" y1="7" x2="55" y2="1" />
        <line x1="15" y1="26" x2="18" y2="33" stroke="#144d18" />
        <line x1="22" y1="22" x2="28" y2="30" stroke="#1b5e20" />
        <line x1="28" y1="19" x2="36" y2="27" stroke="#2e7d32" />
        <line x1="35" y1="16" x2="44" y2="24" stroke="#1b5e20" />
        <line x1="42" y1="13" x2="52" y2="20" stroke="#2e7d32" />
      </g>
    </svg>
  </Box>
);

const HangingBauble = ({ color = '#d4af37', style = {} }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      position: 'absolute',
      display: 'inline-block',
      width: 22,
      height: 38,
      pointerEvents: 'none',
      userSelect: 'none',
      zIndex: 4,
      ...style
    }}
  >
    <svg viewBox="0 0 24 40" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="12" y1="0" x2="12" y2="18" stroke="#caa049" strokeWidth="1" strokeDasharray="1.5 1" />
      <rect x="9.5" y="17" width="5" height="3" rx="1" fill="#b8860b" />
      <path d="M10 17 C10 15 14 15 14 17" stroke="#b8860b" strokeWidth="1" fill="none" />
      <circle cx="12" cy="28" r="9" fill={color} />
      <circle cx="9.5" cy="25" r="2.2" fill="#ffffff" opacity="0.65" />
    </svg>
  </Box>
);

const ChristmasWreath = ({ size = 46, style = {} }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      position: 'absolute',
      display: 'inline-block',
      width: size,
      height: size,
      pointerEvents: 'none',
      userSelect: 'none',
      filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
      zIndex: 4,
      ...style
    }}
  >
    <svg viewBox="0 0 60 60" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="30" cy="30" r="22" stroke="#1b5e20" strokeWidth="9" strokeDasharray="3 2" />
      <circle cx="30" cy="30" r="24" stroke="#2e7d32" strokeWidth="4" strokeDasharray="2 3" opacity="0.8" />
      <circle cx="30" cy="30" r="19" stroke="#388e3c" strokeWidth="3" strokeDasharray="3 2" opacity="0.9" />
      <circle cx="30" cy="30" r="12" fill="#FFF9EE" />
      <circle cx="18" cy="22" r="2.5" fill="#e53935" />
      <circle cx="42" cy="22" r="2.5" fill="#e53935" />
      <circle cx="38" cy="40" r="2.5" fill="#e53935" />
      <circle cx="22" cy="40" r="2.5" fill="#e53935" />
      <path d="M26 12 C26 8 34 8 34 12 L36 18 C37 20 31 21 30 21 C29 21 23 20 24 18 Z" fill="#FFD700" stroke="#b8860b" strokeWidth="0.8" />
      <circle cx="30" cy="21" r="2" fill="#b8860b" />
      <path d="M30 11 C26 7 21 12 25 14 C27 15 30 13 30 11 Z" fill="#d32f2f" />
      <path d="M30 11 C34 7 39 12 35 14 C33 15 30 13 30 11 Z" fill="#d32f2f" />
      <circle cx="30" cy="12" r="2" fill="#b71c1c" />
    </svg>
  </Box>
);

const MistletoeBow = ({ style = {} }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      position: 'absolute',
      display: 'inline-block',
      width: 32,
      height: 24,
      pointerEvents: 'none',
      userSelect: 'none',
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))',
      zIndex: 4,
      ...style
    }}
  >
    <svg viewBox="0 0 40 30" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 12 C16 16 12 18 10 24 C14 24 18 20 20 14 Z" fill="#2e7d32" />
      <path d="M20 12 C24 16 28 18 30 24 C26 24 22 20 20 14 Z" fill="#388e3c" />
      <circle cx="18" cy="18" r="2" fill="#ffffff" stroke="#e0e0e0" strokeWidth="0.5" />
      <circle cx="22" cy="18" r="2" fill="#ffffff" stroke="#e0e0e0" strokeWidth="0.5" />
      <path d="M20 8 C16 3 10 8 15 11 C17 12 20 10 20 8 Z" fill="#d32f2f" />
      <path d="M20 8 C24 3 30 8 25 11 C23 12 20 10 20 8 Z" fill="#d32f2f" />
      <circle cx="20" cy="8" r="2.2" fill="#b71c1c" />
      <path d="M19 10 Q16 16 14 20" stroke="#d32f2f" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M21 10 Q24 16 26 20" stroke="#d32f2f" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  </Box>
);

const ChatList = ({
  searchTerm,
  setSearchTerm,
  user,
  dbFriends,
  lockedSet,
  onlineUserIds,
  socket,
  handleSelectUser,
  setReplyMetadata,
  setMessage,
  isMobile,
  filteredMembers,
  sortedMembers,
  setQuickProfileUser,
  formatLastSeen,
  lastSeenTimes,
  messages,
  unread,
  setShowGestureOverlay,
  setContactSyncDialogOpen,
  bottomNav,
  showChatList,
  selectedUser,
  showFinder,
  setShowFinder,
  handleDeleteChats,
  onSignOut,
  hideJerryBot = false,
  isChristmasTheme = false
}) => {
  const loveBotFabRef = useRef(null);
  const [showGameHub, setShowGameHub] = useState(false);
  const [hubInitialView, setHubInitialView] = useState('');
  const [topPlayer, setTopPlayer] = useState(() => getOverallTopPlayer());
  const [top3Players, setTop3Players] = useState(() => getTop3Players());
  const [bannerSlide, setBannerSlide] = useState(0);
  const bannerSlideRef = useRef(0);
  const bannerTimerRef = useRef(null);

  // Start/restart the auto-slide timer
  const startBannerTimer = (players) => {
    if (bannerTimerRef.current) clearInterval(bannerTimerRef.current);
    if (!players || players.length <= 1) return;
    bannerTimerRef.current = setInterval(() => {
      bannerSlideRef.current = (bannerSlideRef.current + 1) % players.length;
      setBannerSlide(bannerSlideRef.current);
    }, 3000);
  };

  useEffect(() => {
    let alive = true;
    const p3 = getTop3Players();
    setTop3Players(p3);
    setTopPlayer(getOverallTopPlayer());
    bannerSlideRef.current = 0;
    setBannerSlide(0);
    startBannerTimer(p3);
    const uid = user?._id || user?.id;
    syncGlobalBoardWithDB(uid).then(() => {
      if (alive) {
        const fresh = getTop3Players();
        setTop3Players(fresh);
        setTopPlayer(getOverallTopPlayer());
        bannerSlideRef.current = 0;
        setBannerSlide(0);
        startBannerTimer(fresh);
      }
    }).catch(() => {});
    return () => { alive = false; if (bannerTimerRef.current) clearInterval(bannerTimerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showGameHub]); // refresh on mount + every time hub closes/opens

  // ── Assistive ball drag state ──────────────────────────────────────────────
  const BALL_SIZE = 62; // px

  const clampBall = (x, y) => {
    const W = typeof window !== 'undefined' ? window.innerWidth : 400;
    const H = typeof window !== 'undefined' ? window.innerHeight : 800;
    return {
      x: Math.max(0, Math.min(x, W - BALL_SIZE)),
      y: Math.max(0, Math.min(y, H - BALL_SIZE)),
    };
  };

  // Calculates default position right on top of Jerry Bot Mascot
  const getDefaultBallPos = (mobile = isMobile) => {
    // 1. If Jerry Bot mascot DOM element exists, use its live bounding box for 100% pixel-perfect alignment
    if (loveBotFabRef.current) {
      const rect = loveBotFabRef.current.getBoundingClientRect();
      if (rect && rect.width > 0 && rect.height > 0) {
        const gap = mobile ? 10 : 12;
        // If Jerry Bot is currently hovered, adjust for the -5px hover translateY
        const isHovered = loveBotFabRef.current.matches?.(':hover') || false;
        const baseTop = isHovered ? rect.top + 5 : rect.top;
        const targetX = rect.left + (rect.width - BALL_SIZE) / 2;
        const targetY = baseTop - BALL_SIZE - gap;
        return clampBall(targetX, targetY);
      }
    }

    // 2. High-precision viewport layout fallback matching Jerry Bot's exact coordinates
    const W = typeof window !== 'undefined' ? window.innerWidth : 400;
    const H = typeof window !== 'undefined' ? window.innerHeight : 800;
    const jerrySize = mobile ? 75 : 85;
    const jerryRight = mobile ? 20 : 30;
    const jerryBottom = mobile ? 80 : 30;
    const gap = mobile ? 10 : 12;

    const defaultX = W - jerryRight - (jerrySize + BALL_SIZE) / 2;
    const defaultY = H - jerryBottom - jerrySize - gap - BALL_SIZE;

    return clampBall(defaultX, defaultY);
  };

  const [ballPos, setBallPos] = useState(() => {
    // Clean up any stale localStorage position so ball defaults on top of Jerry Bot Mascot
    try {
      localStorage.removeItem('juicyGameBallPos');
      localStorage.removeItem('juicyGameBallPos_mobile');
      localStorage.removeItem('juicyGameBallPos_desktop');
    } catch (e) { }
    return { x: null, y: null };
  });
  const ballDragRef = useRef({ dragging: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const ballRef = useRef(null);
  const ballMoved = useRef(false);

  // Reset ball position to default on top of Jerry Bot when device view switches between mobile and desktop
  useEffect(() => {
    setBallPos({ x: null, y: null });
  }, [isMobile]);

  // Keep Jerry Bot position measured dynamically after mount, screen resize & orientation change
  const [, setJerryPosTick] = useState(0);
  useEffect(() => {
    const update = () => setJerryPosTick((t) => t + 1);
    update();
    const raf = requestAnimationFrame(update);
    const timer = setTimeout(update, 100);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener('resize', update);
    };
  }, [isMobile, showChatList, selectedUser, hideJerryBot, showGameHub]);

  const onBallPointerDown = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    ballDragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      startTime: Date.now(),
      hasDragged: false,
    };
    ballMoved.current = false;
  };

  const onBallPointerMove = (e) => {
    if (!ballDragRef.current.dragging) return;
    const dx = e.clientX - ballDragRef.current.startX;
    const dy = e.clientY - ballDragRef.current.startY;
    const dist = Math.hypot(dx, dy);

    // Require genuine movement threshold (> 10px) to distinguish drag from mobile finger tap jitter
    if (dist > 10) {
      if (!ballDragRef.current.hasDragged) {
        try {
          if (e.currentTarget?.setPointerCapture && !e.currentTarget.hasPointerCapture?.(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        } catch (_) { }
      }
      ballMoved.current = true;
      ballDragRef.current.hasDragged = true;
    }
    if (!ballMoved.current) return;
    const nextPos = clampBall(ballDragRef.current.originX + dx, ballDragRef.current.originY + dy);
    ballDragRef.current.last = nextPos;
    setBallPos(nextPos);
  };

  const onBallPointerUp = (e) => {
    if (!ballDragRef.current.dragging) return;
    ballDragRef.current.dragging = false;

    try {
      if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) { }

    const dx = e.clientX - ballDragRef.current.startX;
    const dy = e.clientY - ballDragRef.current.startY;
    const dist = Math.hypot(dx, dy);
    const duration = Date.now() - (ballDragRef.current.startTime || 0);

    const isTap = !ballDragRef.current.hasDragged || dist < 12 || (duration < 350 && dist < 16);

    if (isTap) {
      ballMoved.current = false;
    } else {
      // Stay exactly where the user dropped it during this session
      const dropped = ballDragRef.current.last;
      if (dropped) {
        setBallPos(dropped);
      }
      ballMoved.current = true;
      setTimeout(() => {
        ballMoved.current = false;
      }, 300);
    }
  };

  const onBallPointerCancel = (e) => {
    if (!ballDragRef.current.dragging) return;
    ballDragRef.current.dragging = false;

    try {
      if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) { }

    const dx = (e?.clientX ?? ballDragRef.current.startX) - ballDragRef.current.startX;
    const dy = (e?.clientY ?? ballDragRef.current.startY) - ballDragRef.current.startY;
    const dist = Math.hypot(dx, dy);
    const duration = Date.now() - (ballDragRef.current.startTime || 0);

    if (!ballDragRef.current.hasDragged && dist < 12 && duration < 350) {
      ballMoved.current = false;
    } else {
      const dropped = ballDragRef.current.last;
      if (ballMoved.current && dropped) {
        setBallPos(dropped);
      }
      setTimeout(() => {
        ballMoved.current = false;
      }, 300);
    }
  };

  // Keep the position dynamically anchored and inside screen after resize / rotation
  const [, setWindowResizeTick] = useState(0);
  useEffect(() => {
    const onResize = () => {
      setWindowResizeTick((t) => t + 1);
      setBallPos((prev) => (prev && prev.x !== null && prev.y !== null ? clampBall(prev.x, prev.y) : prev));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [currentIsDark, setCurrentIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        const bg = parsed.colors?.background;
        if (bg && bg.startsWith('#')) {
          const hex = bg.replace('#', '').trim();
          const r = parseInt(hex.substring(0, 2), 16);
          const g = parseInt(hex.substring(2, 4), 16);
          const b = parseInt(hex.substring(4, 6), 16);
          return (r * 299 + g * 587 + b * 114) / 1000 < 128;
        }
        const id = (parsed.id || '').toLowerCase();
        return id.includes('dark') || id.includes('black') || id.includes('midnight') || id.includes('night');
      }
    } catch (e) { }
    return false;
  });

  const [currentIsChristmas, setCurrentIsChristmas] = useState(() => {
    if (isChristmasTheme) return true;
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        const id = (parsed.id || '').toLowerCase();
        return id.includes('christmas') || id.includes('xmas');
      }
    } catch (e) { }
    return false;
  });

  useEffect(() => {
    if (typeof isChristmasTheme === 'boolean') {
      setCurrentIsChristmas(isChristmasTheme);
    }
  }, [isChristmasTheme]);

  useEffect(() => {
    const handleThemeChanged = () => {
      try {
        const saved = localStorage.getItem('appTheme');
        if (saved) {
          const parsed = JSON.parse(saved);
          const id = (parsed.id || '').toLowerCase();
          setCurrentIsChristmas(id.includes('christmas') || id.includes('xmas'));
          const bg = parsed.colors?.background;
          if (bg && bg.startsWith('#')) {
            const hex = bg.replace('#', '').trim();
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            setCurrentIsDark((r * 299 + g * 587 + b * 114) / 1000 < 128);
            return;
          }
          setCurrentIsDark(id.includes('dark') || id.includes('black') || id.includes('midnight') || id.includes('night'));
        }
      } catch (e) { }
    };
    window.addEventListener('themeChanged', handleThemeChanged);
    return () => window.removeEventListener('themeChanged', handleThemeChanged);
  }, []);

  const activeIsChristmas = typeof isChristmasTheme === 'boolean' ? isChristmasTheme : currentIsChristmas;

  const [selectedMemberIds, setSelectedMemberIds] = useState(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const longPressTimeout = useRef(null);
  const isLongPressActive = useRef(false);

  const handleMenuOpen = (event) => setMenuAnchorEl(event.currentTarget);
  const handleMenuClose = () => setMenuAnchorEl(null);

  const handleStart = (e, member) => {
    // Only handle left clicks for mouse events
    if (e.type === 'mousedown' && e.button !== 0) return;

    isLongPressActive.current = false;
    longPressTimeout.current = setTimeout(() => {
      isLongPressActive.current = true;
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
      toggleSelectMember(member._id);
    }, 600);
  };

  const handleCancel = () => {
    if (longPressTimeout.current) {
      clearTimeout(longPressTimeout.current);
      longPressTimeout.current = null;
    }
  };

  const toggleSelectMember = (memberId) => {
    const mIdStr = String(memberId);
    setSelectedMemberIds((prev) => {
      const updated = new Set(prev);
      if (updated.has(mIdStr)) {
        updated.delete(mIdStr);
      } else {
        updated.add(mIdStr);
      }
      return updated;
    });
  };

  const handleItemClick = (member) => {
    if (isLongPressActive.current) {
      // It was a long press, do nothing (already toggled selection)
      return;
    }

    if (selectedMemberIds.size > 0) {
      toggleSelectMember(member._id);
    } else {
      handleSelectUser(member);
    }
  };

  const confirmDeleteChats = () => {
    if (handleDeleteChats) {
      handleDeleteChats(Array.from(selectedMemberIds));
    }
    setSelectedMemberIds(new Set());
    setDeleteDialogOpen(false);
  };

  useEffect(() => {
    if (!showFinder) return;

    const handleClickOutside = (event) => {
      const clickInside =
        (loveBotFabRef.current && loveBotFabRef.current.contains(event.target));

      if (!clickInside) {
        setShowFinder(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showFinder, setShowFinder]);

  return (
    <>
      {showChatList && (
        <Box
          sx={{
            width: '100%',
            ...(activeIsChristmas ? { position: 'relative', isolation: 'isolate' } : {}),
            background: activeIsChristmas
              ? `radial-gradient(2px 2px at 30px 40px, rgba(255,255,255,0.65), transparent),
                 radial-gradient(2px 2px at 110px 120px, rgba(255,215,0,0.55), transparent),
                 radial-gradient(1.5px 1.5px at 190px 60px, rgba(255,255,255,0.65), transparent),
                 radial-gradient(2px 2px at 260px 180px, rgba(255,255,255,0.5), transparent),
                 radial-gradient(1.5px 1.5px at 320px 90px, rgba(255,215,0,0.55), transparent),
                 linear-gradient(180deg, #A81818 0%, #8C1010 100%)`
              : (currentIsDark ? '#120f17' : 'var(--background-color, #fff7f9)'),
            backgroundSize: activeIsChristmas ? '340px 240px, 340px 240px, 340px 240px, 340px 240px, 340px 240px, 100% 100%' : 'auto',
            p: !isMobile ? 1.5 : 2,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            overflow: 'hidden',
            boxShadow: currentIsDark ? 'none' : '0px 4px 20px rgba(0, 0, 0, 0.04)',
            borderRight: currentIsDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)'
          }}
        >
          {/* Christmas Falling Snow (animated) */}
          {activeIsChristmas && <ChristmasSnowfall />}
          {selectedMemberIds.size > 0 ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))',
                color: '#fff',
                borderRadius: '24px',
                px: 2.5,
                py: 1.2,
                mb: 2,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                minHeight: '44px'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton
                  onClick={() => setSelectedMemberIds(new Set())}
                  sx={{ color: '#fff', p: 0.5 }}
                >
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#fff' }}>
                  {selectedMemberIds.size} selected
                </Typography>
              </Box>
              <IconButton
                onClick={() => setDeleteDialogOpen(true)}
                sx={{ color: '#fff', p: 0.5 }}
              >
                <DeleteIcon />
              </IconButton>
            </Box>
          ) : (
            <>
              {/* Desktop Header: Brand & Menu */}
              {!isMobile && (
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 2,
                  pb: 1.5,
                  borderBottom: activeIsChristmas ? '1px solid rgba(255, 215, 0, 0.25)' : (currentIsDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)')
                }}>
                  {activeIsChristmas ? (
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (setShowGestureOverlay) setShowGestureOverlay(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (setShowGestureOverlay) setShowGestureOverlay(true);
                        }
                      }}
                      aria-label="Open gesture drawing"
                      title="Tap to draw gesture to open chat"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.75,
                        px: 1.5,
                        py: 0.5,
                        borderRadius: '999px',
                        background: 'linear-gradient(180deg, #ffffff 0%, #fff9ee 100%)',
                        border: '1.5px solid rgba(255, 255, 255, 0.95)',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.25), inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(0,0,0,0.06)',
                        position: 'relative',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
                        '&:hover': {
                          transform: 'scale(1.04)'
                        },
                        '&:active': {
                          transform: 'scale(0.96)'
                        },
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: '-60%',
                          width: '40%',
                          height: '100%',
                          background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.55), transparent)',
                          transform: 'skewX(-20deg)',
                          animation: 'logoShine 4s ease-in-out infinite',
                          pointerEvents: 'none'
                        },
                        '@keyframes logoShine': {
                          '0%': { left: '-60%' },
                          '60%, 100%': { left: '130%' }
                        }
                      }}
                    >
                      <HollySprig size={18} style={{ transform: 'rotate(-25deg)' }} />
                      <Box
                        component="img"
                        src={logoImage}
                        alt="Juicy"
                        sx={{
                          height: 34,
                          width: 'auto',
                          display: 'block',
                          filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))',
                          position: 'relative',
                          zIndex: 1
                        }}
                      />
                      <HollySprig size={18} style={{ transform: 'rotate(25deg)' }} />
                    </Box>
                  ) : (
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (setShowGestureOverlay) setShowGestureOverlay(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (setShowGestureOverlay) setShowGestureOverlay(true);
                        }
                      }}
                      aria-label="Open gesture drawing"
                      title="Tap to draw gesture to open chat"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: '999px',
                        background: currentIsDark
                          ? 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.22) 55%, rgba(var(--primary-rgb, 240, 98, 146), 0.38) 100%), rgba(30, 24, 40, 0.92)'
                          : 'linear-gradient(135deg, rgba(var(--primary-rgb, 240, 98, 146), 0.08) 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.18) 38%, rgba(var(--primary-rgb, 240, 98, 146), 0.26) 72%, rgba(var(--primary-rgb, 240, 98, 146), 0.36) 100%), #ffffff',
                        border: currentIsDark
                          ? '1.5px solid rgba(var(--primary-rgb, 240, 98, 146), 0.5)'
                          : '1.5px solid rgba(var(--primary-rgb, 240, 98, 146), 0.38)',
                        boxShadow: currentIsDark
                          ? '0 4px 14px rgba(0,0,0,0.35), 0 2px 10px rgba(var(--primary-rgb, 240, 98, 146), 0.2), inset 0 1px 2px rgba(255,255,255,0.18)'
                          : '0 4px 14px rgba(var(--primary-rgb, 240, 98, 146), 0.2), inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(var(--primary-rgb, 240, 98, 146), 0.12)',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
                        '&:hover': {
                          transform: 'scale(1.04)'
                        },
                        '&:active': {
                          transform: 'scale(0.96)'
                        },
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: '-60%',
                          width: '40%',
                          height: '100%',
                          background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.55), transparent)',
                          transform: 'skewX(-20deg)',
                          animation: 'logoShine 4s ease-in-out infinite',
                          pointerEvents: 'none'
                        },
                        '@keyframes logoShine': {
                          '0%': { left: '-60%' },
                          '60%, 100%': { left: '130%' }
                        }
                      }}
                    >
                      <Box
                        component="img"
                        src={logoImage}
                        alt="Juicy"
                        sx={{
                          height: !isMobile ? 34 : 44,
                          width: 'auto',
                          display: 'block',
                          filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))',
                          position: 'relative',
                          zIndex: 1
                        }}
                      />
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <IconButton
                      onClick={handleMenuOpen}
                      sx={{
                        color: currentIsDark ? '#cbd5e1' : '#64748b',
                        bgcolor: currentIsDark ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface-color, rgba(255, 255, 255, 0.8))',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        border: currentIsDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.15)',
                        '&:hover': {
                          bgcolor: currentIsDark ? 'rgba(255, 255, 255, 0.1)' : 'var(--background-color, rgba(255, 240, 246, 0.95))',
                          color: 'var(--primary-color, #ff4081)'
                        }
                      }}
                    >
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      anchorEl={menuAnchorEl}
                      open={Boolean(menuAnchorEl)}
                      onClose={handleMenuClose}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      PaperProps={{
                        sx: {
                          bgcolor: currentIsDark ? 'rgba(26, 20, 36, 0.96)' : 'var(--surface-color, rgba(255, 255, 255, 0.96))',
                          backdropFilter: 'blur(16px)',
                          color: 'var(--text-color, #1e293b)',
                          boxShadow: currentIsDark ? '0 12px 36px rgba(0,0,0,0.5)' : '0 12px 36px rgba(0, 0, 0, 0.08)',
                          borderRadius: '18px',
                          border: currentIsDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.15)',
                          minWidth: '160px',
                          p: 0.5
                        }
                      }}
                    >
                      <MenuItem
                        onClick={() => {
                          handleMenuClose();
                          if (onSignOut) onSignOut();
                        }}
                        sx={{
                          fontSize: '0.9rem',
                          fontWeight: 600,
                          borderRadius: '12px',
                          color: 'var(--text-color, #1e293b)',
                          '&:hover': {
                            bgcolor: currentIsDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)',
                            color: 'var(--primary-color, #ff4081)'
                          }
                        }}
                      >
                        Logout
                      </MenuItem>
                    </Menu>
                  </Box>
                </Box>
              )}

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                  mb: !isMobile ? 1.5 : 2
                }}
              >
                <TextField
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search chats..."
                  variant="outlined"
                  size="small"
                  sx={{
                    flex: 1,
                    minWidth: 0
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: activeIsChristmas ? '#b8860b' : 'var(--primary-color, #ff4081)', fontSize: 22 }} />
                      </InputAdornment>
                    ),
                    sx: {
                      borderRadius: '28px',
                      bgcolor: activeIsChristmas ? '#FFF9EE' : (currentIsDark ? 'rgba(255, 255, 255, 0.05)' : 'var(--surface-color, rgba(255, 255, 255, 0.95))'),
                      backdropFilter: 'blur(12px)',
                      color: activeIsChristmas ? '#1c1917' : 'var(--text-color, #1e293b)',
                      boxShadow: activeIsChristmas ? '0 2px 8px rgba(0,0,0,0.1)' : (currentIsDark ? '0 4px 16px rgba(0,0,0,0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)'),
                      transition: 'all 0.2s ease',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: activeIsChristmas ? 'rgba(230, 207, 155, 0.5)' : (currentIsDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(125, 125, 125, 0.2)'),
                        borderWidth: '1px'
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: activeIsChristmas ? '#d4af37' : 'var(--primary-color, #ff6595)'
                      },
                      '&.Mui-focused': {
                        boxShadow: activeIsChristmas ? '0 4px 12px rgba(0,0,0,0.15)' : (currentIsDark ? '0 6px 22px rgba(0,0,0,0.4)' : '0 6px 22px rgba(0, 0, 0, 0.1)')
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: activeIsChristmas ? '#d4af37' : 'var(--primary-color, #ff4081)',
                        borderWidth: '1.5px'
                      },
                      '& input::placeholder': {
                        color: activeIsChristmas ? '#8c7355' : (currentIsDark ? '#64748b' : '#94a3b8'),
                        fontWeight: 500,
                        opacity: 1
                      }
                    }
                  }}
                />

                {/* Contact Sync Button with Phone Icon & "Sync" */}
                <Tooltip title="Sync Contacts / Add Friends" arrow>
                  <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                    <Button
                      onClick={() => {
                        if (setContactSyncDialogOpen) {
                          setContactSyncDialogOpen(true);
                        }
                      }}
                      aria-label="sync contacts"
                      startIcon={<PhoneIcon sx={{ fontSize: { xs: 16, sm: 18 }, color: activeIsChristmas ? '#FFD700' : '#ffffff', transform: activeIsChristmas ? 'rotate(-10deg)' : 'none' }} />}
                      sx={{
                        height: 40,
                        px: { xs: 1.6, sm: 2.2 },
                        borderRadius: '24px',
                        textTransform: 'none',
                        fontWeight: 750,
                        fontSize: { xs: '0.84rem', sm: '0.9rem' },
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                        background: activeIsChristmas
                          ? 'linear-gradient(180deg, #1fb35d 0%, #0d7a3b 50%, #06401f 100%) !important'
                          : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%)) !important',
                        color: '#ffffff !important',
                        border: activeIsChristmas ? '1.5px solid rgba(190, 255, 215, 0.7)' : '1.5px solid rgba(255, 255, 255, 0.4)',
                        boxShadow: activeIsChristmas
                          ? '0 4px 14px rgba(0,0,0,0.35), inset 0 1px 2px rgba(255,255,255,0.35)'
                          : '0 4px 14px rgba(var(--primary-rgb, 240, 98, 146), 0.35), inset 0 1px 2px rgba(255,255,255,0.45)',
                        textShadow: activeIsChristmas ? '0 1px 2px rgba(0,0,0,0.35)' : '0 1px 2px rgba(0,0,0,0.2)',
                        transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        '&:hover': {
                          transform: 'translateY(-2px) scale(1.03)',
                          boxShadow: activeIsChristmas ? '0 6px 18px rgba(0,0,0,0.4)' : '0 6px 20px rgba(var(--primary-rgb, 240, 98, 146), 0.5)',
                          background: activeIsChristmas
                            ? 'linear-gradient(180deg, #2fc76d 0%, #109148 50%, #07502a 100%) !important'
                            : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%)) !important',
                          ...(activeIsChristmas ? {} : { filter: 'brightness(1.06)' })
                        },
                        '&:active': {
                          transform: 'scale(0.96)'
                        }
                      }}
                    >
                      Sync
                    </Button>
                    {activeIsChristmas && (
                      <HollySprig size={24} style={{ position: 'absolute', top: -10, right: -6, zIndex: 6 }} />
                    )}
                  </Box>
                </Tooltip>
              </Box>
            </>
          )}

          {/* Overall Top 3 Players — auto-sliding banner */}
          {top3Players.length > 0 && (() => {
            const RANK_MEDALS = ['🥇', '🥈', '🥉'];
            const RANK_LABELS = ['👑 Overall #1', '🥈 Runner-up', '🥉 Third Place'];
            const p = top3Players[bannerSlide] || top3Players[0];
            return (
              <Box sx={{ mb: !isMobile ? 1.5 : 2, position: 'relative' }}>
                {/* Slide track wrapper — clips the sliding content */}
                <Box sx={{ overflow: 'hidden', borderRadius: '18px', position: 'relative' }}>
                  <Box
                    role="button" tabIndex={0}
                    aria-label="Open global leaderboard"
                    onClick={() => { setHubInitialView('leaderboard'); setShowGameHub(true); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setHubInitialView('leaderboard'); setShowGameHub(true); } }}
                    key={bannerSlide}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1.2,
                      px: 1.4, py: 0.9, minHeight: 52,
                      borderRadius: '18px', cursor: 'pointer', userSelect: 'none',
                      position: 'relative', overflow: 'hidden',
                      background: activeIsChristmas
                        ? (bannerSlide === 0
                          ? 'linear-gradient(135deg,#8B1E1E 0%,#C41E1E 55%,#8B1E1E 100%)'
                          : bannerSlide === 1
                            ? 'linear-gradient(135deg,#6b2f00 0%,#9e4a0a 55%,#6b2f00 100%)'
                            : 'linear-gradient(135deg,#1a3a1a 0%,#2e6b2e 55%,#1a3a1a 100%)')
                        : (bannerSlide === 0
                          ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))'
                          : bannerSlide === 1
                            ? (currentIsDark
                              ? 'linear-gradient(135deg, rgba(var(--primary-rgb, 240, 98, 146), 0.34) 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.16) 100%)'
                              : 'linear-gradient(135deg, #ffffff 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.18) 50%, rgba(var(--primary-rgb, 240, 98, 146), 0.34) 100%)')
                            : (currentIsDark
                              ? 'linear-gradient(135deg, rgba(var(--primary-rgb, 240, 98, 146), 0.22) 0%, rgba(255, 255, 255, 0.06) 100%)'
                              : 'linear-gradient(135deg, var(--surface-color, #ffffff) 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.16) 100%)')),
                      color: activeIsChristmas ? '#fff' : (bannerSlide === 0 ? '#ffffff' : (currentIsDark ? '#ffffff' : 'var(--text-color, #2b1f26)')),
                      textShadow: !activeIsChristmas && bannerSlide === 0 ? '0 1px 2px rgba(0,0,0,0.16)' : 'none',
                      border: activeIsChristmas
                        ? (bannerSlide === 0 ? '1.5px solid rgba(255,215,0,0.75)' : bannerSlide === 1 ? '1.5px solid rgba(255,200,120,0.6)' : '1.5px solid rgba(100,220,100,0.5)')
                        : (bannerSlide === 0 ? '1.5px solid rgba(255,255,255,0.45)' : bannerSlide === 1 ? '1.5px solid rgba(var(--primary-rgb, 240, 98, 146), 0.45)' : '1.5px solid rgba(var(--primary-rgb, 240, 98, 146), 0.3)'),
                      boxShadow: activeIsChristmas
                        ? '0 4px 14px rgba(0,0,0,0.35)'
                        : (bannerSlide === 0 ? '0 4px 14px rgba(var(--primary-rgb, 240, 98, 146), 0.35)' : bannerSlide === 1 ? '0 4px 14px rgba(var(--primary-rgb, 240, 98, 146), 0.2)' : '0 4px 14px rgba(var(--primary-rgb, 240, 98, 146), 0.14)'),
                      transition: 'transform .2s ease, box-shadow .2s ease',
                      '&:hover': { transform: 'translateY(-1px) scale(1.01)' },
                      '&:active': { transform: 'scale(0.98)' },
                      animation: 'bannerFadeSlide 0.45s cubic-bezier(0.4,0,0.2,1) both',
                      '@keyframes bannerFadeSlide': {
                        '0%': { opacity: 0, transform: 'translateX(32px)' },
                        '100%': { opacity: 1, transform: 'translateX(0)' },
                      },
                      '&::after': { content: '""', position: 'absolute', top: 0, left: '-60%', width: '40%', height: '100%', background: 'linear-gradient(100deg,transparent,rgba(255,255,255,0.32),transparent)', transform: 'skewX(-20deg)', animation: 'topBannerShine 4.5s ease-in-out infinite', pointerEvents: 'none' },
                      '@keyframes topBannerShine': { '0%': { left: '-60%' }, '55%,100%': { left: '130%' } },
                      '@media (prefers-reduced-motion: reduce)': { '&::after': { animation: 'none', display: 'none' }, animation: 'none' },
                    }}
                  >
                    {/* Rank medal */}
                    <Box sx={{ fontSize: 24, lineHeight: 1, flexShrink: 0 }}>{RANK_MEDALS[bannerSlide]}</Box>

                    {/* Avatar */}
                    <Avatar
                      src={getProfileImageSrc(p.profilePic) || undefined}
                      sx={{
                        width: 34, height: 34, flexShrink: 0,
                        border: activeIsChristmas
                          ? (bannerSlide === 0 ? '2px solid #ffd700' : bannerSlide === 1 ? '2px solid #c0c0c0' : '2px solid #cd7f32')
                          : (bannerSlide === 0 ? '2px solid rgba(255,255,255,0.9)' : '2px solid rgba(var(--primary-rgb, 240, 98, 146), 0.7)'),
                      }}
                    >
                      {(p.username || '?').charAt(0).toUpperCase()}
                    </Avatar>

                    {/* Name + label */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '0.64rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.82, lineHeight: 1.1 }}>
                        {RANK_LABELS[bannerSlide]}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: '0.93rem', fontWeight: 800, lineHeight: 1.25 }}>
                        {p.username || 'Player'}
                      </Typography>
                    </Box>

                    {/* Stats */}
                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography sx={{ fontSize: '0.76rem', fontWeight: 800, lineHeight: 1.2 }}>
                        {p.wins > 0
                          ? `🏆 ${p.wins} ${p.wins === 1 ? 'win' : 'wins'}`
                          : `🎖 ${p.top3} top-3`}
                      </Typography>
                      <Typography sx={{ fontSize: '0.67rem', fontWeight: 600, opacity: 0.88, lineHeight: 1.2 }}>
                        {p.gameEmoji} {Number(p.bestScore).toLocaleString()}
                      </Typography>
                    </Box>

                    <Box sx={{ fontSize: 20, fontWeight: 900, opacity: 0.75, flexShrink: 0 }}>›</Box>
                  </Box>
                </Box>

                {/* Dot indicators (only when >1 player) */}
                {top3Players.length > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.6, mt: 0.6 }}>
                    {top3Players.map((_, i) => (
                      <Box
                        key={i}
                        onClick={() => { bannerSlideRef.current = i; setBannerSlide(i); startBannerTimer(top3Players); }}
                        sx={{
                          width: i === bannerSlide ? 18 : 6,
                          height: 6,
                          borderRadius: '3px',
                          cursor: 'pointer',
                          transition: 'width 0.3s ease, background 0.3s ease',
                          background: i === bannerSlide
                            ? (activeIsChristmas ? '#FFD700' : 'var(--primary-color, #f06292)')
                            : (activeIsChristmas ? 'rgba(255,215,0,0.35)' : (currentIsDark ? 'rgba(255,255,255,0.22)' : 'rgba(var(--primary-rgb, 240, 98, 146), 0.28)')),
                        }}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            );
          })()}

          {/* Daily mood row — hidden from chat list UI, logic preserved */}
          <Box sx={{ display: 'none' }}>
            <Yourmood
              user={user}
              dbFriends={dbFriends.filter((f) => f && !lockedSet.has(String(f._id)))}
              onlineUserIds={onlineUserIds}
              socket={socket}
              handleSelectUser={handleSelectUser}
              setReplyMetadata={setReplyMetadata}
              setMessage={setMessage}
              isMobile={isMobile}
            />
            <Divider
              sx={{
                my: 0.75,
                borderColor: currentIsDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.15)',
                opacity: 0.6
              }}
            />
          </Box>
          <Box sx={{
            flex: 1,
            overflowY: 'auto',
            pr: 0.5,
            pt: 0.5,
            '&::-webkit-scrollbar': {
              display: 'none'
            },
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            <List sx={{ pt: 0 }}>
              {(searchTerm ? filteredMembers : sortedMembers).map((member, index) => (
                <ListItem key={member._id || member.username || index} sx={{ mb: !isMobile ? 1 : 1.5 }} disablePadding>
                  <ListItemButton
                    onClick={() => handleItemClick(member)}
                    onMouseDown={(e) => handleStart(e, member)}
                    onTouchStart={(e) => handleStart(e, member)}
                    onMouseUp={handleCancel}
                    onMouseLeave={handleCancel}
                    onTouchEnd={handleCancel}
                    onTouchMove={handleCancel}
                    onContextMenu={(e) => e.preventDefault()}
                    sx={{
                      borderRadius: '22px',
                      px: !isMobile ? 1.75 : 2,
                      py: !isMobile ? 1.2 : 1.4,
                      bgcolor: selectedMemberIds.has(String(member._id))
                        ? (currentIsDark ? 'rgba(255, 255, 255, 0.12) !important' : 'rgba(125, 125, 125, 0.12) !important')
                        : (activeIsChristmas ? '#FFF9EE' : (currentIsDark ? 'rgba(255, 255, 255, 0.04)' : 'var(--surface-color, rgba(255, 255, 255, 0.92))')),
                      backdropFilter: 'blur(12px)',
                      border: selectedMemberIds.has(String(member._id))
                        ? '1.5px solid var(--primary-color, #ff4081)'
                        : (activeIsChristmas
                          ? '1px solid rgba(255, 255, 255, 0.85)'
                          : (currentIsDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)')),
                      boxShadow: selectedMemberIds.has(String(member._id))
                        ? '0 6px 20px rgba(0, 0, 0, 0.2), inset 0 1px 1px rgba(255,255,255,0.6)'
                        : (activeIsChristmas
                          ? '0 4px 14px rgba(0, 0, 0, 0.18)'
                          : '0 4px 16px rgba(0, 0, 0, 0.04)'),
                      '&:hover': {
                        bgcolor: activeIsChristmas
                          ? '#FFFDF5'
                          : (currentIsDark ? 'rgba(255, 255, 255, 0.07)' : 'var(--surface-color, rgba(255, 248, 251, 0.98))'),
                        transform: 'translateY(-2px)',
                        boxShadow: activeIsChristmas
                          ? '0 8px 24px rgba(0, 0, 0, 0.25)'
                          : '0 8px 24px rgba(0, 0, 0, 0.08)',
                        borderColor: activeIsChristmas ? '#d4af37' : 'var(--primary-color, #ff4081)'
                      },
                      '&:active': {
                        transform: 'scale(0.985)'
                      },
                      transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      width: '100%',
                      overflow: 'visible'
                    }}
                  >
                    {/* 🎄 Exact Christmas card decorations matching reference image */}
                    {activeIsChristmas && (() => {
                      const cardPattern = index % 9;
                      return (
                        <>
                          {/* Card 0: Pine branches on top-left and top-right */}
                          {cardPattern === 0 && (
                            <>
                              <PineBranch style={{ top: -6, left: -6 }} />
                              <PineBranch style={{ top: -6, right: -6, transform: 'scaleX(-1)' }} />
                            </>
                          )}
                          {/* Card 1 & 2: Hanging Gold Bauble on top-right */}
                          {(cardPattern === 1 || cardPattern === 2) && (
                            <HangingBauble color="#d4af37" style={{ top: -6, right: 14 }} />
                          )}
                          {/* Card 3: Pine branch on top-right */}
                          {cardPattern === 3 && (
                            <PineBranch style={{ top: -6, right: -6, transform: 'scaleX(-1)' }} />
                          )}
                          {/* Card 4: Hanging Green Bauble on top-right */}
                          {cardPattern === 4 && (
                            <HangingBauble color="#2e7d32" style={{ top: -6, right: 14 }} />
                          )}
                          {/* Card 5: Subtle Pine on top-left */}
                          {cardPattern === 5 && (
                            <PineBranch style={{ top: -6, left: -6 }} />
                          )}
                          {/* Card 6: Pine branches on all 4 corners (exact match to reference image) */}
                          {cardPattern === 6 && (
                            <>
                              <PineBranch style={{ top: -6, left: -6 }} />
                              <PineBranch style={{ bottom: -6, left: -6, transform: 'scaleY(-1)' }} />
                              <PineBranch style={{ top: -6, right: -6, transform: 'scaleX(-1)' }} />
                              <PineBranch style={{ bottom: -6, right: -6, transform: 'rotate(180deg)' }} />
                            </>
                          )}
                          {/* Card 7: Pine branch on top-left + Christmas Wreath on right */}
                          {cardPattern === 7 && (
                            <>
                              <PineBranch style={{ top: -6, left: -6 }} />
                              <ChristmasWreath size={44} style={{ right: 8, top: '50%', transform: 'translateY(-50%)' }} />
                            </>
                          )}
                          {/* Card 8: Mistletoe bow on top center + Hanging bauble */}
                          {cardPattern === 8 && (
                            <>
                              <MistletoeBow style={{ top: -10, left: '50%', transform: 'translateX(-50%)' }} />
                              <HangingBauble color="#2e7d32" style={{ bottom: -4, left: 16 }} />
                            </>
                          )}
                        </>
                      );
                    })()}
                    <ListItemAvatar>
                      <Box
                        sx={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (selectedMemberIds.size > 0) {
                            toggleSelectMember(member._id);
                          } else {
                            setQuickProfileUser(member);
                          }
                        }}
                      >
                        <Box
                          sx={{
                            p: '2.5px',
                            borderRadius: '50%',
                            background: activeIsChristmas
                              ? 'linear-gradient(135deg, #8B1E1E 0%, #a82424 100%)'
                              : (member.online
                                ? 'linear-gradient(135deg, #10b981 0%, #34d399 100%)'
                                : 'linear-gradient(135deg, rgba(255, 105, 145, 0.35) 0%, rgba(255, 182, 205, 0.15) 100%)'),
                            boxShadow: activeIsChristmas ? '0 2px 8px rgba(139, 30, 30, 0.35)' : '0 2px 8px rgba(0, 0, 0, 0.08)'
                          }}
                        >
                          <Avatar
                            src={getProfileImageSrc(member.profilePic || member.image) || undefined}
                            sx={{
                              width: !isMobile ? 42 : 48,
                              height: !isMobile ? 42 : 48,
                              bgcolor: (member?.isBot || member?._id === 'lovebot') ? 'transparent' : 'var(--primary-color, #ff4081)',
                              color: '#fff',
                              fontWeight: 'bold',
                              fontSize: !isMobile ? '1.1rem' : '1.3rem',
                              border: currentIsDark ? '2.5px solid #1a1424' : '2.5px solid #ffffff',
                              '& .MuiAvatar-img': (member?.isBot || member?._id === 'lovebot') ? {
                                objectPosition: 'center 35%',
                                transform: 'scale(1.25)'
                              } : {}
                            }}
                          >
                            {(member.username || member.name || '?')[0].toUpperCase()}
                          </Avatar>
                        </Box>
                        {/* 🎅 Santa hat on top of every profile ONLY in Christmas theme */}
                        {activeIsChristmas && <SantaHat size={!isMobile ? 30 : 34} />}
                        {/* Checkmark overlay if selected */}
                        {selectedMemberIds.has(String(member._id)) && (
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 2,
                              left: 2,
                              width: !isMobile ? 42 : 48,
                              height: !isMobile ? 42 : 48,
                              borderRadius: '50%',
                              bgcolor: 'var(--primary-color, rgba(255, 45, 108, 0.88))',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#fff',
                              zIndex: 2,
                              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.4)'
                            }}
                          >
                            <CheckIcon sx={{ fontSize: !isMobile ? 22 : 26, fontWeight: 'bold' }} />
                          </Box>
                        )}
                        {/* Status indicator: subtle checkmark circle in Christmas theme, dot in standard themes */}
                        {activeIsChristmas ? (
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 0,
                              right: 0,
                              width: !isMobile ? 15 : 17,
                              height: !isMobile ? 15 : 17,
                              borderRadius: '50%',
                              backgroundColor: member.online ? '#10b981' : '#cbd5e1',
                              border: '2px solid #FFF9EE',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              zIndex: 3
                            }}
                          >
                            <svg viewBox="0 0 16 16" width="9" height="9" fill="none">
                              <path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </Box>
                        ) : (
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 1,
                              right: 1,
                              width: !isMobile ? 13 : 15,
                              height: !isMobile ? 13 : 15,
                              borderRadius: '50%',
                              backgroundColor: member.online ? '#10b981' : '#cbd5e1',
                              border: currentIsDark ? '2.5px solid #1a1424' : '2.5px solid #ffffff',
                              boxShadow: member.online ? '0 0 6px rgba(16, 185, 129, 0.6)' : '0 1px 3px rgba(0,0,0,0.15)',
                              zIndex: 3
                            }}
                          />
                        )}
                      </Box>
                    </ListItemAvatar>
                    <ListItemText
                      disableTypography
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.98rem', color: activeIsChristmas ? '#111111' : 'var(--text-color, #1e293b)' }}>
                            {member.username || member.name}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '0.75rem',
                              color: member.online ? '#10b981' : (activeIsChristmas ? '#8B1E1E' : (currentIsDark ? '#64748b' : '#94a3b8')),
                              fontWeight: activeIsChristmas ? 700 : 600,
                              ml: 2,
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {member.online
                              ? '● Online'
                              : (activeIsChristmas
                                ? `✦ ${formatLastSeen(lastSeenTimes[member._id?.toString()], 'instagram')}`
                                : `● ${formatLastSeen(lastSeenTimes[member._id?.toString()], 'instagram')}`)}
                          </Typography>
                        </Box>
                      }
                      secondary={(() => {
                        const memberId = member._id ? String(member._id) : (member.id ? String(member.id) : '');
                        const memberMsgs = (messages && (messages[memberId] || (member._id && messages[member._id]) || (member.id && messages[member.id]))) || [];
                        const hasMsgs = memberMsgs.length > 0;
                        const memberUnread = (unread && (unread[memberId] || (member._id && unread[member._id]) || 0)) || 0;
                        const lastMsg = hasMsgs ? memberMsgs[memberMsgs.length - 1] : null;

                        return (
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              position: 'relative',
                              width: '100%',
                              mt: 0.5
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', maxWidth: '70%', overflow: 'hidden' }}>
                              {hasMsgs && lastMsg && (lastMsg.senderId === user?._id || lastMsg.sender === 'You') && (
                                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', mr: 0.5, flexShrink: 0 }}>
                                  {lastMsg.read ? (
                                    <svg width="15" height="10" viewBox="0 0 18 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 5.5L4.5 9L10 2" stroke="#34B7F1" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M6 5.5L9.5 9L17 1" stroke="#34B7F1" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  ) : (lastMsg.delivered || (!String(lastMsg.id).startsWith('temp') && /^[0-9a-fA-F]{24}$/.test(String(lastMsg.id || '')))) ? (
                                    <svg width="15" height="10" viewBox="0 0 18 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 5.5L4.5 9L10 2" stroke={currentIsDark ? '#94a3b8' : '#8e8e93'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M6 5.5L9.5 9L17 1" stroke={currentIsDark ? '#94a3b8' : '#8e8e93'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  ) : (
                                    <svg width="11" height="10" viewBox="0 0 12 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 5.5L4.5 9L11 1" stroke={currentIsDark ? '#94a3b8' : '#8e8e93'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  )}
                                </Box>
                              )}
                              {hasMsgs && lastMsg ? (
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: memberUnread > 0 ? 'var(--text-color, #1e293b)' : (currentIsDark ? '#94a3b8' : '#64748b'),
                                    fontWeight: memberUnread > 0 ? 600 : 400,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    fontSize: '0.86rem'
                                  }}
                                >
                                  {(() => {
                                    if (lastMsg.text) {
                                      if (lastMsg.text.startsWith('JUICY_GAME:')) {
                                        try {
                                          const jsonStr = lastMsg.text.indexOf('{') !== -1 ? lastMsg.text.slice(lastMsg.text.indexOf('{')) : lastMsg.text.substring(11);
                                          const gameData = JSON.parse(jsonStr);
                                          const gameType = gameData.gameType;
                                          const GAME_TITLES = {
                                            tictactoe: 'Tic Tac Toe 3D',
                                            fallingboxes: 'Falling Boxes 3D',
                                            memorygame: 'Memory Match 3D',
                                            highstriker: 'High Striker 3D',
                                            dotsandboxes: 'Dots & Boxes 3D',
                                            mathsquiz: 'Maths Quiz 3D',
                                            findthematch: 'Find The Match 3D',
                                            fruitcutting: 'Fruit Cutter',
                                            fluffyjump: 'Fluffy Jump',
                                            beerpong: 'Coffee Pong 3D',
                                            miniarchery: 'Mini Archery',
                                            pogobowling: 'Pogo Bowling 3D',
                                            minigolf: 'Mini Golf 3D',
                                            carrace: 'Car Race 3D',
                                            battleship: 'Battleship Sea 3D',
                                            watersort: 'Water Sort 3D',
                                            snakeladder: 'Krakens & Ships 3D',
                                            wordgame: 'Word Search 3D',
                                            spacebattle: 'Space Battle 3D',
                                            jumpchicken: 'Chicken Jumper 3D',
                                            whackamole: 'Whack A Mole 3D',
                                            drawandguess: 'Draw & Guess 3D',
                                            challengedraw: 'One Line Draw 3D',
                                            templerun: 'Temple Run 3D',
                                            tinyfishing: 'Tiny Fishing 3D',
                                            tetries: 'Tetris 3D',
                                            tetris: 'Tetris 3D',
                                            whoknowswhom: 'Who Knows Whom? 3D',
                                            redlight_greenlight: 'Red Light Green Light 3D',
                                            rps: 'Rock Paper Scissors 3D',
                                            truthordare: 'Truth or Dare 3D'
                                          };
                                          const gameName = GAME_TITLES[gameType] || 'Arcade Game 3D';
                                          return `🎮 ${gameName}`;
                                        } catch (e) {
                                          return '🎮 Game';
                                        }
                                      }
                                      return lastMsg.text;
                                    }
                                    if (lastMsg.image) return '📷 Photo';
                                    if (lastMsg.audio) return '🎵 Voice message';
                                    if (lastMsg.document) return '📄 Document';
                                    return 'Media';
                                  })()}
                                </Typography>
                              ) : (
                                <Typography variant="body2" sx={{ color: activeIsChristmas ? '#555555' : (currentIsDark ? '#64748b' : '#94a3b8'), fontSize: '0.84rem', fontStyle: member.about ? 'normal' : 'normal', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {member.about || 'No messages yet'}
                                </Typography>
                              )}
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                              {hasMsgs && lastMsg && (
                                <Typography sx={{ fontSize: '0.74rem', color: activeIsChristmas ? '#777777' : (currentIsDark ? '#64748b' : '#94a3b8'), fontWeight: 500, textAlign: 'right' }}>
                                  {lastMsg.timestamp}
                                </Typography>
                              )}
                              {/* Unread badge */}
                              {memberUnread > 0 && (
                                <Box
                                  sx={{
                                    background: activeIsChristmas
                                      ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)'
                                      : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))',
                                    color: activeIsChristmas ? '#165B33' : '#fff',
                                    borderRadius: '12px',
                                    px: 1.1,
                                    py: 0.2,
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    minWidth: 22,
                                    minHeight: 22,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    ml: 1,
                                    boxShadow: activeIsChristmas ? '0 3px 10px rgba(200,16,46,0.3)' : '0 3px 10px rgba(0, 0, 0, 0.2)'
                                  }}
                                >
                                  {memberUnread}
                                </Box>
                              )}
                            </Box>
                          </Box>
                        );
                      })()}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
        </Box>
      )}

      {/* Jerry Bot Mascot - Floating at the bottom right */}
      {bottomNav === 0 && showChatList && !selectedUser && !hideJerryBot && !showGameHub && (
        <Tooltip title="Chat with Jerry Bot ✨" placement="left" arrow>
          <Box
            ref={loveBotFabRef}
            component="button"
            type="button"
            aria-label="Chat with Jerry Bot"
            onClick={() => handleSelectUser(loveBotUser)}
            className="jerry-bot-floating-btn"
            sx={{
              position: 'absolute',
              bottom: isMobile ? 80 : 30,
              right: isMobile ? 20 : 30,
              width: isMobile ? 75 : 85,
              height: isMobile ? 75 : 85,
              bgcolor: 'transparent',
              background: 'none',
              border: 'none',
              outline: 'none',
              p: 0,
              m: 0,
              cursor: 'pointer',
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              WebkitTapHighlightColor: 'transparent',
              '&:focus': {
                outline: 'none'
              }
            }}
          >
            <img
              src={loveBotImg}
              alt="jerryBot"
              className="jerry-bot-img"
            />
          </Box>
        </Tooltip>
      )}

      {/* 🎮 Juicy Game Hub Toggle Icon - Assistive Ball (draggable, snaps to edge) */}
      {bottomNav === 0 && showChatList && !selectedUser && !hideJerryBot && !showGameHub && (() => {
        const def = getDefaultBallPos(isMobile);
        const posX = (ballPos && typeof ballPos.x === 'number') ? ballPos.x : def.x;
        const posY = (ballPos && typeof ballPos.y === 'number') ? ballPos.y : def.y;
        return (
          <Tooltip title="Juicy Arcade 🎮" placement="left" arrow disableTouchListener>
            <Box
              ref={ballRef}
              component="button"
              type="button"
              aria-label="Open Juicy Arcade"
              onPointerDown={onBallPointerDown}
              onPointerMove={onBallPointerMove}
              onPointerUp={onBallPointerUp}
              onPointerCancel={onBallPointerCancel}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!ballMoved.current) {
                  setShowGameHub(true);
                }
              }}
              sx={{
                position: 'fixed',
                left: posX,
                top: posY,
                width: BALL_SIZE,
                height: BALL_SIZE,
                borderRadius: '50%',
                bgcolor: 'transparent',
                background: 'transparent',
                border: 'none',
                boxShadow: 'none',
                outline: 'none',
                boxSizing: 'border-box',
                p: 0,
                m: 0,
                cursor: ballDragRef.current?.dragging ? 'grabbing' : 'grab',
                zIndex: 2000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                WebkitTapHighlightColor: 'transparent',
                touchAction: 'none',
                userSelect: 'none',
                transition: ballDragRef.current?.dragging ? 'none' : 'left 0.25s cubic-bezier(0.34,1.56,0.64,1), top 0.1s ease',
                '&:focus': { outline: 'none' },
                animation: ballDragRef.current?.dragging ? 'none' : 'gameIconFloat 3s ease-in-out infinite',
                '@keyframes gameIconFloat': {
                  '0%,100%': { transform: 'translateY(0) scale(1)' },
                  '50%': { transform: 'translateY(-6px) scale(1.06)' }
                }
              }}
            >
              <img
                src={juicyGameImg}
                alt="Juicy Arcade"
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  pointerEvents: 'none',
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))'
                }}
              />
            </Box>
          </Tooltip>
        );
      })()}

      {/* Juicy Game Hub Dialog */}
      {showGameHub && (
        <JuicyGameHub
          open={showGameHub}
          onClose={() => { setShowGameHub(false); setHubInitialView(''); }}
          user={user}
          isDarkTheme={currentIsDark}
          initialView={hubInitialView}
        />
      )}

      {/* Delete Chat Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="delete-chat-dialog-title"
        aria-describedby="delete-chat-dialog-description"
        PaperProps={{
          sx: {
            borderRadius: '24px',
            p: 1.5,
            bgcolor: currentIsDark ? 'rgba(26, 20, 36, 0.96)' : 'var(--surface-color, rgba(255, 255, 255, 0.96))',
            backdropFilter: 'blur(20px)',
            border: currentIsDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.2)',
            boxShadow: currentIsDark ? '0 16px 48px rgba(0, 0, 0, 0.5)' : '0 16px 48px rgba(0, 0, 0, 0.12)'
          }
        }}
      >
        <DialogTitle id="delete-chat-dialog-title" sx={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--text-color, #1e293b)' }}>
          Delete Selected Chats?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-chat-dialog-description" sx={{ color: currentIsDark ? '#94a3b8' : '#64748b' }}>
            Are you sure you want to delete the selected chat conversation(s)? This will clear all messages and remove them from your active chats.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{
              color: currentIsDark ? '#94a3b8' : '#64748b',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '12px',
              px: 2
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteChats}
            variant="contained"
            sx={{
              background: 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
              '&:hover': {
                opacity: 0.9,
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.35)'
              },
              fontWeight: 700,
              borderRadius: '12px',
              textTransform: 'none',
              px: 2.5
            }}
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ChatList;