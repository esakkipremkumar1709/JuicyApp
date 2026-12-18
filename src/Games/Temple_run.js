import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Chip
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// ============================================================================
//  TEMPLE RUN 3D - 2-PLAYER ASYNC CHALLENGE & SOLO ARCADE EXPERIENCE
//  - Immersive 3D pseudo-perspective ancient temple corridor
//  - 3 Lanes: Left, Center, Right with fluid lane transitions
//  - Jump over spike pits, broken stone bridges, and low barricades
//  - Slide under swinging ancient blades, stone arches, and blazing fire beams
//  - Golden coins (🪙), rare rubies (💎), Coin Magnet (🧲) & Shield (🛡️) power-ups
//  - Chasing Demon Beast shadow keeping the adrenaline pumping
//  - Web Audio API Synthesizer: footsteps, jumps, slides, coin chimes & fanfares
//  - Keyboard [Left/Right/Up/Down, A/D/W/S, Space] + Touch Swipes + Tactile Buttons
//  - 2-Player Challenge: Player 1 sets score -> Player 2 races to beat it!
//  - RESPONSIVE: phone portrait, phone landscape, tablet & desktop layouts,
//    sharp hi-DPI canvas, thumb-pad controls, desktop side panels
// ============================================================================

const CANVAS_W = 340;
const CANVAS_H = 520;
const HORIZON_Y = 165;
const VANISHING_X = CANVAS_W / 2;
const BASE_ROAD_W = 280;
const HORIZON_ROAD_W = 55;
const LANE_COUNT = 3;
const SEGMENT_DEPTH = 30;
const MAX_Z = 1200;
const GRAVITY = 0.58;
const JUMP_VELOCITY = 13.5;

// ----------------------------------------------------------------------------
// VISUAL THEME  (redesign only - no game logic lives in this block)
// Moonlit jungle temple: jade night sky, carved sandstone road, ember torchlight.
// ----------------------------------------------------------------------------
const THEME = {
  night: '#04110f',
  jade: '#34d3a0',
  stone: '#c9a56a',
  gold: '#f5c04a',
  ember: '#ff7a3d',
  bone: '#f3ead2',
  blood: '#e5484d',
  display: '"Cinzel", "Trajan Pro", "Palatino Linotype", Georgia, serif'
};
const CANVAS_FONT_STACK = '"Cinzel", "Palatino Linotype", Georgia, serif';

// ----------------------------------------------------------------------------
// DIFFICULTY MODEL: the longer you run, the faster and deadlier it gets
// ----------------------------------------------------------------------------
const ZONE_LENGTH = 800; // metres per danger zone
const ZONES = [
  { name: 'Temple Gate', color: '#34d3a0' },
  { name: 'Mossy Ruins', color: '#a3e635' },
  { name: 'Ember Halls', color: '#fb923c' },
  { name: "Demon's Descent", color: '#ef4444' },
  { name: 'The Abyss', color: '#e879f9' }
];
// ----------------------------------------------------------------------------
// MILESTONES: every MILESTONE_STEP metres you get a celebration + bonus coins.
// Every 4th milestone also gifts a free Shield. Change the step to taste.
// ----------------------------------------------------------------------------
const MILESTONE_STEP = 500;
const milestoneReward = (n) => Math.min(60, 10 + 5 * n); // bonus coins for milestone #n
const MILESTONE_SHIELD_EVERY = 4;

// ----------------------------------------------------------------------------
// CORNER TURNS (classic Temple Run).
// The straight corridor ends in a T-junction: the only way on is a side path
// to the LEFT or RIGHT. Swipe / press that direction in time to take the
// corner. No swipe, or the wrong direction = you run off the edge and FALL
// (game over, a shield cannot save you from a fall).
// ----------------------------------------------------------------------------
const TURN_JUNCTION_DEPTH = 150; // base length of the junction platform (grows with speed)
const TURN_ANIM_FRAMES = 26; // camera swing when a corner is taken
const TURN_FALL_FRAMES = 34; // length of the fall before the game-over screen
const TURN_BONUS_COINS = 3; // reward for a clean corner
// distance (world units) of straight running between two corners; shrinks with difficulty
// set to true to bring back the dark demon face that chases the runner
const SHOW_BEAST = false;
const nextTurnSegment = (diff) => 600 + Math.random() * 800 - 300 * diff;

// ----------------------------------------------------------------------------
// CORNER CAMERA (render only - no game logic reads or writes this).
// While a corner is being taken the world is ROTATED (yaw) around the runner
// before it is projected, exactly like the camera swing in the real Temple Run,
// instead of sliding the whole picture sideways like a page change.
// ----------------------------------------------------------------------------
const TURN_RUN_SHIFT = 200; // how far the old junction slips behind the runner during the swing
let TURN_VIEW = null; // { cos, sin, pivotZ, shiftPx } while the corner camera is yawing, else null
const setTurnView = (yaw, pivotZ, shiftPx = 0) => {
  TURN_VIEW = { cos: Math.cos(yaw), sin: Math.sin(yaw), pivotZ, shiftPx };
};
const clearTurnView = () => {
  TURN_VIEW = null;
};

// Flat arrow painted on the ground, pointing left (dirSign -1) or right (+1)
const drawGroundChevron = (ctx, x, y, size, dirSign, alpha, color) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirSign, 0.45);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(-size * 0.6, -size);
  ctx.lineTo(size * 0.1, -size);
  ctx.lineTo(size * 0.8, 0);
  ctx.lineTo(size * 0.1, size);
  ctx.lineTo(-size * 0.6, size);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// 0 at the start, 1 at 3200m (obstacle density, patterns, haze all follow this)
const getDifficulty = (m) => Math.min(1, m / 3200);
// Same early ramp as before (18.5 at ~1430m) but it never stops: keeps climbing to 26
const speedForDistance = (d) => (d <= 1430 ? 11 + (d / 1430) * 7.5 : Math.min(26, 18.5 + (d - 1430) / 1200));

// deterministic pseudo-random in [0,1) so scenery never flickers between frames
const hash01 = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const STAR_FIELD = Array.from({ length: 46 }, (_, i) => ({
  x: hash01(i + 1) * CANVAS_W,
  y: hash01(i + 77) * HORIZON_Y * 0.72,
  r: 0.8 + hash01(i + 13) * 1.4,
  a: 0.35 + hash01(i + 5) * 0.6,
  sp: 0.6 + hash01(i + 31),
  ph: hash01(i + 9) * 6.28
}));

const FIREFLIES = Array.from({ length: 16 }, (_, i) => ({
  x: hash01(i + 201) * CANVAS_W,
  y: HORIZON_Y + 20 + hash01(i + 233) * (CANVAS_H - HORIZON_Y - 60),
  sp: 0.4 + hash01(i + 251),
  ph: hash01(i + 271) * 6.28
}));

// rounded-rect path
const rr = (ctx, x, y, w, h, r) => {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
};

