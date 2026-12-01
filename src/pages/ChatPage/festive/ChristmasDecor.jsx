import React from 'react';
import { Box } from '@mui/material';

// Santa Hat for Christmas Theme
export const SantaHat = ({ size = 30 }) => (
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
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
      display: 'block',
      willChange: 'transform',
      animation: 'santaHatSway 2.8s ease-in-out infinite',
      '@keyframes santaHatSway': {
        '0%, 100%': { transform: 'translateX(-38%) rotate(14deg)' },
        '25%': { transform: 'translateX(-38%) rotate(8deg) translateY(-1px)' },
        '50%': { transform: 'translateX(-38%) rotate(17deg)' },
        '75%': { transform: 'translateX(-38%) rotate(11deg) translateY(-1px)' }
      },
      '& .santa-pom': {
        transformBox: 'fill-box',
        transformOrigin: 'center',
        animation: 'santaPomBounce 1.4s ease-in-out infinite'
      },
      '@keyframes santaPomBounce': {
        '0%, 100%': { transform: 'translateY(0) scale(1)' },
        '50%': { transform: 'translateY(2.5px) scale(1.12)' }
      },
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
        '& .santa-pom': { animation: 'none' }
      }
    }}
  >
    <svg viewBox="0 0 64 56" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 46 C12 22 28 8 50 10 C46 18 48 30 54 46 Z" fill="#e53935" />
      <path d="M10 46 C11 34 16 24 24 17 C22 27 22 38 26 46 Z" fill="#c62828" opacity="0.55" />
      <rect x="4" y="41" width="56" height="13" rx="6.5" fill="#ffffff" />
      <circle className="santa-pom" cx="52" cy="10" r="7" fill="#ffffff" />
    </svg>
  </Box>
);

// Festive SVG decorations for Christmas Theme
export const FestiveHollySprig = ({ size = 20, style = {} }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={{
      display: 'inline-block',
      width: size,
      height: size,
      pointerEvents: 'none',
      userSelect: 'none',
      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
      ...style
    }}
  >
    <svg viewBox="0 0 36 36" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 18 C12 14 8 10 5 14 C7 17 5 21 9 22 C7 25 10 29 14 27 C15 30 19 28 18 18 Z" fill="#1b5e20" />
      <path d="M18 18 C22 12 26 8 30 12 C29 16 33 20 29 22 C31 25 28 29 24 27 C22 30 17 28 18 18 Z" fill="#2e7d32" />
      <circle cx="15" cy="16" r="3.8" fill="#c62828" />
      <circle cx="14" cy="15" r="1.1" fill="#ffffff" opacity="0.8" />
      <circle cx="21" cy="16" r="3.8" fill="#d32f2f" />
      <circle cx="20" cy="15" r="1.1" fill="#ffffff" opacity="0.8" />
      <circle cx="18" cy="21" r="3.8" fill="#b71c1c" />
      <circle cx="17" cy="20" r="1.1" fill="#ffffff" opacity="0.8" />
    </svg>
  </Box>
);

