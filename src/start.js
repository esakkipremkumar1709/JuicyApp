import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { keyframes } from '@emotion/react';
import juicyLogo from './logo/juicee2.png';
import API_BASE_URL from './config/apiConfig';
import { DEFAULT_NEW_YEAR_THEME } from './pages/ChatPage/festive/NewYearDecor';

// ============================================================
// KEYFRAMES (ANIMATIC MOTION)
// ============================================================

const logoTumbleIn = keyframes`
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, 18px, -220px)
      rotateX(-28deg) rotateY(32deg) scale(0.74);
  }
  55% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, -5px, 35px)
      rotateX(7deg) rotateY(-9deg) scale(1.04);
  }
  100% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, 0, 0)
      rotateX(0deg) rotateY(0deg) scale(1);
  }
`;

const logoFloat = keyframes`
  0%, 100% { transform: perspective(1000px) translate3d(0, 0, 0) rotateY(0deg); }
  50%      { transform: perspective(1000px) translate3d(0, -7px, 12px) rotateY(3deg); }
`;

const numPopIn = keyframes`
  0% {
    opacity: 0;
    transform: scale(0.78) translateY(16px);
  }
  65% {
    opacity: 1;
    transform: scale(1.04) translateY(-2px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
`;

const numFloat = keyframes`
  0%, 100% { transform: translateY(0px) scale(1); }
  50%      { transform: translateY(-4px) scale(1.012); }
`;

const logoLightSweep = keyframes`
  0%   { transform: translateX(-160%) skewX(-18deg); opacity: 0; }
  25%  { opacity: 0.45; }
  60%  { opacity: 0.15; }
  100% { transform: translateX(230%) skewX(-18deg); opacity: 0; }
`;

const ornamentSwing = keyframes`
  0%   { transform: rotate(-5.5deg); }
  100% { transform: rotate(5.5deg); }
`;

const garlandDrop = keyframes`
  0%   { opacity: 0; transform: translateY(-18px); }
  100% { opacity: 1; transform: translateY(0); }
`;

const twinkle = keyframes`
  0%, 100% { opacity: 0.55; transform: scale(0.92); }
  50%      { opacity: 1;    transform: scale(1.18); }
`;

const fireworkBurst = keyframes`
  0%   { opacity: 0; transform: scale(0.4) rotate(-12deg); }
  55%  { opacity: 0.95; transform: scale(1.08) rotate(3deg); }
  100% { opacity: 0.85; transform: scale(1) rotate(0deg); }
`;

const fireworkPulse = keyframes`
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.8; }
  50%      { transform: scale(1.06) rotate(4deg); opacity: 1; }
`;

const snowflakeDrift = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.88; }
  50%      { transform: translateY(-8px) rotate(12deg); opacity: 1; }
`;

const sparkleStar = keyframes`
  0%, 100% { opacity: 0.25; transform: scale(0.6) rotate(0deg); }
  50%      { opacity: 1;    transform: scale(1.15) rotate(45deg); }
`;

const slideUpFade = keyframes`
  0%   { opacity: 0; transform: translateY(14px); }
  100% { opacity: 1; transform: translateY(0); }
`;

const progressFill = keyframes`
  0%   { width: 8%; }
  45%  { width: 58%; }
  100% { width: 100%; }
`;

const loadingShine = keyframes`
  0%   { transform: translateX(-120%); }
  100% { transform: translateX(260%); }
