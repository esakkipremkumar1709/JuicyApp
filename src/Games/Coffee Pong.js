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
//  COFFEE PONG (BEER PONG 3D) - 2-PLAYER FAST ARCADE (3 ROUNDS x 15 SECONDS)
//  - Fully redesigned 3D perspective table with red party cups & liquid splash
//  - 15 Seconds round timer (Changed from 10s to 15s as requested)
//  - Countdown timer DOES NOT START while game instructions are showing!
//  - Countdown starts only after instructions are closed
//  - Decoupled render loop to permanently prevent mid-game auto-restart
//  - Animated cute animal spectators that cheer when cups are sunk
//  - Interactive trajectory aiming arc (Swipe UP or slingshot pull)
// ============================================================================

const TOTAL_ROUNDS = 3;
const ROUND_TIME_SECONDS = 15; // Set to 15 seconds
const CANVAS_W = 320;
const CANVAS_H = 480;

// Web Audio API Synthesizer for Coffee Pong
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
  playThrow() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(580, t + 0.1);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    } catch (e) {}
  }
  playBounce() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.07);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } catch (e) {}
  }
  playCupScore() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const notes = [659.25, 880, 1046.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + i * 0.05);
        gain.gain.setValueAtTime(0.24, t + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.05 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.05);
        osc.stop(t + i * 0.05 + 0.25);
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
      osc.frequency.setValueAtTime(850, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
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
      osc.frequency.setValueAtTime(140, t);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    } catch (e) {}
  }
}

const audio = new CoffeePongAudioSynthesizer();

// Table perspective surface depth mapper: z=0 (near player at y=380) -> z=1.0 (far end cups at y=225)
const getTableSurfaceY = (z) => 380 - z * 155;

