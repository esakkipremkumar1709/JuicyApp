import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  CircularProgress,
  Alert,
  Divider,
  Fab,
  TextField,
  InputAdornment
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SearchIcon from '@mui/icons-material/Search';
import { Capacitor } from '@capacitor/core';
import API_BASE_URL from '../config/apiConfig';
import { isNewYearThemeId, NewYearStarfield, NEW_YEAR_COLORS } from '../pages/ChatPage/festive/NewYearDecor';

// Animated falling snow for the Christmas theme (visual only, no logic)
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

// 🏆 Gold gradient button style (Christmas theme only; spread into a button's sx)
const GOLD_BG = 'linear-gradient(135deg, #FFE98A 0%, #FFD700 45%, #D4AF37 100%)';
const GOLD_BTN_SX = {
  background: GOLD_BG,
  color: '#8B1E1E',
  border: '1.5px solid rgba(255, 244, 170, 0.9)',
  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.55)',
  '&:hover': {
    background: 'linear-gradient(135deg, #FFF0A8 0%, #FFE04D 45%, #E0B93A 100%)',
    boxShadow: '0 5px 14px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.6)'
  }
};

// ✨ Indigo-violet gradient button style (New Year 2027 theme)
const NY_GRAD = 'linear-gradient(135deg, #564da0 0%, #443c86 100%)';
const NY_GRAD_HOVER = 'linear-gradient(135deg, #6258b2 0%, #4d4593 100%)';
const NY_BTN_SX = {
  background: NY_GRAD,
  color: '#ffffff',
  border: '1px solid rgba(186, 190, 255, 0.32)',
  boxShadow: '0 6px 16px rgba(68, 60, 134, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
  '&:hover': {
    background: NY_GRAD_HOVER,
    boxShadow: '0 8px 20px rgba(79, 70, 153, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.28)'
  }
};