`;

// ============================================================
// PALETTE & THEME (Preserved for appTheme initialization)
// ============================================================

const CHRISTMAS_PALETTE = {
  red: '#1e3a8a',
  deepRed: '#172554',
  brightRed: '#2563eb',
  green: '#1e40af',
  emerald: '#2563eb',
  gold: '#93c5fd',
  snowWhite: '#ffffff',
  bgGradient:
    'radial-gradient(ellipse 68% 60% at 50% 48%, #f4f8ff 0%, #dce8fd 52%, #c2d4f8 100%), linear-gradient(135deg, #c7d8fa 0%, #eef3ff 50%, #bdd0f6 100%)',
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

// ============================================================
// DECORATIVE SUB-COMPONENTS
// ============================================================

const TopGarlandAndBaubles = ({ isLoaded }) => {
  const bulbs = useMemo(
    () => [
      { cx: 55, cy: 20, type: 'pink', delay: '0s' },
      { cx: 112, cy: 26, type: 'warm', delay: '0.25s' },
      { cx: 168, cy: 22, type: 'pink', delay: '0.5s' },
      { cx: 235, cy: 12, type: 'warm', delay: '0.75s' },
      { cx: 295, cy: 24, type: 'pink', delay: '0.2s' },
      { cx: 360, cy: 33, type: 'warm', delay: '0.6s' },
      { cx: 430, cy: 36, type: 'pink', delay: '0.35s' },
      { cx: 500, cy: 31, type: 'warm', delay: '0.8s' },
      { cx: 575, cy: 18, type: 'pink', delay: '0.15s' },
      { cx: 645, cy: 28, type: 'warm', delay: '0.55s' },
      { cx: 715, cy: 36, type: 'pink', delay: '0.9s' },
      { cx: 785, cy: 32, type: 'warm', delay: '0.3s' },
      { cx: 855, cy: 20, type: 'pink', delay: '0.7s' },
      { cx: 925, cy: 14, type: 'warm', delay: '0.4s' },
      { cx: 995, cy: 25, type: 'pink', delay: '0.65s' },
      { cx: 1065, cy: 34, type: 'warm', delay: '0.1s' },
      { cx: 1135, cy: 35, type: 'pink', delay: '0.85s' },
      { cx: 1205, cy: 27, type: 'warm', delay: '0.45s' },
      { cx: 1275, cy: 18, type: 'pink', delay: '0.2s' },
      { cx: 1345, cy: 25, type: 'warm', delay: '0.7s' },
    ],
    []
  );

  const renderCornerBauble = (side) => (
    <Box
      sx={{
        position: 'absolute',
        top: { xs: 14, sm: 22, md: 28 },
        ...(side === 'left'
          ? { left: { xs: 10, sm: 28, md: 52 } }
          : { right: { xs: 10, sm: 28, md: 52 } }),
        width: { xs: 56, sm: 80, md: 104 },
        height: { xs: 76, sm: 108, md: 136 },
        transformOrigin: 'top center',
        animation: isLoaded
          ? `${ornamentSwing} 3.2s ease-in-out infinite alternate ${side === 'right' ? '0.6s' : '0s'}`
          : 'none',
        pointerEvents: 'none',
        zIndex: 4,
      }}
    >
      <svg viewBox="0 0 110 145" width="100%" height="100%">
        <defs>
          <radialGradient id={`startBauble-${side}`} cx="34%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="42%" stopColor="#2563eb" />
            <stop offset="82%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0f1b4c" />
          </radialGradient>
          <filter id={`baubleShadow-${side}`} x="-20%" y="-15%" width="140%" height="145%">
            <feDropShadow dx="0" dy="10" stdDeviation="6" floodColor="#16245e" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Hanging cord */}
        <line x1="55" y1="0" x2="55" y2="30" stroke="#7c96d6" strokeWidth="2.2" />

        {/* Satin Blue Bow */}
        <g transform="translate(55, 22)">
          <path d="M-2,0 C-18,-14 -26,2 -14,9 C-8,12 -3,5 -2,0 Z" fill="#3b82f6" stroke="#bfdbfe" strokeWidth="0.8" />
          <path d="M2,0 C18,-14 26,2 14,9 C8,12 3,5 2,0 Z" fill="#2563eb" stroke="#bfdbfe" strokeWidth="0.8" />
          <path d="M-2,3 L-11,22 L-4,20 Z" fill="#1d4ed8" />
          <path d="M2,3 L11,22 L4,20 Z" fill="#1e3a8a" />
          <circle cx="0" cy="2" r="4.2" fill="#93c5fd" />
        </g>

        {/* Gold Cap */}
        <rect x="46" y="34" width="18" height="10" rx="3" fill="#e5b36d" stroke="#fff3d6" strokeWidth="0.8" />
        <circle cx="55" cy="31" r="4" fill="none" stroke="#e5b36d" strokeWidth="2" />

        {/* Glossy 3D Dark Blue Bauble */}
        <circle
          cx="55"
          cy="86"
          r="43"
          fill={`url(#startBauble-${side})`}
          filter={`url(#baubleShadow-${side})`}
        />
        {/* Inner Rim Reflection */}
        <circle cx="55" cy="86" r="40" fill="none" stroke="rgba(191,219,254,0.38)" strokeWidth="1.5" />
        {/* Window Specular Gloss */}
        <ellipse
          cx="39"
          cy="68"
          rx="13"
          ry="7.5"
          transform="rotate(-32 39 68)"
          fill="rgba(255,255,255,0.62)"
        />
        <circle cx="29" cy="82" r="3.2" fill="rgba(255,255,255,0.5)" />
        {/* Bottom Bounce Glow */}
        <path
          d="M 32 114 Q 55 126 78 114"
          fill="none"
          stroke="rgba(147, 197, 253, 0.45)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </Box>
  );

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        pointerEvents: 'none',
        zIndex: 5,
        animation: isLoaded ? `${garlandDrop} 0.6s ease-out forwards` : 'none',
      }}
    >
      {/* Draped Rose-Gold Garland Wire + Twinkling Bulbs */}
      <Box sx={{ width: '100%', height: { xs: 42, sm: 54, md: 64 }, overflow: 'visible' }}>
        <svg
          viewBox="0 0 1400 66"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <defs>
            <radialGradient id="bulbWarm" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#fff3d6" />
              <stop offset="100%" stopColor="#f5c98b" />
            </radialGradient>
            <radialGradient id="bulbPink" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="55%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </radialGradient>
            <filter id="bulbGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Swagged Wire Path */}
          <path
            d="M -10,6 Q 115,44 235,6 Q 405,56 575,8 Q 715,52 865,10 Q 1045,56 1270,8 Q 1340,34 1410,12"
            fill="none"
            stroke="#5a72b8"
            strokeWidth="2.2"
          />

          {/* Twinkling Bulbs */}
          {bulbs.map((b, i) => (
            <g
              key={i}
              style={{
                transformOrigin: `${b.cx}px ${b.cy}px`,
                animation: `${twinkle} 2s ease-in-out infinite ${b.delay}`,
              }}
            >
              <line x1={b.cx} y1={b.cy - 4} x2={b.cx} y2={b.cy + 5} stroke="#5a72b8" strokeWidth="1.5" />
              <rect x={b.cx - 2.5} y={b.cy + 4} width="5" height="3.5" rx="1" fill="#d9a566" />
              <circle
                cx={b.cx}
                cy={b.cy + 14}
                r={b.type === 'warm' ? 7.5 : 7}
                fill={b.type === 'warm' ? 'url(#bulbWarm)' : 'url(#bulbPink)'}
                filter="url(#bulbGlow)"
              />
            </g>
          ))}
        </svg>
      </Box>

      {/* Left & Right Hanging Pink Baubles */}
      {renderCornerBauble('left')}
      {renderCornerBauble('right')}
    </Box>
  );
};

