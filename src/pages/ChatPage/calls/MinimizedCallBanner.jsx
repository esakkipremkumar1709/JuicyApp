import React from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';

const MinimizedCallBanner = ({
  videoCall,
  showCallScreen,
  setShowCallScreen,
  selectedUser,
  handleCallEnd
}) => {
  if (!videoCall.callAccepted || !videoCall.callStarted || showCallScreen) {
    return null;
  }

  return (
    <Box
      onClick={() => setShowCallScreen(true)}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        bgcolor: videoCall.callType === 'video' ? '#1a1a2e' : '#128C7E',
        color: '#fff',
        px: 2,
        py: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 1.5,
        cursor: 'pointer',
        boxShadow: '0 4px 20px rgba(0,0,0,0.35)',
        '&:active': { opacity: 0.9 },
        userSelect: 'none',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
        {/* Pulsing green dot */}
        <Box sx={{
          width: 10, height: 10, borderRadius: '50%', bgcolor: '#25D366', flexShrink: 0,
          boxShadow: '0 0 0 0 rgba(37,211,102,0.6)',
          animation: 'juicyPulse 1.8s ease-in-out infinite',
          '@keyframes juicyPulse': {
            '0%': { boxShadow: '0 0 0 0 rgba(37,211,102,0.6)' },
            '70%': { boxShadow: '0 0 0 8px rgba(37,211,102,0)' },
            '100%': { boxShadow: '0 0 0 0 rgba(37,211,102,0)' },
          }
        }} />
        <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {videoCall.callType === 'video' ? '📹' : '📞'}&nbsp;
          {videoCall.call?.callerName || selectedUser?.username || selectedUser?.name || 'Ongoing Call'}
        </Typography>
        <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)', fontWeight: 500, flexShrink: 0 }}>
          {videoCall.callDuration}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.85)', fontWeight: 600, letterSpacing: 0.3 }}>Tap to return</Typography>
        {/* End call button in banner */}
        <IconButton
          size="small"
          onClick={(e) => { e.stopPropagation(); handleCallEnd(); }}
          sx={{
            bgcolor: '#ef4444', color: '#fff', width: 32, height: 32,
            borderRadius: '50%', flexShrink: 0,
            '&:hover': { bgcolor: '#dc2626' },
            '&:active': { transform: 'scale(0.92)' },
            transition: 'all 0.2s ease',
          }}
        >
          <PhoneIcon sx={{ fontSize: 16, transform: 'rotate(135deg)' }} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default MinimizedCallBanner;
