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
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

// ============================================================================
//  COFFEE PONG - REALISTIC TABLE EDITION (2 PLAYERS, 3 ROUNDS x 15 SECONDS)
//  - Orange wood table, white edge lines, 6 red cups in a 3-2-1 triangle,
//    yellow ping pong balls and a peach wall (matches the reference artwork)
//  - Perspective table with depth-sorted cups and ball
//  - Physics is a fixed 60Hz step, so it feels the same on every screen
//  - Trajectory preview uses the SAME integration as the real throw
//  - Cups: a ball that drops inside the mouth scores, a ball that clips the
//    rim or outer wall bounces off with no score
//  - Timer only runs after the instruction card is closed
// ============================================================================

const TOTAL_ROUNDS = 3;
const ROUND_TIME_SECONDS = 15;
const CANVAS_W = 320;
const CANVAS_H = 480;
const CX = CANVAS_W / 2;

// ---------------------------- Table / camera --------------------------------
const TABLE_NEAR_Y = 452; // screen Y of the near edge (z = 0)
const TABLE_FAR_Y = 205; // screen Y of the far edge (z = 1)
const TEE_Z = 0.06; // where the ball sits before a throw

// ---------------------------- Ball / cup geometry ---------------------------
const BALL_RADIUS = 7;
const CUP_H = 32; // cup height (world px at persp = 1)
const CUP_TOP_RX = 20; // outer rim half width
const CUP_BOTTOM_RX = 14; // base half width
const CUP_RIM_RY = 6.5; // outer rim ellipse vertical radius
const CUP_INNER_RX = 17.5; // mouth half width
const CUP_INNER_RY = 5.2; // mouth vertical radius

// ---------------------------- Physics ---------------------------------------
const GRAVITY = 0.3;
const MAX_BOUNCES = 2;
const MIN_DRAG_PX = 12;
const MISS_Z = 1.14;

// Throw tuning
const MIN_VZ = 0.0135; // depth speed at zero power (per frame)
const MAX_VZ = 0.023; // depth speed at full power (per frame)
const AIM_Z = 0.86; // depth where the ball should arrive over the cups
const LATERAL_SPAN = 115; // px of sideways travel for a full-ratio aim

// Cups: 3-2-1 triangle (matches the reference image)
const CUP_LAYOUT = [
  { id: 1, x: CX - 40, z: 0.9 },
  { id: 2, x: CX, z: 0.9 },
  { id: 3, x: CX + 40, z: 0.9 },
  { id: 4, x: CX - 20, z: 0.84 },
  { id: 5, x: CX + 20, z: 0.84 },
  { id: 6, x: CX, z: 0.78 }
];

// ---------------------------- Helpers ---------------------------------------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const tableY = (z) => TABLE_NEAR_Y - z * (TABLE_NEAR_Y - TABLE_FAR_Y);
const persp = (z) => 1.18 - z * 0.5; // size multiplier by depth
const tableHalfWidth = (z) => 96 + (1 - z) * 74; // far 96px, near 170px

const makeCups = () => CUP_LAYOUT.map((c) => ({ id: c.id, x: c.x, z: c.z, hit: false, hitAt: 0 }));

const makeBall = () => ({
  x: CX,
  z: TEE_Z,
  prevZ: TEE_Z,
  h: 0,
  vx: 0,
  vz: 0,
  vh: 0,
  flying: false,
  bounces: 0,
  frames: 0,
  checked: {},
  sunkCupId: null,
  sunkAt: 0
});

// Converts a drag gesture into launch velocities (or null if too small)
const computeThrow = (start, cur) => {
  if (!start || !cur) return null;
  const rawX = cur.x - start.x;
  const rawY = start.y - cur.y; // positive = dragged UP, negative = pulled DOWN
  if (Math.hypot(rawX, rawY) < MIN_DRAG_PX) return null;

  // Slingshot (pull down) and swipe (drag up) both launch toward the cups
  const isPullDown = rawY < 0;
  const aimX = isPullDown ? -rawX : rawX;
  const aimY = Math.abs(rawY);
  if (aimY < 4) return null;

  const pull = Math.hypot(aimX, aimY);
  const power = clamp((pull - MIN_DRAG_PX) / 90, 0, 1);
  const ratio = clamp(aimX / Math.max(aimY, 30), -0.6, 0.6);

  const vz = MIN_VZ + power * (MAX_VZ - MIN_VZ);
  const T = AIM_Z / vz; // frames to reach the cup depth
  const targetH = CUP_H * persp(AIM_Z); // arrive at rim height
  const vh = (targetH + 0.5 * GRAVITY * T * T) / T;
  const vx = (ratio * LATERAL_SPAN) / T;

  return { power, vz, vh, vx };
};

// Same integration as the real flight (no cups) -> dots + landing spot
const previewFlight = (th, startX) => {
  let x = startX;
  let z = TEE_Z;
  let h = 0;
  let vh = th.vh;
  let vx = th.vx;
  let vz = th.vz;
  let bounces = 0;
  const pts = [];
  let land = null;

  for (let f = 0; f < 240; f++) {
    x += vx;
    z += vz;
    h += vh;
    vh -= GRAVITY;

    if (h <= 0 && vh < 0) {
      if (bounces === 0) {
        land = { x, z };
        break;
      }
      break;
    }
    pts.push({ x, y: tableY(z) - Math.max(0, h), z });
    if (z > MISS_Z) break;
  }
  if (!land) land = pts.length ? { x: pts[pts.length - 1].x, z: pts[pts.length - 1].z } : { x: startX, z: TEE_Z };
  return { pts, land };
};

