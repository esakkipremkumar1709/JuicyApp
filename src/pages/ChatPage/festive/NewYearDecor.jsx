import React from 'react';
import { Box } from '@mui/material';

/* =====================================================================
   New Year 2027 Festive Theme Module
   Midnight indigo, royal violet & soft lavender aesthetic.
   Purely visual helpers & components — never alters app business logic.
   ===================================================================== */

export const NEW_YEAR_THEME_ID = 'newyear-2027';
export const NEW_YEAR_DEFAULT_MIGRATION_KEY = 'juicy_newyear_2027_default_applied';

export const DEFAULT_NEW_YEAR_THEME = {
  id: NEW_YEAR_THEME_ID,
  name: '✨ New Year 2027',
  description: 'Midnight indigo, violet & icy lavender New Year 2027 edition',
  colors: {
    primary: 'linear-gradient(135deg, #4f4699 0%, #685ec2 55%, #9b92f0 100%)',
    background: '#f5f6fc',
    surface: '#ffffff',
    text: '#191c36',
  },
  icon: '✨',
};

export const isNewYearThemeId = (id) => {
  const s = String(id || '').toLowerCase();
  return s.includes('newyear') || s.includes('new-year') || s.includes('new_year') || s.includes('2027');
};

export const isNewYearThemeActive = () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const saved = localStorage.getItem('appTheme');
    if (!saved) return false;
    const parsed = JSON.parse(saved);
    return isNewYearThemeId(parsed?.id);
  } catch (e) {
    return false;
  }
};

export const ensureNewYearDefaultTheme = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const alreadyMigrated = localStorage.getItem(NEW_YEAR_DEFAULT_MIGRATION_KEY);
      const existingTheme = localStorage.getItem('appTheme');
      if (!alreadyMigrated || !existingTheme) {
        localStorage.setItem('appTheme', JSON.stringify(DEFAULT_NEW_YEAR_THEME));
        localStorage.setItem(NEW_YEAR_DEFAULT_MIGRATION_KEY, '1');
      }
    }
  } catch (e) {}
};

// Shared palette tokens matching the New Year 2027 design
export const NEW_YEAR_COLORS = {
  railBg: '#141733',
  railBorder: 'rgba(170, 178, 255, 0.12)',
  railBrandBg: '#d4cfff',
  railBrandIcon: '#1a1d3a',
  railActiveBg: '#4c4492',
  railActiveIcon: '#f4f2ff',
  railIcon: '#9399c4',
  listBg: '#dce5f7',
  listBorder: 'rgba(29, 44, 107, 0.34)',
  cardBg: '#ffffff',
  cardBorder: 'rgba(29, 44, 107, 0.34)',
  cardHoverBorder: '#1f2e70',
  navyText: '#191b35',
  mutedText: '#7c82a6',
  subLabelText: '#8c91b5',
  accent: '#4d4593',
  accentHover: '#5b52a8',
  accentSoft: '#e8e7f9',
  accentText: '#5c53b5',
  pillBg: '#d3cfff',
  pillText: '#191d42',
  paneBg: '#111530',
  paneGradient: 'radial-gradient(ellipse at 54% 38%, #1f2654 0%, #14193a 52%, #0e1128 100%)',
  paneBorder: 'rgba(165, 173, 255, 0.14)',
  archBorder: 'rgba(168, 174, 255, 0.24)',
  serifFont: '"Playfair Display", "Georgia", "Times New Roman", serif',
};