const AmbientSnowflakesAndSparkles = ({ isLoaded }) => {
  const snowflakes = useMemo(
    () => [
      { top: '14%', left: '17%', size: { xs: 20, sm: 28, md: 34 }, delay: '0s' },
      { top: '34%', left: '10%', size: { xs: 24, sm: 34, md: 42 }, delay: '0.6s' },
      { top: '57%', left: '9%', size: { xs: 16, sm: 22, md: 28 }, delay: '1.1s' },
      { bottom: '16%', left: '18%', size: { xs: 18, sm: 26, md: 32 }, delay: '0.3s' },
      { top: '14%', right: '17%', size: { xs: 20, sm: 28, md: 34 }, delay: '0.8s' },
      { top: '36%', right: '9%', size: { xs: 24, sm: 34, md: 42 }, delay: '0.2s' },
      { top: '59%', right: '9%', size: { xs: 18, sm: 26, md: 32 }, delay: '1.3s' },
      { bottom: '11%', right: '6%', size: { xs: 20, sm: 28, md: 36 }, delay: '0.5s' },
    ],
    []
  );

  const stars = useMemo(
    () => [
      { top: '24%', left: '24%', size: 12, delay: '0.1s' },
      { top: '44%', left: '16%', size: 10, delay: '0.7s' },
      { bottom: '28%', left: '25%', size: 14, delay: '1.2s' },
      { top: '23%', right: '24%', size: 12, delay: '0.4s' },
      { top: '47%', right: '16%', size: 10, delay: '0.9s' },
      { bottom: '25%', right: '22%', size: 14, delay: '0.3s' },
    ],
    []
  );

  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2, overflow: 'hidden' }}>
      {/* Soft Pastel Bokeh Spots */}
      {[
        { top: '20%', left: '5%', size: 70 },
        { bottom: '8%', left: '3%', size: 110 },
        { top: '28%', right: '4%', size: 90 },
        { bottom: '15%', right: '12%', size: 80 },
      ].map((b, i) => (
        <Box
          key={`bokeh-${i}`}
          sx={{
            position: 'absolute',
            top: b.top,
            left: b.left,
            right: b.right,
            bottom: b.bottom,
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)',
            filter: 'blur(4px)',
          }}
        />
      ))}

      {/* Paper-Cut White Snowflakes */}
      {snowflakes.map((sf, idx) => (
        <Box
          key={`sf-${idx}`}
          sx={{
            position: 'absolute',
            top: sf.top,
            left: sf.left,
            right: sf.right,
            bottom: sf.bottom,
            width: sf.size,
            height: sf.size,
            animation: isLoaded ? `${snowflakeDrift} 4.5s ease-in-out infinite ${sf.delay}` : 'none',
            filter: 'drop-shadow(0 3px 6px rgba(30, 58, 138, 0.18))',
          }}
        >
          <svg viewBox="0 0 40 40" width="100%" height="100%">
            <g transform="translate(20, 20)">
              {[0, 60, 120].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <line x1="0" y1="-16" x2="0" y2="16" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
                  <polyline points="-4.5,-10 0,-6.5 4.5,-10" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <polyline points="-4.5,10 0,6.5 4.5,10" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ))}
              <circle cx="0" cy="0" r="2.6" fill="#ffffff" />
            </g>
          </svg>
        </Box>
      ))}

      {/* Twinkling Starlight Sparkles */}
      {stars.map((st, idx) => (
        <Box
          key={`star-${idx}`}
          sx={{
            position: 'absolute',
            top: st.top,
            left: st.left,
            right: st.right,
            bottom: st.bottom,
            fontSize: st.size,
            color: '#ffffff',
            textShadow: '0 0 10px rgba(255,255,255,0.95)',
            animation: isLoaded ? `${sparkleStar} 2.6s ease-in-out infinite ${st.delay}` : 'none',
            userSelect: 'none',
          }}
        >
          ✦
        </Box>
      ))}
    </Box>
  );
};

