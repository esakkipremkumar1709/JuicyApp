import React from 'react';
import { Box, Typography } from '@mui/material';
import newJuicyLogo from '../../../logo/juicee2.png';
import { ChristmasSnowfall } from '../festive/ChristmasDecor';

const DesktopSplash = ({
  bottomNav,
  isDarkTheme,
  isChristmasTheme
}) => {
  if (bottomNav === 4) return null;

  if (isChristmasTheme) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#8C1010',
          background: 'radial-gradient(circle at 50% 40%, rgba(196, 30, 30, 0.6) 0%, #6B0D0D 70%), #8C1010',
          position: 'relative',
          px: 4,
          textAlign: 'center',
          borderLeft: '1px solid rgba(168,24,24,0.4)',
          overflow: 'hidden',
        }}
      >
        {/* Christmas Falling Snow (animated) */}
        <ChristmasSnowfall />
        <Box
          sx={{
            maxWidth: 440,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 4,
            borderRadius: '28px',
            bgcolor: '#FAF3E6',
            border: '2px solid rgba(168,24,24,0.3)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.6)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Box
            component="img"
            src={newJuicyLogo}
            alt="Juicy Web"
            sx={{
              width: 110,
              height: 'auto',
              mb: 2.5,
              filter: 'drop-shadow(0 8px 16px rgba(139,30,30,0.4))'
            }}
          />
          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              mb: 1,
              background: 'linear-gradient(135deg, #8B1E1E 0%, #C41E1E 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            🎄 Juicy for Web
          </Typography>
          <Typography sx={{ color: '#5a2020', fontSize: '0.9rem', mb: 3, lineHeight: 1.6 }}>
            Send and receive messages with rich 3D style and vibrant vibes.<br />
            Smooth connection on all your devices.
          </Typography>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 0.75,
            borderRadius: '16px',
            bgcolor: 'rgba(168, 24, 24, 0.1)',
            border: '1px solid rgba(168, 24, 24, 0.3)',
            color: '#8B1E1E',
            fontSize: '0.78rem',
            fontWeight: 600
          }}>
            <Box component="span" sx={{ fontSize: '0.85rem' }}>🔒</Box>
            <Typography variant="caption" sx={{ color: 'inherit', fontWeight: 600 }}>
              End-to-end encrypted
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: isDarkTheme ? '#120f17' : '#fff5f8',
        background: isDarkTheme
          ? 'radial-gradient(circle at 50% 40%, rgba(255, 45, 108, 0.08) 0%, transparent 70%), #120f17'
          : 'radial-gradient(circle at 50% 40%, rgba(255, 92, 141, 0.12) 0%, rgba(255, 245, 248, 0.6) 65%), #fff7f9',
        position: 'relative',
        px: 4,
        textAlign: 'center',
        borderLeft: isDarkTheme ? '1px solid rgba(255, 92, 141, 0.15)' : '1px solid rgba(255, 92, 141, 0.12)',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 0,
          background: 'var(--background-pattern, none)',
          backgroundSize: 'var(--pattern-size, 20px 20px)',
          opacity: 0.03,
          pointerEvents: 'none'
        }
      }}
    >
      <Box
        sx={{
          maxWidth: 440,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          p: 4,
          borderRadius: '28px',
          bgcolor: isDarkTheme ? 'rgba(30, 24, 34, 0.8)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: isDarkTheme ? '1px solid rgba(255, 92, 141, 0.25)' : '1px solid rgba(255, 92, 141, 0.18)',
          boxShadow: '0 16px 40px rgba(255, 45, 108, 0.1), inset 0 1px 0 rgba(255,255,255,0.8)'
        }}
      >
        <Box
          component="img"
          src={newJuicyLogo}
          alt="Juicy Web"
          sx={{
            width: 110,
            height: 'auto',
            mb: 2.5,
            filter: 'drop-shadow(0 8px 16px rgba(255, 45, 108, 0.25))'
          }}
        />
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: 'var(--text-color, #000)',
            mb: 1,
            background: 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}
        >
          Juicy for Web
        </Typography>
        <Typography sx={{ color: isDarkTheme ? '#c8b6c0' : '#6b5360', fontSize: '0.9rem', mb: 3, lineHeight: 1.6 }}>
          Send and receive messages with rich 3D style and vibrant vibes.<br />
          Smooth connection on all your devices.
        </Typography>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          py: 0.75,
          borderRadius: '16px',
          bgcolor: isDarkTheme ? 'rgba(255, 92, 141, 0.12)' : 'rgba(255, 92, 141, 0.08)',
          border: '1px solid rgba(255, 92, 141, 0.2)',
          color: isDarkTheme ? '#ff759f' : '#ff2d6c',
          fontSize: '0.78rem',
          fontWeight: 600
        }}>
          <Box component="span" sx={{ fontSize: '0.85rem' }}>🔒</Box>
          <Typography variant="caption" sx={{ color: 'inherit', fontWeight: 600 }}>
            End-to-end encrypted
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default DesktopSplash;