// Sends a throw into a cup: swipe angle picks left/right, swipe length picks
// the row (short = front cup, long = back cups)
const ASSIST_FRAMES = 46; // flight time; high enough to clear the front cups
const aimAtCup = (th, cups) => {
  if (!th) return null;
  const aimX = CX + (th.vx * AIM_Z) / th.vz; // where the swipe was pointing
  const aimZ = 0.78 + th.power * 0.12;
  const dist = (c) => Math.hypot(c.x - aimX, (c.z - aimZ) * 333);
  const cup = cups.filter((c) => !c.hit).sort((a, b) => dist(a) - dist(b))[0];
  if (!cup) return th;

  const n = ASSIST_FRAMES;
  return {
    ...th,
    cup,
    vx: (cup.x - CX) / n,
    vz: (cup.z - TEE_Z) / (n - 0.5),
    vh: (CUP_H * persp(cup.z) + (GRAVITY * n * (n - 1)) / 2) / n
  };
};

// ============================================================================
//  AUDIO
// ============================================================================
class CoffeePongAudioSynthesizer {
  constructor() {
    this.ctx = null;
    this.enabled = true;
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

  tone({ type, from, to = from, dur, vol, delay = 0 }) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    } catch (e) {
      // audio is best-effort
    }
  }

  playThrow() {
    this.tone({ type: 'sine', from: 280, to: 580, dur: 0.1, vol: 0.18 });
  }

  playBounce() {
    this.tone({ type: 'triangle', from: 440, to: 190, dur: 0.07, vol: 0.22 });
  }

  playCupScore() {
    [659.25, 880, 1046.5].forEach((f, i) => {
      this.tone({ type: 'sine', from: f, dur: 0.25, vol: 0.24, delay: i * 0.05 });
    });
  }

  playTick() {
    this.tone({ type: 'sine', from: 850, dur: 0.04, vol: 0.1 });
  }

  playBuzzer() {
    this.tone({ type: 'sawtooth', from: 140, dur: 0.45, vol: 0.28 });
  }
}

const audio = new CoffeePongAudioSynthesizer();

// ============================================================================
//  PHYSICS
// ============================================================================
const resetBall = (s) => {
  s.ball = makeBall();
};

const launchBall = (b, th) => {
  Object.assign(b, makeBall(), { flying: true, vx: th.vx, vz: th.vz, vh: th.vh });
};

const spawnSplash = (s, x, y, p) => {
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 1.5 + Math.random() * 3.2;
    s.particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 2,
      radius: (1.6 + Math.random() * 2.2) * p,
      color: Math.random() > 0.5 ? '#fde68a' : '#f59e0b',
      life: 0.6
    });
  }
};

// One fixed 60Hz simulation step
const physicsStep = (s, now, hooks) => {
  const b = s.ball;

  // Respawn the cups after a clean sweep
  if (s.respawnAt && now >= s.respawnAt) {
    s.respawnAt = 0;
    s.cups = makeCups();
    s.popups.push({ x: CX, y: 185, text: '🔥 ALL CUPS! +200', life: 1.2 });
    hooks.addScore(200);
  }

  if (!b.flying || s.roundOver) return;

  // Ball has dropped into a cup: wait for the sink animation, then reset
  if (b.sunkCupId !== null) {
    if (now - b.sunkAt > 520) resetBall(s);
    return;
  }

  b.prevZ = b.z;
  b.x += b.vx;
  b.z += b.vz;
  b.h += b.vh;
  b.vh -= GRAVITY;
  b.frames += 1;

  // Table contact
  if (b.h <= 0 && b.vh < 0) {
    b.h = 0;
    if (b.bounces < MAX_BOUNCES) {
      b.vh = -b.vh * 0.55;
      b.vz *= 0.92;
      b.vx *= 0.92;
      b.bounces += 1;
      audio.playBounce();
    } else {
      b.vh = 0;
      b.vz *= 0.95;
      b.vx *= 0.95;
    }
  }

  // Cup checks happen when the ball crosses each cup's depth plane
  for (const cup of s.cups) {
    if (cup.hit || b.checked[cup.id]) continue;
    if (!(b.prevZ < cup.z && b.z >= cup.z)) continue;
    b.checked[cup.id] = true;

    const p = persp(cup.z);
    const rimH = CUP_H * p;
    const innerRx = CUP_INNER_RX * p;
    const outerRx = CUP_TOP_RX * p;
    const dx = b.x - cup.x;
    const adx = Math.abs(dx);

    // SINK: inside the mouth, at or below rim height
    if (adx <= innerRx * 0.9 && b.h <= rimH + 4 && b.h >= -2) {
      cup.hit = true;
      cup.hitAt = now;
      b.sunkCupId = cup.id;
      b.sunkAt = now;
      b.x = cup.x;
      b.z = cup.z;
      b.vx = 0;
      b.vz = 0;
      b.vh = 0;

      hooks.addScore(100);
      audio.playCupScore();
      spawnSplash(s, cup.x, tableY(cup.z) - rimH, p);
      s.popups.push({
        x: cup.x,
        y: tableY(cup.z) - rimH - 18,
        text: '🍺 +100',
        life: 0.9
      });

      if (s.cups.every((c) => c.hit)) s.respawnAt = now + 650;
      break;
    }

    // RIM / WALL: touches the rim or outer wall and deflects
    if (adx <= outerRx + BALL_RADIUS * p * 0.8 && b.h >= -2 && b.h <= rimH + 8) {
      const side = dx >= 0 ? 1 : -1;
      b.vx = side * (1.2 + Math.random() * 1.0);
      b.vh = 1.6 + Math.random() * 1.2;
      b.vz = -Math.abs(b.vz) * 0.3;
      audio.playBounce();
    }
  }

  // Miss / out of bounds / rolled to a stop: reset to the tee
  if (b.sunkCupId === null) {
    const outOfBounds =
      b.z > MISS_Z || b.z < -0.08 || Math.abs(b.x - CX) > 170 || b.h < -60 || b.frames > 420;
    const rolledOut = b.bounces >= MAX_BOUNCES && b.h <= 0 && Math.abs(b.vz) < 0.0015;
    if (outOfBounds || rolledOut) resetBall(s);
  }
};

