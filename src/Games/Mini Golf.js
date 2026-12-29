import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';

// ============================================================================
//  MINI GOLF 3D - 2-PLAYER SKY ISLAND PUTTING GAME (3 ROUNDS x 10 SECONDS)
//  Upgraded engine:
//  - Fixed-timestep physics (same feel on every device / frame rate)
//  - Realistic rolling friction, sand traps, wall & post bounces
//  - Cup capture depends on speed: slow putts drop in, fast ones lip out
//  - Magnetic cup lip for close putts (still needs a good line)
//  - 3 different courses (one per round): posts, sand, rotating windmill bar
//  - Pull-back aiming with power meter, trajectory preview & wobble (skill!)
//  - Multiple holes can be sunk inside the 10-second round (strokes-based points)
//  - Crisp rendering on high-DPI / mobile screens
//  - Fixed: the countdown no longer resets on every parent re-render
// ============================================================================

const TOTAL_ROUNDS = 3;
const ROUND_TIME_SECONDS = 15;
const CANVAS_W = 320;
const CANVAS_H = 480;

const COURSE_BOUNDS = { left: 26, right: CANVAS_W - 26, top: 46, bottom: CANVAS_H - 46 };

// Physics tuning (all in canvas units / seconds)
const BALL_R = 8;
const CUP_R = 11;
const SINK_TIME = 0.3;
const MAX_PULL = 150;            // pull distance that gives full power
const MIN_PULL = 12;             // minimum pull to count as a stroke
const MAX_SHOT_DIST = 480;       // rolling distance at full power on grass
const GRASS_DECEL = 120;         // px/s^2 rolling friction on grass
const SAND_DECEL = 430;          // px/s^2 friction inside sand
const STOP_SPEED = 6;
const CUP_CAPTURE_SPEED = 200;   // faster than this and the ball lips out
const MAGNET_SPEED = 170;
const MAGNET_ACCEL = 190;
const WALL_E = 0.68;
const POST_E = 0.78;
const BAR_E = 0.7;
const CUP_E = 0.5;
const WOBBLE = 0.06;             // max aim error (radians) at full power
const PHYSICS_STEP = 1 / 240;
const HOLD_AFTER_SINK = 0.7;
const ROUND_END_DELAY = 0.8;

const POINTS_BY_STROKES = [0, 100, 75, 50, 30];
const pointsForStrokes = (n) => POINTS_BY_STROKES[n] ?? 15;

// Course layouts - one per round
const COURSES = [
  {
    name: 'Garden Path',
    tee: { x: 160, y: 392 },
    hole: { x: 160, y: 92 },
    posts: [
      { x: 98, y: 238, r: 9 },
      { x: 222, y: 238, r: 9 }
    ],
    sand: [
      { x: 26, y: 190, w: 36, h: 120 },
      { x: 258, y: 300, w: 36, h: 100 }
    ],
    bars: []
  },
  {
    name: 'Sand Lane',
    tee: { x: 70, y: 392 },
    hole: { x: 244, y: 92 },
    posts: [
      { x: 170, y: 318, r: 10 },
      { x: 118, y: 214, r: 9 },
      { x: 206, y: 170, r: 9 }
    ],
    sand: [{ x: 112, y: 248, w: 110, h: 52 }],
    bars: []
  },
  {
    name: 'Windmill Run',
    tee: { x: 160, y: 394 },
    hole: { x: 160, y: 92 },
    posts: [
      { x: 72, y: 270, r: 9 },
      { x: 248, y: 270, r: 9 },
      { x: 160, y: 160, r: 8 }
    ],
    sand: [
      { x: 26, y: 110, w: 40, h: 70 },
      { x: 254, y: 110, w: 40, h: 70 }
    ],
    bars: [{ cx: 160, cy: 262, len: 118, thick: 12, omega: 1.7, phase: 0.3 }]
  }
];

// Web Audio API Synthesizer for Mini Golf
class GolfAudioSynthesizer {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastBump = 0;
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
  tone({ type = 'sine', from, to = from, dur, gain = 0.2, delay = 0 }) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (e) {}
  }
  playPutt() {
    this.tone({ type: 'triangle', from: 320, to: 110, dur: 0.08, gain: 0.25 });
  }
  playWallBounce() {
    const now = Date.now();
    if (now - this.lastBump < 45) return;
    this.lastBump = now;
    this.tone({ type: 'sine', from: 540, to: 180, dur: 0.05, gain: 0.16 });
  }
  playClack() {
    const now = Date.now();
    if (now - this.lastBump < 45) return;
    this.lastBump = now;
    this.tone({ type: 'triangle', from: 700, to: 300, dur: 0.05, gain: 0.18 });
  }
  playHoleInOne() {
    this.tone({ type: 'triangle', from: 260, to: 80, dur: 0.15, gain: 0.3 });
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      this.tone({ type: 'sine', from: f, dur: 0.28, gain: 0.2, delay: 0.08 + i * 0.06 });
    });
  }
  playTick() {
    this.tone({ type: 'sine', from: 800, dur: 0.04, gain: 0.08 });
  }
  playBuzzer() {
    this.tone({ type: 'sawtooth', from: 140, dur: 0.4, gain: 0.25 });
  }
}