export const FestiveChatStarIcon = ({ size = 20, color = '#524300' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-5.6 10.3l-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4 1.2-2.5 1.2 2.5 2.7.4-2 1.9.5 2.7z" />
  </svg>
);

// Animated falling snow for the Christmas chat background (purely visual, no logic)
const SNOW_GLYPHS = ['❄', '✦', '❅', '✧', '❆', '✦', '❄', '✧', '❅', '❆', '✦', '❄', '❅', '✧', '❆', '❄', '✦', '❅', '❆', '✧', '❄', '❅', '✦', '❆'];
const SNOW_FLAKES = SNOW_GLYPHS.map((glyph, i) => ({
  glyph,
  left: (i * 37 + 5) % 96,                 // spread across width
  size: 10 + ((i * 7) % 5) * 3,            // 10 - 22px
  duration: 11 + ((i * 5) % 9),            // 11 - 19s
  delay: -((i * 13) % 17),                 // negative = already mid-fall on load
  sway: 14 + ((i * 11) % 28),              // horizontal drift px
  opacity: 0.16 + ((i * 3) % 5) * 0.05,    // 0.16 - 0.36
  spin: i % 2 === 0 ? 360 : -360,
}));

export const ChristmasSnowfall = React.memo(() => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: 0,
      '@keyframes xmasSnowFall': {
        '0%':   { transform: 'translate3d(0, -8vh, 0) rotate(0deg)' },
        '25%':  { transform: 'translate3d(var(--sway), 28vh, 0) rotate(calc(var(--spin) * 0.25))' },
        '50%':  { transform: 'translate3d(calc(var(--sway) * -0.6), 58vh, 0) rotate(calc(var(--spin) * 0.5))' },
        '75%':  { transform: 'translate3d(var(--sway), 88vh, 0) rotate(calc(var(--spin) * 0.75))' },
        '100%': { transform: 'translate3d(0, 112vh, 0) rotate(var(--spin))' },
      },
      '& .xmas-flake': {
        position: 'absolute',
        top: 0,
        color: '#fff',
        userSelect: 'none',
        willChange: 'transform',
        animationName: 'xmasSnowFall',
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      },
      '@media (prefers-reduced-motion: reduce)': {
        '& .xmas-flake': { animation: 'none', transform: 'translateY(30vh)' },
      },
    }}
  >
    {SNOW_FLAKES.map((f, i) => (
      <Box
        key={i}
        component="span"
        className="xmas-flake"
        sx={{
          left: `${f.left}%`,
          fontSize: `${f.size}px`,
          opacity: f.opacity,
          animationDuration: `${f.duration}s`,
          animationDelay: `${f.delay}s`,
          '--sway': `${f.sway}px`,
          '--spin': `${f.spin}deg`,
        }}
      >
        {f.glyph}
      </Box>
    ))}
  </Box>
));

/* =====================================================================
   Christmas chat background scene (WhatsApp-style doodle wallpaper)
   - Purely visual: absolute layer, pointer-events none, no logic/state.
   - Layers: drifting doodle tile (santa hat, tree, snowman, gift, cane,
     bell, stocking, reindeer, gingerbread...), twinkling sparkles,
     flying Santa sleigh, waving snowman, blinking Christmas tree.
   ===================================================================== */

const DOODLE_TILE = 280;

