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
//  FALLING BOXES - PREMIUM RETRO ARCADE GRAVITY STACKER
//  - Fully redesigned with lush mountain/sky parallax art & juicy physics
//  - Solves mid-game auto-restart bug by decoupling render loops from parent props
//  - Tower spring-wobble physics when landing off-center
//  - Screen shake & shockwave ring on PERFECT! center placements
//  - Dust plumes, wood chip particles, and floating combo notifications
//  - Responsive canvas layout (fits mobile chat bubbles & full GameArena3D)
//  - Turn-based 2-Player Challenge: Player 1 sets score -> Player 2 beats it!
// ============================================================================

const TOTAL_ROUNDS = 3;
const CANVAS_W = 320;
const CANVAS_H = 500;
const BOX_W = 92;
const BOX_H = 34;
const GROUND_H = 52;
const GROUND_Y = CANVAS_H - GROUND_H;

// --- Sound Synthesizer via Web Audio API ---
class WebAudioEffects {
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
  playDrop() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.1);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (e) {}
  }
  playLand() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    } catch (e) {}
  }
  playPerfect(streak = 1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const baseFreq = 523.25 * Math.pow(1.12, Math.min(streak - 1, 5));
      [baseFreq, baseFreq * 1.25, baseFreq * 1.5].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.05);
        gain.gain.setValueAtTime(0.2, t + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.05);
        osc.stop(t + idx * 0.05 + 0.22);
      });
    } catch (e) {}
  }
  playFall() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(360, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.5);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    } catch (e) {}
  }
}

const audioFX = new WebAudioEffects();

// ============================================================================
//  DRAWING HELPERS: 3D CRATES, CRANE, SKYLINE & MOUNTAIN PARALLAX
// ============================================================================

// High-Definition Wooden Cargo Crate with Corner Brackets & Rivets
function drawDetailedCrate(ctx, x, y, w, h, isBase = false) {
  ctx.save();

  // 1. Drop shadow below crate
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(x + 2, y + h - 2, w - 4, 4);

  // 2. Main Warm Wood Gradient
  const woodGrad = ctx.createLinearGradient(x, y, x, y + h);
  if (isBase) {
    woodGrad.addColorStop(0, '#78350f');
    woodGrad.addColorStop(0.3, '#92400e');
    woodGrad.addColorStop(0.8, '#451a03');
    woodGrad.addColorStop(1, '#290e02');
  } else {
    woodGrad.addColorStop(0, '#f59e0b'); // Golden amber highlight
    woodGrad.addColorStop(0.2, '#d97706');
    woodGrad.addColorStop(0.75, '#b45309');
    woodGrad.addColorStop(1, '#78350f'); // Deep shadow
  }
  ctx.fillStyle = woodGrad;

  // Rounded outer crate
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();

  // 3. Top Specular Highlight Bevel
  ctx.fillStyle = 'rgba(254, 243, 199, 0.5)';
  ctx.fillRect(x + 3, y + 2, Math.max(w - 6, 0), 2.5);

  // Bottom Shadow Inset
  ctx.fillStyle = 'rgba(30, 10, 0, 0.45)';
  ctx.fillRect(x + 3, y + h - 5, Math.max(w - 6, 0), 3);

  // 4. Center Metal Cross Straps / Diagonal Reinforcement
  ctx.strokeStyle = 'rgba(69, 26, 3, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 5);
  ctx.lineTo(x + w - 10, y + h - 5);
  ctx.moveTo(x + w - 10, y + 5);
  ctx.lineTo(x + 10, y + h - 5);
  ctx.stroke();

  // Horizontal plank division lines
  ctx.strokeStyle = 'rgba(69, 26, 3, 0.55)';
  ctx.lineWidth = 1.2;
  const hLine1 = y + Math.floor(h * 0.33);
  const hLine2 = y + Math.floor(h * 0.66);
  ctx.beginPath();
  ctx.moveTo(x + 4, hLine1);
  ctx.lineTo(x + w - 4, hLine1);
  ctx.moveTo(x + 4, hLine2);
  ctx.lineTo(x + w - 4, hLine2);
  ctx.stroke();

  // 5. Reinforced Brass Corner Brackets
  const bracketW = 12;
  const bracketH = 8;
  const bracketGrad = ctx.createLinearGradient(x, y, x, y + h);
  bracketGrad.addColorStop(0, '#fef08a');
  bracketGrad.addColorStop(0.5, '#eab308');
  bracketGrad.addColorStop(1, '#a16207');
  ctx.fillStyle = bracketGrad;

  // Top-left bracket
  ctx.fillRect(x, y, bracketW, 3);
  ctx.fillRect(x, y, 3, bracketH);
  // Top-right bracket
  ctx.fillRect(x + w - bracketW, y, bracketW, 3);
  ctx.fillRect(x + w - 3, y, 3, bracketH);
  // Bottom-left bracket
  ctx.fillRect(x, y + h - 3, bracketW, 3);
  ctx.fillRect(x, y + h - bracketH, 3, bracketH);
  // Bottom-right bracket
  ctx.fillRect(x + w - bracketW, y + h - 3, bracketW, 3);
  ctx.fillRect(x + w - 3, y + h - bracketH, 3, bracketH);

  // 6. Corner Rivet Dots
  const rivetPositions = [
    [x + 4, y + 4],
    [x + w - 5, y + 4],
    [x + 4, y + h - 5],
    [x + w - 5, y + h - 5]
  ];
  rivetPositions.forEach(([rx, ry]) => {
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(rx - 0.5, ry - 0.5, 0.7, 0, Math.PI * 2);
    ctx.fill();
  });

  // 7. Outer Dark Crisp Border
  ctx.strokeStyle = '#290e02';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.stroke();

  ctx.restore();
}

