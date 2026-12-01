import React from 'react';
import { Dialog, Box, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';

const BusyCallDialog = ({ videoCall }) => {
  if (!videoCall.callBusy) return null;

  return (
    <Dialog
      open={Boolean(videoCall.callBusy)}
      onClose={() => { }}
      fullScreen
      PaperProps={{
        sx: {
          background: 'radial-gradient(ellipse at 50% 18%, #4a0026 0%, #290015 40%, #14000a 75%, #080004 100%)',
          backdropFilter: 'blur(20px)'
        }
      }}
      BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
    >
      <Box sx={{
        height: '100dvh',
        maxHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        color: '#fff',
        background: 'radial-gradient(ellipse at 50% 18%, #4a0026 0%, #290015 40%, #14000a 75%, #080004 100%)',
        overflow: 'hidden',
        py: { xs: 2, sm: 3.5 },
        px: 2
      }}>
        {/* Status bar */}
        <Box sx={{
          width: '100%',
          maxWidth: 480,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: { xs: 1.5, sm: 2 },
          pt: { xs: 0.5, sm: 1 },
          zIndex: 10
        }}>
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: 'rgba(255,255,255,0.92)' }}>
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
          </Typography>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            backdropFilter: 'blur(12px)',
            px: 1.4,
            py: 0.45,
            borderRadius: '16px',
            fontSize: '0.72rem',
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.9)'
          }}>
            <LockIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }} />
            End-to-end Encrypted
          </Box>
        </Box>

        {/* Center Busy Card */}
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          my: 'auto',
          zIndex: 5,
          width: '100%',
          maxWidth: 380,
          px: 2
        }}>
          {/* Busy Icon Pedestal */}
          <Box sx={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 77, 134, 0.25) 100%)',
            border: '2.5px solid rgba(255, 255, 255, 0.6)',
            boxShadow: '0 0 35px rgba(255, 45, 108, 0.6), inset 0 0 15px rgba(255, 255, 255, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            mb: 2.5,
            animation: 'juicyRipple1 2.5s infinite ease-in-out'
          }}>
            📞
          </Box>

          <Typography variant="h4" sx={{
            fontWeight: 800,
            fontSize: { xs: '1.8rem', sm: '2.2rem' },
            mb: 1,
            textAlign: 'center',
            textShadow: '0 2px 10px rgba(0,0,0,0.6)'
          }}>
            Line Busy
          </Typography>

          <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 0.75,
            borderRadius: '24px',
            bgcolor: 'rgba(255, 255, 255, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(12px)',
            mb: 1.5
          }}>
            <Typography sx={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.95)', fontWeight: 600 }}>
              Simultaneous calls detected
            </Typography>
          </Box>

          <Typography sx={{
            fontSize: '0.85rem',
            color: 'rgba(255, 255, 255, 0.75)',
            textAlign: 'center',
            mb: 2
          }}>
            Auto-ending in 30 seconds...
          </Typography>

          {/* Sound Indicator Wave */}
          <Box sx={{
            display: 'flex',
            gap: 0.8,
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {[0, 1, 2, 3, 4].map(i => (
              <Box
                key={i}
                sx={{
                  width: 3.5,
                  bgcolor: '#fff',
                  borderRadius: 2,
                  boxShadow: '0 0 8px rgba(255,255,255,0.5)',
                  animation: `wave 0.7s ease-in-out ${i * 0.12}s infinite`
                }}
              />
            ))}
          </Box>
        </Box>

        {/* Busy audio */}
        <audio autoPlay loop style={{ display: 'none' }} id="busy-audio" src="/busy.mp3" />

        <Box sx={{ pb: { xs: 3, sm: 4 } }} />
      </Box>
    </Dialog>
  );
};

export default BusyCallDialog;
