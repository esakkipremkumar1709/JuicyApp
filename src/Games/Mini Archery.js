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
//  MINI ARCHERY - PREMIUM 2-PLAYER FAST ARCADE GAME (3 ROUNDS x 10 SECONDS)
//  Redesigned to match the reference artwork (miniarchery.png):
//  - Segmented rustic wooden archery target on tripod easel with concentric rings:
//      * Outer white ring (3 pts)
//      * Azure blue ring (6 pts)
//      * Vivid red ring (8 pts)
//      * Golden Bullseye center (10 pts + "BULLSEYE! 🎯" + starburst explosion)
//  - Elastic quiver physics: arrows stick at impact angle and wobble realistically!
//  - Animated Robin Hood archer with feathered red cap, bow draw tension, and squint
//  - Dynamic real-time wind breeze with fluttering wind banner & drifting particles
//  - Lush alpine mountain meadow with sun rays, golden pollen particles, and wildflowers
//  - Zero-lag Web Audio API synthesizer: bow creak, twang, wooden thud, bullseye fanfare
//  - High-DPI Retina canvas rendering for razor-sharp visuals on all screens
//  - Full compatibility with 2-Player turn phases, scoring, and score sets
// ============================================================================

const TOTAL_ROUNDS = 3;
const ROUND_TIME_SECONDS = 15;
const CANVAS_W = 320;
const CANVAS_H = 480;

// Web Audio API Synthesizer for Mini Archery
class MiniArcheryAudioSynthesizer {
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
      this.ctx.resume().catch(() => { });
    }
  }

  playBowDraw() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.linearRampToValueAtTime(260, t + 0.14);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    } catch (e) { }
  }

  playArrowShoot() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(720, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.09);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    } catch (e) { }
  }

  playTargetHit(isBullseye = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Deep wooden thunk
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(240, t);
      osc1.frequency.exponentialRampToValueAtTime(65, t + 0.12);
      gain1.gain.setValueAtTime(0.35, t);
      gain1.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(t);
      osc1.stop(t + 0.12);

      // Bullseye sparkling chime
      if (isBullseye) {
        const notes = [987.77, 1318.5, 1567.98]; // B5, E6, G6
        notes.forEach((f, idx) => {
          const osc2 = this.ctx.createOscillator();
          const gain2 = this.ctx.createGain();
          osc2.type = 'sine';
          const start = t + idx * 0.06;
          osc2.frequency.setValueAtTime(f, start);
          gain2.gain.setValueAtTime(0.22, start);
          gain2.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
          osc2.connect(gain2);
          gain2.connect(this.ctx.destination);
          osc2.start(start);
          osc2.stop(start + 0.28);
        });
      }
    } catch (e) { }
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
      osc.frequency.setValueAtTime(840, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) { }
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
      osc.frequency.setValueAtTime(150, t);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    } catch (e) { }
  }
}

const audio = new MiniArcheryAudioSynthesizer();