// Sleek midnight-violet & silver-lavender festive cap for avatars
export const NewYearHat = ({ size = 28 }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      position: 'absolute',
      top: -(size * 0.38),
      left: '50%',
      width: size,
      height: size * 0.88,
      transform: 'translateX(-38%) rotate(14deg)',
      transformOrigin: 'bottom center',
      pointerEvents: 'none',
      zIndex: 4,
      filter: 'drop-shadow(0 1px 2px rgba(17, 21, 48, 0.32))',
      display: 'block',
      willChange: 'transform',
      animation: 'nyHatSway 3s ease-in-out infinite',
      '@keyframes nyHatSway': {
        '0%, 100%': { transform: 'translateX(-38%) rotate(14deg)' },
        '25%': { transform: 'translateX(-38%) rotate(9deg) translateY(-1px)' },
        '50%': { transform: 'translateX(-38%) rotate(17deg)' },
        '75%': { transform: 'translateX(-38%) rotate(11deg) translateY(-1px)' },
      },
      '& .ny-pom': {
        transformBox: 'fill-box',
        transformOrigin: 'center',
        animation: 'nyPomGlow 1.8s ease-in-out infinite',
      },
      '@keyframes nyPomGlow': {
        '0%, 100%': { transform: 'scale(1)', opacity: 0.92 },
        '50%': { transform: 'scale(1.16)', opacity: 1 },
      },
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
        '& .ny-pom': { animation: 'none' },
      },
    }}
  >
    <svg viewBox="0 0 64 56" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="nyHatConeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9c8dff" />
          <stop offset="55%" stopColor="#5b4db0" />
          <stop offset="100%" stopColor="#2e2a6e" />
        </linearGradient>
      </defs>
      <path d="M10 46 C12 22 28 8 50 10 C46 18 48 30 54 46 Z" fill="url(#nyHatConeGrad)" />
      <path d="M14 42 C18 28 28 16 42 13 C38 22 39 33 43 42 Z" fill="#c7d2fe" opacity="0.24" />
      <rect x="4" y="41" width="56" height="13" rx="6.5" fill="#f1f0ff" />
      <rect x="6" y="43" width="52" height="3.5" rx="1.75" fill="#ffffff" opacity="0.85" />
      <circle className="ny-pom" cx="52" cy="10" r="7" fill="#e9e6ff" />
      <path d="M52 5.5 L53.3 8.7 L56.5 10 L53.3 11.3 L52 14.5 L50.7 11.3 L47.5 10 L50.7 8.7 Z" fill="#ffffff" />
    </svg>
  </Box>
);

// Twinkling starfield dots for midnight navy backgrounds
const STAR_POINTS = [
  { x: 11, y: 18, s: 2.2, d: 0.2, kind: 'dot' },
  { x: 18, y: 42, s: 1.8, d: 1.4, kind: 'dot' },
  { x: 24, y: 29, s: 10, d: 0.6, kind: 'star' },
  { x: 27, y: 58, s: 2.4, d: 2.1, kind: 'dot' },
  { x: 31, y: 69, s: 8, d: 1.0, kind: 'star' },
  { x: 36, y: 38, s: 1.8, d: 2.8, kind: 'dot' },
  { x: 42, y: 16, s: 2.0, d: 0.9, kind: 'dot' },
  { x: 46, y: 74, s: 2.0, d: 1.7, kind: 'dot' },
  { x: 56, y: 14, s: 2.2, d: 2.3, kind: 'dot' },
  { x: 64, y: 61, s: 1.9, d: 0.4, kind: 'dot' },
  { x: 70, y: 26, s: 2.1, d: 1.5, kind: 'dot' },
  { x: 75, y: 56, s: 11, d: 0.8, kind: 'star' },
  { x: 80, y: 42, s: 2.0, d: 2.6, kind: 'dot' },
  { x: 84, y: 68, s: 2.2, d: 1.2, kind: 'dot' },
  { x: 89, y: 24, s: 1.8, d: 2.0, kind: 'dot' },
  { x: 22, y: 76, s: 1.6, d: 2.4, kind: 'dot' },
  { x: 62, y: 48, s: 1.5, d: 0.3, kind: 'dot' },
  { x: 38, y: 55, s: 1.6, d: 1.9, kind: 'dot' },
  { x: 72, y: 38, s: 1.7, d: 2.9, kind: 'dot' },
  { x: 14, y: 62, s: 1.8, d: 1.1, kind: 'dot' },
  { x: 92, y: 51, s: 1.9, d: 0.5, kind: 'dot' },
  { x: 49, y: 22, s: 1.6, d: 1.8, kind: 'dot' },
  { x: 33, y: 47, s: 2.0, d: 0.7, kind: 'dot' },
  { x: 67, y: 72, s: 1.8, d: 2.2, kind: 'dot' },
];