const audio = new GolfAudioSynthesizer();

const powerColor = (ratio) => (ratio < 0.5 ? '#22c55e' : ratio < 0.8 ? '#facc15' : '#ef4444');

// ============================================================================
//  CANVAS MINI GOLF ENGINE
// ============================================================================
const MiniGolfEngine = ({ roundIndex = 0, onRoundOver, onOpenScoreSet, onScoreUpdate }) => {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const onRoundOverRef = useRef(onRoundOver);

  const [soundOn, setSoundOn] = useState(true);
  const [score, setScore] = useState(0);

  // Instantly broadcast live score changes to parent arena and window
  useEffect(() => {
    if (onScoreUpdate && typeof onScoreUpdate === 'function') {
      onScoreUpdate(score);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score } }));
    }
  }, [score, onScoreUpdate]);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SECONDS);
  const [isRoundOver, setIsRoundOver] = useState(false);

  useEffect(() => {
    onRoundOverRef.current = onRoundOver;
  }, [onRoundOver]);

  const toggleSound = (e) => {
    e?.stopPropagation();
    const next = !soundOn;
    setSoundOn(next);
    audio.enabled = next;
  };

  // Canvas engine: physics, input, rendering and round timer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    canvas.style.touchAction = 'none';

    const course = COURSES[((roundIndex % COURSES.length) + COURSES.length) % COURSES.length];
    const tee = course.tee;
    const cup = course.hole;
    const startedAt = performance.now();

    const s = {
      ball: { x: tee.x, y: tee.y, vx: 0, vy: 0, moving: false },
      sinking: null,
      holdUntil: 0,
      holeNo: 1,
      strokes: 0,
      score: 0,
      drag: null,
      popups: [],
      time: 0,
      lastFrame: null,
      accumulator: 0,
      lastSecs: -1,
      ended: false,
      endedAt: 0,
      sentScore: false,
      raf: null
    };
    stateRef.current = s;
    setScore(0);
    setTimeLeft(ROUND_TIME_SECONDS);
    setIsRoundOver(false);

    const ballBusy = () => s.ball.moving || !!s.sinking;

    const inSand = (x, y) =>
      course.sand.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);

    // Reflect ball velocity off a surface with normal (nx, ny). Returns impact speed.
    const pushOut = (nx, ny, e) => {
      const b = s.ball;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        b.vx -= (1 + e) * vn * nx;
        b.vy -= (1 + e) * vn * ny;
        return -vn;
      }
      return 0;
    };

    const collideCircle = (cx, cy, r, e) => {
      const b = s.ball;
      const dx = b.x - cx;
      const dy = b.y - cy;
      const d = Math.hypot(dx, dy);
      const minD = r + BALL_R;
      if (d >= minD || d < 1e-4) return;
      const nx = dx / d;
      const ny = dy / d;
      b.x = cx + nx * minD;
      b.y = cy + ny * minD;
      if (pushOut(nx, ny, e) > 40) audio.playClack();
    };

    const finishHole = () => {
      const pts = pointsForStrokes(s.strokes);
      s.score += pts;
      setScore(s.score);
      s.popups.push({
        text: s.strokes === 1 ? `HOLE IN ONE! +${pts}` : `+${pts}`,
        x: CANVAS_W / 2,
        y: 130,
        life: 1.4,
        max: 1.4,
        color: s.strokes === 1 ? '#facc15' : '#4ade80'
      });
      s.holeNo += 1;
      s.strokes = 0;
      s.sinking = null;
      s.ball.x = tee.x;
      s.ball.y = tee.y;
      s.ball.vx = 0;
      s.ball.vy = 0;
      s.ball.moving = false;
      s.holdUntil = performance.now() + HOLD_AFTER_SINK * 1000;
    };

    const stepPhysics = (h) => {
      const b = s.ball;

      if (s.sinking) {
        const sk = s.sinking;
        sk.t += h;
        const k = Math.min(1, sk.t / SINK_TIME);
        b.x = sk.x + (cup.x - sk.x) * k;
        b.y = sk.y + (cup.y - sk.y) * k;
        if (k >= 1) finishHole();
        return;
      }

      if (!b.moving) return;

      // Rolling friction (sand is much grippier)
      const sp0 = Math.hypot(b.vx, b.vy);
      const decel = inSand(b.x, b.y) ? SAND_DECEL : GRASS_DECEL;
      const sp1 = Math.max(0, sp0 - decel * h);
      if (sp0 > 0) {
        const f = sp1 / sp0;
        b.vx *= f;
        b.vy *= f;
      }

      b.x += b.vx * h;
      b.y += b.vy * h;

      // Course walls
      const W = COURSE_BOUNDS;
      if (b.x - BALL_R < W.left) {
        b.x = W.left + BALL_R;
        if (b.vx < 0) {
          if (Math.abs(b.vx) > 40) audio.playWallBounce();
          b.vx = -b.vx * WALL_E;
        }
      }
      if (b.x + BALL_R > W.right) {
        b.x = W.right - BALL_R;
        if (b.vx > 0) {
          if (Math.abs(b.vx) > 40) audio.playWallBounce();
          b.vx = -b.vx * WALL_E;
        }
      }
      if (b.y - BALL_R < W.top) {
        b.y = W.top + BALL_R;
        if (b.vy < 0) {
          if (Math.abs(b.vy) > 40) audio.playWallBounce();
          b.vy = -b.vy * WALL_E;
        }
      }
      if (b.y + BALL_R > W.bottom) {
        b.y = W.bottom - BALL_R;
        if (b.vy > 0) {
          if (Math.abs(b.vy) > 40) audio.playWallBounce();
          b.vy = -b.vy * WALL_E;
        }
      }

      // Posts
      course.posts.forEach((p) => collideCircle(p.x, p.y, p.r, POST_E));

      // Rotating windmill bars (moving-surface collision)
      course.bars.forEach((bar) => {
        const a = bar.phase + bar.omega * s.time;
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        const half = bar.len / 2;
        const t = Math.max(-half, Math.min(half, (b.x - bar.cx) * ux + (b.y - bar.cy) * uy));
        const px = bar.cx + ux * t;
        const py = bar.cy + uy * t;
        const dx = b.x - px;
        const dy = b.y - py;
        const d = Math.hypot(dx, dy);
        const minD = bar.thick / 2 + BALL_R;
        if (d >= minD || d < 1e-4) return;
        const nx = dx / d;
        const ny = dy / d;
        b.x = px + nx * minD;
        b.y = py + ny * minD;
        const vbx = -bar.omega * (py - bar.cy);
        const vby = bar.omega * (px - bar.cx);
        const rvx = b.vx - vbx;
        const rvy = b.vy - vby;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          b.vx = rvx - (1 + BAR_E) * vn * nx + vbx;
          b.vy = rvy - (1 + BAR_E) * vn * ny + vby;
          if (-vn > 40) audio.playClack();
        }
      });

      // Cup: slow putts drop in, fast ones lip out, close ones get pulled in
      const dxh = cup.x - b.x;
      const dyh = cup.y - b.y;
      const dh = Math.hypot(dxh, dyh);
      const speed = Math.hypot(b.vx, b.vy);

      if (speed < CUP_CAPTURE_SPEED && dh < CUP_R - 1) {
        s.sinking = { t: 0, x: b.x, y: b.y };
        b.moving = false;
        b.vx = 0;
        b.vy = 0;
        audio.playHoleInOne();
        return;
      }

      if (speed >= CUP_CAPTURE_SPEED && dh < CUP_R + BALL_R && dh > 1e-4) {
        const nx = -dxh / dh;
        const ny = -dyh / dh;
        b.x = cup.x + nx * (CUP_R + BALL_R);
        b.y = cup.y + ny * (CUP_R + BALL_R);
        if (pushOut(nx, ny, CUP_E) > 40) audio.playClack();
      } else if (speed < MAGNET_SPEED && dh < CUP_R * 2.4 && dh > 1e-4) {
        const pull = MAGNET_ACCEL * (1 - dh / (CUP_R * 2.4));
        b.vx += (dxh / dh) * pull * h;
        b.vy += (dyh / dh) * pull * h;
      }

      // Stop when nearly still
      if (Math.hypot(b.vx, b.vy) < STOP_SPEED) {
        b.vx = 0;
        b.vy = 0;
        b.moving = false;
      }
    };

    const shoot = (dx, dy) => {
      const len = Math.hypot(dx, dy);
      const ratio = Math.min(len, MAX_PULL) / MAX_PULL;
      const dist = ratio * MAX_SHOT_DIST;
      const speed = Math.sqrt(2 * GRASS_DECEL * dist);
      const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * WOBBLE * ratio * 2;
      s.ball.vx = Math.cos(angle) * speed;
      s.ball.vy = Math.sin(angle) * speed;
      s.ball.moving = true;
      s.strokes += 1;
      audio.playPutt();
    };

    // ---------------- INPUT (pointer events, works for mouse & touch) ----------------
    const toCanvas = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
        y: ((e.clientY - rect.top) / rect.height) * CANVAS_H
      };
    };

    const onPointerDown = (e) => {
      if (s.ended || ballBusy() || performance.now() < s.holdUntil) return;
      if (e.button !== undefined && e.button !== 0) return;
      audio.init();
      const p = toCanvas(e);
      s.drag = { id: e.pointerId, sx: p.x, sy: p.y, cx: p.x, cy: p.y };
      canvas.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    };

    const onPointerMove = (e) => {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      const p = toCanvas(e);
      s.drag.cx = p.x;
      s.drag.cy = p.y;
    };

    const onPointerUp = (e) => {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      const dx = s.drag.sx - s.drag.cx;
      const dy = s.drag.sy - s.drag.cy;
      s.drag = null;
      if (Math.hypot(dx, dy) >= MIN_PULL && !s.ended && !ballBusy()) shoot(dx, dy);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    // ---------------- RENDERING ----------------
    const drawBackground = () => {
      const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      g.addColorStop(0, '#c7d2fe');
      g.addColorStop(0.55, '#e0e7ff');
      g.addColorStop(1, '#f8fafc');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      [
        [44, 448, 68, 26],
        [278, 452, 78, 30],
        [160, 470, 110, 30]
      ].forEach(([x, y, rx, ry]) => {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Floating island underside
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(44, COURSE_BOUNDS.bottom + 4);
      ctx.lineTo(CANVAS_W - 44, COURSE_BOUNDS.bottom + 4);
      ctx.lineTo(CANVAS_W / 2, CANVAS_H - 6);
      ctx.closePath();
      ctx.fill();
    };

    const drawCourse = () => {
      const W = COURSE_BOUNDS;
      const cw = W.right - W.left;
      const ch = W.bottom - W.top;

      // Stone rim
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(W.left - 8, W.top - 8, cw + 16, ch + 16, 28);
      ctx.fill();
      ctx.stroke();

      // Grass with mowing stripes
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(W.left, W.top, cw, ch, 22);
      ctx.clip();
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(W.left, W.top, cw, ch);
      ctx.fillStyle = '#78bf12';
      for (let y = W.top; y < W.bottom; y += 34) {
        if (Math.round((y - W.top) / 34) % 2 === 0) ctx.fillRect(W.left, y, cw, 34);
      }
      ctx.restore();

      // Sand traps
      course.sand.forEach((r) => {
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(202,138,4,0.35)';
        for (let x = r.x + 5; x < r.x + r.w - 3; x += 7) {
          for (let y = r.y + 5; y < r.y + r.h - 3; y += 7) {
            ctx.fillRect(x + ((y * 3) % 5) / 2, y, 1.5, 1.5);
          }
        }
      });
    };

    const drawCup = () => {
      // Putting green halo
      ctx.fillStyle = 'rgba(101,163,13,0.9)';
      ctx.beginPath();
      ctx.ellipse(cup.x, cup.y, 30, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dashed guide ring
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cup.x, cup.y, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Cup
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cup.x, cup.y, CUP_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Flag pole and red flag
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cup.x - 1.5, cup.y - 42, 3, 30);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(cup.x + 1.5, cup.y - 42);
      ctx.lineTo(cup.x + 20, cup.y - 34);
      ctx.lineTo(cup.x + 1.5, cup.y - 26);
      ctx.closePath();
      ctx.fill();
    };

    const drawPosts = () => {
      course.posts.forEach((p) => {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(p.x + 3, p.y + 4, p.r, p.r * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        const g = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.35, 1, p.x, p.y, p.r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.7, '#e2e8f0');
        g.addColorStop(1, '#64748b');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    };

    const drawBars = () => {
      course.bars.forEach((bar) => {
        const a = bar.phase + bar.omega * s.time;
        ctx.save();
        ctx.translate(bar.cx, bar.cy);
        ctx.rotate(a);
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(-bar.len / 2 + 3, -bar.thick / 2 + 4, bar.len, bar.thick);
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-bar.len / 2, -bar.thick / 2, bar.len, bar.thick, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        for (let x = -bar.len / 2 + 12; x < bar.len / 2 - 10; x += 24) {
          ctx.fillRect(x, -bar.thick / 2 + 2, 10, bar.thick - 4);
        }
        ctx.restore();

        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bar.cx, bar.cy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    };

    const drawTee = () => {
      if (s.ball.x === tee.x && s.ball.y === tee.y) return;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(tee.x, tee.y, 5, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawAim = () => {
      const b = s.ball;
      if (!s.drag || ballBusy()) return;
      const dx = s.drag.sx - s.drag.cx;
      const dy = s.drag.sy - s.drag.cy;
      const len = Math.hypot(dx, dy);
      if (len < 4) return;
      const ratio = Math.min(len, MAX_PULL) / MAX_PULL;
      const ux = dx / len;
      const uy = dy / len;
      const L = 24 + ratio * 200;

      ctx.save();
      ctx.fillStyle = powerColor(ratio);
      for (let i = 1; i <= 8; i++) {
        const d = (L / 8) * i;
        ctx.globalAlpha = 1 - i / 10;
        ctx.beginPath();
        ctx.arc(b.x + ux * d, b.y + uy * d, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Arrow tip
      const tipX = b.x + ux * L;
      const tipY = b.y + uy * L;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawBall = () => {
      const b = s.ball;
      let scale = 1;
      if (s.sinking) scale = Math.max(0.05, 1 - s.sinking.t / SINK_TIME);
      const r = BALL_R * scale;

      if (!s.sinking && !b.moving && !s.drag) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.006);
        ctx.strokeStyle = `rgba(255,255,255,${0.35 + pulse * 0.35})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 15 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!s.sinking) {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(b.x + 2, b.y + 3, r, r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const g = ctx.createRadialGradient(b.x - r * 0.3, b.y - r * 0.3, 0.5, b.x, b.y, Math.max(r, 0.1));
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#f1f5f9');
      g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (scale > 0.5) {
        ctx.fillStyle = '#cbd5e1';
        [
          [-2.5, -1.5],
          [2, -2.5],
          [1.5, 2],
          [-1.5, 2.5]
        ].forEach(([ox, oy]) => ctx.fillRect(b.x + ox, b.y + oy, 1.5, 1.5));
      }
    };

    const drawPopups = () => {
      s.popups.forEach((p) => {
        const a = Math.max(0, Math.min(1, p.life / p.max));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = '900 20px "Impact", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.fillStyle = p.color;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      });
    };

    const pill = (x, y, text, bg, fg, align, fixedW) => {
      ctx.font = '900 11px sans-serif';
      const w = fixedW ?? ctx.measureText(text).width + 20;
      let left = x;
      if (align === 'center') left = x - w / 2;
      if (align === 'right') left = x - w;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(left, y - 12, w, 24, 12);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, left + w / 2, y + 1);
      ctx.textBaseline = 'alphabetic';
    };

    const drawHUD = () => {
      const y = CANVAS_H - 26;
      const secs = Math.max(0, s.lastSecs);
      pill(14, y, `Hole ${s.holeNo} · S${s.strokes + 1}`, 'rgba(15,23,42,0.85)', '#ffffff', 'left');
      pill(CANVAS_W / 2, y, `⏱ ${secs}s`, secs <= 3 ? '#ef4444' : '#f59e0b', '#ffffff', 'center', 76);
      pill(CANVAS_W - 14, y, `${s.score} pts`, 'rgba(15,23,42,0.85)', '#4ade80', 'right');
    };

    const drawPowerMeter = () => {
      const d = s.drag;
      if (!d || ballBusy()) return;
      const len = Math.hypot(d.sx - d.cx, d.sy - d.cy);
      const ratio = Math.min(len, MAX_PULL) / MAX_PULL;
      const x = CANVAS_W - 18;
      const top = 120;
      const h = 260;
      ctx.fillStyle = 'rgba(15,23,42,0.6)';
      ctx.beginPath();
      ctx.roundRect(x - 6, top, 12, h, 6);
      ctx.fill();
      const fh = h * ratio;
      if (fh < 1) return;
      ctx.fillStyle = powerColor(ratio);
      ctx.beginPath();
      ctx.roundRect(x - 6, top + h - fh, 12, fh, 6);
      ctx.fill();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      drawBackground();
      drawCourse();
      drawCup();
      drawPosts();
      drawBars();
      drawTee();
      drawAim();
      drawBall();
      drawPopups();
      drawPowerMeter();
      drawHUD();
    };

    // ---------------- MAIN LOOP ----------------
    const loop = (now) => {
      if (s.lastFrame === null) s.lastFrame = now;
      const frameDt = Math.min((now - s.lastFrame) / 1000, 0.05);
      s.lastFrame = now;
      s.time += frameDt;

      // Round timer (wall-clock based, so it's accurate)
      const remaining = Math.max(0, ROUND_TIME_SECONDS - (now - startedAt) / 1000);
      const secs = Math.ceil(remaining);
      if (secs !== s.lastSecs) {
        s.lastSecs = secs;
        setTimeLeft(secs);
        if (secs > 0 && secs <= 3) audio.playTick();
      }
      if (!s.ended && remaining <= 0) {
        s.ended = true;
        s.endedAt = now;
        s.drag = null;
        setIsRoundOver(true);
        audio.playBuzzer();
      }

      // Fixed-timestep physics
      s.accumulator += frameDt;
      while (s.accumulator >= PHYSICS_STEP) {
        stepPhysics(PHYSICS_STEP);
        s.accumulator -= PHYSICS_STEP;
      }

      // Popups
      for (let i = s.popups.length - 1; i >= 0; i--) {
        const p = s.popups[i];
        p.y -= 22 * frameDt;
        p.life -= frameDt;
        if (p.life <= 0) s.popups.splice(i, 1);
      }

      // Report the round score once the timer is up and the ball has settled
      if (s.ended && !s.sentScore) {
        const settled = !ballBusy() && now - s.endedAt >= ROUND_END_DELAY * 1000;
        if (settled || now - s.endedAt >= 4000) {
          s.sentScore = true;
          if (onRoundOverRef.current) onRoundOverRef.current(s.score);
        }
      }

      draw();
      s.raf = requestAnimationFrame(loop);
    };

    s.raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(s.raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      stateRef.current = null;
    };
  }, [roundIndex]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: CANVAS_W,
        height: CANVAS_H,
        maxWidth: '100%',
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 14px 40px rgba(0,0,0,0.45)',
        cursor: 'grab',
        touchAction: 'none',
        mx: 'auto',
        userSelect: 'none'
      }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none' }}
      />

      {/* Top Floating Controls */}
      <Box
        sx={{
          position: 'absolute',
          top: 10,
          left: 10,
          right: 10,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 10
        }}
      >
        <Chip
          label={`Round ${roundIndex + 1}/${TOTAL_ROUNDS}`}
          size="small"
          sx={{
            fontWeight: 800,
            fontSize: 10,
            bgcolor: 'rgba(15, 23, 42, 0.75)',
            color: '#22c55e',
            border: '1px solid rgba(34, 197, 94, 0.4)',
            backdropFilter: 'blur(4px)'
          }}
        />

        <Box sx={{ display: 'flex', gap: 0.5, pointerEvents: 'auto' }}>
          <IconButton
            size="small"
            onClick={toggleSound}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.75)',
              color: soundOn ? '#22c55e' : '#94a3b8',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' }
            }}
          >
            {soundOn ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
          </IconButton>
          <Button
            size="small"
            variant="contained"
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenScoreSet) onOpenScoreSet();
            }}
            sx={{
              fontSize: 10,
              fontWeight: 800,
              minWidth: 'auto',
              px: 1,
              py: 0.2,
              bgcolor: 'rgba(15, 23, 42, 0.8)',
              color: '#22c55e',
              border: '1px solid rgba(34, 197, 94, 0.4)',
              textTransform: 'none',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' }
            }}
          >
            📊 Scores
          </Button>
        </Box>
      </Box>

      {/* Round Finished Banner */}
      {isRoundOver && (
        <Box
          sx={{
            position: 'absolute',
            top: '42%',
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #22c55e',
            borderRadius: 3,
            px: 2.5,
            py: 1.2,
            textAlign: 'center',
            backdropFilter: 'blur(6px)',
            animation: 'fadeIn 0.25s ease',
            pointerEvents: 'none',
            zIndex: 11
          }}
        >
          <Typography sx={{ color: '#22c55e', fontWeight: 900, fontSize: 16 }}>
            ⏱️ TIME UP!
          </Typography>
          <Typography sx={{ color: '#facc15', fontWeight: 800, fontSize: 13 }}>
            Round Score: {score} pts
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
//  SCORE SET MODAL FOR MINI GOLF
// ============================================================================
const GolfScoreSetDialog = ({
  open,
  onClose,
  rounds = [],
  p1TotalScore = 0,
  p2TotalScore = 0,
  player1,
  player2,
  status,
  winnerId,
  isP1,
  onNextRound,
  currentRound = 0
}) => {
  const isFinished = status === 'finished';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 800, pb: 1, fontSize: 18 }}>
        ⛳ Mini Golf - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Comparison */}
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2, p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#22c55e', fontWeight: 800, display: 'block' }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#22c55e' }}>
              {p1TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Points</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.disabled' }}>VS</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800, display: 'block' }}>
              {player2?.username || 'Player 2'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
              {p2TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Points</Typography>
          </Box>
        </Box>

        {/* Round by Round Table */}
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, mb: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'action.selected' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11 }}>Round (15s)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#22c55e' }}>
                  {player1?.username || 'P1'}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#0ea5e9' }}>
                  {player2?.username || 'P2'}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: 11 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[1, 2, 3].map((rNum) => {
                const rData = rounds[rNum - 1];
                const p1Score = rData ? rData.p1Score : '-';
                const p2Score = rData ? rData.p2Score : '-';
                let roundWinner = null;
                if (rData) {
                  if (rData.p1Score > rData.p2Score) roundWinner = player1?.username;
                  else if (rData.p2Score > rData.p1Score) roundWinner = player2?.username;
                  else roundWinner = 'Tie';
                }

                return (
                  <TableRow key={rNum} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 700 }}>Round {rNum}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{p1Score}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{p2Score}</TableCell>
                    <TableCell align="right">
                      {roundWinner ? (
                        <Chip
                          label={roundWinner}
                          size="small"
                          color={roundWinner === 'Tie' ? 'default' : 'primary'}
                          sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                        />
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.disabled' }}>Pending</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Winner Banner if Finished */}
        {isFinished && (
          <Box sx={{ textAlign: 'center', p: 1.5, bgcolor: 'success.light', color: 'success.contrastText', borderRadius: 2, mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {winnerId === 'draw' ? '🤝 It is a Tie Match!' : `🏆 ${winnerId === player1?.id ? player1?.username : player2?.username} Wins the Match!`}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose} sx={{ fontWeight: 700 }}>Close</Button>
          {!isFinished && onNextRound && (
            <Button variant="contained" onClick={onNextRound} sx={{ fontWeight: 700, bgcolor: '#22c55e' }}>
              Next Round ▶
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN MINI GOLF GAME COMPONENT
// ============================================================================
export const MiniGolfGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, onScoreUpdate, soloMode = false }) => {
  const {
    player1,
    player2,
    turnPlayerId,
    rounds = [],
    currentRound = 0,
    p1TotalScore = 0,
    p2TotalScore = 0,
    p1RoundScore = null,
    p2RoundScore = null,
    phase = 'p1',
    status = 'active',
    winnerId
  } = gameData || {};

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const isMyTurn = (status === 'active' || (isP1 && phase === 'p1') || (isP2 && (phase === 'p2' || phase === 'p2_challenge'))) && (turnPlayerId === userId || (!turnPlayerId && isP1));

  const [scoreSetOpen, setScoreSetOpen] = useState(false);
  const [engineKey, setEngineKey] = useState(0);

  // Remount canvas engine upon turn / round change
  useEffect(() => {
    setEngineKey((prev) => prev + 1);
  }, [phase, currentRound, turnPlayerId]);

  // Round Over Handler (from Canvas Engine)
  const handleRoundOver = useCallback((score) => {
    if (!isMyTurn) return;

    if (phase === 'p1') {
      // Player 1 finished their round -> challenge Player 2 with the score
      onSendGameMessage({
        ...gameData,
        status: 'invited',
        phase: 'p2_challenge',
        p1Score: score,
        p1TotalScore: score,
        p1RoundScore: score,
        p2Score: null,
        p2TotalScore: 0,
        turnPlayerId: player2?.id,
        challengerId: player1?.id
      });
    } else if (phase === 'p2' || phase === 'p2_challenge') {
      // Player 2 finished -> calculate match winner & finish
      const p1S = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      const p2S = score;
      let overallWinner = 'draw';
      if (p2S > p1S) overallWinner = player2?.id;
      else if (p1S > p2S) overallWinner = player1?.id;

      onSendGameMessage({
        ...gameData,
        status: 'finished',
        phase: 'finished',
        p1Score: p1S,
        p2Score: p2S,
        p1TotalScore: p1S,
        p2TotalScore: p2S,
        winnerId: overallWinner,
        turnPlayerId: null
      });
      setScoreSetOpen(true);
    }
  }, [isMyTurn, phase, gameData, p1TotalScore, player1, player2, onSendGameMessage]);

  // Next Round Handler
  const handleNextRound = () => {
    setScoreSetOpen(false);
    onSendGameMessage({
      ...gameData,
      phase: 'p1',
      p1RoundScore: null,
      p2RoundScore: null,
      turnPlayerId: player1?.id
    });
  };

  // Play Again Handler
  const handlePlayAgain = () => {
    onSendGameMessage({
      ...gameData,
      status: 'active',
      rounds: [],
      currentRound: 0,
      p1TotalScore: 0,
      p2TotalScore: 0,
      phase: 'p1',
      p1RoundScore: null,
      p2RoundScore: null,
      winnerId: undefined,
      turnPlayerId: player1?.id
    });
    setScoreSetOpen(false);
  };

  // Status banner text
  const getBannerInfo = () => {
    if (status === 'finished') {
      if (winnerId === 'draw') return { text: '🤝 It is a Draw Match!', color: '#f59e0b' };
      if (winnerId === userId) return { text: '🏆 You Won the Match!', color: '#22c55e' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') {
      return { text: `Round ${currentRound} Finished! Check Score Set.`, color: '#38bdf8' };
    }
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: `🎮 Your Turn - Putt the ball into the cup!`, color: '#22c55e' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is playing...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} pts! Putt to score!`, color: '#22c55e' };
      return { text: `⏳ ${player2?.username || 'Player 2'} is playing...`, color: '#94a3b8' };
    }
    return { text: 'Waiting for game to begin...', color: '#94a3b8' };
  };

  const banner = getBannerInfo();
  const showPlayableCanvas = phase !== 'result' && phase !== 'finished' && isMyTurn;
  const isSpectating = phase !== 'result' && phase !== 'finished' && !isMyTurn;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        maxWidth: 340,
        mx: 'auto',
        p: 1,
        boxSizing: 'border-box',
        userSelect: 'none'
      }}
    >
      {!soloMode && (
        <>
          {/* Top Header Card */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              px: 1.2,
              py: 0.8,
              mb: 1,
              borderRadius: 2.5,
              bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.75)' : 'rgba(241, 245, 249, 0.85)',
              backdropFilter: 'blur(8px)',
              border: '1px solid',
              borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'
            }}
          >
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#22c55e', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#22c55e' }}>
                {p1TotalScore} <span style={{ fontSize: 10, fontWeight: 600 }}>pts</span>
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'center' }}>
              <Chip
                label={`Round ${Math.min(currentRound + 1, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}`}
                size="small"
                sx={{ fontWeight: 800, fontSize: 11, bgcolor: 'action.selected', height: 22 }}
              />
              <Typography
                variant="caption"
                onClick={() => setScoreSetOpen(true)}
                sx={{
                  display: 'block',
                  fontSize: 10,
                  fontWeight: 700,
                  color: 'primary.main',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  mt: 0.2
                }}
              >
                View Scores
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player2?.username || 'Player 2'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2TotalScore} <span style={{ fontSize: 10, fontWeight: 600 }}>pts</span>
              </Typography>
            </Box>
          </Box>

          {/* Status Banner */}
          <Typography
            variant="caption"
            sx={{
              color: banner.color,
              fontWeight: 800,
              textAlign: 'center',
              mb: 1,
              px: 1,
              display: 'block'
            }}
          >
            {banner.text}
          </Typography>
        </>
      )}

      {/* Main Interactive Canvas Engine (When it is your turn) */}
      {showPlayableCanvas && (
        <MiniGolfEngine
          key={`engine-${engineKey}-${phase}-${currentRound}`}
          roundIndex={currentRound}
          isMyTurn={true}
          onRoundOver={handleRoundOver}
          onOpenScoreSet={() => setScoreSetOpen(true)}
          onScoreUpdate={onScoreUpdate}
        />
      )}

      {/* Spectator Screen (When it is opponent's turn) */}
      {isSpectating && (
        <Box
          sx={{
            width: CANVAS_W,
            maxWidth: '100%',
            height: 220,
            borderRadius: 3.5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2.5,
            textAlign: 'center',
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.6)' : 'rgba(241, 245, 249, 0.7)',
            border: '2px dashed',
            borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)',
            boxSizing: 'border-box'
          }}
        >
          <Typography sx={{ fontSize: 36, mb: 1 }}>
            ⛳
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 800, mb: 0.5 }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Putting on the Green!
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2 }}>
            10-second golf clock running... You will putt next!
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setScoreSetOpen(true)}
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
          >
            📊 View Score Set
          </Button>
        </Box>
      )}

      {/* Round Result Summary Screen */}
      {phase === 'result' && (
        <Box
          sx={{
            width: CANVAS_W,
            maxWidth: '100%',
            p: 2.5,
            borderRadius: 3.5,
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.8)' : 'rgba(241, 245, 249, 0.9)',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
            boxSizing: 'border-box',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
            🎉 Round {currentRound} Complete!
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 1.5 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#22c55e', fontWeight: 700 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#22c55e' }}>
                {p1TotalScore} pts
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: 'text.disabled' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 700 }}>
                {player2?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2TotalScore} pts
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            onClick={() => setScoreSetOpen(true)}
            sx={{
              mr: 1,
              fontWeight: 800,
              textTransform: 'none',
              background: 'linear-gradient(135deg, #0284c7, #0369a1)'
            }}
          >
            📊 Score Set
          </Button>

          {status === 'active' && isP1 && (
            <Button
              variant="contained"
              onClick={handleNextRound}
              sx={{
                fontWeight: 800,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #22c55e, #16a34a)'
              }}
            >
              Next Round ▶
            </Button>
          )}

          {status === 'finished' && (
            <Button
              variant="contained"
              onClick={handlePlayAgain}
              sx={{
                fontWeight: 800,
                textTransform: 'none',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)'
              }}
            >
              Play Again 🔄
            </Button>
          )}
        </Box>
      )}

      {/* Score Set Dialog */}
      <GolfScoreSetDialog
        open={scoreSetOpen}
        onClose={() => setScoreSetOpen(false)}
        rounds={rounds}
        p1TotalScore={p1TotalScore}
        p2TotalScore={p2TotalScore}
        player1={player1}
        player2={player2}
        status={status}
        winnerId={winnerId}
        isP1={isP1}
        onNextRound={status === 'active' && phase === 'result' && isP1 ? handleNextRound : null}
        currentRound={currentRound}
      />
    </Box>
  );
};

// ============================================================================
//  Initial Game Data Creator
// ============================================================================
export const miniGolfInitialData = (player1, player2) => ({
  gameType: 'minigolf',
  status: 'active',
  player1,
  player2,
  rounds: [],
  currentRound: 0,
  p1TotalScore: 0,
  p2TotalScore: 0,
  p1Score: null,
  p2Score: null,
  phase: 'p1',
  p1RoundScore: null,
  p2RoundScore: null,
  turnPlayerId: player1?.id,
  challengerId: player1?.id,
  lastMove: null
});