// Heavy Industrial Crane Hanger with Cable & Hydraulic Clamp
function drawCraneHanger(ctx, boxX, boxY, boxW) {
  ctx.save();
  const centerX = boxX + boxW / 2;

  // 1. Suspension Steel Cable with metallic shine
  const cableGrad = ctx.createLinearGradient(centerX - 3, 0, centerX + 3, 0);
  cableGrad.addColorStop(0, '#1e293b');
  cableGrad.addColorStop(0.5, '#94a3b8');
  cableGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = cableGrad;
  ctx.fillRect(centerX - 2.5, 0, 5, Math.max(boxY - 14, 0));

  // 2. Swiveling Mechanical Hook Joint
  const jointY = boxY - 18;
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(centerX, jointY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(centerX - 1.5, jointY - 1.5, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 3. Heavy Duty Clamp Bar
  const clampW = Math.min(boxW * 0.76, 88);
  const clampH = 14;
  const clampX = centerX - clampW / 2;
  const clampY = boxY - clampH;

  const clampGrad = ctx.createLinearGradient(clampX, clampY, clampX, clampY + clampH);
  clampGrad.addColorStop(0, '#64748b');
  clampGrad.addColorStop(0.3, '#94a3b8');
  clampGrad.addColorStop(0.8, '#334155');
  clampGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = clampGrad;
  ctx.beginPath();
  ctx.roundRect(clampX, clampY, clampW, clampH, [4, 4, 1, 1]);
  ctx.fill();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Caution striped hazard highlight on clamp
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(clampX + 8, clampY + 2, clampW - 16, clampH - 4, 2);
  ctx.clip();
  ctx.fillStyle = '#eab308';
  ctx.fillRect(clampX + 8, clampY + 2, clampW - 16, clampH - 4);
  ctx.fillStyle = '#0f172a';
  for (let sx = clampX; sx < clampX + clampW; sx += 12) {
    ctx.beginPath();
    ctx.moveTo(sx, clampY + clampH);
    ctx.lineTo(sx + 6, clampY + clampH);
    ctx.lineTo(sx + 12, clampY);
    ctx.lineTo(sx + 6, clampY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Clamp gripping prongs on left & right
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(clampX - 2, clampY + 6, 4, 10);
  ctx.fillRect(clampX + clampW - 2, clampY + 6, 4, 10);

  ctx.restore();
}

// Multi-Layer Parallax Background: Sunny Gradient, Drifting Clouds, Mountains & Cliff
function drawBackgroundScene(ctx, width, height, groundY, clouds, altitude = 0) {
  // 1. Dynamic Atmosphere Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#0284c7'); // Rich azure
  skyGrad.addColorStop(0.35, '#38bdf8');
  skyGrad.addColorStop(0.7, '#7dd3fc');
  skyGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Warm Sun Glow
  const sunX = width - 65;
  const sunY = 70;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 55);
  sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.4)');
  sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 55, 0, Math.PI * 2);
  ctx.fill();

  // 3. Distant Layered Mountains (Parallax shifted by altitude)
  const mountainShiftY = Math.min(altitude * 0.25, 120);

  // Distant Hazy Blue Mountain Ridge
  ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
  ctx.beginPath();
  ctx.moveTo(0, groundY - 55 + mountainShiftY);
  ctx.lineTo(45, groundY - 110 + mountainShiftY);
  ctx.lineTo(110, groundY - 65 + mountainShiftY);
  ctx.lineTo(175, groundY - 130 + mountainShiftY);
  ctx.lineTo(245, groundY - 80 + mountainShiftY);
  ctx.lineTo(width, groundY - 105 + mountainShiftY);
  ctx.lineTo(width, groundY);
  ctx.lineTo(0, groundY);
  ctx.closePath();
  ctx.fill();

  // Mid Mountain Ridge with Pine Forest Silhouettes
  ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, groundY - 35 + mountainShiftY);
  ctx.lineTo(75, groundY - 78 + mountainShiftY);
  ctx.lineTo(150, groundY - 45 + mountainShiftY);
  ctx.lineTo(220, groundY - 85 + mountainShiftY);
  ctx.lineTo(width, groundY - 40 + mountainShiftY);
  ctx.lineTo(width, groundY);
  ctx.lineTo(0, groundY);
  ctx.closePath();
  ctx.fill();

  // 4. Drifting Fluffy Clouds
  clouds.forEach((cloud) => {
    drawCloud(ctx, cloud.x, cloud.y, cloud.scale);
  });

  // 5. Cliff Edge & Ground
  // Lush Grass Cap
  const grassGrad = ctx.createLinearGradient(0, groundY, 0, groundY + 14);
  grassGrad.addColorStop(0, '#4ade80');
  grassGrad.addColorStop(0.35, '#22c55e');
  grassGrad.addColorStop(1, '#16a34a');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, groundY, width, 14);

  // Grass Fringe Blades
  ctx.fillStyle = '#4ade80';
  for (let gx = 0; gx < width; gx += 7) {
    ctx.beginPath();
    ctx.moveTo(gx, groundY);
    ctx.lineTo(gx + 3.5, groundY - 5);
    ctx.lineTo(gx + 7, groundY);
    ctx.fill();
  }

  // Stone Cliff Foundation
  const rockGrad = ctx.createLinearGradient(0, groundY + 14, 0, height);
  rockGrad.addColorStop(0, '#451a03');
  rockGrad.addColorStop(0.35, '#290e02');
  rockGrad.addColorStop(1, '#170801');
  ctx.fillStyle = rockGrad;
  ctx.fillRect(0, groundY + 14, width, height - (groundY + 14));

  // Stone crack accents
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.lineWidth = 1.4;
  const cracks = [
    [[25, groundY + 14], [35, groundY + 30], [42, height]],
    [[90, groundY + 14], [84, groundY + 32], [98, height]],
    [[165, groundY + 14], [178, groundY + 26], [172, height]],
    [[245, groundY + 14], [238, groundY + 35], [252, height]]
  ];
  cracks.forEach((pts) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  });
}