const Metallic2027WithFireworks = ({ isLoaded }) => {
  const renderFirework = (side) => (
    <Box
      sx={{
        position: 'relative',
        width: { xs: 56, sm: 92, md: 122 },
        height: { xs: 56, sm: 92, md: 122 },
        flexShrink: 0,
        opacity: isLoaded ? 0.9 : 0,
        animation: isLoaded
          ? `${fireworkBurst} 0.85s ease-out forwards, ${fireworkPulse} 3.4s ease-in-out 0.9s infinite ${side === 'right' ? '0.4s' : '0s'}`
          : 'none',
        pointerEvents: 'none',
      }}
    >
      <svg viewBox="0 0 140 140" width="100%" height="100%">
        <defs>
          <linearGradient id={`fwGrad-${side}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="50%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <g transform="translate(70, 70)">
          {Array.from({ length: 18 }).map((_, idx) => {
            const angle = idx * 20;
            const rOuter = idx % 2 === 0 ? 58 : 42;
            return (
              <g key={idx} transform={`rotate(${angle})`}>
                <line
                  x1="0"
                  y1="-10"
                  x2="0"
                  y2={-rOuter}
                  stroke={`url(#fwGrad-${side})`}
                  strokeWidth={idx % 2 === 0 ? '1.6' : '1.1'}
                  strokeLinecap="round"
                  strokeDasharray={idx % 2 === 0 ? 'none' : '4 4'}
                />
                <circle
                  cx="0"
                  cy={-rOuter - 4}
                  r={idx % 2 === 0 ? '2.2' : '1.4'}
                  fill={idx % 3 === 0 ? '#1d4ed8' : '#60a5fa'}
                />
              </g>
            );
          })}
          <circle cx="0" cy="0" r="3.5" fill="#bfdbfe" />
        </g>
      </svg>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: { xs: 0.5, sm: 1.5, md: 2.5 },
        width: '100%',
        maxWidth: 820,
        px: { xs: 1, sm: 2 },
        boxSizing: 'border-box',
      }}
    >
      {renderFirework('left')}

      {/* Center 3D Metallic Pink-Gold 2027 */}
      <Box
        sx={{
          position: 'relative',
          width: { xs: 215, sm: 330, md: 430 },
          maxWidth: '64vw',
          flexShrink: 1,
          animation: isLoaded
            ? `${numPopIn} 0.75s cubic-bezier(0.2, 0.85, 0.25, 1) forwards, ${numFloat} 4s ease-in-out 0.8s infinite`
            : 'none',
          opacity: isLoaded ? 1 : 0,
        }}
      >
        <svg viewBox="0 0 540 165" width="100%" style={{ display: 'block', height: 'auto', overflow: 'visible' }}>
          <defs>
            <linearGradient id="startGoldRim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#eef4ff" />
              <stop offset="35%" stopColor="#93b4f5" />
              <stop offset="72%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#c7d8fa" />
            </linearGradient>
            <linearGradient id="startPinkFace" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="36%" stopColor="#2563eb" />
              <stop offset="76%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f1b4c" />
            </linearGradient>
            <linearGradient id="startPinkGloss" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="46%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <filter id="start2027Shadow" x="-15%" y="-15%" width="130%" height="145%">
              <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#0f1b4c" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* 3D Extrusion Depth */}
          <text
            x="273"
            y="134"
            textAnchor="middle"
            fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize="140"
            letterSpacing="6"
            fill="#0d1538"
            stroke="#0d1538"
            strokeWidth="12"
            strokeLinejoin="round"
            filter="url(#start2027Shadow)"
          >
            2027
          </text>

          {/* Gold Rim Bevel */}
          <text
            x="268"
            y="129"
            textAnchor="middle"
            fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize="140"
            letterSpacing="6"
            fill="url(#startGoldRim)"
            stroke="url(#startGoldRim)"
            strokeWidth="11"
            strokeLinejoin="round"
          >
            2027
          </text>

          {/* Glossy Pink Body */}
          <text
            x="268"
            y="129"
            textAnchor="middle"
            fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize="140"
            letterSpacing="6"
            fill="url(#startPinkFace)"
          >
            2027
          </text>

          {/* Specular Top Shine */}
          <text
            x="268"
            y="127"
            textAnchor="middle"
            fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize="140"
            letterSpacing="6"
            fill="url(#startPinkGloss)"
          >
            2027
          </text>
        </svg>
      </Box>

      {renderFirework('right')}
    </Box>
  );
};

