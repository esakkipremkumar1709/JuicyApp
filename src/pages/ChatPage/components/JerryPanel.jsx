import React from 'react';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';

const JerryPanel = ({
  showJerryPanel,
  selectedUser,
  messages,
  user,
  jerryPanelRef,
  isMobile,
  isDarkTheme,
  jerryBotGif,
  setShowJerryPanel,
  jerryLoading,
  jerrySuggestions,
  handleSendMessage,
  setShowJerryBubble
}) => {
  if (!showJerryPanel || !selectedUser || selectedUser.isBot || selectedUser._id === 'lovebot') {
    return null;
  }

  const chatMsgs = messages[String(selectedUser._id)] || [];
  const lastReceived = [...chatMsgs].reverse().find(m =>
    String(m.senderId || m.sender) !== String(user?._id) &&
    !m.deletedForEveryone &&
    m.text &&
    m.text !== 'This message was deleted' &&
    !m.text.startsWith('JUICY_GAME:')
  );

  return (
    <Box
      ref={jerryPanelRef}
      onMouseDown={(e) => e.stopPropagation()}
      sx={{
        position: 'fixed',
        bottom: isMobile ? 85 : 75,
        left: isMobile ? 12 : 'auto',
        right: isMobile ? 12 : 24,
        width: isMobile ? 'calc(100% - 24px)' : 340,
        maxWidth: 360,
        bgcolor: isDarkTheme ? 'rgba(18,12,26,0.98)' : 'rgba(255,255,255,0.99)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRadius: '22px',
        border: `1.5px solid ${isDarkTheme ? 'rgba(255,92,141,0.3)' : 'rgba(255,92,141,0.25)'}`,
        boxShadow: '0 16px 50px rgba(255,45,108,0.22)',
        p: 2,
        zIndex: 9999,
        animation: 'jerryPanelSlide 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        '@keyframes jerryPanelSlide': {
          '0%': { opacity: 0, transform: 'translateY(16px) scale(0.95)' },
          '100%': { opacity: 1, transform: 'translateY(0) scale(1)' }
        }
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <img src={jerryBotGif} alt="Jerry" style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
        <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-color,#ff2d6c)', flex: 1 }}>
          Jerry's Reply Suggestions
        </Typography>
        <IconButton size="small" onClick={() => setShowJerryPanel(false)} sx={{ color: 'text.secondary', p: 0.4 }}>
          <CloseIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Box>

      <Typography sx={{ fontSize: '0.72rem', color: 'text.secondary', mb: 1.2 }}>
        Tap a reply to send instantly ✨
      </Typography>

      {/* Context preview */}
      {lastReceived?.text ? (
        <Box sx={{
          bgcolor: isDarkTheme ? 'rgba(255,92,141,0.1)' : 'rgba(255,92,141,0.07)',
          borderRadius: '12px',
          px: 1.4,
          py: 0.7,
          mb: 1.4,
          border: '1px solid rgba(255,92,141,0.18)'
        }}>
          <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary', fontStyle: 'italic', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            💬 Replying to: "{lastReceived.text.slice(0, 65)}{lastReceived.text.length > 65 ? '…' : ''}"
          </Typography>
        </Box>
      ) : (
        <Box sx={{
          bgcolor: isDarkTheme ? 'rgba(255,92,141,0.1)' : 'rgba(255,92,141,0.07)',
          borderRadius: '12px',
          px: 1.4,
          py: 0.7,
          mb: 1.4,
          border: '1px solid rgba(255,92,141,0.18)'
        }}>
          <Typography sx={{ fontSize: '0.73rem', color: 'text.secondary', fontStyle: 'italic' }}>
            ✨ Conversation starters
          </Typography>
        </Box>
      )}

      {/* Suggestions */}
      {jerryLoading ? (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: 2.5 }}>
          <CircularProgress size={20} sx={{ color: 'var(--primary-color,#ff2d6c)' }} />
          <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>Analyzing message...</Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {jerrySuggestions.map((s, i) => (
            <Box
              key={i}
              onClick={() => {
                handleSendMessage(s);
                setShowJerryPanel(false);
                setShowJerryBubble(false);
              }}
              sx={{
                px: 1.6,
                py: 1,
                borderRadius: '14px',
                bgcolor: isDarkTheme ? 'rgba(255,92,141,0.07)' : 'rgba(255,92,141,0.055)',
                border: '1px solid rgba(255,92,141,0.14)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                transition: 'all 0.15s ease',
                '&:hover': {
                  bgcolor: isDarkTheme ? 'rgba(255,92,141,0.17)' : 'rgba(255,92,141,0.11)',
                  borderColor: 'var(--primary-color,#ff2d6c)',
                  transform: 'translateX(4px)'
                },
                '&:active': { transform: 'scale(0.97)' }
              }}
            >
              <Typography sx={{ fontSize: '0.88rem', color: isDarkTheme ? 'rgba(255,255,255,0.9)' : '#1e293b', fontWeight: 500, lineHeight: 1.4 }}>
                {s}
              </Typography>
              <SendIcon sx={{ fontSize: 16, color: 'var(--primary-color,#ff2d6c)', opacity: 0.7, flexShrink: 0 }} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default JerryPanel;