const doodleIcons = {
  tree: '<path d="M20 4 L28 16 H23 L31 27 H9 L17 16 H12 Z"/><path d="M18 27 V34 H22 V27"/><circle cx="20" cy="14" r="1"/><circle cx="16" cy="24" r="1"/><circle cx="24" cy="24" r="1"/>',
  snowman: '<circle cx="20" cy="28" r="9"/><circle cx="20" cy="14" r="6"/><path d="M15 9 H25 M17 9 L18 3 H22 L23 9"/><path d="M20 15 L26 16 L20 17"/><circle cx="18" cy="13" r=".7" fill="#fff"/><circle cx="22" cy="13" r=".7" fill="#fff"/><circle cx="20" cy="25" r=".8" fill="#fff"/><circle cx="20" cy="29" r=".8" fill="#fff"/><path d="M11 24 L4 19 M29 24 L36 19"/>',
  hat: '<path d="M6 32 C8 14 20 6 31 8 C28 14 30 24 34 32 Z"/><rect x="5" y="32" width="30" height="5" rx="2.5"/><circle cx="31" cy="8" r="3.2"/>',
  gift: '<rect x="7" y="17" width="26" height="17"/><rect x="5" y="12" width="30" height="5"/><path d="M20 12 V34"/><path d="M20 12 C14 3 9 8 14 12 M20 12 C26 3 31 8 26 12"/>',
  cane: '<path d="M14 36 V14 C14 6 28 6 28 14"/><path d="M11 31 L17 28 M11 25 L17 22 M11 19 L17 16"/>',
  bell: '<path d="M20 5 C13 5 12 14 11 22 L8 28 H32 L29 22 C28 14 27 5 20 5Z"/><path d="M16 31 A4 4 0 0 0 24 31"/><circle cx="20" cy="4" r="1.2"/>',
  star: '<polygon points="20,4 24,15 36,15 26,22 30,34 20,27 10,34 14,22 4,15 16,15"/>',
  stocking: '<path d="M13 5 H26 V22 L33 29 C35 32 32 36 28 35 L15 28 C12 26 13 22 13 20 Z"/><path d="M12 10 H27"/>',
  reindeer: '<path d="M13 16 L20 12 L27 16 L24 30 C22 33 18 33 16 30 Z"/><path d="M14 15 L8 8 M8 8 L5 10 M8 8 L8 4 M26 15 L32 8 M32 8 L35 10 M32 8 L32 4"/><circle cx="17" cy="20" r=".8" fill="#fff"/><circle cx="23" cy="20" r=".8" fill="#fff"/><circle cx="20" cy="29" r="2.4"/>',
  snowflake: '<path d="M20 4 V36 M6 12 L34 28 M34 12 L6 28"/><path d="M16 7 L20 11 L24 7 M16 33 L20 29 L24 33"/>',
  ginger: '<circle cx="20" cy="9" r="5"/><path d="M16 15 L7 17 L8 22 L16 21 L14 31 L12 36 L19 34 L20 33 L21 34 L28 36 L26 31 L24 21 L32 22 L33 17 L24 15 Z"/><circle cx="20" cy="23" r=".9" fill="#fff"/><circle cx="20" cy="28" r=".9" fill="#fff"/>',
  holly: '<path d="M20 22 C13 18 8 12 5 17 C8 20 6 25 11 26 C9 30 13 33 17 31 C19 33 21 30 20 22 Z"/><path d="M20 22 C26 15 31 11 35 15 C33 19 36 24 31 26 C33 30 28 33 24 31 C22 33 19 30 20 22 Z"/><circle cx="19" cy="20" r="2.5"/><circle cx="23" cy="22" r="2.5"/>',
};

