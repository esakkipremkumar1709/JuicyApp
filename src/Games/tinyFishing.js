import React, { useState, useEffect, useRef, useCallback } from 'react';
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
//  TINY FISHING 3D - 15-SECOND ASYNC CHALLENGE & SOLO ARCADE EXPERIENCE
//  - 15 Seconds Time Attack: Catch as many fish as possible using your hook!
//  - Animated fisherman on a rocking wooden boat with bent fishing rod & line
//  - Realistic underwater ocean with god rays, swaying kelp, coral reef & seabed
//  - Multiple fish species: Clownfish, Blue Tang, Emerald Perch, Angelfish,
//    Spiky Pufferfish, Glowing Jellyfish, and Rare Golden Fish!
//  - Fluid touch/mouse drag + keyboard (Arrow keys / WASD) + touch controls
//  - Combo streak system with floating popup scores and water splash effects
//  - Zero-lag Web Audio API synthesizer for splashes, bites, ticks & fanfare
//  - Full async 2-player challenge protocol & solo practice support
// ============================================================================

const CANVAS_W = 420;
const CANVAS_H = 600;
const ROUND_TIME = 15; // 15 seconds time limit
const WATER_SURFACE_Y = 135;
const SEABED_Y = 560;

// Web Audio API Synthesizer
class FishingAudioSynthesizer {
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

  playCast() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.14);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    } catch (e) {}
  }

  playBite() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Bubbly water pop
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.08);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);

      // Secondary snap chime
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(880, t + 0.02);
      osc2.frequency.exponentialRampToValueAtTime(1320, t + 0.11);
      gain2.gain.setValueAtTime(0.15, t + 0.02);
      gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(t + 0.02);
      osc2.stop(t + 0.11);
    } catch (e) {}
  }

  playGoldenCatch() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [587.33, 739.99, 880.0, 1174.66];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const st = this.ctx.currentTime + i * 0.05;
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.18, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.18);
      });
    } catch (e) {}
  }

  playTick(urgent = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = urgent ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(urgent ? 880 : 540, t);
      gain.gain.setValueAtTime(urgent ? 0.14 : 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (urgent ? 0.07 : 0.04));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + (urgent ? 0.07 : 0.04));
    } catch (e) {}
  }

  playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const st = this.ctx.currentTime + i * 0.1;
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.22, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.35);
      });
    } catch (e) {}
  }
}

// Fish definitions with distinct visual styling and points
const FISH_SPECIES = [
  {
    type: 'clownfish',
    name: 'Clownfish',
    minY: 160,
    maxY: 270,
    width: 32,
    height: 18,
    speedMin: 1.1,
    speedMax: 1.8,
    color: '#f97316',
    stripeColor: '#ffffff',
    points: 10,
    fishValue: 1,
    rare: false
  },
  {
    type: 'bluetang',
    name: 'Blue Tang',
    minY: 200,
    maxY: 340,
    width: 34,
    height: 20,
    speedMin: 1.3,
    speedMax: 2.1,
    color: '#2563eb',
    stripeColor: '#facc15',
    points: 15,
    fishValue: 1,
    rare: false
  },
  {
    type: 'emerald',
    name: 'Emerald Perch',
    minY: 270,
    maxY: 410,
    width: 38,
    height: 22,
    speedMin: 1.0,
    speedMax: 1.7,
    color: '#10b981',
    stripeColor: '#34d399',
    points: 20,
    fishValue: 1,
    rare: false
  },
  {
    type: 'angelfish',
    name: 'Angelfish',
    minY: 310,
    maxY: 450,
    width: 34,
    height: 36,
    speedMin: 0.9,
    speedMax: 1.6,
    color: '#eab308',
    stripeColor: '#1e293b',
    points: 25,
    fishValue: 1,
    rare: false
  },
  {
    type: 'puffer',
    name: 'Pufferfish',
    minY: 380,
    maxY: 510,
    width: 32,
    height: 30,
    speedMin: 0.7,
    speedMax: 1.3,
    color: '#fbbf24',
    stripeColor: '#d97706',
    points: 30,
    fishValue: 1,
    rare: false
  },
  {
    type: 'jellyfish',
    name: 'Neon Jellyfish',
    minY: 420,
    maxY: 535,
    width: 28,
    height: 34,
    speedMin: 0.6,
    speedMax: 1.1,
    color: '#ec4899',
    stripeColor: '#c084fc',
    points: 40,
    fishValue: 1,
    rare: false
  },
  {
    type: 'golden',
    name: 'Golden Koi',
    minY: 180,
    maxY: 520,
    width: 42,
    height: 24,
    speedMin: 2.3,
    speedMax: 3.4,
    color: '#f59e0b',
    stripeColor: '#fef08a',
    points: 50,
    fishValue: 2, // Counts as 2 fish!
    rare: true
  }
];

