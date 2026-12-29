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
//  POGO BOWLING 3D - 2-PLAYER RETRO NEON ARCADE GAME (3 ROUNDS x 15 SECONDS)
//  Complete Visual Redesign & 15-Second Timer
//  - Synthwave Neon Bowling Lounge Alley with glowing triangle marquee
//  - 3D polished maple wood perspective lane with dynamic wood grain & reflections
//  - Realistic 10-pin triangle deck with multi-pin deflection physics & collision sparks
//  - 3D rolling bowling ball with rotating finger holes, roll spin & curve hook
//  - Dynamic swipe aim trajectory guide with live power indicator
//  - 15-second high-energy countdown timer per turn with audio warnings
//  - Preserves 100% of socket/turn message logic, scoring, and data contracts
// ============================================================================

const TOTAL_ROUNDS = 3;
const ROUND_TIME_SECONDS = 15;
const CANVAS_W = 320;
const CANVAS_H = 480;

// ============================================================================
//  WEB AUDIO API ZERO-LATENCY SYNTHESIZER
// ============================================================================
class BowlingAudioSynthesizer {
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

  playRoll() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(85, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.45);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    } catch (e) {}
  }

  playPinCrash(count = 1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const freqs = [360, 480, 620, 780, 960, 1150];
      const pinsToSound = Math.min(count + 1, freqs.length);
      for (let i = 0; i < pinsToSound; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freqs[i] + (Math.random() - 0.5) * 60, t + i * 0.02);
        gain.gain.setValueAtTime(0.2, t + i * 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.02 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.02);
        osc.stop(t + i * 0.02 + 0.2);
      }
    } catch (e) {}
  }

  playStrike() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.06);
        gain.gain.setValueAtTime(0.22, t + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.45);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.06);
        osc.stop(t + idx * 0.06 + 0.45);
      });
    } catch (e) {}
  }

  playTick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(950, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }

  playBuzzer() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, t);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    } catch (e) {}
  }
}

const audio = new BowlingAudioSynthesizer();

