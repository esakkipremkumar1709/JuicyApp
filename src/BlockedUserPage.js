import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Button,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  Snackbar,
  Alert
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';
import { useNavigate, useLocation } from 'react-router-dom';
import API_BASE_URL from './config/apiConfig';
import {
  initOfflineDb,
  getBlockedUsersLocally,
  saveBlockedUsersLocally,
  removeBlockedUserLocally
} from './db/offlineDb';
import { getProfileImageSrc } from './utils/imageUtils';

// Santa Hat for Christmas Theme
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
      animation: 'santaHatSway 2.8s ease-in-out infinite',
      '@keyframes santaHatSway': {
        '0%, 100%': { transform: 'translateX(-38%) rotate(14deg)' },
        '25%': { transform: 'translateX(-38%) rotate(8deg) translateY(-1px)' },
        '50%': { transform: 'translateX(-38%) rotate(17deg)' },
        '75%': { transform: 'translateX(-38%) rotate(11deg) translateY(-1px)' }
      },
      '& .santa-pom': {
        transformBox: 'fill-box',
        transformOrigin: 'center',
        animation: 'santaPomBounce 1.4s ease-in-out infinite'
      },
      '@keyframes santaPomBounce': {
        '0%, 100%': { transform: 'translateY(0) scale(1)' },
        '50%': { transform: 'translateY(2.5px) scale(1.12)' }
      },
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