export const NewYearStarfield = React.memo(({ dense = false }) => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: 0,
      '@keyframes nyTwinkle': {
        '0%, 100%': { opacity: 0.22, transform: 'scale(0.85)' },
        '50%': { opacity: 0.9, transform: 'scale(1.15)' },
      },
      '& .ny-st': {
        position: 'absolute',
        animation: 'nyTwinkle 3.6s ease-in-out infinite',
        willChange: 'opacity, transform',
      },
      '@media (prefers-reduced-motion: reduce)': {
        '& .ny-st': { animation: 'none', opacity: 0.45 },
      },
    }}
  >
    {STAR_POINTS.map((p, i) => (
      p.kind === 'star' ? (
        <Box
          key={i}
          className="ny-st"
          sx={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: dense ? p.s * 1.15 : p.s,
            height: dense ? p.s * 1.15 : p.s,
            animationDelay: `${p.d}s`,
          }}
        >
          <svg viewBox="0 0 24 24" width="100%" height="100%">
            <path d="M12 2L14 9.5L21.5 12L14 14.5L12 22L10 14.5L2.5 12L10 9.5Z" fill="#d9dcff" />
          </svg>
        </Box>
      ) : (
        <Box
          key={i}
          className="ny-st"
          sx={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.s,
            height: p.s,
            borderRadius: '50%',
            bgcolor: i % 3 === 0 ? '#a9b8ff' : '#e4e7ff',
            boxShadow: '0 0 6px rgba(178, 188, 255, 0.7)',
            animationDelay: `${p.d}s`,
          }}
        />
      )
    ))}
  </Box>
));

// Glossy 3D hanging bauble ornament matching the hero visual
export const NewYearBauble = ({
  size = 54,
  stringLength = 86,
  variant = 'purple',
  swayDelay = 0,
  stringTone = 'light',
  style = {},
}) => {
  const isBlue = variant === 'blue';
  const isGold = variant === 'gold';
  const gradId = `nyBauble_${variant}_${size}`;
  const glowColor = isGold
    ? 'rgba(217, 158, 30, 0.42)'
    : isBlue
      ? 'rgba(59, 108, 214, 0.48)'
      : 'rgba(134, 79, 209, 0.46)';
  const stops = isGold
    ? ['#fffdf0', '#fde08a', '#d99e1e', '#7c5308']
    : isBlue
      ? ['#f4faff', '#a5caff', '#5d84db', '#2c3d8a']
      : ['#fff0ff', '#cf96ff', '#864fd1', '#3b2170'];
  const capFill = isGold ? '#f5dca0' : isBlue ? '#c3d5f7' : '#d5c7f7';
  const stringBg = stringTone === 'dark'
    ? 'linear-gradient(180deg, rgba(29,44,107,0.16) 0%, rgba(29,44,107,0.62) 100%)'
    : 'linear-gradient(180deg, rgba(200,206,255,0.08) 0%, rgba(200,206,255,0.6) 100%)';

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none',
        userSelect: 'none',
        transformOrigin: 'top center',
        animation: 'nyOrnamentSway 5.6s ease-in-out infinite',
        animationDelay: `${swayDelay}s`,
        '@keyframes nyOrnamentSway': {
          '0%, 100%': { transform: 'rotate(-3.2deg)' },
          '50%': { transform: 'rotate(3.2deg)' },
        },
        '@keyframes nyOrnamentSparkle': {
          '0%, 100%': { opacity: 0.55, transform: 'scale(0.86)' },
          '50%': { opacity: 1, transform: 'scale(1.18)' },
        },
        '& .ny-bauble-sparkle': {
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: 'nyOrnamentSparkle 2.8s ease-in-out infinite',
          animationDelay: `${swayDelay}s`,
        },
        '@media (prefers-reduced-motion: reduce)': {
          animation: 'none',
          '& .ny-bauble-sparkle': { animation: 'none' },
        },
        ...style,
      }}
    >
      {/* Hanging string */}
      <Box
        sx={{
          width: '1.2px',
          height: stringLength,
          background: stringBg,
        }}
      />
      {/* Glossy 3D sphere */}
      <Box
        sx={{
          position: 'relative',
          width: size,
          height: size + 8,
          mt: '-2px',
          filter: `drop-shadow(0 4px ${Math.round(size * 0.34)}px ${glowColor})`,
        }}
      >
        <svg viewBox="0 0 64 72" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
              <stop offset="0%" stopColor={stops[0]} />
              <stop offset="28%" stopColor={stops[1]} />
              <stop offset="68%" stopColor={stops[2]} />
              <stop offset="100%" stopColor={stops[3]} />
            </radialGradient>
          </defs>
          {/* Cap & ring */}
          <circle cx="32" cy="5.5" r="3" fill="none" stroke={stringTone === 'dark' ? '#1d2c6b' : capFill} strokeWidth="1.6" />
          <rect x="26" y="8" width="12" height="5.5" rx="2" fill={capFill} stroke={stringTone === 'dark' ? 'rgba(29,44,107,0.45)' : 'none'} strokeWidth="0.9" />
          {/* Sphere */}
          <circle cx="32" cy="40" r="27" fill={`url(#${gradId})`} />
          {/* Soft highlight arcs */}
          <ellipse cx="32" cy="40" rx="26.2" ry="9" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1" />
          <ellipse cx="32" cy="40" rx="11" ry="26" fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1" />
          {/* Specular sparkle */}
          <ellipse cx="22" cy="27" rx="7" ry="4.5" transform="rotate(-28 22 27)" fill="#ffffff" opacity="0.62" />
          <path className="ny-bauble-sparkle" d="M32 31 L33.8 36.8 L39.5 38.5 L33.8 40.2 L32 46 L30.2 40.2 L24.5 38.5 L30.2 36.8 Z" fill="#ffffff" opacity="0.82" />
        </svg>
      </Box>
    </Box>
  );
};