export const TinyFishing = ({
  gameData,
  userId,
  onSendGameMessage,
  isDarkTheme = false,
  soloMode = false,
  onScoreUpdate
}) => {
  const {
    phase,
    status,
    player1,
    player2,
    p1Score,
    p2Score,
    winnerId,
    turnPlayerId
  } = gameData || {};

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const isSolo = soloMode || !player2 || player1?.id === player2?.id;

  // Determine whose turn it is
  const isMyTurn = isSolo ||
    (status === 'active' && (phase === 'p1' || !phase) && isP1) ||
    ((phase === 'p2' || phase === 'p2_challenge' || phase === 'playing') && isP2);

  // Target score for Player 2
  const targetFishToBeat = Number(
    gameData?.p1Score ??
    gameData?.p1TotalScore ??
    gameData?.p1FinalScore ??
    (gameData?.rounds && gameData.rounds[0]?.p1Score) ??
    0
  );

  // High score tracking from localStorage
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('tinyfishing_high_score') || 0);
    } catch {
      return 0;
    }
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('tinyfishing_sound');
      return saved !== 'false';
    } catch {
      return true;
    }
  });

  const [fishCaught, setFishCaught] = useState(0);
  const [currentScore, setCurrentScore] = useState(0);

  // Instantly broadcast live score changes to parent arena and window
  useEffect(() => {
    if (onScoreUpdate && typeof onScoreUpdate === 'function') {
      onScoreUpdate(currentScore);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score: currentScore } }));
    }
  }, [currentScore, onScoreUpdate]);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [gameStarted, setGameStarted] = useState(false);
  const [roundOver, setRoundOver] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [combo, setCombo] = useState(1);

  // References
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const comboTimeoutRef = useRef(null);

  // Keep gameData updated in ref
  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // Game internal state references (smooth 60fps loop)
  const hookRef = useRef({
    x: CANVAS_W / 2,
    y: 220,
    targetX: CANVAS_W / 2,
    targetY: 220,
    vx: 0,
    vy: 0,
    radius: 12,
    isDragging: false
  });

  const fishermanRef = useRef({
    boatX: CANVAS_W / 2 - 50,
    boatY: WATER_SURFACE_Y - 14,
    rodAngle: 0.35,
    bobOffset: 0
  });

  const fishListRef = useRef([]);
  const bubblesRef = useRef([]);
  const particlesRef = useRef([]);
  const popupsRef = useRef([]);
  const raysRef = useRef([]);
  const kelpRef = useRef([]);

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new FishingAudioSynthesizer();
    audioRef.current.enabled = soundEnabled;
    return () => {
      if (audioRef.current && audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
      }
    };
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (audioRef.current) audioRef.current.enabled = next;
    try {
      localStorage.setItem('tinyfishing_sound', String(next));
    } catch (e) {}
  };

  // Helper to spawn a single fish
  const spawnFish = useCallback((forceSide = null) => {
    // 10% chance for golden fish, otherwise random common species
    const isGold = Math.random() < 0.12;
    const species = isGold
      ? FISH_SPECIES.find(s => s.type === 'golden')
      : FISH_SPECIES[Math.floor(Math.random() * (FISH_SPECIES.length - 1))];

    const side = forceSide !== null ? forceSide : (Math.random() < 0.5 ? 'left' : 'right');
    const direction = side === 'left' ? 1 : -1;
    const speed = (species.speedMin + Math.random() * (species.speedMax - species.speedMin)) * direction;
    const y = species.minY + Math.random() * (species.maxY - species.minY);
    const x = side === 'left' ? -species.width - Math.random() * 40 : CANVAS_W + species.width + Math.random() * 40;

    return {
      id: Math.random().toString(36).substr(2, 9),
      ...species,
      x,
      y,
      vx: speed,
      direction,
      tailPhase: Math.random() * Math.PI * 2,
      wagSpeed: 0.14 + Math.random() * 0.08,
      wobblePhase: Math.random() * Math.PI * 2,
      caught: false,
      catchAnim: 0
    };
  }, []);

  // Initialize underwater environment
  const initEnvironment = useCallback(() => {
    // Ambient seabed kelp
    const kelp = [];
    const count = 14;
    for (let i = 0; i < count; i++) {
      kelp.push({
        x: (i / count) * CANVAS_W + 10 + (Math.random() * 15 - 7),
        height: 80 + Math.random() * 90,
        swaySpeed: 0.02 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? '#059669' : '#10b981'
      });
    }
    kelpRef.current = kelp;

    // Ambient floating bubbles
    const bubbles = [];
    for (let i = 0; i < 24; i++) {
      bubbles.push({
        x: Math.random() * CANVAS_W,
        y: WATER_SURFACE_Y + Math.random() * (CANVAS_H - WATER_SURFACE_Y),
        r: 1.5 + Math.random() * 3,
        speed: 0.4 + Math.random() * 0.8,
        wobble: Math.random() * Math.PI * 2
      });
    }
    bubblesRef.current = bubbles;

    // God rays
    const rays = [];
    for (let i = 0; i < 5; i++) {
      rays.push({
        x: 40 + i * 80,
        width: 35 + Math.random() * 25,
        alpha: 0.06 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.01
      });
    }
    raysRef.current = rays;

    // Initial fish school
    const initialFish = [];
    for (let i = 0; i < 11; i++) {
      const f = spawnFish();
      // Scatter initially across canvas
      f.x = 20 + Math.random() * (CANVAS_W - 40);
      initialFish.push(f);
    }
    fishListRef.current = initialFish;
  }, [spawnFish]);

  // Reset & Start a 15-second fishing round
  const startRound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.init();
      audioRef.current.playCast();
    }
    setFishCaught(0);
    setCurrentScore(0);
    setTimeLeft(ROUND_TIME);
    setCombo(1);
    setGameStarted(true);
    setRoundOver(false);

    hookRef.current = {
      x: CANVAS_W / 2,
      y: 220,
      targetX: CANVAS_W / 2,
      targetY: 220,
      vx: 0,
      vy: 0,
      radius: 13,
      isDragging: false
    };

    particlesRef.current = [];
    popupsRef.current = [];
    initEnvironment();
    lastTimeRef.current = performance.now();
  }, [initEnvironment]);

  // Handle End of Round (Submitting challenge score or finalizing match)
  const handleRoundEnd = useCallback((finalFish, finalPts) => {
    setRoundOver(true);
    setGameStarted(false);
    if (audioRef.current) audioRef.current.playFanfare();

    // Update Local High Score
    if (finalFish > highScore) {
      setHighScore(finalFish);
      try {
        localStorage.setItem('tinyfishing_high_score', String(finalFish));
      } catch (e) {}
    }

    const current = gameDataRef.current || {};
    const curPhase = current.phase || phase;

    if (isSolo) {
      if (onSendGameMessage) {
        onSendGameMessage({
          ...current,
          status: 'finished',
          phase: 'finished',
          p1Score: finalFish,
          p1FishCaught: finalFish,
          p1TotalScore: finalPts,
          p1FinalScore: finalFish,
          score: finalFish,
          winnerId: player1?.id
        });
      }
    } else if (curPhase === 'p1' || !curPhase) {
      // Player 1 finished -> Send challenge to Player 2
      if (onSendGameMessage) {
        onSendGameMessage({
          ...current,
          status: 'invited',
          phase: 'p2_challenge',
          p1Score: finalFish,
          p1FishCaught: finalFish,
          p1TotalScore: finalPts,
          p1FinalScore: finalFish,
          p2Score: null,
          p2TotalScore: 0,
          p2FinalScore: null,
          turnPlayerId: player2?.id,
          challengerId: player1?.id,
          rounds: [{ p1Score: finalFish, p2Score: null }]
        });
      }
    } else if (curPhase === 'p2' || curPhase === 'p2_challenge' || curPhase === 'playing') {
      // Player 2 finished -> Calculate match winner
      const p1F = Number(
        current.p1Score ??
        current.p1FishCaught ??
        current.p1TotalScore ??
        current.p1FinalScore ??
        p1Score ??
        targetFishToBeat ??
        0
      );
      const p2F = finalFish;
      let overallWinner = 'draw';
      if (p2F > p1F) overallWinner = player2?.id;
      else if (p1F > p2F) overallWinner = player1?.id;

      if (onSendGameMessage) {
        onSendGameMessage({
          ...current,
          status: 'finished',
          phase: 'finished',
          p1Score: p1F,
          p2Score: p2F,
          p1FishCaught: p1F,
          p2FishCaught: p2F,
          p1TotalScore: current.p1TotalScore || p1F,
          p2TotalScore: finalPts,
          p1FinalScore: p1F,
          p2FinalScore: p2F,
          winnerId: overallWinner,
          turnPlayerId: null,
          rounds: [{ p1Score: p1F, p2Score: p2F }]
        });
      }
    }
  }, [highScore, isSolo, onSendGameMessage, phase, p1Score, player1, player2, targetFishToBeat]);

  // Countdown Timer & Game Loop
  useEffect(() => {
    let timerInt = null;
    if (gameStarted && !roundOver) {
      timerInt = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerInt);
            return 0;
          }
          const next = prev - 1;
          if (next <= 5 && audioRef.current) {
            audioRef.current.playTick(true);
          } else if (audioRef.current) {
            audioRef.current.playTick(false);
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (timerInt) clearInterval(timerInt);
    };
  }, [gameStarted, roundOver]);

  // Trigger round end once timer hits 0
  useEffect(() => {
    if (gameStarted && timeLeft === 0 && !roundOver) {
      handleRoundEnd(fishCaught, currentScore);
    }
  }, [gameStarted, timeLeft, roundOver, fishCaught, currentScore, handleRoundEnd]);

  // Hook interaction handlers (Mouse / Touch)
  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: CANVAS_W / 2, y: 240 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e) => {
    if (!gameStarted || roundOver) return;
    const { x, y } = getCanvasCoords(e);
    hookRef.current.isDragging = true;
    hookRef.current.targetX = Math.max(25, Math.min(CANVAS_W - 25, x));
    hookRef.current.targetY = Math.max(WATER_SURFACE_Y + 25, Math.min(SEABED_Y - 20, y));
  };

  const handlePointerMove = (e) => {
    if (!gameStarted || roundOver) return;
    const { x, y } = getCanvasCoords(e);
    // Allow dragging or hover steering
    hookRef.current.targetX = Math.max(25, Math.min(CANVAS_W - 25, x));
    hookRef.current.targetY = Math.max(WATER_SURFACE_Y + 25, Math.min(SEABED_Y - 20, y));
  };

  const handlePointerUp = () => {
    hookRef.current.isDragging = false;
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameStarted || roundOver) return;
      const step = 28;
      const hook = hookRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        hook.targetX = Math.max(25, hook.targetX - step);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        hook.targetX = Math.min(CANVAS_W - 25, hook.targetX + step);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        hook.targetY = Math.max(WATER_SURFACE_Y + 25, hook.targetY - step);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        hook.targetY = Math.min(SEABED_Y - 20, hook.targetY + step);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, roundOver]);

  // Main Canvas Rendering & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;

    const render = (time) => {
      // 1. CLEAR & SKY
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, WATER_SURFACE_Y);
      skyGrad.addColorStop(0, '#60a5fa');
      skyGrad.addColorStop(0.7, '#93c5fd');
      skyGrad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, WATER_SURFACE_Y);

      // Sun
      ctx.save();
      const sunGrad = ctx.createRadialGradient(80, 50, 4, 80, 50, 42);
      sunGrad.addColorStop(0, '#fef08a');
      sunGrad.addColorStop(0.5, '#fde047');
      sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(80, 50, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant rolling hills
      ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.beginPath();
      ctx.moveTo(0, WATER_SURFACE_Y);
      ctx.bezierCurveTo(90, WATER_SURFACE_Y - 30, 180, WATER_SURFACE_Y - 10, 270, WATER_SURFACE_Y - 25);
      ctx.bezierCurveTo(340, WATER_SURFACE_Y - 35, 390, WATER_SURFACE_Y - 15, CANVAS_W, WATER_SURFACE_Y);
      ctx.fill();

      // Fluffy clouds
      const cloudTime = time * 0.0003;
      const drawCloud = (cx, cy, scale) => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(cx, cy, 14 * scale, 0, Math.PI * 2);
        ctx.arc(cx + 12 * scale, cy - 6 * scale, 16 * scale, 0, Math.PI * 2);
        ctx.arc(cx + 26 * scale, cy, 13 * scale, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud((220 + cloudTime * 20) % (CANVAS_W + 80) - 40, 40, 1.1);
      drawCloud((70 + cloudTime * 15) % (CANVAS_W + 80) - 40, 75, 0.8);

      // 2. UNDERWATER REALM
      const oceanGrad = ctx.createLinearGradient(0, WATER_SURFACE_Y, 0, CANVAS_H);
      oceanGrad.addColorStop(0, '#0284c7');
      oceanGrad.addColorStop(0.35, '#0369a1');
      oceanGrad.addColorStop(0.75, '#075985');
      oceanGrad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, WATER_SURFACE_Y, CANVAS_W, CANVAS_H - WATER_SURFACE_Y);

      // God rays streaming down
      raysRef.current.forEach(ray => {
        ray.phase += ray.speed;
        const currentAlpha = ray.alpha + Math.sin(ray.phase) * 0.03;
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.01, currentAlpha)})`;
        ctx.beginPath();
        ctx.moveTo(ray.x, WATER_SURFACE_Y);
        ctx.lineTo(ray.x + ray.width, WATER_SURFACE_Y);
        ctx.lineTo(ray.x + ray.width * 2 + 50, CANVAS_H);
        ctx.lineTo(ray.x + 30, CANVAS_H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Animated Water Surface Ripples
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_W; x += 10) {
        const y = WATER_SURFACE_Y + Math.sin(x * 0.03 + time * 0.003) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 3. SEABED & SWAYING KELP
      // Seabed sand
      ctx.save();
      const sandGrad = ctx.createLinearGradient(0, SEABED_Y, 0, CANVAS_H);
      sandGrad.addColorStop(0, '#d97706');
      sandGrad.addColorStop(0.3, '#b45309');
      sandGrad.addColorStop(1, '#78350f');
      ctx.fillStyle = sandGrad;
      ctx.beginPath();
      ctx.moveTo(0, SEABED_Y);
      ctx.bezierCurveTo(110, SEABED_Y - 12, 220, SEABED_Y + 8, 330, SEABED_Y - 6);
      ctx.lineTo(CANVAS_W, SEABED_Y);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();

      // Starfish & shells on seabed
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(85, SEABED_Y + 16, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(310, SEABED_Y + 18, 4, 0, Math.PI * 2);
      ctx.fill();

      // Kelp strands
      kelpRef.current.forEach(k => {
        ctx.strokeStyle = k.color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(k.x, CANVAS_H);
        const sway = Math.sin(time * k.swaySpeed + k.phase) * 16;
        ctx.quadraticCurveTo(k.x + sway * 0.5, CANVAS_H - k.height * 0.5, k.x + sway, CANVAS_H - k.height);
        ctx.stroke();
      });
      ctx.restore();

      // Ambient bubbles
      bubblesRef.current.forEach(b => {
        b.y -= b.speed;
        b.wobble += 0.04;
        const wx = b.x + Math.sin(b.wobble) * 2;
        if (b.y < WATER_SURFACE_Y) {
          b.y = CANVAS_H;
          b.x = Math.random() * CANVAS_W;
        }
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath();
        ctx.arc(wx, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 4. ANIMATED FISHERMAN & BOAT
      const boat = fishermanRef.current;
      boat.bobOffset = Math.sin(time * 0.003) * 3;
      const curBoatY = boat.boatY + boat.bobOffset;

      // Wooden Boat Hull
      ctx.save();
      ctx.translate(boat.boatX, curBoatY);

      // Boat hull shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(55, 18, 52, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Boat wood hull
      const boatGrad = ctx.createLinearGradient(0, 0, 0, 22);
      boatGrad.addColorStop(0, '#92400e');
      boatGrad.addColorStop(1, '#78350f');
      ctx.fillStyle = boatGrad;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(95, 0);
      ctx.quadraticCurveTo(115, 16, 95, 18);
      ctx.lineTo(15, 18);
      ctx.quadraticCurveTo(-5, 14, 10, 0);
      ctx.closePath();
      ctx.fill();

      // Boat rim highlight
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Fisherman
      // Body / Vest
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(40, -18, 18, 20, [4, 4, 0, 0]);
      ctx.fill();

      // Head
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(49, -26, 9, 0, Math.PI * 2);
      ctx.fill();

      // Hat
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(49, -32, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(49, -34, 8, Math.PI, 0);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(52, -26, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Fishing Rod
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(48, -16);
      ctx.quadraticCurveTo(75, -45, 115, -40);
      ctx.stroke();

      ctx.restore();

      // Rod tip world position
      const rodTipX = boat.boatX + 115;
      const rodTipY = curBoatY - 40;

      // 5. HOOK PHYSICS & FISHING LINE
      const hook = hookRef.current;
      // Spring easing towards target position
      hook.x += (hook.targetX - hook.x) * 0.16;
      hook.y += (hook.targetY - hook.y) * 0.16;

      // Draw curved fishing line from rod tip to hook
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rodTipX, rodTipY);
      // Tension curve
      const midLineX = (rodTipX + hook.x) * 0.5 + Math.sin(time * 0.005) * 4;
      const midLineY = (rodTipY + hook.y) * 0.5;
      ctx.quadraticCurveTo(midLineX, midLineY, hook.x, hook.y - 12);
      ctx.stroke();

      // Small floating bobber near water surface
      if (hook.y > WATER_SURFACE_Y) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(rodTipX + (hook.x - rodTipX) * 0.25, WATER_SURFACE_Y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(rodTipX + (hook.x - rodTipX) * 0.25, WATER_SURFACE_Y + 2, 4.5, 0, Math.PI);
        ctx.fill();
      }

      // Draw Golden Metallic Hook
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hook.x, hook.y - 12);
      ctx.lineTo(hook.x, hook.y + 4);
      ctx.arc(hook.x - 7, hook.y + 4, 7, 0, Math.PI, false);
      ctx.lineTo(hook.x - 14, hook.y - 2);
      ctx.stroke();

      // Hook barb
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(hook.x - 14, hook.y - 2);
      ctx.lineTo(hook.x - 17, hook.y + 1);
      ctx.lineTo(hook.x - 11, hook.y + 1);
      ctx.closePath();
      ctx.fill();

      // Shimmer on hook
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(hook.x, hook.y - 6, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 6. FISH BEHAVIOR & COLLISION
      const activeFish = fishListRef.current;
      for (let i = activeFish.length - 1; i >= 0; i--) {
        const fish = activeFish[i];

        if (fish.caught) {
          // Fish reeling animation towards surface
          fish.catchAnim += 0.08;
          fish.y -= 7.5;
          fish.x += (rodTipX - fish.x) * 0.12;

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - fish.catchAnim);
          ctx.translate(fish.x, fish.y);
          ctx.rotate(fish.catchAnim * 4);
          ctx.fillStyle = fish.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, fish.width * 0.5, fish.height * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (fish.catchAnim >= 1 || fish.y < WATER_SURFACE_Y - 20) {
            activeFish.splice(i, 1);
            activeFish.push(spawnFish());
          }
          continue;
        }

        // Normal swimming physics
        fish.x += fish.vx;
        fish.tailPhase += fish.wagSpeed;
        fish.wobblePhase += 0.03;
        const drawY = fish.y + Math.sin(fish.wobblePhase) * 2.5;

        // Wrap around when exiting screen
        if (fish.direction === 1 && fish.x > CANVAS_W + fish.width + 30) {
          activeFish.splice(i, 1);
          activeFish.push(spawnFish('left'));
          continue;
        } else if (fish.direction === -1 && fish.x < -fish.width - 30) {
          activeFish.splice(i, 1);
          activeFish.push(spawnFish('right'));
          continue;
        }

        // Draw Fish
        ctx.save();
        ctx.translate(fish.x, drawY);
        if (fish.direction === -1) {
          ctx.scale(-1, 1);
        }

        // Tail wag
        const tailWag = Math.sin(fish.tailPhase) * 5;

        // Tail fin
        ctx.fillStyle = fish.stripeColor;
        ctx.beginPath();
        ctx.moveTo(-fish.width * 0.45, 0);
        ctx.lineTo(-fish.width * 0.75, -fish.height * 0.55 + tailWag);
        ctx.lineTo(-fish.width * 0.6, tailWag * 0.5);
        ctx.lineTo(-fish.width * 0.75, fish.height * 0.55 + tailWag);
        ctx.closePath();
        ctx.fill();

        // Fish Body
        ctx.fillStyle = fish.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, fish.width * 0.5, fish.height * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Decorative species stripes / fins
        if (fish.type === 'clownfish') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(-2, 0, 3.5, fish.height * 0.48, 0, 0, Math.PI * 2);
          ctx.ellipse(8, 0, 3, fish.height * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (fish.type === 'bluetang') {
          ctx.fillStyle = '#1e1b4b';
          ctx.beginPath();
          ctx.arc(-2, -2, 6, 0, Math.PI * 2);
          ctx.fill();
        } else if (fish.type === 'angelfish') {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-4, -fish.height * 0.45, 3.5, fish.height * 0.9);
          ctx.fillRect(5, -fish.height * 0.35, 3, fish.height * 0.7);
        } else if (fish.type === 'golden') {
          // Golden sparkle trail
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Cute cartoon Eye
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fish.width * 0.28, -fish.height * 0.15, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(fish.width * 0.3, -fish.height * 0.15, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fish.width * 0.33, -fish.height * 0.2, 0.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Collision Check with Hook
        if (gameStarted && !roundOver) {
          const dx = fish.x - (hook.x - 7);
          const dy = drawY - (hook.y + 4);
          const dist = Math.hypot(dx, dy);

          // Hitbox check
          if (dist < hook.radius + fish.width * 0.36) {
            fish.caught = true;
            fish.catchAnim = 0;

            // Audio FX
            if (audioRef.current) {
              if (fish.rare) audioRef.current.playGoldenCatch();
              else audioRef.current.playBite();
            }

            // Streak combo calculation
            setCombo(prev => {
              const nextCombo = Math.min(prev + 1, 5);
              if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
              comboTimeoutRef.current = setTimeout(() => setCombo(1), 2200);
              return nextCombo;
            });

            const pointsEarned = fish.points * combo;
            setFishCaught(c => c + fish.fishValue);
            setCurrentScore(s => s + pointsEarned);

            // Popups
            popupsRef.current.push({
              x: hook.x,
              y: hook.y - 15,
              text: `+${fish.fishValue} 🐟 (+${pointsEarned})`,
              color: fish.rare ? '#fde047' : '#38bdf8',
              alpha: 1,
              scale: fish.rare ? 1.3 : 1.0
            });

            // Burst particles
            for (let p = 0; p < (fish.rare ? 18 : 10); p++) {
              const angle = Math.random() * Math.PI * 2;
              const spd = 2 + Math.random() * 4;
              particlesRef.current.push({
                x: hook.x,
                y: hook.y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                color: fish.rare ? '#fde047' : '#ffffff',
                size: 2.5 + Math.random() * 3,
                alpha: 1
              });
            }
          }
        }
      }

      // 7. PARTICLES & POPUPS
      // Sparkle & Splash Particles
      for (let p = particlesRef.current.length - 1; p >= 0; p--) {
        const pt = particlesRef.current[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.08; // subtle gravity/water resistance
        pt.alpha -= 0.025;
        if (pt.alpha <= 0) {
          particlesRef.current.splice(p, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating Score Popups
      for (let p = popupsRef.current.length - 1; p >= 0; p--) {
        const pop = popupsRef.current[p];
        pop.y -= 1.6;
        pop.alpha -= 0.02;
        if (pop.alpha <= 0) {
          popupsRef.current.splice(p, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = pop.alpha;
        ctx.fillStyle = pop.color;
        ctx.font = `bold ${Math.round(18 * pop.scale)}px "Fredoka One", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 6;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [gameStarted, roundOver, combo, spawnFish]);

  // Status Banner Info
  const getBannerInfo = () => {
    if (status === 'finished') {
      if (winnerId === 'draw') return { text: '🤝 It is a Tied Match!', color: '#f59e0b' };
      if (winnerId === userId) return { text: '🏆 You Won the Fishing Challenge!', color: '#22c55e' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName || 'Opponent'} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'p1' || !phase) {
      if (isP1 && isMyTurn) return { text: '🎣 Your Turn: Catch as many fish in 15s!', color: '#38bdf8' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is fishing...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge' || phase === 'playing') {
      if (isP2 && isMyTurn) {
        return {
          text: `🎯 Target to beat: ${targetFishToBeat} fish! Cast your hook!`,
          color: '#f59e0b'
        };
      }
      return { text: `⏳ ${player2?.username || 'Player 2'} is fishing...`, color: '#94a3b8' };
    }
    return { text: 'Waiting to start fishing...', color: '#94a3b8' };
  };

  const banner = getBannerInfo();

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 500,
        mx: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        userSelect: 'none',
        p: { xs: 0.5, sm: 1 },
        bgcolor: isDarkTheme ? '#0b1329' : '#f0f9ff',
        color: isDarkTheme ? '#f1f5f9' : '#0f172a',
        borderRadius: 3,
        boxShadow: isDarkTheme ? '0 10px 30px rgba(0,0,0,0.6)' : '0 10px 30px rgba(2,132,199,0.15)'
      }}
    >
      {/* ====================================================================
          TOP HEADER & HUD
         ==================================================================== */}
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1,
          px: 1
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 900,
              fontSize: { xs: '1.1rem', sm: '1.3rem' },
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5
            }}
          >
            🎣 Tiny Fishing 3D
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Chip
            icon={<EmojiEventsIcon sx={{ color: '#eab308 !important' }} />}
            label={`Best: ${highScore}`}
            size="small"
            sx={{
              fontWeight: 800,
              bgcolor: isDarkTheme ? '#1e293b' : '#e0f2fe',
              color: isDarkTheme ? '#f1f5f9' : '#0369a1',
              border: '1px solid #38bdf8'
            }}
          />
          <IconButton size="small" onClick={toggleSound} sx={{ color: '#0284c7' }}>
            {soundEnabled ? <VolumeUpIcon /> : <VolumeOffIcon />}
          </IconButton>
          <IconButton size="small" onClick={() => setHelpOpen(true)} sx={{ color: '#0284c7' }}>
            <HelpOutlineIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Target & Match Status Banner */}
      <Box
        sx={{
          width: '100%',
          py: 0.6,
          px: 1.5,
          mb: 1,
          borderRadius: 2,
          textAlign: 'center',
          fontWeight: 800,
          fontSize: '0.9rem',
          bgcolor: isDarkTheme ? 'rgba(30, 41, 59, 0.8)' : '#e0f2fe',
          color: banner.color,
          border: `1.5px solid ${banner.color}`,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1
        }}
      >
        <span>{banner.text}</span>
      </Box>

      {/* Live In-Game Metrics Bar */}
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          mb: 1,
          px: 1
        }}
      >
        {/* Timer Badge */}
        <Box
          sx={{
            py: 0.5,
            px: 2,
            borderRadius: 3,
            fontWeight: 900,
            fontSize: '1.2rem',
            bgcolor: timeLeft <= 5 ? '#ef4444' : '#0284c7',
            color: '#ffffff',
            boxShadow: timeLeft <= 5 ? '0 0 12px #ef4444' : '0 3px 6px rgba(2,132,199,0.3)',
            animation: timeLeft <= 5 ? 'pulse 0.6s infinite' : 'none',
            '@keyframes pulse': {
              '0%': { transform: 'scale(1)' },
              '50%': { transform: 'scale(1.08)' },
              '100%': { transform: 'scale(1)' }
            }
          }}
        >
          ⏱️ {timeLeft}s
        </Box>

        {/* Fish Count */}
        <Box
          sx={{
            fontWeight: 900,
            fontSize: '1.1rem',
            color: '#0369a1',
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          🐟 <span>{fishCaught}</span> Fish
        </Box>

        {/* Total Points */}
        <Box
          sx={{
            fontWeight: 900,
            fontSize: '1.1rem',
            color: '#eab308',
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          ⭐ <span>{currentScore}</span> pts
        </Box>
      </Box>

      {/* ====================================================================
          CANVAS ARENA CONTAINER
         ==================================================================== */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: CANVAS_W,
          aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
          borderRadius: 3,
          overflow: 'hidden',
          border: '3px solid #0284c7',
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          touchAction: 'none',
          cursor: gameStarted ? 'crosshair' : 'default'
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />

        {/* Streak Combo Badge Overlay */}
        {gameStarted && combo > 1 && (
          <Box
            sx={{
              position: 'absolute',
              top: 15,
              left: 15,
              py: 0.4,
              px: 1.2,
              borderRadius: 2,
              fontWeight: 900,
              fontSize: '0.85rem',
              bgcolor: 'rgba(234, 179, 8, 0.95)',
              color: '#000000',
              boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
              transform: 'rotate(-5deg)'
            }}
          >
            🔥 {combo}x COMBO!
          </Box>
        )}

        {/* Start Game Overlay */}
        {!gameStarted && !roundOver && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(15, 23, 42, 0.72)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              p: 2,
              zIndex: 20
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 900,
                color: '#38bdf8',
                textAlign: 'center',
                textShadow: '0 3px 0 #0369a1',
                fontSize: { xs: '1.8rem', sm: '2.2rem' }
              }}
            >
              15-SEC RUSH! ⏱️
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: '#ffffff',
                textAlign: 'center',
                maxWidth: 290,
                fontWeight: 600,
                fontSize: '0.95rem'
              }}
            >
              {isMyTurn
                ? 'Drag or swipe to guide your fishing hook. Catch as many fish as you can before the 15-second clock runs out!'
                : `Waiting for ${turnPlayerId === player1?.id ? (player1?.username || 'Player 1') : (player2?.username || 'Player 2')} to finish their turn...`}
            </Typography>

            {isMyTurn && (
              <Button
                variant="contained"
                onClick={startRound}
                sx={{
                  py: 1.2,
                  px: 4,
                  borderRadius: 4,
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: '#ffffff',
                  border: '3px solid #ffffff',
                  boxShadow: '0 6px 0 #075985',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #0369a1 0%, #0c4a6e 100%)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                🎮 START FISHING!
              </Button>
            )}
          </Box>
        )}

        {/* Round Over / Game Over Overlay */}
        {roundOver && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(15, 23, 42, 0.8)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              p: 2,
              zIndex: 25
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 900,
                color: '#facc15',
                textShadow: '0 4px 0 #000000',
                fontSize: { xs: '1.9rem', sm: '2.4rem' }
              }}
            >
              TIME'S UP! ⏰
            </Typography>

            <Box
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.95)',
                border: '3px solid #0284c7',
                borderRadius: 3,
                p: 2,
                textAlign: 'center',
                boxShadow: '0 6px 0 #075985',
                minWidth: 260
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#64748b' }}>
                YOU CAUGHT
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 900,
                  color: '#0284c7',
                  my: 0.5
                }}
              >
                {fishCaught} 🐟
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 800, color: '#d97706' }}>
                Score: {currentScore} pts
              </Typography>

              {fishCaught >= highScore && fishCaught > 0 && (
                <Typography sx={{ color: '#16a34a', fontWeight: 900, fontSize: '0.85rem', mt: 0.5 }}>
                  🏆 NEW HIGH SCORE!
                </Typography>
              )}

              {/* 2-Player Match Status Summary */}
              {!isSolo && phase === 'finished' && (
                <Box sx={{ mt: 1, pt: 1, borderTop: '2px dashed #cbd5e1' }}>
                  <Typography variant="body2" sx={{ fontWeight: 900, color: '#0f172a' }}>
                    {winnerId === userId
                      ? '🎉 YOU WON THE CHALLENGE!'
                      : (winnerId === 'draw' ? '🤝 TIED MATCH!' : '💔 OPPONENT WON!')}
                  </Typography>
                </Box>
              )}
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
              <Button
                variant="contained"
                onClick={startRound}
                sx={{
                  py: 1,
                  px: 3,
                  borderRadius: 3,
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: '#ffffff',
                  border: '2px solid #ffffff',
                  boxShadow: '0 4px 0 #075985',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #0369a1 0%, #0c4a6e 100%)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                🔄 Play Again
              </Button>
            </Box>
          </Box>
        )}
      </Box>

      {/* Touch Directional Controls for Mobile Ergonomics */}
      <Box
        sx={{
          display: { xs: 'flex', sm: 'flex' },
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1,
          mt: 1.5,
          width: '100%'
        }}
      >
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            hookRef.current.targetX = Math.max(25, hookRef.current.targetX - 35);
          }}
          sx={{ fontWeight: 900, minWidth: 46, borderRadius: 2 }}
        >
          ◀
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            hookRef.current.targetY = Math.max(WATER_SURFACE_Y + 25, hookRef.current.targetY - 35);
          }}
          sx={{ fontWeight: 900, minWidth: 46, borderRadius: 2 }}
        >
          ▲
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            hookRef.current.targetY = Math.min(SEABED_Y - 20, hookRef.current.targetY + 35);
          }}
          sx={{ fontWeight: 900, minWidth: 46, borderRadius: 2 }}
        >
          ▼
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            hookRef.current.targetX = Math.min(CANVAS_W - 25, hookRef.current.targetX + 35);
          }}
          sx={{ fontWeight: 900, minWidth: 46, borderRadius: 2 }}
        >
          ▶
        </Button>
      </Box>

      {/* ====================================================================
          HOW TO PLAY MODAL
         ==================================================================== */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
            bgcolor: isDarkTheme ? '#1e293b' : '#ffffff',
            color: isDarkTheme ? '#f8fafc' : '#0f172a'
          }
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 900,
            fontFamily: '"Fredoka One", "Arial Black", sans-serif',
            textAlign: 'center',
            color: '#0284c7'
          }}
        >
          How to Play Tiny Fishing 🎣
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🪝</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Guide Your Hook:</b> Drag your finger or mouse across the water, or use Arrow keys / WASD to steer the fishing hook.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⏱️</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>15-Second Rush:</b> You have exactly 15 seconds! Snag as many fish as possible before the clock expires.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🌟</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Rare Golden Fish:</b> Catch the shimmering Golden Koi for <b>+2 Fish & +50 Bonus Points</b>!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⚔️</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Challenge Friends:</b> Player 1 sets the benchmark fish count; Player 2 gets 15 seconds to beat it!
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

// ============================================================================
//  Initial Game Data Creator for Challenge System
// ============================================================================
export const tinyFishingInitialData = (player1, player2) => ({
  gameType: 'tinyfishing',
  status: 'active',
  player1,
  player2,
  rounds: [],
  currentRound: 0,
  p1TotalScore: 0,
  p2TotalScore: 0,
  p1Score: null,
  p2Score: null,
  p1FishCaught: 0,
  p2FishCaught: 0,
  phase: 'p1',
  turnPlayerId: player1?.id,
  challengerId: player1?.id,
  lastMove: null
});

export default TinyFishing;