// ============================================================================
//  STANDARD 10-PIN TRIANGLE FORMATION
// ============================================================================
const INITIAL_PINS = [
  // Row 1 (Headpin #1)
  { id: 1, row: 1, x: CANVAS_W / 2, y: 176, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  // Row 2 (#2, #3)
  { id: 2, row: 2, x: CANVAS_W / 2 - 12, y: 168, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  { id: 3, row: 2, x: CANVAS_W / 2 + 12, y: 168, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  // Row 3 (#4, #5, #6)
  { id: 4, row: 3, x: CANVAS_W / 2 - 24, y: 160, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  { id: 5, row: 3, x: CANVAS_W / 2, y: 160, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  { id: 6, row: 3, x: CANVAS_W / 2 + 24, y: 160, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  // Row 4 (#7, #8, #9, #10)
  { id: 7, row: 4, x: CANVAS_W / 2 - 36, y: 152, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  { id: 8, row: 4, x: CANVAS_W / 2 - 12, y: 152, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  { id: 9, row: 4, x: CANVAS_W / 2 + 12, y: 152, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 },
  { id: 10, row: 4, x: CANVAS_W / 2 + 36, y: 152, knocked: false, rot: 0, vx: 0, vy: 0, vRot: 0 }
];

// Color palette for available bowling balls
const BALL_PALETTES = {
  red: {
    base: '#e11d48',
    light: '#fda4af',
    dark: '#881337',
    glow: 'rgba(225, 29, 72, 0.5)'
  },
  blue: {
    base: '#2563eb',
    light: '#93c5fd',
    dark: '#1e3a8a',
    glow: 'rgba(37, 99, 235, 0.5)'
  },
  yellow: {
    base: '#eab308',
    light: '#fef08a',
    dark: '#854d0e',
    glow: 'rgba(234, 179, 8, 0.5)'
  },
  purple: {
    base: '#9333ea',
    light: '#d8b4fe',
    dark: '#581c87',
    glow: 'rgba(147, 51, 234, 0.5)'
  },
  cyan: {
    base: '#06b6d4',
    light: '#a5f3fc',
    dark: '#164e63',
    glow: 'rgba(6, 182, 212, 0.5)'
  }
};

// ============================================================================
//  CANVAS POGO BOWLING ENGINE (15-SECOND ROUND)
// ============================================================================
const PogoBowlingEngine = ({
  roundIndex = 0,
  bestScore = 300,
  player1Name = 'Player 1',
  player2Name = 'Player 2',
  isMyTurn = true,
  onRoundOver,
  onOpenScoreSet,
  onScoreUpdate
}) => {
  const canvasRef = useRef(null);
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
  const [selectedColor, setSelectedColor] = useState('red');
  const [hasRolledOnce, setHasRolledOnce] = useState(false);

  const stateRef = useRef({
    score: 0,
    timeLeft: ROUND_TIME_SECONDS,
    isRoundOver: false,
    hasSentScore: false,
    selectedColor: 'red',
    rollCount: 0,
    ball: {
      x: CANVAS_W / 2 + 25,
      y: 395,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0,
      rollAngle: 0,
      radius: 21,
      isRolling: false
    },
    pins: JSON.parse(JSON.stringify(INITIAL_PINS)),
    particles: [],
    popups: [],
    dragStart: null,
    currentDrag: null,
    lastTime: performance.now()
  });

  const toggleSound = (e) => {
    e?.stopPropagation();
    const next = !soundOn;
    setSoundOn(next);
    audio.enabled = next;
  };

  // Drag / Swipe pointer handlers
  const handlePointerDown = (e) => {
    const s = stateRef.current;
    if (s.isRoundOver || s.ball.isRolling) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX == null) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    // Ball picker click zone check (Bottom bar)
    if (y > CANVAS_H - 44 && x < 160) {
      return;
    }

    // Touch/click in lower half of lane near ball to begin aim
    if (y > 270) {
      s.dragStart = { x, y };
      s.currentDrag = { x, y };
    }
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragStart || s.ball.isRolling || s.isRoundOver) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX == null) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    s.currentDrag = { x, y };
  };

  const handlePointerUp = () => {
    const s = stateRef.current;
    if (!s.dragStart || !s.currentDrag || s.ball.isRolling || s.isRoundOver) {
      s.dragStart = null;
      s.currentDrag = null;
      return;
    }

    const dx = s.currentDrag.x - s.dragStart.x;
    const dy = s.dragStart.y - s.currentDrag.y; // Positive swipe upward

    if (dy > 18) {
      s.ball.isRolling = true;
      s.rollCount += 1;
      setHasRolledOnce(true);
      // Realistic speed scaling with swipe magnitude
      const speed = Math.min(Math.max(dy * 0.08, 4.5), 9.6);
      s.ball.vy = -speed;
      s.ball.vx = Math.min(Math.max(dx * 0.045, -3.2), 3.2);
      s.ball.spin = dx * 0.006; // Spin hook
      s.ball.vz = 0.026;
      audio.playRoll();
    }

    s.dragStart = null;
    s.currentDrag = null;
  };

  // 15-Second Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      stateRef.current.timeLeft -= 1;
      const cur = Math.max(0, stateRef.current.timeLeft);
      setTimeLeft(cur);

      // Warning ticks in last 4 seconds
      if (cur <= 4 && cur > 0) {
        audio.playTick();
      }

      if (cur <= 0) {
        clearInterval(timer);
        stateRef.current.isRoundOver = true;
        setIsRoundOver(true);
        audio.playBuzzer();
        setTimeout(() => {
          if (!stateRef.current.hasSentScore) {
            stateRef.current.hasSentScore = true;
            if (onRoundOver) onRoundOver(stateRef.current.score);
          }
        }, 1000);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [onRoundOver]);

  // Main Canvas Render & Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    stateRef.current.score = 0;
    stateRef.current.timeLeft = ROUND_TIME_SECONDS;
    stateRef.current.isRoundOver = false;
    stateRef.current.hasSentScore = false;
    stateRef.current.pins = JSON.parse(JSON.stringify(INITIAL_PINS));
    stateRef.current.particles = [];
    stateRef.current.popups = [];
    stateRef.current.rollCount = 0;
    setScore(0);
    setTimeLeft(ROUND_TIME_SECONDS);
    setIsRoundOver(false);

    // ========================================================================
    //  RENDER: NEON BOWLING ALLEY & RETRO MARQUEE
    // ========================================================================
    const drawAlleyBackground = (time) => {
      // 1. Synthwave Dark Club Interior
      const ceilingGrad = ctx.createLinearGradient(0, 0, 0, 185);
      ceilingGrad.addColorStop(0, '#060411');
      ceilingGrad.addColorStop(0.65, '#0e0924');
      ceilingGrad.addColorStop(1, '#19113b');
      ctx.fillStyle = ceilingGrad;
      ctx.fillRect(0, 0, CANVAS_W, 185);

      // Ceiling Neon Light Bars (Cyan & Magenta perspective beams)
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(CANVAS_W / 2 - 50, 90);
      ctx.moveTo(CANVAS_W, 20);
      ctx.lineTo(CANVAS_W / 2 + 50, 90);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)';
      ctx.shadowColor = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(CANVAS_W / 2 - 35, 75);
      ctx.moveTo(CANVAS_W - 20, 0);
      ctx.lineTo(CANVAS_W / 2 + 35, 75);
      ctx.stroke();
      ctx.restore();

      // Brick Pillar Backdrop Behind Pins
      const brickX = CANVAS_W / 2 - 52;
      const brickW = 104;
      const brickY = 52;
      const brickH = 120;

      const brickGrad = ctx.createLinearGradient(brickX, 0, brickX + brickW, 0);
      brickGrad.addColorStop(0, '#451a03');
      brickGrad.addColorStop(0.5, '#78350f');
      brickGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = brickGrad;
      ctx.fillRect(brickX, brickY, brickW, brickH);

      // Mortar lines
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.4)';
      ctx.lineWidth = 1;
      for (let by = brickY + 6; by < brickY + brickH; by += 9) {
        ctx.beginPath();
        ctx.moveTo(brickX, by);
        ctx.lineTo(brickX + brickW, by);
        ctx.stroke();
      }

      // Spotlight cone on the pin deck
      ctx.save();
      const spotGrad = ctx.createRadialGradient(
        CANVAS_W / 2, 168, 5,
        CANVAS_W / 2, 168, 70
      );
      spotGrad.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
      spotGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.12)');
      spotGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = spotGrad;
      ctx.beginPath();
      ctx.ellipse(CANVAS_W / 2, 168, 65, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Large Glowing Triangular Retro Neon Sign: "BOWLING CLUB"
      ctx.save();
      const signY = 66;

      // Outer triangular neon tube with pulse
      const pulse = Math.sin(time * 0.004) * 2;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12 + pulse;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2, signY + 62);
      ctx.lineTo(CANVAS_W / 2 - 62, signY);
      ctx.lineTo(CANVAS_W / 2 + 62, signY);
      ctx.closePath();
      ctx.stroke();

      // Inner triangle accent ring
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2, signY + 54);
      ctx.lineTo(CANVAS_W / 2 - 50, signY + 5);
      ctx.lineTo(CANVAS_W / 2 + 50, signY + 5);
      ctx.closePath();
      ctx.stroke();

      // Top White Bowling Pin Silhouette & Red Ball inside Marquee
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#ffffff';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(CANVAS_W / 2 - 16, signY - 14, 7, 16, -0.2, 0, Math.PI * 2);
      ctx.ellipse(CANVAS_W / 2 + 16, signY - 14, 7, 16, 0.2, 0, Math.PI * 2);
      ctx.ellipse(CANVAS_W / 2, signY - 18, 8, 19, 0, 0, Math.PI * 2);
      ctx.fill();

      // Center red ball in crown
      ctx.fillStyle = '#ef4444';
      ctx.shadowColor = '#ef4444';
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2, signY - 4, 13, 0, Math.PI * 2);
      ctx.fill();

      // "BOWLING" Neon Text
      ctx.font = '900 17px "Impact", "Arial Black", sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = 10;
      ctx.textAlign = 'center';
      ctx.fillText('BOWLING', CANVAS_W / 2, signY + 23);

      // "CLUB" Neon Text
      ctx.font = '900 14px "Impact", "Arial Black", sans-serif';
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.fillText('CLUB', CANVAS_W / 2, signY + 41);

      // Side Neon Retro Orbs
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(CANVAS_W / 2 - 92, 92, 13, 0, Math.PI * 2);
      ctx.arc(CANVAS_W / 2 + 92, 92, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    // ========================================================================
    //  RENDER: 3D PERSPECTIVE MAPLE WOOD LANE & GUTTERS
    // ========================================================================
    const drawLane = () => {
      ctx.save();
      const laneNearLeft = 38;
      const laneNearRight = CANVAS_W - 38;
      const laneNearY = 465;

      const laneFarLeft = 112;
      const laneFarRight = CANVAS_W - 112;
      const laneFarY = 175;

      // 1. Gutters (Dark slate with neon glowing drop-rails)
      // Left gutter
      const gutterLeftGrad = ctx.createLinearGradient(0, 0, laneNearLeft, 0);
      gutterLeftGrad.addColorStop(0, '#090d16');
      gutterLeftGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = gutterLeftGrad;
      ctx.beginPath();
      ctx.moveTo(12, laneNearY);
      ctx.lineTo(laneNearLeft, laneNearY);
      ctx.lineTo(laneFarLeft, laneFarY);
      ctx.lineTo(92, laneFarY);
      ctx.closePath();
      ctx.fill();

      // Right gutter
      const gutterRightGrad = ctx.createLinearGradient(laneNearRight, 0, CANVAS_W, 0);
      gutterRightGrad.addColorStop(0, '#1e293b');
      gutterRightGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = gutterRightGrad;
      ctx.beginPath();
      ctx.moveTo(laneNearRight, laneNearY);
      ctx.lineTo(CANVAS_W - 12, laneNearY);
      ctx.lineTo(CANVAS_W - 92, laneFarY);
      ctx.lineTo(laneFarRight, laneFarY);
      ctx.closePath();
      ctx.fill();

      // Neon Cyan Gutter Rails
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00f2fe';
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.moveTo(laneNearLeft, laneNearY);
      ctx.lineTo(laneFarLeft, laneFarY);
      ctx.moveTo(laneNearRight, laneNearY);
      ctx.lineTo(laneFarRight, laneFarY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 2. Polished Maple Wood Lane Planks
      const woodGrad = ctx.createLinearGradient(0, laneFarY, 0, laneNearY);
      woodGrad.addColorStop(0, '#fde68a');
      woodGrad.addColorStop(0.3, '#fef08a');
      woodGrad.addColorStop(0.7, '#fef9c3');
      woodGrad.addColorStop(1, '#fffbeb');

      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.moveTo(laneFarLeft, laneFarY);
      ctx.lineTo(laneFarRight, laneFarY);
      ctx.lineTo(laneNearRight, laneNearY);
      ctx.lineTo(laneNearLeft, laneNearY);
      ctx.closePath();
      ctx.fill();

      // Longitudinal Wood Plank Seams in Perspective
      const numPlanks = 9;
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.16)';
      ctx.lineWidth = 1;
      for (let p = 1; p < numPlanks; p++) {
        const factor = p / numPlanks;
        const topX = laneFarLeft + factor * (laneFarRight - laneFarLeft);
        const botX = laneNearLeft + factor * (laneNearRight - laneNearLeft);
        ctx.beginPath();
        ctx.moveTo(topX, laneFarY);
        ctx.lineTo(botX, laneNearY);
        ctx.stroke();
      }

      // Chevron Guide Arrows (Vibrant alternating Ruby Red and Amber)
      const numChevrons = 11;
      for (let i = 0; i < numChevrons; i++) {
        const t = i / numChevrons;
        const cy = laneFarY + 28 + t * (laneNearY - laneFarY - 95);
        const cw = 12 + t * 26;
        const color = i % 2 === 0 ? '#ef4444' : '#f59e0b';

        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.moveTo(CANVAS_W / 2 + 8, cy);
        ctx.lineTo(CANVAS_W / 2 + 8 + cw / 2, cy - 7);
        ctx.lineTo(CANVAS_W / 2 + 8 + cw, cy);
        ctx.lineTo(CANVAS_W / 2 + 8 + cw / 2, cy + 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Foul Line Indicator at the Near Lane Edge
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(laneNearLeft - 4, laneNearY - 12);
      ctx.lineTo(laneNearRight + 4, laneNearY - 12);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.restore();
    };

    // ========================================================================
    //  RENDER: 10 BOWLING PINS WITH 3D SHADING & KNOCK PHYSICS
    // ========================================================================
    const drawPins = (pins) => {
      // Sort pins by Y so back rows render before front rows
      const sorted = [...pins].sort((a, b) => a.y - b.y);

      sorted.forEach((pin) => {
        ctx.save();
        ctx.translate(pin.x, pin.y);
        ctx.rotate(pin.rot);

        // Perspective scale based on pin Y
        const pinScale = Math.min(Math.max((pin.y - 120) / 70, 0.72), 1.05);
        ctx.scale(pinScale, pinScale);

        // Contact drop shadow on polished lane
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 9, 6.5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (!pin.knocked) {
          // Upright Pin Body with metallic glossy gradient
          const pinGrad = ctx.createLinearGradient(-5, 0, 5, 0);
          pinGrad.addColorStop(0, '#e2e8f0');
          pinGrad.addColorStop(0.35, '#ffffff');
          pinGrad.addColorStop(0.7, '#f8fafc');
          pinGrad.addColorStop(1, '#cbd5e1');

          ctx.fillStyle = pinGrad;
          ctx.beginPath();
          ctx.arc(0, -13, 3.8, 0, Math.PI * 2); // Head
          ctx.ellipse(0, -2, 5.2, 8.5, 0, 0, Math.PI * 2); // Belly
          ctx.fill();

          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 0.8;
          ctx.stroke();

          // Double Crimson Neck Rings
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(-3.2, -11, 6.4, 1.8);
          ctx.fillRect(-3.8, -7.8, 7.6, 1.8);

          // Specular gleam dot on head
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(-1.2, -14.2, 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Knocked Pin Tumbling
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.beginPath();
          ctx.arc(0, -6, 3.2, 0, Math.PI * 2);
          ctx.ellipse(0, 0, 4.4, 7.5, 0.35, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-2.5, -5, 5, 1.5);
        }

        ctx.restore();
      });
    };

    // ========================================================================
    //  RENDER: GLOSSY 3D BOWLING BALL WITH ROTATION & AIM TRAJECTORY
    // ========================================================================
    const drawBall = (s) => {
      ctx.save();
      const b = s.ball;

      // 3D perspective scale: 1.0 (near user) down to 0.4 (at far pin deck)
      const currentScale = Math.max(0.38, 1.0 - b.z * 0.62);
      const drawR = b.radius * currentScale;

      // Drop shadow on lane
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + drawR * 0.88, drawR * 1.05, drawR * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ball Color & Metallic Specular Gradient
      const pal = BALL_PALETTES[s.selectedColor] || BALL_PALETTES.red;

      // Ambient ball glow
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = b.isRolling ? 14 : 8;

      const ballGrad = ctx.createRadialGradient(
        b.x - drawR * 0.32,
        b.y - drawR * 0.35,
        drawR * 0.08,
        b.x,
        b.y,
        drawR
      );
      ballGrad.addColorStop(0, '#ffffff');
      ballGrad.addColorStop(0.25, pal.light);
      ballGrad.addColorStop(0.72, pal.base);
      ballGrad.addColorStop(1, pal.dark);

      ctx.fillStyle = ballGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, drawR, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 3 Rotating Finger Holes (Realistic 3D rolling illusion)
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rollAngle);

      ctx.fillStyle = '#0f172a';
      const holeR = Math.max(1.4, 3.2 * currentScale);
      ctx.beginPath();
      ctx.arc(-drawR * 0.22, -drawR * 0.16, holeR, 0, Math.PI * 2);
      ctx.arc(drawR * 0.22, -drawR * 0.16, holeR, 0, Math.PI * 2);
      ctx.arc(0, drawR * 0.18, holeR * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Drag Aim Guide Line & Dynamic Trajectory Dots
      if (s.dragStart && s.currentDrag && !b.isRolling) {
        const dx = s.currentDrag.x - s.dragStart.x;
        const dy = s.dragStart.y - s.currentDrag.y;
        const power = Math.min(Math.max(dy / 120, 0.2), 1.0);

        ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + power * 0.4})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 5]);

        const aimTargetX = b.x + dx * 0.85;
        const aimTargetY = b.y - Math.min(Math.max(dy * 1.3, 50), 180);

        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x + dx * 0.4, b.y - 60, aimTargetX, aimTargetY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Target Reticle
        ctx.strokeStyle = pal.base;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(aimTargetX, aimTargetY, 8 + power * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    };

    // ========================================================================
    //  RENDER: PARTICLES & SPARKS ON COLLISION
    // ========================================================================
    const drawParticles = (s) => {
      s.particles.forEach((p) => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    };

    // ========================================================================
    //  RENDER: HUD WITH 15-SECOND COUNTDOWN & MINI 10-PIN MATRIX
    // ========================================================================
    const drawHUD = (s) => {
      ctx.save();

      // --- Left Player Card Avatar ---
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(12, 12, 48, 48, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '24px sans-serif';
      ctx.fillText('👤', 23, 45);

      // Mini 10-pin triangle indicator for Player 1
      const drawMiniPins = (startX, startY) => {
        const pinOffsets = [
          [10, 0],
          [6, 4], [14, 4],
          [2, 8], [10, 8], [18, 8],
          [-2, 12], [6, 12], [14, 12], [22, 12]
        ];
        pinOffsets.forEach(([px, py], idx) => {
          const isKnocked = s.pins[idx]?.knocked;
          ctx.fillStyle = isKnocked ? '#475569' : '#22c55e';
          ctx.beginPath();
          ctx.arc(startX + px, startY + py, 2, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      drawMiniPins(26, 68);

      // --- Right Player Card Avatar ---
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W - 60, 12, 48, 48, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '24px sans-serif';
      ctx.fillText('🕶️', CANVAS_W - 49, 45);
      drawMiniPins(CANVAS_W - 47, 68);

      // --- Center Score Diamond ---
      ctx.fillStyle = 'rgba(124, 58, 237, 0.9)';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W / 2 - 32, 10, 64, 24, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 15px "Impact", "Arial Black", sans-serif';
      ctx.fillStyle = '#4ade80';
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 6;
      ctx.textAlign = 'center';
      ctx.fillText(`${s.score} PTS`, CANVAS_W / 2, 27);
      ctx.shadowBlur = 0;

      // --- 15-SECOND COUNTDOWN TIMER BADGE ---
      const isUrgent = s.timeLeft <= 4;
      const timerBg = isUrgent ? '#ef4444' : '#f59e0b';
      ctx.fillStyle = timerBg;
      ctx.strokeStyle = isUrgent ? '#fee2e2' : '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = isUrgent ? '#ef4444' : '#f59e0b';
      ctx.shadowBlur = isUrgent ? 12 : 4;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W / 2 - 38, 38, 76, 22, 11);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⏱️ ${s.timeLeft}s`, CANVAS_W / 2, 53);
      ctx.shadowBlur = 0;

      // --- Bottom-Left Colored Ball Selector Rack ---
      const rackX = 12;
      const rackY = CANVAS_H - 42;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(rackX, rackY, 136, 32, 16);
      ctx.fill();
      ctx.stroke();

      const colorList = ['red', 'blue', 'yellow', 'purple', 'cyan'];
      colorList.forEach((colName, idx) => {
        const pal = BALL_PALETTES[colName];
        const cx = rackX + 16 + idx * 26;
        const cy = rackY + 16;

        ctx.fillStyle = pal.base;
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.fill();

        if (s.selectedColor === colName) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 6;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      });

      // Swipe instruction hint if idle & first roll
      if (s.rollCount === 0 && !s.ball.isRolling && !s.dragStart) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.beginPath();
        ctx.roundRect(CANVAS_W / 2 - 80, CANVAS_H - 85, 160, 26, 13);
        ctx.fill();

        ctx.font = '700 11px sans-serif';
        ctx.fillStyle = '#facc15';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ SWIPE UP TO BOWL!', CANVAS_W / 2, CANVAS_H - 68);
      }

      ctx.restore();
    };

    // ========================================================================
    //  RENDER: FLOATING POPUPS (STRIKE! / +SCORE)
    // ========================================================================
    const drawPopups = (s) => {
      s.popups.forEach((pop) => {
        ctx.save();
        ctx.font = '900 24px "Impact", "Arial Black", sans-serif';
        ctx.fillStyle = pop.color || '#facc15';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.textAlign = 'center';
        ctx.globalAlpha = Math.max(0, pop.alpha);
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });
    };

    // ========================================================================
    //  MAIN ANIMATION & PHYSICS TICK
    // ========================================================================
    const render = (time) => {
      const s = stateRef.current;
      const dt = Math.min((time - s.lastTime) / 1000, 0.05);
      s.lastTime = time;

      // Update Rolling Ball Physics
      if (s.ball.isRolling) {
        s.ball.y += s.ball.vy;
        s.ball.x += s.ball.vx;
        s.ball.z += s.ball.vz;
        s.ball.vx += s.ball.spin; // Curve hook spin
        s.ball.rollAngle += -s.ball.vy * 0.08; // 3D roll spin

        // Check Pin Collisions
        if (s.ball.y <= 186 && s.ball.y >= 142) {
          let newlyKnocked = 0;
          s.pins.forEach((pin) => {
            if (!pin.knocked) {
              const dist = Math.hypot(s.ball.x - pin.x, s.ball.y - pin.y);
              if (dist < 19) {
                pin.knocked = true;
                pin.rot = (Math.random() - 0.5) * 1.8;
                pin.vx = (Math.random() - 0.5) * 5 + s.ball.vx * 0.4;
                pin.vy = -Math.random() * 2.5 + s.ball.vy * 0.3;
                pin.vRot = (Math.random() - 0.5) * 6;
                newlyKnocked += 1;

                // Spawn spark particles on pin impact
                for (let k = 0; k < 6; k++) {
                  s.particles.push({
                    x: pin.x,
                    y: pin.y,
                    vx: (Math.random() - 0.5) * 90,
                    vy: (Math.random() - 0.5) * 90,
                    size: Math.random() * 2.5 + 1.2,
                    color: Math.random() > 0.5 ? '#facc15' : '#ffffff',
                    alpha: 1.0,
                    life: 0.45
                  });
                }
              }
            }
          });

          // Pin-to-pin deflection chain reaction
          s.pins.forEach((p1) => {
            if (p1.knocked && Math.abs(p1.vx) > 0.5) {
              s.pins.forEach((p2) => {
                if (!p2.knocked) {
                  const pDist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
                  if (pDist < 16) {
                    p2.knocked = true;
                    p2.rot = (Math.random() - 0.5) * 1.5;
                    p2.vx = p1.vx * 0.7;
                    p2.vy = p1.vy * 0.7;
                    newlyKnocked += 1;
                  }
                }
              });
            }
          });

          if (newlyKnocked > 0) {
            const addedScore = newlyKnocked * 10;
            s.score += addedScore;
            setScore(s.score);
            audio.playPinCrash(newlyKnocked);

            // Check Strike (All 10 knocked down)
            if (s.pins.every((p) => p.knocked)) {
              s.score += 50; // Strike Bonus
              setScore(s.score);
              audio.playStrike();
              s.popups.push({
                x: CANVAS_W / 2,
                y: 190,
                text: '⚡ STRIKE! +150',
                color: '#facc15',
                alpha: 1.0,
                life: 1.3
              });
            } else {
              s.popups.push({
                x: CANVAS_W / 2,
                y: 190,
                text: `+${addedScore}`,
                color: '#38bdf8',
                alpha: 1.0,
                life: 0.95
              });
            }
          }
        }

        // Reset Ball after roll completes
        if (s.ball.y < 130 || s.ball.x < 24 || s.ball.x > CANVAS_W - 24) {
          s.ball.isRolling = false;
          s.ball.x = CANVAS_W / 2 + 25;
          s.ball.y = 395;
          s.ball.z = 0;
          s.ball.vx = 0;
          s.ball.vy = 0;
          s.ball.vz = 0;
          s.ball.spin = 0;

          // If all pins knocked or deck cleared, rack up fresh 10 pins!
          if (s.pins.every((p) => p.knocked)) {
            setTimeout(() => {
              s.pins = JSON.parse(JSON.stringify(INITIAL_PINS));
            }, 600);
          }
        }
      }

      // Update Pin kinematics
      s.pins.forEach((pin) => {
        if (pin.knocked) {
          pin.x += pin.vx * dt * 40;
          pin.y += pin.vy * dt * 40;
          pin.rot += (pin.vRot || 0) * dt;
          pin.vx *= 0.94;
          pin.vy *= 0.94;
        }
      });

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        p.alpha = p.life / 0.45;
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      // Update Popups
      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y -= 24 * dt;
        pop.life -= dt;
        pop.alpha = pop.life;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      // ======================================================================
      //  DRAW CANVAS SCENE
      // ======================================================================
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // 1. Neon Alley & Retro Sign
      drawAlleyBackground(time);

      // 2. 3D Perspective Maple Lane
      drawLane();

      // 3. 10 Bowling Pins
      drawPins(s.pins);

      // 4. Glossy Bowling Ball
      drawBall(s);

      // 5. Sparks & FX
      drawParticles(s);

      // 6. Popups
      drawPopups(s);

      // 7. HUD & Timer
      drawHUD(s);

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [roundIndex, bestScore, onRoundOver]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: CANVAS_W,
        height: CANVAS_H,
        borderRadius: 4,
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(0,0,0,0.55), 0 0 35px rgba(236, 72, 153, 0.25)',
        cursor: 'grab',
        touchAction: 'none',
        mx: 'auto',
        userSelect: 'none',
        border: '2px solid rgba(236, 72, 153, 0.35)',
        background: '#060411'
      }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      onClick={(e) => {
        // Color selection handling on canvas bottom rack
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const clientX = e.clientX;
        const clientY = e.clientY;
        const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
        const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

        if (y > CANVAS_H - 44 && x < 155) {
          const colorList = ['red', 'blue', 'yellow', 'purple', 'cyan'];
          const idx = Math.floor((x - 12) / 26);
          if (idx >= 0 && idx < colorList.length) {
            const chosen = colorList[idx];
            setSelectedColor(chosen);
            stateRef.current.selectedColor = chosen;
          }
        }
      }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />

      {/* Top Floating Control Bar */}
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
            bgcolor: 'rgba(15, 23, 42, 0.85)',
            color: '#ec4899',
            border: '1px solid rgba(236, 72, 153, 0.45)',
            backdropFilter: 'blur(6px)'
          }}
        />

        <Box sx={{ display: 'flex', gap: 0.6, pointerEvents: 'auto' }}>
          <IconButton
            size="small"
            onClick={toggleSound}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.85)',
              color: soundOn ? '#22c55e' : '#94a3b8',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 1)' }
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
              bgcolor: 'rgba(15, 23, 42, 0.85)',
              color: '#ec4899',
              border: '1px solid rgba(236, 72, 153, 0.45)',
              textTransform: 'none',
              backdropFilter: 'blur(6px)',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 1)' }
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
            bottom: 75,
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'rgba(15, 23, 42, 0.94)',
            border: '2px solid #ec4899',
            borderRadius: 3.5,
            px: 3,
            py: 1.4,
            textAlign: 'center',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 30px rgba(236, 72, 153, 0.45)',
            zIndex: 15
          }}
        >
          <Typography sx={{ color: '#ec4899', fontWeight: 900, fontSize: 17, letterSpacing: 0.5 }}>
            ⏱️ TIME UP!
          </Typography>
          <Typography sx={{ color: '#facc15', fontWeight: 800, fontSize: 13, mt: 0.3 }}>
            Round Score: {score} pts
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
//  SCORE SET MODAL FOR POGO BOWLING (15-SECOND FORMAT)
// ============================================================================
const BowlingScoreSetDialog = ({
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
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          p: 1.2,
          bgcolor: '#0f172a',
          color: '#ffffff',
          border: '1px solid rgba(236, 72, 153, 0.3)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)'
        }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 19, letterSpacing: 0.5, color: '#facc15' }}>
        🎳 Pogo Bowling - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Comparison */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-around',
            mb: 2,
            p: 1.5,
            bgcolor: 'rgba(30, 41, 59, 0.8)',
            borderRadius: 2.5,
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#ec4899', fontWeight: 800, display: 'block' }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#ec4899' }}>
              {p1TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Points</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#94a3b8' }}>VS</Typography>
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

        {/* Round by Round Table (15s Rounds) */}
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 2,
            mb: 2,
            bgcolor: 'transparent'
          }}
        >
          <Table size="small">
            <TableHead sx={{ bgcolor: 'rgba(30, 41, 59, 0.6)' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11, color: '#94a3b8' }}>Round (15s)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#ec4899' }}>
                  {player1?.username || 'P1'}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#0ea5e9' }}>
                  {player2?.username || 'P2'}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, fontSize: 11, color: '#94a3b8' }}>Status</TableCell>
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
                    <TableCell sx={{ fontWeight: 700, color: '#e2e8f0' }}>Round {rNum}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800, color: '#ec4899' }}>{p1Score}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800, color: '#0ea5e9' }}>{p2Score}</TableCell>
                    <TableCell align="right">
                      {roundWinner ? (
                        <Chip
                          label={roundWinner}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: 10,
                            fontWeight: 800,
                            bgcolor: roundWinner === 'Tie' ? 'rgba(148, 163, 184, 0.2)' : 'rgba(236, 72, 153, 0.25)',
                            color: roundWinner === 'Tie' ? '#94a3b8' : '#ec4899',
                            border: '1px solid rgba(236, 72, 153, 0.4)'
                          }}
                        />
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Pending</Typography>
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
          <Box
            sx={{
              textAlign: 'center',
              p: 1.5,
              bgcolor: 'rgba(236, 72, 153, 0.18)',
              border: '1px solid #ec4899',
              color: '#ffffff',
              borderRadius: 2.5,
              mb: 1.5
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {winnerId === 'draw'
                ? '🤝 It is a Tie Match!'
                : `🏆 ${winnerId === player1?.id ? player1?.username : player2?.username} Wins the Match!`}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose} sx={{ fontWeight: 700, color: '#94a3b8' }}>Close</Button>
          {!isFinished && onNextRound && (
            <Button
              variant="contained"
              onClick={onNextRound}
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #ec4899, #db2777)',
                textTransform: 'none'
              }}
            >
              Next Round ▶
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN POGO BOWLING GAME COMPONENT (PRESERVES ALL INTERFACES & LOGIC)
// ============================================================================
export const PogoBowlingGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, onScoreUpdate, soloMode = false }) => {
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
  const isMyTurn =
    (status === 'active' || (isP1 && phase === 'p1') || (isP2 && (phase === 'p2' || phase === 'p2_challenge'))) &&
    (turnPlayerId === userId || (!turnPlayerId && isP1));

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
      // Player 1 finished challenge round -> Send challenge to Player 2 with score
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
      // Player 2 finished their challenge round -> Calculate match winner & finish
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
      if (winnerId === userId) return { text: '🏆 You Won the Match!', color: '#ec4899' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') {
      return { text: `Round ${currentRound} Finished! Check Score Set.`, color: '#38bdf8' };
    }
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: `🎮 Your Turn (15s) - Swipe to strike the pins!`, color: '#ec4899' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is bowling...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} pins! (15s clock)`, color: '#ec4899' };
      return { text: `⏳ ${player2?.username || 'Player 2'} is bowling...`, color: '#94a3b8' };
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
              px: 1.5,
              py: 1,
              mb: 1.2,
              borderRadius: 3,
              bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.85)' : 'rgba(241, 245, 249, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid',
              borderColor: isDarkTheme ? 'rgba(236, 72, 153, 0.3)' : 'rgba(236, 72, 153, 0.25)',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)'
            }}
          >
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#ec4899', fontWeight: 900, display: 'block', fontSize: 11 }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#ec4899' }}>
                {p1TotalScore} <span style={{ fontSize: 10, fontWeight: 700 }}>pts</span>
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'center' }}>
              <Chip
                label={`Round ${Math.min(currentRound + 1, TOTAL_ROUNDS)}/${TOTAL_ROUNDS} • 15s`}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: 10.5,
                  bgcolor: 'rgba(236, 72, 153, 0.15)',
                  color: '#ec4899',
                  border: '1px solid rgba(236, 72, 153, 0.35)',
                  height: 22
                }}
              />
              <Typography
                variant="caption"
                onClick={() => setScoreSetOpen(true)}
                sx={{
                  display: 'block',
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#38bdf8',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  mt: 0.3
                }}
              >
                View Scores
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 900, display: 'block', fontSize: 11 }}>
                {player2?.username || 'Player 2'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2TotalScore} <span style={{ fontSize: 10, fontWeight: 700 }}>pts</span>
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
              display: 'block',
              letterSpacing: 0.3
            }}
          >
            {banner.text}
          </Typography>
        </>
      )}

      {/* Main Interactive Canvas Engine (When it is your turn) */}
      {showPlayableCanvas && (
        <PogoBowlingEngine
          key={`engine-${engineKey}-${phase}-${currentRound}`}
          roundIndex={currentRound}
          isMyTurn={true}
          bestScore={Math.max(p1TotalScore, p2TotalScore, 300)}
          player1Name={player1?.username || 'P1'}
          player2Name={player2?.username || 'P2'}
          onRoundOver={handleRoundOver}
          onOpenScoreSet={() => setScoreSetOpen(true)}
          onScoreUpdate={onScoreUpdate}
        />
      )}

      {/* Spectator Screen (When waiting for opponent) */}
      {isSpectating && (
        <Box
          sx={{
            width: CANVAS_W,
            height: 260,
            borderRadius: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            textAlign: 'center',
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.85)' : 'rgba(241, 245, 249, 0.9)',
            border: '2px dashed',
            borderColor: '#ec4899',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            maxWidth: '100%'
          }}
        >
          <Typography sx={{ fontSize: 44, mb: 1, animation: 'bounce 1.5s infinite' }}>
            🎳
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 900, mb: 0.5, color: '#facc15' }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Bowling!
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2.5, px: 2 }}>
            15-second bowling clock running... Get ready to roll next!
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setScoreSetOpen(true)}
            sx={{
              textTransform: 'none',
              fontWeight: 800,
              borderRadius: 2.5,
              borderColor: '#06b6d4',
              color: '#06b6d4'
            }}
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
            p: 2.5,
            borderRadius: 4,
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.9)' : 'rgba(241, 245, 249, 0.95)',
            border: '1px solid rgba(236, 72, 153, 0.4)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1, color: '#facc15' }}>
            🎉 Round {currentRound} Complete!
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 1.5 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#ec4899', fontWeight: 700 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#ec4899' }}>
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
              background: 'linear-gradient(135deg, #0284c7, #0369a1)',
              borderRadius: 2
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
                background: 'linear-gradient(135deg, #ec4899, #db2777)',
                borderRadius: 2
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
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                borderRadius: 2
              }}
            >
              Play Again 🔄
            </Button>
          )}
        </Box>
      )}

      {/* Score Set Dialog */}
      <BowlingScoreSetDialog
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
//  Initial Game Data Creator (Preserves exact socket contract)
// ============================================================================
export const pogoBowlingInitialData = (player1, player2) => ({
  gameType: 'pogobowling',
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