// Center arch hero centerpiece matching the midnight New Year design
export const NewYearHeroArch = () => (
  <Box
    sx={{
      position: 'relative',
      width: { xs: 280, sm: 340, md: 368 },
      height: { xs: 250, sm: 295, md: 312 },
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      mx: 'auto',
      borderRadius: '999px 999px 26px 26px',
      border: `1px solid ${NEW_YEAR_COLORS.archBorder}`,
      background:
        'radial-gradient(ellipse at 50% 45%, rgba(110, 102, 224, 0.14) 0%, rgba(30, 36, 82, 0.24) 60%, rgba(15, 19, 46, 0.35) 100%)',
      boxShadow:
        'inset 0 1px 28px rgba(145, 152, 255, 0.1), 0 18px 48px rgba(7, 9, 26, 0.45)',
      px: 3,
      pt: 4.5,
      pb: 3,
      userSelect: 'none',
    }}
  >
    {/* Subtle inner arch line + concentric oval flourish */}
    <Box
      aria-hidden="true"
      component="svg"
      viewBox="0 0 368 312"
      preserveAspectRatio="none"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <path
        d="M14 282 L14 168 A170 156 0 0 1 354 168 L354 282 A16 16 0 0 1 338 298 L30 298 A16 16 0 0 1 14 282 Z"
        fill="none"
        stroke="rgba(168, 174, 255, 0.11)"
        strokeWidth="1"
      />
      <ellipse
        cx="184"
        cy="176"
        rx="128"
        ry="96"
        fill="none"
        stroke="rgba(168, 174, 255, 0.12)"
        strokeWidth="1"
      />
    </Box>

    {/* Hanging glossy 3D baubles overlapping the arch sides */}
    <NewYearBauble
      size={58}
      stringLength={105}
      variant="purple"
      swayDelay={0}
      style={{ top: -22, left: -24, zIndex: 3 }}
    />
    <NewYearBauble
      size={50}
      stringLength={68}
      variant="blue"
      swayDelay={1.2}
      style={{ top: -22, right: 16, zIndex: 3 }}
    />
    <NewYearBauble
      size={30}
      stringLength={110}
      variant="purple"
      swayDelay={0.6}
      style={{ top: -22, right: -16, zIndex: 3 }}
    />

    {/* Top centered 4-point sparkle star */}
    <Box
      aria-hidden="true"
      sx={{
        width: 24,
        height: 24,
        mb: 1.5,
        position: 'relative',
        zIndex: 2,
        filter: 'drop-shadow(0 0 10px rgba(206, 212, 255, 0.78))',
      }}
    >
      <svg viewBox="0 0 24 24" width="100%" height="100%">
        <path
          d="M12 1.5 L14.3 9.7 L22.5 12 L14.3 14.3 L12 22.5 L9.7 14.3 L1.5 12 L9.7 9.7 Z"
          fill="#e2e5ff"
        />
      </svg>
    </Box>

    {/* Eyebrow */}
    <Box
      sx={{
        fontSize: { xs: '0.62rem', sm: '0.72rem' },
        fontWeight: 600,
        letterSpacing: '0.28em',
        textTransform: 'uppercase',
        color: '#a8b0e2',
        mb: 0.75,
        position: 'relative',
        zIndex: 2,
      }}
    >
      Happy New Year
    </Box>

    {/* Display Serif Year */}
    <Box
      sx={{
        fontFamily: NEW_YEAR_COLORS.serifFont,
        fontSize: { xs: '3.6rem', sm: '4.6rem', md: '5.1rem' },
        fontWeight: 700,
        lineHeight: 0.98,
        letterSpacing: '0.02em',
        background: 'linear-gradient(180deg, #e1e4ff 0%, #b1b4f5 55%, #8d88e6 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        filter: 'drop-shadow(0 6px 22px rgba(132, 128, 240, 0.35))',
        position: 'relative',
        zIndex: 2,
        mb: 1.8,
      }}
    >
      2027
    </Box>

    {/* Footer subtitle inside arch */}
    <Box
      sx={{
        fontSize: { xs: '0.58rem', sm: '0.66rem' },
        fontWeight: 500,
        letterSpacing: '0.26em',
        textTransform: 'uppercase',
        color: '#8f97cc',
        position: 'relative',
        zIndex: 2,
      }}
    >
      New Year Edition
    </Box>
  </Box>
);

