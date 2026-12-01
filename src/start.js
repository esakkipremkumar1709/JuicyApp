import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import juicyLogo from './logo/juicee2.png';
import API_BASE_URL from './config/apiConfig';
import '@fontsource/pacifico';

// ============================================================
// KEYFRAMES
// ============================================================

// Main 3D tumble entrance for the logo.
const logoTumbleIn = keyframes`
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, 0, -500px)
      rotateX(-70deg) rotateY(85deg) rotateZ(-8deg) scale(0.65);
  }
  35% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, -8px, 80px)
      rotateX(20deg) rotateY(-25deg) rotateZ(3deg) scale(1.05);
  }
  65% {
    transform: perspective(1000px) translate3d(0, 2px, 25px)
      rotateX(-8deg) rotateY(12deg) rotateZ(-1deg) scale(1.02);
  }
  85% {
    transform: perspective(1000px) translate3d(0, -2px, 8px)
      rotateX(3deg) rotateY(-4deg) rotateZ(0deg) scale(1);
  }
  100% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, 0, 0)
      rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1);
  }
`;

// Continuous coin-like floating wobble for the logo.
const logoFloat = keyframes`
  0%   { transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
  25%  { transform: perspective(1000px) translate3d(0, -6px, 12px) rotateX(2deg) rotateY(-4deg); }
  50%  { transform: perspective(1000px) translate3d(0, -9px, 16px) rotateX(-2deg) rotateY(5deg); }
  75%  { transform: perspective(1000px) translate3d(0, -4px, 8px) rotateX(1deg) rotateY(-2deg); }
  100% { transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
`;

// Soft shadow pulse under the logo, synced with the float.
const shadowPulse = keyframes`
  0%, 100% { transform: translateX(-50%) scale(1);    opacity: 0.16; }
  50%      { transform: translateX(-50%) scale(0.82); opacity: 0.08; }
`;

// Festive gold light sweep across the logo.
const logoLightSweep = keyframes`
  0%   { transform: translateX(-160%) skewX(-18deg); opacity: 0; }
  20%  { opacity: 0.4; }
  55%  { opacity: 0.12; }
  100% { transform: translateX(220%) skewX(-18deg); opacity: 0; }
`;

// Snowflakes drifting down.
const snowfall = keyframes`
  0%   { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
  15%  { opacity: 0.9; }
  85%  { opacity: 0.85; }
  100% { transform: translate3d(25px, 108vh, 0) rotate(360deg); opacity: 0; }
`;

// Christmas string-light bulbs twinkling.
const twinkle = keyframes`
  0%, 100% { opacity: 0.35; transform: scale(0.85); }
  50%      { opacity: 1;    transform: scale(1.2); }
`;

// Sparkle stars popping in and out.
const sparkle = keyframes`
  0%, 100% { opacity: 0;   transform: scale(0.3) rotate(0deg); }
  50%      { opacity: 1;   transform: scale(1.1) rotate(45deg); }
`;

// Hanging ornaments swinging on their strings.
const ornamentSwing = keyframes`
  0%   { transform: rotate(-7deg); }
  100% { transform: rotate(7deg); }
`;

// Floating glowing orbs.
const orbDriftOne = keyframes`
  0%, 100% { opacity: 0.25; transform: translate3d(-55px, 35px, -80px) scale(0.75); }
  50%      { opacity: 0.6;  transform: translate3d(45px, -40px, 80px) scale(1.05); }
`;

const orbDriftTwo = keyframes`
  0%, 100% { opacity: 0.22; transform: translate3d(50px, -40px, -40px) scale(0.7); }
  50%      { opacity: 0.55; transform: translate3d(-45px, 45px, 70px) scale(1.05); }
`;

const orbDriftThree = keyframes`
  0%, 100% { opacity: 0.2; transform: translate3d(0, 50px, -90px) scale(0.65); }
  50%      { opacity: 0.5; transform: translate3d(55px, -30px, 60px) scale(0.95); }
`;

