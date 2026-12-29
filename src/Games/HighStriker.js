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
//  HIGH STRIKER - 2-PLAYER RING-THE-BELL GAME (NEON ARCADE GAMING UI)
//  UI skin: dark neon arcade theme with glowing tower, HUD power meter & neon panels.
//  Game logic, scoring, turns and messages are unchanged.
//  Faithful recreation matching reference image:
//  - Deep purple carnival tower with glowing side circus bulbs
//  - 8-color gradient power ladder (Teal -> Mint -> Cream -> Yellow -> Orange -> Crimson)
//  - Central chrome guide rail with sliding red striker puck
//  - Golden bell at top with radiant golden shine rays upon ringing
//  - Red base platform with circular golden striking anvil
//  - Carnival mallet with wooden handle and striped red head
//  - Animated hammer swing with anvil impact sparks, smoke & screen shake
//  - Zero-latency Web Audio API sound synthesizer
//  - 2-Player Challenge: Player 1 strikes -> Player 2 beats the score!
// ============================================================================

const TOTAL_ROUNDS = 3;
const CANVAS_W = 320;
const CANVAS_H = 460;

// Speed in % per second
const BASE_SPEED = 240;
const SPEED_PER_ROUND = 50;
const getSpeed = (round) => BASE_SPEED + (round || 0) * SPEED_PER_ROUND;

// Ladder colors from bottom to top (8 levels matching reference image)
const LADDER_COLORS = [
  '#00a896', // 1. Deep Teal (Bottom)
  '#02c39a', // 2. Bright Turquoise
  '#52b788', // 3. Mint / Sea Green
  '#fef08a', // 4. Light Cream Yellow
  '#facc15', // 5. Golden Yellow
  '#fb923c', // 6. Bright Orange
  '#f87171', // 7. Coral Pink
  '#ef4444'  // 8. Crimson Red (Top)
];

// --- Web Audio Synthesizer for Carnival Audio Effects ---
class CarnivalAudioSynthesizer {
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
  playWhoosh() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.14);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    } catch (e) {}
  }
  playImpact() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Heavy thud
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.15);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);

      // Metal clack
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(480, t);
      osc2.frequency.exponentialRampToValueAtTime(120, t + 0.08);
      gain2.gain.setValueAtTime(0.25, t);
      gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(t);
      osc2.stop(t + 0.08);
    } catch (e) {}
  }
  playRising() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.linearRampToValueAtTime(680, t + 0.45);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    } catch (e) {}
  }
  playBellRing() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // High brass bell fundamental & harmonics
      [1046.5, 1318.5, 2093.0].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.28 / (idx + 1), t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.65);
      });
    } catch (e) {}
  }
  playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        const st = this.ctx.currentTime + i * 0.08;
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.18, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.24);
        osc.start(st);
        osc.stop(st + 0.24);
      });
    } catch (e) {}
  }
}

const carnivalAudio = new CarnivalAudioSynthesizer();

