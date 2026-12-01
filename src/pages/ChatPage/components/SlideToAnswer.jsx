import React from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { Phone as PhoneIcon } from '@mui/icons-material';

const SlideToAnswer = ({ onAnswer, onReject }) => {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 320,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        px: { xs: 2, sm: 3 },
        userSelect: 'none',
        zIndex: 10
      }}
    >
      {/* Accept Call Button (Left Side) */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.2 }}>
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box
            sx={{
              position: 'absolute',
              inset: -8,
              borderRadius: '50%',
              bgcolor: 'rgba(52, 211, 153, 0.25)',
              filter: 'blur(10px)',
              pointerEvents: 'none',
              animation: 'juicyRipple1 2.2s infinite ease-in-out'
            }}
          />
          <IconButton
            onClick={onAnswer}
            sx={{
              width: { xs: 72, sm: 78 },
              height: { xs: 72, sm: 78 },
              borderRadius: '50%',
              bgcolor: '#10b981',
              backgroundImage: 'linear-gradient(145deg, #34d399 0%, #10b981 50%, #059669 100%)',
              color: '#fff',
              border: '2.5px solid rgba(255, 255, 255, 0.75)',
              boxShadow: '0 14px 34px rgba(16, 185, 129, 0.6), 0 0 35px rgba(52, 211, 153, 0.45), inset 0 2.5px 4px rgba(255, 255, 255, 0.75), inset 0 -3px 6px rgba(0, 0, 0, 0.35)',
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              position: 'relative',
              zIndex: 2,
              animation: 'acceptGlowPulse 2.2s infinite ease-in-out',
              '&:hover': {
                transform: 'scale(1.12) translateY(-2px)',
                boxShadow: '0 18px 44px rgba(16, 185, 129, 0.8), 0 0 50px rgba(52, 211, 153, 0.65)'
              },
              '&:active': {
                transform: 'scale(0.94)'
              }
            }}
          >
            <PhoneIcon
              sx={{
                fontSize: { xs: 32, sm: 36 },
                animation: 'phoneWiggle 2.5s infinite ease-in-out'
              }}
            />
          </IconButton>
        </Box>
        <Typography
          variant="caption"
          sx={{
            color: '#fff',
            opacity: 0.95,
            fontWeight: 700,
            fontSize: '0.92rem',
            letterSpacing: 0.5,
            textShadow: '0 2px 6px rgba(0,0,0,0.6)'
          }}
        >
          Accept
        </Typography>
      </Box>

      {/* Decline Call Button (Right Side) */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.2 }}>
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box
            sx={{
              position: 'absolute',
              inset: -8,
              borderRadius: '50%',
              bgcolor: 'rgba(248, 113, 113, 0.25)',
              filter: 'blur(10px)',
              pointerEvents: 'none',
              animation: 'juicyRipple1 2.2s infinite ease-in-out'
            }}
          />
          <IconButton
            onClick={onReject || (() => { })}
            sx={{
              width: { xs: 72, sm: 78 },
              height: { xs: 72, sm: 78 },
              borderRadius: '50%',
              bgcolor: '#ef4444',
              backgroundImage: 'linear-gradient(145deg, #f87171 0%, #ef4444 50%, #b91c1c 100%)',
              color: '#fff',
              border: '2.5px solid rgba(255, 255, 255, 0.75)',
              boxShadow: '0 14px 34px rgba(239, 68, 68, 0.6), 0 0 35px rgba(248, 113, 113, 0.45), inset 0 2.5px 4px rgba(255, 255, 255, 0.75), inset 0 -3px 6px rgba(0, 0, 0, 0.35)',
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              position: 'relative',
              zIndex: 2,
              animation: 'declineGlowPulse 2.2s infinite ease-in-out',
              '&:hover': {
                transform: 'scale(1.12) translateY(-2px)',
                boxShadow: '0 18px 44px rgba(239, 68, 68, 0.8), 0 0 50px rgba(248, 113, 113, 0.65)'
              },
              '&:active': {
                transform: 'scale(0.94)'
              }
            }}
          >
            <PhoneIcon sx={{ fontSize: { xs: 32, sm: 36 }, transform: 'rotate(135deg)' }} />
          </IconButton>
        </Box>
        <Typography
          variant="caption"
          sx={{
            color: '#fff',
            opacity: 0.95,
            fontWeight: 700,
            fontSize: '0.92rem',
            letterSpacing: 0.5,
            textShadow: '0 2px 6px rgba(0,0,0,0.6)'
          }}
        >
          Decline
        </Typography>
      </Box>
    </Box>
  );
};

export default SlideToAnswer;