// Santa's sleigh flying across the sky.
const sleighFly = keyframes`
  0%   { transform: translateX(-120px) translateY(0px) rotate(-4deg); }
  25%  { transform: translateX(25vw) translateY(-14px) rotate(2deg); }
  50%  { transform: translateX(50vw) translateY(4px) rotate(-3deg); }
  75%  { transform: translateX(75vw) translateY(-10px) rotate(2deg); }
  100% { transform: translateX(calc(100vw + 120px)) translateY(0px) rotate(-4deg); }
`;

// Bottom content entrance.
const slideUp = keyframes`
  0%   { opacity: 0; transform: translateY(20px); }
  100% { opacity: 1; transform: translateY(0); }
`;

// Badge gentle glow pulse.
const badgePulse = keyframes`
  0%, 100% { box-shadow: 0 4px 14px rgba(211, 47, 47, 0.25); }
  50%      { box-shadow: 0 4px 22px rgba(255, 213, 79, 0.55); }
`;

// Candy-cane loading bar shine.
const loadingGlow = keyframes`
  0%   { transform: translateX(-130%); opacity: 0; }
  20%  { opacity: 1; }
  80%  { opacity: 1; }
  100% { transform: translateX(250%); opacity: 0; }
`;

// Candy-cane stripes sliding.
const candyMove = keyframes`
  0%   { left: -45%; }
  100% { left: 100%; }
`;

// ============================================================
// PALETTE & THEME
// ============================================================

const CHRISTMAS_PALETTE = {
  red: '#d32f2f',
  deepRed: '#b71c1c',
  brightRed: '#ff1744',
  green: '#1b5e20',
  emerald: '#2e7d32',
  gold: '#ffd54f',
  snowWhite: '#ffffff',
  bgGradient:
    'radial-gradient(circle at 50% 35%, #fff5f5 0%, #ffebee 55%, #f8bbd0 100%)',
};

const CHRISTMAS_THEME = {
  id: 'christmas',
  name: 'Christmas Festive',
  description: 'Holiday red, pine green, and snowy white',
  colors: {
    primary: '#d32f2f',
    secondary: '#1b5e20',
    gold: '#ffb300',
    background: '#fff5f5',
    surface: '#ffffff',
    text: '#2c1810',
  },
  icon: '🎄',
};

const BULB_COLORS = ['#ff1744', '#ffd54f', '#00e676', '#ffffff'];
const ORNAMENT_COLORS = ['#d32f2f', '#ffd54f', '#2e7d32', '#ffffff', '#ff7043'];

// ============================================================
// HELPERS
// ============================================================

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const getDaysUntilChristmas = () => {
  const today = startOfDay(new Date());
  let xmas = new Date(today.getFullYear(), 11, 25);
  if (today > xmas) xmas = new Date(today.getFullYear() + 1, 11, 25);
  return Math.round((xmas - today) / 86400000);
};

// Deterministic particle sets so layout is stable across renders.
const buildSnowflakes = (count = 28) =>
  Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: `${(i * 3.7) % 100}%`,
    size: i % 4 === 0 ? 14 : i % 2 === 0 ? 9 : 6,
    duration: `${4.5 + (i % 5) * 1.1}s`,
    delay: `${(i % 7) * 0.45}s`,
    isRed: i % 4 === 0,
    symbol: i % 3 === 0 ? '❄' : '•',
  }));

const buildSparkles = (count = 12) =>
  Array.from({ length: count }).map((_, i) => ({
    id: i,
    top: `${(i * 17) % 80}%`,
    left: `${(i * 23 + 7) % 96}%`,
    size: 8 + (i % 3) * 4,
    delay: `${(i % 5) * 0.6}s`,
    duration: `${2.2 + (i % 4) * 0.5}s`,
    color: i % 2 === 0 ? CHRISTMAS_PALETTE.gold : '#ffffff',
  }));