// Subtle midnight shimmer backdrop for active chat pane / settings / tabs
export const NewYearChatScene = React.memo(() => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: 0,
      userSelect: 'none',
    }}
  >
    {/* Soft ambient indigo-violet glows */}
    <Box
      sx={{
        position: 'absolute',
        top: '-12%',
        left: '8%',
        width: 340,
        height: 340,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(110, 96, 224, 0.14) 0%, transparent 70%)',
      }}
    />
    <Box
      sx={{
        position: 'absolute',
        bottom: '-10%',
        right: '6%',
        width: 380,
        height: 380,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(96, 148, 240, 0.12) 0%, transparent 70%)',
      }}
    />
    <NewYearStarfield dense />
  </Box>
));

// Top-left sidebar rounded lavender brand mark
export const NewYearBrandMark = ({ onClick }) => (
  <Box
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onClick={onClick}
    aria-label="Juicy"
    sx={{
      width: 44,
      height: 44,
      borderRadius: '14px',
      background: NEW_YEAR_COLORS.railBrandBg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: NEW_YEAR_COLORS.railBrandIcon,
      boxShadow: '0 6px 18px rgba(10, 12, 34, 0.42), inset 0 1px 0 rgba(255,255,255,0.6)',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'transform 0.2s ease',
      mb: 0.75,
      flexShrink: 0,
      '&:hover': onClick ? { transform: 'scale(1.05)' } : {},
    }}
  >
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  </Box>
);

// Animated glowing 2027 New Year number candles perched on chat cards
const CANDLE_DIGITS = [
  { d: '2', x: 12, body: 'url(#nyCandleViolet)', delay: '0s' },
  { d: '0', x: 30, body: 'url(#nyCandleBlue)', delay: '-0.35s' },
  { d: '2', x: 48, body: 'url(#nyCandleLavender)', delay: '-0.7s' },
  { d: '7', x: 66, body: 'url(#nyCandleGold)', delay: '-1.05s' },
];

