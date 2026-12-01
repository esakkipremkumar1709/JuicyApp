import React from 'react';
import { Box, Typography } from '@mui/material';

const JerryBubble = ({
  showJerryBubble,
  selectedUser,
  messages,
  user,
  showJerryPanel,
  setShowJerryPanel,
  fetchJerrySuggestions,
  isDarkTheme,
  jerryBotGif
}) => {
  if (!showJerryBubble || !selectedUser || selectedUser.isBot || selectedUser._id === 'lovebot') {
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
      id="jerry-assist-bubble-btn"
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.stopPropagation();
        if (!showJerryPanel) {
          setShowJerryPanel(true);
          fetchJerrySuggestions(lastReceived?.text || '');
        } else {
          setShowJerryPanel(false);
        }
      }}
      sx={{
        position: 'absolute',
        bottom: 'calc(100% + 8px)',
        right: { xs: 58, sm: 64 },
        display: 'flex',
        alignItems: 'center',
        gap: 0.75,
        bgcolor: isDarkTheme ? 'rgba(22,16,30,0.95)' : 'rgba(255,255,255,0.97)',
        border: '1.5px solid rgba(255,92,141,0.35)',
        borderRadius: '20px',
        px: 1.2,
        py: 0.5,
        boxShadow: '0 4px 18px rgba(255,45,108,0.2)',
        cursor: 'pointer',
        zIndex: 2010,
        animation: 'jerryBubblePop 0.28s cubic-bezier(0.34,1.56,0.64,1)',
        '@keyframes jerryBubblePop': {
          '0%': { transform: 'scale(0.6) translateY(8px)', opacity: 0 },
          '100%': { transform: 'scale(1) translateY(0)', opacity: 1 }
        },
        '&:hover': { boxShadow: '0 6px 22px rgba(255,45,108,0.32)', transform: 'translateY(-1px)' },
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      <img
        src={jerryBotGif}
        alt="Jerry"
        style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', pointerEvents: 'none' }}
      />
      <Typography sx={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--primary-color,#ff2d6c)', whiteSpace: 'nowrap', userSelect: 'none' }}>
        ✨ How can I assist?
      </Typography>
    </Box>
  );
};

export default JerryBubble;