// ============================================================================
//  CANVAS MINI ARCHERY ENGINE
// ============================================================================
const MiniArcheryEngine = ({
  roundIndex = 0,
  bestScore = 150,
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

  const stateRef = useRef({
    score: 0,
    hits: 0,
    arrowsFired: 0,
    streak: 0,
    timeLeft: ROUND_TIME_SECONDS,
    isRoundOver: false,
    hasSentScore: false,
    wind: (Math.random() * 3.6 - 1.8).toFixed(1), // e.g. -1.8 to +1.8
    screenShake: 0,
    // Archer Character
    archer: {
      x: 48,
      y: 220,
      isAiming: false,
      aimAngle: 0,
      drawPower: 0,
      featherFlutter: 0
    },
    // Archery Target on Tripod
    target: {
      x: 260,
      y: 160,
      baseY: 160,
      radius: 32, // Segmented wooden target matching reference art
      speedY: 0.95,
      dirY: 1
    },
    // Arrows, Particles, Popups
    arrows: [],
    impactRings: [],
    popups: [],
    particles: [], // Sparks, wood splinters, sun dust
    pollen: [
      { x: 30, y: 80, speedY: 0.25, sway: 0, size: 2.2 },
      { x: 120, y: 140, speedY: 0.18, sway: 1.5, size: 3.0 },
      { x: 210, y: 60, speedY: 0.28, sway: 3.0, size: 2.5 },
      { x: 290, y: 120, speedY: 0.22, sway: 4.5, size: 2.8 }
    ],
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

  // Drag & Aim Handlers
  const handlePointerDown = (e) => {
    const s = stateRef.current;
    if (s.isRoundOver) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX == null) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    s.dragStart = { x, y };
    s.currentDrag = { x, y };
    s.archer.isAiming = true;
    audio.playBowDraw();
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragStart || s.isRoundOver) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX == null) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    s.currentDrag = { x, y };
    const dx = s.dragStart.x - x; // Pulling back to left
    const dy = y - s.dragStart.y;
    s.archer.aimAngle = Math.atan2(dy, Math.max(10, dx));
    s.archer.drawPower = Math.min(1.0, Math.hypot(dx, dy) / 68);
  };

  const handlePointerUp = () => {
    const s = stateRef.current;
    if (!s.dragStart || !s.currentDrag || s.isRoundOver) {
      s.dragStart = null;
      s.currentDrag = null;
      s.archer.isAiming = false;
      return;
    }

    const dx = s.dragStart.x - s.currentDrag.x;
    const dy = s.dragStart.y - s.currentDrag.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 14) {
      // Fire Arrow!
      const power = Math.max(0.35, Math.min(1.0, dist / 62));
      const speed = 12.0 + power * 7.5;
      const angle = -Math.atan2(dy, Math.max(10, dx));

      s.arrows.push({
        x: s.archer.x + 20,
        y: s.archer.y - 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        stuck: false,
        stuckOffset: { x: 0, y: 0 },
        stuckAngle: 0,
        wobble: 0,
        wobbleSpeed: 0
      });

      s.arrowsFired += 1;
      audio.playArrowShoot();
    }

    s.dragStart = null;
    s.currentDrag = null;
    s.archer.isAiming = false;
    s.archer.drawPower = 0;
  };

  // 15-Second Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      stateRef.current.timeLeft -= 1;
      const cur = Math.max(0, stateRef.current.timeLeft);
      setTimeLeft(cur);

      if (cur <= 3 && cur > 0) {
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

    // Retina High-DPI support
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.scale(dpr, dpr);

    stateRef.current.score = 0;
    stateRef.current.hits = 0;
    stateRef.current.arrowsFired = 0;
    stateRef.current.streak = 0;
    stateRef.current.timeLeft = ROUND_TIME_SECONDS;
    stateRef.current.isRoundOver = false;
    stateRef.current.hasSentScore = false;
    stateRef.current.screenShake = 0;
    stateRef.current.arrows = [];
    stateRef.current.impactRings = [];
    stateRef.current.popups = [];
    stateRef.current.particles = [];
    setScore(0);
    setTimeLeft(ROUND_TIME_SECONDS);
    setIsRoundOver(false);

    // DRAW SUNNY ALPINE MEADOW & SKY (Matching reference art aesthetic)
    const drawBackground = (time) => {
      // 1. Radiant Sunny Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 130);
      skyGrad.addColorStop(0, '#0284c7');   // Vibrant Sky Azure
      skyGrad.addColorStop(0.65, '#38bdf8'); // Bright Sky Cyan
      skyGrad.addColorStop(1, '#bae6fd');   // Horizon Cream
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, 130);

      // 2. Warm Sun Halo in Top-Right
      const sunGrad = ctx.createRadialGradient(280, 25, 4, 280, 25, 75);
      sunGrad.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
      sunGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.35)');
      sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(280, 25, 75, 0, Math.PI * 2);
      ctx.fill();

      // Soft sunbeams
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 14;
      for (let sb = 0; sb < 4; sb++) {
        ctx.beginPath();
        ctx.moveTo(280, 25);
        ctx.lineTo(280 - 180 + sb * 45, 160);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Snowcapped Mountains in Distance
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(60, 130);
      ctx.lineTo(135, 62);
      ctx.lineTo(210, 130);
      ctx.closePath();
      ctx.fill();

      // Snow Cap on Mountain
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(120, 75);
      ctx.lineTo(135, 62);
      ctx.lineTo(150, 75);
      ctx.lineTo(142, 80);
      ctx.lineTo(135, 76);
      ctx.lineTo(128, 80);
      ctx.closePath();
      ctx.fill();

      // Distant rolling green hills
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.moveTo(0, 130);
      ctx.bezierCurveTo(70, 105, 140, 120, 200, 108);
      ctx.bezierCurveTo(250, 98, 290, 115, CANVAS_W, 110);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      // 4. Lush Grassy Meadow (Lower ground)
      const meadowGrad = ctx.createLinearGradient(0, 130, 0, CANVAS_H);
      meadowGrad.addColorStop(0, '#84cc16'); // Vibrant Lime Green
      meadowGrad.addColorStop(0.5, '#65a30d');
      meadowGrad.addColorStop(1, '#4d7c0f'); // Deep Forest Green
      ctx.fillStyle = meadowGrad;
      ctx.fillRect(0, 130, CANVAS_W, CANVAS_H - 130);

      // 5. White Archery Shooting Range Paved Lane with Markings
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(0, 202);
      ctx.lineTo(CANVAS_W, 202);
      ctx.lineTo(CANVAS_W, 278);
      ctx.lineTo(0, 278);
      ctx.closePath();
      ctx.fill();

      // Lane Borders & Shadow
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(0, 200, CANVAS_W, 3);
      ctx.fillRect(0, 277, CANVAS_W, 3);

      // Yardage Line Marker
      ctx.strokeStyle = '#4d7c0f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(140, 203);
      ctx.lineTo(100, 277);
      ctx.stroke();

      // Wildflowers on meadow (yellow and white dots)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(40, 310, 3, 3);
      ctx.fillRect(80, 390, 3, 3);
      ctx.fillRect(230, 340, 3, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(160, 330, 3, 3);
      ctx.fillRect(270, 380, 3, 3);
    };

    // DRAW CUTE ARCHER CHARACTER (Robin Hood style)
    const drawArcher = (archer) => {
      ctx.save();
      ctx.translate(archer.x, archer.y);

      // Archer Head Cap
      ctx.fillStyle = '#dc2626'; // Red Cap
      ctx.beginPath();
      ctx.ellipse(0, -26, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Visor
      ctx.fillRect(0, -25, 17, 4);

      // Lively Green Robin Hood Feather!
      archer.featherFlutter = Math.sin(Date.now() * 0.008) * 3;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(-10, -28);
      ctx.quadraticCurveTo(-22, -38 + archer.featherFlutter, -20, -44 + archer.featherFlutter);
      ctx.quadraticCurveTo(-14, -36, -6, -30);
      ctx.closePath();
      ctx.fill();

      // Peach Skin Face
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(0, -18, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Eye (Squinting focused when aiming, smiling otherwise)
      if (archer.isAiming) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(2, -20);
        ctx.lineTo(7, -19);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(4, -19, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mouth
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(3, -15, 3, 1.5);

      // Forest Green Tunic Body
      ctx.fillStyle = '#1e3a1e';
      ctx.fillRect(-10, -9, 20, 24);
      // Gold/lime belt
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-10, 10, 20, 3.5);

      // Legs / Boots
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-8, 15, 6, 12);
      ctx.fillRect(2, 15, 6, 12);

      // Hands & Wooden Recurve Bow
      const drawDist = archer.isAiming ? archer.drawPower * 14 : 0;
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(12 - drawDist, -2, 4, 0, Math.PI * 2); // Hand on string
      ctx.fill();

      // Recurve Bow Body
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(18, -2, 18, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      // Bowstring (Draws back dynamically with arrow!)
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.3;
      const topTipX = 18 + Math.cos(-Math.PI * 0.45) * 18;
      const topTipY = -2 + Math.sin(-Math.PI * 0.45) * 18;
      const botTipX = 18 + Math.cos(Math.PI * 0.45) * 18;
      const botTipY = -2 + Math.sin(Math.PI * 0.45) * 18;
      ctx.beginPath();
      ctx.moveTo(topTipX, topTipY);
      ctx.lineTo(12 - drawDist, -2);
      ctx.lineTo(botTipX, botTipY);
      ctx.stroke();

      // Arrow resting on bow when aiming
      if (archer.isAiming) {
        ctx.save();
        ctx.translate(18, -2);
        ctx.rotate(archer.aimAngle);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-18 + drawDist * 0.3, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();
        // Steel arrowhead
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(12, -3);
        ctx.lineTo(18, 0);
        ctx.lineTo(12, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Dynamic Arc Trajectory Guide Line with Wind Deflection
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        let trajX = 20;
        let trajY = -2;
        let trajVx = Math.cos(archer.aimAngle) * 12;
        let trajVy = Math.sin(archer.aimAngle) * 12;
        ctx.moveTo(trajX, trajY);
        for (let step = 0; step < 7; step++) {
          trajVx += parseFloat(stateRef.current.wind) * 0.035;
          trajVy += 0.22;
          trajX += trajVx * 1.8;
          trajY += trajVy * 1.8;
          ctx.lineTo(trajX, trajY);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    };

    // DRAW 3D WOODEN ARCHERY TARGET ON TRIPOD EASEL (Matching miniarchery.png reference)
    const drawTarget = (target) => {
      ctx.save();
      ctx.translate(target.x, target.y);

      // 1. Wooden Tripod Easel Stand Legs
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.5;

      // Left leg
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.lineTo(-24, 120);
      ctx.lineTo(-17, 120);
      ctx.lineTo(-7, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right leg
      ctx.beginPath();
      ctx.moveTo(12, 10);
      ctx.lineTo(24, 120);
      ctx.lineTo(17, 120);
      ctx.lineTo(7, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Back support leg shadow
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-4, 15, 8, 105);

      // Stand shadow on grass
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 122, 28, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Segmented Outer Wooden Rim (Matching miniarchery.png)
      const r = target.radius;
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wooden Rim Plank Segments (Radial cuts)
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
        ctx.stroke();
      }

      // 3. Concentric Target Scoring Rings (Faithful to miniarchery.png):
      // Ring 1 (Outer Wood/Cream Plank Ring) - 3 pts
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ring 2 (Azure Blue Ring) - 6 pts
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ring 3 (Vivid Red Ring) - 8 pts
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ring 4 (Golden Bullseye Ring) - 10 pts
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ring 5 (Center Red Pin)
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    // DRAW FLYING & STUCK QUIVERING ARROWS
    const drawArrows = (arrows, target) => {
      arrows.forEach((arr) => {
        ctx.save();
        if (arr.stuck) {
          // Stuck on moving target, maintaining exact offset + elastic spring wobble
          ctx.translate(target.x + arr.stuckOffset.x, target.y + arr.stuckOffset.y);
          ctx.rotate(arr.stuckAngle + Math.sin(arr.wobble) * 0.08);
          arr.wobble += 0.35; // Dissipating quiver wobble
        } else {
          ctx.translate(arr.x, arr.y);
          ctx.rotate(Math.atan2(arr.vy, arr.vx));
        }

        // Wooden Arrow Shaft
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(8, 0);
        ctx.stroke();

        // Steel Arrowhead
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(8, -3.5);
        ctx.lineTo(15, 0);
        ctx.lineTo(8, 3.5);
        ctx.closePath();
        ctx.fill();

        // Golden/Orange Feather Fletching (Matching miniarchery.png)
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-19, -4.5, 5, 3.5);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(-19, 1, 5, 3.5);

        ctx.restore();
      });
    };

    // DRAW IMPACT WAVES, WOOD SPLINTERS, AND POPUPS
    const drawEffects = (s) => {
      // Expanding Shockwave Rings
      s.impactRings.forEach((r) => {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Wood Splinters & Sparks Particles
      s.particles.forEach((p) => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Floating Score Popups (e.g. "+10 BULLSEYE!" / "+8")
      s.popups.forEach((pop) => {
        ctx.save();
        ctx.font = '900 18px "Fredoka One", "Arial Black", sans-serif';
        ctx.fillStyle = pop.color || '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3.5;
        ctx.textAlign = 'center';
        ctx.globalAlpha = pop.alpha;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });
    };

    // DRAW TOP HUD & ACCURACY METER
    const drawHUD = (s) => {
      ctx.save();

      // --- 1. Top-Left: Red Wind Banner (Speed & Direction) ---
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(12, 14, 88, 26, 13);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 12px "Fredoka One", sans-serif';
      ctx.textAlign = 'center';
      const windDir = s.wind >= 0 ? '➡️' : '⬅️';
      ctx.fillText(`${windDir} ${Math.abs(s.wind)} m/s`, 56, 32);

      // --- 2. Top-Center: 10-Second Timer Badge with Pulse ---
      const timerBg = s.timeLeft <= 3 ? '#ef4444' : '#f59e0b';
      ctx.fillStyle = timerBg;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W / 2 - 40, 14, 80, 26, 13);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px "Fredoka One", sans-serif';
      ctx.fillText(`⏱️ ${s.timeLeft}s`, CANVAS_W / 2, 32);

      // --- 3. Top-Right: Arrow Score Badge ---
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(CANVAS_W - 74, 14, 62, 26, 13);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 13px "Fredoka One", sans-serif';
      ctx.fillText(`${s.score} 🎯`, CANVAS_W - 43, 32);

      // --- 4. Bottom-Right: Hits Indicator ---
      ctx.font = '900 24px "Fredoka One", "Arial Black", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3.5;
      ctx.textAlign = 'right';

      ctx.strokeText(`${s.hits}`, CANVAS_W - 18, CANVAS_H - 38);
      ctx.fillText(`${s.hits}`, CANVAS_W - 18, CANVAS_H - 38);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W - 38, CANVAS_H - 33);
      ctx.lineTo(CANVAS_W - 14, CANVAS_H - 33);
      ctx.stroke();

      ctx.strokeText(`${Math.max(1, s.arrowsFired)}`, CANVAS_W - 18, CANVAS_H - 12);
      ctx.fillText(`${Math.max(1, s.arrowsFired)}`, CANVAS_W - 18, CANVAS_H - 12);

      ctx.restore();
    };

    // MAIN ANIMATION LOOP
    const render = (time) => {
      const s = stateRef.current;
      const dt = Math.min((time - s.lastTime) / 1000, 0.05);
      s.lastTime = time;

      // Update Screen Shake
      if (s.screenShake > 0) {
        s.screenShake -= dt * 15;
      }

      // Update Target Gentle Vertical Motion
      s.target.y += s.target.speedY * s.target.dirY;
      if (s.target.y > s.target.baseY + 28) s.target.dirY = -1;
      if (s.target.y < s.target.baseY - 28) s.target.dirY = 1;

      // Update In-flight Arrows Physics
      for (let i = s.arrows.length - 1; i >= 0; i--) {
        const arr = s.arrows[i];
        if (arr.stuck) continue;

        // Apply wind & gravity
        arr.vx += parseFloat(s.wind) * 0.035;
        arr.vy += 0.22;
        arr.x += arr.vx;
        arr.y += arr.vy;

        // Check Target Hit Collision
        const dist = Math.hypot(arr.x - s.target.x, arr.y - s.target.y);
        if (dist <= s.target.radius + 2) {
          arr.stuck = true;
          arr.stuckOffset = { x: arr.x - s.target.x, y: arr.y - s.target.y };
          arr.stuckAngle = Math.atan2(arr.vy, arr.vx);
          arr.wobble = 0;

          let points = 3;
          let label = '+3';
          let isBull = false;

          if (dist <= s.target.radius * 0.26) {
            points = 10;
            label = '🎯 BULLSEYE! +10';
            isBull = true;
            s.screenShake = 6;
          } else if (dist <= s.target.radius * 0.48) {
            points = 8;
            label = '+8';
          } else if (dist <= s.target.radius * 0.74) {
            points = 6;
            label = '+6';
          }

          s.score += points;
          s.hits += 1;
          s.streak = isBull ? s.streak + 1 : 1;
          setScore(s.score);
          audio.playTargetHit(isBull);

          // Spawn Expanding Shockwave Rings
          s.impactRings.push({
            x: arr.x,
            y: arr.y,
            radius: 8,
            alpha: 1.0
          });

          // Spawn Wood Splinter & Spark Particles
          for (let pi = 0; pi < (isBull ? 14 : 7); pi++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 1.5 + Math.random() * 3.5;
            s.particles.push({
              x: arr.x,
              y: arr.y,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd,
              color: isBull ? '#fde047' : '#f59e0b',
              size: 2 + Math.random() * 2.5,
              alpha: 1.0,
              life: 0,
              maxLife: 24
            });
          }

          // Spawn Floating Popup Text
          s.popups.push({
            x: arr.x,
            y: arr.y - 15,
            text: label,
            color: isBull ? '#fde047' : '#ffffff',
            alpha: 1.0,
            life: 0.85
          });
        }

        // Remove offscreen missed arrows
        if (arr.x > CANVAS_W + 50 || arr.y > CANVAS_H + 50) {
          s.arrows.splice(i, 1);
        }
      }

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha = 1 - p.life / p.maxLife;
        if (p.life >= p.maxLife) s.particles.splice(i, 1);
      }

      // Update Impact Rings
      for (let i = s.impactRings.length - 1; i >= 0; i--) {
        const ring = s.impactRings[i];
        ring.radius += 38 * dt;
        ring.alpha -= 1.8 * dt;
        if (ring.alpha <= 0) s.impactRings.splice(i, 1);
      }

      // Update Popups
      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y -= 25 * dt;
        pop.life -= dt;
        pop.alpha = pop.life;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      // ----------------------------------------------------
      // DRAW CANVAS SCENE WITH SCREEN SHAKE
      // ----------------------------------------------------
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.save();
      if (s.screenShake > 0) {
        const shakeX = (Math.random() - 0.5) * s.screenShake;
        const shakeY = (Math.random() - 0.5) * s.screenShake;
        ctx.translate(shakeX, shakeY);
      }

      // 1. Background Scene
      drawBackground(time);

      // 2. Archery Target on Tripod
      drawTarget(s.target);

      // 3. Arrows
      drawArrows(s.arrows, s.target);

      // 4. Archer Character
      drawArcher(s.archer);

      // 5. Impact Rings, Sparks, & Popups
      drawEffects(s);

      // 6. Top & Bottom HUD
      drawHUD(s);

      ctx.restore();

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
        boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
        cursor: 'crosshair',
        touchAction: 'none',
        mx: 'auto',
        userSelect: 'none'
      }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    >
      <canvas
        ref={canvasRef}
        style={{ display: 'block', width: CANVAS_W, height: CANVAS_H }}
      />

      {/* Top Floating Controls */}
      <Box
        sx={{
          position: 'absolute',
          top: 48,
          left: 12,
          right: 12,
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
            fontWeight: 900,
            fontSize: 10,
            bgcolor: 'rgba(15, 23, 42, 0.8)',
            color: '#4ade80',
            border: '1.5px solid #000000',
            backdropFilter: 'blur(4px)'
          }}
        />

        <Box sx={{ display: 'flex', gap: 0.8, pointerEvents: 'auto' }}>
          <IconButton
            size="small"
            onClick={toggleSound}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.85)',
              border: '1.5px solid #000000',
              color: soundOn ? '#22c55e' : '#94a3b8',
              width: 32,
              height: 32,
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
              fontSize: 11,
              fontWeight: 900,
              minWidth: 'auto',
              px: 1.2,
              py: 0.3,
              bgcolor: 'rgba(15, 23, 42, 0.85)',
              color: '#4ade80',
              border: '1.5px solid #000000',
              textTransform: 'none',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' }
            }}
          >
            📊 Scores
          </Button>
        </Box>
      </Box>

      {/* Pull & Release Tip */}
      {timeLeft > 7 && (
        <Box sx={{
          position: 'absolute',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          bgcolor: 'rgba(15, 23, 42, 0.85)',
          border: '1.5px solid #000000',
          borderRadius: 3,
          px: 2,
          py: 0.6,
          pointerEvents: 'none'
        }}>
          <Typography sx={{ color: '#ffffff', fontWeight: 900, fontSize: 11, textAlign: 'center' }}>
            🏹 Drag Back to Aim & Release to Shoot!
          </Typography>
        </Box>
      )}

      {/* Round Finished Banner */}
      {isRoundOver && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'rgba(15, 23, 42, 0.92)',
            border: '2.5px solid #22c55e',
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            borderRadius: 4,
            px: 3,
            py: 1.5,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.25s ease'
          }}
        >
          <Typography sx={{ color: '#22c55e', fontWeight: 900, fontSize: 18 }}>
            ⏱️ TIME UP!
          </Typography>
          <Typography sx={{ color: '#facc15', fontWeight: 900, fontSize: 14 }}>
            Round Score: {score} pts
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
//  SCORE SET MODAL FOR MINI ARCHERY
// ============================================================================
const ArcheryScoreSetDialog = ({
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
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 4, border: '3px solid #000000', p: 1 } }}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 19, fontFamily: '"Fredoka One", "Arial Black", sans-serif' }}>
        🏹 Mini Archery - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Comparison Card */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-around',
          mb: 2,
          p: 1.8,
          bgcolor: '#f8fafc',
          borderRadius: 3,
          border: '2.5px solid #000000',
          boxShadow: '0 4px 0 #000000'
        }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 900, display: 'block', fontSize: 12 }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#10b981', fontFamily: '"Fredoka One", sans-serif' }}>
              {p1TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 800 }}>Points</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 900, color: '#94a3b8' }}>VS</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 900, display: 'block', fontSize: 12 }}>
              {player2?.username || 'Player 2'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#0ea5e9', fontFamily: '"Fredoka One", sans-serif' }}>
              {p2TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 800 }}>Points</Typography>
          </Box>
        </Box>

        {/* Round by Round Table */}
        <TableContainer component={Paper} elevation={0} sx={{ border: '2px solid #000000', borderRadius: 3, mb: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: '#f1f5f9' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 900, fontSize: 11 }}>Round (15s)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 900, fontSize: 11, color: '#10b981' }}>
                  {player1?.username || 'P1'}
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 900, fontSize: 11, color: '#0ea5e9' }}>
                  {player2?.username || 'P2'}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 900, fontSize: 11 }}>Status</TableCell>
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
                    <TableCell sx={{ fontWeight: 800 }}>Round {rNum}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 900 }}>{p1Score}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 900 }}>{p2Score}</TableCell>
                    <TableCell align="right">
                      {roundWinner ? (
                        <Chip
                          label={roundWinner}
                          size="small"
                          color={roundWinner === 'Tie' ? 'default' : 'primary'}
                          sx={{ height: 20, fontSize: 10, fontWeight: 900 }}
                        />
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 800 }}>Pending</Typography>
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
          <Box sx={{
            textAlign: 'center',
            p: 1.8,
            bgcolor: '#dcfce7',
            border: '2px solid #22c55e',
            color: '#15803d',
            borderRadius: 3,
            mb: 1.5
          }}>
            <Typography variant="h6" sx={{ fontWeight: 900, fontFamily: '"Fredoka One", sans-serif' }}>
              {winnerId === 'draw' ? '🤝 It is a Tie Match!' : `🏆 ${winnerId === player1?.id ? player1?.username : player2?.username} Wins the Match!`}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose} sx={{ fontWeight: 800 }}>Close</Button>
          {!isFinished && onNextRound && (
            <Button variant="contained" onClick={onNextRound} sx={{ fontWeight: 900, bgcolor: '#10b981', border: '2px solid #000000', boxShadow: '0 4px 0 #000000' }}>
              Next Round ▶
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN MINI ARCHERY GAME COMPONENT
// ============================================================================
export const MiniArcheryGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, onScoreUpdate, soloMode = false }) => {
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
      // Player 1 finished challenge round -> Send challenge to Player 2 with score!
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
      if (winnerId === userId) return { text: '🏆 You Won the Match!', color: '#10b981' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') {
      return { text: `Round ${currentRound} Finished! Check Score Set.`, color: '#38bdf8' };
    }
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: `🎮 Your Turn - Shoot arrows at the target!`, color: '#10b981' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is playing...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} pts! Shoot arrows!`, color: '#10b981' };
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
        maxWidth: 360,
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
              borderRadius: 3.5,
              bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(8px)',
              border: '2.5px solid #000000',
              boxShadow: '0 4px 0 #000000'
            }}
          >
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 900, display: 'block', fontSize: 11 }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#10b981', fontSize: 15 }}>
                {p1TotalScore} <span style={{ fontSize: 10, fontWeight: 700 }}>pts</span>
              </Typography>
            </Box>

            <Box sx={{ textAlign: 'center' }}>
              <Chip
                label={`Round ${Math.min(currentRound + 1, TOTAL_ROUNDS)}/${TOTAL_ROUNDS}`}
                size="small"
                sx={{ fontWeight: 900, fontSize: 11, bgcolor: '#f1f5f9', border: '1.5px solid #000000', height: 24 }}
              />
              <Typography
                variant="caption"
                onClick={() => setScoreSetOpen(true)}
                sx={{
                  display: 'block',
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: '#0284c7',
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
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#0ea5e9', fontSize: 15 }}>
                {p2TotalScore} <span style={{ fontSize: 10, fontWeight: 700 }}>pts</span>
              </Typography>
            </Box>
          </Box>

          {/* Status Banner */}
          <Typography
            variant="caption"
            sx={{
              color: banner.color,
              fontWeight: 900,
              textAlign: 'center',
              mb: 1,
              px: 1,
              display: 'block',
              fontSize: 12
            }}
          >
            {banner.text}
          </Typography>
        </>
      )}

      {/* Main Interactive Canvas Engine (When it is your turn) */}
      {showPlayableCanvas && (
        <MiniArcheryEngine
          key={`engine-${engineKey}-${phase}-${currentRound}`}
          roundIndex={currentRound}
          isMyTurn={true}
          bestScore={Math.max(p1TotalScore, p2TotalScore, 150)}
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
            height: 240,
            borderRadius: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2.5,
            textAlign: 'center',
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.85)',
            border: '2.5px solid #000000',
            boxShadow: '0 6px 0 #000000',
            maxWidth: '100%'
          }}
        >
          <Typography sx={{ fontSize: 42, mb: 1 }}>
            🏹
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 900, mb: 0.5 }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Shooting Arrows!
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2, fontWeight: 700 }}>
            10-second archery clock running... You will shoot next!
          </Typography>
          <Button
            size="small"
            variant="contained"
            onClick={() => setScoreSetOpen(true)}
            sx={{
              textTransform: 'none',
              fontWeight: 900,
              borderRadius: 3,
              bgcolor: '#0284c7',
              border: '2px solid #000000',
              boxShadow: '0 4px 0 #000000'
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
            bgcolor: isDarkTheme ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.95)',
            border: '2.5px solid #000000',
            boxShadow: '0 8px 0 #000000',
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 900, mb: 1, fontFamily: '"Fredoka One", sans-serif' }}>
            🎉 Round {currentRound} Complete!
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'space-around', my: 1.5 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 900 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#10b981' }}>
                {p1TotalScore} pts
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: '#94a3b8', fontWeight: 900, alignSelf: 'center' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 900 }}>
                {player2?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2TotalScore} pts
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.2, mt: 2 }}>
            <Button
              variant="contained"
              onClick={() => setScoreSetOpen(true)}
              sx={{
                fontWeight: 900,
                textTransform: 'none',
                bgcolor: '#0284c7',
                border: '2px solid #000000',
                boxShadow: '0 4px 0 #000000'
              }}
            >
              📊 Score Set
            </Button>

            {status === 'active' && isP1 && (
              <Button
                variant="contained"
                onClick={handleNextRound}
                sx={{
                  fontWeight: 900,
                  textTransform: 'none',
                  bgcolor: '#10b981',
                  border: '2px solid #000000',
                  boxShadow: '0 4px 0 #000000'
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
                  fontWeight: 900,
                  textTransform: 'none',
                  bgcolor: '#f59e0b',
                  border: '2px solid #000000',
                  boxShadow: '0 4px 0 #000000'
                }}
              >
                Play Again 🔄
              </Button>
            )}
          </Box>
        </Box>
      )}

      {/* Score Set Dialog */}
      <ArcheryScoreSetDialog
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
//  Initial Game Data Creator (Preserved for external contracts)
// ============================================================================
export const miniArcheryInitialData = (player1, player2) => ({
  gameType: 'miniarchery',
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

export default MiniArcheryGame;