export const NewYear2027Candles = ({ width = 76, style = {} }) => {
  const height = Math.round(width * 0.36);
  return (
    <Box
      component="span"
      aria-hidden="true"
      sx={{
        position: 'absolute',
        display: 'inline-block',
        width,
        height,
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 5,
        filter: 'drop-shadow(0 2px 3px rgba(25, 38, 92, 0.28))',
        '@keyframes nyCandleFlicker': {
          '0%, 100%': { transform: 'scale(1, 1) rotate(-2deg)', opacity: 0.95 },
          '25%': { transform: 'scale(0.92, 1.1) rotate(2deg)', opacity: 1 },
          '50%': { transform: 'scale(1.06, 0.94) rotate(-1deg)', opacity: 0.88 },
          '75%': { transform: 'scale(0.95, 1.08) rotate(3deg)', opacity: 1 },
        },
        '@keyframes nyHaloPulse': {
          '0%, 100%': { opacity: 0.38, transform: 'scale(0.92)' },
          '50%': { opacity: 0.72, transform: 'scale(1.16)' },
        },
        '& .ny-flame': {
          transformBox: 'fill-box',
          transformOrigin: 'center bottom',
          animation: 'nyCandleFlicker 1.25s ease-in-out infinite',
        },
        '& .ny-halo': {
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: 'nyHaloPulse 1.6s ease-in-out infinite',
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& .ny-flame, & .ny-halo': { animation: 'none' },
        },
        ...style,
      }}
    >
      <svg viewBox="0 0 80 30" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="nyCandleViolet" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a59ef7" />
            <stop offset="100%" stopColor="#43388d" />
          </linearGradient>
          <linearGradient id="nyCandleBlue" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="nyCandleLavender" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#5b4db0" />
          </linearGradient>
          <linearGradient id="nyCandleGold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="nyFlameGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="55%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        {/* Subtle holder bar sitting cleanly along card top border */}
        <rect x="4" y="25.5" width="72" height="3.2" rx="1.6" fill="#1d2c6b" opacity="0.92" />
        <rect x="6" y="26.1" width="68" height="1" rx="0.5" fill="#93c5fd" opacity="0.45" />

        {CANDLE_DIGITS.map((c, idx) => (
          <g key={idx}>
            {/* Warm flame halo */}
            <circle
              className="ny-halo"
              cx={c.x}
              cy="6.5"
              r="5.2"
              fill="#fde047"
              style={{ animationDelay: c.delay }}
            />
            {/* Wick */}
            <line x1={c.x} y1="11.5" x2={c.x} y2="9.2" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
            {/* Flickering flame */}
            <path
              className="ny-flame"
              d={`M${c.x} 2.2 C${c.x + 2.8} 5.4 ${c.x + 2.4} 8.6 ${c.x} 9.6 C${c.x - 2.4} 8.6 ${c.x - 2.8} 5.4 ${c.x} 2.2 Z`}
              fill="url(#nyFlameGrad)"
              style={{ animationDelay: c.delay }}
            />
            {/* Digit wax candle */}
            <text
              x={c.x}
              y="26.2"
              textAnchor="middle"
              fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="16.5"
              fill={c.body}
              stroke="#19255e"
              strokeWidth="1.4"
              paintOrder="stroke fill"
            >
              {c.d}
            </text>
          </g>
        ))}
      </svg>
    </Box>
  );
};