function drawCloud(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  const r = 18 * scale;
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.arc(cx + r * 1.1, cy - r * 0.1, r * 0.85, 0, Math.PI * 2);
  ctx.arc(cx + r * 2.1, cy + r * 0.1, r * 0.75, 0, Math.PI * 2);
  ctx.arc(cx - r * 1.0, cy + r * 0.2, r * 0.7, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.9, cy + r * 0.4, r * 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Cloud soft shaded baseline
  ctx.fillStyle = 'rgba(207, 250, 254, 0.55)';
  ctx.beginPath();
  ctx.arc(cx + r * 0.9, cy + r * 0.5, r * 0.65, 0, Math.PI * 2);
  ctx.arc(cx + r * 1.8, cy + r * 0.35, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Top Floating Glassmorphism HUD on Canvas
function drawTopHUD(ctx, score, width, soundEnabled) {
  ctx.save();

  // Score Pill Capsule
  ctx.font = '900 24px "Fredoka One", "Impact", "Arial Rounded MT Bold", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillText(`Score: ${score}`, 16, 28);

  // Shiny Golden/White text
  ctx.fillStyle = '#0f172a';
  ctx.fillText(`Score: ${score}`, 15, 26);

  // Top-Right Icon Controls
  const homeBtn = { x: width - 68, y: 26, r: 16 };
  const soundBtn = { x: width - 26, y: 26, r: 16 };

  // Scores button background
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.beginPath();
  ctx.arc(homeBtn.x, homeBtn.y, homeBtn.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Trophy / Chart Icon for Scores
  ctx.fillStyle = '#facc15';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('📊', homeBtn.x, homeBtn.y);

  // Sound button circle
  ctx.beginPath();
  ctx.arc(soundBtn.x, soundBtn.y, soundBtn.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sound speaker icon
  ctx.fillStyle = soundEnabled ? '#22c55e' : '#ef4444';
  ctx.fillText(soundEnabled ? '🔊' : '🔇', soundBtn.x, soundBtn.y);

  ctx.restore();
}

// ============================================================================
//  StackerGameEngine Component (Interactive Canvas)
// ============================================================================
const StackerGameEngine = ({
  roundIndex = 0,
  targetScore = null,
  isMyTurn = true,
  onRoundOver,
  onOpenScoreSet,
  onScoreUpdate
}) => {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const [soundActive, setSoundActive] = useState(true);

  // Store onRoundOver in ref so animation loop NEVER restarts when parent re-renders!
  const onRoundOverRef = useRef(onRoundOver);
  useEffect(() => {
    onRoundOverRef.current = onRoundOver;
  }, [onRoundOver]);

  const onScoreUpdateRef = useRef(onScoreUpdate);
  useEffect(() => {
    onScoreUpdateRef.current = onScoreUpdate;
  }, [onScoreUpdate]);

  // Clean initialization of game state
  const resetGame = useCallback(() => {
    const baseX = (CANVAS_W - BOX_W) / 2;
    const baseY = GROUND_Y - BOX_H;
    const moverSpeed = 120 + roundIndex * 22;

    stateRef.current = {
      score: 0,
      cameraY: 0,
      targetCameraY: 0,
      gameOver: false,
      hasSentScore: false,
      bannerText: null,
      bannerColor: '#ffffff',
      perfectStreak: 0,
      shakeIntensity: 0,
      wobbleAngle: 0,
      wobbleVel: 0,
      // Mover sliding at top
      mover: {
        x: 18,
        y: 32,
        w: BOX_W,
        dir: 1,
        speed: moverSpeed,
        visible: true
      },
      // Dropping box
      falling: null,
      // Stack of boxes (starts with foundation crate)
      stack: [
        { x: baseX, y: baseY, w: BOX_W, h: BOX_H, isBase: true }
      ],
      // Clouds
      clouds: [
        { x: 190, y: 95, scale: 1.1, speed: 12 },
        { x: 35, y: 165, scale: 0.8, speed: 8 },
        { x: 260, y: 220, scale: 0.95, speed: 10 }
      ],
      // Particles (dust plumes, starbursts, shockwave rings)
      particles: [],
      shockwaves: [],
      floatingTexts: []
    };
  }, [roundIndex]);

  // Handle Box Drop Action
  const dropBox = useCallback(() => {
    if (!isMyTurn) return;
    const s = stateRef.current;
    if (!s || s.gameOver || s.falling || !s.mover.visible) return;

    audioFX.playDrop();
    s.falling = {
      x: s.mover.x,
      y: s.mover.y,
      w: s.mover.w,
      h: BOX_H,
      vy: 0,
      vx: 0,
      angle: 0,
      vAngle: 0,
      fallingOff: false
    };
    s.mover.visible = false;
  }, [isMyTurn]);

  // Canvas Tap / Click Handler
  const handleCanvasInteraction = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    // Check Scores button
    const homeBtn = { x: CANVAS_W - 68, y: 26, r: 18 };
    if (Math.hypot(x - homeBtn.x, y - homeBtn.y) <= homeBtn.r) {
      if (onOpenScoreSet) onOpenScoreSet();
      return;
    }

    // Check Sound toggle
    const soundBtn = { x: CANVAS_W - 26, y: 26, r: 18 };
    if (Math.hypot(x - soundBtn.x, y - soundBtn.y) <= soundBtn.r) {
      audioFX.enabled = !audioFX.enabled;
      setSoundActive(audioFX.enabled);
      return;
    }

    // Drop crate
    dropBox();
  }, [dropBox, onOpenScoreSet]);

  // Main Animation Loop - DEPENDS ONLY ON roundIndex (Stable!)
  useEffect(() => {
    resetGame();
    lastTimeRef.current = null;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const loop = (now) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const rawDt = (now - lastTimeRef.current) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.008), 0.04);
      lastTimeRef.current = now;

      const s = stateRef.current;
      if (!s) return;

      // 1. Update Clouds
      s.clouds.forEach((cloud) => {
        cloud.x += cloud.speed * dt;
        if (cloud.x > CANVAS_W + 70) {
          cloud.x = -70;
        }
      });

      // 2. Smooth Camera Scroll (Tracks high towers)
      s.cameraY += (s.targetCameraY - s.cameraY) * 0.12;

      // 3. Screen Shake Decay
      if (s.shakeIntensity > 0) {
        s.shakeIntensity = Math.max(0, s.shakeIntensity - 24 * dt);
      }

      // 4. Tower Spring Wobble Physics
      const wobbleSpring = -45 * s.wobbleAngle;
      const wobbleDamping = -5.5 * s.wobbleVel;
      s.wobbleVel += (wobbleSpring + wobbleDamping) * dt;
      s.wobbleAngle += s.wobbleVel * dt;

      // 5. Update Mover
      if (s.mover.visible && !s.falling) {
        s.mover.x += s.mover.dir * s.mover.speed * dt;
        const minX = 14;
        const maxX = CANVAS_W - s.mover.w - 14;
        if (s.mover.x >= maxX) {
          s.mover.x = maxX;
          s.mover.dir = -1;
        } else if (s.mover.x <= minX) {
          s.mover.x = minX;
          s.mover.dir = 1;
        }
      }

      // 6. Update Falling Box
      if (s.falling) {
        const f = s.falling;
        const gravity = 1450;
        f.vy += gravity * dt;
        f.y += f.vy * dt;
        f.x += f.vx * dt;
        f.angle += f.vAngle * dt;

        if (!f.fallingOff) {
          const topBox = s.stack[s.stack.length - 1];
          const targetY = topBox.y;

          if (f.y + BOX_H >= targetY) {
            const overlapLeft = Math.max(f.x, topBox.x);
            const overlapRight = Math.min(f.x + f.w, topBox.x + topBox.w);
            const overlap = overlapRight - overlapLeft;

            if (overlap > 14) {
              // LANDED SUCCESSFULLY!
              const landedX = f.x;
              const landedY = targetY - BOX_H;
              s.stack.push({
                x: landedX,
                y: landedY,
                w: f.w,
                h: BOX_H,
                isBase: false
              });

              // Check for Perfect Alignment (<= 5px difference from center)
              const centerDiff = (f.x + f.w / 2) - (topBox.x + topBox.w / 2);
              const absDiff = Math.abs(centerDiff);

              if (absDiff <= 5) {
                s.perfectStreak += 1;
                audioFX.playPerfect(s.perfectStreak);
                s.score += s.perfectStreak >= 2 ? 2 : 1;
                onScoreUpdateRef.current?.(s.score);
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score: s.score } }));
                }
                s.shakeIntensity = 5;

                // Shockwave expanding golden ring
                s.shockwaves.push({
                  x: landedX + f.w / 2,
                  y: landedY + BOX_H / 2,
                  radius: 10,
                  alpha: 1.0
                });

                // Sparkle particles
                for (let i = 0; i < 12; i++) {
                  const angle = Math.random() * Math.PI * 2;
                  const speed = 60 + Math.random() * 90;
                  s.particles.push({
                    x: landedX + f.w / 2,
                    y: landedY + BOX_H / 2,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    r: 2.5 + Math.random() * 2,
                    color: '#facc15',
                    life: 0.6
                  });
                }

                s.floatingTexts.push({
                  text: s.perfectStreak > 1 ? `PERFECT x${s.perfectStreak}! 🔥` : 'PERFECT! 🌟',
                  x: CANVAS_W / 2,
                  y: landedY - s.cameraY - 14,
                  life: 1.2,
                  color: s.perfectStreak > 1 ? '#f59e0b' : '#facc15'
                });
              } else {
                s.perfectStreak = 0;
                audioFX.playLand();
                s.score += 1;
                onScoreUpdateRef.current?.(s.score);
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score: s.score } }));
                }
                s.shakeIntensity = 2.5;

                // Wobble tower toward the off-center side
                const wobbleDir = centerDiff > 0 ? 1 : -1;
                s.wobbleVel += wobbleDir * Math.min(absDiff * 0.15, 2.5);
              }

              // Dust plume particles
              for (let p = 0; p < 9; p++) {
                s.particles.push({
                  x: overlapLeft + Math.random() * overlap,
                  y: targetY - s.cameraY,
                  vx: (Math.random() - 0.5) * 85,
                  vy: -Math.random() * 45 - 18,
                  r: Math.random() * 3 + 2,
                  color: '#e2e8f0',
                  life: 0.45
                });
              }

              s.falling = null;

              // Camera adjusts up if stack grows tall
              if (s.stack.length > 4) {
                s.targetCameraY = (s.stack.length - 4) * BOX_H;
              }

              // Respawn crane mover with incremental speed
              setTimeout(() => {
                const cur = stateRef.current;
                if (cur && !cur.gameOver) {
                  cur.mover.visible = true;
                  cur.mover.dir = Math.random() < 0.5 ? 1 : -1;
                  cur.mover.x = cur.mover.dir === 1 ? 16 : CANVAS_W - cur.mover.w - 16;
                  cur.mover.speed = Math.min(cur.mover.speed + 4.5, 260);
                }
              }, 200);
            } else {
              // MISSED / FALL OFF
              f.fallingOff = true;
              audioFX.playFall();
              const dir = f.x + f.w / 2 > topBox.x + topBox.w / 2 ? 1 : -1;
              f.vx = dir * 125;
              f.vAngle = dir * 5.8;
              f.vy = -130;
              s.shakeIntensity = 4;

              s.bannerText = '💥 TOWER TOPPLED!';
              s.bannerColor = '#ef4444';
            }
          }
        }

        // Tumbled below screen -> Round Finished
        if (f.fallingOff && f.y > CANVAS_H + 140 && !s.gameOver) {
          s.gameOver = true;
          s.falling = null;
          const finalScore = s.score;

          if (!s.hasSentScore) {
            s.hasSentScore = true;
            setTimeout(() => {
              if (onRoundOverRef.current) {
                onRoundOverRef.current(finalScore);
              }
            }, 900);
          }
        }
      }

      // 7. Update Particles & Shockwaves
      s.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      });
      s.particles = s.particles.filter((p) => p.life > 0);

      s.shockwaves.forEach((sw) => {
        sw.radius += 120 * dt;
        sw.alpha -= 2.2 * dt;
      });
      s.shockwaves = s.shockwaves.filter((sw) => sw.alpha > 0);

      s.floatingTexts.forEach((ft) => {
        ft.y -= 32 * dt;
        ft.life -= dt;
      });
      s.floatingTexts = s.floatingTexts.filter((ft) => ft.life > 0);

      // ======================================================================
      // RENDER FRAME
      // ======================================================================
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Screen Shake
      ctx.save();
      if (s.shakeIntensity > 0) {
        const shakeX = (Math.random() - 0.5) * s.shakeIntensity;
        const shakeY = (Math.random() - 0.5) * s.shakeIntensity;
        ctx.translate(shakeX, shakeY);
      }

      // Parallax Sky, Clouds, Mountains, Ground
      drawBackgroundScene(ctx, CANVAS_W, CANVAS_H, GROUND_Y, s.clouds, s.cameraY);

      // Draw Shockwave Rings
      s.shockwaves.forEach((sw) => {
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(sw.alpha, 0)})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y + s.cameraY, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Target Altitude Line if Player 2 is chasing Player 1's score
      if (targetScore !== null && targetScore > 0) {
        const targetLineY = GROUND_Y - (targetScore + 1) * BOX_H + s.cameraY;
        if (targetLineY > 30 && targetLineY < CANVAS_H - 30) {
          ctx.save();
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, targetLineY);
          ctx.lineTo(CANVAS_W, targetLineY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#ef4444';
          ctx.font = '800 11px sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`🎯 TARGET: ${targetScore}`, CANVAS_W - 12, targetLineY - 6);
          ctx.restore();
        }
      }

      // Draw Stack of Crates (With tower spring wobble)
      ctx.save();
      s.stack.forEach((box, idx) => {
        const renderY = box.y + s.cameraY;
        const wobbleFactor = idx === 0 ? 0 : (idx / s.stack.length);
        const wobbleX = Math.sin(s.wobbleAngle) * (wobbleFactor * 16);

        drawDetailedCrate(ctx, box.x + wobbleX, renderY, box.w, box.h, box.isBase);
      });
      ctx.restore();

      // Draw Falling Box
      if (s.falling) {
        const f = s.falling;
        ctx.save();
        const centerX = f.x + f.w / 2;
        const centerY = f.y + s.cameraY + f.h / 2;
        ctx.translate(centerX, centerY);
        ctx.rotate(f.angle);
        drawDetailedCrate(ctx, -f.w / 2, -f.h / 2, f.w, f.h, false);
        ctx.restore();
      }

      // Draw Crane & Mover Box at Top
      if (s.mover.visible) {
        drawCraneHanger(ctx, s.mover.x, s.mover.y, s.mover.w);
        drawDetailedCrate(ctx, s.mover.x, s.mover.y, s.mover.w, BOX_H, false);
      }

      // Draw Dust & Sparkle Particles
      ctx.save();
      s.particles.forEach((p) => {
        ctx.fillStyle = p.color || '#ffffff';
        ctx.globalAlpha = Math.max(p.life / 0.5, 0);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Draw Floating Combo Texts
      s.floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.font = '900 18px "Fredoka One", "Arial Rounded MT Bold", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3.5;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });

      // Draw Top HUD (Score & Sound/Scores buttons)
      drawTopHUD(ctx, s.score, CANVAS_W, audioFX.enabled);

      // Banner on Miss / Game Over
      if (s.bannerText) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.fillRect(0, CANVAS_H / 2 - 45, CANVAS_W, 80);
        ctx.font = '900 22px "Fredoka One", "Arial Rounded MT Bold", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = s.bannerColor;
        ctx.fillText(s.bannerText, CANVAS_W / 2, CANVAS_H / 2 - 10);
        ctx.font = '800 15px sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`Tower Score: ${s.score} Crates`, CANVAS_W / 2, CANVAS_H / 2 + 18);
        ctx.restore();
      }

      ctx.restore(); // Screen shake restore

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [roundIndex, targetScore]);

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        maxWidth: CANVAS_W,
        mx: 'auto'
      }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        onClick={handleCanvasInteraction}
        onTouchStart={handleCanvasInteraction}
        style={{
          width: '100%',
          maxWidth: CANVAS_W,
          height: 'auto',
          aspectRatio: `${CANVAS_W}/${CANVAS_H}`,
          borderRadius: 20,
          boxShadow: '0 16px 44px rgba(0,0,0,0.45)',
          cursor: isMyTurn ? 'pointer' : 'default',
          display: 'block',
          touchAction: 'manipulation',
          userSelect: 'none'
        }}
      />

      {/* Floating Animated Tap to Drop Indicator */}
      {isMyTurn && (
        <Box
          onClick={dropBox}
          sx={{
            mt: 1,
            px: 2.5,
            py: 0.8,
            borderRadius: 3,
            bgcolor: 'rgba(245, 158, 11, 0.15)',
            border: '1.5px solid rgba(245, 158, 11, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:active': { transform: 'scale(0.96)' }
          }}
        >
          <Typography sx={{ fontSize: 18, animation: 'bounce 1.2s infinite ease-in-out' }}>
            👇
          </Typography>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: 12,
              color: '#f59e0b',
              letterSpacing: 0.5
            }}
          >
            TAP ANYWHERE TO DROP CRATE
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
//  ScoreSetModal Component (Score Set View)
// ============================================================================
const ScoreSetModal = ({
  open,
  onClose,
  rounds,
  p1TotalScore,
  p2TotalScore,
  player1,
  player2,
  status,
  winnerId,
  isP1,
  onNextRound,
  currentRound
}) => {
  const isFinished = status === 'finished';
  const p1SNum = Number(p1TotalScore) || 0;
  const p2SNum = Number(p2TotalScore) || 0;
  const winnerName = winnerId === player1?.id
    ? player1?.username
    : winnerId === player2?.id
      ? player2?.username
      : (p1SNum > p2SNum ? player1?.username : (p2SNum > p1SNum ? player2?.username : null));

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 19 }}>
        🏆 Falling Boxes - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2, p: 1.8, bgcolor: 'action.hover', borderRadius: 2.5 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 800, display: 'block' }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#ef4444' }}>
              {p1SNum}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Crates Stacked</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.disabled' }}>VS</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800, display: 'block' }}>
              {player2?.username || 'Player 2'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
              {p2SNum}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Crates Stacked</Typography>
          </Box>
        </Box>

        {/* Round by Round Table */}
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2.5, mb: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'action.selected' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11 }}>Round</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#ef4444' }}>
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
                const rData = rounds[rNum - 1] || (rNum === 1 && (p1SNum > 0 || p2SNum > 0 || isFinished) ? { p1Score: p1SNum, p2Score: p2SNum } : null);
                const p1ScoreVal = rData && rData.p1Score !== null && rData.p1Score !== undefined ? rData.p1Score : (rNum === 1 && isFinished ? p1SNum : '-');
                const p2ScoreVal = rData && rData.p2Score !== null && rData.p2Score !== undefined ? rData.p2Score : (rNum === 1 && isFinished ? p2SNum : '-');
                let roundWinner = null;
                if (rData && p1ScoreVal !== '-' && p2ScoreVal !== '-' && p1ScoreVal !== null && p2ScoreVal !== null) {
                  if (Number(p1ScoreVal) > Number(p2ScoreVal)) roundWinner = player1?.username;
                  else if (Number(p2ScoreVal) > Number(p1ScoreVal)) roundWinner = player2?.username;
                  else roundWinner = 'Tie';
                }

                return (
                  <TableRow key={rNum} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 700 }}>Round {rNum}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{p1ScoreVal}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{p2ScoreVal}</TableCell>
                    <TableCell align="right">
                      {roundWinner ? (
                        <Chip label={roundWinner} size="small" color={roundWinner === 'Tie' ? 'default' : 'primary'} sx={{ height: 20, fontSize: 10, fontWeight: 700 }} />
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
          <Box sx={{ textAlign: 'center', p: 1.8, bgcolor: 'success.light', color: 'success.contrastText', borderRadius: 2.5, mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {(p1SNum === p2SNum && (winnerId === 'draw' || !winnerName)) ? '🤝 It is a Tie Game!' : `👑 ${winnerName} Wins the Game!`}
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              Final: {p1SNum} vs {p2SNum} Crates Stacked
            </Typography>
          </Box>
        )}

        {/* Next Round Action */}
        {!isFinished && onNextRound && (
          <Button
            fullWidth
            variant="contained"
            onClick={() => {
              onClose();
              onNextRound();
            }}
            sx={{
              mt: 1,
              py: 1,
              fontWeight: 800,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              '&:hover': { background: 'linear-gradient(135deg, #d97706, #b45309)' }
            }}
          >
            Start Round {Math.min(currentRound + 1, TOTAL_ROUNDS)} ▶
          </Button>
        )}

        <Button fullWidth variant="outlined" onClick={onClose} sx={{ mt: 1, fontWeight: 700, borderRadius: 2.5, textTransform: 'none' }}>
          Back to Game
        </Button>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN FALLING BOXES GAME COMPONENT
// ============================================================================
export const FallingBoxesGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, onScoreUpdate, soloMode = false }) => {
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

  const p1SDisplay = Number(gameData?.p1TotalScore ?? gameData?.p1Score ?? gameData?.p1FinalScore ?? p1TotalScore ?? 0);
  const p2SDisplay = Number(gameData?.p2TotalScore ?? gameData?.p2Score ?? gameData?.p2FinalScore ?? p2TotalScore ?? 0);

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const isMyTurn = (status === 'active' || (isP1 && phase === 'p1') || (isP2 && (phase === 'p2' || phase === 'p2_challenge'))) &&
    (turnPlayerId === userId || (!turnPlayerId && isP1));

  const [scoreSetOpen, setScoreSetOpen] = useState(false);

  // Keep latest gameData in ref to avoid stale closures & avoid re-render loops
  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // Round Over Handler from Canvas Engine
  const handleRoundOver = useCallback((score) => {
    const current = gameDataRef.current || {};
    const curPhase = current.phase || phase;

    if (curPhase === 'p1') {
      const finalP1Score = Number(score) || 0;
      onSendGameMessage({
        ...current,
        status: 'invited',
        phase: 'p2_challenge',
        p1Score: finalP1Score,
        p1TotalScore: finalP1Score,
        p1RoundScore: finalP1Score,
        p1FinalScore: finalP1Score,
        p2Score: null,
        p2TotalScore: 0,
        p2RoundScore: null,
        p2FinalScore: null,
        rounds: [{ p1Score: finalP1Score, p2Score: null }],
        turnPlayerId: player2?.id,
        challengerId: player1?.id
      });
    } else if (curPhase === 'p2' || curPhase === 'p2_challenge') {
      const p1S = Number(current?.p1Score ?? current?.p1TotalScore ?? current?.p1FinalScore ?? p1TotalScore ?? 0);
      const p2S = Number(score) || 0;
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
        p1FinalScore: p1S,
        p2FinalScore: p2S,
        rounds: [{ p1Score: p1S, p2Score: p2S }],
        winnerId: overallWinner,
        turnPlayerId: null
      });
      setScoreSetOpen(true);
    }
  }, [phase, p1TotalScore, player1, player2, onSendGameMessage]);

  // Next Round Handler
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

  // Play Again Handler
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
      if (isP1 && isMyTurn) return { text: `🎮 Your Turn - Tap anywhere to drop & stack crates!`, color: '#22c55e' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is stacking...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = p1SDisplay;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} crates! Stack!`, color: '#f59e0b' };
      return { text: `⏳ ${player2?.username || 'Player 2'} is stacking...`, color: '#94a3b8' };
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
        maxWidth: 350,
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
              px: 1.4,
              py: 0.9,
              mb: 1,
              borderRadius: 3,
              bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.8)' : 'rgba(241, 245, 249, 0.9)',
              backdropFilter: 'blur(10px)',
              border: '1px solid',
              borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'
            }}
          >
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#ef4444' }}>
                {p1SDisplay} <span style={{ fontSize: 10, fontWeight: 600 }}>crates</span>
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
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player2?.username || 'Player 2'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2SDisplay} <span style={{ fontSize: 10, fontWeight: 600 }}>crates</span>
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
        <StackerGameEngine
          key={`fallingboxes-canvas-r${currentRound}-${phase}`}
          roundIndex={currentRound}
          targetScore={phase === 'p2' || phase === 'p2_challenge' ? p1SDisplay : null}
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
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.65)' : 'rgba(241, 245, 249, 0.8)',
            border: '2px dashed',
            borderColor: isDarkTheme ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)'
          }}
        >
          <Box
            sx={{
              fontSize: 48,
              mb: 1.5,
              animation: 'bounce 1.5s infinite ease-in-out'
            }}
          >
            📦
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 900, mb: 0.5 }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Stacking Crates!
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2 }}>
            Waiting for their round score... You will stack next to beat them!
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

      {/* Round Finished / Result Overview Card */}
      {phase === 'result' && (
        <Box
          sx={{
            width: '100%',
            maxWidth: CANVAS_W,
            p: 2.8,
            borderRadius: 4,
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.85)' : 'rgba(241, 245, 249, 0.95)',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
            🎉 Round {currentRound} Complete!
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 800 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#ef4444' }}>
                {p1SDisplay} crates
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: 'text.disabled', alignSelf: 'center' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800 }}>
                {player2?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2SDisplay} crates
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
                borderRadius: 2.5,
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
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #f59e0b, #d97706)'
              }}
            >
              Play Again 🔄
            </Button>
          )}
        </Box>
      )}

      {/* Score Set Modal */}
      <ScoreSetModal
        open={scoreSetOpen}
        onClose={() => setScoreSetOpen(false)}
        rounds={rounds && rounds.length > 0 ? rounds : [{ p1Score: p1SDisplay, p2Score: (phase === 'finished' || status === 'finished') ? p2SDisplay : null }]}
        p1TotalScore={p1SDisplay}
        p2TotalScore={p2SDisplay}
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
export const fallingBoxesInitialData = (player1, player2) => ({
  gameType: 'fallingboxes',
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
