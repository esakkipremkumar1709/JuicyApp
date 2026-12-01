import React from 'react';
import { Box, Typography, IconButton, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const GestureOverlay = ({
  showGestureOverlay,
  gestureUnlockTarget,
  setShowGestureOverlay,
  setGestureUnlockTarget,
  clearGestureCanvas,
  gestureCanvasRef,
  handleGestureStart,
  handleGestureDraw,
  handleGestureEnd,
  navigate,
  gestureStatus
}) => {
  if (!showGestureOverlay) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100dvh',
        bgcolor: 'rgba(15, 12, 25, 0.9)', // nice deep dark glass backdrop
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        touchAction: 'none'
      }}
    >
      {/* Header */}
      <Box sx={{ position: 'absolute', top: 20, width: '100%', px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: 0.5, background: 'linear-gradient(45deg, #ec407a, #7e57c2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {gestureUnlockTarget ? "Unlock Chat" : "Gesture Unlock Chat"}
        </Typography>
        <IconButton onClick={() => { setShowGestureOverlay(false); setGestureUnlockTarget(null); clearGestureCanvas(); }} sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Canvas Wrapper */}
      <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <Typography variant="body2" color="rgba(255,255,255,0.7)" sx={{ textAlign: 'center', maxWidth: '300px' }}>
          {gestureUnlockTarget
            ? `Draw the custom sign for ${gestureUnlockTarget.username || gestureUnlockTarget.name} to unlock this chat.`
            : "Draw a contact's sign in a single continuous stroke to open their chat."
          }
        </Typography>

        <Box
          sx={{
            width: 320,
            height: 320,
            borderRadius: 4,
            border: '2px solid rgba(236, 64, 122, 0.3)',
            boxShadow: '0 8px 32px rgba(236, 64, 122, 0.15)',
            bgcolor: 'rgba(255, 255, 255, 0.03)',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <canvas
            ref={gestureCanvasRef}
            width={320}
            height={320}
            onMouseDown={handleGestureStart}
            onMouseMove={handleGestureDraw}
            onMouseUp={handleGestureEnd}
            onTouchStart={handleGestureStart}
            onTouchMove={handleGestureDraw}
            onTouchEnd={handleGestureEnd}
            style={{ cursor: 'crosshair', display: 'block' }}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color="inherit"
            onClick={clearGestureCanvas}
            sx={{
              borderRadius: 5,
              textTransform: 'none',
              borderColor: 'rgba(255,255,255,0.3)',
              color: '#fff',
              '&:hover': { borderColor: '#fff' }
            }}
          >
            Clear
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setShowGestureOverlay(false);
              setGestureUnlockTarget(null);
              clearGestureCanvas();
              navigate('/finder');
            }}
            sx={{
              borderRadius: 5,
              textTransform: 'none',
              bgcolor: 'var(--primary-color, #ff4d86)',
              color: '#fff',
              fontWeight: 600,
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'var(--primary-color, #ff3373)',
                transform: 'scale(1.05)',
              },
              '&:active': {
                transform: 'scale(0.95)'
              }
            }}
          >
            Add new
          </Button>
        </Box>
      </Box>

      {/* Feedback/Status overlay inside drawing page */}
      {gestureStatus && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 60,
            px: 3,
            py: 1,
            borderRadius: 5,
            bgcolor: gestureStatus.success ? 'rgba(76, 175, 80, 0.9)' : 'rgba(244, 67, 54, 0.9)',
            color: '#fff',
            fontWeight: 600,
            boxShadow: 4,
            animation: 'bounce 0.5s ease'
          }}
        >
          {gestureStatus.message}
        </Box>
      )}
    </Box>
  );
};

export default GestureOverlay;