const BlockedUsersPage = () => {
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();
  const location = useLocation();

  const readIsChristmas = () => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        const id = (parsed.id || '').toLowerCase();
        return id.includes('christmas') || id.includes('xmas');
      }
    } catch (e) { }
    return false;
  };

  const [isChristmasTheme, setIsChristmasTheme] = useState(readIsChristmas);

  // Deduplicate by userId to avoid React duplicate-key warnings
  const deduplicateBlocked = (list) => {
    const seen = new Set();
    return list.filter(u => {
      const id = String(u.userId || u._id || u.id || '');
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  };

  // Instant synchronous initial load from cache
  const [blockedUsers, setBlockedUsers] = useState(() => {
    if (!userId) return [];
    try {
      const cached = localStorage.getItem(`juicy_cached_blocked_${userId}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) { }
    return [];
  });

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [currentIsDark, setCurrentIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        const bgCol = parsed?.colors?.background;
        if (bgCol && bgCol.startsWith('#')) {
          const hex = bgCol.replace('#', '').trim();
          const r = parseInt(hex.substring(0, 2), 16);
          const g = parseInt(hex.substring(2, 4), 16);
          const b = parseInt(hex.substring(4, 6), 16);
          return (r * 299 + g * 587 + b * 114) / 1000 < 128;
        }
      }
    } catch (e) { }
    return false;
  });

  useEffect(() => {
    const handleThemeChange = () => {
      setIsChristmasTheme(readIsChristmas());
      try {
        const saved = localStorage.getItem('appTheme');
        if (saved) {
          const parsed = JSON.parse(saved);
          const bgCol = parsed?.colors?.background;
          if (bgCol && bgCol.startsWith('#')) {
            const hex = bgCol.replace('#', '').trim();
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            setCurrentIsDark((r * 299 + g * 587 + b * 114) / 1000 < 128);
          }
        }
      } catch (e) { }
    };
    window.addEventListener('themeChanged', handleThemeChange);
    window.addEventListener('storage', handleThemeChange);
    return () => {
      window.removeEventListener('themeChanged', handleThemeChange);
      window.removeEventListener('storage', handleThemeChange);
    };
  }, []);

  // Merge newly blocked user from navigation state immediately
  useEffect(() => {
    const newlyBlocked = location.state?.newlyBlocked;
    if (!newlyBlocked) return;
    setBlockedUsers(prev => {
      const merged = [newlyBlocked, ...prev];
      return deduplicateBlocked(merged);
    });
    // Clear state so back-navigation doesn't re-add
    window.history.replaceState({}, '');
  }, [location.state]);

  // Load from SQLite and sync with server in background
  useEffect(() => {
    if (!userId) return;

    let isMounted = true;

    // 1. Fast SQLite local database read
    const loadFromSqlite = async () => {
      try {
        await initOfflineDb();
        const sqliteBlocked = await getBlockedUsersLocally(userId);
        if (isMounted && Array.isArray(sqliteBlocked)) {
          if (sqliteBlocked.length > 0) {
            setBlockedUsers(prev => {
              // Merge SQLite data but keep any newlyBlocked entry already in state
              const merged = [...prev, ...sqliteBlocked];
              return deduplicateBlocked(merged);
            });
          }
        }
      } catch (err) {
        console.warn('SQLite blocked users load notice:', err);
      }
    };

    loadFromSqlite();

    // 2. Background server fetch
    fetch(`${API_BASE_URL}/api/user/${userId}/blocked`)
      .then(res => res.json())
      .then(async data => {
        if (!isMounted) return;
        if (Array.isArray(data)) {
          // Server is source of truth — deduplicate and replace
          setBlockedUsers(deduplicateBlocked(data));
          await saveBlockedUsersLocally(userId, data);
        }
      })
      .catch(err => {
        console.warn('Network blocked users fetch notice (using SQLite offline data):', err);
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const handleUnblockClick = (user) => {
    setSelectedUser(user);
    setConfirmOpen(true);
  };

  // Optimistic Offline-First Unblock
  const handleUnblockConfirm = async () => {
    if (!selectedUser) return;
    const targetUserId = selectedUser.userId || selectedUser._id || selectedUser.id;
    const targetUsername = selectedUser.username || selectedUser.name || 'User';

    // 1. Optimistically update local React state (0ms latency)
    setBlockedUsers(prev => prev.filter(u => String(u.userId || u._id || u.id) !== String(targetUserId)));
    setConfirmOpen(false);
    setSelectedUser(null);
    setSnackbar({ open: true, message: `${targetUsername} unblocked successfully`, severity: 'success' });

    // 2. Persist update to SQLite database & localStorage
    await removeBlockedUserLocally(userId, targetUserId);

    // 3. Sync to backend API in background
    try {
      await fetch(`${API_BASE_URL}/api/user/${userId}/unblock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unblockUserId: targetUserId }),
      });
    } catch (err) {
      console.warn('Background unblock sync notice (updated in SQLite):', err);
    }
  };

  const handleUnblockCancel = () => {
    setConfirmOpen(false);
    setSelectedUser(null);
  };

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        bgcolor: isChristmasTheme ? '#8C1010' : 'var(--background-color, #fff5f8)',
        background: isChristmasTheme
          ? `radial-gradient(2px 2px at 30px 40px, rgba(255,255,255,0.65), transparent),
             radial-gradient(2px 2px at 110px 120px, rgba(255,215,0,0.55), transparent),
             radial-gradient(1.5px 1.5px at 190px 60px, rgba(255,255,255,0.65), transparent),
             radial-gradient(2px 2px at 260px 180px, rgba(255,255,255,0.5), transparent),
             radial-gradient(1.5px 1.5px at 320px 90px, rgba(255,215,0,0.55), transparent),
             linear-gradient(180deg, #A81818 0%, #8C1010 100%)`
          : 'var(--background-color, linear-gradient(180deg, #fff5f8 0%, #fdf0f5 40%, #fbebf1 100%))',
        backgroundSize: isChristmasTheme ? '340px 240px, 340px 240px, 340px 240px, 340px 240px, 340px 240px, 100% 100%' : 'auto',
        color: isChristmasTheme ? '#FAF3E6' : 'var(--text-color, #2b1736)',
        position: 'relative',
        overflowX: 'hidden',
        pb: 6
      }}
    >
      {/* 🎄 Christmas Floating Sparkles */}
      {isChristmasTheme && (
        <Box sx={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
          {['❄', '✦', '❅', '✧', '❆', '✦', '❄', '✧'].map((s, i) => (
            <Box
              key={i}
              component="span"
              sx={{
                position: 'absolute',
                left: `${8 + i * 12}%`,
                top: `${6 + (i % 4) * 24}%`,
                fontSize: `${11 + (i % 3) * 4}px`,
                color: 'rgba(255,255,255,0.22)',
                userSelect: 'none'
              }}
            >
              {s}
            </Box>
          ))}
        </Box>
      )}

      {/* Subtle Ambient Decorative Glowing Spheres */}
      <Box
        sx={{
          position: 'fixed',
          top: '-80px',
          right: '-60px',
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(var(--primary-rgb, 240, 98, 146), 0.18) 0%, rgba(255, 192, 203, 0) 70%)',
          pointerEvents: 'none',
          zIndex: 0,
          filter: 'blur(30px)',
          display: isChristmasTheme ? 'none' : 'block'
        }}
      />
      <Box
        sx={{
          position: 'fixed',
          bottom: '10%',
          left: '-80px',
          width: 240,
          height: 240,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(var(--primary-rgb, 240, 98, 146), 0.14) 0%, rgba(255, 192, 203, 0) 70%)',
          pointerEvents: 'none',
          zIndex: 0,
          filter: 'blur(30px)',
          display: isChristmasTheme ? 'none' : 'block'
        }}
      />


      {/* Main Responsive Content Container */}
      <Box
        sx={{
          maxWidth: 600,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          pt: 2,
          position: 'relative',
          zIndex: 1
        }}
      >
        {/* Elevated 3D Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 3,
            pt: 1,
            pb: 1
          }}
        >
          <IconButton
            onClick={() => navigate('/chat?tab=settings')}
            sx={{
              mr: 2,
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: isChristmasTheme
                ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                : (currentIsDark ? 'rgba(255, 255, 255, 0.1)' : 'var(--surface-color, linear-gradient(145deg, #ffffff, #ffeef4))'),
              boxShadow: isChristmasTheme
                ? '0 6px 16px -2px rgba(139, 30, 30, 0.35)'
                : '0 6px 16px -2px rgba(var(--primary-rgb, 240, 98, 146), 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 2px rgba(240, 98, 146, 0.1)',
              border: isChristmasTheme ? '2px solid #8B1E1E !important' : '1px solid rgba(255, 255, 255, 0.3)',
              color: isChristmasTheme ? '#8B1E1E !important' : 'var(--primary-color, #f06292)',
              transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
              '&:hover': {
                transform: 'scale(1.06)',
                background: isChristmasTheme
                  ? 'radial-gradient(circle at 35% 35%, #ffffff 0%, #ecd366 45%, #c5971a 100%) !important'
                  : (currentIsDark ? 'rgba(255, 255, 255, 0.18)' : 'var(--surface-color, linear-gradient(145deg, #ffffff, #ffe4ee))'),
                boxShadow: isChristmasTheme ? '0 8px 20px -2px rgba(139, 30, 30, 0.45)' : '0 8px 20px -2px rgba(var(--primary-rgb, 240, 98, 146), 0.32)'
              },
              '&:active': {
                transform: 'scale(0.92)'
              }
            }}
          >
            <ArrowBackIcon sx={{ fontSize: 22, color: isChristmasTheme ? '#8B1E1E' : 'inherit' }} />
          </IconButton>

          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.25rem', sm: '1.35rem' },
                letterSpacing: '-0.02em',
                color: isChristmasTheme ? '#FAF3E6' : 'var(--text-color, #2b1736)',
                lineHeight: 1.2
              }}
            >
              Blocked Users
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: isChristmasTheme ? 'rgba(250, 243, 230, 0.85)' : (currentIsDark ? 'rgba(255, 255, 255, 0.6)' : '#8b738e'),
                fontWeight: 600,
                fontSize: '0.78rem'
              }}
            >
              {blockedUsers.length === 1 ? '1 user blocked' : `${blockedUsers.length} users blocked`}
            </Typography>
          </Box>
        </Box>

        {/* User List or Empty State */}
        {blockedUsers.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              py: { xs: 8, sm: 10 },
              px: 3,
              borderRadius: '28px',
              background: isChristmasTheme
                ? '#FAF3E6'
                : (currentIsDark ? 'rgba(30, 24, 42, 0.85)' : 'var(--surface-color, linear-gradient(145deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 245, 248, 0.68) 100%))'),
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: isChristmasTheme
                ? '1.5px solid #8B1E1E'
                : (currentIsDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1.5px solid rgba(255, 255, 255, 0.9)'),
              boxShadow: isChristmasTheme
                ? '0 12px 32px -8px rgba(0, 0, 0, 0.28)'
                : '0 12px 32px -8px rgba(var(--primary-rgb, 240, 98, 146), 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
              mt: 2
            }}
          >
            {/* Glossy 3D Shield Illustration */}
            <Box
              sx={{
                position: 'relative',
                width: 110,
                height: 110,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2.5
              }}
            >
              {/* Soft Circular Glow */}
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: isChristmasTheme
                    ? 'radial-gradient(circle, rgba(223, 183, 85, 0.3) 0%, rgba(250, 243, 230, 0) 70%)'
                    : 'radial-gradient(circle, rgba(var(--primary-rgb, 240, 98, 146), 0.22) 0%, rgba(255, 240, 245, 0) 70%)',
                  animation: 'juicyShieldPulse 3s infinite ease-in-out',
                  '@keyframes juicyShieldPulse': {
                    '0%': { transform: 'scale(0.95)', opacity: 0.7 },
                    '50%': { transform: 'scale(1.1)', opacity: 1 },
                    '100%': { transform: 'scale(0.95)', opacity: 0.7 }
                  }
                }}
              />
              {/* 3D Shield Badge Container */}
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '26px',
                  background: isChristmasTheme
                    ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%)'
                    : (currentIsDark ? 'rgba(45, 36, 62, 0.9)' : 'linear-gradient(145deg, #ffffff 0%, #ffeaf1 100%)'),
                  boxShadow: isChristmasTheme
                    ? '0 12px 28px -4px rgba(139, 30, 30, 0.35)'
                    : '0 12px 28px -4px rgba(var(--primary-rgb, 240, 98, 146), 0.28), inset 0 2px 3px rgba(255, 255, 255, 0.95), inset 0 -2px 4px rgba(240, 98, 146, 0.15)',
                  border: isChristmasTheme ? '2px solid #8B1E1E' : '1.5px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 1
                }}
              >
                <ShieldRoundedIcon
                  sx={{
                    fontSize: 44,
                    color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #f06292)',
                    filter: isChristmasTheme ? 'drop-shadow(0 2px 4px rgba(139, 30, 30, 0.3))' : 'drop-shadow(0 4px 8px rgba(var(--primary-rgb, 240, 98, 146), 0.35))'
                  }}
                />
              </Box>
            </Box>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.25rem', sm: '1.35rem' },
                color: isChristmasTheme ? '#8B1E1E' : 'var(--text-color, #2b1736)',
                letterSpacing: '-0.01em',
                mb: 1
              }}
            >
              No blocked users
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: isChristmasTheme ? '#734B4B' : (currentIsDark ? 'rgba(255, 255, 255, 0.65)' : '#7a677d'),
                maxWidth: 280,
                lineHeight: 1.5,
                fontWeight: 500,
                fontSize: '0.92rem'
              }}
            >
              You haven't blocked anyone yet.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {blockedUsers.map(u => {
              const itemKey = u.userId || u._id || u.id;
              return (
                <Box
                  key={itemKey}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: { xs: 2, sm: 2.25 },
                    borderRadius: '26px',
                    background: isChristmasTheme
                      ? '#FAF3E6'
                      : (currentIsDark ? 'rgba(35, 28, 48, 0.9)' : 'var(--surface-color, linear-gradient(135deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 245, 249, 0.85) 100%))'),
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: isChristmasTheme
                      ? '1.5px solid #8B1E1E'
                      : (currentIsDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1.5px solid rgba(255, 255, 255, 0.92)'),
                    boxShadow: isChristmasTheme
                      ? '0 6px 18px rgba(0, 0, 0, 0.16)'
                      : '0 10px 24px -6px rgba(var(--primary-rgb, 240, 98, 146), 0.12), 0 4px 10px rgba(0, 0, 0, 0.02), inset 0 1px 1px rgba(255, 255, 255, 1)',
                    transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: isChristmasTheme
                        ? '0 10px 24px rgba(0, 0, 0, 0.22)'
                        : '0 14px 28px -6px rgba(var(--primary-rgb, 240, 98, 146), 0.2), 0 6px 14px rgba(0, 0, 0, 0.03)',
                      background: isChristmasTheme
                        ? '#FFF9EE'
                        : (currentIsDark ? 'rgba(45, 36, 62, 0.95)' : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 242, 247, 0.92) 100%)')
                    }
                  }}
                >
                  {/* Left: Avatar with 3D blocked badge + user info */}
                  <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, mr: 1.5 }}>
                    <Box sx={{ position: 'relative', mr: 2, flexShrink: 0 }}>
                      {isChristmasTheme && <SantaHat size={28} />}
                      <Avatar
                        src={getProfileImageSrc(u.profilePic || u.profileImage)}
                        sx={{
                          width: 52,
                          height: 52,
                          borderRadius: '18px',
                          border: isChristmasTheme ? '2px solid #8B1E1E' : '2.5px solid #ffffff',
                          boxShadow: isChristmasTheme
                            ? '0 6px 14px rgba(139, 30, 30, 0.3)'
                            : '0 8px 18px -3px rgba(var(--primary-rgb, 240, 98, 146), 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.8)',
                          background: isChristmasTheme
                            ? 'linear-gradient(135deg, #A81818 0%, #8C1010 100%)'
                            : 'var(--primary-gradient, linear-gradient(135deg, #f06292 0%, #ec407a 100%))',
                          fontWeight: 700,
                          fontSize: '1.15rem',
                          color: '#ffffff',
                          transition: 'transform 0.3s ease',
                          '&:hover': {
                            transform: 'scale(1.05)'
                          }
                        }}
                      >
                        {(u.username?.[0] || u.name?.[0] || '?').toUpperCase()}
                      </Avatar>
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: -3,
                          right: -3,
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          bgcolor: isChristmasTheme ? '#8B1E1E' : '#ff3366',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: isChristmasTheme ? '0 2px 6px rgba(139, 30, 30, 0.5)' : '0 2px 6px rgba(255, 51, 102, 0.45), inset 0 1px 1px rgba(255, 255, 255, 0.6)',
                          border: isChristmasTheme ? '2px solid #FAF3E6' : '2px solid #ffffff'
                        }}
                      >
                        <BlockRoundedIcon sx={{ fontSize: 13, color: '#ffffff' }} />
                      </Box>
                    </Box>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        noWrap
                        sx={{
                          fontWeight: 700,
                          fontSize: '1.02rem',
                          color: isChristmasTheme ? '#1a1a1a' : 'var(--text-color, #2b1736)',
                          lineHeight: 1.3
                        }}
                      >
                        {u.username || u.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: isChristmasTheme ? '#8B1E1E' : (currentIsDark ? 'rgba(255, 255, 255, 0.5)' : '#9e859e'),
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}
                      >
                        Blocked
                      </Typography>
                    </Box>
                  </Box>

                  {/* Right: Unblock Button */}
                  <Button
                    variant="contained"
                    onClick={() => handleUnblockClick(u)}
                    sx={{
                      borderRadius: '24px',
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      px: { xs: 2.2, sm: 2.8 },
                      py: 0.85,
                      flexShrink: 0,
                      color: isChristmasTheme ? '#8B1E1E !important' : '#ffffff',
                      background: isChristmasTheme
                        ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                        : 'linear-gradient(145deg, #10b981 0%, #059669 100%)',
                      boxShadow: isChristmasTheme
                        ? '0 4px 14px rgba(139, 30, 30, 0.28)'
                        : '0 6px 16px -2px rgba(16, 185, 129, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.45), inset 0 -1px 2px rgba(0, 0, 0, 0.15)',
                      border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : '1px solid rgba(255, 255, 255, 0.3)',
                      transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      '&:hover': {
                        background: isChristmasTheme
                          ? 'radial-gradient(circle at 35% 35%, #ffffff 0%, #ecd366 45%, #c5971a 100%) !important'
                          : 'linear-gradient(145deg, #34d399 0%, #059669 100%)',
                        boxShadow: isChristmasTheme
                          ? '0 6px 18px rgba(139, 30, 30, 0.4)'
                          : '0 8px 20px -2px rgba(16, 185, 129, 0.55)',
                        transform: 'scale(1.04)'
                      },
                      '&:active': {
                        transform: 'scale(0.96)',
                        boxShadow: '0 3px 8px rgba(16, 185, 129, 0.35)'
                      }
                    }}
                  >
                    Unblock
                  </Button>
                </Box>
              );
            })}
          </Box>
        )}

        {/* Confirmation Dialog */}
        <Dialog
          open={confirmOpen}
          onClose={handleUnblockCancel}
          PaperProps={{
            sx: {
              borderRadius: '28px',
              background: isChristmasTheme
                ? '#FAF3E6'
                : (currentIsDark ? 'rgba(26, 20, 36, 0.96)' : 'var(--surface-color, linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 245, 249, 0.92) 100%))'),
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              boxShadow: isChristmasTheme
                ? '0 24px 48px rgba(0, 0, 0, 0.35)'
                : '0 24px 48px -8px rgba(var(--primary-rgb, 240, 98, 146), 0.28), 0 12px 24px rgba(0, 0, 0, 0.06), inset 0 1px 2px rgba(255, 255, 255, 1)',
              border: isChristmasTheme
                ? '2px solid #8B1E1E'
                : (currentIsDark ? '1px solid rgba(255, 255, 255, 0.15)' : '1.5px solid rgba(255, 255, 255, 0.95)'),
              p: { xs: 2.5, sm: 3 },
              maxWidth: 380,
              mx: 2
            }
          }}
        >
          <DialogContent sx={{ p: 0, textAlign: 'center' }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                mx: 'auto',
                mb: 2,
                background: isChristmasTheme
                  ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%)'
                  : (currentIsDark ? 'rgba(45, 36, 62, 0.9)' : 'linear-gradient(145deg, #ffffff, #ffeaf1)'),
                boxShadow: isChristmasTheme
                  ? '0 6px 14px rgba(139, 30, 30, 0.25)'
                  : '0 8px 18px -2px rgba(var(--primary-rgb, 240, 98, 146), 0.22), inset 0 1px 1px #ffffff',
                border: isChristmasTheme ? '1.5px solid #8B1E1E' : '1.5px solid rgba(255, 255, 255, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <BlockRoundedIcon sx={{ fontSize: 26, color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #f06292)' }} />
            </Box>
            <DialogContentText
              sx={{
                color: isChristmasTheme ? '#2b1736' : 'var(--text-color, #2b1736)',
                fontSize: '1.02rem',
                lineHeight: 1.5,
                fontWeight: 500
              }}
            >
              Are you sure you want to unblock <Box component="span" sx={{ fontWeight: 800, color: isChristmasTheme ? '#8B1E1E' : '#ff3366' }}>{selectedUser?.username || selectedUser?.name}</Box>?
            </DialogContentText>
          </DialogContent>
          <DialogActions
            sx={{
              p: 0,
              mt: 3,
              display: 'flex',
              gap: 1.5,
              justifyContent: 'center'
            }}
          >
            <Button
              onClick={handleUnblockCancel}
              sx={{
                flex: 1,
                borderRadius: '22px',
                py: 1,
                background: isChristmasTheme ? 'rgba(139, 30, 30, 0.08)' : 'rgba(240, 98, 146, 0.08)',
                color: isChristmasTheme ? '#8B1E1E' : '#7a677d',
                fontWeight: 700,
                textTransform: 'none',
                fontSize: '0.9rem',
                border: isChristmasTheme ? '1px solid rgba(139, 30, 30, 0.25)' : '1px solid rgba(240, 98, 146, 0.12)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: isChristmasTheme ? 'rgba(139, 30, 30, 0.15)' : 'rgba(240, 98, 146, 0.15)',
                  color: isChristmasTheme ? '#8B1E1E' : '#2b1736',
                  transform: 'scale(1.02)'
                },
                '&:active': {
                  transform: 'scale(0.96)'
                }
              }}
            >
              No
            </Button>
            <Button
              onClick={handleUnblockConfirm}
              variant="contained"
              sx={{
                flex: 1,
                borderRadius: '22px',
                py: 1,
                fontWeight: 700,
                textTransform: 'none',
                fontSize: '0.9rem',
                color: isChristmasTheme ? '#8B1E1E !important' : '#ffffff',
                background: isChristmasTheme
                  ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                  : 'linear-gradient(145deg, #10b981 0%, #059669 100%)',
                boxShadow: isChristmasTheme
                  ? '0 6px 18px -2px rgba(139, 30, 30, 0.35)'
                  : '0 6px 18px -2px rgba(16, 185, 129, 0.42), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
                border: isChristmasTheme ? '1.5px solid #8B1E1E' : '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                '&:hover': {
                  background: isChristmasTheme
                    ? 'radial-gradient(circle at 35% 35%, #ffffff 0%, #ecd366 45%, #c5971a 100%) !important'
                    : 'linear-gradient(145deg, #34d399 0%, #059669 100%)',
                  boxShadow: isChristmasTheme
                    ? '0 8px 22px -2px rgba(139, 30, 30, 0.45)'
                    : '0 8px 22px -2px rgba(16, 185, 129, 0.55)',
                  transform: 'scale(1.02)'
                },
                '&:active': {
                  transform: 'scale(0.96)'
                }
              }}
            >
              Yes
            </Button>
          </DialogActions>
        </Dialog>

        {/* 3D Glass Snackbar feedback */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            severity={snackbar.severity}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            sx={{
              width: '100%',
              borderRadius: '20px',
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(240, 253, 244, 0.92) 100%)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: '0 12px 28px -4px rgba(16, 185, 129, 0.25), 0 4px 12px rgba(0, 0, 0, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.95)',
              color: '#065f46',
              fontWeight: 700,
              fontSize: '0.9rem',
              '& .MuiAlert-icon': {
                color: '#10b981'
              }
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
};

export default BlockedUsersPage;