const drawRidge = (ctx, baseY, amp, freq, phase, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  for (let x = 0; x <= CANVAS_W; x += 8) {
    const y = baseY - amp * (0.6 + 0.4 * Math.sin(x * freq + phase)) - amp * 0.5 * Math.sin(x * freq * 2.3 + phase * 1.7);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(CANVAS_W, HORIZON_Y);
  ctx.closePath();
  ctx.fill();
};

// Stepped ziggurat with a glowing doorway, framed by the moon
const drawTemple = (ctx, t) => {
  const cx = VANISHING_X;
  const tiers = [[124, 9], [98, 9], [72, 9], [48, 9]];
  let y = HORIZON_Y;
  ctx.fillStyle = '#05191a';
  tiers.forEach(([w, h]) => {
    ctx.fillRect(cx - w / 2, y - h, w, h);
    y -= h;
  });
  ctx.fillRect(cx - 14, y - 14, 28, 14);
  ctx.beginPath();
  ctx.moveTo(cx - 19, y - 14);
  ctx.lineTo(cx, y - 30);
  ctx.lineTo(cx + 19, y - 14);
  ctx.closePath();
  ctx.fill();

  // rim light on every step
  ctx.strokeStyle = 'rgba(52, 211, 160, 0.38)';
  ctx.lineWidth = 1;
  let yy = HORIZON_Y;
  tiers.forEach(([w, h]) => {
    yy -= h;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, yy + 0.5);
    ctx.lineTo(cx + w / 2, yy + 0.5);
    ctx.stroke();
  });

  // doorway glow
  const pulse = 0.78 + 0.22 * Math.sin(t * 0.003);
  const g = ctx.createRadialGradient(cx, y - 6, 1, cx, y - 6, 24);
  g.addColorStop(0, `rgba(255, 190, 90, ${0.85 * pulse})`);
  g.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, y - 6, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 214, 130, ${pulse})`;
  ctx.fillRect(cx - 3.5, y - 11, 7, 11);
};

// Carved stone pillar
const drawPillar = (ctx, cx, topY, botY, w, sc) => {
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, '#3f3225');
  g.addColorStop(0.45, '#8d7352');
  g.addColorStop(1, '#3a2d21');
  ctx.fillStyle = g;
  ctx.fillRect(cx - w / 2, topY, w, botY - topY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (let b = 1; b <= 3; b++) {
    const yy = topY + (botY - topY) * (b / 4);
    ctx.fillRect(cx - w / 2, yy, w, Math.max(1, 1.6 * sc));
  }
  ctx.fillStyle = '#a58a62';
  ctx.fillRect(cx - w * 0.8, topY - 3 * sc, w * 1.6, 4 * sc);
  ctx.fillStyle = '#4a3b2a';
  ctx.fillRect(cx - w * 0.75, botY - 3 * sc, w * 1.5, 3 * sc);
};

// Layered flame with additive glow
const drawFlame = (ctx, x, y, size, t, seed = 0) => {
  const f = Math.sin(t * 0.018 + seed) * 0.12 + Math.sin(t * 0.031 + seed * 2.1) * 0.08;
  const h = size * (1.9 + f * 2);
  const w = size * (1 + f);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y - size * 0.6, 1, x, y - size * 0.6, size * 3.2);
  g.addColorStop(0, 'rgba(255, 170, 60, 0.42)');
  g.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y - size * 0.6, size * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  [['#ff6b35', 1], ['#ffb23d', 0.68], ['#fff3c4', 0.36]].forEach(([c, k]) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - w * k * 0.7, y);
    ctx.quadraticCurveTo(x - w * k * 0.9, y - h * k * 0.5, x + f * size * k, y - h * k);
    ctx.quadraticCurveTo(x + w * k * 0.9, y - h * k * 0.5, x + w * k * 0.7, y);
    ctx.closePath();
    ctx.fill();
  });
};

const drawSawBlade = (ctx, x, y, r, rot) => {
  const teeth = 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.78;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#e5e7eb');
  g.addColorStop(1, '#64748b');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(0.8, r * 0.06);
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = THEME.gold;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

// Web Audio API Synthesizer for Temple Run
class TempleAudioSynthesizer {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.stepTimer = 0;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playStep() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.random() * 30, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.05);
      gain.gain.setValueAtTime(0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }

  playJump() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(580, t + 0.18);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch (e) {}
  }

  playSlide() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // White noise gravel skid
      const bufferSize = this.ctx.sampleRate * 0.18;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, t);
      filter.frequency.exponentialRampToValueAtTime(400, t + 0.18);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(t);
    } catch (e) {}
  }

  playCoin(streak = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const freq = pentatonic[streak % pentatonic.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.setValueAtTime(freq * 1.5, t + 0.05);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {}
  }

  playGem() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [880, 1318.51, 1760].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.06);
        gain.gain.setValueAtTime(0.14, t + i * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.06);
        osc.stop(t + i * 0.06 + 0.2);
      });
    } catch (e) {}
  }

  playPowerup() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + idx * 0.05);
        gain.gain.setValueAtTime(0.15, t + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.15);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.05);
        osc.stop(t + idx * 0.05 + 0.15);
      });
    } catch (e) {}
  }

  playCrash() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Low boom
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(25, t + 0.35);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);

      // Noise smash
      const bufferSize = this.ctx.sampleRate * 0.25;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.2, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      noise.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(t);
    } catch (e) {}
  }

  playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const notes = [
        { f: 523.25, time: 0, dur: 0.12 },
        { f: 659.25, time: 0.12, dur: 0.12 },
        { f: 783.99, time: 0.24, dur: 0.14 },
        { f: 1046.5, time: 0.38, dur: 0.45 }
      ];
      notes.forEach(({ f, time, dur }) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t + time);
        gain.gain.setValueAtTime(0.2, t + time);
        gain.gain.exponentialRampToValueAtTime(0.001, t + time + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + time);
        osc.stop(t + time + dur);
      });
    } catch (e) {}
  }
}


// ----------------------------------------------------------------------------
// RESPONSIVE LAYOUT HELPERS
// The canvas keeps a fixed logical resolution (CANVAS_W x CANVAS_H) so all game
// maths stay untouched; we scale it with CSS and render it hi-DPI for sharpness.
// ----------------------------------------------------------------------------
const CANVAS_RATIO = CANVAS_W / CANVAS_H;

const getViewport = () => ({
  w: typeof window !== 'undefined' ? window.innerWidth : 390,
  h: typeof window !== 'undefined' ? window.innerHeight : 800
});

const useViewport = () => {
  const [vp, setVp] = useState(getViewport);
  useEffect(() => {
    const onResize = () => setVp(getViewport());
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);
  return vp;
};

// mode: 'mobile' (portrait phone) | 'landscape' (phone sideways) | 'tablet' | 'desktop'
const computeLayout = (vw, vh) => {
  let mode = 'mobile';
  if (vw > vh && vh < 520) mode = 'landscape';
  else if (vw >= 1100) mode = 'desktop';
  else if (vw >= 700) mode = 'tablet';

  let h;
  if (mode === 'landscape') {
    h = Math.max(240, vh - 16);
    h = Math.min(h, (vw - 240) / CANVAS_RATIO); // leave room for side thumb pads
  } else if (mode === 'mobile') {
    h = Math.max(360, vh - 210);                // header + thumb pad reserve
    h = Math.min(h, (vw - 12) / CANVAS_RATIO);
  } else if (mode === 'tablet') {
    h = Math.min(Math.max(480, vh - 230), 780);
    h = Math.min(h, (vw - 40) / CANVAS_RATIO);
  } else {
    h = Math.min(Math.max(520, vh - 120), 840);
  }
  const w = Math.round(h * CANVAS_RATIO);
  return { mode, w, h: Math.round(w / CANVAS_RATIO), ui: w / CANVAS_W };
};

const PAD_BTN_SX = {
  touchAction: 'none',
  userSelect: 'none',
  WebkitTapHighlightColor: 'transparent',
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '20px 8px 20px 8px',
  fontWeight: 900,
  fontFamily: THEME.display,
  lineHeight: 1,
  color: '#fff',
  transition: 'transform 0.06s, background-color 0.12s',
  '&:active': { transform: 'scale(0.93)' }
};

// Big, low-latency thumb button (fires on pointer-down, not on click)
const PadButton = ({ onPress, glyph, label, tone = 'neutral', size = 72, wide = false }) => {
  const tones = {
    neutral: { bg: 'linear-gradient(180deg, rgba(201,165,106,0.26), rgba(201,165,106,0.1))', bd: 'rgba(201,165,106,0.6)', fg: '#f3ead2' },
    jump: { bg: 'linear-gradient(180deg, rgba(52,211,160,0.34), rgba(52,211,160,0.1))', bd: 'rgba(52,211,160,0.75)', fg: '#a7f3d0' },
    slide: { bg: 'linear-gradient(180deg, rgba(255,122,61,0.34), rgba(255,122,61,0.1))', bd: 'rgba(255,122,61,0.75)', fg: '#fdba74' }
  }[tone];
  return (
    <Box
      role="button"
      aria-label={label}
      onPointerDown={(e) => { e.preventDefault(); onPress(); }}
      onContextMenu={(e) => e.preventDefault()}
      sx={{
        ...PAD_BTN_SX,
        width: wide ? size * 1.5 : size,
        height: size,
        background: tones.bg,
        border: `2px solid ${tones.bd}`,
        color: tones.fg,
        backdropFilter: 'blur(6px)',
        boxShadow: '0 4px 14px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)'
      }}
    >
      <Box sx={{ fontSize: size * 0.36 }}>{glyph}</Box>
      <Box sx={{ fontSize: Math.max(10, size * 0.14), mt: 0.5, letterSpacing: 1.5, opacity: 0.9 }}>{label}</Box>
    </Box>
  );
};

// Desktop keycap (clickable too, for mouse users)
const KeyCap = ({ keys, label, onPress, accent = '#c9a56a' }) => (
  <Box
    onPointerDown={(e) => { e.preventDefault(); onPress(); }}
    sx={{
      display: 'flex', alignItems: 'center', gap: 1.5, p: 1, borderRadius: 2,
      cursor: 'pointer', userSelect: 'none',
      bgcolor: 'rgba(243,234,210,0.04)', border: '1px solid rgba(201,165,106,0.18)',
      transition: 'background-color 0.15s, border-color 0.15s',
      '&:hover': { bgcolor: 'rgba(243,234,210,0.09)', borderColor: accent },
      '&:active': { transform: 'scale(0.98)' }
    }}
  >
    <Box sx={{ display: 'flex', gap: 0.5, minWidth: 92 }}>
      {keys.map((k) => (
        <Box key={k} sx={{
          minWidth: 28, height: 28, px: 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 1, fontSize: '0.72rem', fontWeight: 900, color: accent,
          bgcolor: 'rgba(0,0,0,0.5)', border: `1px solid ${accent}66`, borderBottomWidth: 3
        }}>{k}</Box>
      ))}
    </Box>
    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'rgba(243,234,210,0.85)' }}>{label}</Typography>
  </Box>
);

const PANEL_SX = {
  width: 250,
  flexShrink: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
  p: 2,
  borderRadius: '22px 6px 22px 6px',
  background: 'linear-gradient(180deg, rgba(10,32,30,0.82), rgba(4,17,15,0.86))',
  border: '1px solid rgba(201, 165, 106, 0.32)',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 12px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
  color: '#f3ead2'
};

const PanelTitle = ({ children }) => (
  <Typography sx={{ fontFamily: THEME.display, fontSize: '0.78rem', fontWeight: 800, letterSpacing: 2.5, color: THEME.stone }}>
    {children}
  </Typography>
);

const StatTile = ({ icon, label, value, color = '#fff', big = false }) => (
  <Box sx={{
    p: 1.2, borderRadius: 2.5, bgcolor: 'rgba(243,234,210,0.05)',
    border: '1px solid rgba(201,165,106,0.16)',
    gridColumn: big ? '1 / -1' : 'auto'
  }}>
    <Typography sx={{ fontSize: '0.65rem', fontWeight: 800, letterSpacing: 1, color: 'rgba(243,234,210,0.55)' }}>
      {icon} {label}
    </Typography>
    <Typography sx={{ fontFamily: THEME.display, fontSize: big ? '2rem' : '1.2rem', fontWeight: 900, color, lineHeight: 1.2 }}>
      {value}
    </Typography>
  </Box>
);

// Shared overlay / button styles (visual only)
const overlaySx = (z = 20, alpha = 0.9) => ({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1.5,
  p: 3,
  textAlign: 'center',
  zIndex: z,
  background: `radial-gradient(ellipse at 50% 28%, rgba(24,74,66,0.55) 0%, rgba(4,14,18,${alpha}) 72%)`,
  backdropFilter: 'blur(8px)'
});

const GOLD_BTN_SX = {
  borderRadius: '14px 4px 14px 4px',
  fontFamily: THEME.display,
  fontWeight: 900,
  letterSpacing: 1,
  background: 'linear-gradient(180deg, #f7cf6a 0%, #d99a1f 100%)',
  color: '#2a1604',
  border: '1px solid #fff3c4',
  boxShadow: '0 5px 0 #8a5a12, 0 12px 22px rgba(0,0,0,0.45)',
  transition: 'transform 0.08s, box-shadow 0.08s',
  '&:hover': { background: 'linear-gradient(180deg, #fbd978 0%, #e3a52a 100%)' },
  '&:active': { transform: 'translateY(3px)', boxShadow: '0 2px 0 #8a5a12, 0 6px 12px rgba(0,0,0,0.45)' }
};

const JADE_BTN_SX = {
  ...GOLD_BTN_SX,
  background: 'linear-gradient(180deg, #5eead4 0%, #12a37f 100%)',
  color: '#04241d',
  border: '1px solid #b6fbe9',
  boxShadow: '0 5px 0 #0b6b55, 0 12px 22px rgba(0,0,0,0.45)',
  '&:hover': { background: 'linear-gradient(180deg, #7bf0dc 0%, #17b58f 100%)' },
  '&:active': { transform: 'translateY(3px)', boxShadow: '0 2px 0 #0b6b55, 0 6px 12px rgba(0,0,0,0.45)' }
};

// ----------------------------------------------------------------------------
// MAIN TEMPLE RUN COMPONENT
// ----------------------------------------------------------------------------
export const TempleRunGame = ({
  gameData,
  userId,
  onSendGameMessage,
  isDarkTheme = true,
  soloMode: propSoloMode = false,
  onScoreUpdate
}) => {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const vp = useViewport();
  const layout = useMemo(() => computeLayout(vp.w, vp.h), [vp.w, vp.h]);
  const isDesktop = layout.mode === 'desktop';
  const isLandscape = layout.mode === 'landscape';
  const isPhone = layout.mode === 'mobile' || isLandscape;
  // hi-DPI render scale (logical coordinates stay 340x520)
  const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
  const renderScale = Math.max(1, Math.min(3, layout.ui * dpr));
  const renderScaleRef = useRef(renderScale);
  renderScaleRef.current = renderScale;

  // Extract game payload properties
  const {
    player1,
    player2,
    p1Score = null,
    p2Score = null,
    phase = 'p1_running',
    status = 'active',
    winnerId,
    soloMode: dataSoloMode = false
  } = gameData || {};

  const soloMode = propSoloMode || dataSoloMode || !player2 || player2.id === 'solo_bot';
  const isP1 = String(player1?.id || gameData?.player1Id || '') === String(userId);
  const isP2 = String(player2?.id || gameData?.player2Id || '') === String(userId);
  const amICurrentRunner = soloMode || (isP1 && phase === 'p1_running') || (isP2 && (phase === 'p2_running' || phase === 'p2_challenge'));
  const oppName = isP1 ? (player2?.username || 'Player 2') : (player1?.username || 'Player 1');

  // React state
  const [gameState, setGameState] = useState('ready'); // 'ready' | 'running' | 'crashed' | 'finished'
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [liveMeters, setLiveMeters] = useState(0);
  const [liveCoins, setLiveCoins] = useState(0);
  const [liveGems, setLiveGems] = useState(0);
  const [liveScore, setLiveScore] = useState(0);

  // Instantly broadcast live score changes to parent arena and window
  useEffect(() => {
    if (onScoreUpdate && typeof onScoreUpdate === 'function') {
      onScoreUpdate(liveScore);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score: liveScore } }));
    }
  }, [liveScore, onScoreUpdate]);
  const [shieldActive, setShieldActive] = useState(false);
  const [magnetActive, setMagnetActive] = useState(false);
  const [targetBeaten, setTargetBeaten] = useState(false);

  // Internal Engine Mutable Refs
  const stateRef = useRef({
    lane: 1, // 0 = left, 1 = center, 2 = right
    targetLane: 1,
    laneXOffset: 0,
    playerY: 0, // > 0 is jumping
    jumpVy: 0,
    isSliding: false,
    slideTimer: 0,
    speed: 11,
    distanceMeters: 0,
    coins: 0,
    gems: 0,
    coinStreak: 0,
    score: 0,
    shieldTimer: 0,
    magnetTimer: 0,
    runAnimCycle: 0,
    cameraZ: 0,
    beastDistance: 90, // Distance behind player
    items: [], // Coins, gems, powerups, obstacles
    particles: [],
    popups: [],
    lastSpawnZ: 300,
    gameOver: false,
    beatenTargetEmitted: false,
    jumpK: 1,
    zoneReached: 0,
    milestoneReached: 0,
    // corner turns
    turnAhead: null, // the corner item currently on the road (or null)
    turnDist: 0, // world units run since the last corner
    turnSegLen: 400, // straight distance before the next corner is placed
    turnBuffer: null, // 'left' | 'right' swipe remembered for the corner
    turnAnim: null, // camera swing while turning
    falling: null, // fall animation after a missed corner
    turnsMade: 0,
    crashReason: null
  });

  const animFrameIdRef = useRef(null);
  const scoreRef = useRef(0);
  const touchStartRef = useRef(null);

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new TempleAudioSynthesizer();
    return () => {
      if (audioRef.current && audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
      }
    };
  }, []);

  const toggleSound = () => {
    setSoundEnabled(prev => {
      const next = !prev;
      if (audioRef.current) audioRef.current.enabled = next;
      return next;
    });
  };

  // Convert 3D world coords to 2D screen projection
  const project3D = (xOffsetNorm, z, yElev = 0) => {
    let xNorm = xOffsetNorm;
    let zDepth = z;
    if (TURN_VIEW) {
      // corner camera: rotate the world around the runner (yaw) before projecting
      const half = BASE_ROAD_W / 2;
      const dz = z - TURN_VIEW.pivotZ;
      const xp = xOffsetNorm * half - TURN_VIEW.shiftPx;
      xNorm = (xp * TURN_VIEW.cos + dz * TURN_VIEW.sin) / half;
      zDepth = TURN_VIEW.pivotZ + dz * TURN_VIEW.cos - xp * TURN_VIEW.sin;
    }
    // z is distance from player
    const relZ = Math.max(1, zDepth);
    const pFactor = 280 / (280 + relZ);
    const screenY = HORIZON_Y + (CANVAS_H - HORIZON_Y) * pFactor - yElev * pFactor;
    const roadWidthAtZ = HORIZON_ROAD_W + (BASE_ROAD_W - HORIZON_ROAD_W) * pFactor;
    const screenX = VANISHING_X + xNorm * (roadWidthAtZ / 2);
    return { x: screenX, y: screenY, scale: pFactor, roadWidth: roadWidthAtZ };
  };

  // Spawn obstacles and collectibles dynamically ahead of the runner.
  // Difficulty ramps with distance: more obstacles, fewer pickups, nastier patterns.
  const spawnObjects = (zMin, zMax) => {
    const s = stateRef.current;
    const diff = getDifficulty(s.distanceMeters);
    const coinChance = 0.6 - 0.32 * diff; // 60% -> 28%
    const obstacleChance = coinChance + 0.25 + 0.37 * diff; // obstacles 25% -> 62%
    const minGap = 75 + Math.max(0, s.speed - 8) * 3;
    const pickLane = () => Math.floor(Math.random() * 3);
    const addObstacle = (subType, lane, z) => {
      s.items.push({ type: 'obstacle', subType, lane, z, cleared: false });
    };
    let spawnZ = Math.max(zMin, s.lastSpawnZ + minGap);

    while (spawnZ < zMax) {
      const rand = Math.random();

      // Coin trails (sometimes baited: the trail leads straight into an obstacle)
      if (rand < coinChance) {
        const coinLane = pickLane();
        const count = 3 + Math.floor(Math.random() * 4);
        for (let i = 0; i < count; i++) {
          s.items.push({
            type: 'coin',
            lane: coinLane,
            z: spawnZ + i * 22,
            collected: false
          });
        }
        if (diff > 0.15 && Math.random() < 0.15 + 0.35 * diff) {
          const baitTypes = ['jump_spikes', 'barrier_block', 'slide_blade'];
          addObstacle(baitTypes[Math.floor(Math.random() * baitTypes.length)], coinLane, spawnZ + count * 22 + 6);
        }
        spawnZ += count * 22 + 40;
      }
      // Obstacles and obstacle patterns
      else if (rand < obstacleChance) {
        const pat = Math.random();
        const obstacleTypes = ['jump_spikes', 'slide_blade', 'barrier_block', 'fire_arch'];
        const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        const obsLane = pickLane();

        if (diff > 0.3 && pat < 0.18) {
          // Rolling boulder sweeping across every lane (time it, or hop it)
          s.items.push({
            type: 'obstacle',
            subType: 'rolling_boulder',
            lane: 1,
            drift: 1,
            phase: Math.random() * Math.PI * 2,
            z: spawnZ,
            cleared: false
          });
          spawnZ += 110;
        } else if (diff > 0.15 && pat < 0.18 + 0.14 * diff) {
          // Full-width gate: every lane blocked, you must jump (spikes) or slide (arches)
          const gateType = ['jump_spikes', 'slide_blade', 'fire_arch'][Math.floor(Math.random() * 3)];
          [0, 1, 2].forEach((l) => addObstacle(gateType, l, spawnZ));
          spawnZ += 110;
        } else if (diff > 0.2 && pat < 0.45) {
          // Chain: jump -> slide (or slide -> jump) in the same lane
          const jumpFirst = Math.random() < 0.5;
          const chainGap = jumpFirst ? 450 : 340;
          addObstacle(jumpFirst ? 'jump_spikes' : 'slide_blade', obsLane, spawnZ);
          addObstacle(jumpFirst ? 'slide_blade' : 'jump_spikes', obsLane, spawnZ + chainGap);
          spawnZ += chainGap + 80;
        } else {
          addObstacle(type, obsLane, spawnZ);
          // Second blocked lane forces a decisive lane switch
          if (Math.random() < 0.4 + 0.25 * diff && (type === 'barrier_block' || type === 'jump_spikes')) {
            addObstacle(type, (obsLane + 1) % 3, spawnZ);
          }
          spawnZ += 90 - 25 * diff;
        }
      }
      // Rare Gem or Power-up (shields get scarcer the deeper you go)
      else {
        const powerLane = pickLane();
        const pRand = Math.random();
        let pType = 'gem';
        if (pRand < 0.4) pType = 'magnet';
        else if (pRand < 0.75 - 0.2 * diff) pType = 'shield';

        s.items.push({
          type: pType,
          lane: powerLane,
          z: spawnZ,
          collected: false
        });

        spawnZ += 80;
      }
    }
    s.lastSpawnZ = spawnZ;
  };

  // Add floating text popup
  const addPopup = (text, color, x, y) => {
    stateRef.current.popups.push({
      text,
      color,
      x: x || VANISHING_X,
      y: y || 280,
      life: 1.0
    });
  };

  // Add visual particle burst
  const addParticles = (x, y, color, count = 8, speedScale = 1) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2 + Math.random() * 4) * speedScale;
      stateRef.current.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color,
        size: 2.5 + Math.random() * 3,
        life: 1.0
      });
    }
  };

  // Corner input: returns true when the swipe was consumed by a corner (or by the
  // turn / fall animation) so the normal lane change is skipped.
  const handleTurnInput = useCallback((dir) => {
    const s = stateRef.current;
    if (s.turnAnim || s.falling) return true;
    const t = s.turnAhead;
    if (!t || t.z > t.runway) return false; // junction still far away: normal lane change
    s.turnBuffer = dir; // latest swipe wins; it is judged when you reach the corner
    return true;
  }, []);

  // Steer controls
  const steerLeft = useCallback(() => {
    const s = stateRef.current;
    if (s.gameOver) return;
    if (handleTurnInput('left')) return;
    if (s.targetLane > 0) {
      s.targetLane -= 1;
      if (audioRef.current) audioRef.current.playStep();
    }
  }, []);

  const steerRight = useCallback(() => {
    const s = stateRef.current;
    if (s.gameOver) return;
    if (handleTurnInput('right')) return;
    if (s.targetLane < 2) {
      s.targetLane += 1;
      if (audioRef.current) audioRef.current.playStep();
    }
  }, []);

  const jump = useCallback(() => {
    const s = stateRef.current;
    if (s.gameOver) return;
    if (s.playerY === 0 && !s.isSliding) {
      s.jumpK = Math.max(1, s.speed / 8); // same jump height, shorter hang-time at speed
      s.jumpVy = JUMP_VELOCITY * s.jumpK;
      if (audioRef.current) audioRef.current.playJump();
      addParticles(VANISHING_X + (s.lane - 1) * 60, 480, '#fbbf24', 5, 0.6);
    }
  }, []);

  const slide = useCallback(() => {
    const s = stateRef.current;
    if (s.gameOver) return;
    if (s.playerY === 0 && !s.isSliding) {
      s.isSliding = true;
      s.slideTimer = Math.max(12, Math.round((34 * 8) / Math.max(8, s.speed))); // frames of slide
      if (audioRef.current) audioRef.current.playSlide();
      addParticles(VANISHING_X + (s.lane - 1) * 60, 490, '#d97706', 7, 0.8);
    }
  }, []);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        steerLeft();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        steerRight();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        jump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        slide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [steerLeft, steerRight, jump, slide]);

  // Stop the page scrolling / pull-to-refresh while running on a phone
  useEffect(() => {
    if (!isPhone || gameState !== 'running') return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [isPhone, gameState]);

  // Touch Swipe on Canvas
  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const minSwipe = isPhone ? 24 : 28;

    if (absX > minSwipe || absY > minSwipe) {
      if (absX > absY) {
        if (dx > 0) steerRight();
        else steerLeft();
      } else {
        if (dy < 0) jump();
        else slide();
      }
    } else {
      // Tap on left/right side of screen
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const clickX = t.clientX - rect.left;
        if (clickX < rect.width * 0.45) steerLeft();
        else if (clickX > rect.width * 0.55) steerRight();
        else jump();
      }
    }
    touchStartRef.current = null;
  };

  // Start the Run
  const startRun = () => {
    const s = stateRef.current;
    s.lane = 1;
    s.targetLane = 1;
    s.laneXOffset = 0;
    s.playerY = 0;
    s.jumpVy = 0;
    s.isSliding = false;
    s.slideTimer = 0;
    s.speed = 11;
    s.distanceMeters = 0;
    s.coins = 0;
    s.gems = 0;
    s.coinStreak = 0;
    s.score = 0;
    s.shieldTimer = 0;
    s.magnetTimer = 0;
    s.runAnimCycle = 0;
    s.cameraZ = 0;
    s.beastDistance = 110;
    s.items = [];
    s.particles = [];
    s.popups = [];
    s.lastSpawnZ = 200;
    s.gameOver = false;
    s.beatenTargetEmitted = false;
    s.jumpK = 1;
    s.zoneReached = 0;
    s.milestoneReached = 0;
    s.turnAhead = null;
    s.turnDist = 0;
    s.turnSegLen = 250 + Math.random() * 250; // first corner comes early
    s.turnBuffer = null;
    s.turnAnim = null;
    s.falling = null;
    s.turnsMade = 0;
    s.crashReason = null;

    // Pre-populate items
    spawnObjects(180, 900);

    setLiveMeters(0);
    setLiveCoins(0);
    setLiveGems(0);
    setLiveScore(0);
    setShieldActive(false);
    setMagnetActive(false);
    setTargetBeaten(false);
    setGameState('running');

    if (audioRef.current) audioRef.current.playJump();
  };

  // Trigger Crash / Game Over
  const handleCrash = (reason) => {
    const s = stateRef.current;
    if (s.gameOver) return;
    s.gameOver = true;
    s.crashReason = reason;
    setGameState('crashed');

    if (audioRef.current) audioRef.current.playCrash();

    const finalScore = s.score;
    scoreRef.current = finalScore;

    // Particles at player location
    addParticles(VANISHING_X + (s.lane - 1) * 60, 470, '#ef4444', 24, 1.8);
    addParticles(VANISHING_X + (s.lane - 1) * 60, 470, '#f59e0b', 16, 1.4);

    // If Solo Mode: automatically finish and submit score to hub
    if (soloMode && onSendGameMessage) {
      setTimeout(() => {
        onSendGameMessage({
          ...gameData,
          status: 'finished',
          p1Score: finalScore,
          p1TotalScore: finalScore,
          p1FinalScore: finalScore,
          score: finalScore
        });
      }, 700);
    }
  };

  // Player 1 sends challenge to Player 2
  const handlePlayer1SubmitScore = () => {
    const finalScore = scoreRef.current;
    const challengeData = {
      ...gameData,
      status: 'invited',
      phase: 'p2_challenge',
      p1Score: finalScore,
      p1TotalScore: finalScore,
      p1FinalScore: finalScore,
      p2Score: null,
      winnerId: null,
      challengerId: player1?.id,
      turnPlayerId: player2?.id
    };
    onSendGameMessage(challengeData);
  };

  // Player 2 finishes their run and match winner is computed
  const handlePlayer2SubmitScore = () => {
    const finalP2Score = scoreRef.current;
    const p1S = Number(p1Score || 0);
    const p2S = finalP2Score;

    let computedWinner = 'draw';
    if (p2S > p1S) computedWinner = player2?.id;
    else if (p1S > p2S) computedWinner = player1?.id;

    if (audioRef.current) audioRef.current.playFanfare();

    const finishedData = {
      ...gameData,
      status: 'finished',
      phase: 'finished',
      p1Score: p1S,
      p1TotalScore: p1S,
      p1FinalScore: p1S,
      p2Score: p2S,
      p2TotalScore: p2S,
      p2FinalScore: p2S,
      winnerId: computedWinner,
      turnPlayerId: null
    };
    onSendGameMessage(finishedData);
  };

  // Auto submit score for Player 2 after crash
  useEffect(() => {
    if (isP2 && (phase === 'p2_running' || phase === 'p2_challenge') && gameState === 'crashed') {
      const timer = setTimeout(() => {
        handlePlayer2SubmitScore();
      }, 2600);
      return () => clearTimeout(timer);
    }
  }, [isP2, phase, gameState]);

  // Rematch Handler
  const handleRematch = () => {
    const rematchData = {
      ...gameData,
      status: 'active',
      phase: 'p1_running',
      p1Score: null,
      p1TotalScore: null,
      p1FinalScore: null,
      p2Score: null,
      p2TotalScore: null,
      p2FinalScore: null,
      winnerId: null,
      turnPlayerId: player1?.id,
      challengerId: player1?.id
    };
    onSendGameMessage(rematchData);
  };

  // --------------------------------------------------------------------------
  // GAME LOOP & CANVAS RENDERING ENGINE
  // --------------------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const loop = (currentTime) => {
      const dt = Math.min(32, currentTime - lastTime);
      lastTime = currentTime;
      const rs = renderScaleRef.current;
      ctx.setTransform(rs, 0, 0, rs, 0, 0);

      const s = stateRef.current;

      // 1. UPDATE PHYSICS (when running)
      if (gameState === 'running' && !s.gameOver) {
        // Distance & speed scaling
        s.speed = speedForDistance(s.distanceMeters);
        const diff = getDifficulty(s.distanceMeters);
        s.beastDistance = 110 - 50 * diff; // the beast closes in as you go deeper
        if (!s.falling) s.distanceMeters += (s.speed * 0.16); // no free metres while falling
        s.runAnimCycle += s.speed * 0.07;

        // New danger zone every ZONE_LENGTH metres
        const zoneNow = Math.floor(s.distanceMeters / ZONE_LENGTH);
        if (zoneNow > s.zoneReached) {
          s.zoneReached = zoneNow;
          const zn = ZONES[Math.min(ZONES.length - 1, zoneNow)].name;
          addPopup(`ZONE ${zoneNow + 1}: ${zn.toUpperCase()}`, '#fb923c', VANISHING_X, 250);
          if (audioRef.current) audioRef.current.playPowerup();
        }

        // MILESTONE every MILESTONE_STEP metres: bonus coins, fanfare, sometimes a free shield
        const msNow = Math.floor(s.distanceMeters / MILESTONE_STEP);
        if (msNow > s.milestoneReached) {
          s.milestoneReached = msNow;
          const bonus = milestoneReward(msNow);
          s.coins += bonus;
          addPopup(`🏁 ${msNow * MILESTONE_STEP}m MILESTONE!`, '#facc15', VANISHING_X, 200);
          addPopup(`+${bonus} 🪙 BONUS`, '#fde68a', VANISHING_X, 228);
          addParticles(VANISHING_X, 380, '#facc15', 26, 1.8);
          addParticles(VANISHING_X, 380, '#fde68a', 14, 1.3);
          if (audioRef.current) audioRef.current.playFanfare();
          if (msNow % MILESTONE_SHIELD_EVERY === 0 && s.shieldTimer <= 0) {
            s.shieldTimer = 6000;
            setShieldActive(true);
            addPopup('FREE SHIELD! 🛡️', '#22c55e', VANISHING_X, 256);
          }
        }

        // Lane interpolation
        const laneDiff = s.targetLane - s.lane;
        s.lane += laneDiff * 0.22;
        if (Math.abs(laneDiff) < 0.02) s.lane = s.targetLane;

        // Jump physics
        if (s.playerY > 0 || s.jumpVy !== 0) {
          s.playerY += s.jumpVy;
          s.jumpVy -= GRAVITY * s.jumpK * s.jumpK;
          if (s.playerY <= 0) {
            s.playerY = 0;
            s.jumpVy = 0;
            if (audioRef.current) audioRef.current.playStep();
          }
        }

        // Slide timer
        if (s.isSliding) {
          s.slideTimer -= 1;
          if (s.slideTimer <= 0) {
            s.isSliding = false;
          }
        }

        // Power-up timers
        if (s.shieldTimer > 0) {
          s.shieldTimer -= dt;
          if (s.shieldTimer <= 0) setShieldActive(false);
        }
        if (s.magnetTimer > 0) {
          s.magnetTimer -= dt;
          if (s.magnetTimer <= 0) setMagnetActive(false);
        }

        // Audio footsteps interval
        if (s.playerY === 0 && !s.isSliding && audioRef.current) {
          audioRef.current.stepTimer = (audioRef.current.stepTimer || 0) + 1;
          if (audioRef.current.stepTimer > Math.max(5, Math.floor(18 - s.speed * 0.6))) {
            audioRef.current.playStep();
            audioRef.current.stepTimer = 0;
          }
        }

        // Move items towards camera
        const itemAdvance = s.turnAnim ? s.speed * 0.4 : (s.falling ? s.speed * 0.5 : s.speed); // slow down through a corner / fall
        // FIX: the spawn cursor must scroll toward the camera together with the items.
        // Before, lastSpawnZ never decreased, so after the first batch
        // (lastSpawnZ + minGap > zMax) spawnObjects() never produced anything again.
        s.lastSpawnZ -= itemAdvance;
        s.items.forEach(item => {
          item.z -= itemAdvance;

          // Rolling boulders sweep side to side across all three lanes
          if (item.drift) {
            item.phase += 0.055 + diff * 0.02;
            item.lane = 1 + Math.sin(item.phase) * item.drift;
          }

          // Magnet suction logic
          if (s.magnetTimer > 0 && item.type === 'coin' && !item.collected && item.z > 0 && item.z < 260) {
            const laneDiffM = (s.lane - item.lane);
            item.lane += laneDiffM * 0.18;
          }
        });

        // Spawn new items ahead (paused while a corner is on the road: the corridor ends there)
        if (!s.turnAhead) spawnObjects(MAX_Z * 0.6, MAX_Z + 200);

        // Filter passed items
        s.items = s.items.filter(item => item.type === 'turn' || item.z > -40);

        // ------------------------------------------------------------------
        // CORNER TURNS: place a junction, judge the swipe, swing the camera
        // ------------------------------------------------------------------
        s.turnDist += itemAdvance;
        if (!s.turnAhead && !s.turnAnim && s.turnDist >= s.turnSegLen) {
          // put the corner behind the last spawned item, plus an empty runway so
          // the player can focus on the swipe
          let farZ = MAX_Z * 0.6;
          s.items.forEach((it) => { if (it.z > farZ) farZ = it.z; });
          const runway = 260 + s.speed * 30;
          const turnItem = {
            type: 'turn',
            dir: Math.random() < 0.5 ? 'left' : 'right',
            lane: 1,
            z: farZ + runway,
            runway,
            depth: TURN_JUNCTION_DEPTH + s.speed * 6,
            cleared: true,
            collected: true,
            warned: false
          };
          s.turnAhead = turnItem;
          s.items.push(turnItem);
          s.turnBuffer = null;
        }

        const turnT = s.turnAhead;
        if (turnT) {
          if (!turnT.warned && turnT.z < 950) {
            turnT.warned = true;
            if (audioRef.current) audioRef.current.playPowerup();
          }
          // The player is at the middle of the junction: judge the buffered swipe
          if (!s.turnAnim && !s.falling && turnT.z + turnT.depth * 0.5 <= 40) {
            const startFall = (dirX) => {
              s.falling = { t: 0, dirX };
              s.turnBuffer = null;
              s.playerY = 0;
              s.jumpVy = 0;
              s.isSliding = false;
              s.slideTimer = 0;
              addPopup('YOU FELL! 🕳️', '#ef4444', VANISHING_X, 300);
              if (audioRef.current) audioRef.current.playSlide();
            };
            if (s.turnBuffer === turnT.dir) {
              s.turnAnim = { dir: turnT.dir, f: 0, swapped: false };
              s.turnBuffer = null;
              s.turnsMade += 1;
              s.coins += TURN_BONUS_COINS;
              addPopup(`${turnT.dir === 'left' ? '↰' : '↱'} PERFECT TURN! +${TURN_BONUS_COINS} 🪙`, '#34d3a0', VANISHING_X, 300);
              addParticles(VANISHING_X, 440, '#34d3a0', 16, 1.4);
              if (audioRef.current) audioRef.current.playPowerup();
            } else if (s.turnBuffer) {
              startFall(s.turnBuffer === 'left' ? -1 : 1); // swiped the wrong way: off the side
            } else if (turnT.z + turnT.depth <= 40) {
              startFall(0); // never turned: off the far edge
            }
          }
        }

        if (s.turnAnim) {
          const A = s.turnAnim;
          A.f += 1;
          if (!A.swapped && A.f >= TURN_ANIM_FRAMES / 2) {
            // camera is mid-swing: swap the old corridor for a fresh one
            A.swapped = true;
            s.items = s.items.filter((it) => it.type !== 'turn');
            s.turnAhead = null;
            s.lane = 1;
            s.targetLane = 1;
            s.turnDist = 0;
            s.turnSegLen = nextTurnSegment(diff);
            s.lastSpawnZ = 0;
            spawnObjects(260, MAX_Z + 200);
          }
          if (A.f >= TURN_ANIM_FRAMES) s.turnAnim = null;
        }

        if (s.falling) {
          s.falling.t += 1;
          s.playerY -= 3 + s.falling.t * 1.4;
          if (s.falling.t >= TURN_FALL_FRAMES) handleCrash('fall');
        }

        // COLLISION CHECK
        const playerLaneIdx = Math.round(s.lane);
        const playerZ = 40; // Player's collision depth window [20, 60]

        s.items.forEach(item => {
          if (item.z > 15 && item.z < 65) {
            const laneMatch = Math.abs(item.lane - s.lane) < 0.62;

            // Coin Pickup
            if (item.type === 'coin' && !item.collected && laneMatch) {
              item.collected = true;
              s.coins += 1;
              s.coinStreak += 1;
              s.score += 10;
              if (audioRef.current) audioRef.current.playCoin(s.coinStreak);
              addParticles(VANISHING_X + (item.lane - 1) * 65, 470 - s.playerY, '#facc15', 6, 1.2);
              addPopup('+10', '#facc15', VANISHING_X + (item.lane - 1) * 65, 430 - s.playerY);
            }
            // Gem Pickup
            else if (item.type === 'gem' && !item.collected && laneMatch) {
              item.collected = true;
              s.gems += 1;
              s.score += 50;
              if (audioRef.current) audioRef.current.playGem();
              addParticles(VANISHING_X + (item.lane - 1) * 65, 470 - s.playerY, '#ec4899', 14, 1.8);
              addPopup('+50 💎', '#ec4899', VANISHING_X + (item.lane - 1) * 65, 410 - s.playerY);
            }
            // Magnet Powerup
            else if (item.type === 'magnet' && !item.collected && laneMatch) {
              item.collected = true;
              s.magnetTimer = 8000 - 3500 * diff;
              setMagnetActive(true);
              if (audioRef.current) audioRef.current.playPowerup();
              addPopup('MAGNET! 🧲', '#38bdf8', VANISHING_X, 360);
              addParticles(VANISHING_X + (item.lane - 1) * 65, 460, '#38bdf8', 12, 1.5);
            }
            // Shield Powerup
            else if (item.type === 'shield' && !item.collected && laneMatch) {
              item.collected = true;
              s.shieldTimer = 8000 - 3500 * diff;
              setShieldActive(true);
              if (audioRef.current) audioRef.current.playPowerup();
              addPopup('SHIELD! 🛡️', '#22c55e', VANISHING_X, 360);
              addParticles(VANISHING_X + (item.lane - 1) * 65, 460, '#22c55e', 12, 1.5);
            }
            // Obstacle Hit
            else if (item.type === 'obstacle' && !item.cleared && laneMatch) {
              let safe = false;

              if (item.subType === 'jump_spikes' && s.playerY > 24) {
                safe = true; // Cleared by jumping over
              } else if ((item.subType === 'slide_blade' || item.subType === 'fire_arch') && s.isSliding) {
                safe = true; // Cleared by sliding under
              } else if (item.subType === 'rolling_boulder' && s.playerY > 34) {
                safe = true; // Hopped over the boulder
              }

              if (safe) {
                item.cleared = true;
                s.score += 15;
                addPopup('CLEAR! ⭐', '#10b981', VANISHING_X + (item.lane - 1) * 65, 380);
              } else {
                // If shield is active, absorb crash
                if (s.shieldTimer > 0) {
                  s.shieldTimer = 0;
                  setShieldActive(false);
                  item.cleared = true;
                  addPopup('SHIELD SAVED! 🛡️', '#22c55e', VANISHING_X, 360);
                  addParticles(VANISHING_X + (item.lane - 1) * 65, 460, '#22c55e', 16, 2.0);
                  if (audioRef.current) audioRef.current.playCrash();
                } else {
                  handleCrash(item.subType);
                }
              }
            }
          }
        });

        // Total score calculation
        s.score = Math.floor(s.distanceMeters) + s.coins * 10 + s.gems * 50;
        scoreRef.current = s.score;

        // Check if P2 surpassed P1's target score
        if (isP2 && p1Score !== null && s.score > Number(p1Score) && !s.beatenTargetEmitted) {
          s.beatenTargetEmitted = true;
          setTargetBeaten(true);
          addPopup('TARGET BEATEN! 🏆', '#22c55e', VANISHING_X, 300);
          if (audioRef.current) audioRef.current.playFanfare();
        }

        // Sync React HUD state
        setLiveMeters(Math.floor(s.distanceMeters));
        setLiveCoins(s.coins);
        setLiveGems(s.gems);
        setLiveScore(s.score);
      }

      // Update particles & popups
      s.particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14; // gravity
        p.life -= 0.024;
      });
      s.particles = s.particles.filter(p => p.life > 0);

      s.popups.forEach(pop => {
        pop.y -= 1.1;
        pop.life -= 0.02;
      });
      s.popups = s.popups.filter(pop => pop.life > 0);

      // ----------------------------------------------------------------------
      // 2. RENDER CANVAS
      // ----------------------------------------------------------------------
      // >>> RENDER BEGIN (visual redesign - reads game state only, never writes it)
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      const tNow = currentTime;
      const scroll = s.distanceMeters * 3.8;

      // corner on the road (render-only view of the state)
      const jT = s.turnAhead
        ? {
            z: s.turnAhead.z,
            depth: s.turnAhead.depth,
            dir: s.turnAhead.dir,
            runway: s.turnAhead.runway,
            armSide: s.turnAhead.dir === 'left' ? -1 : 1
          }
        : null;

      // camera yaw while taking a corner: the whole world rotates around the runner
      // (real Temple Run feel) instead of sliding sideways like a page change
      const swing = s.turnAnim;
      if (!swing) s.turnGhost = null;
      const turnSide = swing ? (swing.dir === 'left' ? -1 : 1) : 0;
      let turnE = 0;
      if (swing) {
        const sp = Math.min(1, swing.f / TURN_ANIM_FRAMES);
        turnE = sp * sp * sp * (sp * (sp * 6 - 15) + 10); // smootherstep ease
        if (!s.turnGhost && jT) {
          // remember the junction: the old corridor is swapped out mid-swing, but
          // its platform must keep swinging away behind the runner
          s.turnGhost = { z: jT.z, depth: jT.depth, dir: jT.dir, runway: jT.runway, armSide: jT.armSide };
        }
        ctx.save();
        // slight camera bank + zoom into the corner
        const zoom = 1 + 0.05 * Math.sin(sp * Math.PI);
        ctx.translate(CANVAS_W / 2, CANVAS_H);
        ctx.rotate(turnSide * 0.04 * Math.sin(sp * Math.PI));
        ctx.scale(zoom, zoom);
        ctx.translate(-CANVAS_W / 2, -CANVAS_H);
      }
      // the sky pans with the camera heading (old + new heading tile side by side)
      const skyPanOld = -turnSide * turnE * CANVAS_W;
      const skyPanNew = turnSide * (1 - turnE) * CANVAS_W;

      // A. SKY: moonlit jade dusk, stars, moon, jungle ridges, ziggurat
      const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
      skyGrad.addColorStop(0, '#030b12');
      skyGrad.addColorStop(0.45, '#0b2630');
      skyGrad.addColorStop(0.8, '#1d5b55');
      skyGrad.addColorStop(1, '#d9a35c');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, HORIZON_Y);

      STAR_FIELD.forEach((st) => {
        ctx.globalAlpha = (0.55 + 0.45 * Math.sin(tNow * 0.002 * st.sp + st.ph)) * st.a;
        ctx.fillStyle = THEME.bone;
        ctx.fillRect(((st.x + skyPanOld) % CANVAS_W + CANVAS_W) % CANVAS_W, st.y, st.r, st.r);
      });
      ctx.globalAlpha = 1;

      const drawSkyLandmarks = (pan) => {
        ctx.save();
        ctx.translate(pan, 0);
        const moonY = HORIZON_Y - 70;
        const halo = ctx.createRadialGradient(VANISHING_X, moonY, 10, VANISHING_X, moonY, 96);
        halo.addColorStop(0, 'rgba(243, 234, 210, 0.55)');
        halo.addColorStop(0.4, 'rgba(120, 220, 190, 0.16)');
        halo.addColorStop(1, 'rgba(120, 220, 190, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(VANISHING_X - 100, 0, 200, HORIZON_Y);
        ctx.fillStyle = THEME.bone;
        ctx.beginPath();
        ctx.arc(VANISHING_X, moonY, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(160, 140, 100, 0.28)';
        [[-9, -6, 6], [8, 4, 8], [-2, 12, 4]].forEach(([dx, dy, r]) => {
          ctx.beginPath();
          ctx.arc(VANISHING_X + dx, moonY + dy, r, 0, Math.PI * 2);
          ctx.fill();
        });

        drawRidge(ctx, HORIZON_Y - 8, 26, 0.021, 1.2, '#0d3a36');
        drawRidge(ctx, HORIZON_Y - 2, 18, 0.033, 3.1, '#082421');
        drawTemple(ctx, tNow);
        ctx.restore();
      };
      drawSkyLandmarks(skyPanOld);
      if (swing) drawSkyLandmarks(skyPanNew);

      // heat: the sky burns ember-red as the zones get deadlier
      const dz = Math.min(1, s.distanceMeters / 3200);
      if (dz > 0.02) {
        const heat = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
        heat.addColorStop(0, 'rgba(120, 10, 10, 0)');
        heat.addColorStop(1, `rgba(255, 80, 30, ${0.34 * dz})`);
        ctx.fillStyle = heat;
        ctx.fillRect(0, 0, CANVAS_W, HORIZON_Y);
      }

      // B. RAVINE on both sides of the road
      const abyssGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_H);
      abyssGrad.addColorStop(0, '#0a2a26');
      abyssGrad.addColorStop(0.5, '#06171a');
      abyssGrad.addColorStop(1, '#030b0d');
      ctx.fillStyle = abyssGrad;
      ctx.fillRect(0, HORIZON_Y, CANVAS_W, CANVAS_H - HORIZON_Y);

      // One world (corridor / junction) drawn through the current camera. During a corner
      // two worlds are drawn: the new corridor and the old junction, each rotated by its own yaw.
      const drawWorld = (jT, itemsW, opts) => {
        // Jungle trees scrolling past (far -> near)
        const treeStep = 110;
        const treeOffset = scroll % treeStep;
        const treeBase = Math.floor(scroll / treeStep);
        for (let n = 10; n >= 0; n--) {
          const tz = n * treeStep - treeOffset + 20;
          if (tz < 8) continue;
          const gi = treeBase + n;
          [-1, 1].forEach((side, si) => {
            if (opts.ghost && jT && side === jT.armSide) return;
            const h1 = hash01(gi * 2 + si + 1);
            const h2 = hash01(gi * 3 + si + 40);
            const tp = project3D(side * (1.45 + h1 * 0.5), tz);
            if (tp.y <= HORIZON_Y + 1) return;
            const sc = tp.scale * 1.6;
            const th = (62 + h2 * 38) * sc;
            const sway = Math.sin(tNow * 0.0012 + gi + si) * 2.2 * sc;
            ctx.fillStyle = '#1b130e';
            ctx.fillRect(tp.x - 4 * sc, tp.y - th, 8 * sc, th);
            const cr = (24 + h1 * 10) * sc;
            ['#0a2f27', '#0d3f33', '#12503f'].forEach((col, ci) => {
              ctx.fillStyle = col;
              ctx.beginPath();
              ctx.arc(tp.x + sway + (ci - 1) * cr * 0.55, tp.y - th - cr * (0.1 + 0.18 * ci), cr * (1 - ci * 0.12), 0, Math.PI * 2);
              ctx.fill();
            });
          });
        }

        // C. CARVED SANDSTONE ROAD + PARAPET WALLS (scrolling tiles)
        if (!opts.ghost) {
          ctx.beginPath();
          if (!TURN_VIEW) {
            ctx.moveTo(VANISHING_X - HORIZON_ROAD_W / 2, HORIZON_Y);
            ctx.lineTo(VANISHING_X + HORIZON_ROAD_W / 2, HORIZON_Y);
            ctx.lineTo(VANISHING_X + BASE_ROAD_W / 2, CANVAS_H);
            ctx.lineTo(VANISHING_X - BASE_ROAD_W / 2, CANVAS_H);
          } else {
            // yawing camera: the road base follows the rotated road
            const rb0 = project3D(-1, 0);
            const rb1 = project3D(1, 0);
            const rb2 = project3D(1, 3000);
            const rb3 = project3D(-1, 3000);
            ctx.moveTo(rb0.x, rb0.y);
            ctx.lineTo(rb1.x, rb1.y);
            ctx.lineTo(rb2.x, rb2.y);
            ctx.lineTo(rb3.x, rb3.y);
          }
          ctx.closePath();
          ctx.fillStyle = '#3a2f24';
          ctx.fill();
        }

        const tileOffset = scroll % SEGMENT_DEPTH;
        const scrollIdx = Math.floor(scroll / SEGMENT_DEPTH);
        const quad = (a, b, c, d) => {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineTo(c.x, c.y);
          ctx.lineTo(d.x, d.y);
          ctx.closePath();
        };
        for (let k = 30; k >= 0; k--) {
          const z0 = k * SEGMENT_DEPTH - tileOffset;
          const z1 = z0 + SEGMENT_DEPTH;
          if (z1 <= 0) continue;
          if (jT && z0 >= jT.z) continue; // the corridor ends at the junction
          const idx = scrollIdx + k;
          const a = project3D(-1, z0);
          const b = project3D(1, z0);
          const c = project3D(1, z1);
          const d = project3D(-1, z1);
          const sc = (a.scale + d.scale) / 2;

          // tile
          ctx.fillStyle = `hsl(34, 26%, ${(idx % 2 === 0 ? 17 : 14) + 30 * sc}%)`;
          quad(a, b, c, d);
          ctx.fill();
          ctx.strokeStyle = `rgba(10, 8, 6, ${Math.min(0.6, 0.15 + sc)})`;
          ctx.lineWidth = Math.max(0.6, sc * 2);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // carved rune in every lane, every few tiles
          if (idx % 5 === 0) {
            [-0.66, 0, 0.66].forEach((lx) => {
              const gp = project3D(lx, (z0 + z1) / 2);
              const gs = 9 * gp.scale;
              ctx.strokeStyle = `rgba(52, 211, 160, ${0.12 + 0.3 * gp.scale})`;
              ctx.lineWidth = Math.max(0.6, 1.4 * gp.scale);
              ctx.beginPath();
              ctx.moveTo(gp.x, gp.y - gs * 0.45);
              ctx.lineTo(gp.x + gs, gp.y);
              ctx.lineTo(gp.x, gp.y + gs * 0.45);
              ctx.lineTo(gp.x - gs, gp.y);
              ctx.closePath();
              ctx.stroke();
            });
          }

          // parapet walls
          [-1, 1].forEach((side) => {
            const wh = 15;
            const i0 = project3D(side, z0);
            const i1 = project3D(side, z1);
            const t0 = project3D(side, z0, wh);
            const t1 = project3D(side, z1, wh);
            const o0 = project3D(side * 1.13, z0, wh);
            const o1 = project3D(side * 1.13, z1, wh);
            ctx.fillStyle = `hsl(32, 22%, ${(idx % 2 === 0 ? 11 : 9) + 22 * sc}%)`;
            quad(i0, i1, t1, t0);
            ctx.fill();
            ctx.fillStyle = `hsl(36, 28%, ${20 + 34 * sc}%)`;
            quad(t0, t1, o1, o0);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
            ctx.lineWidth = Math.max(0.5, sc * 1.5);
            ctx.beginPath();
            ctx.moveTo(t0.x, t0.y);
            ctx.lineTo(i0.x, i0.y);
            ctx.stroke();
          });
        }

        // >>> CORNER JUNCTION: T-platform, side path, open edges
        if (jT && jT.z < 1500) {
          const zN = jT.z;
          const zF = jT.z + jT.depth;
          const armSide = jT.armSide;

          // the old road beyond the junction becomes the abyss
          const capL = project3D(-1, zF);
          const capR = project3D(1, zF);
          ctx.fillStyle = abyssGrad;
          ctx.beginPath();
          const farTopL = TURN_VIEW ? project3D(-1, 3000) : { x: VANISHING_X - HORIZON_ROAD_W / 2 - 2, y: HORIZON_Y };
          const farTopR = TURN_VIEW ? project3D(1, 3000) : { x: VANISHING_X + HORIZON_ROAD_W / 2 + 2, y: HORIZON_Y };
          ctx.moveTo(farTopL.x, farTopL.y);
          ctx.lineTo(farTopR.x, farTopR.y);
          ctx.lineTo(capR.x + 2, capR.y);
          ctx.lineTo(capL.x - 2, capL.y);
          ctx.closePath();
          ctx.fill();

          // junction platform (same carved sandstone as the road)
          const strips = 5;
          for (let i = strips - 1; i >= 0; i--) {
            const za = opts.ghost ? zN + (jT.depth * i) / strips : Math.max(1, zN + (jT.depth * i) / strips);
            const zb = opts.ghost ? zN + (jT.depth * (i + 1)) / strips : Math.max(1, zN + (jT.depth * (i + 1)) / strips);
            if (!opts.ghost && zb <= 1) continue;
            const a = project3D(-1, za);
            const b = project3D(1, za);
            const c = project3D(1, zb);
            const d = project3D(-1, zb);
            const psc = (a.scale + d.scale) / 2;
            ctx.fillStyle = `hsl(34, 30%, ${(i % 2 === 0 ? 21 : 18) + 30 * psc}%)`;
            quad(a, b, c, d);
            ctx.fill();
            ctx.strokeStyle = `rgba(10, 8, 6, ${Math.min(0.6, 0.15 + psc)})`;
            ctx.lineWidth = Math.max(0.6, psc * 2);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }

          // side path (the way on)
          const az0 = zN + jT.depth * 0.16;
          const az1 = zF - jT.depth * 0.16;
          for (let xi = 1; xi < (opts.showArm ? 8 : 1); xi++) {
            const p00 = project3D(armSide * xi, az0);
            const p10 = project3D(armSide * (xi + 1), az0);
            const p11 = project3D(armSide * (xi + 1), az1);
            const p01 = project3D(armSide * xi, az1);
            const asc = (p00.scale + p01.scale) / 2;
            ctx.fillStyle = `hsl(34, 28%, ${(xi % 2 === 0 ? 20 : 17) + 30 * asc}%)`;
            quad(p00, p10, p11, p01);
            ctx.fill();
          }
          // back wall of the side path
          if (opts.showArm) {
          const wb0 = project3D(armSide * 1, az1);
          const wb1 = project3D(armSide * 8, az1);
          const wb2 = project3D(armSide * 8, az1, 22);
          const wb3 = project3D(armSide * 1, az1, 22);
          ctx.fillStyle = `hsl(32, 22%, ${10 + 22 * wb0.scale}%)`;
          quad(wb0, wb1, wb2, wb3);
          ctx.fill();
          ctx.strokeStyle = 'rgba(245, 192, 74, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(wb3.x, wb3.y);
          ctx.lineTo(wb2.x, wb2.y);
          ctx.stroke();
          }

          // glowing arrows pointing the way (platform + side path)
          const midZ = (zN + zF) / 2;
          [0.15, 0.6].forEach((fx, i) => {
            const cp = project3D(armSide * fx, midZ);
            const al = 0.4 + 0.55 * Math.max(0, Math.sin(tNow * 0.012 - i * 1.1));
            drawGroundChevron(ctx, cp.x, cp.y, 15 * cp.scale * 1.4, armSide, al, THEME.jade);
          });
          const armMidZ = (az0 + az1) / 2;
          (opts.showArm ? [2.2, 3.8, 5.4] : []).forEach((xi, i) => {
            const cp = project3D(armSide * xi, armMidZ);
            const al = 0.35 + 0.55 * Math.max(0, Math.sin(tNow * 0.012 - (i + 2) * 1.1));
            drawGroundChevron(ctx, cp.x, cp.y, 15 * cp.scale * 1.5, armSide, al, THEME.jade);
          });

          // glowing crumbling cliff edge along the far side of the platform
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 110, 50, 0.85)';
          ctx.lineWidth = Math.max(1.5, 3.2 * capL.scale);
          ctx.shadowColor = '#ff5a2a';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(capL.x, capL.y);
          ctx.lineTo(capR.x, capR.y);
          ctx.stroke();
          ctx.restore();

          // braziers at the mouth of the side path
          (opts.showArm ? [az0, az1] : []).forEach((bz, bi) => {
            const tp = project3D(armSide * 1.08, bz, 15);
            if (bz <= 8 || tp.y <= HORIZON_Y + 5) return;
            const bsc = tp.scale * 1.5;
            const bph = 28 * bsc;
            drawPillar(ctx, tp.x, tp.y - bph, tp.y, 9 * bsc, bsc);
            drawFlame(ctx, tp.x, tp.y - bph - 3 * bsc, 5.5 * bsc, tNow, bz + bi);
          });
        }
        // <<< CORNER JUNCTION

        if (!opts.ghost) {
        // gold trim along the top of each wall
        [-1, 1].forEach((side) => {
          const farP = project3D(side, jT ? Math.min(MAX_Z * 0.75, jT.z) : MAX_Z * 0.75, 15);
          const nearP = project3D(side, 0, 15);
          ctx.strokeStyle = 'rgba(245, 192, 74, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(farP.x, farP.y);
          ctx.lineTo(nearP.x, nearP.y);
          ctx.stroke();
        });

        // Lane dividers: inlaid gold dashes
        for (const laneDiv of [-0.33, 0.33]) {
          ctx.save();
          ctx.strokeStyle = 'rgba(245, 192, 74, 0.4)';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([12, 12]);
          ctx.lineDashOffset = -(s.distanceMeters * 4) % 24;
          ctx.beginPath();
          const topP = project3D(laneDiv, jT ? Math.min(MAX_Z, jT.z) : MAX_Z);
          const botP = project3D(laneDiv, 0);
          ctx.moveTo(topP.x, topP.y);
          ctx.lineTo(botP.x, botP.y);
          ctx.stroke();
          ctx.restore();
        }

        // Brazier pillars on the walls, flames flicker (far -> near)
        const torchStep = 180;
        const torchOffset = scroll % torchStep;
        for (let n = 6; n >= 1; n--) {
          const tz = n * torchStep - torchOffset;
          if (tz <= 1 || tz > MAX_Z * 0.85 || (jT && tz > jT.z)) continue;
          for (const side of [-1.06, 1.06]) {
            const tp = project3D(side, tz, 15);
            if (tp.y <= HORIZON_Y + 5) continue;
            const sc = tp.scale * 1.5;
            const ph = 28 * sc;
            drawPillar(ctx, tp.x, tp.y - ph, tp.y, 9 * sc, sc);
            ctx.fillStyle = '#2a2018';
            ctx.beginPath();
            ctx.moveTo(tp.x - 8 * sc, tp.y - ph - 3 * sc);
            ctx.lineTo(tp.x + 8 * sc, tp.y - ph - 3 * sc);
            ctx.lineTo(tp.x + 5 * sc, tp.y - ph + 3 * sc);
            ctx.lineTo(tp.x - 5 * sc, tp.y - ph + 3 * sc);
            ctx.closePath();
            ctx.fill();
            drawFlame(ctx, tp.x, tp.y - ph - 3 * sc, 5.5 * sc, tNow, tz);
          }
        }

        }

        // D. ITEMS & OBSTACLES (back -> front)
        const sortedItems = [...itemsW].sort((a, b) => b.z - a.z);

        sortedItems.forEach(item => {
          if (item.z < 0 || item.z > MAX_Z) return;
          const normLaneX = (item.lane - 1) * 0.66;
          const p = project3D(normLaneX, item.z);

          // COIN
          if (item.type === 'coin' && !item.collected) {
            const coinR = 14 * p.scale;
            const spin = Math.sin(tNow * 0.008 + item.z * 0.05);

            ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, coinR * 0.9, coinR * 0.28, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.translate(p.x, p.y - 20 * p.scale);
            ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
            ctx.beginPath();
            ctx.arc(0, 0, coinR * 1.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.scale(Math.abs(spin) * 0.85 + 0.15, 1);

            ctx.fillStyle = THEME.gold;
            ctx.beginPath();
            ctx.arc(0, 0, coinR, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#b7791f';
            ctx.lineWidth = Math.max(1, 2 * p.scale);
            ctx.stroke();
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = Math.max(0.6, 1.2 * p.scale);
            ctx.beginPath();
            ctx.arc(0, 0, coinR * 0.68, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#7c4a12';
            ctx.beginPath();
            ctx.moveTo(0, -coinR * 0.4);
            ctx.lineTo(coinR * 0.3, 0);
            ctx.lineTo(0, coinR * 0.4);
            ctx.lineTo(-coinR * 0.3, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.beginPath();
            ctx.arc(-coinR * 0.4, -coinR * 0.4, coinR * 0.18, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          // RUBY
          else if (item.type === 'gem' && !item.collected) {
            const gemSize = 18 * p.scale;
            const bob = Math.sin(tNow * 0.006) * 4 * p.scale;
            ctx.save();
            ctx.translate(p.x, p.y - 25 * p.scale + bob);
            ctx.fillStyle = 'rgba(244, 63, 94, 0.2)';
            ctx.beginPath();
            ctx.arc(0, 0, gemSize * 1.7, 0, Math.PI * 2);
            ctx.fill();

            const gg = ctx.createLinearGradient(-gemSize, -gemSize, gemSize, gemSize);
            gg.addColorStop(0, '#fb7185');
            gg.addColorStop(1, '#9f1239');
            ctx.fillStyle = gg;
            ctx.beginPath();
            ctx.moveTo(0, -gemSize);
            ctx.lineTo(gemSize * 0.85, -gemSize * 0.15);
            ctx.lineTo(0, gemSize);
            ctx.lineTo(-gemSize * 0.85, -gemSize * 0.15);
            ctx.closePath();
            ctx.fill();
            // facets
            ctx.strokeStyle = 'rgba(255, 228, 232, 0.75)';
            ctx.lineWidth = Math.max(0.8, 1.4 * p.scale);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-gemSize * 0.85, -gemSize * 0.15);
            ctx.lineTo(gemSize * 0.85, -gemSize * 0.15);
            ctx.moveTo(-gemSize * 0.35, -gemSize * 0.15);
            ctx.lineTo(0, -gemSize);
            ctx.lineTo(gemSize * 0.35, -gemSize * 0.15);
            ctx.lineTo(0, gemSize);
            ctx.lineTo(-gemSize * 0.35, -gemSize * 0.15);
            ctx.stroke();
            ctx.restore();
          }
          // MAGNET / SHIELD POWER-UPS
          else if ((item.type === 'magnet' || item.type === 'shield') && !item.collected) {
            const isMag = item.type === 'magnet';
            const pulse = 1 + Math.sin(tNow * 0.007) * 0.08;
            ctx.save();
            ctx.translate(p.x, p.y - 22 * p.scale);
            ctx.fillStyle = isMag ? 'rgba(56, 189, 248, 0.22)' : 'rgba(52, 211, 160, 0.22)';
            ctx.strokeStyle = isMag ? 'rgba(125, 211, 252, 0.9)' : 'rgba(110, 231, 183, 0.9)';
            ctx.lineWidth = Math.max(1, 2 * p.scale);
            ctx.beginPath();
            ctx.arc(0, 0, 19 * p.scale * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.font = `${Math.max(12, Math.round(24 * p.scale))}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#fff';
            ctx.fillText(isMag ? '🧲' : '🛡️', 0, 0);
            ctx.restore();
          }
          // OBSTACLES
          else if (item.type === 'obstacle' && !item.cleared) {
            const obsW = 52 * p.scale;
            const sc = p.scale;

            // contact shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, obsW * 0.62, 6 * sc, 0, 0, Math.PI * 2);
            ctx.fill();

            // 1. Spike pit (jump over)
            if (item.subType === 'jump_spikes') {
              const h = 18 * sc;
              ctx.fillStyle = '#07070a';
              ctx.beginPath();
              ctx.ellipse(p.x, p.y, obsW * 0.58, 7 * sc, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#8d7352';
              ctx.lineWidth = Math.max(1, 2 * sc);
              ctx.stroke();
              const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, obsW * 0.6);
              glow.addColorStop(0, 'rgba(255, 90, 40, 0.5)');
              glow.addColorStop(1, 'rgba(255, 90, 40, 0)');
              ctx.fillStyle = glow;
              ctx.fillRect(p.x - obsW * 0.6, p.y - obsW * 0.3, obsW * 1.2, obsW * 0.6);
              for (let k = 0; k < 5; k++) {
                const sx = p.x - obsW / 2 + (k + 0.5) * (obsW / 5);
                const sw = obsW / 11;
                const sh = h * (0.85 + 0.15 * ((k + 1) % 2));
                ctx.fillStyle = '#e7dcc0';
                ctx.beginPath();
                ctx.moveTo(sx - sw, p.y);
                ctx.lineTo(sx, p.y - sh);
                ctx.lineTo(sx, p.y);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#9d8d6c';
                ctx.beginPath();
                ctx.moveTo(sx, p.y - sh);
                ctx.lineTo(sx + sw, p.y);
                ctx.lineTo(sx, p.y);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = THEME.ember;
                ctx.beginPath();
                ctx.arc(sx, p.y - sh, Math.max(0.8, 1.6 * sc), 0, Math.PI * 2);
                ctx.fill();
              }
            }
            // 2. Stone arch with saw blade / flame beam (slide under)
            else if (item.subType === 'slide_blade' || item.subType === 'fire_arch') {
              const archH = 46 * sc;
              const beamY = p.y - 22 * sc;
              const pw = 7 * sc;
              drawPillar(ctx, p.x - obsW / 2, p.y - archH, p.y, pw, sc);
              drawPillar(ctx, p.x + obsW / 2, p.y - archH, p.y, pw, sc);
              // lintel
              const lg = ctx.createLinearGradient(0, p.y - archH - 4 * sc, 0, p.y - archH + 4 * sc);
              lg.addColorStop(0, '#b39668');
              lg.addColorStop(1, '#5b4a35');
              ctx.fillStyle = lg;
              rr(ctx, p.x - obsW / 2 - 6 * sc, p.y - archH - 4 * sc, obsW + 12 * sc, 8 * sc, 2 * sc);
              ctx.fill();

              if (item.subType === 'slide_blade') {
                const bx = p.x + Math.sin(tNow * 0.004 + item.z * 0.01) * obsW * 0.2;
                ctx.strokeStyle = '#2a2118';
                ctx.lineWidth = Math.max(1, 2 * sc);
                ctx.beginPath();
                ctx.moveTo(bx, p.y - archH + 4 * sc);
                ctx.lineTo(bx, beamY);
                ctx.stroke();
                drawSawBlade(ctx, bx, beamY, 15 * sc, tNow * 0.02);
              } else {
                ctx.fillStyle = '#2a1a10';
                rr(ctx, p.x - obsW / 2, beamY + 5 * sc, obsW, 4 * sc, 2 * sc);
                ctx.fill();
                for (let f = 0; f < 5; f++) {
                  drawFlame(ctx, p.x - obsW / 2 + (f + 0.5) * (obsW / 5), beamY + 6 * sc, 5 * sc, tNow, f + item.z);
                }
              }
            }
            // 3. Rolling boulder (sweeps across lanes)
            else if (item.subType === 'rolling_boulder') {
              const br = 22 * sc;
              ctx.save();
              ctx.translate(p.x, p.y - br);
              const bgr = ctx.createRadialGradient(-br * 0.35, -br * 0.4, br * 0.1, 0, 0, br);
              bgr.addColorStop(0, '#b39668');
              bgr.addColorStop(1, '#3f3225');
              ctx.fillStyle = bgr;
              ctx.beginPath();
              ctx.arc(0, 0, br, 0, Math.PI * 2);
              ctx.fill();
              ctx.rotate(item.z * 0.08 + item.phase * 3);
              ctx.shadowColor = '#ff5a2a';
              ctx.shadowBlur = 6 * sc;
              ctx.strokeStyle = THEME.ember;
              ctx.lineWidth = Math.max(0.8, 1.6 * sc);
              ctx.beginPath();
              ctx.moveTo(-br * 0.7, -br * 0.1);
              ctx.lineTo(-br * 0.2, br * 0.15);
              ctx.lineTo(br * 0.15, -br * 0.3);
              ctx.lineTo(br * 0.65, br * 0.2);
              ctx.moveTo(-br * 0.2, br * 0.15);
              ctx.lineTo(-br * 0.1, br * 0.7);
              ctx.stroke();
              ctx.restore();
            }
            // 4. Carved sandstone block (change lane)
            else {
              const blockH = 42 * sc;
              const bg = ctx.createLinearGradient(p.x - obsW / 2, 0, p.x + obsW / 2, 0);
              bg.addColorStop(0, '#8a6a3f');
              bg.addColorStop(0.5, '#a98756');
              bg.addColorStop(1, '#6f5330');
              ctx.fillStyle = bg;
              ctx.fillRect(p.x - obsW / 2, p.y - blockH, obsW, blockH);
              // top face
              ctx.fillStyle = '#c9a56a';
              ctx.beginPath();
              ctx.moveTo(p.x - obsW / 2, p.y - blockH);
              ctx.lineTo(p.x + obsW / 2, p.y - blockH);
              ctx.lineTo(p.x + obsW * 0.45, p.y - blockH - 8 * sc);
              ctx.lineTo(p.x - obsW * 0.45, p.y - blockH - 8 * sc);
              ctx.closePath();
              ctx.fill();
              // brick joints
              ctx.strokeStyle = 'rgba(40, 25, 10, 0.55)';
              ctx.lineWidth = Math.max(0.8, 1.5 * sc);
              ctx.beginPath();
              ctx.moveTo(p.x - obsW / 2, p.y - blockH * 0.66);
              ctx.lineTo(p.x + obsW / 2, p.y - blockH * 0.66);
              ctx.moveTo(p.x - obsW / 2, p.y - blockH * 0.33);
              ctx.lineTo(p.x + obsW / 2, p.y - blockH * 0.33);
              ctx.moveTo(p.x - obsW * 0.12, p.y - blockH);
              ctx.lineTo(p.x - obsW * 0.12, p.y - blockH * 0.66);
              ctx.moveTo(p.x + obsW * 0.18, p.y - blockH * 0.66);
              ctx.lineTo(p.x + obsW * 0.18, p.y - blockH * 0.33);
              ctx.stroke();
              ctx.strokeStyle = '#5b4224';
              ctx.lineWidth = Math.max(1, 2 * sc);
              ctx.strokeRect(p.x - obsW / 2, p.y - blockH, obsW, blockH);
              // moss
              ctx.fillStyle = 'rgba(52, 140, 90, 0.7)';
              ctx.beginPath();
              ctx.ellipse(p.x - obsW * 0.3, p.y - blockH, obsW * 0.18, 4 * sc, 0, 0, Math.PI * 2);
              ctx.fill();
              // glowing carved eye
              const ex = p.x;
              const ey = p.y - blockH * 0.5;
              ctx.save();
              ctx.shadowColor = '#ff5a2a';
              ctx.shadowBlur = 8 * sc;
              ctx.strokeStyle = THEME.ember;
              ctx.lineWidth = Math.max(0.8, 1.6 * sc);
              ctx.beginPath();
              ctx.moveTo(ex - 10 * sc, ey);
              ctx.quadraticCurveTo(ex, ey - 9 * sc, ex + 10 * sc, ey);
              ctx.quadraticCurveTo(ex, ey + 9 * sc, ex - 10 * sc, ey);
              ctx.stroke();
              ctx.fillStyle = THEME.ember;
              ctx.beginPath();
              ctx.arc(ex, ey, 2.6 * sc, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        });

      };

      try {
        if (swing) {
          const ghost = s.turnGhost;
          const pivotZ = ghost ? ghost.z + ghost.depth / 2 : 40;
          // the new corridor is already visible (coming in from the side) while the camera swings round
          setTurnView(turnSide * (1 - turnE) * (Math.PI / 2), pivotZ, 0);
          drawWorld(null, swing.swapped ? s.items : [], { ghost: false, showArm: false });
          // the old junction platform swings away and slips behind the runner
          if (ghost) {
            setTurnView(-turnSide * turnE * (Math.PI / 2), pivotZ, turnSide * turnE * TURN_RUN_SHIFT);
            drawWorld(ghost, [], { ghost: true, showArm: false });
          }
        } else {
          drawWorld(jT, s.items, { ghost: false, showArm: true });
        }
      } finally {
        clearTurnView();
      }

      // Distance haze over the horizon
      const mist = ctx.createLinearGradient(0, HORIZON_Y - 10, 0, HORIZON_Y + 120);
      const mr = Math.round(110 + 120 * dz);
      const mg = Math.round(190 - 100 * dz);
      const mb = Math.round(170 - 110 * dz);
      mist.addColorStop(0, `rgba(${mr}, ${mg}, ${mb}, 0)`);
      mist.addColorStop(0.12, `rgba(${mr}, ${mg}, ${mb}, 0.5)`);
      mist.addColorStop(1, `rgba(${mr}, ${mg}, ${mb}, 0)`);
      ctx.fillStyle = mist;
      ctx.fillRect(0, HORIZON_Y - 10, CANVAS_W, 130);

      // E. CHASING DEMON BEAST
      if (SHOW_BEAST) {
      const beastProg = Math.max(0.2, 1 - (s.beastDistance / 140));
      const beastP = project3D(0, 110 - beastProg * 40);
      const bs = beastP.scale;
      ctx.save();
      ctx.translate(beastP.x, beastP.y - 35 * bs);
      const aura = ctx.createRadialGradient(0, 0, 4 * bs, 0, 0, 52 * bs);
      aura.addColorStop(0, 'rgba(8, 2, 6, 0.9)');
      aura.addColorStop(0.6, 'rgba(30, 6, 14, 0.55)');
      aura.addColorStop(1, 'rgba(60, 10, 20, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 52 * bs, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(10, 3, 6, 0.92)';
      ctx.beginPath();
      ctx.arc(0, 0, 30 * bs, 0, Math.PI * 2);
      ctx.fill();
      // smoke wisps
      ctx.fillStyle = 'rgba(40, 10, 20, 0.5)';
      for (let w = 0; w < 5; w++) {
        const wa = (w / 5) * Math.PI * 2 + tNow * 0.002;
        ctx.beginPath();
        ctx.arc(Math.cos(wa) * 32 * bs, Math.sin(wa) * 24 * bs + 8 * bs, (8 + (w % 3) * 3) * bs, 0, Math.PI * 2);
        ctx.fill();
      }
      // horns
      ctx.fillStyle = '#1a0a10';
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 14 * bs, -22 * bs);
        ctx.quadraticCurveTo(side * 30 * bs, -34 * bs, side * 28 * bs, -56 * bs);
        ctx.quadraticCurveTo(side * 20 * bs, -36 * bs, side * 6 * bs, -26 * bs);
        ctx.closePath();
        ctx.fill();
      });
      // jagged maw
      ctx.fillStyle = '#e8dcc0';
      for (let t = 0; t < 5; t++) {
        const tx = (t - 2) * 5.5 * bs;
        ctx.beginPath();
        ctx.moveTo(tx - 2.4 * bs, 10 * bs);
        ctx.lineTo(tx, 17 * bs);
        ctx.lineTo(tx + 2.4 * bs, 10 * bs);
        ctx.closePath();
        ctx.fill();
      }
      // burning eyes
      ctx.shadowColor = '#ff3b30';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#ff5a3d';
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(side * 9 * bs, -5 * bs);
        ctx.rotate(side * -0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5 * bs, 2.6 * bs, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      }

      // F. PLAYER: temple explorer, seen from behind
      const playerLaneNorm = (s.lane - 1) * 0.66;
      const playerProj = project3D(playerLaneNorm, 40, s.playerY);
      const px = playerProj.x;
      const py = playerProj.y;
      const pScale = playerProj.scale * 1.35;
      const airborne = s.playerY > 0;

      ctx.save();
      ctx.translate(px, py);
      if (s.falling) {
        const ft = s.falling.t;
        ctx.translate(s.falling.dirX * (ft * 4 + ft * ft * 0.9), 0);
        ctx.rotate(s.falling.dirX * ft * 0.05 + (s.falling.dirX === 0 ? ft * 0.02 : 0));
        ctx.globalAlpha = Math.max(0, 1 - Math.max(0, ft - 14) / (TURN_FALL_FRAMES - 14));
      }

      // ground shadow
      const groundProj = project3D(playerLaneNorm, 40, 0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      const shadowW = Math.max(10, (s.isSliding ? 40 : 26) * pScale * (1 - s.playerY / 220));
      ctx.ellipse(0, groundProj.y - py, shadowW, 8 * pScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // shield aura
      if (s.shieldTimer > 0) {
        const sh = ctx.createRadialGradient(0, -32 * pScale, 8 * pScale, 0, -32 * pScale, 38 * pScale);
        sh.addColorStop(0, 'rgba(52, 211, 160, 0.06)');
        sh.addColorStop(1, 'rgba(52, 211, 160, 0.34)');
        ctx.fillStyle = sh;
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#34d3a0';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, -32 * pScale, 36 * pScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // magnet aura
      if (s.magnetTimer > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        const magAngle = tNow * 0.008;
        ctx.beginPath();
        ctx.arc(0, -32 * pScale, 38 * pScale, magAngle, magAngle + Math.PI * 1.2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
        ctx.beginPath();
        ctx.arc(0, -32 * pScale, 44 * pScale, -magAngle, -magAngle + Math.PI * 0.7);
        ctx.stroke();
      }

      if (s.isSliding) {
        // Sliding pose (flat, feet-first)
        const wave = Math.sin(tNow * 0.02) * 2 * pScale;
        ctx.fillStyle = '#1f140c';
        rr(ctx, -20 * pScale, -13 * pScale, 10 * pScale, 8 * pScale, 3 * pScale);
        ctx.fill();
        ctx.fillStyle = '#4a3a2a';
        rr(ctx, -12 * pScale, -15 * pScale, 22 * pScale, 10 * pScale, 4 * pScale);
        ctx.fill();
        ctx.fillStyle = '#1f7a6a';
        rr(ctx, 6 * pScale, -20 * pScale, 18 * pScale, 13 * pScale, 4 * pScale);
        ctx.fill();
        ctx.fillStyle = '#8a5a2b';
        rr(ctx, 8 * pScale, -25 * pScale, 11 * pScale, 6 * pScale, 2 * pScale);
        ctx.fill();
        ctx.strokeStyle = THEME.blood;
        ctx.lineWidth = 3.5 * pScale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(22 * pScale, -16 * pScale);
        ctx.quadraticCurveTo(12 * pScale, -24 * pScale + wave, 2 * pScale, -22 * pScale - wave);
        ctx.stroke();
        ctx.fillStyle = '#2a1a12';
        ctx.beginPath();
        ctx.arc(26 * pScale, -14 * pScale, 6 * pScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7a4d22';
        ctx.fillRect(19 * pScale, -19 * pScale, 17 * pScale, 2.5 * pScale);
        ctx.fillStyle = '#a06a32';
        rr(ctx, 22 * pScale, -26 * pScale, 12 * pScale, 8 * pScale, 3 * pScale);
        ctx.fill();
      } else {
        // Running / jumping pose
        const legSwing = (airborne ? 0.55 : 1) * Math.sin(s.runAnimCycle) * 12 * pScale;
        const armSwing = airborne ? -9 * pScale : Math.cos(s.runAnimCycle) * 10 * pScale;
        const scarfWave = Math.sin(s.runAnimCycle * 1.3) * 6 * pScale;
        const bob = airborne ? 0 : Math.abs(Math.sin(s.runAnimCycle)) * 1.6 * pScale;
        ctx.translate(0, -bob);
        ctx.lineCap = 'round';

        // legs + boots
        ctx.strokeStyle = '#4a3a2a';
        ctx.lineWidth = 6.5 * pScale;
        const lx = -8 * pScale - legSwing * 0.5;
        const ly = -4 * pScale + Math.max(0, legSwing);
        const rx = 8 * pScale + legSwing * 0.5;
        const ry = -4 * pScale + Math.max(0, -legSwing);
        ctx.beginPath();
        ctx.moveTo(-6 * pScale, -22 * pScale);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(6 * pScale, -22 * pScale);
        ctx.lineTo(rx, ry);
        ctx.stroke();
        ctx.fillStyle = '#1f140c';
        ctx.beginPath();
        ctx.ellipse(lx, ly + 1 * pScale, 5.2 * pScale, 3.4 * pScale, 0, 0, Math.PI * 2);
        ctx.ellipse(rx, ry + 1 * pScale, 5.2 * pScale, 3.4 * pScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // jacket
        const jg = ctx.createLinearGradient(-11 * pScale, 0, 11 * pScale, 0);
        jg.addColorStop(0, '#1a6a5b');
        jg.addColorStop(0.5, '#25907c');
        jg.addColorStop(1, '#165c50');
        ctx.fillStyle = jg;
        rr(ctx, -11 * pScale, -44 * pScale, 22 * pScale, 24 * pScale, 5 * pScale);
        ctx.fill();
        ctx.fillStyle = '#4a2c14';
        ctx.fillRect(-11 * pScale, -24 * pScale, 22 * pScale, 3 * pScale);

        // backpack + bedroll
        ctx.fillStyle = '#8a5a2b';
        rr(ctx, -8 * pScale, -41 * pScale, 16 * pScale, 18 * pScale, 3 * pScale);
        ctx.fill();
        ctx.strokeStyle = '#3d2410';
        ctx.lineWidth = 1 * pScale;
        ctx.stroke();
        ctx.fillStyle = '#d9b77a';
        rr(ctx, -10 * pScale, -47 * pScale, 20 * pScale, 7 * pScale, 3.5 * pScale);
        ctx.fill();
        ctx.fillStyle = THEME.blood;
        ctx.fillRect(-2 * pScale, -47 * pScale, 4 * pScale, 7 * pScale);

        // arms + hands
        ctx.strokeStyle = '#1f7a6a';
        ctx.lineWidth = 5 * pScale;
        ctx.beginPath();
        ctx.moveTo(-11 * pScale, -40 * pScale);
        ctx.lineTo(-14 * pScale, -26 * pScale + armSwing);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(11 * pScale, -40 * pScale);
        ctx.lineTo(14 * pScale, -26 * pScale - armSwing);
        ctx.stroke();
        ctx.fillStyle = '#e7b98e';
        ctx.beginPath();
        ctx.arc(-14 * pScale, -26 * pScale + armSwing, 2.8 * pScale, 0, Math.PI * 2);
        ctx.arc(14 * pScale, -26 * pScale - armSwing, 2.8 * pScale, 0, Math.PI * 2);
        ctx.fill();

        // scarf streaming behind the neck
        ctx.strokeStyle = THEME.blood;
        ctx.lineWidth = 4.5 * pScale;
        ctx.beginPath();
        ctx.moveTo(-5 * pScale, -43 * pScale);
        ctx.quadraticCurveTo(-16 * pScale + scarfWave, -38 * pScale, -25 * pScale + scarfWave * 1.4, -47 * pScale);
        ctx.stroke();

        // head (hair from behind) and fedora
        ctx.fillStyle = '#2a1a12';
        ctx.beginPath();
        ctx.arc(0, -50 * pScale, 8 * pScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7a4d22';
        ctx.beginPath();
        ctx.ellipse(0, -55.5 * pScale, 16 * pScale, 4.2 * pScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a06a32';
        rr(ctx, -9.5 * pScale, -67 * pScale, 19 * pScale, 12 * pScale, 5 * pScale);
        ctx.fill();
        ctx.fillStyle = THEME.blood;
        ctx.fillRect(-9.5 * pScale, -59 * pScale, 19 * pScale, 2.6 * pScale);
        ctx.strokeStyle = '#c98d4a';
        ctx.lineWidth = 1 * pScale;
        ctx.beginPath();
        ctx.ellipse(0, -55.5 * pScale, 16 * pScale, 4.2 * pScale, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // speed streaks once the run gets fast
      if (gameState === 'running' && !s.gameOver && s.speed > 11) {
        const amt = Math.min(1, (s.speed - 11) / 7.5);
        ctx.save();
        ctx.strokeStyle = `rgba(243, 234, 210, ${0.16 * amt})`;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 14; i++) {
          const ang = hash01(i + 3) * Math.PI;
          const dx = Math.cos(ang);
          const dy = Math.abs(Math.sin(ang)) + 0.15;
          const r0 = 50 + ((tNow * 0.35 + i * 61) % 260);
          const r1 = r0 + 24 + r0 * 0.12;
          ctx.beginPath();
          ctx.moveTo(VANISHING_X + dx * r0, HORIZON_Y + 10 + dy * r0);
          ctx.lineTo(VANISHING_X + dx * r1, HORIZON_Y + 10 + dy * r1);
          ctx.stroke();
        }
        ctx.restore();
      }

      // fireflies
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      FIREFLIES.forEach((ff) => {
        const fx = ff.x + Math.sin(tNow * 0.0008 * ff.sp + ff.ph) * 14;
        const fy = ff.y + Math.cos(tNow * 0.0011 * ff.sp + ff.ph) * 10;
        const fa = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(tNow * 0.003 * ff.sp + ff.ph));
        ctx.fillStyle = `rgba(184, 255, 138, ${fa})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // G. PARTICLES (additive glow)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      s.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // H. FLOATING POPUPS
      s.popups.forEach(pop => {
        ctx.save();
        ctx.font = `900 15px ${CANVAS_FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillStyle = pop.color;
        ctx.globalAlpha = Math.max(0, pop.life);
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });

      if (swing) {
        ctx.restore();
      }

      // CORNER WARNING BANNER
      if (jT && !s.falling && !s.turnAnim && !s.gameOver && jT.z < jT.runway + 320) {
        const isLeft = jT.dir === 'left';
        const urgent = jT.z < jT.runway;
        const pulse = 0.6 + 0.4 * Math.sin(tNow * (urgent ? 0.022 : 0.01));
        const bw = 196;
        const bh = 32;
        const bx = VANISHING_X - bw / 2;
        const by = 118;
        ctx.save();
        ctx.globalAlpha = 0.55 + 0.45 * pulse;
        ctx.fillStyle = urgent ? 'rgba(255, 90, 40, 0.92)' : 'rgba(10, 40, 36, 0.9)';
        rr(ctx, bx, by, bw, bh, 10);
        ctx.fill();
        ctx.strokeStyle = urgent ? '#ffd9a8' : 'rgba(201, 165, 106, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.font = `900 15px ${CANVAS_FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillStyle = '#fff';
        const bannerTxt = isLeft ? '◀◀  SWIPE LEFT' : 'SWIPE RIGHT  ▶▶';
        ctx.strokeText(bannerTxt, VANISHING_X, by + bh / 2 + 1);
        ctx.fillText(bannerTxt, VANISHING_X, by + bh / 2 + 1);
        if (s.turnsMade === 0) {
          ctx.font = `800 10px ${CANVAS_FONT_STACK}`;
          ctx.fillStyle = '#fde68a';
          ctx.strokeText('TURN IN TIME OR YOU FALL!', VANISHING_X, by + bh + 12);
          ctx.fillText('TURN IN TIME OR YOU FALL!', VANISHING_X, by + bh + 12);
        }
        ctx.restore();
      }

      // vignette + crash flash
      const vg = ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H * 0.55, 140, CANVAS_W / 2, CANVAS_H * 0.55, 390);
      vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vg.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      if (dz > 0.3 && !s.gameOver) {
        // danger pulse at the screen edges
        ctx.fillStyle = `rgba(150, 10, 10, ${0.1 * dz * (0.6 + 0.4 * Math.sin(tNow * 0.006))})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      if (s.gameOver) {
        ctx.fillStyle = 'rgba(229, 72, 77, 0.16)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
      // <<< RENDER END

      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [gameState, isP2, p1Score, soloMode]);

  const canControl = amICurrentRunner && gameState === 'running';
  const hudScale = Math.max(0.9, Math.min(layout.ui, 1.35));
  const zoneIdx = Math.min(ZONES.length - 1, Math.floor(liveMeters / ZONE_LENGTH));
  const zoneInfo = ZONES[zoneIdx];
  const nextMilestone = (Math.floor(liveMeters / MILESTONE_STEP) + 1) * MILESTONE_STEP;
  const milestoneProgress = Math.round(((liveMeters % MILESTONE_STEP) / MILESTONE_STEP) * 100);

  const movePad = (
    <Box sx={{ display: 'flex', gap: 1.2 }}>
      <PadButton onPress={steerLeft} glyph="◀" label="LEFT" size={isLandscape ? 64 : 76} />
      <PadButton onPress={steerRight} glyph="▶" label="RIGHT" size={isLandscape ? 64 : 76} />
    </Box>
  );
  const actionPad = (
    <Box sx={{ display: 'flex', gap: 1.2, flexDirection: isLandscape ? 'column-reverse' : 'row' }}>
      <PadButton onPress={slide} glyph="▼" label="SLIDE" tone="slide" size={isLandscape ? 64 : 76} />
      <PadButton onPress={jump} glyph="▲" label="JUMP" tone="jump" size={isLandscape ? 64 : 76} />
    </Box>
  );

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: isDesktop ? 'center' : 'center',
      justifyContent: 'center',
      gap: isDesktop ? 3 : isLandscape ? 1.5 : 0,
      width: '100%',
      p: isDesktop ? 3 : isPhone ? 0.5 : 2,
      pb: isPhone ? 'max(4px, env(safe-area-inset-bottom))' : undefined,
      userSelect: 'none',
      WebkitUserSelect: 'none',
      WebkitTouchCallout: 'none',
      ...(isDesktop || layout.mode === 'tablet' ? {
        borderRadius: 4,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(52,211,160,0.16) 0%, rgba(4,17,15,0) 60%), linear-gradient(180deg, #04110f 0%, #0a1f1d 100%)'
      } : {})
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800;900&display=swap');`}</style>

      {/* DESKTOP LEFT PANEL: controls & power-ups */}
      {isDesktop && (
        <Box sx={PANEL_SX}>
          <Box>
            <Typography sx={{ fontFamily: THEME.display, fontSize: '1.15rem', fontWeight: 900, color: THEME.gold, letterSpacing: 1, lineHeight: 1.1 }}>
              🏛️ TEMPLE RUN 3D
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', mt: 0.4 }}>
              {soloMode ? 'Solo arcade run' : `Challenge vs ${oppName}`}
            </Typography>
          </Box>
          <PanelTitle>CONTROLS</PanelTitle>
          <KeyCap keys={['←', 'A']} label="Lane / turn left" onPress={steerLeft} />
          <KeyCap keys={['→', 'D']} label="Lane / turn right" onPress={steerRight} />
          <KeyCap keys={['↑', 'W', '␣']} label="Jump" onPress={jump} accent="#facc15" />
          <KeyCap keys={['↓', 'S']} label="Slide" onPress={slide} accent="#f87171" />
          <PanelTitle>POWER-UPS</PanelTitle>
          <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.6 }}>
            🧲 Magnet pulls in every coin<br />
            🛡️ Shield saves you from one crash<br />
            💎 Ruby is worth +50<br />
            🪨 Boulders sweep across lanes: jump or time it<br />
            🔥 Every 800m = faster, deadlier zone
          </Typography>
        </Box>
      )}

      {/* LANDSCAPE PHONE: move pad on the left */}
      {isLandscape && (
        <Box sx={{ visibility: canControl ? 'visible' : 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          {movePad}
        </Box>
      )}

      {/* GAME COLUMN */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
      {/* Outer Game Container */}
      <Box sx={{
        position: 'relative',
        width: layout.w,
        height: layout.h,
        maxWidth: '100%',
        borderRadius: isPhone ? 3 : 4,
        overflow: 'hidden',
        boxShadow: '0 12px 32px rgba(0,0,0,0.7)',
        border: '2px solid rgba(201, 165, 106, 0.55)',
        bgcolor: '#04110f',
        flexShrink: 0
      }}>
        {/* Game Canvas */}
        <canvas
          ref={canvasRef}
          width={Math.round(CANVAS_W * renderScale)}
          height={Math.round(CANVAS_H * renderScale)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            touchAction: 'none',
            cursor: 'pointer'
          }}
        />

        {/* TOP HUD BAR */}
        <Box sx={{
          position: 'absolute',
          top: 8,
          left: 10,
          right: 10,
          gap: 0.5,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          zIndex: 10
        }}>
          {/* Score plaque (carved stone) */}
          <Box sx={{
            display: isDesktop ? 'none' : 'flex',
            flexDirection: 'column',
            px: 1.4,
            py: 0.6,
            borderRadius: '14px 4px 14px 4px',
            background: 'linear-gradient(180deg, rgba(20,44,40,0.92), rgba(6,20,19,0.92))',
            border: '1px solid rgba(201, 165, 106, 0.5)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
            backdropFilter: 'blur(6px)'
          }}>
            <Typography sx={{ fontFamily: THEME.display, fontSize: `${1.15 * hudScale}rem`, fontWeight: 900, color: THEME.gold, lineHeight: 1.05, letterSpacing: 0.5 }}>
              ⭐ {liveScore}
            </Typography>
            <Typography sx={{ fontSize: `${0.72 * hudScale}rem`, fontWeight: 700, color: 'rgba(243,234,210,0.85)', lineHeight: 1.35 }}>
              🏃 {liveMeters}m &nbsp; 🪙 {liveCoins}
            </Typography>
            <Typography sx={{ fontFamily: THEME.display, fontSize: `${0.62 * hudScale}rem`, fontWeight: 900, color: zoneInfo.color, letterSpacing: 0.8, lineHeight: 1.4 }}>
              ZONE {zoneIdx + 1}: {zoneInfo.name}
            </Typography>
            <Typography sx={{ fontSize: `${0.6 * hudScale}rem`, fontWeight: 800, color: THEME.gold, letterSpacing: 0.6, lineHeight: 1.4 }}>
              🏁 NEXT: {nextMilestone}m
            </Typography>
          </Box>

          {/* Target Score to beat (shown during Player 2's run) */}
          {phase === 'p2_running' && p1Score !== null && (
            <Chip
              size="small"
              label={targetBeaten ? '🏆 TARGET BEATEN!' : `BEAT: ${p1Score} ⭐`}
              sx={{
                fontFamily: THEME.display,
                bgcolor: targetBeaten ? 'rgba(34, 197, 94, 0.95)' : 'rgba(229, 72, 77, 0.92)',
                color: '#fff',
                fontWeight: 900,
                fontSize: '0.72rem',
                border: '1px solid rgba(255,255,255,0.35)',
                boxShadow: targetBeaten ? '0 0 10px #22c55e' : 'none'
              }}
            />
          )}

          {/* Audio & Help Controls */}
          <Box sx={{ display: 'flex', gap: 0.5, pointerEvents: 'auto' }}>
            <IconButton
              size="small"
              onClick={toggleSound}
              sx={{ bgcolor: 'rgba(4,17,15,0.7)', color: THEME.bone, border: '1px solid rgba(201,165,106,0.4)', '&:hover': { bgcolor: 'rgba(4,17,15,0.92)' } }}
            >
              {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setHelpOpen(true)}
              sx={{ bgcolor: 'rgba(4,17,15,0.7)', color: THEME.bone, border: '1px solid rgba(201,165,106,0.4)', '&:hover': { bgcolor: 'rgba(4,17,15,0.92)' } }}
            >
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {/* ACTIVE POWER-UP STATUS PILL */}
        {(shieldActive || magnetActive) && (
          <Box sx={{
            position: 'absolute',
            top: isDesktop ? 54 : 62,
            left: 12,
            display: 'flex',
            gap: 1,
            zIndex: 10,
            pointerEvents: 'none'
          }}>
            {shieldActive && (
              <Chip
                size="small"
                label="🛡️ SHIELD ACTIVE"
                sx={{ fontFamily: THEME.display, bgcolor: 'rgba(8, 60, 48, 0.9)', color: '#a7f3d0', border: '1px solid rgba(52,211,160,0.8)', fontWeight: 900, fontSize: '0.68rem' }}
              />
            )}
            {magnetActive && (
              <Chip
                size="small"
                label="🧲 COIN MAGNET"
                sx={{ fontFamily: THEME.display, bgcolor: 'rgba(8, 48, 72, 0.9)', color: '#bae6fd', border: '1px solid rgba(56,189,248,0.8)', fontWeight: 900, fontSize: '0.68rem' }}
              />
            )}
          </Box>
        )}

        {/* START SCREEN OVERLAY */}
        {amICurrentRunner && gameState === 'ready' && (
          <Box sx={overlaySx(20, 0.9)}>
            <Box component="svg" viewBox="0 0 64 48" sx={{ width: 92, height: 69, filter: 'drop-shadow(0 0 16px rgba(245,192,74,0.5))' }}>
              <rect x="2" y="38" width="60" height="8" fill="#8a6c43" />
              <rect x="9" y="30" width="46" height="8" fill="#a98756" />
              <rect x="16" y="22" width="32" height="8" fill="#c9a56a" />
              <rect x="23" y="14" width="18" height="8" fill="#dfbf86" />
              <path d="M21 14 L32 4 L43 14 Z" fill="#f0d9a2" />
              <rect x="29" y="16" width="6" height="6" fill="#ffb23d" />
            </Box>
            <Typography variant="h5" sx={{
              fontFamily: THEME.display,
              fontWeight: 900,
              letterSpacing: 2,
              background: 'linear-gradient(180deg, #fff3c4 0%, #f5c04a 55%, #b7791f 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'
            }}>
              {isP1 ? 'TEMPLE RUN 3D' : `CAN YOU BEAT ${p1Score} ⭐?`}
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(243,234,210,0.8)', maxWidth: 260, lineHeight: 1.6 }}>
              {isP1
                ? 'Dash down ancient stone paths, leap over spikes, slide under blades, and set a challenge score!'
                : `${player1?.username || 'Player 1'} set a score of ${p1Score} ⭐! Dash fast to beat them!`
              }
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={startRun}
              sx={{ ...GOLD_BTN_SX, mt: 1.5, py: 1.2, px: 4, fontSize: '1rem' }}
            >
              🏃 START RUNNING!
            </Button>
          </Box>
        )}

        {/* CRASHED / FINISHED SCREEN FOR CURRENT RUNNER */}
        {amICurrentRunner && gameState === 'crashed' && (
          <Box sx={overlaySx(20, 0.93)}>
            <Typography sx={{ fontSize: 46 }}>{stateRef.current.crashReason === 'fall' ? '🕳️' : '💥'}</Typography>
            <Typography variant="h5" sx={{ fontFamily: THEME.display, fontWeight: 900, letterSpacing: 2, color: THEME.blood, textShadow: '0 0 18px rgba(229,72,77,0.5)' }}>
              {stateRef.current.crashReason === 'fall' ? 'YOU FELL!' : 'YOU CRASHED!'}
            </Typography>

            <Box sx={{
              background: 'linear-gradient(180deg, rgba(20,44,40,0.9), rgba(6,20,19,0.9))',
              p: 1.5,
              borderRadius: '16px 4px 16px 4px',
              width: '100%',
              maxWidth: 240,
              border: '1px solid rgba(201,165,106,0.45)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)'
            }}>
              <Typography variant="caption" sx={{ color: 'rgba(243,234,210,0.6)', display: 'block', letterSpacing: 1.5 }}>
                YOUR FINAL SCORE
              </Typography>
              <Typography variant="h4" sx={{ fontFamily: THEME.display, fontWeight: 900, color: THEME.gold }}>
                ⭐ {liveScore}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(243,234,210,0.75)', mt: 0.5, display: 'block' }}>
                Distance: {liveMeters}m • Coins: {liveCoins}
              </Typography>
            </Box>

            {/* P1 Submits Score as Challenge to P2 */}
            {isP1 && phase === 'p1_running' && !soloMode && (
              <Button
                variant="contained"
                onClick={handlePlayer1SubmitScore}
                sx={{ ...GOLD_BTN_SX, py: 1.2, px: 3, fontSize: '0.92rem' }}
              >
                🚀 Send Challenge to {player2?.username}!
              </Button>
            )}

            {/* Solo Practice Mode - Run Again */}
            {soloMode && (
              <Button
                variant="contained"
                onClick={startRun}
                sx={{ ...JADE_BTN_SX, py: 1.2, px: 3, fontSize: '0.95rem' }}
              >
                🔄 Run Again!
              </Button>
            )}
          </Box>
        )}

        {/* WAITING SCREEN FOR PLAYER 1 WHILE PLAYER 2 RACES */}
        {isP1 && (phase === 'p2_challenge' || phase === 'p2_running') && (
          <Box sx={overlaySx(20, 0.95)}>
            <Typography sx={{ fontSize: 44 }}>⏳</Typography>
            <Typography variant="h6" sx={{ fontFamily: THEME.display, fontWeight: 900, color: THEME.bone }}>
              {phase === 'p2_challenge'
                ? `Challenge Sent to ${player2?.username}!`
                : `${player2?.username} is Running!`
              }
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(243,234,210,0.75)', maxWidth: 240, lineHeight: 1.6 }}>
              {phase === 'p2_challenge'
                ? `You set the target: ${p1Score} ⭐! Waiting for ${player2?.username} to accept and run.`
                : `${player2?.username} is currently running to beat your score of ${p1Score} ⭐!`
              }
            </Typography>
            <Box sx={{
              p: 1.2,
              px: 2,
              borderRadius: 2,
              bgcolor: 'rgba(245, 192, 74, 0.1)',
              border: '1px dashed rgba(245, 192, 74, 0.4)'
            }}>
              <Typography sx={{ fontFamily: THEME.display, color: THEME.gold, fontWeight: 800 }}>
                Target: {p1Score} ⭐
              </Typography>
            </Box>
          </Box>
        )}

        {/* FINAL WINNER / LOSER SUMMARY SCREEN */}
        {phase === 'finished' && (
          <Box sx={overlaySx(25, 0.96)}>
            <Typography sx={{ fontSize: 50 }}>
              {winnerId === 'draw' ? '🤝' : (winnerId === userId ? '🏆' : '👑')}
            </Typography>

            <Typography variant="h5" sx={{
              fontWeight: 900,
              color: winnerId === 'draw' ? '#f59e0b' : (winnerId === userId ? '#22c55e' : '#f59e0b')
            }}>
              {winnerId === 'draw'
                ? "It's a Tie Match!"
                : (winnerId === userId ? 'YOU WON! 🥇' : `${oppName} WON! 🏆`)
              }
            </Typography>

            {/* Score Comparison Box */}
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              width: '100%',
              bgcolor: 'rgba(255,255,255,0.06)',
              p: 1.5,
              borderRadius: 3,
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: '#f59e0b', fontWeight: 800 }}>
                  {player1?.username} {winnerId === player1?.id ? '🏆 WIN' : (winnerId === 'draw' ? '🤝' : '💔 LOSE')}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900, color: '#fff' }}>
                  {p1Score} ⭐
                </Typography>
              </Box>

              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>
                VS
              </Typography>

              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: '#06b6d4', fontWeight: 800 }}>
                  {player2?.username} {winnerId === player2?.id ? '🏆 WIN' : (winnerId === 'draw' ? '🤝' : '💔 LOSE')}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900, color: '#fff' }}>
                  {p2Score} ⭐
                </Typography>
              </Box>
            </Box>

            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
              {winnerId === 'draw'
                ? 'Both runners scored identical points!'
                : (winnerId === userId
                    ? `You outran ${oppName} by ${Math.abs(p1Score - p2Score)} points!`
                    : `${oppName} won by ${Math.abs(p1Score - p2Score)} points!`
                  )
              }
            </Typography>

            <Button
              variant="contained"
              onClick={handleRematch}
              sx={{
                mt: 1,
                py: 1,
                px: 3.5,
                borderRadius: 2.5,
                fontWeight: 900,
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: '#fff',
                boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)'
              }}
            >
              🔄 Run Again!
            </Button>
          </Box>
        )}
      </Box>

      {/* Thumb pad under the canvas (portrait phone & tablet). Space is always reserved so the layout never jumps. */}
      {!isDesktop && !isLandscape && (
        <Box sx={{
          visibility: canControl ? 'visible' : 'hidden',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: layout.w,
          maxWidth: '100%',
          mt: 1.2,
          px: 0.5,
          gap: 1
        }}>
          {movePad}
          {actionPad}
        </Box>
      )}
      </Box>{/* /game column */}

      {/* LANDSCAPE PHONE: action pad on the right */}
      {isLandscape && (
        <Box sx={{ visibility: canControl ? 'visible' : 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          {actionPad}
        </Box>
      )}

      {/* DESKTOP RIGHT PANEL: live stats */}
      {isDesktop && (
        <Box sx={PANEL_SX}>
          <PanelTitle>LIVE RUN</PanelTitle>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            <StatTile big icon="⭐" label="SCORE" value={liveScore} color="#facc15" />
            <StatTile icon="🏃" label="DISTANCE" value={`${liveMeters}m`} />
            <StatTile icon="🪙" label="COINS" value={liveCoins} color="#fbbf24" />
            <StatTile icon="💎" label="RUBIES" value={liveGems} color="#f472b6" />
            <StatTile icon="⚡" label="SPEED" value={gameState === 'running' ? `${Math.round(stateRef.current.speed * 10) / 10}` : '—'} />
          </Box>

          <PanelTitle>MILESTONE</PanelTitle>
          <Box>
            <Typography sx={{ fontFamily: THEME.display, fontWeight: 900, fontSize: '0.9rem', color: THEME.gold }}>
              🏁 Next: {nextMilestone}m (+{milestoneReward(Math.floor(liveMeters / MILESTONE_STEP) + 1)} 🪙)
            </Typography>
            <Box sx={{ mt: 0.8, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
              <Box sx={{ height: '100%', width: `${milestoneProgress}%`, background: 'linear-gradient(90deg,#f5c04a,#fde68a)', transition: 'width 0.3s' }} />
            </Box>
          </Box>

          <PanelTitle>DANGER</PanelTitle>
          <Box>
            <Typography sx={{ fontFamily: THEME.display, fontWeight: 900, fontSize: '0.9rem', color: zoneInfo.color }}>
              Zone {zoneIdx + 1}: {zoneInfo.name}
            </Typography>
            <Box sx={{ mt: 0.8, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
              <Box sx={{ height: '100%', width: `${Math.round(getDifficulty(liveMeters) * 100)}%`, background: 'linear-gradient(90deg,#34d3a0,#f5c04a,#ef4444)', transition: 'width 0.3s' }} />
            </Box>
          </Box>

          {p1Score !== null && !isP1 && (
            <>
              <PanelTitle>TARGET TO BEAT</PanelTitle>
              <Box sx={{ p: 1.2, borderRadius: 2.5, bgcolor: targetBeaten ? 'rgba(34,197,94,0.16)' : 'rgba(239,68,68,0.14)', border: `1px solid ${targetBeaten ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.4)'}` }}>
                <Typography sx={{ fontWeight: 900, fontSize: '0.95rem', color: targetBeaten ? '#4ade80' : '#fca5a5' }}>
                  {targetBeaten ? '🏆 Target beaten!' : `${player1?.username || 'Player 1'}: ${p1Score} ⭐`}
                </Typography>
                <Box sx={{ mt: 1, height: 8, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                  <Box sx={{
                    height: '100%',
                    width: `${Math.min(100, p1Score > 0 ? (liveScore / p1Score) * 100 : 100)}%`,
                    background: targetBeaten ? '#22c55e' : 'linear-gradient(90deg,#f59e0b,#ef4444)',
                    transition: 'width 0.2s'
                  }} />
                </Box>
              </Box>
            </>
          )}

          <PanelTitle>ACTIVE</PanelTitle>
          <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', minHeight: 28 }}>
            {shieldActive && <Chip size="small" label="🛡️ Shield" sx={{ bgcolor: 'rgba(34,197,94,0.9)', color: '#fff', fontWeight: 900 }} />}
            {magnetActive && <Chip size="small" label="🧲 Magnet" sx={{ bgcolor: 'rgba(56,189,248,0.9)', color: '#fff', fontWeight: 900 }} />}
            {!shieldActive && !magnetActive && (
              <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.45)' }}>No power-ups</Typography>
            )}
          </Box>
        </Box>
      )}

      {/* HOW TO PLAY DIALOG */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: 3,
            bgcolor: '#07201c',
            color: '#f3ead2',
            border: '1px solid rgba(201, 165, 106, 0.4)',
            p: 1,
            m: { xs: 1.5, sm: 4 },
            maxHeight: 'calc(100% - 24px)'
          }
        }}
      >
        <DialogTitle sx={{ fontFamily: THEME.display, fontWeight: 900, color: THEME.gold, textAlign: 'center' }}>
          How to Play Temple Run 3D 🏛️
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, fontSize: '0.9rem' }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>◀ ▶</Typography>
              <Typography variant="body2">
                <b>Left / Right (A / D / Swipe):</b> Switch between 3 lanes to dodge obstacles and grab coins.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>▲</Typography>
              <Typography variant="body2">
                <b>Jump (W / Space / Swipe Up):</b> Leap over spike pits and broken stone walls.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>▼</Typography>
              <Typography variant="body2">
                <b>Slide (S / Swipe Down):</b> Duck underneath overhead swinging blades and flaming stone arches.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>↰ ↱</Typography>
              <Typography variant="body2">
                <b>Corners:</b> When the path ends at a junction, swipe (or press) <b>LEFT / RIGHT</b> toward the open path in time. Miss the turn, or turn the wrong way, and you <b>fall</b>!
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🧲 🛡️</Typography>
              <Typography variant="body2">
                <b>Power-ups:</b> Grab the Magnet to attract all coins, and the Shield to survive crashes!
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🪨 🔥</Typography>
              <Typography variant="body2">
                <b>Milestones:</b> Every 500m you earn bonus coins (and a free shield every 2000m).<br />
                <b>Danger zones:</b> Every 800m the run gets faster. Expect full-width gates, jump-then-slide chains, coin baits and rolling boulders.
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

// Initial Game Data Generator for Temple Run
export const templeRunInitialData = (player1, player2) => ({
  gameType: 'templerun',
  status: 'active',
  phase: 'p1_running',
  player1,
  player2,
  p1Score: null,
  p1TotalScore: null,
  p1FinalScore: null,
  p2Score: null,
  p2TotalScore: null,
  p2FinalScore: null,
  winnerId: null,
  turnPlayerId: player1?.id,
  challengerId: player1?.id
});

export default TempleRunGame;