const ContactSyncDialog = ({ open, onClose, onSelectUser, onSelectAllUsers }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncedUsers, setSyncedUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // 🎄 Christmas & ✨ New Year 2027 theme detection
  const [isChristmasTheme, setIsChristmasTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const id = (JSON.parse(saved).id || '').toLowerCase();
        return id.includes('christmas') || id.includes('xmas');
      }
    } catch (e) { }
    return false;
  });
  const [isNewYearTheme, setIsNewYearTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        return isNewYearThemeId(JSON.parse(saved).id);
      }
    } catch (e) { }
    return true;
  });
  React.useEffect(() => {
    const onThemeChanged = () => {
      try {
        const saved = localStorage.getItem('appTheme');
        if (saved) {
          const id = (JSON.parse(saved).id || '').toLowerCase();
          setIsChristmasTheme(id.includes('christmas') || id.includes('xmas'));
          setIsNewYearTheme(isNewYearThemeId(id));
        }
      } catch (e) { }
    };
    window.addEventListener('themeChanged', onThemeChanged);
    return () => window.removeEventListener('themeChanged', onThemeChanged);
  }, []);

  const filteredUsers = syncedUsers.filter(user => {
    const q = searchQuery.toLowerCase();
    const nameMatch = user.username && user.username.toLowerCase().includes(q);
    const phoneMatch = user.phone && user.phone.includes(q);
    return nameMatch || phoneMatch;
  });

  const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    return phone.replace(/\D/g, '');
  };

  const fetchAndroidContacts = async () => {
    try {
      const isNative = Capacitor.isNativePlatform();
      if (!isNative) return [];

      // Dynamic import to avoid web build errors
      const ContactsModule = await import('@capacitor-community/contacts');
      const Contacts = ContactsModule.Contacts;

      // Request permissions
      const perm = await Contacts.requestPermissions();
      const granted =
        perm === 'granted' ||
        perm === 'limited' ||
        (perm && perm.contacts && (perm.contacts === 'granted' || perm.contacts === 'limited'));

      if (!granted) return [];

      // Fetch all contacts
      const result = await Contacts.getContacts();
      const list = result?.contacts || result || [];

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
      return [...new Set(phoneNumbers)];
    } catch (err) {
      console.error('Android contact fetch failed:', err);
      return [];
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setError('');
    setSuccess('');
    setSyncedUsers([]);

    const currentUserId = localStorage.getItem('userId');

    try {
      let phoneNumbers = [];
      const isNative = Capacitor.isNativePlatform();
      const supportsContactPicker = 'contacts' in navigator && 'ContactsManager' in window;

      if (isNative) {
        phoneNumbers = await fetchAndroidContacts();
      } else if (supportsContactPicker) {
        try {
          const props = ['name', 'tel'];
          const opts = { multiple: true };
          const contacts = await navigator.contacts.select(props, opts);
          for (const contact of contacts) {
            const phones = contact.tel || contact.phones || contact.phoneNumbers || [];
            const phonesArr = Array.isArray(phones) ? phones : [phones];
            for (const p of phonesArr) {
              const raw = (p && (p.value || p.number || p)) || '';
              const cleaned = formatPhoneNumber(raw);
              if (cleaned && cleaned.length >= 6) phoneNumbers.push(cleaned);
            }
          }
        } catch (e) {
          console.warn('Web contact picker failed', e);
        }
      }

      // Fallback: check localStorage for previously synced contacts if none found
      if (phoneNumbers.length === 0 && currentUserId) {
        const saved = localStorage.getItem(`synced_phone_numbers_${currentUserId}`);
        if (saved) {
          try {
            phoneNumbers = JSON.parse(saved);
          } catch (e) {
            console.error('Failed to parse cached phone numbers', e);
          }
        }
      }

      if (phoneNumbers.length === 0) {
        setError('No contacts found. Please try again or check permissions.');
        setIsSyncing(false);
        return;
      }

      // Search registered users
      const response = await fetch(`${API_BASE_URL}/api/search-by-phones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumbers: [...new Set(phoneNumbers)],
          userId: currentUserId
        })
      });

      if (!response.ok) throw new Error('Failed to sync with server');

      const matchedUsers = await response.json();
      setSyncedUsers(matchedUsers);

      if (matchedUsers.length === 0) {
        setError('No app users found in your contacts.');
      } else {
        setSuccess(`Found ${matchedUsers.length} users!`);
        if (phoneNumbers && phoneNumbers.length > 0 && currentUserId) {
          localStorage.setItem(`synced_phone_numbers_${currentUserId}`, JSON.stringify(phoneNumbers));
        }
        if (onSelectAllUsers) {
          onSelectAllUsers(matchedUsers);
        }
      }
    } catch (err) {
      setError(err.message || 'Error occurred during sync');
    } finally {
      setIsSyncing(false);
    }
  };

  React.useEffect(() => {
    if (open) {
      handleSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: '28px',
          maxHeight: '88vh',
          background: 'linear-gradient(145deg, #FFFFFF 0%, #FFF9FB 55%, #FFF1F6 100%)',
          border: '1px solid rgba(255, 92, 147, 0.18)',
          boxShadow:
            '0 24px 70px rgba(205, 105, 140, 0.20), 0 8px 24px rgba(120, 70, 90, 0.08)',
          overflow: 'hidden',
          position: 'relative',
          ...(isChristmasTheme ? {
            background: 'radial-gradient(circle at 20% 15%, #C41E1E 0%, #8C1010 60%, #6B0D0D 100%)',
            border: '1.5px solid rgba(212, 175, 55, 0.7)',
            boxShadow: '0 24px 70px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 215, 0, 0.15)',
            isolation: 'isolate'
          } : isNewYearTheme ? {
            background: NEW_YEAR_COLORS.paneGradient,
            border: `1px solid ${NEW_YEAR_COLORS.archBorder}`,
            boxShadow: '0 24px 70px rgba(7, 9, 26, 0.6), 0 0 0 1px rgba(168, 174, 255, 0.14)',
            isolation: 'isolate'
          } : {})
        }
      }}
      sx={{
        '& .MuiBackdrop-root': {
          background: isNewYearTheme && !isChristmasTheme ? 'rgba(14, 17, 40, 0.56)' : 'rgba(70, 45, 60, 0.18)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }
      }}
    >
      {/* Christmas Falling Snow (animated) */}
      {isChristmasTheme && <ChristmasSnowfall />}
      {/* New Year 2027 Twinkling Starfield */}
      {isNewYearTheme && !isChristmasTheme && <NewYearStarfield />}

      {/* ── Header ── */}
      <DialogTitle
        component="div"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5F9 100%)',
          borderBottom: '1px solid rgba(255, 92, 147, 0.12)',
          py: 2.5,
          px: 3,
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: '10%',
            width: '80%',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 92, 147, 0.30), transparent)',
          },
          ...(isChristmasTheme ? {
            background: '#FFF9EE',
            borderBottom: '1px solid rgba(212, 175, 55, 0.55)'
          } : isNewYearTheme ? {
            background: NEW_YEAR_COLORS.listBg,
            borderBottom: `1px solid ${NEW_YEAR_COLORS.listBorder}`,
            '&::after': { display: 'none' }
          } : {})
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {/* 3D pink icon badge */}
          <Box sx={{
            width: 44,
            height: 44,
            borderRadius: '14px',
            background: 'linear-gradient(145deg, #FF72A3, #FF3F7D)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow:
              '0 8px 18px rgba(255, 72, 130, 0.25), inset 0 2px 4px rgba(255,255,255,0.45)',
            transform: 'perspective(400px) rotateY(-8deg)',
            ...(isChristmasTheme ? { background: GOLD_BG, border: '1.5px solid rgba(255, 244, 170, 0.9)' } : isNewYearTheme ? { background: NY_GRAD, border: '1px solid rgba(186, 190, 255, 0.35)', boxShadow: '0 8px 18px rgba(68, 60, 134, 0.28)', transform: 'none' } : {})
          }}>
            <PersonAddIcon sx={{ color: isChristmasTheme ? '#8B1E1E' : '#fff', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography
              component="div"
              variant="h6"
              fontWeight={800}
              sx={{
                color: isChristmasTheme ? '#8B1E1E' : (isNewYearTheme ? NEW_YEAR_COLORS.navyText : '#34344A'),
                letterSpacing: '0.02em',
                lineHeight: 1.2,
              }}
            >
              Select Contact
            </Typography>
            <Typography variant="caption" sx={{ color: isChristmasTheme ? '#B8860B' : (isNewYearTheme ? NEW_YEAR_COLORS.accentText : '#E95686'), fontWeight: 600 }}>
              {syncedUsers.length > 0 ? `${syncedUsers.length} found on Juicy` : 'Sync your contacts'}
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: '#77778A',
            background: '#FFF7FA',
            border: '1px solid rgba(255, 92, 147, 0.15)',
            borderRadius: '10px',
            transition: 'all 0.2s ease',
            '&:hover': {
              color: '#E93673',
              background: '#FFE6EF',
              transform: 'rotate(90deg) scale(1.05)',
            },
            ...(isChristmasTheme ? {
              ...GOLD_BTN_SX,
              '&:hover': { ...GOLD_BTN_SX['&:hover'], transform: 'rotate(90deg) scale(1.05)' }
            } : isNewYearTheme ? {
              color: '#4d5078',
              background: NEW_YEAR_COLORS.accentSoft,
              border: '1px solid rgba(79, 70, 153, 0.16)',
              borderRadius: '50%',
              '&:hover': {
                color: NEW_YEAR_COLORS.accent,
                background: '#dcdaf5',
                transform: 'rotate(90deg) scale(1.05)',
              }
            } : {})
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      {/* ── Body ── */}
      <DialogContent
        sx={{
          p: 0,
          overflowX: 'hidden',
          '&::-webkit-scrollbar': { width: '6px' },
          '&::-webkit-scrollbar-thumb': {
            background: isChristmasTheme ? '#FFD700' : (isNewYearTheme ? '#685ec2' : '#F4A3BD'),
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
        }}
      >
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>

          {/* ── Sync Button ── */}
          <Button
            variant="contained"
            startIcon={
              isSyncing
                ? <CircularProgress size={18} sx={{ color: isChristmasTheme ? '#8B1E1E' : '#fff' }} />
                : <RefreshIcon />
            }
            onClick={handleSync}
            disabled={isSyncing}
            sx={{
              background: isSyncing
                ? 'linear-gradient(135deg, #FF9EBD, #FF6A9D)'
                : 'linear-gradient(135deg, #FF6A9D, #FF4F87, #F63D78)',
              borderRadius: '16px',
              textTransform: 'none',
              py: 1.6,
              fontWeight: 700,
              fontSize: '0.95rem',
              letterSpacing: '0.03em',
              color: '#fff',
              border: 'none',
              boxShadow:
                '0 8px 20px rgba(255, 79, 135, 0.28), inset 0 2px 3px rgba(255,255,255,0.35)',
              transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
              '&:hover:not(:disabled)': {
                background: 'linear-gradient(135deg, #FF85B8, #FF6A9D, #F63D78)',
                boxShadow:
                  '0 12px 28px rgba(255, 79, 135, 0.40), inset 0 2px 3px rgba(255,255,255,0.35)',
                transform: 'translateY(-2px)',
              },
              '&:active:not(:disabled)': {
                transform: 'translateY(1px)',
                boxShadow: '0 4px 12px rgba(255, 79, 135, 0.25)',
              },
              '&:disabled': {
                opacity: 0.75,
                color: '#fff',
              },
              ...(isChristmasTheme ? {
                ...GOLD_BTN_SX,
                '&:hover:not(:disabled)': {
                  ...GOLD_BTN_SX['&:hover'],
                  transform: 'translateY(-2px)',
                },
                '&:active:not(:disabled)': {
                  transform: 'translateY(1px)',
                  boxShadow: '0 3px 8px rgba(0, 0, 0, 0.3)',
                },
                '&:disabled': { opacity: 0.7, color: '#8B1E1E' }
              } : isNewYearTheme ? {
                ...NY_BTN_SX,
                '&:hover:not(:disabled)': {
                  ...NY_BTN_SX['&:hover'],
                  transform: 'translateY(-2px)',
                },
                '&:active:not(:disabled)': {
                  transform: 'translateY(1px)',
                  boxShadow: '0 3px 10px rgba(68, 60, 134, 0.3)',
                },
                '&:disabled': { opacity: 0.72, color: '#e9e7ff' }
              } : {})
            }}
          >
            {isSyncing ? 'Syncing Contacts…' : '⟳  Sync Contacts from Phone'}
          </Button>

          {/* ── Search ── */}
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search contacts or numbers…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: isChristmasTheme ? '#B8860B' : (isNewYearTheme ? '#8d92b6' : '#FF4F87'), fontSize: 20 }} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: '16px',
                color: '#4A4A5A',
                background: '#FFFFFF',
                border: '1px solid rgba(80, 80, 100, 0.10)',
                boxShadow: '0 4px 14px rgba(180, 120, 140, 0.08)',
                transition: 'all 0.2s ease',
                '& fieldset': { border: 'none' },
                '&:hover': {
                  border: '1px solid rgba(255, 79, 135, 0.30)',
                  boxShadow: '0 4px 16px rgba(180, 120, 140, 0.12)',
                },
                '&.Mui-focused': {
                  border: '1px solid rgba(255, 79, 135, 0.45)',
                  boxShadow: '0 0 0 4px rgba(255, 79, 135, 0.08)',
                },
                ...(isChristmasTheme ? {
                  background: '#FFF9EE',
                  border: '1.5px solid rgba(212, 175, 55, 0.6)',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.22)',
                  '&:hover': { border: '1.5px solid #D4AF37', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)' },
                  '&.Mui-focused': { border: '1.5px solid #FFD700', boxShadow: '0 0 0 4px rgba(255, 215, 0, 0.25)' }
                } : isNewYearTheme ? {
                  background: '#FFFFFF',
                  border: '1px solid rgba(110, 114, 175, 0.22)',
                  boxShadow: '0 4px 14px rgba(10, 12, 34, 0.22)',
                  '&:hover': { border: `1px solid ${NEW_YEAR_COLORS.cardHoverBorder}`, boxShadow: '0 4px 16px rgba(10, 12, 34, 0.28)' },
                  '&.Mui-focused': { border: `1.5px solid ${NEW_YEAR_COLORS.accent}`, boxShadow: '0 0 0 4px rgba(139, 130, 230, 0.24)' }
                } : {})
              }
            }}
            inputProps={{ style: { color: '#4A4A5A' } }}
            sx={{
              '& .MuiInputBase-input::placeholder': { color: '#9B9BAA', opacity: 1 },
            }}
            size="small"
          />

          {/* ── Select All ── */}
          {filteredUsers.length > 0 && onSelectAllUsers && (
            <Button
              variant="outlined"
              onClick={() => onSelectAllUsers(filteredUsers)}
              sx={{
                color: '#E93673',
                borderColor: '#FFD0DF',
                background: '#FFF7FA',
                borderRadius: '14px',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.875rem',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 10px rgba(255, 79, 135, 0.08)',
                '&:hover': {
                  borderColor: '#FF4F87',
                  background: '#FFEAF1',
                  boxShadow: '0 4px 16px rgba(255, 79, 135, 0.16)',
                  transform: 'translateY(-1px)',
                },
                ...(isChristmasTheme ? {
                  ...GOLD_BTN_SX,
                  '&:hover': { ...GOLD_BTN_SX['&:hover'], transform: 'translateY(-1px)' }
                } : isNewYearTheme ? {
                  background: NEW_YEAR_COLORS.accentSoft,
                  color: NEW_YEAR_COLORS.accent,
                  borderColor: 'rgba(139, 130, 230, 0.45)',
                  boxShadow: '0 4px 12px rgba(10, 12, 34, 0.2)',
                  '&:hover': {
                    background: '#dcdaf5',
                    borderColor: NEW_YEAR_COLORS.accent,
                    transform: 'translateY(-1px)'
                  }
                } : {})
              }}
            >
              ✓ Select All {filteredUsers.length} Contact{filteredUsers.length !== 1 ? 's' : ''}
            </Button>
          )}

          {/* ── Error Alert ── */}
          {error && (
            <Alert
              severity="info"
              sx={{
                borderRadius: '14px',
                background: '#F3F8FF',
                border: '1px solid #D8E8F8',
                color: '#52708E',
                '& .MuiAlert-icon': { color: '#7AADD4' },
                ...(isChristmasTheme ? {
                  background: '#FFF9EE',
                  border: '1px solid rgba(212, 175, 55, 0.55)',
                  color: '#8B1E1E',
                  '& .MuiAlert-icon': { color: '#B8860B' }
                } : isNewYearTheme ? {
                  background: 'rgba(246, 246, 252, 0.96)',
                  border: '1px solid rgba(168, 174, 255, 0.35)',
                  color: NEW_YEAR_COLORS.navyText,
                  '& .MuiAlert-icon': { color: NEW_YEAR_COLORS.accent }
                } : {})
              }}
            >
              {error}
            </Alert>
          )}

          {/* ── Success Alert ── */}
          {success && (
            <Alert
              severity="success"
              sx={{
                borderRadius: '14px',
                background: '#FFF0F6',
                border: '1px solid #FFD2E1',
                color: '#D93F70',
                '& .MuiAlert-icon': { color: '#F05A8A' },
                ...(isChristmasTheme ? {
                  background: '#FFF9EE',
                  border: '1px solid rgba(212, 175, 55, 0.55)',
                  color: '#165B33',
                  '& .MuiAlert-icon': { color: '#165B33' }
                } : isNewYearTheme ? {
                  background: 'rgba(246, 246, 252, 0.96)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  color: '#065f46',
                  '& .MuiAlert-icon': { color: '#10b981' }
                } : {})
              }}
            >
              {success}
            </Alert>
          )}

          {/* ── Registered Contacts Divider ── */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, my: 0.5 }}>
            <Box sx={{ flex: 1, height: '1px', background: isChristmasTheme ? 'linear-gradient(90deg, transparent, rgba(255,215,0,0.6))' : (isNewYearTheme ? 'linear-gradient(90deg, transparent, rgba(168,174,255,0.45))' : 'linear-gradient(90deg, transparent, rgba(233,86,134,0.22))') }} />
            <Typography
              variant="caption"
              sx={{
                color: isChristmasTheme ? '#FFD700' : (isNewYearTheme ? '#d4d8f5' : '#E95686'),
                fontWeight: 700,
                letterSpacing: '0.14em',
                fontSize: '0.65rem',
              }}
            >
              REGISTERED CONTACTS
            </Typography>
            <Box sx={{ flex: 1, height: '1px', background: isChristmasTheme ? 'linear-gradient(90deg, rgba(255,215,0,0.6), transparent)' : (isNewYearTheme ? 'linear-gradient(90deg, rgba(168,174,255,0.45), transparent)' : 'linear-gradient(90deg, rgba(233,86,134,0.22), transparent)') }} />
          </Box>

          {/* ── Loading Skeleton ── */}
          {isSyncing && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {[1, 2, 3].map((i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 1.5,
                    borderRadius: '18px',
                    background: isChristmasTheme ? 'rgba(255, 249, 238, 0.28)' : (isNewYearTheme ? 'rgba(186, 190, 255, 0.14)' : 'linear-gradient(135deg, #FCEAF1, #FFF3F7)'),
                    border: '1px solid rgba(220, 150, 175, 0.14)',
                    animation: 'juicyPulse 1.6s ease-in-out infinite',
                    animationDelay: `${i * 0.15}s`,
                    '@keyframes juicyPulse': {
                      '0%, 100%': { opacity: 0.5 },
                      '50%': { opacity: 0.9 },
                    }
                  }}
                >
                  <Box sx={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #F9DCE7, #FCEAF1)' }} />
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ height: 12, width: '55%', borderRadius: 6, background: 'linear-gradient(90deg, #F9DCE7, #FFF3F7)', mb: 0.8 }} />
                    <Box sx={{ height: 10, width: '38%', borderRadius: 6, background: 'linear-gradient(90deg, #FFF3F7, #FCEAF1)' }} />
                  </Box>
                </Box>
              ))}
            </Box>
          )}

          {/* ── Contact List ── */}
          <List sx={{ pt: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user, idx) => (
                <ListItem
                  key={user._id}
                  button
                  onClick={() => onSelectUser(user)}
                  disableGutters
                  sx={{
                    borderRadius: '18px',
                    px: 1.5,
                    py: 1,
                    background: '#FFFFFF',
                    border: '1px solid rgba(220, 150, 175, 0.14)',
                    boxShadow: '0 5px 16px rgba(190, 120, 145, 0.08)',
                    transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    animationDelay: `${idx * 0.04}s`,
                    '&:hover': {
                      background: '#FFF8FB',
                      border: '1px solid rgba(255, 79, 135, 0.25)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 10px 24px rgba(255, 79, 135, 0.12)',
                    },
                    '&:active': {
                      transform: 'translateY(1px)',
                      boxShadow: '0 3px 10px rgba(255, 79, 135, 0.08)',
                    },
                    ...(isChristmasTheme ? {
                      background: '#FFF9EE',
                      border: '1px solid rgba(212, 175, 55, 0.55)',
                      boxShadow: '0 5px 16px rgba(0, 0, 0, 0.22)',
                      '&:hover': {
                        background: '#FFF1CC',
                        border: '1px solid #D4AF37',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 24px rgba(0, 0, 0, 0.3)',
                      },
                      '&:active': {
                        transform: 'translateY(1px)',
                        boxShadow: '0 3px 10px rgba(0, 0, 0, 0.25)',
                      }
                    } : isNewYearTheme ? {
                      background: '#FFFFFF',
                      border: `1px solid ${NEW_YEAR_COLORS.cardBorder}`,
                      boxShadow: '0 4px 14px rgba(10, 12, 34, 0.22)',
                      '&:hover': {
                        background: '#f7f7fe',
                        border: `1px solid ${NEW_YEAR_COLORS.cardHoverBorder}`,
                        transform: 'translateY(-2px)',
                        boxShadow: '0 10px 24px rgba(10, 12, 34, 0.3)',
                      },
                      '&:active': {
                        transform: 'translateY(1px)',
                        boxShadow: '0 3px 10px rgba(10, 12, 34, 0.22)',
                      }
                    } : {})
                  }}
                >
                  <ListItemAvatar>
                    <Avatar
                      src={user.profileImage}
                      sx={{
                        width: 48,
                        height: 48,
                        border: '3px solid #FFFFFF',
                        boxShadow: '0 5px 12px rgba(255, 79, 135, 0.22)',
                        background: 'linear-gradient(145deg, #FF75A5, #FF4B85)',
                        fontWeight: 700,
                        fontSize: '1.1rem',
                        color: '#fff',
                        ...(isChristmasTheme ? {
                          border: '3px solid #FFF9EE',
                          boxShadow: '0 5px 12px rgba(0, 0, 0, 0.3)',
                          background: GOLD_BG,
                          color: '#8B1E1E',
                        } : isNewYearTheme ? {
                          border: '3px solid #e8e7f9',
                          boxShadow: '0 4px 12px rgba(68, 60, 134, 0.24)',
                          background: NY_GRAD,
                          color: '#ffffff',
                        } : {})
                      }}
                    >
                      {user.username?.[0]?.toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={user.username}
                    secondary={user.phone}
                    primaryTypographyProps={{
                      fontWeight: 700,
                      color: '#34344A',
                      fontSize: '0.95rem',
                    }}
                    secondaryTypographyProps={{
                      color: '#9292A3',
                      fontSize: '0.78rem',
                    }}
                  />
                  <IconButton
                    sx={{
                      color: '#F0447D',
                      background: '#FFF0F5',
                      border: '1px solid #FFD3E0',
                      borderRadius: '12px',
                      width: 36,
                      height: 36,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: '#FFE2EC',
                        boxShadow: '0 4px 14px rgba(255, 79, 135, 0.20)',
                        transform: 'scale(1.08)',
                      },
                      ...(isChristmasTheme ? {
                        ...GOLD_BTN_SX,
                        '&:hover': { ...GOLD_BTN_SX['&:hover'], transform: 'scale(1.08)' }
                      } : isNewYearTheme ? {
                        color: NEW_YEAR_COLORS.accent,
                        background: NEW_YEAR_COLORS.accentSoft,
                        border: '1px solid rgba(79, 70, 153, 0.2)',
                        '&:hover': {
                          background: '#dcdaf5',
                          boxShadow: '0 4px 14px rgba(68, 60, 134, 0.22)',
                          transform: 'scale(1.08)'
                        }
                      } : {})
                    }}
                  >
                    <PersonAddIcon fontSize="small" />
                  </IconButton>
                </ListItem>
              ))
            ) : (
              !isSyncing && (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1.5,
                  }}
                >
                  {/* 3D floating contact-book icon */}
                  <Box sx={{
                    width: 78,
                    height: 78,
                    borderRadius: '22px',
                    background: 'linear-gradient(145deg, #FFE6EF, #FFF7FA)',
                    border: '1px solid #FFD1E0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow:
                      '0 12px 28px rgba(255, 79, 135, 0.14), 0 0 0 6px rgba(255, 79, 135, 0.05)',
                    transform: 'perspective(500px) rotateY(-6deg) rotateX(3deg)',
                    mb: 0.5,
                    ...(isChristmasTheme ? {
                      background: GOLD_BG,
                      border: '1.5px solid rgba(255, 244, 170, 0.9)',
                      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.35), 0 0 0 6px rgba(255, 215, 0, 0.12)'
                    } : isNewYearTheme ? {
                      background: NY_GRAD,
                      border: '1px solid rgba(186, 190, 255, 0.35)',
                      boxShadow: '0 12px 28px rgba(10, 12, 34, 0.45), 0 0 0 6px rgba(168, 174, 255, 0.12)',
                      transform: 'none'
                    } : {})
                  }}>
                    <PersonAddIcon sx={{ color: isChristmasTheme ? '#8B1E1E' : (isNewYearTheme ? '#f4f5ff' : '#F05A8A'), fontSize: 34 }} />
                  </Box>
                  <Typography
                    sx={{
                      color: isChristmasTheme ? '#FFF3D6' : (isNewYearTheme ? '#cfd4f5' : '#77778A'),
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      maxWidth: 260,
                      lineHeight: 1.5,
                    }}
                  >
                    {syncedUsers.length > 0
                      ? 'No contacts match your search.'
                      : 'No contacts synced yet. Tap Sync to find your friends on Juicy.'}
                  </Typography>
                </Box>
              )
            )}
          </List>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ContactSyncDialog;