// ============================================================================
//  CANVAS BEER PONG ENGINE
// ============================================================================
const CoffeePongEngine = ({
  roundIndex = 0,
  bestScore = 2739,
  isMyTurn = true,
  isInstructionOpen = false,
  onRoundOver,
  onOpenScoreSet,
  onOpenInstructions,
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

  // Store callbacks & props in refs to avoid timer/loop restart when parent updates!
  const onRoundOverRef = useRef(onRoundOver);
  useEffect(() => {
    onRoundOverRef.current = onRoundOver;
  }, [onRoundOver]);

  const isInstructionOpenRef = useRef(isInstructionOpen);
  useEffect(() => {
    isInstructionOpenRef.current = isInstructionOpen;
  }, [isInstructionOpen]);

  const stateRef = useRef({
    score: 0,
    timeLeft: ROUND_TIME_SECONDS,
    isRoundOver: false,
    hasSentScore: false,
    ball: {
      x: CANVAS_W / 2,
      z: 0,
      height: 0,
      vx: 0,
      vz: 0,
      vHeight: 0,
      radius: 12,
      isFlying: false,
      bounced: false,
      sunk: false,
      sunkCupId: null
    },
    // Cups arranged at far end of the table
    cups: [
      { id: 1, x: CANVAS_W / 2 - 42, y: 220, z: 0.90, hit: false, scale: 0.95 },
      { id: 2, x: CANVAS_W / 2, y: 215, z: 0.92, hit: false, scale: 0.95 },
      { id: 3, x: CANVAS_W / 2 + 42, y: 220, z: 0.90, hit: false, scale: 0.95 },
      { id: 4, x: CANVAS_W / 2 - 22, y: 236, z: 0.84, hit: false, scale: 1.0 },
      { id: 5, x: CANVAS_W / 2 + 22, y: 236, z: 0.84, hit: false, scale: 1.0 },
      { id: 6, x: CANVAS_W / 2, y: 252, z: 0.78, hit: false, scale: 1.05 }
    ],
    particles: [],
    popups: [],
    dragStart: null,
    currentDrag: null,
    spectatorTime: 0,
    lastTime: performance.now()
  });

  const toggleSound = (e) => {
    e?.stopPropagation();
    const next = !soundOn;
    setSoundOn(next);
    audio.enabled = next;
  };

  // Pointer Toss Handlers (Swipe UP or Slingshot Pull)
  const handlePointerDown = (e) => {
    const s = stateRef.current;
    if (s.isRoundOver || s.ball.isFlying || isInstructionOpenRef.current) return;
    if (e.cancelable) e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX == null || clientY == null) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    const ballScreenY = getTableSurfaceY(s.ball.z) - s.ball.height;
    const distToBall = Math.hypot(x - s.ball.x, y - ballScreenY);
    if (distToBall < 85 || y > 310) {
      s.dragStart = { x, y };
      s.currentDrag = { x, y };
    }
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragStart || s.ball.isFlying || isInstructionOpenRef.current) return;
    if (e.cancelable) e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY;
    if (clientX == null || clientY == null) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    s.currentDrag = { x, y };
  };

  const handlePointerUp = () => {
    const s = stateRef.current;
    if (!s.dragStart || !s.currentDrag || s.ball.isFlying || s.isRoundOver || isInstructionOpenRef.current) {
      s.dragStart = null;
      s.currentDrag = null;
      return;
    }

    const rawDx = s.currentDrag.x - s.dragStart.x;
    const rawDy = s.dragStart.y - s.currentDrag.y;
    const dist = Math.hypot(rawDx, rawDy);

    if (dist >= 16) {
      let aimX = rawDx;
      let aimY = rawDy;

      // Invert if user pulled down like a slingshot
      if (rawDy < -10) {
        aimX = -rawDx;
        aimY = -rawDy;
      }

      aimY = Math.max(aimY, 20);
      const powerNorm = Math.min(Math.max((aimY - 15) / 65, 0.65), 1.45);

      s.ball.isFlying = true;
      s.ball.bounced = false;
      s.ball.sunk = false;
      s.ball.sunkCupId = null;

      // Forward depth velocity
      s.ball.vz = 0.018 * powerNorm + 0.003;
      // Arc height velocity
      s.ball.vHeight = 6.0 * Math.sqrt(powerNorm);
      // Horizontal directional velocity
      s.ball.vx = (aimX / Math.max(30, aimY)) * 2.8 * powerNorm;

      audio.playThrow();
    }

    s.dragStart = null;
    s.currentDrag = null;
  };

  // 15-SECOND COUNTDOWN TIMER
  // Pauses and DOES NOT START when instruction card is open!
  useEffect(() => {
    const timer = setInterval(() => {
      // If instructions are showing or round already over, DO NOT decrement!
      if (isInstructionOpenRef.current || stateRef.current.isRoundOver) {
        return;
      }

      stateRef.current.timeLeft -= 1;
      const cur = Math.max(0, stateRef.current.timeLeft);
      setTimeLeft(cur);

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
            if (onRoundOverRef.current) {
              onRoundOverRef.current(stateRef.current.score);
            }
          }
        }, 1000);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Main Canvas Render & Physics Loop - DEPENDS ONLY ON roundIndex (Stable!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    stateRef.current.score = 0;
    stateRef.current.timeLeft = ROUND_TIME_SECONDS;
    stateRef.current.isRoundOver = false;
    stateRef.current.hasSentScore = false;
    setScore(0);
    setTimeLeft(ROUND_TIME_SECONDS);
    setIsRoundOver(false);

    // 1. Draw Room & Cute Animal Spectators
    const drawSpectatorsAndRoom = (time) => {
      // Room Wall Gradient
      const wallGrad = ctx.createLinearGradient(0, 0, 0, 205);
      wallGrad.addColorStop(0, '#7dd3fc');
      wallGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, CANVAS_W, 205);

      // Floor Gradient
      const floorGrad = ctx.createLinearGradient(0, 205, 0, CANVAS_H);
      floorGrad.addColorStop(0, '#93c5fd');
      floorGrad.addColorStop(1, '#60a5fa');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, 205, CANVAS_W, CANVAS_H - 205);

      const sway = Math.sin(time * 0.003) * 3.5;

      // SPECTATOR 1: Brown Bear in Navy Hoodie
      ctx.save();
      ctx.translate(148 + sway * 0.5, 126);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(0, 38, 28, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8c593b';
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-20, -18, 9, 0, Math.PI * 2);
      ctx.arc(20, -18, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b48160';
      ctx.beginPath();
      ctx.arc(-20, -18, 5, 0, Math.PI * 2);
      ctx.arc(20, -18, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b48160';
      ctx.beginPath();
      ctx.ellipse(0, 7, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b18';
      ctx.beginPath();
      ctx.arc(0, 4, 3.5, 0, Math.PI * 2);
      ctx.arc(-8, -3, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // SPECTATOR 2: Cute Squirrel
      ctx.save();
      ctx.translate(210 - sway * 0.4, 130);
      ctx.fillStyle = '#3b4252';
      ctx.beginPath();
      ctx.ellipse(0, 36, 20, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d4976a';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-13, -14, 6, 0, Math.PI * 2);
      ctx.arc(13, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fce4cf';
      ctx.beginPath();
      ctx.arc(-7, 4, 6, 0, Math.PI * 2);
      ctx.arc(7, 4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b18';
      ctx.beginPath();
      ctx.arc(0, 2, 2.5, 0, Math.PI * 2);
      ctx.arc(-6, -2, 2, 0, Math.PI * 2);
      ctx.arc(6, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // SPECTATOR 3: Cat
      ctx.save();
      ctx.translate(262 + sway * 0.3, 132);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(0, 35, 20, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.lineTo(-14, -20);
      ctx.lineTo(-4, -14);
      ctx.closePath();
      ctx.moveTo(16, -6);
      ctx.lineTo(14, -20);
      ctx.lineTo(4, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 6, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-6, -2, 2, 0, Math.PI * 2);
      ctx.arc(6, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0, 4, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // 2. Draw 3D Perspective Blue Ping Pong Table
    const drawTable = () => {
      ctx.save();
      const tNearLeft = 0;
      const tNearRight = CANVAS_W;
      const tNearY = 412;

      const tFarLeft = 70;
      const tFarRight = CANVAS_W - 70;
      const tFarY = 205;

      // Table Legs
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(20, tNearY, 18, 65);
      ctx.fillRect(CANVAS_W - 38, tNearY, 18, 65);
      ctx.fillRect(80, tFarY + 15, 12, 45);
      ctx.fillRect(CANVAS_W - 92, tFarY + 15, 12, 45);

      // Table Bevel Under-edge (Dark Blue)
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.moveTo(tNearLeft, tNearY);
      ctx.lineTo(tNearRight, tNearY);
      ctx.lineTo(tNearRight, tNearY + 15);
      ctx.lineTo(tNearLeft, tNearY + 15);
      ctx.closePath();
      ctx.fill();

      // Main Table Surface
      const tableGrad = ctx.createLinearGradient(0, tFarY, 0, tNearY);
      tableGrad.addColorStop(0, '#1d4ed8');
      tableGrad.addColorStop(0.7, '#2563eb');
      tableGrad.addColorStop(1, '#1e40af');

      ctx.fillStyle = tableGrad;
      ctx.beginPath();
      ctx.moveTo(tFarLeft, tFarY);
      ctx.lineTo(tFarRight, tFarY);
      ctx.lineTo(tNearRight, tNearY);
      ctx.lineTo(tNearLeft, tNearY);
      ctx.closePath();
      ctx.fill();

      // Crisp White Outer Border
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tFarLeft + 3, tFarY + 2);
      ctx.lineTo(tFarRight - 3, tFarY + 2);
      ctx.lineTo(tNearRight - 4, tNearY - 3);
      ctx.lineTo(tNearLeft + 4, tNearY - 3);
      ctx.closePath();
      ctx.stroke();

      // Center Divider Line
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(CANVAS_W / 2, tFarY + 2);
      ctx.lineTo(CANVAS_W / 2, tNearY - 3);
      ctx.stroke();

      ctx.restore();
    };

    // 3. Draw Red Party Cups with Amber Coffee Liquid
    const drawCups = (cups) => {
      const sorted = [...cups].sort((a, b) => a.y - b.y);

      const nowMs = performance.now();

      sorted.forEach((cup) => {
        // Sunk cups stay visible for a short moment (wobble + liquid ripple), then fade away
        let cupAlpha = 1;
        let wobbleAngle = 0;
        let sinkAge = 0;
        if (cup.hit) {
          if (!cup.hitTime) return;
          sinkAge = nowMs - cup.hitTime;
          if (sinkAge > 750) return;
          wobbleAngle = Math.sin(sinkAge * 0.03) * 0.09 * Math.exp(-sinkAge / 260);
          cupAlpha = sinkAge > 480 ? Math.max(0, 1 - (sinkAge - 480) / 270) : 1;
        }

        ctx.save();
        ctx.globalAlpha = cupAlpha;
        ctx.translate(cup.x, cup.y);
        ctx.scale(cup.scale, cup.scale);
        if (wobbleAngle) {
          // Cup rocks around its base when the ball lands in it
          ctx.translate(0, 24);
          ctx.rotate(wobbleAngle);
          ctx.translate(0, -24);
        }

        // Cup Drop Shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 24, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // 3D Red Cup Body
        const cupGrad = ctx.createLinearGradient(-18, 0, 18, 0);
        cupGrad.addColorStop(0, '#b91c1c');
        cupGrad.addColorStop(0.25, '#ef4444');
        cupGrad.addColorStop(0.65, '#dc2626');
        cupGrad.addColorStop(1, '#991b1b');

        ctx.fillStyle = cupGrad;
        ctx.beginPath();
        ctx.moveTo(-18, -12);
        ctx.lineTo(18, -12);
        ctx.lineTo(13, 24);
        ctx.lineTo(-13, 24);
        ctx.closePath();
        ctx.fill();

        // Dark ribs
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-16, 2);
        ctx.lineTo(16, 2);
        ctx.moveTo(-15, 12);
        ctx.lineTo(15, 12);
        ctx.stroke();

        // White Top Rim
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, -12, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Inner Golden Amber Liquid
        const liquidGrad = ctx.createRadialGradient(0, -12, 2, 0, -12, 16);
        liquidGrad.addColorStop(0, '#fef08a');
        liquidGrad.addColorStop(0.8, '#f59e0b');
        liquidGrad.addColorStop(1, '#b45309');
        ctx.fillStyle = liquidGrad;
        ctx.beginPath();
        ctx.ellipse(0, -11, 15, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Liquid ripple rings when the ball has dropped inside
        if (cup.hit && sinkAge > 0) {
          for (let r = 0; r < 2; r++) {
            const rp = ((sinkAge - r * 120) / 520);
            if (rp > 0 && rp < 1) {
              ctx.strokeStyle = `rgba(254, 240, 138, ${0.85 * (1 - rp)})`;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.ellipse(0, -11, 4 + rp * 10.5, 1.4 + rp * 3.1, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }

        ctx.restore();
      });
    };

    // 4. Draw Ball & Aiming Arc
    const drawBallAndAim = (s) => {
      ctx.save();
      const b = s.ball;

      // REALISTIC SINK: ball drops into the cup mouth, goes behind the front lip and into the liquid
      if (b.sunk) {
        const sunkCup = s.cups.find((c) => c.id === b.sunkCupId);
        if (sunkCup && b.sunkAt) {
          const p = Math.min(1, (performance.now() - b.sunkAt) / 320);
          const sc = sunkCup.scale;
          const rimY = sunkCup.y - 12 * sc;
          const ballR = b.radius * Math.max(0.42, 1.0 - sunkCup.z * 0.52) * (1 - 0.25 * p);
          const ballY = rimY - 6 * sc + p * p * 30 * sc;
          const lipY = rimY + 4.5 * sc;

          // Hide the part of the ball that is below the cup's front lip (it is inside the cup)
          ctx.beginPath();
          ctx.rect(sunkCup.x - 30, 0, 60, lipY);
          ctx.clip();
          ctx.globalAlpha = 1 - 0.45 * p;

          const sinkGrad = ctx.createRadialGradient(
            sunkCup.x - ballR * 0.35,
            ballY - ballR * 0.35,
            ballR * 0.1,
            sunkCup.x,
            ballY,
            ballR
          );
          sinkGrad.addColorStop(0, '#ffffff');
          sinkGrad.addColorStop(0.7, '#fde68a');
          sinkGrad.addColorStop(1, '#b45309');
          ctx.fillStyle = sinkGrad;
          ctx.beginPath();
          ctx.arc(sunkCup.x, ballY, ballR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return;
        }
      }

      const surfaceY = getTableSurfaceY(b.z);
      const screenX = b.x;
      const screenY = surfaceY - Math.max(0, b.height);

      const currentScale = Math.max(0.42, 1.0 - b.z * 0.52);
      const drawRadius = b.radius * currentScale;

      // Ball shadow
      if (b.z >= 0 && b.z <= 1.08) {
        const shadowAlpha = Math.max(0.08, 0.42 - (Math.max(0, b.height) / 120) * 0.28);
        ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(screenX, surfaceY + 4, drawRadius * 1.15, drawRadius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ball 3D Shading
      const ballGrad = ctx.createRadialGradient(
        screenX - drawRadius * 0.35,
        screenY - drawRadius * 0.35,
        drawRadius * 0.1,
        screenX,
        screenY,
        drawRadius
      );
      ballGrad.addColorStop(0, '#ffffff');
      ballGrad.addColorStop(0.7, '#f1f5f9');
      ballGrad.addColorStop(1, '#94a3b8');

      ctx.fillStyle = ballGrad;
      ctx.beginPath();
      ctx.arc(screenX, screenY, drawRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Aim Guide when ready to toss (and instructions closed)
      if (!b.isFlying && !s.isRoundOver && !isInstructionOpenRef.current) {
        if (!s.dragStart) {
          // Idle pulsing guide arrow
          ctx.save();
          const pulse = Math.sin(performance.now() * 0.007) * 4;
          const arrowBaseY = screenY - 20;
          const arrowTopY = screenY - 65;

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';

          ctx.beginPath();
          ctx.moveTo(screenX, arrowBaseY);
          ctx.lineTo(screenX, arrowTopY + pulse);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(screenX - 6, arrowTopY + 8 + pulse);
          ctx.lineTo(screenX, arrowTopY + pulse);
          ctx.lineTo(screenX + 6, arrowTopY + 8 + pulse);
          ctx.stroke();

          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Swipe UP to toss 🎯', screenX, arrowTopY - 7 + pulse);
          ctx.restore();
        } else if (s.currentDrag) {
          // Active drag: draw trajectory arc and target reticle
          const rawDx = s.currentDrag.x - s.dragStart.x;
          const rawDy = s.dragStart.y - s.currentDrag.y;
          const isPull = rawDy < -10;
          const aimX = isPull ? -rawDx : rawDx;
          const aimY = isPull ? -rawDy : Math.max(10, rawDy);
          const powerNorm = Math.min(Math.max((aimY - 15) / 65, 0.65), 1.45);

          const predZ = Math.min(0.98, 0.45 + powerNorm * 0.45);
          const predSurfaceY = getTableSurfaceY(predZ);
          const predX = Math.max(50, Math.min(CANVAS_W - 50, CANVAS_W / 2 + (aimX / Math.max(30, aimY)) * 80 * powerNorm));

          ctx.save();
          const steps = 7;
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const dotZ = predZ * t;
            const dotSurfaceY = getTableSurfaceY(dotZ);
            const dotHeight = Math.sin(t * Math.PI) * (42 * Math.sqrt(powerNorm));
            const dotX = CANVAS_W / 2 + (predX - CANVAS_W / 2) * t;
            const dotY = dotSurfaceY - dotHeight;
            const dotRadius = Math.max(2, (1 - dotZ * 0.5) * 3.5);

            ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + t * 0.5})`;
            ctx.beginPath();
            ctx.arc(dotX, dotY, dotRadius, 0, Math.PI * 2);
            ctx.fill();
          }

          // Target reticle
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(predX, predSurfaceY, 15 * (1 - predZ * 0.4), 6 * (1 - predZ * 0.4), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
          ctx.fill();

          ctx.restore();
        }
      }

      ctx.restore();
    };

    // 5. Draw HUD (15s Timer, Sunk Cups, Score)
    const drawHUD = (s) => {
      ctx.save();

      // Top Round Indicator
      const pillW = 120;
      const pillH = 18;
      const pillX = (CANVAS_W - pillW) / 2;
      const pillY = 16;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 9);
      ctx.fill();

      ctx.font = '900 11px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(`Round ${roundIndex + 1} / ${TOTAL_ROUNDS}`, CANVAS_W / 2, pillY + 13);

      // Best Score
      ctx.font = '900 14px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(`Best: ${Math.max(bestScore, s.score)}`, CANVAS_W / 2, 45);
      ctx.shadowBlur = 0;

      // 15-SECOND SHOT CLOCK BADGE
      const timerBg = s.timeLeft <= 4 ? '#ef4444' : (s.timeLeft <= 8 ? '#f59e0b' : '#3b82f6');
      ctx.fillStyle = timerBg;
      ctx.beginPath();
      ctx.roundRect(CANVAS_W / 2 - 44, 52, 88, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      const timerText = isInstructionOpenRef.current ? '⏱️ READY' : `⏱️ ${s.timeLeft}s`;
      ctx.fillText(timerText, CANVAS_W / 2, 68);

      // Bottom Sunk Cups & Points
      const sunkCount = s.cups.filter((c) => c.hit).length;
      ctx.font = '900 15px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 4;
      ctx.fillText(`🍺 Cups Sunk: ${sunkCount}/6  •  ⭐ ${s.score} pts`, CANVAS_W / 2, CANVAS_H - 18);
      ctx.shadowBlur = 0;

      ctx.restore();
    };

    // Draw Popups & Particles
    const drawEffects = (s) => {
      s.particles.forEach((p) => {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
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
        ctx.globalAlpha = Math.max(0, pop.alpha);
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      });
    };

    const resetBall = () => {
      const s = stateRef.current;
      s.ball.isFlying = false;
      s.ball.bounced = false;
      s.ball.sunk = false;
      s.ball.sunkCupId = null;
      s.ball.x = CANVAS_W / 2;
      s.ball.z = 0;
      s.ball.height = 0;
      s.ball.vx = 0;
      s.ball.vz = 0;
      s.ball.vHeight = 0;
    };

    // MAIN RENDER LOOP
    const render = (time) => {
      const s = stateRef.current;
      const dt = Math.min((time - s.lastTime) / 1000, 0.05);
      s.lastTime = time;

      // Update Flying Ball Physics (Only when flying and not frozen by instructions)
      if (s.ball.isFlying) {
        if (s.ball.sunk) {
          s.ball.height = Math.max(-12, s.ball.height - 1.5);
        } else {
          s.ball.x += s.ball.vx;
          s.ball.z += s.ball.vz;
          s.ball.height += s.ball.vHeight;
          s.ball.vHeight -= 0.26;

          // Table Bounce (if ball hits the table surface without entering a cup)
          if (s.ball.height <= 0 && s.ball.vHeight < 0 && s.ball.z >= 0.20 && s.ball.z <= 1.08 && !s.ball.bounced) {
            s.ball.height = 0;
            s.ball.vHeight = -s.ball.vHeight * 0.55;
            s.ball.vz *= 0.90;
            s.ball.bounced = true;
            audio.playBounce();
          }

          const ballScreenX = s.ball.x;
          const surfaceY = getTableSurfaceY(s.ball.z);
          const ballScreenY = surfaceY - Math.max(0, s.ball.height);

          // STRICT CUP INSIDE COLLISION CHECK
          // Score is ONLY awarded if the ball drops cleanly inside the cup mouth/rim ellipse!
          if (s.ball.z >= 0.70 && s.ball.z <= 1.05) {
            for (const cup of s.cups) {
              if (cup.hit) continue;

              // 1. Depth check: Ball must be at this cup's specific depth layer
              const zDiff = Math.abs(s.ball.z - cup.z);
              if (zDiff > 0.08) continue;

              const rimX = cup.x;
              const rimY = cup.y - 12 * cup.scale;
              const dx = ballScreenX - rimX;
              const dy = ballScreenY - rimY;

              // Strict Inner Cup Rim Ellipse (amber liquid opening)
              // Outer rim is 18px horizontal x 6px vertical. Inner mouth is 14.5px x 5.2px.
              const innerRadiusX = 14.5 * cup.scale;
              const innerRadiusY = 5.2 * cup.scale;
              const innerDistSq = (dx * dx) / (innerRadiusX * innerRadiusX) + (dy * dy) / (innerRadiusY * innerRadiusY);

              // 2. BALL DROPS INSIDE CUP:
              // Must be strictly inside the elliptical mouth opening AND descending downwards (vHeight <= 0.15)
              if (innerDistSq <= 1.0 && s.ball.vHeight <= 0.15) {
                // SUNK!
                cup.hit = true;
                cup.hitTime = performance.now();
                s.ball.sunkAt = performance.now();
                s.ball.sunk = true;
                s.ball.sunkCupId = cup.id;
                s.ball.vx = 0;
                s.ball.vz = 0;
                s.ball.vHeight = 0;
                s.ball.x = rimX;
                s.ball.z = cup.z;
                s.score += 100;
                setScore(s.score);
                audio.playCupScore();

                // Golden Splash Particles
                for (let i = 0; i < 16; i++) {
                  const angle = Math.random() * Math.PI * 2;
                  const spd = 1.5 + Math.random() * 3.5;
                  s.particles.push({
                    x: rimX,
                    y: rimY,
                    vx: Math.cos(angle) * spd,
                    vy: Math.sin(angle) * spd - 2,
                    radius: 2 + Math.random() * 3,
                    color: '#f59e0b',
                    alpha: 1.0,
                    life: 0.6
                  });
                }

                // Realistic liquid splash: droplets shoot up out of the cup mouth and fall back
                for (let i = 0; i < 14; i++) {
                  s.particles.push({
                    x: rimX + (Math.random() - 0.5) * 18 * cup.scale,
                    y: rimY + 2,
                    vx: (Math.random() - 0.5) * 2.4,
                    vy: -(2.6 + Math.random() * 3.2),
                    radius: 1.2 + Math.random() * 2,
                    color: Math.random() > 0.5 ? '#fde68a' : '#fbbf24',
                    alpha: 1.0,
                    life: 0.55 + Math.random() * 0.25
                  });
                }

                s.popups.push({
                  x: rimX,
                  y: rimY - 20,
                  text: '🍺 +100',
                  alpha: 1.0,
                  life: 0.8
                });

                // If all 6 sunk, award +200 and respawn cups
                if (s.cups.every((c) => c.hit)) {
                  setTimeout(() => {
                    s.cups.forEach((c) => (c.hit = false));
                    s.popups.push({
                      x: CANVAS_W / 2,
                      y: 180,
                      text: '🔥 ALL CUPS SUNK! +200',
                      alpha: 1.0,
                      life: 1.2
                    });
                    s.score += 200;
                    setScore(s.score);
                  }, 400);
                }

                setTimeout(() => {
                  resetBall();
                }, 350);
                break;
              }

              // 3. RIM/OUTER LIP BOUNCE:
              // If ball touches the outer rim edge or side of the cup without going inside,
              // it deflects away with a bounce sound and NO points are scored!
              const outerRadiusX = 18.5 * cup.scale;
              const outerRadiusY = 7.5 * cup.scale;
              const outerDistSq = (dx * dx) / (outerRadiusX * outerRadiusX) + (dy * dy) / (outerRadiusY * outerRadiusY);

              if (innerDistSq > 1.0 && outerDistSq <= 1.35 && !s.ball.bounced && s.ball.vHeight <= 0.8) {
                s.ball.bounced = true;
                s.ball.vx = (dx >= 0 ? 1 : -1) * (1.2 + Math.random() * 0.8);
                s.ball.vHeight = 2.0 + Math.random() * 1.0;
                s.ball.vz = -0.003;
                audio.playBounce();
              }
            }
          }

          // Reset missed shot
          if (
            s.ball.z > 1.18 ||
            ballScreenY > CANVAS_H + 20 ||
            ballScreenX < -30 ||
            ballScreenX > CANVAS_W + 30 ||
            (s.ball.z > 0.65 && s.ball.height < -40)
          ) {
            resetBall();
          }
        }
      }

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life -= dt;
        p.alpha = Math.max(0, p.life);
        if (p.life <= 0) s.particles.splice(i, 1);
      }

      // Update Popups
      for (let i = s.popups.length - 1; i >= 0; i--) {
        const pop = s.popups[i];
        pop.y -= 25 * dt;
        pop.life -= dt;
        pop.alpha = pop.life;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      // RENDER FRAME
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      drawSpectatorsAndRoom(time);
      drawTable();
      drawCups(s.cups);
      drawBallAndAim(s);
      drawEffects(s);
      drawHUD(s);

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [roundIndex, bestScore]);

  return (
    <Box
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
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      onTouchCancel={handlePointerUp}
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
            fontSize: 10,
            bgcolor: 'rgba(15, 23, 42, 0.75)',
            color: '#38bdf8',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            backdropFilter: 'blur(4px)'
          }}
        />

        <Box sx={{ display: 'flex', gap: 0.5, pointerEvents: 'auto' }}>
          {/* Help / Instructions Button */}
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenInstructions) onOpenInstructions();
            }}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.75)',
              color: '#38bdf8',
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
              bgcolor: 'rgba(15, 23, 42, 0.8)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.4)',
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
            bottom: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #38bdf8',
            borderRadius: 3,
            px: 2.8,
            py: 1.2,
            textAlign: 'center',
            backdropFilter: 'blur(6px)'
          }}
        >
          <Typography sx={{ color: '#38bdf8', fontWeight: 900, fontSize: 16 }}>
            ⏱️ 15s TIME UP!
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
//  HOW TO PLAY INSTRUCTION MODAL (Game Countdown Paused while Open!)
// ============================================================================
const CoffeePongInstructionDialog = ({ open, onClose }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3.5,
          p: 1,
          background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 100%)',
          border: '1.5px solid rgba(56, 189, 248, 0.4)',
          color: '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 20, color: '#38bdf8' }}>
        🍺 How To Play Coffee Pong
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, my: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.2, bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
            <Typography sx={{ fontSize: 26 }}>👆</Typography>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: '#facc15' }}>Swipe UP to Toss</Typography>
              <Typography sx={{ fontSize: 11, color: '#94a3b8' }}>Drag up or pull back like a slingshot to aim for the cups!</Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.2, bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
            <Typography sx={{ fontSize: 26 }}>🍺</Typography>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: '#38bdf8' }}>Sink Cups = 100 Pts</Typography>
              <Typography sx={{ fontSize: 11, color: '#94a3b8' }}>Sink all 6 cups for an extra +200 bonus!</Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.2, bgcolor: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
            <Typography sx={{ fontSize: 26 }}>⏱️</Typography>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 13, color: '#4ade80' }}>15-Second Shot Clock</Typography>
              <Typography sx={{ fontSize: 11, color: '#94a3b8' }}>Timer only starts after you close this instruction!</Typography>
            </Box>
          </Box>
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
            background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
            boxShadow: '0 8px 24px rgba(2, 132, 199, 0.4)',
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
//  SCORE SET MODAL FOR BEER PONG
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
  isP1,
  onNextRound,
  currentRound = 0
}) => {
  const isFinished = status === 'finished';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 900, pb: 1, fontSize: 19 }}>
        🍺 Coffee Pong - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Comparison */}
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
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2.5, mb: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'action.selected' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11 }}>Round (15s)</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#3b82f6' }}>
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
          <Box sx={{ textAlign: 'center', p: 1.8, bgcolor: 'success.light', color: 'success.contrastText', borderRadius: 2.5, mb: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              {winnerId === 'draw' ? '🤝 It is a Tie Match!' : `🏆 ${winnerId === player1?.id ? player1?.username : player2?.username} Wins the Match!`}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose} sx={{ fontWeight: 700 }}>Close</Button>
          {!isFinished && onNextRound && (
            <Button variant="contained" onClick={onNextRound} sx={{ fontWeight: 800, bgcolor: '#3b82f6' }}>
              Next Round ▶
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN BEER PONG GAME COMPONENT
// ============================================================================
export const CoffeePongGame = ({
  gameData,
  userId,
  onSendGameMessage,
  isDarkTheme,
  isInstructionOpen = false,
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

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const isMyTurn = (status === 'active' || (isP1 && phase === 'p1') || (isP2 && (phase === 'p2' || phase === 'p2_challenge'))) &&
    (turnPlayerId === userId || (!turnPlayerId && isP1));

  const [scoreSetOpen, setScoreSetOpen] = useState(false);
  // Internal instruction dialog state
  const [internalInstructionsOpen, setInternalInstructionsOpen] = useState(false);

  // Auto-show instruction dialog on first turn if not already shown via GameArena3D
  useEffect(() => {
    if (isMyTurn && !isInstructionOpen) {
      const key = `juicy_coffeepong_seen_${userId}`;
      if (!localStorage.getItem(key)) {
        setInternalInstructionsOpen(true);
      }
    }
  }, [isMyTurn, isInstructionOpen, userId]);

  const handleCloseInternalInstructions = () => {
    const key = `juicy_coffeepong_seen_${userId}`;
    localStorage.setItem(key, '1');
    setInternalInstructionsOpen(false);
  };

  // True if either GameArena3D instruction or internal dialog is showing
  const effectiveInstructionOpen = Boolean(isInstructionOpen || internalInstructionsOpen);

  // Keep latest gameData in ref to prevent stale closures and unwanted re-renders
  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // Round Over Handler from Canvas Engine
  const handleRoundOver = useCallback((score) => {
    const current = gameDataRef.current || {};
    const curPhase = current.phase || phase;

    if (curPhase === 'p1') {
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
      if (winnerId === userId) return { text: '🏆 You Won the Match!', color: '#3b82f6' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') {
      return { text: `Round ${currentRound} Complete! Check Score Set.`, color: '#38bdf8' };
    }
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: `🎮 Your Turn - 15s to Sink as Many Cups as You Can!`, color: '#3b82f6' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is playing...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} pts! 15s Shot Clock!`, color: '#3b82f6' };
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

      {/* Main Interactive Canvas Engine (When it is your turn) */}
      {showPlayableCanvas && (
        <CoffeePongEngine
          key={`coffeepong-canvas-r${currentRound}-${phase}`}
          roundIndex={currentRound}
          isMyTurn={true}
          isInstructionOpen={effectiveInstructionOpen}
          bestScore={Math.max(p1TotalScore, p2TotalScore, 2739)}
          onRoundOver={handleRoundOver}
          onOpenScoreSet={() => setScoreSetOpen(true)}
          onOpenInstructions={() => setInternalInstructionsOpen(true)}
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
            🍺
          </Box>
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

      {/* Round Result Summary Screen */}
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
              <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 800 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#3b82f6' }}>
                {p1TotalScore} pts
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: 'text.disabled', alignSelf: 'center' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800 }}>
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

      {/* How To Play Instruction Dialog */}
      <CoffeePongInstructionDialog
        open={internalInstructionsOpen}
        onClose={handleCloseInternalInstructions}
      />

      {/* Score Set Dialog */}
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