// Animated New Year 2027 hanging ornament balls set for Calls, Search, Your Mood & Settings
const ORNAMENT_PRESETS = {
  calls: [
    { left: { xs: 10, sm: 22 }, size: 30, stringLength: 32, variant: 'purple', swayDelay: 0.1 },
    { left: { xs: 44, sm: 68 }, size: 22, stringLength: 52, variant: 'gold', swayDelay: 1.4, hideXs: true },
    { right: { xs: 12, sm: 24 }, size: 34, stringLength: 28, variant: 'blue', swayDelay: 0.6 },
    { right: { xs: 54, sm: 72 }, size: 24, stringLength: 54, variant: 'purple', swayDelay: 2.0 },
    { right: { xs: 88, sm: 112 }, size: 20, stringLength: 36, variant: 'gold', swayDelay: 1.1, hideXs: true },
  ],
  search: [
    { left: { xs: 8, sm: 20 }, size: 28, stringLength: 26, variant: 'blue', swayDelay: 0.3 },
    { left: { xs: 48, sm: 62 }, size: 22, stringLength: 48, variant: 'purple', swayDelay: 1.8, hideXs: true },
    { right: { xs: 10, sm: 26 }, size: 34, stringLength: 30, variant: 'gold', swayDelay: 0.8 },
    { right: { xs: 52, sm: 74 }, size: 26, stringLength: 52, variant: 'purple', swayDelay: 1.5 },
    { right: { xs: 92, sm: 116 }, size: 20, stringLength: 34, variant: 'blue', swayDelay: 2.4, hideXs: true },
  ],
  mood: [
    { left: { xs: 12, sm: 24 }, size: 28, stringLength: 24, variant: 'gold', swayDelay: 0.2, hideXs: true },
    { right: { xs: 14, sm: 28 }, size: 34, stringLength: 28, variant: 'purple', swayDelay: 0.5 },
    { right: { xs: 52, sm: 76 }, size: 24, stringLength: 50, variant: 'blue', swayDelay: 1.6 },
    { right: { xs: 88, sm: 114 }, size: 22, stringLength: 32, variant: 'gold', swayDelay: 2.2, hideXs: true },
  ],
  settings: [
    { left: { xs: 8, sm: 18 }, size: 28, stringLength: 26, variant: 'purple', swayDelay: 0.4, hideXs: true },
    { right: { xs: 10, sm: 26 }, size: 34, stringLength: 32, variant: 'blue', swayDelay: 0.2 },
    { right: { xs: 50, sm: 74 }, size: 26, stringLength: 56, variant: 'purple', swayDelay: 1.3 },
    { right: { xs: 88, sm: 116 }, size: 22, stringLength: 36, variant: 'gold', swayDelay: 2.1, hideXs: true },
  ],
  guide: [
    { left: { xs: 10, sm: 20 }, size: 24, stringLength: 22, variant: 'purple', swayDelay: 0.2, hideXs: true },
    { left: { xs: 42, sm: 58 }, size: 18, stringLength: 38, variant: 'gold', swayDelay: 1.1, hideXs: true },
    { right: { xs: 14, sm: 26 }, size: 26, stringLength: 24, variant: 'blue', swayDelay: 0.5 },
    { right: { xs: 50, sm: 68 }, size: 20, stringLength: 42, variant: 'purple', swayDelay: 1.6, hideXs: true },
  ],
};

export const NewYearHangingOrnaments = React.memo(({ preset = 'calls' }) => {
  const items = ORNAMENT_PRESETS[preset] || ORNAMENT_PRESETS.calls;
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 116,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 3,
      }}
    >
      {items.map((item, idx) => (
        <NewYearBauble
          key={idx}
          size={item.size}
          stringLength={item.stringLength}
          variant={item.variant}
          swayDelay={item.swayDelay}
          stringTone={preset === 'guide' ? 'light' : 'dark'}
          style={{
            top: 0,
            ...(item.left !== undefined ? { left: item.left } : {}),
            ...(item.right !== undefined ? { right: item.right } : {}),
            ...(item.hideXs ? { display: { xs: 'none', sm: 'flex' } } : {}),
          }}
        />
      ))}
    </Box>
  );
});

// Ambient twinkling starfield + soft radial glow backdrop for New Year modals & guides
export const NewYearGuideBackdrop = React.memo(() => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      pointerEvents: 'none',
      overflow: 'hidden',
      '@keyframes nyGuideFloat': {
        '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 0.55 },
        '50%': { transform: 'translate3d(12px, -10px, 0) scale(1.08)', opacity: 0.85 },
      },
      '@media (prefers-reduced-motion: reduce)': {
        '& .ny-guide-orb': { animation: 'none' },
      },
    }}
  >
    <Box
      className="ny-guide-orb"
      sx={{
        position: 'absolute',
        top: '-10%',
        left: '-8%',
        width: 280,
        height: 280,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139, 126, 255, 0.28) 0%, transparent 70%)',
        filter: 'blur(26px)',
        animation: 'nyGuideFloat 8s ease-in-out infinite',
      }}
    />
    <Box
      className="ny-guide-orb"
      sx={{
        position: 'absolute',
        bottom: '-12%',
        right: '-6%',
        width: 300,
        height: 300,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(96, 165, 250, 0.22) 0%, transparent 70%)',
        filter: 'blur(30px)',
        animation: 'nyGuideFloat 10s ease-in-out infinite reverse',
      }}
    />
    <Box
      className="ny-guide-orb"
      sx={{
        position: 'absolute',
        top: '42%',
        right: '14%',
        width: 140,
        height: 140,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(253, 224, 71, 0.14) 0%, transparent 72%)',
        filter: 'blur(22px)',
        animation: 'nyGuideFloat 9s ease-in-out 1.5s infinite',
      }}
    />
    <NewYearStarfield dense />
  </Box>
));
