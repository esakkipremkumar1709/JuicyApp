import React from 'react';
import {
  Dialog,
  Box,
  Typography,
  Avatar,
  IconButton,
  Tooltip,
  CircularProgress
} from '@mui/material';
import {
  Info as InfoIcon,
  OpenInNew as OpenInNewIcon,
  Image as ImageIcon,
  Chat as ChatIcon,
  Phone as PhoneIcon,
  Videocam as VideocamIcon
} from '@mui/icons-material';

const QuickProfileDialog = ({
  quickProfileUser,
  setQuickProfileUser,
  quickProfileToggleAbout,
  setQuickProfileToggleAbout,
  isDarkTheme,
  getProfileSrc,
  setFullScreenImage,
  quickProfileLoadingAbout,
  handleSelectUser,
  handleInitiateCall
}) => {
  return (
    <Dialog
      open={Boolean(quickProfileUser)}
      onClose={() => {
        setQuickProfileUser(null);
        setQuickProfileToggleAbout(false);
      }}
      PaperProps={{
        sx: {
          width: { xs: 260, sm: 280 },
          borderRadius: 3.5,
          overflow: 'hidden',
          boxShadow: isDarkTheme ? '0 16px 48px rgba(0,0,0,0.7)' : '0 16px 48px rgba(255, 45, 108, 0.22)',
          p: 0,
          m: 0,
          bgcolor: isDarkTheme ? '#181220' : 'var(--surface-color, #fff)',
          border: isDarkTheme ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(255, 45, 108, 0.15)'
        }
      }}
    >
      {quickProfileUser && (
        <Box sx={{ position: 'relative', width: '100%', height: 260, overflow: 'hidden' }}>
          {!quickProfileToggleAbout ? (
            // 🖼️ Profile Photo View (Click to toggle to About)
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: '100%',
                cursor: 'pointer',
                overflow: 'hidden'
              }}
              onClick={() => setQuickProfileToggleAbout(true)}
            >
              {/* Overlay contact name */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)',
                  color: '#fff',
                  px: 2,
                  pt: 1.5,
                  pb: 3,
                  zIndex: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box'
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: '1.02rem', textShadow: '1px 1px 4px rgba(0,0,0,0.7)', maxWidth: '65%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {quickProfileUser.username || quickProfileUser.name}
                </Typography>

                {/* About Pill Toggle */}
                <Box
                  component="span"
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuickProfileToggleAbout(true);
                  }}
                  sx={{
                    bgcolor: 'rgba(255, 45, 108, 0.85)',
                    backdropFilter: 'blur(8px)',
                    color: '#fff',
                    borderRadius: '16px',
                    px: 1.2,
                    py: 0.35,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    cursor: 'pointer',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    border: '1px solid rgba(255, 255, 255, 0.35)',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'scale(1.06)',
                      bgcolor: 'var(--primary-color, #ff2d6c)'
                    }
                  }}
                >
                  <InfoIcon sx={{ fontSize: 13 }} />
                  About
                </Box>
              </Box>

              {/* Profile Image */}
              <Box
                component="img"
                src={getProfileSrc(quickProfileUser) || 'https://via.placeholder.com/260'}
                alt={quickProfileUser.username || quickProfileUser.name}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: (quickProfileUser?.isBot || quickProfileUser?._id === 'lovebot') ? 'center 35%' : 'center',
                  transform: (quickProfileUser?.isBot || quickProfileUser?._id === 'lovebot') ? 'scale(1.15)' : 'none',
                  transition: 'transform 0.3s ease',
                  '&:hover': { transform: (quickProfileUser?.isBot || quickProfileUser?._id === 'lovebot') ? 'scale(1.18)' : 'scale(1.03)' }
                }}
              />

              {/* Fullscreen Expand Icon Button at bottom-right */}
              <Tooltip title="View full image" arrow>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    const imgSrc = getProfileSrc(quickProfileUser);
                    if (imgSrc) {
                      setFullScreenImage({ src: imgSrc, isProfileImage: true });
                    }
                    setQuickProfileUser(null);
                  }}
                  sx={{
                    position: 'absolute',
                    bottom: 10,
                    right: 10,
                    zIndex: 3,
                    bgcolor: 'rgba(0, 0, 0, 0.55)',
                    color: '#fff',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    p: 0.6,
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.85)', transform: 'scale(1.1)' }
                  }}
                >
                  <OpenInNewIcon sx={{ fontSize: 15 }} />
                </IconButton>
              </Tooltip>
            </Box>
          ) : (
            // 💬 About View (Click to toggle back to Photo)
            <Box
              onClick={() => setQuickProfileToggleAbout(false)}
              sx={{
                width: '100%',
                height: '100%',
                p: 2.2,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
                background: isDarkTheme
                  ? 'linear-gradient(145deg, #1f1827 0%, #15101c 100%)'
                  : 'linear-gradient(145deg, #fff7f9 0%, #ffeef3 100%)',
                color: isDarkTheme ? '#f1f5f9' : 'var(--text-color, #1e293b)',
                boxSizing: 'border-box',
                animation: 'fadeInAbout 0.25s ease-out',
                '@keyframes fadeInAbout': {
                  from: { opacity: 0, transform: 'scale(0.97)' },
                  to: { opacity: 1, transform: 'scale(1)' }
                }
              }}
            >
              {/* Header row: Thumbnail Avatar + Username + Toggle back to photo */}
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, minWidth: 0 }}>
                  <Avatar
                    src={getProfileSrc(quickProfileUser)}
                    sx={{
                      width: 38,
                      height: 38,
                      border: '2px solid var(--primary-color, #ff4081)',
                      boxShadow: '0 2px 8px rgba(255, 64, 129, 0.3)'
                    }}
                  >
                    {(quickProfileUser.username || quickProfileUser.name || '?')[0].toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0, maxWidth: 130 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.94rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {quickProfileUser.username || quickProfileUser.name}
                    </Typography>
                    <Typography sx={{ fontSize: '0.72rem', color: quickProfileUser.online ? '#10b981' : (isDarkTheme ? '#94a3b8' : '#64748b'), fontWeight: 600 }}>
                      {quickProfileUser.online ? '● Online' : '● Offline'}
                    </Typography>
                  </Box>
                </Box>

                {/* Photo Toggle Badge */}
                <Box
                  component="span"
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuickProfileToggleAbout(false);
                  }}
                  sx={{
                    bgcolor: 'var(--primary-gradient, linear-gradient(135deg, #ff6595 0%, #ff2d6c 100%))',
                    color: '#fff',
                    borderRadius: '14px',
                    px: 1.1,
                    py: 0.35,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.4,
                    boxShadow: '0 2px 8px rgba(255, 45, 108, 0.3)',
                    transition: 'transform 0.2s ease',
                    '&:hover': { transform: 'scale(1.05)' }
                  }}
                >
                  <ImageIcon sx={{ fontSize: 13 }} />
                  Photo
                </Box>
              </Box>

              {/* About Content Card */}
              <Box
                sx={{
                  bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.85)',
                  borderRadius: '16px',
                  p: 1.8,
                  my: 'auto',
                  border: isDarkTheme ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(255, 92, 141, 0.25)',
                  boxShadow: isDarkTheme ? '0 4px 16px rgba(0,0,0,0.3)' : '0 4px 16px rgba(255, 45, 108, 0.08)'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.6 }}>
                  <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--primary-color, #ff4081)', letterSpacing: 0.8 }}>
                    About
                  </Typography>
                  {quickProfileLoadingAbout && (
                    <CircularProgress size={12} sx={{ color: 'var(--primary-color, #ff4081)' }} />
                  )}
                </Box>

                {quickProfileLoadingAbout && !quickProfileUser.about ? (
                  <Box sx={{ py: 1 }}>
                    <Typography sx={{ fontSize: '0.84rem', color: isDarkTheme ? '#94a3b8' : '#64748b', fontStyle: 'italic' }}>
                      Fetching about...
                    </Typography>
                  </Box>
                ) : (
                  <Typography
                    sx={{
                      fontSize: '0.9rem',
                      fontWeight: 500,
                      lineHeight: 1.45,
                      color: isDarkTheme ? '#f1f5f9' : '#1e293b',
                      wordBreak: 'break-word',
                      maxHeight: '90px',
                      overflowY: 'auto',
                      scrollbarWidth: 'none',
                      '&::-webkit-scrollbar': { display: 'none' }
                    }}
                  >
                    {quickProfileUser.about || (quickProfileUser.isBot ? 'Your friendly AI companion & love assistant ✨' : 'Hey there! I am using Juicy.')}
                  </Typography>
                )}

                {quickProfileUser.city && (
                  <Typography sx={{ fontSize: '0.74rem', color: isDarkTheme ? '#94a3b8' : '#64748b', mt: 0.8, fontWeight: 500 }}>
                    📍 {quickProfileUser.city}
                  </Typography>
                )}
              </Box>

              {/* Footer hint */}
              <Typography sx={{ fontSize: '0.7rem', color: isDarkTheme ? '#64748b' : '#94a3b8', textAlign: 'center', fontWeight: 500 }}>
                Tap anywhere to toggle back to photo
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {/* Quick Action Buttons at the Bottom */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          bgcolor: isDarkTheme ? '#15101c' : 'var(--surface-color, #fff)',
          py: 1,
          borderTop: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.06)'
        }}
      >
        {/* Chat Icon */}
        <Tooltip title="Message" arrow>
          <IconButton
            onClick={() => {
              if (quickProfileUser) {
                handleSelectUser(quickProfileUser);
              }
              setQuickProfileUser(null);
              setQuickProfileToggleAbout(false);
            }}
            sx={{ color: 'var(--primary-color, #ec407a)', '&:hover': { bgcolor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'var(--background-color, #ffecec)' } }}
          >
            <ChatIcon />
          </IconButton>
        </Tooltip>

        {/* Voice Call Icon */}
        <Tooltip title="Voice Call" arrow>
          <IconButton
            onClick={async () => {
              if (quickProfileUser) {
                handleSelectUser(quickProfileUser);
                setTimeout(() => {
                  handleInitiateCall(quickProfileUser._id, 'audio');
                }, 100);
              }
              setQuickProfileUser(null);
              setQuickProfileToggleAbout(false);
            }}
            sx={{ color: 'var(--primary-color, #ec407a)', '&:hover': { bgcolor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'var(--background-color, #ffecec)' } }}
          >
            <PhoneIcon />
          </IconButton>
        </Tooltip>

        {/* Video Call Icon */}
        <Tooltip title="Video Call" arrow>
          <IconButton
            onClick={async () => {
              if (quickProfileUser) {
                handleSelectUser(quickProfileUser);
                setTimeout(() => {
                  handleInitiateCall(quickProfileUser._id, 'video');
                }, 100);
              }
              setQuickProfileUser(null);
              setQuickProfileToggleAbout(false);
            }}
            sx={{ color: 'var(--primary-color, #ec407a)', '&:hover': { bgcolor: isDarkTheme ? 'rgba(255,255,255,0.08)' : 'var(--background-color, #ffecec)' } }}
          >
            <VideocamIcon />
          </IconButton>
        </Tooltip>

        {/* Info Icon (Toggles About / Photo) */}
        <Tooltip title={quickProfileToggleAbout ? "Show Photo" : "Show About"} arrow>
          <IconButton
            onClick={() => {
              setQuickProfileToggleAbout(prev => !prev);
            }}
            sx={{
              color: quickProfileToggleAbout ? '#fff' : 'var(--primary-color, #ec407a)',
              bgcolor: quickProfileToggleAbout ? 'var(--primary-color, #ec407a)' : 'transparent',
              '&:hover': {
                bgcolor: quickProfileToggleAbout ? 'var(--primary-color, #d81b60)' : (isDarkTheme ? 'rgba(255,255,255,0.08)' : 'var(--background-color, #ffecec)')
              }
            }}
          >
            <InfoIcon />
          </IconButton>
        </Tooltip>
      </Box>
    </Dialog>
  );
};

export default QuickProfileDialog;