// ============================================================
// SUB-COMPONENTS
// ============================================================

const StringLights = () => {
  const lights = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        id: i,
        color: BULB_COLORS[i % BULB_COLORS.length],
        delay: `${(i % 4) * 0.35}s`,
      })),
    []
  );

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 36,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'flex-start',
        px: 2,
        zIndex: 6,
        pointerEvents: 'none',
        borderTop: `3px solid ${CHRISTMAS_PALETTE.green}`,
      }}
    >
      {lights.map((light) => (
        <Box
          key={light.id}
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <Box
            sx={{
              width: 6,
              height: 6,
              backgroundColor: CHRISTMAS_PALETTE.green,
              borderRadius: '0 0 2px 2px',
            }}
          />
          <Box
            sx={{
              width: { xs: 9, sm: 11 },
              height: { xs: 13, sm: 16 },
              borderRadius: '50% 50% 50% 50% / 35% 35% 65% 65%',
              backgroundColor: light.color,
              boxShadow: `0 0 12px ${light.color}, 0 0 20px ${light.color}88`,
              animation: `${twinkle} 1.6s ease-in-out infinite ${light.delay}`,
            }}
          />
        </Box>
      ))}
    </Box>
  );
};

const HangingOrnaments = () => {
  const ornaments = useMemo(
    () =>
      [8, 22, 37, 52, 66, 81, 92].map((left, i) => ({
        id: i,
        left: `${left}%`,
        color: ORNAMENT_COLORS[i % ORNAMENT_COLORS.length],
        stringLen: 14 + (i % 3) * 8,
        delay: `${(i % 3) * 0.4}s`,
      })),
    []
  );

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 36,
        left: 0,
        right: 0,
        height: 110,
        pointerEvents: 'none',
        zIndex: 3,
      }}
    >
      {ornaments.map((o) => (
        <Box
          key={o.id}
          sx={{
            position: 'absolute',
            top: 0,
            left: o.left,
            transform: 'translateX(-50%)',
            transformOrigin: 'top center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            animation: `${ornamentSwing} 2.8s ease-in-out infinite alternate ${o.delay}`,
          }}
        >
          <Box
            sx={{
              width: 1,
              height: o.stringLen,
              backgroundColor: 'rgba(27, 94, 32, 0.45)',
            }}
          />
          <Box
            sx={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${o.color} 45%, ${o.color}aa 100%)`,
              boxShadow: `0 4px 10px ${o.color}66`,
            }}
          />
          <Box
            sx={{
              width: 6,
              height: 4,
              backgroundColor: CHRISTMAS_PALETTE.gold,
              borderRadius: '2px 2px 0 0',
            }}
          />
        </Box>
      ))}
    </Box>
  );
};

const FallingSnow = ({ flakes }) => (
  <Box
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      zIndex: 2,
      overflow: 'hidden',
    }}
  >
    {flakes.map((flake) => (
      <Box
        key={flake.id}
        sx={{
          position: 'absolute',
          top: '-30px',
          left: flake.left,
          color: flake.isRed ? CHRISTMAS_PALETTE.brightRed : CHRISTMAS_PALETTE.snowWhite,
          fontSize: `${flake.size}px`,
          lineHeight: 1,
          textShadow: flake.isRed
            ? '0 0 8px rgba(255, 23, 68, 0.45)'
            : '0 0 8px rgba(255, 255, 255, 0.95), 0 1px 3px rgba(211, 47, 47, 0.25)',
          animation: `${snowfall} ${flake.duration} linear infinite ${flake.delay}`,
          userSelect: 'none',
        }}
      >
        {flake.symbol}
      </Box>
    ))}
  </Box>
);

const TwinkleSparkles = ({ sparkles }) => (
  <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}>
    {sparkles.map((s) => (
      <Box
        key={s.id}
        sx={{
          position: 'absolute',
          top: s.top,
          left: s.left,
          fontSize: `${s.size}px`,
          color: s.color,
          textShadow: `0 0 10px ${s.color}`,
          animation: `${sparkle} ${s.duration} ease-in-out infinite ${s.delay}`,
          userSelect: 'none',
        }}
      >
        ✦
      </Box>
    ))}
  </Box>
);

const SantaSleigh = () => (
  <Box
    sx={{
      position: 'absolute',
      top: '16%',
      left: 0,
      pointerEvents: 'none',
      zIndex: 2,
      fontSize: { xs: 26, sm: 34 },
      filter: 'drop-shadow(0 4px 6px rgba(183, 28, 28, 0.25))',
      animation: `${sleighFly} 16s linear infinite`,
      userSelect: 'none',
    }}
  >
    🛷
  </Box>
);

const OrnamentOrbs = ({ isLoaded }) => (
  <Box
    sx={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: { xs: 300, sm: 450, md: 600 },
      height: { xs: 250, sm: 350, md: 450 },
      transform: 'translate(-50%, -55%)',
      perspective: '1000px',
      transformStyle: 'preserve-3d',
      pointerEvents: 'none',
      zIndex: 1,
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        top: '5%',
        left: '5%',
        width: { xs: 38, sm: 50, md: 62 },
        height: { xs: 38, sm: 50, md: 62 },
        borderRadius: '50%',
        background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95), ${CHRISTMAS_PALETTE.red}cc 45%, ${CHRISTMAS_PALETTE.red}22 100%)`,
        boxShadow: `0 0 28px ${CHRISTMAS_PALETTE.red}45, 0 10px 25px rgba(0,0,0,0.08)`,
        animation: isLoaded ? `${orbDriftOne} 5s ease-in-out infinite` : 'none',
        transformStyle: 'preserve-3d',
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        top: '15%',
        right: '2%',
        width: { xs: 28, sm: 38, md: 48 },
        height: { xs: 28, sm: 38, md: 48 },
        borderRadius: '50%',
        background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95), ${CHRISTMAS_PALETTE.emerald}bb 45%, ${CHRISTMAS_PALETTE.emerald}18 100%)`,
        boxShadow: `0 0 24px ${CHRISTMAS_PALETTE.emerald}40`,
        animation: isLoaded ? `${orbDriftTwo} 5.8s ease-in-out infinite 0.5s` : 'none',
        transformStyle: 'preserve-3d',
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        bottom: '8%',
        left: '12%',
        width: { xs: 22, sm: 30, md: 38 },
        height: { xs: 22, sm: 30, md: 38 },
        borderRadius: '50%',
        background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95), ${CHRISTMAS_PALETTE.gold}cc 45%, ${CHRISTMAS_PALETTE.gold}18 100%)`,
        boxShadow: `0 0 20px ${CHRISTMAS_PALETTE.gold}55`,
        animation: isLoaded ? `${orbDriftThree} 6.5s ease-in-out infinite 1s` : 'none',
        transformStyle: 'preserve-3d',
      }}
    />
  </Box>
);