// ============================================================================
//  CANVAS HIGH STRIKER ENGINE (Matching Reference Image)
// ============================================================================
const HighStrikerEngine = ({
  roundIndex = 0,
  targetScore = null,
  isMyTurn = true,
  onStop,
  onOpenScoreSet
}) => {
  const canvasRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [interactiveState, setInteractiveState] = useState('aiming'); // 'aiming' | 'striking' | 'result'
  const [currentScore, setCurrentScore] = useState(0);

  // Keep latest onStop in ref to prevent stale closures and avoid loop restarts!
  const onStopRef = useRef(onStop);
  useEffect(() => {
    onStopRef.current = onStop;
  }, [onStop]);

  const stateRef = useRef({
    state: 'aiming', // 'aiming' | 'striking' | 'result'
    power: 0,
    powerDir: 1,
    speed: getSpeed(roundIndex),
    hammerAngle: -0.65, // resting angle
    hammerTargetAngle: -0.65,
    puckY: 0,           // 0 to 100%
    targetPuckY: 0,
    bellShake: 0,
    bellRaysAlpha: 0,
    shakeIntensity: 0,
    lastTime: performance.now(),
    particles: [],
    finalScore: 0,
    hasReported: false
  });

  const toggleSound = (e) => {
    e?.stopPropagation();
    const next = !soundOn;
    setSoundOn(next);
    carnivalAudio.enabled = next;
  };

  // Trigger Hammer Strike
  const handleStrike = useCallback(() => {
    if (!isMyTurn) return;
    const s = stateRef.current;
    if (s.state !== 'aiming') return;

    s.state = 'striking';
    setInteractiveState('striking');
    s.finalScore = Math.max(5, Math.min(100, Math.round(s.power)));
    setCurrentScore(s.finalScore);

    // 1. Hammer winds up and strikes down
    s.hammerTargetAngle = 0.55; // SMACK angle
    carnivalAudio.playWhoosh();

    // After swing down finishes (120ms): Impact on Anvil!
    setTimeout(() => {
      carnivalAudio.playImpact();
      s.shakeIntensity = 6;

      // Spawn anvil impact spark particles
      for (let i = 0; i < 12; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const speed = 70 + Math.random() * 110;
        s.particles.push({
          x: 160,
          y: 388,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 2 + Math.random() * 2.5,
          color: Math.random() > 0.5 ? '#facc15' : '#ef4444',
          alpha: 1.0,
          life: 0.5
        });
      }

      // Launch puck upwards!
      s.targetPuckY = s.finalScore;
      carnivalAudio.playRising();

      // Return hammer back to neutral
      setTimeout(() => {
        s.hammerTargetAngle = -0.3;
      }, 160);

      // Check Bell ring if power >= 95%
      const travelTime = 550;
      setTimeout(() => {
        if (s.finalScore >= 95) {
          s.bellShake = 12;
          s.bellRaysAlpha = 1.0;
          carnivalAudio.playBellRing();
          carnivalAudio.playFanfare();

          // Confetti stars around bell
          for (let i = 0; i < 18; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 50 + Math.random() * 80;
            s.particles.push({
              x: 160,
              y: 82,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              r: 2.5 + Math.random() * 2.5,
              color: ['#facc15', '#f87171', '#38bdf8', '#4ade80'][Math.floor(Math.random() * 4)],
              alpha: 1.0,
              life: 0.7
            });
          }
        }

        setInteractiveState('result');

        // Report score safely after visual impact
        setTimeout(() => {
          if (!s.hasReported) {
            s.hasReported = true;
            if (onStopRef.current) {
              onStopRef.current(s.finalScore);
            }
          }
        }, 1100);
      }, travelTime);

    }, 120);
  }, [isMyTurn]);

  // Spacebar support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleStrike();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStrike]);

  // Main Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    // Reset clean state on round mount
    stateRef.current = {
      state: 'aiming',
      power: 20 + Math.random() * 40,
      powerDir: 1,
      speed: getSpeed(roundIndex),
      hammerAngle: -0.65,
      hammerTargetAngle: -0.65,
      puckY: 0,
      targetPuckY: 0,
      bellShake: 0,
      bellRaysAlpha: 0,
      shakeIntensity: 0,
      lastTime: performance.now(),
      particles: [],
      finalScore: 0,
      hasReported: false
    };
    setInteractiveState('aiming');
    setCurrentScore(0);

    // ----------------------------------------------------
    // DRAWING PRIMITIVES MATCHING REFERENCE IMAGE
    // ----------------------------------------------------

    // 1. Decorative Cartoon Stars
    const drawCartoonStar = (cx, cy, r, points = 5, color = '#facc15') => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      if (points === 4) {
        // 4-point diamond star
        ctx.moveTo(cx, cy - r);
        ctx.quadraticCurveTo(cx, cy, cx + r, cy);
        ctx.quadraticCurveTo(cx, cy, cx, cy + r);
        ctx.quadraticCurveTo(cx, cy, cx - r, cy);
        ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      } else {
        // 5-point star
        for (let i = 0; i < 10; i++) {
          const radius = i % 2 === 0 ? r : r * 0.45;
          const angle = (i * Math.PI) / 5 - Math.PI / 2;
          const x = cx + Math.cos(angle) * radius;
          const y = cy + Math.sin(angle) * radius;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // 2. High Striker Tower Geometry
    const towerX = 138;
    const towerY = 78;
    const towerW = 44;
    const towerH = 295;
    const baseY = towerY + towerH; // 373

    const render = (now) => {
      const s = stateRef.current;
      const rawDt = (now - s.lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.008), 0.04);
      s.lastTime = now;

      // Update Power Meter Oscillation in 'aiming' mode
      if (s.state === 'aiming') {
        s.power += s.speed * s.powerDir * dt;
        if (s.power >= 100) {
          s.power = 100 - (s.power - 100);
          s.powerDir = -1;
        } else if (s.power <= 0) {
          s.power = -s.power;
          s.powerDir = 1;
        }
        s.power = Math.max(0, Math.min(100, s.power));
      }

      // Smooth puck movement
      if (s.state === 'striking' || s.state === 'result') {
        s.puckY += (s.targetPuckY - s.puckY) * Math.min(dt * 14, 0.35);
      } else {
        s.puckY = s.power;
      }

      // Smooth hammer angle interpolation
      s.hammerAngle += (s.hammerTargetAngle - s.hammerAngle) * Math.min(dt * 26, 0.6);

      // Bell shake decay
      if (s.bellShake > 0) {
        s.bellShake = Math.max(0, s.bellShake - 18 * dt);
      }
      if (s.bellRaysAlpha > 0) {
        s.bellRaysAlpha = Math.max(0, s.bellRaysAlpha - 1.2 * dt);
      }

      // Screen shake decay
      if (s.shakeIntensity > 0) {
        s.shakeIntensity = Math.max(0, s.shakeIntensity - 22 * dt);
      }

      // Update particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 220 * dt; // gravity
        p.alpha -= (1 / p.life) * dt;
        if (p.alpha <= 0) s.particles.splice(i, 1);
      }

      // ----------------------------------------------------
      // DRAW CANVAS SCENE
      // ----------------------------------------------------
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.save();
      // Apply screen shake
      if (s.shakeIntensity > 0) {
        const sx = (Math.random() - 0.5) * s.shakeIntensity;
        const sy = (Math.random() - 0.5) * s.shakeIntensity;
        ctx.translate(sx, sy);
      }

      // Background: dark neon arcade night
      const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bgGrad.addColorStop(0, '#070b1f');
      bgGrad.addColorStop(0.55, '#1a0f3d');
      bgGrad.addColorStop(1, '#2e1065');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Twinkling background stars
      for (let i = 0; i < 28; i++) {
        const tx = (i * 53.7) % CANVAS_W;
        const ty = (i * 97.3) % (baseY - 20);
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(now / 700 + i));
        ctx.fillStyle = `rgba(255, 255, 255, ${(tw * 0.8).toFixed(2)})`;
        const tSize = i % 3 === 0 ? 2 : 1.2;
        ctx.fillRect(tx, ty, tSize, tSize);
      }

      // Neon perspective grid floor
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.35)';
      ctx.lineWidth = 1;
      const horizonY = baseY + 24;
      for (let i = 0; i <= 8; i++) {
        const gxTop = 160 + (i - 4) * 14;
        const gxBottom = 160 + (i - 4) * 62;
        ctx.beginPath();
        ctx.moveTo(gxTop, horizonY);
        ctx.lineTo(gxBottom, CANVAS_H);
        ctx.stroke();
      }
      for (let i = 1; i <= 5; i++) {
        const gy = horizonY + Math.pow(i / 5, 2) * (CANVAS_H - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing neon stars
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      drawCartoonStar(98, 130, 16, 5, '#22d3ee');
      ctx.shadowColor = '#f0abfc';
      drawCartoonStar(102, 230, 8, 4, '#f0abfc');
      ctx.shadowColor = '#facc15';
      drawCartoonStar(220, 135, 9, 4, '#facc15');
      ctx.restore();

      // Neon ground glow below base
      ctx.fillStyle = 'rgba(217, 70, 239, 0.28)';
      ctx.beginPath();
      ctx.ellipse(160, baseY + 36, 88, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // --- TOWER MAIN FRAME (Purple casing with rounded top) ---
      ctx.save();
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#140a33'; // Dark neon tower casing
      ctx.beginPath();
      ctx.roundRect(towerX, towerY, towerW, towerH, [8, 8, 0, 0]);
      ctx.fill();

      // Dark purple inner outline
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // --- 8-COLOR LADDER SEGMENTS ---
      const segmentCount = 8;
      const segGap = 3.5;
      const totalSegH = towerH - 18;
      const segH = (totalSegH - (segmentCount - 1) * segGap) / segmentCount;
      const activeSegCount = Math.floor((s.puckY / 100) * segmentCount);

      for (let i = 0; i < segmentCount; i++) {
        const segY = baseY - 12 - (i + 1) * segH - i * segGap;
        const color = LADDER_COLORS[i];
        const isLit = i <= activeSegCount;

        ctx.fillStyle = color;
        ctx.globalAlpha = isLit ? 1.0 : 0.22;
        ctx.shadowColor = color;
        ctx.shadowBlur = isLit ? 12 : 0;

        ctx.beginPath();
        ctx.roundRect(towerX + 5, segY, towerW - 10, segH, 2.5);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Highlight stripe
        if (isLit) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.fillRect(towerX + 7, segY + 1.5, towerW - 14, 2);
        }
      }
      ctx.globalAlpha = 1.0;

      // --- SIDE CARNIVAL LIGHT BULBS ---
      const bulbCount = 9;
      for (let i = 0; i < bulbCount; i++) {
        const by = towerY + 16 + (i * (towerH - 32)) / (bulbCount - 1);
        const bulbLit = i <= Math.floor((s.puckY / 100) * bulbCount);

        // Left Bulb
        ctx.fillStyle = bulbLit ? (i % 2 === 0 ? '#67e8f9' : '#f5d0fe') : '#3b2a6b';
        ctx.beginPath();
        ctx.arc(towerX + 2, by, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Right Bulb
        ctx.beginPath();
        ctx.arc(towerX + towerW - 2, by, 3.5, 0, Math.PI * 2);
        ctx.fill();

        if (bulbLit) {
          // Soft golden halo
          ctx.fillStyle = 'rgba(103, 232, 249, 0.35)';
          ctx.beginPath();
          ctx.arc(towerX + 2, by, 6.5, 0, Math.PI * 2);
          ctx.arc(towerX + towerW - 2, by, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // --- CENTRAL CHROME GUIDE RAIL ---
      const railX = towerX + towerW / 2;
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(railX - 2.5, towerY + 8, 5, towerH - 12);
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(railX - 1, towerY + 8, 2, towerH - 12);

      // --- TARGET LINE (When Player 2 is chasing Player 1's score) ---
      if (targetScore !== null && targetScore > 0) {
        const targetPxY = baseY - 12 - (targetScore / 100) * (towerH - 24);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#fb7185';
        ctx.shadowColor = '#fb7185';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(towerX - 14, targetPxY);
        ctx.lineTo(towerX + towerW + 14, targetPxY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#fda4af';
        ctx.font = '800 10px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`TARGET: ${targetScore}%`, towerX - 18, targetPxY + 3.5);
        ctx.restore();
      }

      // --- SLIDING RED STRIKER PUCK ---
      const puckTravelH = towerH - 30;
      const currentPuckPxY = baseY - 14 - (s.puckY / 100) * puckTravelH;

      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#f43f5e'; // Neon striker puck
      ctx.beginPath();
      ctx.roundRect(railX - 9, currentPuckPxY - 5, 18, 10, 4);
      ctx.fill();
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Puck white specular highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(railX - 6, currentPuckPxY - 3.5, 12, 2.5);

      ctx.restore(); // Tower restore

      // --- TOP GOLDEN BELL WITH RADIANT RAYS ---
      ctx.save();
      const bellCenterX = towerX + towerW / 2;
      const bellBaseY = towerY - 2;

      // Bell shake angle
      const bShake = s.bellShake > 0 ? Math.sin(now / 35) * s.bellShake * 0.04 : 0;
      ctx.translate(bellCenterX, bellBaseY);
      ctx.rotate(bShake);

      // Bell Radiant Shine Rays when struck (matching image rays)
      if (s.bellRaysAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.bellRaysAlpha);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        const rayLen = 14;
        const rayAngles = [-Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25];
        rayAngles.forEach((a) => {
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26);
          ctx.lineTo(Math.cos(a) * (26 + rayLen), Math.sin(a) * (26 + rayLen));
          ctx.stroke();
        });
        ctx.restore();
      }

      // Bell Dome & Knobs (Golden Brass)
      const bellGrad = ctx.createLinearGradient(-18, -32, 18, 0);
      bellGrad.addColorStop(0, '#fef08a');
      bellGrad.addColorStop(0.35, '#facc15');
      bellGrad.addColorStop(0.85, '#eab308');
      bellGrad.addColorStop(1, '#ca8a04');
      ctx.shadowColor = 'rgba(250, 204, 21, 0.65)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = bellGrad;

      // Bell dome
      ctx.beginPath();
      ctx.arc(0, -14, 18, Math.PI, 0);
      ctx.quadraticCurveTo(18, 0, 16, 0);
      ctx.lineTo(-16, 0);
      ctx.quadraticCurveTo(-18, 0, -18, -14);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Top Dome Knob
      ctx.beginPath();
      ctx.arc(0, -32, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bottom Bell Ring Lip
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.roundRect(-20, -3, 40, 5, 2.5);
      ctx.fill();
      ctx.stroke();

      ctx.restore(); // Bell restore

      // --- RED BASE PLATFORM & GOLDEN STRIKING ANVIL ---
      const basePlatformX = towerX - 22;
      const basePlatformW = towerW + 44;
      const basePlatformH = 24;

      // Neon Base
      ctx.save();
      ctx.shadowColor = '#d946ef';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.roundRect(basePlatformX, baseY, basePlatformW, basePlatformH, [5, 5, 4, 4]);
      ctx.fill();
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Glowing bottom rim of base
      ctx.fillStyle = '#d946ef';
      ctx.fillRect(basePlatformX + 2, baseY + basePlatformH - 5, basePlatformW - 4, 3);

      // Golden Circular Striking Anvil Pad
      const anvilCenterX = basePlatformX + basePlatformW / 2;
      const anvilY = baseY;

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(anvilCenterX, anvilY, 20, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(anvilCenterX, anvilY - 1, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // --- CARNIVAL SLEDGEHAMMER (MALLET) ---
      // Hammer pivot anchor sits near anvil
      ctx.save();
      const pivotX = 186;
      const pivotY = baseY + 18;

      ctx.translate(pivotX, pivotY);
      ctx.rotate(s.hammerAngle);

      // Wooden Handle
      const handleLen = 85;
      const handleGrad = ctx.createLinearGradient(-3, -handleLen, 3, 0);
      handleGrad.addColorStop(0, '#fef3c7');
      handleGrad.addColorStop(0.35, '#d4a373');
      handleGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = handleGrad;
      ctx.fillRect(-3, -handleLen, 6, handleLen);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-3, -handleLen, 6, handleLen);

      // Red Cylindrical Mallet Head with Yellow Stripes
      const headW = 38;
      const headH = 22;
      const headX = -headW / 2;
      const headY = -handleLen - headH / 2;

      // Red Head Body
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(headX, headY, headW, headH, 6);
      ctx.fill();
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Yellow Stripes on Mallet Head
      ctx.fillStyle = '#fde047';
      ctx.fillRect(headX + 7, headY + 1.5, 5.5, headH - 3);
      ctx.fillRect(headX + headW - 12.5, headY + 1.5, 5.5, headH - 3);

      ctx.restore(); // Hammer restore

      // --- PARTICLES (Sparks & Confetti) ---
      s.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // --- NEON POWER HUD (right panel) ---
      {
        const hudX = 212;
        const hudY = 58;
        const hudW = 96;
        const hudH = 46;
        const shownPower = s.state === 'aiming' ? s.power : s.finalScore;
        const hudColor = shownPower >= 95 ? '#facc15' : shownPower >= 60 ? '#fb923c' : '#22d3ee';
        ctx.save();
        ctx.fillStyle = 'rgba(8, 6, 28, 0.78)';
        ctx.strokeStyle = hudColor;
        ctx.shadowColor = hudColor;
        ctx.shadowBlur = 10;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(hudX, hudY, hudW, hudH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.75)';
        ctx.font = '800 9px sans-serif';
        ctx.fillText('POWER', hudX + hudW / 2, hudY + 13);
        ctx.font = '900 22px "Impact", "Arial Black", sans-serif';
        ctx.shadowColor = hudColor;
        ctx.shadowBlur = 8;
        ctx.fillStyle = hudColor;
        ctx.fillText(`${Math.round(shownPower)}%`, hudX + hudW / 2, hudY + 33);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(hudX + 10, hudY + 38, hudW - 20, 4);
        ctx.fillStyle = hudColor;
        ctx.fillRect(hudX + 10, hudY + 38, (hudW - 20) * Math.max(0, Math.min(1, shownPower / 100)), 4);
        ctx.restore();
      }

      // --- RESULT CALLOUT ---
      if (s.state === 'result') {        ctx.save();
        ctx.font = '900 20px "Impact", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        const isBellHit = s.finalScore >= 95;
        const msg = isBellHit ? '🔔 100% BELL RINGER!' : `${s.finalScore}% POWER!`;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.strokeText(msg, 160, baseY + 60);
        ctx.fillStyle = isBellHit ? '#facc15' : '#38bdf8';
        ctx.fillText(msg, 160, baseY + 60);
        ctx.restore();
      }

      ctx.restore(); // Screen shake restore

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [roundIndex, targetScore]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: CANVAS_W,
        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 0 0 2px rgba(168, 85, 247, 0.6), 0 0 32px rgba(168, 85, 247, 0.45), 0 16px 44px rgba(0,0,0,0.6)',
        cursor: isMyTurn ? 'pointer' : 'default',
        touchAction: 'manipulation',
        mx: 'auto',
        userSelect: 'none'
      }}
      onClick={handleStrike}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        style={{ display: 'block', width: '100%', height: '100%' }}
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
            fontSize: 11,
            bgcolor: 'rgba(8, 6, 28, 0.85)',
            color: '#67e8f9',
            border: '1px solid rgba(103, 232, 249, 0.6)',
            boxShadow: '0 0 10px rgba(34, 211, 238, 0.35)',
            backdropFilter: 'blur(6px)'
          }}
        />

        <Box sx={{ display: 'flex', gap: 0.6, pointerEvents: 'auto' }}>
          <IconButton
            size="small"
            onClick={toggleSound}
            sx={{
              bgcolor: 'rgba(8, 6, 28, 0.85)',
              color: soundOn ? '#4ade80' : '#94a3b8',
              backdropFilter: 'blur(6px)',
              border: soundOn ? '1px solid rgba(74, 222, 128, 0.55)' : '1px solid rgba(255, 255, 255, 0.15)',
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
              px: 1.2,
              py: 0.3,
              bgcolor: 'rgba(8, 6, 28, 0.85)',
              color: '#67e8f9',
              border: '1px solid rgba(103, 232, 249, 0.55)',
              boxShadow: '0 0 10px rgba(34, 211, 238, 0.3)',
              backdropFilter: 'blur(6px)',
              textTransform: 'none',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' }
            }}
          >
            📊 Scores
          </Button>
        </Box>
      </Box>

      {/* Prominent On-Screen Strike Button */}
      {isMyTurn && interactiveState === 'aiming' && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'auto'
          }}
        >
          <Button
            variant="contained"
            onClick={(e) => {
              e.stopPropagation();
              handleStrike();
            }}
            sx={{
              fontWeight: 900,
              fontSize: 14,
              px: 3.5,
              py: 0.8,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
              color: '#ffffff',
              border: '2px solid rgba(255, 255, 255, 0.55)',
              boxShadow: '0 0 22px rgba(236, 72, 153, 0.75), 0 6px 0 rgba(112, 26, 117, 0.9)',
              textTransform: 'uppercase',
              letterSpacing: 1.2,
              textShadow: '0 2px 0 rgba(0,0,0,0.35)',
              animation: 'hsStrikePulse 1.1s infinite ease-in-out',
              '&:hover': {
                background: 'linear-gradient(135deg, #ea580c 0%, #db2777 100%)'
              }
            }}
          >
            🔨 STRIKE NOW!
          </Button>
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
  rounds = [],
  p1RoundWins = 0,
  p2RoundWins = 0,
  player1,
  player2,
  status,
  winnerId,
  isP1,
  onNextRound,
  currentRound = 0
}) => {
  const isFinished = status === 'finished';
  const p1SNum = Number(p1RoundWins) || 0;
  const p2SNum = Number(p2RoundWins) || 0;
  const winnerName = winnerId === player1?.id
    ? player1?.username
    : winnerId === player2?.id
      ? player2?.username
      : (p1SNum > p2SNum ? player1?.username : (p2SNum > p1SNum ? player2?.username : null));

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{
        sx: {
          borderRadius: 3.5,
          p: 1,
          bgcolor: '#0d0828',
          backgroundImage: 'linear-gradient(180deg, #120a35 0%, #0d0828 100%)',
          color: '#e2e8f0',
          border: '1.5px solid rgba(168, 85, 247, 0.6)',
          boxShadow: '0 0 36px rgba(168, 85, 247, 0.45)'
        }
      }}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 19, color: '#67e8f9', letterSpacing: 1, textShadow: '0 0 12px rgba(34, 211, 238, 0.7)' }}>
        🔔 High Striker - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Comparison */}
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2, p: 1.8, bgcolor: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.4)', borderRadius: 2.5 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 800, display: 'block' }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#ef4444' }}>
              {p1SNum}%
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>Peak Power</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#64748b' }}>VS</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#06b6d4', fontWeight: 800, display: 'block' }}>
              {player2?.username || 'Player 2'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#06b6d4' }}>
              {p2SNum}%
            </Typography>
            <Typography variant="caption" sx={{ color: '#94a3b8' }}>Peak Power</Typography>
          </Box>
        </Box>

        {/* Round by Round Table */}
        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent', border: '1px solid rgba(168, 85, 247, 0.45)', borderRadius: 2.5, mb: 2, '& .MuiTableCell-root': { borderColor: 'rgba(168, 85, 247, 0.25)' }, '& .MuiTableBody-root .MuiTableCell-root': { color: '#e2e8f0' } }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'rgba(168, 85, 247, 0.2)' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11, color: '#e2e8f0' }}>Round</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#ef4444' }}>
                  {player1?.username || 'P1'}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#06b6d4' }}>
                  {player2?.username || 'P2'}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: 11, color: '#e2e8f0' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {[1, 2, 3].map((rNum) => {
                const rData = rounds[rNum - 1] || (rNum === 1 && (p1SNum > 0 || p2SNum > 0 || isFinished) ? { p1Score: p1SNum, p2Score: p2SNum } : null);
                const p1ScoreVal = rData && rData.p1Score !== null && rData.p1Score !== undefined ? `${rData.p1Score}%` : (rNum === 1 && isFinished ? `${p1SNum}%` : '-');
                const p2ScoreVal = rData && rData.p2Score !== null && rData.p2Score !== undefined ? `${rData.p2Score}%` : (rNum === 1 && isFinished ? `${p2SNum}%` : '-');
                let roundWinner = null;
                if (rData && p1ScoreVal !== '-' && p2ScoreVal !== '-') {
                  const p1 = Number(rData.p1Score ?? p1SNum);
                  const p2 = Number(rData.p2Score ?? p2SNum);
                  if (p1 > p2) roundWinner = player1?.username;
                  else if (p2 > p1) roundWinner = player2?.username;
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
                        <Typography variant="caption" sx={{ color: '#64748b' }}>Pending</Typography>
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
          <Box sx={{ textAlign: 'center', p: 1.8, background: 'linear-gradient(135deg, #059669, #10b981)', color: '#ffffff', border: '1px solid rgba(110, 231, 183, 0.7)', boxShadow: '0 0 18px rgba(16, 185, 129, 0.5)', borderRadius: 2.5, mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {(p1SNum === p2SNum && (winnerId === 'draw' || !winnerName)) ? '🤝 It is a Tie Game!' : `👑 ${winnerName} Wins the Game!`}
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              Final Power: {p1SNum}% vs {p2SNum}%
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

        <Button fullWidth variant="outlined" onClick={onClose} sx={{ mt: 1, fontWeight: 700, borderRadius: 2.5, textTransform: 'none', color: '#67e8f9', borderColor: 'rgba(103, 232, 249, 0.55)', '&:hover': { borderColor: '#67e8f9', bgcolor: 'rgba(34, 211, 238, 0.1)' } }}>
          Back to Game
        </Button>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN HIGH STRIKER GAME COMPONENT
// ============================================================================
export const HighStrikerGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, soloMode = false }) => {
  const {
    player1,
    player2,
    turnPlayerId,
    rounds = [],
    currentRound = 0,
    p1RoundWins = 0,
    p2RoundWins = 0,
    phase = 'p1',
    p1Hit = null,
    p2Hit = null,
    status,
    winnerId
  } = gameData || {};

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

  const p1SDisplay = Number(gameData?.p1Score ?? gameData?.p1Hit ?? p1Hit ?? p1RoundWins ?? 0);
  const p2SDisplay = Number(gameData?.p2Score ?? gameData?.p2Hit ?? p2Hit ?? p2RoundWins ?? 0);

  // Strike Handler
  const handleStop = useCallback((score) => {
    const current = gameDataRef.current || {};
    const curPhase = current.phase || phase;

    if (curPhase === 'p1') {
      // P1 hit -> send challenge to P2 with P1 score
      onSendGameMessage({
        ...current,
        status: 'invited',
        phase: 'p2_challenge',
        p1Score: score,
        p1Hit: score,
        p1RoundWins: score,
        p2Score: null,
        p2Hit: null,
        turnPlayerId: player2?.id,
        challengerId: player1?.id
      });
    } else if (curPhase === 'p2' || curPhase === 'p2_challenge') {
      // P2 hit -> calculate winner and finish match
      const p1S = Number(current?.p1Score ?? current?.p1Hit ?? p1Hit ?? p1RoundWins ?? 0);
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
        p1Hit: p1S,
        p2Hit: p2S,
        p1RoundWins: p1S,
        p2RoundWins: p2S,
        winnerId: overallWinner,
        turnPlayerId: null
      });
      setScoreSetOpen(true);
    }
  }, [phase, p1Hit, p1RoundWins, player1, player2, onSendGameMessage]);

  const handleNextRound = () => {
    onSendGameMessage({
      ...gameDataRef.current,
      phase: 'p1',
      p1Hit: null,
      p2Hit: null,
      turnPlayerId: player1?.id
    });
  };

  const handlePlayAgain = () => {
    onSendGameMessage({
      ...gameDataRef.current,
      status: 'active',
      rounds: [],
      currentRound: 0,
      p1RoundWins: 0,
      p2RoundWins: 0,
      phase: 'p1',
      p1Hit: null,
      p2Hit: null,
      p1Score: null,
      p2Score: null,
      winnerId: undefined,
      turnPlayerId: player1?.id
    });
    setScoreSetOpen(false);
  };

  const getStatusText = () => {
    if (status === 'finished') {
      const w = winnerId;
      if (w === 'draw') return { text: "🤝 It is a Draw Match!", color: '#f59e0b' };
      if (w === userId) return { text: "🏆 You Won the Match!", color: '#22c55e' };
      const wName = w === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') return { text: `Round ${currentRound} Complete! Check Scores.`, color: '#38bdf8' };
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: "🎮 Your Turn! Time your strike to Ring the Bell!", color: '#22c55e' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is striking...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = p1SDisplay;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target}%! Strike the Bell!`, color: '#f97316' };
      return { text: `⏳ ${player2?.username || 'Player 2'} is striking...`, color: '#94a3b8' };
    }
    return { text: 'Waiting for match to begin...', color: '#94a3b8' };
  };

  const banner = getStatusText();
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
        p: 1.2,
        boxSizing: 'border-box',
        userSelect: 'none',
        borderRadius: 4,
        background: 'linear-gradient(180deg, #0b1020 0%, #1a0f3d 100%)',
        border: '1.5px solid rgba(168, 85, 247, 0.55)',
        boxShadow: '0 0 28px rgba(168, 85, 247, 0.35), inset 0 0 24px rgba(34, 211, 238, 0.06)',
        color: '#e2e8f0'
      }}
    >
      {/* Gaming UI animations */}
      <style>{`
        @keyframes hsStrikePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.07); } }
        @keyframes hsBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes hsGlow { 0%, 100% { opacity: 0.75; } 50% { opacity: 1; } }
      `}</style>

      {!soloMode && (
        <>
          {/* Top Header Card - Gaming HUD */}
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
              bgcolor: 'rgba(8, 6, 28, 0.85)',
              backdropFilter: 'blur(10px)',
              border: '1.5px solid',
              borderColor: isDarkTheme ? 'rgba(34, 211, 238, 0.55)' : 'rgba(34, 211, 238, 0.4)',
              boxShadow: '0 0 14px rgba(34, 211, 238, 0.25), inset 0 0 12px rgba(168, 85, 247, 0.12)'
            }}
          >
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#fb7185', fontWeight: 800, display: 'block', fontSize: 11, textShadow: '0 0 8px rgba(251, 113, 133, 0.7)' }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#fb7185', textShadow: '0 0 8px rgba(251, 113, 133, 0.6)' }}>
                {p1SDisplay}% <span style={{ fontSize: 10, fontWeight: 600, color: '#94a3b8' }}>power</span>
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'center' }}>
              <Chip
                label={`Round ${Math.min(currentRound + 1, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}`}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: 11,
                  height: 22,
                  bgcolor: 'rgba(168, 85, 247, 0.25)',
                  color: '#e9d5ff',
                  border: '1px solid rgba(192, 132, 252, 0.7)',
                  boxShadow: '0 0 10px rgba(168, 85, 247, 0.4)'
                }}
              />
              <Typography
                variant="caption"
                onClick={() => setScoreSetOpen(true)}
                sx={{
                  display: 'block',
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#67e8f9',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  mt: 0.3
                }}
              >
                View Scores
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ color: '#22d3ee', fontWeight: 800, display: 'block', fontSize: 11, textShadow: '0 0 8px rgba(34, 211, 238, 0.7)' }}>
                {player2?.username || 'Player 2'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#22d3ee', textShadow: '0 0 8px rgba(34, 211, 238, 0.6)' }}>
                {p2SDisplay}% <span style={{ fontSize: 10, fontWeight: 600, color: '#94a3b8' }}>power</span>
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
              px: 1.4,
              py: 0.4,
              display: 'block',
              width: '100%',
              boxSizing: 'border-box',
              borderRadius: 2,
              bgcolor: 'rgba(8, 6, 28, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              textShadow: '0 0 8px currentColor',
              letterSpacing: 0.3
            }}
          >
            {banner.text}
          </Typography>
        </>
      )}

      {/* Main Interactive Canvas Engine (When it is your turn) */}
      {showPlayableCanvas && (
        <HighStrikerEngine
          key={`highstriker-canvas-r${currentRound}-${phase}`}
          roundIndex={currentRound}
          targetScore={phase === 'p2' || phase === 'p2_challenge' ? p1SDisplay : null}
          isMyTurn={true}
          onStop={handleStop}
          onOpenScoreSet={() => setScoreSetOpen(true)}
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
            bgcolor: 'rgba(8, 6, 28, 0.75)',
            border: '2px dashed rgba(168, 85, 247, 0.55)',
            boxShadow: 'inset 0 0 28px rgba(168, 85, 247, 0.18)'
          }}
        >
          <Box
            sx={{
              fontSize: 48,
              mb: 1.5,
              filter: 'drop-shadow(0 0 12px rgba(250, 204, 21, 0.7))',
              animation: 'hsBounce 1.5s infinite ease-in-out'
            }}
          >
            🔨
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 900, mb: 0.5, color: '#f5d0fe', textShadow: '0 0 10px rgba(217, 70, 239, 0.6)' }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Striking the Anvil!
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8', mb: 2 }}>
            Waiting for their power strike... You will strike next to beat them!
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setScoreSetOpen(true)}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 2.5,
              color: '#67e8f9',
              borderColor: 'rgba(103, 232, 249, 0.55)',
              '&:hover': { borderColor: '#67e8f9', bgcolor: 'rgba(34, 211, 238, 0.1)' }
            }}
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
            bgcolor: 'rgba(8, 6, 28, 0.88)',
            border: '1.5px solid rgba(168, 85, 247, 0.6)',
            boxShadow: '0 0 24px rgba(168, 85, 247, 0.4)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1, color: '#67e8f9', textShadow: '0 0 12px rgba(34, 211, 238, 0.7)' }}>
            🎉 Round {currentRound} Complete!
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#fb7185', fontWeight: 800 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#fb7185', textShadow: '0 0 8px rgba(251, 113, 133, 0.6)' }}>
                {p1SDisplay}%
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: '#64748b', alignSelf: 'center' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#22d3ee', fontWeight: 800 }}>
                {player2?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#22d3ee', textShadow: '0 0 8px rgba(34, 211, 238, 0.6)' }}>
                {p2SDisplay}%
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
              background: 'linear-gradient(135deg, #0891b2, #6d28d9)',
              boxShadow: '0 0 14px rgba(34, 211, 238, 0.45)'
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
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                boxShadow: '0 0 14px rgba(34, 197, 94, 0.5)'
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
                background: 'linear-gradient(135deg, #f59e0b, #ec4899)',
                boxShadow: '0 0 14px rgba(236, 72, 153, 0.5)'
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
        p1RoundWins={p1SDisplay}
        p2RoundWins={p2SDisplay}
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
export const highStrikerInitialData = (player1, player2) => ({
  gameType: 'highstriker',
  status: 'active',
  player1,
  player2,
  rounds: [],
  currentRound: 0,
  p1RoundWins: 0,
  p2RoundWins: 0,
  phase: 'p1',
  p1Hit: null,
  p2Hit: null,
  p1Score: null,
  p2Score: null,
  turnPlayerId: player1?.id,
  challengerId: player1?.id
});