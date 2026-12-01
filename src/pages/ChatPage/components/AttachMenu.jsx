import React from 'react';
import { Box, Typography } from '@mui/material';
import ImageIcon from '@mui/icons-material/Image';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import BrushIcon from '@mui/icons-material/Brush';

const AttachMenu = ({
  showAttachMenu,
  attachMenuRef,
  isChristmasTheme,
  isDarkTheme,
  fileInputRef,
  setShowAttachMenu,
  handleCaptureClick,
  setShowStickerDialog,
  setDoodleMode
}) => {
  if (!showAttachMenu) return null;

  return (
    <Box
      ref={attachMenuRef}
      sx={{
        position: 'absolute',
        bottom: 'calc(100% + 12px)',
        left: 4,
        bgcolor: isChristmasTheme ? '#FAF3E6' : (isDarkTheme ? 'rgba(28, 20, 34, 0.96)' : 'rgba(255, 255, 255, 0.97)'),
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderRadius: '24px',
        border: isChristmasTheme ? '1.5px solid rgba(168, 24, 24, 0.3)' : (isDarkTheme ? '1.5px solid rgba(255, 92, 141, 0.3)' : '1.5px solid rgba(255, 92, 141, 0.22)'),
        boxShadow: isChristmasTheme
          ? '0 16px 40px rgba(139, 30, 30, 0.25), 0 4px 12px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.95)'
          : (isDarkTheme
            ? '0 16px 40px rgba(0, 0, 0, 0.6), 0 4px 16px rgba(255, 45, 108, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.15)'
            : '0 16px 40px rgba(255, 45, 108, 0.2), 0 4px 12px rgba(0, 0, 0, 0.04), inset 0 1px 2px rgba(255, 255, 255, 0.95)'),
        p: 1.25,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
        minWidth: 155,
        zIndex: 2001,
        animation: 'attachMenuVerticalPop 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)',
        '@keyframes attachMenuVerticalPop': {
          '0%': { opacity: 0, transform: 'scale(0.85) translateY(14px)' },
          '100%': { opacity: 1, transform: 'scale(1) translateY(0)' },
        },
        '@keyframes icon3dFloat': {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-3px) scale(1.05)' },
        }
      }}>
      {/* File Option */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.25,
          py: 0.85,
          borderRadius: '16px',
          cursor: 'pointer',
          transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': {
            bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 92, 141, 0.1)',
            transform: 'translateX(3px)'
          },
          '&:active': { transform: 'scale(0.96)' }
        }}
        onClick={() => {
          fileInputRef.current?.click();
          setShowAttachMenu(false);
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #ff6b9d 0%, #ff2d6c 60%, #c2185b 100%)',
            boxShadow: '0 6px 14px rgba(255, 45, 108, 0.38), inset 0 2px 2px rgba(255, 255, 255, 0.75), inset 0 -2px 3px rgba(136, 14, 79, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            animation: 'icon3dFloat 2.6s ease-in-out infinite',
            transition: 'transform 0.2s ease',
          }}
        >
          <ImageIcon sx={{ color: '#ffffff', fontSize: 20, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))' }} />
        </Box>
        <Typography sx={{ color: 'var(--text-color, #1e293b)', fontWeight: 700, fontSize: '0.88rem' }}>File</Typography>
      </Box>

      {/* Camera Option */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.25,
          py: 0.85,
          borderRadius: '16px',
          cursor: 'pointer',
          transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': {
            bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 92, 141, 0.1)',
            transform: 'translateX(3px)'
          },
          '&:active': { transform: 'scale(0.96)' }
        }}
        onClick={() => {
          handleCaptureClick();
          setShowAttachMenu(false);
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #4fc3f7 0%, #0288d1 60%, #01579b 100%)',
            boxShadow: '0 6px 14px rgba(2, 136, 209, 0.38), inset 0 2px 2px rgba(255, 255, 255, 0.75), inset 0 -2px 3px rgba(1, 87, 155, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            animation: 'icon3dFloat 2.6s ease-in-out 0.25s infinite',
            transition: 'transform 0.2s ease',
          }}
        >
          <CameraAltIcon sx={{ color: '#ffffff', fontSize: 20, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))' }} />
        </Box>
        <Typography sx={{ color: 'var(--text-color, #1e293b)', fontWeight: 700, fontSize: '0.88rem' }}>Camera</Typography>
      </Box>

      {/* Sticker Option */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.25,
          py: 0.85,
          borderRadius: '16px',
          cursor: 'pointer',
          transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': {
            bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 92, 141, 0.1)',
            transform: 'translateX(3px)'
          },
          '&:active': { transform: 'scale(0.96)' }
        }}
        onClick={() => {
          setShowStickerDialog(true);
          setShowAttachMenu(false);
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #81c784 0%, #2e7d32 60%, #1b5e20 100%)',
            boxShadow: '0 6px 14px rgba(46, 125, 50, 0.38), inset 0 2px 2px rgba(255, 255, 255, 0.75), inset 0 -2px 3px rgba(27, 94, 32, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            animation: 'icon3dFloat 2.6s ease-in-out 0.5s infinite',
            transition: 'transform 0.2s ease',
          }}
        >
          <EmojiEmotionsIcon sx={{ color: '#ffffff', fontSize: 20, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))' }} />
        </Box>
        <Typography sx={{ color: 'var(--text-color, #1e293b)', fontWeight: 700, fontSize: '0.88rem' }}>Sticker</Typography>
      </Box>

      {/* Draw Option */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.25,
          py: 0.85,
          borderRadius: '16px',
          cursor: 'pointer',
          transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': {
            bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 92, 141, 0.1)',
            transform: 'translateX(3px)'
          },
          '&:active': { transform: 'scale(0.96)' }
        }}
        onClick={() => {
          setDoodleMode(true);
          setShowAttachMenu(false);
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #ba68c8 0%, #7b1fa2 60%, #4a148c 100%)',
            boxShadow: '0 6px 14px rgba(123, 31, 162, 0.38), inset 0 2px 2px rgba(255, 255, 255, 0.75), inset 0 -2px 3px rgba(74, 20, 140, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            animation: 'icon3dFloat 2.6s ease-in-out 0.75s infinite',
            transition: 'transform 0.2s ease',
          }}
        >
          <BrushIcon sx={{ color: '#ffffff', fontSize: 20, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))' }} />
        </Box>
        <Typography sx={{ color: 'var(--text-color, #1e293b)', fontWeight: 700, fontSize: '0.88rem' }}>Draw</Typography>
      </Box>
    </Box>
  );
};

export default AttachMenu;