const buildDoodleTile = () => {
  // [icon, x, y, rotation, scale]
  const layout = [
    ['tree', 10, 8, -8, 1], ['snowman', 100, 6, 6, 1], ['hat', 190, 8, 10, 0.95],
    ['gift', 55, 100, 8, 0.9], ['cane', 145, 100, -12, 0.95], ['bell', 235, 96, -10, 0.8],
    ['stocking', 10, 192, -8, 0.95], ['reindeer', 100, 192, 4, 1], ['ginger', 190, 192, 10, 0.95],
    ['snowflake', 60, 56, 0, 0.55], ['star', 235, 56, 12, 0.5], ['holly', 100, 148, -10, 0.6],
    ['star', 60, 242, 0, 0.5], ['snowflake', 190, 242, 0, 0.5],
  ];
  const body = layout.map(([k, x, y, r, s]) =>
    `<g transform="translate(${x} ${y}) translate(20 20) rotate(${r}) scale(${s}) translate(-20 -20)">${doodleIcons[k]}</g>`
  ).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${DOODLE_TILE}" height="${DOODLE_TILE}" viewBox="0 0 ${DOODLE_TILE} ${DOODLE_TILE}"><g fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const buildSparkleTile = (points, color) => {
  const spark = ([x, y, s]) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="${color}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">${points.map(spark).join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const DOODLE_BG = buildDoodleTile();
const SPARKLE_A = buildSparkleTile([[24, 30, 1], [120, 70, 0.7], [190, 20, 0.9], [70, 150, 0.8], [170, 175, 1.1]], '#ffe27a');
const SPARKLE_B = buildSparkleTile([[60, 14, 0.8], [160, 110, 1], [20, 100, 0.7], [110, 190, 0.9], [200, 140, 0.7]], '#ffffff');

const SleighSvg = () => (
  <svg viewBox="0 -10 330 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <g id="xmasDeer" strokeLinejoin="round" strokeLinecap="round">
        {/* far legs (darker) */}
        <path d="M56 48 L70 56 L78 54 M24 48 L10 56 L4 54" fill="none" stroke="#8d5a2b" strokeWidth="3.4" />
        {/* tail */}
        <path d="M19 38 L10 32 L14 43 Z" fill="#fff" stroke="#e0e0e0" strokeWidth="1" />
        {/* body */}
        <ellipse cx="40" cy="42" rx="22" ry="10" fill="#c98b52" stroke="#8d5a2b" strokeWidth="1.2" />
        <ellipse cx="42" cy="46" rx="14" ry="4.5" fill="#e6b886" stroke="none" />
        {/* near legs */}
        <path d="M52 50 L62 62 L70 62 M28 50 L16 62 L8 62" fill="none" stroke="#a9733f" strokeWidth="3.6" />
        {/* neck + head */}
        <path d="M54 36 L64 22 L72 26 L64 44 Z" fill="#c98b52" stroke="#8d5a2b" strokeWidth="1.2" />
        <path d="M64 22 C68 18 78 19 84 24 L88 28 L82 32 L72 30 Z" fill="#c98b52" stroke="#8d5a2b" strokeWidth="1.2" />
        <path d="M66 21 L62 13 L70 18 Z" fill="#c98b52" stroke="#8d5a2b" strokeWidth="1.1" />
        {/* antlers */}
        <path d="M70 19 L66 8 L60 4 M66 8 L70 2 M67 12 L61 12 M73 19 L75 9 L81 6 M75 9 L73 3" fill="none" stroke="#6d4c41" strokeWidth="1.8" />
        {/* eye + red nose */}
        <circle cx="76" cy="24" r="1.3" fill="#3e2723" stroke="none" />
        <circle cx="87" cy="28" r="3.4" fill="#e53935" stroke="#b71c1c" strokeWidth="1" />
        {/* harness */}
        <path d="M45 33 V51" stroke="#ffd54f" strokeWidth="2.2" fill="none" />
        <path d="M58 34 L66 41" stroke="#ffd54f" strokeWidth="2.2" fill="none" />
        <circle cx="62" cy="40" r="2" fill="#ffd54f" stroke="none" />
      </g>
    </defs>

    {/* reins: sleigh -> deer 1 -> deer 2 */}
    <path d="M104 40 C122 40 128 46 150 48" fill="none" stroke="#ffd54f" strokeWidth="1.6" />
    <path d="M184 46 C208 52 236 42 256 36" fill="none" stroke="#ffd54f" strokeWidth="1.6" />

    {/* lead deer (higher) and second deer */}
    <use href="#xmasDeer" x="232" y="-8" />
    <use href="#xmasDeer" x="128" y="4" />

    {/* sleigh (faces right) */}
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* runner */}
      <path d="M6 70 C30 80 96 80 114 64 C120 58 114 52 108 56" fill="none" stroke="#ffd54f" strokeWidth="2.6" />
      <path d="M32 66 V74 M82 66 V75" stroke="#ffd54f" strokeWidth="2" />
      {/* gift sack + gifts */}
      <path d="M12 42 C6 26 22 16 34 24 C40 30 38 38 38 42 Z" fill="#8d6e63" stroke="#5d4037" strokeWidth="1" />
      <rect x="22" y="12" width="13" height="11" fill="#43a047" stroke="#fff" strokeWidth="1" />
      <path d="M28.5 12 V23 M22 17.5 H35" stroke="#fff" strokeWidth="1" />
      <rect x="10" y="22" width="10" height="9" fill="#1e88e5" stroke="#fff" strokeWidth="1" />
      {/* body */}
      <path d="M12 40 H108 C112 52 104 66 88 68 H30 C18 68 12 54 12 40 Z" fill="#c62828" stroke="#ffd54f" strokeWidth="1.8" />
      <path d="M16 50 H104" stroke="#ffd54f" strokeWidth="1.4" fill="none" />
      <path d="M108 40 C118 38 120 28 113 25" fill="none" stroke="#ffd54f" strokeWidth="2.4" />
      {/* santa */}
      <path d="M46 40 C46 24 72 24 76 40 Z" fill="#e53935" stroke="#fff" strokeWidth="1" />
      <path d="M62 34 L72 34" stroke="#212121" strokeWidth="2" />
      <path d="M74 30 L98 38" stroke="#e53935" strokeWidth="5" />
      <circle cx="99" cy="38.5" r="3" fill="#ffd9b3" stroke="#d9a982" strokeWidth=".8" />
      <circle cx="62" cy="20" r="9" fill="#ffd9b3" stroke="#d9a982" strokeWidth="1" />
      <path d="M52 22 C52 34 72 34 70 24 C66 28 58 28 52 22 Z" fill="#fff" />
      <path d="M52 17 C52 6 64 2 72 8 C70 12 70 15 70 17 Z" fill="#e53935" stroke="#fff" strokeWidth=".8" />
      <rect x="51" y="16" width="20" height="4" rx="2" fill="#fff" />
      <circle cx="49" cy="10" r="3.2" fill="#fff" />
      <circle cx="67" cy="21" r="1.1" fill="#3e2723" />
      <circle cx="70" cy="24" r="1.6" fill="#ef9a9a" />
    </g>
  </svg>
);

const HeroTree = () => (
  <svg viewBox="0 0 70 92" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <polygon className="xmas-tree-star" points="35,2 38,10 47,10 40,15 43,24 35,18 27,24 30,15 23,10 32,10" fill="#ffd54f" />
    <path d="M35 14 L52 36 H18 Z" fill="#2e7d32" />
    <path d="M35 28 L58 56 H12 Z" fill="#2e7d32" />
    <path d="M35 44 L64 76 H6 Z" fill="#388e3c" />
    <rect x="30" y="76" width="10" height="10" fill="#6d4c41" />
    <circle className="xmas-bulb b1" cx="35" cy="30" r="2.6" fill="#ff5252" />
    <circle className="xmas-bulb b2" cx="28" cy="44" r="2.6" fill="#ffd54f" />
    <circle className="xmas-bulb b3" cx="43" cy="48" r="2.6" fill="#64b5f6" />
    <circle className="xmas-bulb b2" cx="22" cy="66" r="2.6" fill="#ff5252" />
    <circle className="xmas-bulb b1" cx="36" cy="64" r="2.6" fill="#ffd54f" />
    <circle className="xmas-bulb b3" cx="50" cy="68" r="2.6" fill="#64b5f6" />
  </svg>
);

const HeroSnowman = () => (
  <svg viewBox="0 0 70 96" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <circle cx="35" cy="68" r="21" fill="#fff" />
    <circle cx="35" cy="36" r="14" fill="#fff" />
    {/* hat */}
    <rect x="22" y="22" width="26" height="4" rx="2" fill="#263238" />
    <rect x="26" y="8" width="18" height="16" rx="2" fill="#37474f" />
    <rect x="26" y="17" width="18" height="3.5" fill="#e53935" />
    {/* face */}
    <circle cx="30" cy="34" r="1.6" fill="#263238" />
    <circle cx="40" cy="34" r="1.6" fill="#263238" />
    <path d="M35 37 L47 40 L35 42 Z" fill="#ff9800" />
    <path d="M28 44 Q35 49 42 44" fill="none" stroke="#263238" strokeWidth="1.2" strokeLinecap="round" />
    {/* scarf */}
    <path d="M22 48 Q35 56 48 48 L48 54 Q35 62 22 54 Z" fill="#e53935" />
    <path d="M42 54 L46 70 L40 70 L38 56 Z" fill="#c62828" />
    {/* buttons */}
    <circle cx="35" cy="66" r="2" fill="#263238" />
    <circle cx="35" cy="74" r="2" fill="#263238" />
    <circle cx="35" cy="82" r="2" fill="#263238" />
    {/* arms */}
    <path d="M16 64 L4 72 M4 72 L2 66 M4 72 L0 74" stroke="#6d4c41" strokeWidth="2" strokeLinecap="round" fill="none" />
    <g className="xmas-snowman-arm">
      <path d="M54 62 L66 50 M66 50 L67 44 M66 50 L70 48" stroke="#6d4c41" strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  </svg>
);

// ===== Random Santa sleigh flights (Santa + reindeer) =====
// Each flight picks a random direction (L->R / R->L), height, size, speed and
// route shape (diagonal, wave, hump, dip, zig-zag, loop-the-loop).
const sRand = (a, b) => a + Math.random() * (b - a);
const sClamp = (v, a, b) => Math.min(b, Math.max(a, v));

const buildSleighFlight = (W, H, sw, sh, minScale, maxScale) => {
  const dir = Math.random() < 0.5 ? 1 : -1;
  const s = sRand(minScale, maxScale) * (W < 520 ? 0.72 : 1);
  const margin = 60;
  const startX = dir === 1 ? -sw - margin : W + margin;
  const endX = dir === 1 ? W + margin : -sw - margin;
  const bx = (t) => startX + (endX - startX) * t;
  const minY = H * 0.03;
  const maxY = Math.max(minY + 20, H * 0.68 - sh);
  const yA = sRand(minY, maxY);
  const yB = sRand(minY, maxY);
  const TWO_PI = Math.PI * 2;

  const routes = [
    // straight diagonal
    () => ({ fn: (t) => [bx(t), yA + (yB - yA) * t] }),
    // gentle wave
    () => {
      const A = sRand(18, 46), k = sRand(1.5, 3.2), ph = sRand(0, TWO_PI);
      return { fn: (t) => [bx(t), yA + (yB - yA) * 0.35 * t + A * Math.sin(ph + TWO_PI * k * t)] };
    },
    // hump (rises then descends)
    () => {
      const h = sRand(50, 130);
      return { fn: (t) => [bx(t), yA + (yB - yA) * t - h * 4 * t * (1 - t)] };
    },
    // dip (swoops down then climbs)
    () => {
      const h = sRand(50, 120);
      return { fn: (t) => [bx(t), yA + (yB - yA) * t + h * 4 * t * (1 - t)] };
    },
    // zig-zag
    () => {
      const A = sRand(30, 70), k = sRand(1, 2);
      return { fn: (t) => [bx(t), yA + (yB - yA) * 0.3 * t + A * (2 / Math.PI) * Math.asin(Math.sin(TWO_PI * k * t))] };
    },
  ];

  // loop-the-loop (only when there is enough vertical room)
  let isLoop = false;
  let chosen;
  if (H >= 360 && Math.random() < 0.22) {
    const R = sRand(34, 54);
    const yL = sRand(minY + 2 * R + 10, Math.max(minY + 2 * R + 11, maxY));
    const t0 = sRand(0.3, 0.5);
    const span = 0.2;
    isLoop = true;
    chosen = {
      fn: (t) => {
        let ox = 0, oy = 0;
        if (t > t0 && t < t0 + span) {
          const th = ((t - t0) / span) * TWO_PI;
          ox = dir * R * Math.sin(th);
          oy = -R * (1 - Math.cos(th));
        }
        return [bx(t) + ox, yL + (yB - yL) * 0.15 * t + oy];
      },
    };
  } else {
    chosen = routes[Math.floor(Math.random() * routes.length)]();
  }

  const N = 60;
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const p = chosen.fn(i / N);
    return [p[0], sClamp(p[1], -20, H * 0.78)];
  });
  const op = sRand(0.78, 0.95);
  let prevA = 0;
  const frames = pts.map((p, i) => {
    const t = i / N;
    const q = pts[Math.min(i + 1, N)];
    const r = pts[Math.max(i - 1, 0)];
    const dx = (q[0] - r[0]) * dir;
    const dy = q[1] - r[1];
    let a = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (isLoop) {
      while (a - prevA > 180) a -= 360;
      while (a - prevA < -180) a += 360;
    } else {
      a = sClamp(a, -28, 28);
    }
    prevA = a;
    const opacity = t < 0.06 ? (t / 0.06) * op : t > 0.94 ? ((1 - t) / 0.06) * op : op;
    return {
      offset: t,
      opacity,
      transform: `translate3d(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px, 0) rotate(${(dir * a).toFixed(1)}deg) scaleX(${dir}) scale(${s.toFixed(2)})`,
    };
  });
  const duration = sRand(9000, 15000) * sClamp((W + sw) / 520, 1, 1.8);
  return { frames, duration };
};

