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
import juicyGameImg from './Tuto/GameLogo.png';
import JuicyGameHub from './JuicyGameHub';
import { getProfileImageSrc } from './utils/imageUtils';

const loveBotUser = {
  _id: 'lovebot',
  username: 'jerry Bot ✨',
  name: 'jerry Bot',
  profilePic: loveBotImg,
  isBot: true,
  online: true
};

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
  hideJerryBot = false
}) => {
  const loveBotFabRef = useRef(null);
  const [showGameHub, setShowGameHub] = useState(false);

  // ── Assistive ball drag state ──────────────────────────────────────────────
  const BALL_SIZE = 50; // px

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

  useEffect(() => {
    const handleThemeChanged = () => {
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
            setCurrentIsDark((r * 299 + g * 587 + b * 114) / 1000 < 128);
            return;
          }
          const id = (parsed.id || '').toLowerCase();
          setCurrentIsDark(id.includes('dark') || id.includes('black') || id.includes('midnight') || id.includes('night'));
        }
      } catch (e) { }
    };
    window.addEventListener('themeChanged', handleThemeChanged);
    return () => window.removeEventListener('themeChanged', handleThemeChanged);
  }, []);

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
            background: currentIsDark ? '#120f17' : 'var(--background-color, #fff7f9)',
            p: !isMobile ? 1.5 : 2,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            overflow: 'hidden',
            boxShadow: currentIsDark ? 'none' : '0px 4px 20px rgba(0, 0, 0, 0.04)',
            borderRight: currentIsDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)'
          }}
        >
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
                  borderBottom: currentIsDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)'
                }}>
                  <Box
                    component="img"
                    src={logoImage}
                    alt="Juicy"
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
                      height: !isMobile ? 38 : 48,
                      width: 'auto',
                      display: 'block',
                      cursor: 'pointer',
                      transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      '&:hover': {
                        transform: 'scale(1.05)',
                        filter: 'drop-shadow(0 4px 12px rgba(255, 64, 129, 0.35))'
                      },
                      '&:active': {
                        transform: 'scale(0.95)'
                      }
                    }}
                  />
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
                        <SearchIcon sx={{ color: 'var(--primary-color, #ff4081)', fontSize: 22 }} />
                      </InputAdornment>
                    ),
                    sx: {
                      borderRadius: '28px',
                      bgcolor: currentIsDark ? 'rgba(255, 255, 255, 0.05)' : 'var(--surface-color, rgba(255, 255, 255, 0.95))',
                      backdropFilter: 'blur(12px)',
                      color: 'var(--text-color, #1e293b)',
                      boxShadow: currentIsDark ? '0 4px 16px rgba(0,0,0,0.25)' : '0 4px 16px rgba(0, 0, 0, 0.04)',
                      transition: 'all 0.2s ease',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: currentIsDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(125, 125, 125, 0.2)',
                        borderWidth: '1.5px'
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'var(--primary-color, #ff6595)'
                      },
                      '&.Mui-focused': {
                        boxShadow: currentIsDark ? '0 6px 22px rgba(0,0,0,0.4)' : '0 6px 22px rgba(0, 0, 0, 0.1)'
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'var(--primary-color, #ff4081)',
                        borderWidth: '1.5px'
                      },
                      '& input::placeholder': {
                        color: currentIsDark ? '#64748b' : '#94a3b8',
                        fontWeight: 500,
                        opacity: 1
                      }
                    }
                  }}
                />

                {/* Contact Sync Button with Phone Icon & "Sync" */}
                <Tooltip title="Sync Contacts / Add Friends" arrow>
                  <Button
                    onClick={() => {
                      if (setContactSyncDialogOpen) {
                        setContactSyncDialogOpen(true);
                      }
                    }}
                    aria-label="sync contacts"
                    startIcon={<PhoneIcon sx={{ fontSize: { xs: 16, sm: 18 }, color: '#ffffff' }} />}
                    sx={{
                      height: 40,
                      px: { xs: 1.5, sm: 2 },
                      borderRadius: '24px',
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: { xs: '0.82rem', sm: '0.88rem' },
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      background: 'var(--primary-gradient, linear-gradient(135deg, #ff6595 0%, #ff2d6c 100%))',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.35)',
                      boxShadow: '0 4px 14px rgba(255, 45, 108, 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                      transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      '&:hover': {
                        transform: 'translateY(-2px) scale(1.03)',
                        boxShadow: '0 6px 18px rgba(255, 45, 108, 0.4)',
                        background: 'var(--primary-gradient, linear-gradient(135deg, #ff5085 0%, #eb1a5b 100%))'
                      },
                      '&:active': {
                        transform: 'scale(0.96)'
                      }
                    }}
                  >
                    Sync
                  </Button>
                </Tooltip>
              </Box>
            </>
          )}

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
                        : (currentIsDark ? 'rgba(255, 255, 255, 0.04)' : 'var(--surface-color, rgba(255, 255, 255, 0.92))'),
                      backdropFilter: 'blur(12px)',
                      border: selectedMemberIds.has(String(member._id))
                        ? '1.5px solid var(--primary-color, #ff4081)'
                        : (currentIsDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)'),
                      boxShadow: selectedMemberIds.has(String(member._id))
                        ? '0 6px 20px rgba(0, 0, 0, 0.2), inset 0 1px 1px rgba(255,255,255,0.6)'
                        : '0 4px 16px rgba(0, 0, 0, 0.04)',
                      '&:hover': {
                        bgcolor: currentIsDark ? 'rgba(255, 255, 255, 0.07)' : 'var(--surface-color, rgba(255, 248, 251, 0.98))',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
                        borderColor: 'var(--primary-color, #ff4081)'
                      },
                      '&:active': {
                        transform: 'scale(0.985)'
                      },
                      transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      width: '100%'
                    }}
                  >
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
                            background: member.online
                              ? 'linear-gradient(135deg, #10b981 0%, #34d399 100%)'
                              : 'linear-gradient(135deg, rgba(255, 105, 145, 0.35) 0%, rgba(255, 182, 205, 0.15) 100%)',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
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
                              border: currentIsDark ? '2px solid #1a1424' : '2px solid #ffffff',
                              '& .MuiAvatar-img': (member?.isBot || member?._id === 'lovebot') ? {
                                objectPosition: 'center 35%',
                                transform: 'scale(1.25)'
                              } : {}
                            }}
                          >
                            {(member.username || member.name || '?')[0].toUpperCase()}
                          </Avatar>
                        </Box>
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
                        {/* Online/Offline status indicator dot */}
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
                      </Box>
                    </ListItemAvatar>
                    <ListItemText
                      disableTypography
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-color, #1e293b)' }}>
                            {member.username || member.name}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '0.75rem',
                              color: member.online ? '#10b981' : (currentIsDark ? '#64748b' : '#94a3b8'),
                              fontWeight: 600,
                              ml: 2
                            }}
                          >
                            {member.online
                              ? '● Online'
                              : `● ${formatLastSeen(lastSeenTimes[member._id?.toString()], 'instagram')}`}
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
                                <Typography variant="body2" sx={{ color: currentIsDark ? '#64748b' : '#94a3b8', fontSize: '0.84rem', fontStyle: member.about ? 'normal' : 'italic', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {member.about || 'No messages yet'}
                                </Typography>
                              )}
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                              {hasMsgs && lastMsg && (
                                <Typography sx={{ fontSize: '0.74rem', color: currentIsDark ? '#64748b' : '#94a3b8', fontWeight: 500, textAlign: 'right' }}>
                                  {lastMsg.timestamp}
                                </Typography>
                              )}
                              {/* Unread badge */}
                              {memberUnread > 0 && (
                                <Box
                                  sx={{
                                    background: 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))',
                                    color: '#fff',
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
                                    boxShadow: '0 3px 10px rgba(0, 0, 0, 0.2)'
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
                background: 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #e52e71 100%))',
                border: '2px solid rgba(255, 255, 255, 0.95)',
                boxShadow: currentIsDark
                  ? '0 4px 18px rgba(var(--primary-rgb, 229, 46, 113), 0.6), 0 0 0 1px rgba(255, 255, 255, 0.2)'
                  : '0 4px 16px rgba(var(--primary-rgb, 229, 46, 113), 0.45), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                outline: 'none',
                boxSizing: 'border-box',
                p: '2px',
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
          onClose={() => setShowGameHub(false)}
          user={user}
          isDarkTheme={currentIsDark}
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