const CountdownBadge = ({ days }) => (
  <Box
    sx={{
      mt: 1,
      px: 2,
      py: 0.5,
      borderRadius: '999px',
      background: 'rgba(255, 255, 255, 0.85)',
      border: `1.5px solid ${CHRISTMAS_PALETTE.gold}`,
      boxShadow: '0 2px 10px rgba(211, 47, 47, 0.12)',
      display: 'flex',
      alignItems: 'center',
      gap: 0.8,
    }}
  >
    <Typography
      sx={{
        fontSize: { xs: '0.7rem', sm: '0.78rem' },
        fontWeight: 700,
        color: CHRISTMAS_PALETTE.deepRed,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
      }}
    >
      {days === 0 ? '🎁 It\'s Christmas Day! 🎁' : `🎁 ${days} ${days === 1 ? 'day' : 'days'} to Christmas 🎁`}
    </Typography>
  </Box>
);

// ============================================================
// START PAGE (CHRISTMAS EDITION)
// ============================================================

const StartPage = () => {
  const navigate = useNavigate();
  const [isLoaded, setIsLoaded] = useState(false);

  const snowflakes = useMemo(() => buildSnowflakes(28), []);
  const sparkles = useMemo(() => buildSparkles(12), []);
  const daysToXmas = useMemo(() => getDaysUntilChristmas(), []);

  // Apply the Christmas theme (stored + CSS variables + meta theme-color).
  useEffect(() => {
    try {
      localStorage.setItem('appTheme', JSON.stringify(CHRISTMAS_THEME));
    } catch (e) {
      // Ignore storage write issues
    }

    const root = document.documentElement;
    root.style.setProperty('--primary-color', CHRISTMAS_THEME.colors.primary);
    root.style.setProperty('--background-color', CHRISTMAS_THEME.colors.background);
    root.style.setProperty('--surface-color', CHRISTMAS_THEME.colors.surface);
    root.style.setProperty('--text-color', CHRISTMAS_THEME.colors.text);

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', CHRISTMAS_THEME.colors.primary);
    }
  }, []);

  // Startup session check, with proper cleanup of every timer.
  useEffect(() => {
    let cancelled = false;
    const timers = [];

    const pendingNotif =
      localStorage.getItem('pendingNotification') ||
      sessionStorage.getItem('pendingNotification');
    const pendingCall =
      localStorage.getItem('pendingCallAccept') ||
      sessionStorage.getItem('pendingCallAccept');

    if (pendingNotif || pendingCall) {
      console.log('⚡ StartPage: Bypassing splash delay due to pending notification/call.');
      navigate('/chat', { replace: true });
      return undefined;
    }

    const checkStartupSession = async () => {
      let token = localStorage.getItem('token');
      let userId = localStorage.getItem('userId');

      // Native fallback (Capacitor)
      if ((!token || !userId) && typeof window !== 'undefined' && window.Capacitor) {
        const { AudioRoute } = window.Capacitor.Plugins || {};

        if (AudioRoute && typeof AudioRoute.getSession === 'function') {
          try {
            const sess = await AudioRoute.getSession();

            if (sess && sess.token && sess.userId) {
              userId = sess.userId;
              token = sess.token;

              localStorage.setItem('userId', sess.userId);
              localStorage.setItem('token', sess.token);
              if (sess.username) localStorage.setItem('username', sess.username);
              if (sess.profileImage) localStorage.setItem('profileImage', sess.profileImage);
            }
          } catch (err) {
            console.warn('Native getSession error on startup:', err);
          }
        }
      }

      if (cancelled) return;

      // Active session -> go straight to chat, verify token in background
      if (token && userId) {
        console.log('⚡ StartPage: Active session found, navigating to /chat immediately');
        navigate('/chat', { replace: true });

        fetch(`${API_BASE_URL}/api/verify-token`, {
          headers: { Authorization: `Bearer ${token}` },
        })
          .then((res) => {
            if (res.status === 401 || res.status === 403) return { valid: false };
            return res.ok ? res.json() : { valid: true };
          })
          .then((data) => {
            if (cancelled || !data || data.valid !== false) return;

            localStorage.removeItem('userId');
            localStorage.removeItem('token');

            if (typeof window !== 'undefined' && window.Capacitor) {
              const { AudioRoute } = window.Capacitor.Plugins || {};
              if (AudioRoute && typeof AudioRoute.clearSession === 'function') {
                AudioRoute.clearSession().catch(() => {});
              }
            }

            navigate('/signin', { replace: true });
          })
          .catch((err) => {
            console.warn('Background token verification offline:', err);
          });

        return;
      }

      // No session -> play the Christmas splash, then go to sign-in
      timers.push(
        setTimeout(() => {
          if (!cancelled) setIsLoaded(true);
        }, 100)
      );
      timers.push(
        setTimeout(() => {
          if (!cancelled) navigate('/signin', { replace: true });
        }, 1800)
      );
    };

    checkStartupSession();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [navigate]);

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        width: '100vw',
        background: CHRISTMAS_PALETTE.bgGradient,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        margin: 0,
        padding: 0,
        boxSizing: 'border-box',
        perspective: '1200px',
      }}
    >
      {/* Background layers */}
      <FallingSnow flakes={snowflakes} />
      <TwinkleSparkles sparkles={sparkles} />
      <SantaSleigh />
      <OrnamentOrbs isLoaded={isLoaded} />

      {/* Top decorations */}
      <StringLights />
      <HangingOrnaments />

      {/* ========================================================
          MAIN LOGO SECTION
          ======================================================== */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 5,
          width: '100%',
          animation: isLoaded ? `${slideUp} 0.7s ease-out forwards` : 'none',
          opacity: isLoaded ? 1 : 0,
        }}
      >
        {/* Holiday badge */}
        <Box
          sx={{
            mb: 1,
            px: 2,
            py: 0.4,
            borderRadius: '999px',
            background: `linear-gradient(135deg, ${CHRISTMAS_PALETTE.red} 0%, ${CHRISTMAS_PALETTE.deepRed} 100%)`,
            border: `1.5px solid ${CHRISTMAS_PALETTE.gold}`,
            display: 'flex',
            alignItems: 'center',
            gap: 0.8,
            animation: `${badgePulse} 2.4s ease-in-out infinite`,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '0.72rem', sm: '0.8rem' },
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            🎄 Merry Christmas ❄️
          </Typography>
        </Box>

        {/* 3D logo stage */}
        <Box
          sx={{
            position: 'relative',
            width: { xs: 330, sm: 500, md: 680 },
            height: { xs: 170, sm: 230, md: 290 },
            maxWidth: '90vw',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: '1200px',
            transformStyle: 'preserve-3d',
            overflow: 'visible',
          }}
        >
          {/* Festive shadow underneath */}
          <Box
            sx={{
              position: 'absolute',
              bottom: { xs: 15, sm: 18, md: 25 },
              left: '50%',
              width: { xs: 190, sm: 300, md: 400 },
              height: { xs: 18, sm: 25, md: 32 },
              borderRadius: '50%',
              backgroundColor: CHRISTMAS_PALETTE.red,
              filter: 'blur(18px)',
              animation: isLoaded
                ? `${shadowPulse} 4.2s ease-in-out 1.2s infinite`
                : 'none',
            }}
          />

          {/* Main 3D logo */}
          <Box
            sx={{
              position: 'relative',
              width: { xs: 300, sm: 470, md: 640 },
              maxWidth: '88vw',
              height: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: '1200px',
              transformStyle: 'preserve-3d',
              animation: isLoaded
                ? `${logoTumbleIn} 1.15s cubic-bezier(0.18, 0.75, 0.2, 1) forwards, ${logoFloat} 4.2s ease-in-out 1.2s infinite`
                : 'none',
              willChange: 'transform',
              filter: `
                drop-shadow(0 18px 20px rgba(183, 28, 28, 0.18))
                drop-shadow(0 0 20px rgba(255, 213, 79, 0.35))
              `,
              transformOrigin: 'center center',
              backfaceVisibility: 'hidden',
            }}
          >
            <Box
              component="img"
              src={juicyLogo}
              alt="juicy Christmas Logo"
              sx={{
                display: 'block',
                width: '100%',
                height: 'auto',
                objectFit: 'contain',
                backfaceVisibility: 'hidden',
                transform: 'translateZ(0)',
                userSelect: 'none',
                WebkitUserDrag: 'none',
              }}
            />

            {/* Gold light sweep */}
            <Box
              sx={{
                position: 'absolute',
                top: '-15%',
                left: '-20%',
                width: '18%',
                height: '130%',
                background:
                  'linear-gradient(90deg, transparent, rgba(255, 248, 225, 0.75), transparent)',
                filter: 'blur(5px)',
                transform: 'translateX(-160%) skewX(-18deg)',
                pointerEvents: 'none',
                animation: isLoaded
                  ? `${logoLightSweep} 2.8s ease-in-out 1.25s infinite`
                  : 'none',
              }}
            />
          </Box>
        </Box>

        {/* Tagline */}
        <Typography
          sx={{
            mt: { xs: 0.8, sm: 1.2, md: 1.6 },
            fontFamily: '"Pacifico", "Dancing Script", "Caveat", cursive',
            fontSize: { xs: '1.08rem', sm: '1.25rem', md: '1.42rem' },
            fontWeight: 400,
            letterSpacing: '0.02em',
            textAlign: 'center',
            px: 3,
            background: `linear-gradient(135deg, ${CHRISTMAS_PALETTE.red} 0%, ${CHRISTMAS_PALETTE.green} 55%, ${CHRISTMAS_PALETTE.red} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 2px 10px rgba(211, 47, 47, 0.25))',
            animation: isLoaded ? `${slideUp} 0.8s ease-out 0.25s forwards` : 'none',
            transform: isLoaded ? 'translateY(0)' : 'translateY(10px)',
            whiteSpace: 'normal',
          }}
        >
          ✨ Make a Festive Vibe! Feel Alive! ✨
        </Typography>

        <CountdownBadge days={daysToXmas} />
      </Box>

      {/* ========================================================
          BOTTOM SECTION (CANDY-CANE LOADER & BRANDING)
          ======================================================== */}
      <Box
        sx={{
          position: 'fixed',
          bottom: { xs: 28, sm: 36, md: 42 },
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 10,
          animation: isLoaded ? `${slideUp} 0.8s ease-out 0.4s forwards` : 'none',
          opacity: isLoaded ? 1 : 0,
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' },
            color: CHRISTMAS_PALETTE.green,
            opacity: 0.75,
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            fontWeight: 600,
            mb: 0.5,
          }}
        >
          from
        </Typography>

        <Typography
          sx={{
            fontSize: { xs: '0.85rem', sm: '0.95rem', md: '1.05rem' },
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
            background: `linear-gradient(90deg, ${CHRISTMAS_PALETTE.red}, ${CHRISTMAS_PALETTE.green})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          LifeChangers Ind
        </Typography>

        {/* Candy-cane loading bar */}
        <Box
          sx={{
            mt: 2.5,
            width: { xs: 56, sm: 68, md: 80 },
            height: 5,
            backgroundColor: 'rgba(211, 47, 47, 0.15)',
            borderRadius: 2.5,
            overflow: 'hidden',
            position: 'relative',
            border: '1px solid rgba(211, 47, 47, 0.25)',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              height: '100%',
              width: '45%',
              background:
                'repeating-linear-gradient(45deg, #d32f2f, #d32f2f 5px, #ffffff 5px, #ffffff 10px)',
              borderRadius: 2.5,
              animation: `${candyMove} 1.5s ease-in-out infinite`,
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '25%',
              height: '100%',
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 2.5,
              filter: 'blur(1px)',
              animation: isLoaded ? `${loadingGlow} 1.5s ease-in-out infinite` : 'none',
              pointerEvents: 'none',
            }}
          />
        </Box>
      </Box>

      {/* Snowy ground drift */}
      <Box
        sx={{
          position: 'fixed',
          bottom: -18,
          left: '-5%',
          right: '-5%',
          height: 34,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.85) 0%, #ffffff 100%)',
          borderRadius: '50% 50% 0 0',
          boxShadow: '0 -4px 16px rgba(211, 47, 47, 0.08)',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      />
    </Box>
  );
};

export default StartPage;