const RandomSleighFlyer = ({ minGap = 1500, maxGap = 6000, minScale = 0.7, maxScale = 1, firstDelay }) => {
  const layerRef = React.useRef(null);
  const sleighRef = React.useRef(null);

  React.useEffect(() => {
    const el = sleighRef.current;
    if (typeof window === 'undefined' || !el || typeof el.animate !== 'function') return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let alive = true;
    let timer = null;
    let anim = null;

    const fly = () => {
      if (!alive) return;
      const layer = layerRef.current;
      if (!layer || !sleighRef.current) return;
      const W = layer.clientWidth;
      const H = layer.clientHeight;
      if (W < 120 || H < 120) { timer = setTimeout(fly, 2000); return; }
      const { frames, duration } = buildSleighFlight(W, H, 290, 88, minScale, maxScale);
      anim = sleighRef.current.animate(frames, { duration, easing: 'linear' });
      anim.onfinish = () => { if (alive) timer = setTimeout(fly, sRand(minGap, maxGap)); };
    };

    timer = setTimeout(fly, firstDelay != null ? firstDelay : sRand(800, 2500));
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
      if (anim) anim.cancel();
    };
  }, [minGap, maxGap, minScale, maxScale, firstDelay]);

  return (
    <Box ref={layerRef} className="xmas-flyer-layer" sx={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <Box
        ref={sleighRef}
        sx={{
          position: 'absolute', top: 0, left: 0, width: 290, height: 88,
          opacity: 0, willChange: 'transform, opacity',
          filter: 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.55))',
        }}
      >
        <Box className="xmas-sleigh-bob"><SleighSvg /></Box>
      </Box>
    </Box>
  );
};

