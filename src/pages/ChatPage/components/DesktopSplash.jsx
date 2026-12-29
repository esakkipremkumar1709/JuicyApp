import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import newJuicyLogo from '../../../logo/juicee2.png';
import festive2027LogoGif from '../../../logo/juicy-christmas-new-year-2027 (1).gif';
import { ChristmasSnowfall } from '../festive/ChristmasDecor';
import { NewYearStarfield, NewYearHeroArch, NEW_YEAR_COLORS } from '../festive/NewYearDecor';

const DesktopSplash = ({
  bottomNav,
  isDarkTheme,
  isChristmasTheme,
  isNewYearTheme,
  onStartChat
}) => {
  if (bottomNav === 4) return null;

  if (isNewYearTheme && !isChristmasTheme) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: NEW_YEAR_COLORS.paneBg,
          background: NEW_YEAR_COLORS.paneGradient,
          position: 'relative',
          px: { xs: 3, sm: 5 },
          py: 4,
          textAlign: 'center',
          borderLeft: `1px solid ${NEW_YEAR_COLORS.paneBorder}`,
          overflow: 'hidden',
        }}
      >
        {/* Twinkling midnight starfield */}
        <NewYearStarfield />

        {/* Subtle radial glow behind centerpiece */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: '38%',
            left: '50%',
            width: 560,
            height: 440,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(114, 108, 226, 0.16) 0%, rgba(72, 84, 178, 0.06) 48%, transparent 72%)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        {/* Top header bar */}
        <Box
          sx={{
            position: 'absolute',
            top: { xs: 20, md: 24 },
            left: { xs: 24, md: 32 },
            right: { xs: 24, md: 32 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: '#c5c9ef',
                boxShadow: '0 0 8px rgba(197, 201, 239, 0.8)',
              }}
            />
            <Typography
              sx={{
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#d4d8f5',
              }}
            >
              Juicy for Web
            </Typography>
          </Box>

          <Box
            sx={{
              px: 1.8,
              py: 0.55,
              borderRadius: '999px',
              bgcolor: 'rgba(116, 108, 214, 0.2)',
              border: '1px solid rgba(186, 190, 255, 0.28)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Typography
              sx={{
                fontSize: '0.62rem',
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#e2e5fc',
              }}
            >
              New Year Edition
            </Typography>
          </Box>
        </Box>

        {/* Main Hero Stack */}
        <Box
          sx={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: 500,
            width: '100%',
            mt: 2,
          }}
        >
          {/* Arch Hero with hanging glowing 3D ornaments */}
          <NewYearHeroArch />

          {/* Serif Headline */}
          <Typography
            component="h1"
            sx={{
              fontFamily: NEW_YEAR_COLORS.serifFont,
              fontSize: { xs: '1.75rem', sm: '2.1rem', md: '2.3rem' },
              fontWeight: 700,
              color: '#f4f5ff',
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
              mt: { xs: 3.5, md: 4 },
              mb: 1.3,
              textShadow: '0 4px 20px rgba(10, 12, 34, 0.45)',
            }}
          >
            Here&rsquo;s to a brighter 2027.
          </Typography>

          {/* Supporting copy */}
          <Typography
            sx={{
              fontSize: { xs: '0.82rem', sm: '0.88rem' },
              fontWeight: 400,
              lineHeight: 1.6,
              color: '#9ca3ce',
              maxWidth: 400,
              mb: 3,
            }}
          >
            Good vibes, late-night talks, and instant laughs with your people.
            <br />
            Stay close and keep every conversation alive, all year long.
          </Typography>
        </Box>

        {/* Bottom footer encryption badge */}
        <Box
          sx={{
            position: 'absolute',
            bottom: { xs: 18, md: 22 },
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            color: '#8f96c7',
            zIndex: 2,
          }}
        >
          <LockOutlinedIcon sx={{ fontSize: 13 }} />
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 500, color: 'inherit' }}>
            End-to-end encrypted
          </Typography>
        </Box>
      </Box>
    );
  }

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
            maxWidth: 460,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            px: { xs: 3, sm: 4 },
            py: { xs: 3.25, sm: 3.75 },
            borderRadius: '30px',
            background: 'linear-gradient(165deg, #FFF9FB 0%, #FFEFF4 55%, #FFF6E9 100%)',
            border: '2px solid rgba(212, 175, 55, 0.58)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.34), 0 0 28px rgba(255, 215, 0, 0.16), inset 0 1px 0 rgba(255,255,255,0.9)',
            position: 'relative',
            overflow: 'hidden',
            zIndex: 1,
          }}
        >
          {/* Subtle 2027 Festive Corner Sparkles */}
          <Box
            aria-hidden="true"
            sx={{ position: 'absolute', top: 14, left: 16, width: 22, height: 22, opacity: 0.75, pointerEvents: 'none' }}
          >
            <svg viewBox="0 0 24 24" width="100%" height="100%">
              <path d="M12 2L14 9.5L21.5 12L14 14.5L12 22L10 14.5L2.5 12L10 9.5Z" fill="#d97706" />
            </svg>
          </Box>
          <Box
            aria-hidden="true"
            sx={{ position: 'absolute', top: 14, right: 16, width: 22, height: 22, opacity: 0.75, pointerEvents: 'none' }}
          >
            <svg viewBox="0 0 24 24" width="100%" height="100%">
              <path d="M12 2L14 9.5L21.5 12L14 14.5L12 22L10 14.5L2.5 12L10 9.5Z" fill="#db2777" />
            </svg>
          </Box>

          {/* Happy New Year 2027 Eyebrow Pill */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.75,
              py: 0.45,
              mb: 2,
              borderRadius: '999px',
              background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.95) 0%, rgba(253, 230, 138, 0.65) 100%)',
              border: '1px solid rgba(217, 119, 6, 0.45)',
              boxShadow: '0 2px 8px rgba(180, 83, 9, 0.14)',
            }}
          >
            <Typography
              sx={{
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                background: 'linear-gradient(135deg, #991b1b 0%, #be185d 60%, #b45309 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              ✨ Happy New Year 2027 ✨
            </Typography>
          </Box>

          {/* Animated Juicy Christmas & New Year 2027 Banner */}
          <Box
            sx={{
              width: { xs: 220, sm: 268 },
              maxWidth: '100%',
              borderRadius: '20px',
              overflow: 'hidden',
              mb: 2.25,
              p: 0.5,
              background: 'linear-gradient(135deg, #fff5f8 0%, #ffe6ed 100%)',
              border: '1.5px solid rgba(212, 175, 55, 0.45)',
              boxShadow: '0 10px 24px rgba(139, 30, 30, 0.16)',
            }}
          >
            <Box
              component="img"
              src={festive2027LogoGif}
              alt="Juicy Christmas and New Year 2027"
              sx={{
                width: '100%',
                height: 'auto',
                display: 'block',
                borderRadius: '16px',
              }}
            />
          </Box>

          <Typography
            variant="h5"
            sx={{
              fontWeight: 800,
              mb: 1,
              background: 'linear-gradient(135deg, #8B1E1E 0%, #db2777 55%, #b45309 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Juicy for Web · 2027
          </Typography>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 2,
            py: 0.75,
            borderRadius: '16px',
            bgcolor: 'rgba(190, 24, 93, 0.08)',
            border: '1px solid rgba(212, 175, 55, 0.42)',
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