// ============================================================================
//  DRAWING
// ============================================================================
const drawWall = (ctx) => {
  const g = ctx.createLinearGradient(0, 0, 0, TABLE_FAR_Y);
  g.addColorStop(0, '#fdba74');
  g.addColorStop(1, '#fed7aa');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, TABLE_FAR_Y + 2);

  // Soft vignette at the top of the wall
  const v = ctx.createRadialGradient(CX, 60, 40, CX, 60, 220);
  v.addColorStop(0, 'rgba(255,247,237,0.35)');
  v.addColorStop(1, 'rgba(154,52,18,0.12)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, CANVAS_W, TABLE_FAR_Y + 2);
};

const drawTable = (ctx) => {
  // Table thickness / apron (front edge)
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, TABLE_NEAR_Y, CANVAS_W, CANVAS_H - TABLE_NEAR_Y);
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(0, TABLE_NEAR_Y, CANVAS_W, 6);

  // Top surface (trapezoid)
  const surf = ctx.createLinearGradient(0, TABLE_FAR_Y, 0, TABLE_NEAR_Y);
  surf.addColorStop(0, '#fb923c');
  surf.addColorStop(0.6, '#f97316');
  surf.addColorStop(1, '#ea580c');
  ctx.fillStyle = surf;
  ctx.beginPath();
  ctx.moveTo(CX - 96, TABLE_FAR_Y);
  ctx.lineTo(CX + 96, TABLE_FAR_Y);
  ctx.lineTo(CX + 170, TABLE_NEAR_Y);
  ctx.lineTo(CX - 170, TABLE_NEAR_Y);
  ctx.closePath();
  ctx.fill();

  // Wood grain (deterministic so it doesn't shimmer)
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 16; i++) {
    const z = i / 15;
    const y = tableY(z);
    const hw = tableHalfWidth(z);
    ctx.strokeStyle = `rgba(124, 45, 18, ${0.1 + (i % 3) * 0.03})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CX - hw, y + Math.sin(i * 1.7) * 1.2);
    ctx.quadraticCurveTo(CX, y + Math.cos(i * 2.3) * 2.2, CX + hw, y - Math.sin(i * 0.9) * 1.2);
    ctx.stroke();
  }
  // Soft spotlight over the cup area
  const spot = ctx.createRadialGradient(CX, tableY(0.85), 10, CX, tableY(0.85), 160);
  spot.addColorStop(0, 'rgba(255, 237, 213, 0.28)');
  spot.addColorStop(1, 'rgba(255, 237, 213, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.restore();

  // White edge lines
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(CX - 96, TABLE_FAR_Y);
  ctx.lineTo(CX - 170, TABLE_NEAR_Y);
  ctx.moveTo(CX + 96, TABLE_FAR_Y);
  ctx.lineTo(CX + 170, TABLE_NEAR_Y);
  ctx.moveTo(CX - 96, TABLE_FAR_Y + 1);
  ctx.lineTo(CX + 96, TABLE_FAR_Y + 1);
  ctx.stroke();

  // Near-edge highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, TABLE_NEAR_Y - 2);
  ctx.lineTo(CANVAS_W, TABLE_NEAR_Y - 2);
  ctx.stroke();

  // Tee marker
  const ty = tableY(TEE_Z);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(CX, ty + 1, 13, 4, 0, 0, Math.PI * 2);
  ctx.stroke();
};

const drawCup = (ctx, cup, now) => {
  let alpha = 1;
  let angle = 0;
  if (cup.hit) {
    const age = now - cup.hitAt;
    if (age > 700) return;
    angle = Math.sin(age * 0.035) * 0.12 * Math.exp(-age / 220);
    alpha = age > 420 ? Math.max(0, 1 - (age - 420) / 280) : 1;
  }

  const p = persp(cup.z);
  const baseY = tableY(cup.z);
  const H = CUP_H * p;
  const TOP = CUP_TOP_RX * p;
  const BOT = CUP_BOTTOM_RX * p;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cup.x, baseY);
  if (angle) ctx.rotate(angle);

  // Contact shadow on the table
  ctx.fillStyle = 'rgba(67, 20, 7, 0.4)';
  ctx.beginPath();
  ctx.ellipse(2 * p, 1, BOT * 1.25, 4.5 * p, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cup body (slight taper, plastic sheen)
  const bodyG = ctx.createLinearGradient(-TOP, 0, TOP, 0);
  bodyG.addColorStop(0, '#7f1d1d');
  bodyG.addColorStop(0.22, '#dc2626');
  bodyG.addColorStop(0.42, '#fb7185');
  bodyG.addColorStop(0.52, '#f87171');
  bodyG.addColorStop(0.72, '#dc2626');
  bodyG.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.moveTo(-TOP, -H);
  ctx.lineTo(TOP, -H);
  ctx.lineTo(BOT, 0);
  ctx.lineTo(-BOT, 0);
  ctx.closePath();
  ctx.fill();

  // Base ellipse
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.ellipse(0, 0, BOT, 3.5 * p, 0, 0, Math.PI * 2);
  ctx.fill();

  // White rim
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.ellipse(0, -H, TOP, CUP_RIM_RY * p, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth (dark interior)
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.ellipse(0, -H, CUP_INNER_RX * p, CUP_INNER_RY * p, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
};

const drawBallSphere = (ctx, x, y, r) => {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#fefce8');
  g.addColorStop(0.35, '#fde047');
  g.addColorStop(0.8, '#eab308');
  g.addColorStop(1, '#a16207');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
};

const drawBall = (ctx, s, now) => {
  const b = s.ball;

  // Sinking into a cup: clip below the front lip so it looks like it drops in
  if (b.sunkCupId !== null) {
    const cup = s.cups.find((c) => c.id === b.sunkCupId);
    if (cup) {
      const p = persp(cup.z);
      const mouthY = tableY(cup.z) - CUP_H * p;
      const k = clamp((now - b.sunkAt) / 380, 0, 1);
      const r = BALL_RADIUS * p * (1 - 0.3 * k);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, CANVAS_W, mouthY + CUP_RIM_RY * p);
      ctx.clip();
      drawBallSphere(ctx, cup.x, mouthY + k * 16 * p, r);
      ctx.restore();
    }
    return;
  }

  // Idle on the tee (follows the slingshot drag)
  if (!b.flying) {
    const dragging = s.drag && s.dragNow && !s.roundOver && !s.instructionOpen;
    const offX = dragging ? clamp((s.dragNow.x - s.drag.x) * 0.28, -22, 22) : 0;
    const offY = dragging ? clamp((s.dragNow.y - s.drag.y) * 0.28, -22, 26) : 0;
    const x = CX + offX;
    const y = tableY(TEE_Z) + offY;
    const r = BALL_RADIUS * persp(TEE_Z);

    ctx.fillStyle = 'rgba(67, 20, 7, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, tableY(TEE_Z) + 2, r * 1.2, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    if (dragging && (offX || offY)) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(CX, tableY(TEE_Z));
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawBallSphere(ctx, x, y, r);

    ctx.strokeStyle = dragging ? 'rgba(250, 204, 21, 0.9)' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = dragging ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.arc(x, y, r + (dragging ? 5 : 3.5), 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  // In flight
  const r = BALL_RADIUS * persp(b.z);
  const groundY = tableY(b.z);
  const y = groundY - Math.max(0, b.h);
  const shadowA = Math.max(0.1, 0.45 - (Math.max(0, b.h) / 100) * 0.3);
  ctx.fillStyle = `rgba(67, 20, 7, ${shadowA})`;
  ctx.beginPath();
  ctx.ellipse(b.x, groundY + 2, r * 1.2, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBallSphere(ctx, b.x, y, r);
};

const drawAim = (ctx, s) => {
  if (s.ball.flying || s.roundOver || s.instructionOpen) return;

  const teeY = tableY(TEE_Z);
  if (!s.drag || !s.dragNow) {
    // Idle hint
    const pulse = Math.sin(performance.now() * 0.007) * 3;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(CX, teeY - 24);
    ctx.lineTo(CX, teeY - 56 + pulse);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(CX - 5, teeY - 47 + pulse);
    ctx.lineTo(CX, teeY - 56 + pulse);
    ctx.lineTo(CX + 5, teeY - 47 + pulse);
    ctx.stroke();
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Swipe UP to toss 🎯', CX, teeY - 64 + pulse);
    ctx.restore();
    return;
  }

  const th = aimAtCup(computeThrow(s.drag, s.dragNow), s.cups);
  ctx.save();
  if (!th) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Drag UP, then release 🎯', CX, teeY - 60);
    ctx.restore();
    return;
  }

  // Trajectory dots
  const path = previewFlight(th, s.ball.x);
  path.pts.forEach((pt, i) => {
    if (i % 3 !== 2 || (th.cup && pt.z > th.cup.z)) return;
    const t = i / path.pts.length;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + t * 0.5})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(2, persp(pt.z) * 2.6), 0, Math.PI * 2);
    ctx.fill();
  });

  // Landing reticle
  const land = th.cup || path.land;
  const lz = clamp(land.z, 0, 1.1);
  const rs = persp(lz);
  const ry = tableY(lz) - (th.cup ? CUP_H * rs : 0); // ring sits on the cup mouth
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(land.x, ry, 15 * rs, 6 * rs, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
  ctx.fill();

  // Power bar (left side)
  const barX = 14;
  const barTop = 300;
  const barH = 90;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(barX, barTop, 8, barH);
  const barGrad = ctx.createLinearGradient(0, barTop + barH, 0, barTop);
  barGrad.addColorStop(0, '#22c55e');
  barGrad.addColorStop(0.6, '#facc15');
  barGrad.addColorStop(1, '#ef4444');
  ctx.fillStyle = barGrad;
  ctx.fillRect(barX, barTop + barH * (1 - th.power), 8, barH * th.power);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = 'bold 8px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POWER', barX - 2, barTop - 5);
  ctx.restore();
};

const drawEffects = (ctx, s) => {
  s.particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / 0.6);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  s.popups.forEach((pop) => {
    ctx.save();
    ctx.font = '900 18px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.max(0, Math.min(1, pop.life));
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  });
};

const drawHUD = (ctx, s, roundIndex, bestScore) => {
  ctx.save();

  // Round pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
  ctx.beginPath();
  ctx.roundRect(CX - 60, 14, 120, 18, 9);
  ctx.fill();
  ctx.font = '900 11px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(`Round ${roundIndex + 1} / ${TOTAL_ROUNDS}`, CX, 27);

  // Best score
  ctx.font = '900 13px sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 4;
  ctx.fillText(`Best: ${Math.max(bestScore, s.score)}`, CX, 48);
  ctx.shadowBlur = 0;

  // Shot clock
  const bg = s.timeLeft <= 4 ? '#ef4444' : s.timeLeft <= 8 ? '#f59e0b' : '#3b82f6';
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(CX - 44, 56, 88, 24, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 13px sans-serif';
  ctx.fillText(s.instructionOpen ? '⏱️ READY' : `⏱️ ${s.timeLeft}s`, CX, 72);

  // Footer: cups sunk + score
  const sunkCount = s.cups.filter((c) => c.hit).length;
  ctx.font = '900 14px sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 4;
  ctx.fillText(`🍺 Cups: ${sunkCount}/6  •  ⭐ ${s.score} pts`, CX, CANVAS_H - 14);
  ctx.shadowBlur = 0;

  ctx.restore();
};

const drawScene = (ctx, s, now, roundIndex, bestScore) => {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawWall(ctx);
  drawTable(ctx);

  // Depth-sort cups and ball: farther objects (larger z) first.
  // A ball high above the table is drawn in front of everything.
  const b = s.ball;
  const ballKey = b.h > CUP_H * 0.9 ? -1 : b.z;
  const items = s.cups.map((c) => ({ key: c.z, draw: () => drawCup(ctx, c, now) }));
  items.push({ key: ballKey, draw: () => drawBall(ctx, s, now) });
  items.sort((a, bb) => bb.key - a.key);
  items.forEach((it) => it.draw());

  drawAim(ctx, s);
  drawEffects(ctx, s);
  drawHUD(ctx, s, roundIndex, bestScore);
};

// ============================================================================
//  CANVAS ENGINE (one effect owns the timer, input and render loop)
// ============================================================================
const CoffeePongEngine = ({
  roundIndex = 0,
  bestScore = 0,
  isInstructionOpen = false,
  onRoundOver,
  onOpenScoreSet,
  onOpenInstructions,
  onScoreUpdate
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME_SECONDS);
  const [isRoundOver, setIsRoundOver] = useState(false);

  // Latest props, read inside the loop without restarting it
  const onRoundOverRef = useRef(onRoundOver);
  const onScoreUpdateRef = useRef(onScoreUpdate);
  const bestScoreRef = useRef(bestScore);
  const instructionRef = useRef(isInstructionOpen);
  useEffect(() => {
    onRoundOverRef.current = onRoundOver;
  }, [onRoundOver]);
  useEffect(() => {
    onScoreUpdateRef.current = onScoreUpdate;
  }, [onScoreUpdate]);
  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);
  useEffect(() => {
    instructionRef.current = isInstructionOpen;
  }, [isInstructionOpen]);

  // Broadcast live score to parent and window
  useEffect(() => {
    if (onScoreUpdateRef.current) onScoreUpdateRef.current(score);
    window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score } }));
  }, [score]);

  // Game state, input, timer and render loop for this round
  useEffect(() => {
    const canvas = canvasRef.current;
    const el = containerRef.current;
    if (!canvas || !el) return undefined;
    const ctx = canvas.getContext('2d');
    canvas.style.touchAction = 'none';

    const s = {
      score: 0,
      timeLeft: ROUND_TIME_SECONDS,
      roundOver: false,
      roundOverAt: 0,
      roundReported: false,
      instructionOpen: false,
      ball: makeBall(),
      cups: makeCups(),
      particles: [],
      popups: [],
      drag: null,
      dragNow: null,
      respawnAt: 0,
      physAcc: 0
    };

    const hooks = {
      addScore: (pts) => {
        s.score += pts;
        setScore(s.score);
      }
    };

    setScore(0);
    setTimeLeft(ROUND_TIME_SECONDS);
    setIsRoundOver(false);

    // ---- Input -------------------------------------------------------------
    let activeId = null;

    const toCanvas = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect || !rect.width || !rect.height) return null;
      return {
        x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
        y: ((e.clientY - rect.top) / rect.height) * CANVAS_H
      };
    };

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (s.roundOver || s.ball.flying || instructionRef.current) return;
      if (activeId !== null) return;
      const p = toCanvas(e);
      if (!p || p.y < 70) return;
      if (e.cancelable) e.preventDefault();
      audio.init();
      activeId = e.pointerId;
      el.style.cursor = 'grabbing';
      try {
        canvas.setPointerCapture?.(e.pointerId);
      } catch (_) {}
      s.drag = p;
      s.dragNow = p;
    };

    const onMove = (e) => {
      if (activeId === null || e.pointerId !== activeId) return;
      const p = toCanvas(e);
      if (!p) return;
      if (e.cancelable) e.preventDefault();
      s.dragNow = p;
    };

    const release = (e, shouldThrow) => {
      if (activeId === null || (e && e.pointerId !== undefined && e.pointerId !== activeId)) return;
      const pid = activeId;
      activeId = null;
      el.style.cursor = 'grab';
      try {
        if (canvas.hasPointerCapture?.(pid)) canvas.releasePointerCapture(pid);
      } catch (_) {}

      const th =
        shouldThrow && !s.roundOver && !s.ball.flying && !instructionRef.current
          ? aimAtCup(computeThrow(s.drag, s.dragNow), s.cups)
          : null;
      s.drag = null;
      s.dragNow = null;
      if (!th) return;

      launchBall(s.ball, th);
      audio.playThrow();
    };

    const onUp = (e) => {
      if (activeId === null || e.pointerId !== activeId) return;
      const p = toCanvas(e);
      if (p && s.drag) s.dragNow = p;
      release(e, true);
    };

    const onCancel = (e) => release(e, false);

    const onLostCapture = () => {
      if (activeId !== null) {
        activeId = null;
        s.drag = null;
        s.dragNow = null;
        el.style.cursor = 'grab';
      }
    };

    const onBlur = () => {
      activeId = null;
      s.drag = null;
      s.dragNow = null;
      el.style.cursor = 'grab';
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('lostpointercapture', onLostCapture);
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onBlur);

    // ---- Countdown (paused while instructions are open) --------------------
    const timer = setInterval(() => {
      if (instructionRef.current || s.roundOver) return;
      s.timeLeft = Math.max(0, s.timeLeft - 1);
      setTimeLeft(s.timeLeft);
      if (s.timeLeft > 0 && s.timeLeft <= 4) audio.playTick();
      if (s.timeLeft <= 0) {
        s.roundOver = true;
        s.roundOverAt = performance.now();
        setIsRoundOver(true);
        audio.playBuzzer();
      }
    }, 1000);

    // ---- Main loop ---------------------------------------------------------
    let raf = 0;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      s.instructionOpen = instructionRef.current;

      s.physAcc += dt;
      let steps = 0;
      while (s.physAcc >= 1 / 60 && steps < 5) {
        s.physAcc -= 1 / 60;
        steps += 1;
        physicsStep(s, now, hooks);
      }

      // Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life -= dt;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      // Popups
      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y -= 25 * dt;
        pop.life -= dt;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      // Report round result once, a moment after time runs out
      if (s.roundOver && !s.roundReported && now - s.roundOverAt > 1000) {
        s.roundReported = true;
        if (onRoundOverRef.current) onRoundOverRef.current(s.score);
      }

      drawScene(ctx, s, now, roundIndex, bestScoreRef.current);
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('lostpointercapture', onLostCapture);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onBlur);
    };
  }, [roundIndex]);

  const toggleSound = (e) => {
    e?.stopPropagation();
    const next = !soundOn;
    setSoundOn(next);
    audio.enabled = next;
  };

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: CANVAS_W,
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 16px 44px rgba(0,0,0,0.45)',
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

      {/* Floating controls */}
      <Box
        sx={{
          position: 'absolute',
          top: 10,
          left: 10,
          right: 10,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 10
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.5, pointerEvents: 'auto' }}>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenInstructions) onOpenInstructions();
            }}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.75)',
              color: '#fdba74',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' }
            }}
          >
            <HelpOutlineIcon fontSize="small" />
          </IconButton>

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
              bgcolor: 'rgba(124, 45, 18, 0.85)',
              color: '#fed7aa',
              border: '1px solid rgba(251, 146, 60, 0.5)',
              textTransform: 'none',
              '&:hover': { bgcolor: 'rgba(124, 45, 18, 0.98)' }
            }}
          >
            📊 Scores
          </Button>
        </Box>
      </Box>

      {isRoundOver && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'rgba(124, 45, 18, 0.92)',
            border: '2px solid #fdba74',
            borderRadius: 3,
            px: 2.8,
            py: 1.2,
            textAlign: 'center',
            backdropFilter: 'blur(6px)',
            whiteSpace: 'nowrap'
          }}
        >
          <Typography sx={{ color: '#fdba74', fontWeight: 900, fontSize: 16 }}>
            ⏱️ 15s TIME UP!
          </Typography>
          <Typography sx={{ color: '#fef08a', fontWeight: 800, fontSize: 13 }}>
            Round Score: {score} pts
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
//  HOW TO PLAY DIALOG (pauses the countdown while open)
// ============================================================================
const CoffeePongInstructionDialog = ({ open, onClose }) => {
  const rows = [
    { icon: '👆', title: 'Swipe UP or Pull DOWN', body: 'Drag up, or pull back like a slingshot. Length sets power, angle sets direction.', color: '#fdba74' },
    { icon: '🍺', title: 'Sink Cups = 100 Pts', body: 'Drop the ball into a red cup mouth. Sink all 6 for a +200 bonus!', color: '#fb923c' },
    { icon: '⏱️', title: '15-Second Shot Clock', body: 'The timer only starts after you close this card.', color: '#4ade80' }
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      sx={{ zIndex: 1500 }}
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          p: 1,
          background: 'linear-gradient(145deg, #7c2d12 0%, #9a3412 100%)',
          border: '1.5px solid rgba(251, 146, 60, 0.5)',
          color: '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 20, color: '#fed7aa' }}>
        🍺 How To Play Coffee Pong
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, my: 1 }}>
          {rows.map((r) => (
            <Box
              key={r.title}
              sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.2, bgcolor: 'rgba(255,255,255,0.08)', borderRadius: 2 }}
            >
              <Typography sx={{ fontSize: 26 }}>{r.icon}</Typography>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 13, color: r.color }}>{r.title}</Typography>
                <Typography sx={{ fontSize: 11, color: '#fed7aa' }}>{r.body}</Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Button
          fullWidth
          variant="contained"
          onClick={onClose}
          sx={{
            mt: 1.5,
            py: 1.2,
            fontWeight: 900,
            fontSize: 14,
            borderRadius: 2.5,
            background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
            boxShadow: '0 8px 24px rgba(234, 88, 12, 0.4)',
            textTransform: 'none'
          }}
        >
          START TOSSING! ▶
        </Button>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  SCORE SET DIALOG
// ============================================================================
const CoffeePongScoreSetDialog = ({
  open,
  onClose,
  rounds = [],
  p1TotalScore = 0,
  p2TotalScore = 0,
  player1,
  player2,
  status,
  winnerId,
  onNextRound
}) => {
  const isFinished = status === 'finished';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth sx={{ zIndex: 1500 }} PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 19 }}>
        🍺 Coffee Pong - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2, p: 1.8, bgcolor: 'action.hover', borderRadius: 2.5 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800, display: 'block' }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#3b82f6' }}>
              {p1TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Points</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.disabled' }}>VS</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#ea580c', fontWeight: 800, display: 'block' }}>
              {player2?.username || 'Player 2'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#ea580c' }}>
              {p2TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Points</Typography>
          </Box>
        </Box>

        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2.5, mb: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'action.selected' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11 }}>Round (15s)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#3b82f6' }}>
                  {player1?.username || 'P1'}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#ea580c' }}>
                  {player2?.username || 'P2'}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: 11 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[1, 2, 3].map((rNum) => {
                const rData = rounds[rNum - 1];
                let roundWinner = null;
                if (rData) {
                  if (rData.p1Score > rData.p2Score) roundWinner = player1?.username;
                  else if (rData.p2Score > rData.p1Score) roundWinner = player2?.username;
                  else roundWinner = 'Tie';
                }
                return (
                  <TableRow key={rNum} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 700 }}>Round {rNum}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{rData ? rData.p1Score : '-'}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{rData ? rData.p2Score : '-'}</TableCell>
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

        {isFinished && (
          <Box sx={{ textAlign: 'center', p: 1.8, bgcolor: 'success.light', color: 'success.contrastText', borderRadius: 2.5, mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {winnerId === 'draw'
                ? '🤝 It is a Tie Match!'
                : `🏆 ${winnerId === player1?.id ? player1?.username : player2?.username} Wins the Match!`}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose} sx={{ fontWeight: 700 }}>Close</Button>
          {!isFinished && onNextRound && (
            <Button variant="contained" onClick={onNextRound} sx={{ fontWeight: 800, bgcolor: '#ea580c' }}>
              Next Round ▶
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN GAME COMPONENT
// ============================================================================
export const CoffeePongGame = ({
  gameData,
  userId,
  onSendGameMessage,
  isDarkTheme,
  isInstructionOpen = false,
  soloMode = false,
  onScoreUpdate
}) => {
  const {
    player1,
    player2,
    turnPlayerId,
    rounds = [],
    currentRound = 0,
    p1TotalScore = 0,
    p2TotalScore = 0,
    phase = 'p1',
    status = 'active',
    winnerId
  } = gameData || {};

  const uidStr = userId != null ? String(userId) : '';
  const isP1 = Boolean(uidStr && player1?.id != null && uidStr === String(player1.id));
  const isP2 = Boolean(uidStr && player2?.id != null && uidStr === String(player2.id));
  const isMyTurn =
    (status === 'active' || (isP1 && phase === 'p1') || (isP2 && (phase === 'p2' || phase === 'p2_challenge'))) &&
    ((turnPlayerId != null && uidStr === String(turnPlayerId)) || (!turnPlayerId && isP1));

  const [scoreSetOpen, setScoreSetOpen] = useState(false);
  const [internalInstructionsOpen, setInternalInstructionsOpen] = useState(false);

  // First turn: show instructions once per user
  useEffect(() => {
    if (isMyTurn && !isInstructionOpen) {
      try {
        const key = `juicy_coffeepong_seen_${userId}`;
        if (!localStorage.getItem(key)) setInternalInstructionsOpen(true);
      } catch (_) {}
    }
  }, [isMyTurn, isInstructionOpen, userId]);

  const handleCloseInternalInstructions = () => {
    try {
      localStorage.setItem(`juicy_coffeepong_seen_${userId}`, '1');
    } catch (_) {}
    setInternalInstructionsOpen(false);
  };

  const effectiveInstructionOpen = Boolean(isInstructionOpen || internalInstructionsOpen);

  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // Round finished: record the result and move the match forward
  const handleRoundOver = useCallback(
    (score) => {
      const current = gameDataRef.current || {};
      const curPhase = current.phase || phase;

      if (curPhase === 'p1') {
        if (soloMode) setScoreSetOpen(false);
        onSendGameMessage({
          ...current,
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
      } else if (curPhase === 'p2' || curPhase === 'p2_challenge') {
        const p1S = current?.p1Score ?? current?.p1TotalScore ?? p1TotalScore ?? 0;
        const p2S = score;
        let overallWinner = 'draw';
        if (p2S > p1S) overallWinner = player2?.id;
        else if (p1S > p2S) overallWinner = player1?.id;

        onSendGameMessage({
          ...current,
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
    },
    [phase, p1TotalScore, player1, player2, onSendGameMessage, soloMode]
  );

  const handleNextRound = () => {
    setScoreSetOpen(false);
    onSendGameMessage({
      ...gameDataRef.current,
      phase: 'p1',
      p1RoundScore: null,
      p2RoundScore: null,
      turnPlayerId: player1?.id
    });
  };

  const handlePlayAgain = () => {
    onSendGameMessage({
      ...gameDataRef.current,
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

  const getBannerInfo = () => {
    if (status === 'finished') {
      if (winnerId === 'draw') return { text: '🤝 It is a Draw Match!', color: '#f59e0b' };
      if (winnerId === userId) return { text: '🏆 You Won the Match!', color: '#ea580c' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') {
      return { text: `Round ${currentRound} Complete! Check Score Set.`, color: '#fb923c' };
    }
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: '🎮 Your Turn - 15s to Sink as Many Cups as You Can!', color: '#ea580c' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is playing...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} pts! 15s Shot Clock!`, color: '#ea580c' };
      return { text: `⏳ ${player2?.username || 'Player 2'} is playing...`, color: '#94a3b8' };
    }
    return { text: 'Waiting for match to begin...', color: '#94a3b8' };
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
        maxWidth: 350,
        mx: 'auto',
        p: 1,
        boxSizing: 'border-box',
        userSelect: 'none',
        touchAction: 'none'
      }}
    >
      {!soloMode && (
        <>
          {/* Scoreboard header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              px: 1.4,
              py: 0.9,
              mb: 1,
              borderRadius: 3,
              bgcolor: isDarkTheme ? 'rgba(67, 20, 7, 0.85)' : 'rgba(255, 237, 213, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid',
              borderColor: isDarkTheme ? 'rgba(251, 146, 60, 0.3)' : 'rgba(234, 88, 12, 0.2)'
            }}
          >
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#3b82f6' }}>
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
                  mt: 0.3
                }}
              >
                View Scores
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ color: '#ea580c', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player2?.username || 'Player 2'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#ea580c' }}>
                {p2TotalScore} <span style={{ fontSize: 10, fontWeight: 600 }}>pts</span>
              </Typography>
            </Box>
          </Box>

          <Typography
            variant="caption"
            sx={{ color: banner.color, fontWeight: 800, textAlign: 'center', mb: 1, px: 1, display: 'block' }}
          >
            {banner.text}
          </Typography>
        </>
      )}

      {showPlayableCanvas && (
        <CoffeePongEngine
          key={`coffeepong-canvas-r${currentRound}-${phase}`}
          roundIndex={currentRound}
          isInstructionOpen={effectiveInstructionOpen}
          bestScore={Math.max(p1TotalScore, p2TotalScore, 2739)}
          onRoundOver={handleRoundOver}
          onOpenScoreSet={() => setScoreSetOpen(true)}
          onOpenInstructions={() => setInternalInstructionsOpen(true)}
          onScoreUpdate={onScoreUpdate}
        />
      )}

      {isSpectating && (
        <Box
          sx={{
            width: '100%',
            maxWidth: CANVAS_W,
            height: 240,
            borderRadius: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            textAlign: 'center',
            bgcolor: isDarkTheme ? 'rgba(67, 20, 7, 0.7)' : 'rgba(255, 237, 213, 0.85)',
            border: '2px dashed',
            borderColor: isDarkTheme ? 'rgba(251, 146, 60, 0.35)' : 'rgba(234, 88, 12, 0.3)'
          }}
        >
          <Box sx={{ fontSize: 48, mb: 1.5, animation: 'bounce 1.5s infinite ease-in-out' }}>🍺</Box>
          <Typography variant="body2" sx={{ fontWeight: 900, mb: 0.5 }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Sinking Cups!
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2 }}>
            15-second shot clock running... You will throw next!
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setScoreSetOpen(true)}
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2.5 }}
          >
            📊 View Score Set
          </Button>
        </Box>
      )}

      {(phase === 'result' || phase === 'finished') && (
        <Box
          sx={{
            width: '100%',
            maxWidth: CANVAS_W,
            p: 2.8,
            borderRadius: 4,
            bgcolor: isDarkTheme ? 'rgba(67, 20, 7, 0.9)' : 'rgba(255, 237, 213, 0.97)',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
            {status === 'finished' ? '🏁 Match Over!' : `🎉 Round ${currentRound} Complete!`}
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#3b82f6' }}>
                {p1TotalScore} pts
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: 'text.disabled', alignSelf: 'center' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#ea580c', fontWeight: 800 }}>
                {player2?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#ea580c' }}>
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
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #f97316, #ea580c)'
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
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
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
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #f59e0b, #d97706)'
              }}
            >
              Play Again 🔄
            </Button>
          )}
        </Box>
      )}

      <CoffeePongInstructionDialog open={internalInstructionsOpen} onClose={handleCloseInternalInstructions} />

      <CoffeePongScoreSetDialog
        open={scoreSetOpen}
        onClose={() => setScoreSetOpen(false)}
        rounds={rounds}
        p1TotalScore={p1TotalScore}
        p2TotalScore={p2TotalScore}
        player1={player1}
        player2={player2}
        status={status}
        winnerId={winnerId}
        onNextRound={status === 'active' && phase === 'result' && isP1 ? handleNextRound : null}
      />
    </Box>
  );
};

// ============================================================================
//  Initial Game Data Creator
// ============================================================================
export const beerPongInitialData = (player1, player2) => ({
  gameType: 'beerpong',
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