export const ChristmasChatScene = React.memo(() => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: 0,
      userSelect: 'none',

      /* ---- Drifting doodle wallpaper (seamless) ---- */
      '& .xmas-doodle': {
        position: 'absolute',
        top: `-${DOODLE_TILE}px`,
        left: `-${DOODLE_TILE}px`,
        width: `calc(100% + ${DOODLE_TILE}px)`,
        height: `calc(100% + ${DOODLE_TILE}px)`,
        backgroundImage: DOODLE_BG,
        backgroundSize: `${DOODLE_TILE}px ${DOODLE_TILE}px`,
        backgroundRepeat: 'repeat',
        opacity: 0.2,
        willChange: 'transform',
        animation: 'xmasDoodleDrift 70s linear infinite',
      },
      '@keyframes xmasDoodleDrift': {
        '0%': { transform: 'translate3d(0,0,0)' },
        '100%': { transform: `translate3d(${DOODLE_TILE}px, ${DOODLE_TILE}px, 0)` },
      },

      /* ---- Twinkling sparkles ---- */
      '& .xmas-sparkle': {
        position: 'absolute',
        inset: 0,
        backgroundSize: '220px 220px',
        backgroundRepeat: 'repeat',
        willChange: 'opacity',
      },
      '& .xmas-sparkle.a': { backgroundImage: SPARKLE_A, animation: 'xmasTwinkle 3.4s ease-in-out infinite' },
      '& .xmas-sparkle.b': { backgroundImage: SPARKLE_B, backgroundPosition: '60px 40px', animation: 'xmasTwinkle 3.4s ease-in-out -1.7s infinite' },
      '@keyframes xmasTwinkle': {
        '0%, 100%': { opacity: 0.08 },
        '50%': { opacity: 0.75 },
      },

      /* ---- Flying Santa sleigh ---- */
      '& .xmas-sleigh-fly': {
        position: 'absolute',
        top: '11%',
        left: 0,
        width: 290,
        height: 88,
        opacity: 0.75,
        willChange: 'transform',
        animation: 'xmasSleighFly 42s linear infinite',
      },
      '& .xmas-sleigh-bob': {
        width: '100%',
        height: '100%',
        animation: 'xmasSleighBob 2.2s ease-in-out infinite',
      },
      '@keyframes xmasSleighFly': {
        '0%': { transform: 'translate3d(-320px, 0, 0)' },
        '38%, 100%': { transform: 'translate3d(110vw, -26px, 0)' },
      },
      '@keyframes xmasSleighBob': {
        '0%, 100%': { transform: 'translateY(0) rotate(-3deg)' },
        '50%': { transform: 'translateY(8px) rotate(0deg)' },
      },

      /* ---- Hero decor: tree + snowman ---- */
      '& .xmas-hero-tree': {
        position: 'absolute',
        left: '3%',
        bottom: 76,
        width: 62,
        height: 82,
        opacity: 0.55,
      },
      '& .xmas-hero-snowman': {
        position: 'absolute',
        right: '17%',
        bottom: 76,
        width: 54,
        height: 74,
        opacity: 0.55,
        transformOrigin: 'bottom center',
        animation: 'xmasSnowmanSway 4s ease-in-out infinite',
      },
      '@keyframes xmasSnowmanSway': {
        '0%, 100%': { transform: 'rotate(-2deg)' },
        '50%': { transform: 'rotate(2deg)' },
      },
      '& .xmas-snowman-arm': {
        transformBox: 'view-box',
        transformOrigin: '54px 62px',
        animation: 'xmasWave 1.3s ease-in-out infinite',
      },
      '@keyframes xmasWave': {
        '0%, 100%': { transform: 'rotate(0deg)' },
        '50%': { transform: 'rotate(-22deg)' },
      },
      '& .xmas-bulb': { animation: 'xmasBulb 1.6s ease-in-out infinite' },
      '& .xmas-bulb.b2': { animationDelay: '-0.5s' },
      '& .xmas-bulb.b3': { animationDelay: '-1.1s' },
      '@keyframes xmasBulb': {
        '0%, 100%': { opacity: 0.25 },
        '50%': { opacity: 1 },
      },
      '& .xmas-tree-star': {
        transformBox: 'fill-box',
        transformOrigin: 'center',
        animation: 'xmasStarPulse 2s ease-in-out infinite',
      },
      '@keyframes xmasStarPulse': {
        '0%, 100%': { transform: 'scale(1)', opacity: 0.8 },
        '50%': { transform: 'scale(1.18)', opacity: 1 },
      },

      '@media (prefers-reduced-motion: reduce)': {
        '& .xmas-doodle, & .xmas-sparkle, & .xmas-sleigh-fly, & .xmas-sleigh-bob, & .xmas-hero-snowman, & .xmas-snowman-arm, & .xmas-bulb, & .xmas-tree-star': {
          animation: 'none',
        },
        '& .xmas-sleigh-fly': { display: 'none' },
      },
    }}
  >
    <Box className="xmas-doodle" />
    <Box className="xmas-sparkle a" />
    <Box className="xmas-sparkle b" />
    <Box className="xmas-hero-tree"><HeroTree /></Box>
    <Box className="xmas-hero-snowman"><HeroSnowman /></Box>
    {/* Santa + reindeer: random direction / height / route every flight */}
    <RandomSleighFlyer minGap={1500} maxGap={5000} minScale={0.75} maxScale={1} />
    <RandomSleighFlyer minGap={6000} maxGap={14000} minScale={0.45} maxScale={0.7} firstDelay={6000} />
  </Box>
));