// ============================================================
// START PAGE (CHRISTMAS & NEW YEAR 2027 EDITION)
// ============================================================

const StartPage = () => {
  const navigate = useNavigate();
  const [isLoaded, setIsLoaded] = useState(false);

  // Apply the New Year 2027 theme (stored + CSS variables + meta theme-color).
  useEffect(() => {
    try {
      localStorage.setItem('appTheme', JSON.stringify(DEFAULT_NEW_YEAR_THEME));
    } catch (e) {
      // Ignore storage write issues
    }

    const root = document.documentElement;
    root.style.setProperty('--primary-color', '#1e3a8a');
    root.style.setProperty('--background-color', DEFAULT_NEW_YEAR_THEME.colors.background);
    root.style.setProperty('--surface-color', DEFAULT_NEW_YEAR_THEME.colors.surface);
    root.style.setProperty('--text-color', DEFAULT_NEW_YEAR_THEME.colors.text);

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', '#1e3a8a');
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

      // No session -> play the holiday splash, then go to sign-in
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
        height: '100dvh',
        minHeight: '100dvh',
        width: '100vw',
        background: CHRISTMAS_PALETTE.bgGradient,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        margin: 0,
        px: { xs: 2, sm: 3 },
        pt: 'max(env(safe-area-inset-top, 0px), 36px)',
        pb: 'max(env(safe-area-inset-bottom, 0px), 24px)',
        boxSizing: 'border-box',
        fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      {/* Top String Lights & Swinging Pink Baubles */}
      <TopGarlandAndBaubles isLoaded={isLoaded} />

      {/* Paper-Cut Snowflakes, Bokeh & Sparkles */}
      <AmbientSnowflakesAndSparkles isLoaded={isLoaded} />

      {/* ── CENTER STAGE (Responsive vertical stack) ── */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 6,
          width: '100%',
          maxWidth: 860,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: { xs: 1.1, sm: 1.5, md: 1.8 },
        }}
      >
        {/* Juicy Holiday Logo with 3D Animatic Entrance + Float + Light Sweep */}
        <Box
          sx={{
            position: 'relative',
            width: { xs: 210, sm: 290, md: 360 },
            maxWidth: '72vw',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            perspective: '1000px',
            transformStyle: 'preserve-3d',
            animation: isLoaded
              ? `${logoTumbleIn} 0.85s cubic-bezier(0.18, 0.8, 0.22, 1) forwards, ${logoFloat} 4s ease-in-out 0.9s infinite`
              : 'none',
            opacity: isLoaded ? 1 : 0,
            filter: 'drop-shadow(0 12px 18px rgba(30, 58, 138, 0.2))',
            overflow: 'hidden',
          }}
        >
          <Box
            component="img"
            src={juicyLogo}
            alt="Juicy Holiday Logo"
            sx={{
              display: 'block',
              width: '100%',
              height: 'auto',
              objectFit: 'contain',
              userSelect: 'none',
              WebkitUserDrag: 'none',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: '-15%',
              left: '-20%',
              width: '20%',
              height: '130%',
              background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.7), transparent)',
              filter: 'blur(4px)',
              transform: 'translateX(-160%) skewX(-18deg)',
              pointerEvents: 'none',
              animation: isLoaded ? `${logoLightSweep} 2.6s ease-in-out 0.85s infinite` : 'none',
            }}
          />
        </Box>

        {/* MERRY CHRISTMAS & HAPPY NEW YEAR Eyebrow */}
        <Typography
          sx={{
            fontSize: { xs: '0.68rem', sm: '0.84rem', md: '0.92rem' },
            fontWeight: 800,
            letterSpacing: { xs: '0.13em', sm: '0.22em' },
            textTransform: 'uppercase',
            color: '#1e3a8a',
            mt: { xs: 0.2, sm: 0.4 },
            animation: isLoaded ? `${slideUpFade} 0.6s ease-out 0.15s both` : 'none',
            opacity: isLoaded ? 1 : 0,
          }}
        >
          MERRY CHRISTMAS &amp; HAPPY NEW YEAR
        </Typography>

        {/* Giant 3D Pink-Gold 2027 + Fireworks */}
        <Metallic2027WithFireworks isLoaded={isLoaded} />

        {/* Tagline */}
        <Typography
          sx={{
            fontSize: { xs: '1.05rem', sm: '1.3rem', md: '1.48rem' },
            fontWeight: 800,
            color: '#0f1b4c',
            letterSpacing: '-0.015em',
            lineHeight: 1.25,
            mt: { xs: 0.2, sm: 0.5 },
            animation: isLoaded ? `${slideUpFade} 0.6s ease-out 0.25s both` : 'none',
            opacity: isLoaded ? 1 : 0,
          }}
        >
          Make a festive vibe. Feel alive!
        </Typography>

        {/* FROM LIFECHANGERS IND */}
        <Typography
          sx={{
            fontSize: { xs: '0.66rem', sm: '0.76rem', md: '0.8rem' },
            fontWeight: 700,
            letterSpacing: { xs: '0.16em', sm: '0.22em' },
            textTransform: 'uppercase',
            color: '#33417a',
            mt: { xs: -0.4, sm: -0.5 },
            animation: isLoaded ? `${slideUpFade} 0.6s ease-out 0.35s both` : 'none',
            opacity: isLoaded ? 1 : 0,
          }}
        >
          FROM LIFECHANGERS IND
        </Typography>

        {/* Pink Progress Pill + Loading Juicy... */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1,
            mt: { xs: 1, sm: 1.8 },
            width: '100%',
            animation: isLoaded ? `${slideUpFade} 0.6s ease-out 0.4s both` : 'none',
            opacity: isLoaded ? 1 : 0,
          }}
        >
          <Box
            sx={{
              width: { xs: '62vw', sm: 250, md: 270 },
              maxWidth: 280,
              height: 8,
              borderRadius: '9999px',
              backgroundColor: 'rgba(30, 58, 138, 0.18)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <Box
              sx={{
                position: 'relative',
                height: '100%',
                borderRadius: '9999px',
                background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 100%)',
                boxShadow: '0 0 12px rgba(30, 58, 138, 0.45)',
                animation: isLoaded ? `${progressFill} 1.65s cubic-bezier(0.25, 0.8, 0.25, 1) forwards` : 'none',
                width: '8%',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '40%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)',
                  animation: isLoaded ? `${loadingShine} 1.1s ease-in-out infinite` : 'none',
                }}
              />
            </Box>
          </Box>

          <Typography
            sx={{
              fontSize: { xs: '0.74rem', sm: '0.8rem' },
              fontWeight: 600,
              color: '#2c3d7a',
              letterSpacing: '0.02em',
            }}
          >
            Loading Juicy...
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StartPage;
