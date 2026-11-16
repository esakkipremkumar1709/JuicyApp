import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';

// ============================================================================
//  PERFECT CHICKEN JUMP - PREMIUM ARCADE 2-PLAYER & SOLO EXPERIENCE
//  - "PERFECT CHICKEN JUMP" bubbly 3D arcade title with thick outline & depth
//  - Dual Tactile Arcade Controls:
//      * FORWARD MOVE (➡️ WALK): Hold or tap to walk forward along the island.
//          Be careful not to walk off the edge!
//      * JUMP TO BOX (🚀 JUMP): Click to launch the chicken into a dynamic leap
//          towards the next floating island box!
//  - Faithful cute chicken character from reference artwork:
//      * Rounded cubic white body with perky tail
//      * Dual red comb crest with lively jiggle
//      * Glossy anime eye with twinkle & idle blinks
//      * Comical shocked screaming face & tumble rotation when falling into abyss
//      * Golden beak & cute chicken feet with landing squash & walking waddle
//      * Flapping wings during jumps & trailing white feathers
//  - 2.5D Lush Floating Island Platforms with grass blades, terracotta strata,
//      challenging base gaps, progressive distance scaling, sweet-spot landing targets,
//      and waving silk checkpoint flags
//  - Realistic gravity & accelerated fall physics when falling off edge or missing box
//  - Juicy particle systems: drifting feathers, grass clippings, dust puffs,
//      floating musical notes (♪ ♫), and floating "+1" / "PERFECT! ⭐" score text
//  - Multi-layer parallax sunny cartoon sky with floating puffy clouds & sunbeams
//  - High-DPI Retina canvas rendering for razor-sharp visuals on all screens
//  - Web Audio API synthesizer for comical clucks, boings, landing thuds, and victory fanfare
//  - Keyboard controls: [ ➡️ / D ] to Walk Forward, [ Space / ⬆️ / W ] to Jump to Box
//  - Full compatibility with existing 2-Player challenge & Solo mode logic
// ============================================================================

const CANVAS_W = 340;
const CANVAS_H = 540;
const CHICKEN_SIZE = 40;
const BLOCK_W = 54;
const BLOCK_H = 52;
const BASE_Y = 295;
const GRAVITY = 0.62;
const FALL_GRAVITY = 0.85;

// Web Audio API Synthesizer for Rich Arcade Sound FX
class ChickenJumperAudioSynthesizer {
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

  playStep() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320 + Math.random() * 60, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.04);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) { }
  }

  playJump(powerRatio = 0.6) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const startF = 340 + powerRatio * 120;
      const endF = 760 + powerRatio * 280;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(endF, t + 0.16);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch (e) { }
  }

  playLand() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.1);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.11);
    } catch (e) { }
  }

  playScore() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        const start = this.ctx.currentTime + i * 0.05;
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.2);
      });
    } catch (e) { }
  }

  playPerfect() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C5, E5, G5, C6, E6
      freqs.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const start = this.ctx.currentTime + i * 0.045;
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.22, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    } catch (e) { }
  }

  playCluck() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Chicken "Bawk-bawk!" squawk
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(380, t);
      osc.frequency.linearRampToValueAtTime(540, t + 0.07);
      osc.frequency.linearRampToValueAtTime(260, t + 0.18);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    } catch (e) { }
  }

  playVictory() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        const start = this.ctx.currentTime + i * 0.08;
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.22, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    } catch (e) { }
  }
}

export const JumpChickenGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, soloMode = false, onScoreUpdate }) => {
  const {
    player1,
    player2,
    phase = 'p1_jumping', // 'p1_jumping' | 'p2_challenge' | 'p2_jumping' | 'finished'
    p1Score = null,
    p2Score = null,
    winnerId = null,
    status = 'active'
  } = gameData;

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const myName = isP1 ? player1?.username : player2?.username;
  const oppName = isP1 ? player2?.username : player1?.username;

  // Determines whether current user is active jumper
  const amICurrentJumper =
    (phase === 'p1_jumping' && isP1) ||
    (phase === 'p2_jumping' && isP2);

  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gameState, setGameState] = useState('ready'); // 'ready' | 'playing' | 'gameover'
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
  const [helpOpen, setHelpOpen] = useState(false);
  const [isWalking, setIsWalking] = useState(false);

  // References for continuous physics, particles, and smooth camera rendering
  const chickenRef = useRef({
    x: 40 + (BLOCK_W - CHICKEN_SIZE) / 2,
    y: BASE_Y - CHICKEN_SIZE,
    vx: 0,
    vy: 0,
    isJumping: false,
    isFalling: false,
    squashY: 1,
    squashX: 1,
    wingFlap: 0,
    blinkTimer: 120,
    isBlinking: false,
    rotation: 0
  });

  // Base platforms with real, distinct starter gaps
  const platformsRef = useRef([
    { x: 40, y: BASE_Y, hasFlag: false, hasFlower: true, flagWave: 0 },
    { x: 155, y: BASE_Y, hasFlag: false, hasFlower: false, flagWave: 1 },
    { x: 290, y: BASE_Y, hasFlag: true, hasFlower: true, flagWave: 2 }
  ]);

  const currentPlatformIdxRef = useRef(0);
  const walkIntervalRef = useRef(null);
  const cameraXRef = useRef(0);
  const targetCameraXRef = useRef(0);

  // Dynamic particle & atmospheric systems
  const particlesRef = useRef([]); // Feathers, grass puffs, stars, text
  const cloudsRef = useRef([
    { x: 20, y: 55, speed: 0.18, size: 50, opacity: 0.55 },
    { x: 165, y: 95, speed: 0.12, size: 64, opacity: 0.45 },
    { x: 280, y: 40, speed: 0.22, size: 44, opacity: 0.6 },
    { x: 90, y: 145, speed: 0.08, size: 58, opacity: 0.35 }
  ]);
  const skyFeathersRef = useRef([
    { x: 40, y: 60, vy: 0.4, vx: 0.2, rot: 0.2, rotSpeed: 0.015, size: 14 },
    { x: 290, y: 110, vy: 0.35, vx: -0.15, rot: 0.8, rotSpeed: -0.02, size: 18 },
    { x: 190, y: 20, vy: 0.45, vx: 0.1, rot: 1.4, rotSpeed: 0.018, size: 12 }
  ]);
  const notesRef = useRef([
    { x: 30, y: 170, symbol: '♪', vy: -0.3, alpha: 0.6, phase: 0 },
    { x: 310, y: 180, symbol: '♫', vy: -0.28, alpha: 0.6, phase: 2 }
  ]);

  const animFrameRef = useRef(null);
  const stateRef = useRef('ready');

  // Initialize Audio
  useEffect(() => {
    audioRef.current = new ChickenJumperAudioSynthesizer();
    return () => {
      if (walkIntervalRef.current) clearInterval(walkIntervalRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (audioRef.current) audioRef.current.enabled = next;
  };

  // Spawn visual particle helpers
  const spawnFeatherParticles = (x, y, count = 4) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        type: 'feather',
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 3 - 0.5,
        vy: -Math.random() * 2.5 - 1.2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.12,
        size: 10 + Math.random() * 8,
        alpha: 1,
        life: 0,
        maxLife: 60 + Math.random() * 30
      });
    }
  };

  const spawnGrassBurst = (x, y) => {
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        type: 'grass',
        x: x + (Math.random() - 0.5) * 20,
        y: y,
        vx: (Math.random() - 0.5) * 3.2,
        vy: -Math.random() * 3.5 - 1.2,
        color: Math.random() > 0.4 ? '#4ade80' : '#22c55e',
        size: 3 + Math.random() * 3,
        alpha: 1,
        life: 0,
        maxLife: 35
      });
    }
  };

  const spawnFloatingText = (x, y, text, color = '#fef08a') => {
    particlesRef.current.push({
      type: 'text',
      x,
      y,
      text,
      color,
      vy: -1.3,
      alpha: 1,
      scale: 1.2,
      life: 0,
      maxLife: 50
    });
  };

  const spawnStarBurst = (x, y) => {
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const speed = 2.2 + Math.random() * 2.8;
      particlesRef.current.push({
        type: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * Math.PI,
        size: 4 + Math.random() * 4,
        alpha: 1,
        life: 0,
        maxLife: 35
      });
    }
  };

  // Reset local run
  const resetLocalGame = () => {
    if (walkIntervalRef.current) {
      clearInterval(walkIntervalRef.current);
      walkIntervalRef.current = null;
    }
    setIsWalking(false);
    stateRef.current = 'ready';
    setGameState('ready');
    setScore(0);
    currentPlatformIdxRef.current = 0;
    cameraXRef.current = 0;
    targetCameraXRef.current = 0;
    particlesRef.current = [];

    platformsRef.current = [
      { x: 40, y: BASE_Y, hasFlag: false, hasFlower: true, flagWave: 0 },
      { x: 155, y: BASE_Y, hasFlag: false, hasFlower: false, flagWave: 1 },
      { x: 290, y: BASE_Y, hasFlag: true, hasFlower: true, flagWave: 2 }
    ];

    chickenRef.current = {
      x: 40 + (BLOCK_W - CHICKEN_SIZE) / 2,
      y: BASE_Y - CHICKEN_SIZE,
      vx: 0,
      vy: 0,
      isJumping: false,
      isFalling: false,
      squashY: 1,
      squashX: 1,
      wingFlap: 0,
      blinkTimer: 120,
      isBlinking: false,
      rotation: 0
    };
  };

  // 1. FORWARD MOVE ACTION (Moves the chicken forward along the platform)
  const startWalking = useCallback(() => {
    const chicken = chickenRef.current;
    if (!amICurrentJumper || chicken.isJumping || chicken.isFalling) return;

    if (stateRef.current === 'ready') {
      stateRef.current = 'playing';
      setGameState('playing');
    }

    if (stateRef.current !== 'playing') return;

    setIsWalking(true);

    if (walkIntervalRef.current) clearInterval(walkIntervalRef.current);
    walkIntervalRef.current = setInterval(() => {
      const c = chickenRef.current;
      if (c.isJumping || c.isFalling) {
        clearInterval(walkIntervalRef.current);
        setIsWalking(false);
        return;
      }

      // Move forward step
      c.x += 2.4;
      c.wingFlap += 0.55;
      c.squashX = 1 + Math.sin(Date.now() * 0.025) * 0.08;
      c.squashY = 1 - Math.sin(Date.now() * 0.025) * 0.08;

      if (audioRef.current && Math.random() < 0.3) {
        audioRef.current.playStep();
      }

      // Footstep grass clippings
      if (Math.random() < 0.28) {
        particlesRef.current.push({
          type: 'grass',
          x: c.x + CHICKEN_SIZE / 2 + (Math.random() - 0.5) * 12,
          y: BASE_Y,
          vx: -Math.random() * 1.5,
          vy: -Math.random() * 1.2,
          color: '#86efac',
          size: 2.2,
          alpha: 0.7,
          life: 0,
          maxLife: 18
        });
      }

      // Camera soft follow if moving far right
      if (c.x - cameraXRef.current > 140) {
        targetCameraXRef.current = c.x - 100;
      }

      // Check if chicken walked past the edge of the current platform!
      const currentP = platformsRef.current[currentPlatformIdxRef.current];
      if (currentP) {
        const chickenCenter = c.x + CHICKEN_SIZE / 2;
        if (chickenCenter > currentP.x + BLOCK_W + 4) {
          // Walked off the edge! Begin falling into abyss
          clearInterval(walkIntervalRef.current);
          setIsWalking(false);
          c.isFalling = true;
          c.isJumping = true;
          c.vx = 1.0;
          c.vy = 1.6;
          spawnFeatherParticles(c.x + CHICKEN_SIZE / 2, c.y + 15, 6);
          if (audioRef.current) audioRef.current.playCluck();
        }
      }
    }, 28);
  }, [amICurrentJumper]);

  const stopWalking = useCallback(() => {
    setIsWalking(false);
    if (walkIntervalRef.current) {
      clearInterval(walkIntervalRef.current);
      walkIntervalRef.current = null;
    }
    if (chickenRef.current) {
      chickenRef.current.squashX = 1;
      chickenRef.current.squashY = 1;
    }
  }, []);

  // 2. JUMP TO BOX ACTION (Click to jump forward onto the next platform box)
  const handleJumpToBox = useCallback(() => {
    const chicken = chickenRef.current;
    if (!amICurrentJumper || chicken.isJumping || chicken.isFalling) return;

    if (stateRef.current === 'ready') {
      stateRef.current = 'playing';
      setGameState('playing');
    }

    if (stateRef.current !== 'playing') return;

    // Stop walking if active
    stopWalking();

    // Target the next platform box
    const nextIdx = currentPlatformIdxRef.current + 1;
    let targetPlatform = platformsRef.current[nextIdx];

    // If next platform doesn't exist yet, spawn one
    if (!targetPlatform) {
      const lastPlatform = platformsRef.current[platformsRef.current.length - 1];
      const baseGap = 65 + Math.min(score * 2.5, 55);
      const randomGap = baseGap + Math.floor(Math.random() * 45);
      const nextDistance = BLOCK_W + randomGap;
      targetPlatform = {
        x: lastPlatform.x + nextDistance,
        y: BASE_Y,
        hasFlag: Math.random() < 0.45,
        hasFlower: Math.random() < 0.4,
        flagWave: Math.random() * 5
      };
      platformsRef.current.push(targetPlatform);
    }

    // Calculate leap trajectory towards the center of the next box
    const currentChickenCenter = chicken.x + CHICKEN_SIZE / 2;
    const targetLandingX = targetPlatform.x + BLOCK_W / 2;
    const deltaX = targetLandingX - currentChickenCenter;

    // Air time calibrated for a natural arc
    const airFrames = 31;
    const jumpVy = -9.6;
    const jumpVx = Math.max(2.4, deltaX / airFrames);

    chicken.isJumping = true;
    chicken.isFalling = false;
    chicken.squashY = 1.36;
    chicken.squashX = 0.78;
    chicken.vx = jumpVx;
    chicken.vy = jumpVy;

    if (audioRef.current) audioRef.current.playJump(0.65);
    spawnFeatherParticles(chicken.x + 8, chicken.y + 20, 5);
  }, [amICurrentJumper, score, stopWalking]);

  // Keyboard controls for desktop convenience
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (!isWalking && amICurrentJumper && !chickenRef.current.isJumping && !chickenRef.current.isFalling) {
          e.preventDefault();
          startWalking();
        }
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (!e.repeat && amICurrentJumper && !chickenRef.current.isJumping && !chickenRef.current.isFalling) {
          e.preventDefault();
          handleJumpToBox();
        }
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (isWalking) {
          e.preventDefault();
          stopWalking();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startWalking, stopWalking, handleJumpToBox, isWalking, amICurrentJumper]);

  // Main Canvas Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // High-DPI support for retina crispness
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    ctx.scale(dpr, dpr);

    let flagCounter = 0;

    const loop = () => {
      flagCounter += 0.05;

      // 1. Move Clouds & Sky Feathers in Background
      cloudsRef.current.forEach(c => {
        c.x += c.speed;
        if (c.x > CANVAS_W + 80) c.x = -80;
      });

      skyFeathersRef.current.forEach(sf => {
        sf.y += sf.vy;
        sf.x += sf.vx;
        sf.rot += sf.rotSpeed;
        if (sf.y > CANVAS_H + 20) {
          sf.y = -20;
          sf.x = Math.random() * CANVAS_W;
        }
      });

      notesRef.current.forEach(n => {
        n.y += n.vy;
        n.phase += 0.04;
        n.x += Math.sin(n.phase) * 0.4;
        if (n.y < 40) {
          n.y = 240;
          n.x = Math.random() > 0.5 ? 30 : 310;
        }
      });

      // 2. Chicken Idle Animation (Blinking & Recovery)
      const chicken = chickenRef.current;
      chicken.blinkTimer--;
      if (chicken.blinkTimer <= 0) {
        chicken.isBlinking = true;
        if (chicken.blinkTimer <= -8) {
          chicken.isBlinking = false;
          chicken.blinkTimer = 120 + Math.floor(Math.random() * 100);
        }
      }

      // Smoothly return squash to 1
      if (!isWalking && !chicken.isFalling && !chicken.isJumping) {
        chicken.squashY += (1 - chicken.squashY) * 0.15;
        chicken.squashX += (1 - chicken.squashX) * 0.15;
      }

      // 3. Physics if Chicken is in Air / Falling
      if (chicken.isJumping && stateRef.current === 'playing') {
        chicken.x += chicken.vx;
        chicken.y += chicken.vy;

        if (chicken.isFalling) {
          // Accelerated heavy gravity when falling into the abyss
          chicken.vy += FALL_GRAVITY;
          chicken.rotation += 0.22; // Rapid comical tumble
          chicken.wingFlap += 0.8;  // Frantic flapping wings

          // Trail feathers while falling
          if (Math.random() < 0.3) {
            spawnFeatherParticles(chicken.x + CHICKEN_SIZE / 2, chicken.y + 10, 1);
          }

          // Fallen past the bottom of the screen
          if (chicken.y > CANVAS_H + 50) {
            chicken.isJumping = false;
            chicken.isFalling = false;
            stateRef.current = 'gameover';
            setGameState('gameover');

            if (soloMode && onSendGameMessage) {
              const finalScore = score;
              setTimeout(() => {
                onSendGameMessage({
                  ...gameData,
                  status: 'finished',
                  p1Score: finalScore,
                  score: finalScore
                });
              }, 600);
            }
          }
        } else {
          // Standard jump physics with responsive gravity
          chicken.vy += GRAVITY;
          chicken.wingFlap += 0.48;
          chicken.rotation = Math.min(Math.PI * 0.26, Math.max(-Math.PI * 0.22, chicken.vy * 0.032));

          // Check landing on platforms once chicken is descending and at platform surface level
          if (chicken.vy > 0 && chicken.y >= BASE_Y - CHICKEN_SIZE) {
            const chickenCenter = chicken.x + CHICKEN_SIZE / 2;
            let landedPlatform = null;

            for (let i = 0; i < platformsRef.current.length; i++) {
              const p = platformsRef.current[i];
              // Strict landing zone requiring chicken to land on actual platform surface
              if (chickenCenter >= p.x + 2 && chickenCenter <= p.x + BLOCK_W - 2) {
                landedPlatform = { ...p, index: i };
                break;
              }
            }

            if (landedPlatform) {
              // Landed safely on a platform!
              chicken.y = BASE_Y - CHICKEN_SIZE;
              chicken.vy = 0;
              chicken.vx = 0;
              chicken.rotation = 0;
              chicken.isJumping = false;
              chicken.isFalling = false;
              chicken.wingFlap = 0;
              chicken.squashY = 0.7; // Satisfying landing squash
              chicken.squashX = 1.28;

              spawnGrassBurst(chickenCenter, BASE_Y);

              // Center accuracy check for "PERFECT!" bonus
              const platformCenter = landedPlatform.x + BLOCK_W / 2;
              const distFromCenter = Math.abs(chickenCenter - platformCenter);
              const isPerfect = distFromCenter <= 9;

              if (landedPlatform.index > currentPlatformIdxRef.current) {
                const hops = landedPlatform.index - currentPlatformIdxRef.current;
                currentPlatformIdxRef.current = landedPlatform.index;

                setScore(s => s + hops);

                if (isPerfect) {
                  if (audioRef.current) audioRef.current.playPerfect();
                  spawnStarBurst(chickenCenter, BASE_Y - 20);
                  spawnFloatingText(chickenCenter - 25, BASE_Y - 45, 'PERFECT! ⭐', '#facc15');
                } else {
                  if (audioRef.current) audioRef.current.playScore();
                  spawnFloatingText(chickenCenter - 10, BASE_Y - 35, `+${hops}`, '#ffffff');
                }

                // Progressive gap calculation: base gap scales with player score for exciting difficulty
                const lastPlatform = platformsRef.current[platformsRef.current.length - 1];
                const baseGap = 65 + Math.min(score * 2.5, 55);
                const randomGap = baseGap + Math.floor(Math.random() * 45);
                const nextDistance = BLOCK_W + randomGap;

                platformsRef.current.push({
                  x: lastPlatform.x + nextDistance,
                  y: BASE_Y,
                  hasFlag: Math.random() < 0.45,
                  hasFlower: Math.random() < 0.4,
                  flagWave: Math.random() * 5
                });

                // Adjust camera target smoothly to keep chicken at front
                if (chicken.x > 120) {
                  targetCameraXRef.current = chicken.x - 65;
                }
              } else {
                if (audioRef.current) audioRef.current.playLand();
              }
            } else {
              // Missed platform! Trigger realistic cartoon fall with panic
              chicken.isFalling = true;
              chicken.vx *= 0.55; // Dampen horizontal speed slightly on fall
              spawnFeatherParticles(chicken.x + CHICKEN_SIZE / 2, chicken.y + 15, 6);
              if (audioRef.current) audioRef.current.playCluck();
            }
          }
        }
      }

      // Smooth camera interpolation
      if (targetCameraXRef.current > cameraXRef.current) {
        cameraXRef.current += (targetCameraXRef.current - cameraXRef.current) * 0.12;
      }

      // Update Particle lifecycles
      particlesRef.current.forEach(p => {
        p.life++;
        p.x += p.vx || 0;
        p.y += p.vy || 0;
        if (p.type === 'feather' || p.type === 'star') {
          p.rot += p.rotSpeed || 0.05;
        }
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);
      });
      particlesRef.current = particlesRef.current.filter(p => p.life < p.maxLife);

      // --- RENDERING ---
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // 1. Radiant Sunny Sky Gradient matching reference art
      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      skyGrad.addColorStop(0, '#38bdf8');   // Vivid Sky Blue
      skyGrad.addColorStop(0.55, '#7dd3fc'); // Soft Light Cyan
      skyGrad.addColorStop(1, '#bae6fd');   // Horizon Creamy Cyan
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 2. Subtle Sun Glow in Top-Left
      const sunGrad = ctx.createRadialGradient(45, 45, 5, 45, 45, 90);
      sunGrad.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
      sunGrad.addColorStop(0.4, 'rgba(254, 240, 138, 0.25)');
      sunGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(45, 45, 90, 0, Math.PI * 2);
      ctx.fill();

      // 3. Cartoon Distant Mountains / Rolling Hills
      ctx.save();
      ctx.fillStyle = 'rgba(74, 222, 128, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, BASE_Y + 140);
      ctx.bezierCurveTo(70, BASE_Y + 80, 160, BASE_Y + 110, 240, BASE_Y + 70);
      ctx.bezierCurveTo(290, BASE_Y + 50, 320, BASE_Y + 80, CANVAS_W, BASE_Y + 90);
      ctx.lineTo(CANVAS_W, CANVAS_H);
      ctx.lineTo(0, CANVAS_H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 4. Floating Cartoon Clouds
      cloudsRef.current.forEach(c => {
        drawCloud(ctx, c.x, c.y, c.size, c.opacity);
      });

      // 5. Ambient Floating White Feathers (from reference art)
      skyFeathersRef.current.forEach(sf => {
        drawFeather(ctx, sf.x, sf.y, sf.size, sf.rot, 0.45);
      });

      // 6. Floating Musical Notes (♪, ♫ from reference art)
      notesRef.current.forEach(n => {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${n.alpha})`;
        ctx.font = 'bold 18px "Arial Rounded MT Bold", sans-serif';
        ctx.fillText(n.symbol, n.x, n.y);
        ctx.restore();
      });

      // Camera view shift for world entities
      const camX = cameraXRef.current;

      // 7. Draw Floating Islands
      platformsRef.current.forEach(p => {
        const drawX = p.x - camX;
        if (drawX > -BLOCK_W - 30 && drawX < CANVAS_W + 50) {
          drawPlatform(ctx, drawX, p.y, BLOCK_W, BLOCK_H, p.hasFlag, p.hasFlower, flagCounter + p.flagWave);
        }
      });

      // 8. Draw Player Chicken
      const chickenDrawX = chicken.x - camX;
      drawChicken(
        ctx,
        chickenDrawX,
        chicken.y,
        chicken.squashX,
        chicken.squashY,
        chicken.wingFlap,
        chicken.isBlinking,
        chicken.rotation,
        isWalking,
        chicken.isFalling
      );

      // 9. Render Particle Effects (Feathers, Grass, Stars, Texts)
      particlesRef.current.forEach(p => {
        ctx.save();
        if (p.type === 'feather') {
          drawFeather(ctx, p.x - camX, p.y, p.size, p.rot, p.alpha);
        } else if (p.type === 'grass') {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.ellipse(p.x - camX, p.y, p.size, p.size * 0.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'star') {
          ctx.fillStyle = '#fde047';
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x - camX, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === 'text') {
          ctx.globalAlpha = p.alpha;
          ctx.font = '900 16px "Fredoka One", "Arial Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 3.5;
          ctx.strokeText(p.text, p.x - camX, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x - camX, p.y);
        }
        ctx.restore();
      });

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isWalking, amICurrentJumper, score, soloMode, gameData, onSendGameMessage]);

  // Cartoon Cloud Drawer
  const drawCloud = (ctx, x, y, size, opacity) => {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
    ctx.arc(x + size * 0.35, y - size * 0.16, size * 0.48, 0, Math.PI * 2);
    ctx.arc(x + size * 0.75, y, size * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Soft cloud highlight
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.8})`;
    ctx.beginPath();
    ctx.arc(x + size * 0.35, y - size * 0.16, size * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Trailing / Ambient Feather Drawer
  const drawFeather = (ctx, x, y, size, rot, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;

    // Feather quill outline & body
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.4;
    ctx.fillStyle = '#ffffff';

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.45, -size * 0.2, 0, size);
    ctx.quadraticCurveTo(-size * 0.45, -size * 0.2, 0, -size);
    ctx.fill();
    ctx.stroke();

    // Feather vane quill line
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.85);
    ctx.lineTo(0, size * 0.95);
    ctx.stroke();

    ctx.restore();
  };

  // 2.5D Island Platform Renderer
  const drawPlatform = (ctx, x, y, w, h, hasFlag, hasFlower, flagPhase) => {
    ctx.save();

    // Drop Shadow under Island on background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 14, w * 0.48, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';

    // 1. Earthy Terracotta Clay Block Base
    const dirtGrad = ctx.createLinearGradient(x, y + 14, x, y + h);
    dirtGrad.addColorStop(0, '#c2410c');
    dirtGrad.addColorStop(1, '#9a3412');
    ctx.fillStyle = dirtGrad;

    ctx.beginPath();
    ctx.roundRect(x, y + 12, w, h - 12, [0, 0, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // Earthy strata lines / texture pebbles
    ctx.fillStyle = 'rgba(254, 215, 170, 0.35)';
    ctx.beginPath();
    ctx.arc(x + 14, y + 26, 3, 0, Math.PI * 2);
    ctx.arc(x + w - 16, y + 36, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Lush Green Grass Top Surface
    const grassGrad = ctx.createLinearGradient(x, y, x, y + 18);
    grassGrad.addColorStop(0, '#4ade80');
    grassGrad.addColorStop(1, '#22c55e');
    ctx.fillStyle = grassGrad;

    ctx.beginPath();
    ctx.roundRect(x, y, w, 18, [6, 6, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Grass edge fringe details (cute hanging grass tips)
    ctx.fillStyle = '#16a34a';
    for (let gx = x + 6; gx < x + w - 6; gx += 11) {
      ctx.beginPath();
      ctx.moveTo(gx, y + 18);
      ctx.lineTo(gx + 5, y + 23);
      ctx.lineTo(gx + 10, y + 18);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Center Target Landing Zone (Sweet spot marker)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();

    // 4. Little Daisy Flower on some platforms
    if (hasFlower) {
      const fx = x + 12;
      const fy = y - 4;
      ctx.fillStyle = '#ffffff';
      for (let fi = 0; fi < 5; fi++) {
        const fa = (fi / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(fa) * 3, fy + Math.sin(fa) * 3, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(fx, fy, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Destination Flag Pole & Waving White Banner
    if (hasFlag) {
      const poleX = x + w - 12;
      const poleBaseY = y;
      const poleH = 34;

      // Wooden Pole
      ctx.fillStyle = '#b45309';
      ctx.fillRect(poleX - 1.5, poleBaseY - poleH, 3, poleH);
      ctx.strokeRect(poleX - 1.5, poleBaseY - poleH, 3, poleH);

      // Gold Finial ball on top
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(poleX, poleBaseY - poleH, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Waving White Silk Flag Banner
      const wave = Math.sin(flagPhase) * 3.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(poleX + 1.5, poleBaseY - poleH + 3);
      ctx.quadraticCurveTo(poleX + 10, poleBaseY - poleH + 1 + wave, poleX + 19, poleBaseY - poleH + 10 + wave * 0.5);
      ctx.quadraticCurveTo(poleX + 10, poleBaseY - poleH + 19 + wave, poleX + 1.5, poleBaseY - poleH + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Mini gold star on flag
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(poleX + 8, poleBaseY - poleH + 10 + wave * 0.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  // Chicken Drawer matching reference image (Rounded cubic body, tail, twin crest combs, anime eye)
  const drawChicken = (ctx, x, y, squashX, squashY, wingFlap, isBlinking, rotation, walking, isFalling) => {
    ctx.save();

    // Center origin for squash, stretch, and jump tilt
    const centerX = x + CHICKEN_SIZE / 2;
    const groundY = y + CHICKEN_SIZE;

    ctx.translate(centerX, groundY);
    ctx.rotate(rotation);
    ctx.scale(squashX, squashY);
    ctx.translate(-centerX, -groundY);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 1. Cute Yellow Feet & Legs with walking waddle
    const footY = y + CHICKEN_SIZE - 2;
    ctx.fillStyle = '#f59e0b';

    const footOffsetLeft = walking ? Math.sin(Date.now() * 0.03) * 3 : 0;
    const footOffsetRight = walking ? -Math.sin(Date.now() * 0.03) * 3 : 0;

    // Left Foot
    ctx.beginPath();
    ctx.roundRect(x + 10, footY - 4 + footOffsetLeft, 7, 10, [2, 2, 3, 3]);
    ctx.fill();
    ctx.stroke();
    // Left Toes
    ctx.beginPath();
    ctx.roundRect(x + 7, footY + 3 + footOffsetLeft, 11, 4, [2, 2, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Right Foot
    ctx.beginPath();
    ctx.roundRect(x + 22, footY - 4 + footOffsetRight, 7, 10, [2, 2, 3, 3]);
    ctx.fill();
    ctx.stroke();
    // Right Toes
    ctx.beginPath();
    ctx.roundRect(x + 19, footY + 3 + footOffsetRight, 11, 4, [2, 2, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // 2. Dual Red Crest Combs on Head (Twin Heart/Lobe shape from reference art)
    const combBob = walking ? Math.sin(Date.now() * 0.03) * 2 : (isFalling ? Math.sin(Date.now() * 0.05) * 3 : 0);
    ctx.fillStyle = '#ef4444';

    // Back lobe
    ctx.beginPath();
    ctx.arc(x + 16, y - 4 + combBob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front taller lobe
    ctx.beginPath();
    ctx.arc(x + 24, y - 7 + combBob, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Upturned Rear Tail Feathers (resembling reference art silhouette)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + CHICKEN_SIZE - 12);
    ctx.quadraticCurveTo(x - 9, y + CHICKEN_SIZE - 18, x - 7, y + CHICKEN_SIZE - 26);
    ctx.quadraticCurveTo(x + 4, y + CHICKEN_SIZE - 20, x + 6, y + CHICKEN_SIZE - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Rounded White Chicken Body
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + CHICKEN_SIZE);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(1, '#f1f5f9');
    ctx.fillStyle = bodyGrad;

    ctx.beginPath();
    // Rounded cubic shape with soft curves
    ctx.roundRect(x, y, CHICKEN_SIZE, CHICKEN_SIZE - 3, 11);
    ctx.fill();
    ctx.stroke();

    // 5. Glossy Anime Eye with Twinkle or Shocked Eye if Falling
    const eyeX = x + 28;
    const eyeY = y + 16;

    if (isFalling) {
      // Panicked shocked eye with wide white sclera & tiny pupil
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(eyeX + 1.2, eyeY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (isBlinking) {
      // Happy closed eye slit ^
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY + 1, 4.5, Math.PI, 0);
      ctx.stroke();
    } else {
      // Big cartoon eye
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Primary white twinkle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX + 1.6, eyeY - 1.6, 2, 0, Math.PI * 2);
      ctx.fill();

      // Secondary micro twinkle
      ctx.beginPath();
      ctx.arc(eyeX - 1.5, eyeY + 1.8, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Yellow Triangular Beak (Open scream when falling)
    if (isFalling) {
      // Open screaming beak comically
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(x + CHICKEN_SIZE - 1, y + 11);
      ctx.lineTo(x + CHICKEN_SIZE + 12, y + 15);
      ctx.lineTo(x + CHICKEN_SIZE - 1, y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Red open mouth interior
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(x + CHICKEN_SIZE + 1, y + 19, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Lower beak jaw
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(x + CHICKEN_SIZE - 1, y + 20);
      ctx.lineTo(x + CHICKEN_SIZE + 11, y + 24);
      ctx.lineTo(x + CHICKEN_SIZE - 1, y + 27);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(x + CHICKEN_SIZE - 1, y + 13);
      ctx.lineTo(x + CHICKEN_SIZE + 11, y + 19);
      ctx.lineTo(x + CHICKEN_SIZE - 1, y + 25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Beak smile line
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + CHICKEN_SIZE, y + 19);
      ctx.lineTo(x + CHICKEN_SIZE + 8, y + 19);
      ctx.stroke();
    }

    // 7. Flapping Wing on Side
    const flapAngle = Math.sin(wingFlap) * (isFalling ? 36 : (walking ? 20 : 24));
    ctx.save();
    ctx.translate(x + 13, y + 24);
    ctx.rotate((flapAngle * Math.PI) / 180);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.2;
    ctx.fillStyle = '#fef08a'; // Pastel feather yellow
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wing feather grooves
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  };

  // Submit Player 1 Challenge
  const handlePlayer1Submit = () => {
    onSendGameMessage({
      ...gameData,
      status: 'invited',
      phase: 'p2_challenge',
      p1Score: score,
      turnPlayerId: player2?.id
    });
  };

  // Submit Player 2 Result and Determine Winner
  const handlePlayer2Submit = () => {
    const p1S = p1Score || 0;
    const p2S = score;

    let finalWinner = 'draw';
    if (p1S > p2S) finalWinner = player1?.id;
    else if (p2S > p1S) finalWinner = player2?.id;

    if (audioRef.current) audioRef.current.playVictory();

    onSendGameMessage({
      ...gameData,
      status: 'finished',
      phase: 'finished',
      p2Score: p2S,
      winnerId: finalWinner
    });
  };

  // Auto-submit score when Player 2 finishes jumping / game over
  useEffect(() => {
    if (isP2 && phase === 'p2_jumping' && gameState === 'gameover') {
      const autoTimer = setTimeout(() => {
        handlePlayer2Submit();
      }, 2500);
      return () => clearTimeout(autoTimer);
    }
  }, [isP2, phase, gameState]);

  // Rematch
  const handleRematch = () => {
    onSendGameMessage({
      ...gameData,
      status: 'active',
      phase: 'p1_jumping',
      p1Score: null,
      p2Score: null,
      winnerId: null,
      turnPlayerId: player1?.id
    });
    resetLocalGame();
  };

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%',
      maxWidth: 380,
      userSelect: 'none',
      position: 'relative',
      fontFamily: '"Fredoka", "Nunito", -apple-system, sans-serif'
    }}>
      {/* Device Frame */}
      <Box sx={{
        width: CANVAS_W,
        height: CANVAS_H,
        borderRadius: 5,
        overflow: 'hidden',
        position: 'relative',
        boxShadow: isDarkTheme
          ? '0 20px 50px rgba(0, 0, 0, 0.7), 0 0 0 3px rgba(255, 255, 255, 0.1)'
          : '0 20px 50px rgba(14, 116, 144, 0.35), 0 0 0 3px rgba(0, 0, 0, 0.9)',
        bgcolor: '#38bdf8'
      }}>
        {/* Main Canvas */}
        <canvas
          ref={canvasRef}
          style={{
            width: CANVAS_W,
            height: CANVAS_H,
            display: 'block'
          }}
        />

        {/* Top Header Bar with Glassmorphism */}
        <Box sx={{
          position: 'absolute',
          top: 12,
          left: 12,
          right: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 10,
          pointerEvents: 'auto'
        }}>
          {/* Help Button */}
          <IconButton
            onClick={() => setHelpOpen(true)}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(6px)',
              border: '2px solid #000000',
              boxShadow: '0 3px 0 #000000',
              color: '#000000',
              width: 38,
              height: 38,
              fontWeight: 900,
              fontSize: '1.1rem',
              '&:hover': { bgcolor: '#ffffff', transform: 'scale(1.05)' },
              transition: 'transform 0.12s ease'
            }}
          >
            ?
          </IconButton>

          {/* Sound Toggle */}
          <IconButton
            onClick={toggleSound}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(6px)',
              border: '2px solid #000000',
              boxShadow: '0 3px 0 #000000',
              color: soundEnabled ? '#0284c7' : '#94a3b8',
              width: 38,
              height: 38,
              '&:hover': { bgcolor: '#ffffff', transform: 'scale(1.05)' },
              transition: 'transform 0.12s ease'
            }}
          >
            {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
          </IconButton>
        </Box>

        {/* 3D Title: "PERFECT CHICKEN JUMP" */}
        <Box sx={{
          position: 'absolute',
          top: 38,
          left: 0,
          right: 0,
          textAlign: 'center',
          pointerEvents: 'none',
          zIndex: 9
        }}>
          <Typography sx={{
            fontFamily: '"Fredoka One", "Arial Black", system-ui, sans-serif',
            fontSize: '1.05rem',
            fontWeight: 900,
            color: '#fde047',
            textShadow: '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 3px 0 #78350f',
            letterSpacing: 2.5,
            lineHeight: 1,
            mb: 0.2
          }}>
            PERFECT CHICKEN
          </Typography>

          <Typography sx={{
            fontFamily: '"Fredoka One", "Arial Black", system-ui, sans-serif',
            fontSize: '2.6rem',
            fontWeight: 900,
            color: '#ffffff',
            textShadow: '-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 6px 0 #000, 0 9px 12px rgba(0,0,0,0.4)',
            letterSpacing: 2,
            lineHeight: 1
          }}>
            JUMP
          </Typography>

          {/* Current Score Bubble */}
          <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.8,
            mt: 0.8,
            bgcolor: '#ffffff',
            py: 0.4,
            px: 2.2,
            borderRadius: 6,
            border: '2.5px solid #000000',
            boxShadow: '0 4px 0 #000000'
          }}>
            <Typography sx={{ fontSize: '1.15rem' }}>⭐</Typography>
            <Typography sx={{
              fontWeight: 900,
              color: '#000000',
              fontSize: '1.2rem',
              letterSpacing: 1
            }}>
              {score}
            </Typography>
          </Box>

          {/* Target Score to beat during Player 2's turn */}
          {phase === 'p2_jumping' && p1Score !== null && (
            <Box sx={{
              display: 'inline-flex',
              mt: 0.6,
              bgcolor: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(4px)',
              py: 0.3,
              px: 1.5,
              borderRadius: 4,
              border: '1.5px solid rgba(255, 255, 255, 0.4)'
            }}>
              <Typography sx={{
                color: '#fef08a',
                fontWeight: 900,
                fontSize: '0.8rem',
                letterSpacing: 0.5
              }}>
                TARGET TO BEAT: {p1Score} ⭐
              </Typography>
            </Box>
          )}
        </Box>

        {/* DUAL ARCADE CONTROLS: FORWARD MOVE BUTTON + CLICK TO JUMP TO BOX */}
        {amICurrentJumper && (gameState === 'ready' || gameState === 'playing') && (
          <Box sx={{
            position: 'absolute',
            bottom: 30,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            zIndex: 15
          }}>
            {/* Guide hint text */}
            <Typography sx={{
              fontFamily: '"Fredoka One", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: '0.82rem',
              color: isWalking ? '#fef08a' : '#ffffff',
              textShadow: '-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000, 0 3px 0 #000',
              mb: 1.2,
              letterSpacing: 1
            }}>
              {gameState === 'ready' ? 'MOVE FORWARD & JUMP TO BOX! 🐔' : 'WALK [ ➡️ ] • JUMP TO BOX [ 🚀 ]'}
            </Typography>

            {/* Dual Action Buttons Row */}
            <Box sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              px: 2
            }}>
              {/* 1. CHICKEN FORWARD MOVE BUTTON */}
              <Box
                onMouseDown={startWalking}
                onMouseUp={stopWalking}
                onMouseLeave={stopWalking}
                onTouchStart={(e) => { e.preventDefault(); startWalking(); }}
                onTouchEnd={(e) => { e.preventDefault(); stopWalking(); }}
                onContextMenu={(e) => e.preventDefault()}
                sx={{
                  flex: 1,
                  maxWidth: 130,
                  height: 64,
                  borderRadius: 4,
                  bgcolor: isWalking ? '#f59e0b' : '#fde047',
                  border: '3.5px solid #000000',
                  boxShadow: isWalking
                    ? '0 2px 0 #000000, 0 4px 8px rgba(0,0,0,0.25)'
                    : '0 6px 0 #000000, 0 8px 14px rgba(0,0,0,0.3)',
                  transform: isWalking ? 'translateY(4px)' : 'translateY(0)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  userSelect: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'transform 0.08s ease, box-shadow 0.08s ease, background-color 0.08s ease'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Typography sx={{ fontSize: '1.35rem', lineHeight: 1 }}>
                    ➡️
                  </Typography>
                  <Typography sx={{
                    fontFamily: '"Fredoka One", "Arial Black", sans-serif',
                    fontWeight: 900,
                    fontSize: '1rem',
                    color: '#000000',
                    lineHeight: 1
                  }}>
                    WALK
                  </Typography>
                </Box>
                <Typography sx={{
                  fontFamily: 'sans-serif',
                  fontWeight: 900,
                  fontSize: '0.62rem',
                  color: '#78350f',
                  mt: 0.3,
                  letterSpacing: 0.5
                }}>
                  HOLD / [ ➡️ ]
                </Typography>
              </Box>

              {/* 2. JUMP TO BOX BUTTON */}
              <Box
                onClick={handleJumpToBox}
                onTouchStart={(e) => { e.preventDefault(); handleJumpToBox(); }}
                onContextMenu={(e) => e.preventDefault()}
                sx={{
                  flex: 1.25,
                  maxWidth: 155,
                  height: 64,
                  borderRadius: 4,
                  background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                  border: '3.5px solid #000000',
                  boxShadow: '0 6px 0 #000000, 0 8px 14px rgba(0,0,0,0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  userSelect: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  '&:active': {
                    transform: 'translateY(4px)',
                    boxShadow: '0 2px 0 #000000, 0 4px 8px rgba(0,0,0,0.25)'
                  },
                  transition: 'transform 0.08s ease, box-shadow 0.08s ease'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                  <Typography sx={{ fontSize: '1.35rem', lineHeight: 1 }}>
                    🚀
                  </Typography>
                  <Typography sx={{
                    fontFamily: '"Fredoka One", "Arial Black", sans-serif',
                    fontWeight: 900,
                    fontSize: '1rem',
                    color: '#ffffff',
                    textShadow: '-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000',
                    lineHeight: 1
                  }}>
                    JUMP TO BOX
                  </Typography>
                </Box>
                <Typography sx={{
                  fontFamily: 'sans-serif',
                  fontWeight: 900,
                  fontSize: '0.62rem',
                  color: '#ffffff',
                  mt: 0.3,
                  letterSpacing: 0.5,
                  textShadow: '0 1px 2px rgba(0,0,0,0.6)'
                }}>
                  CLICK / [ SPACE ]
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* GAME OVER SCREEN */}
        {amICurrentJumper && gameState === 'gameover' && (
          <Box sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(15, 23, 42, 0.78)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 3,
            textAlign: 'center',
            zIndex: 20
          }}>
            <Box sx={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              bgcolor: 'rgba(239, 68, 68, 0.2)',
              border: '3px solid #ef4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              boxShadow: '0 0 25px rgba(239, 68, 68, 0.5)'
            }}>
              💥
            </Box>

            <Typography sx={{
              fontFamily: '"Fredoka One", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: '1.4rem',
              color: '#f87171',
              textShadow: '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 0 #000',
              letterSpacing: 1
            }}>
              MISSED PLATFORM!
            </Typography>

            {/* Score Card */}
            <Box sx={{
              bgcolor: '#ffffff',
              border: '3px solid #000000',
              borderRadius: 4,
              p: 2,
              width: 190,
              boxShadow: '0 6px 0 #000000'
            }}>
              <Typography sx={{ color: '#64748b', fontWeight: 900, fontSize: '0.8rem', letterSpacing: 1 }}>
                FINAL SCORE
              </Typography>
              <Typography sx={{
                fontFamily: '"Fredoka One", "Arial Black", sans-serif',
                fontWeight: 900,
                color: '#000000',
                fontSize: '2.2rem',
                lineHeight: 1.1
              }}>
                ⭐ {score}
              </Typography>
            </Box>

            {/* Action Buttons */}
            {isP1 && phase === 'p1_jumping' && (
              <Button
                variant="contained"
                onClick={handlePlayer1Submit}
                sx={{
                  py: 1.2,
                  px: 3.5,
                  borderRadius: 4,
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  bgcolor: '#22c55e',
                  color: '#ffffff',
                  border: '3px solid #000000',
                  boxShadow: '0 6px 0 #000000',
                  '&:hover': { bgcolor: '#16a34a', transform: 'translateY(-2px)' },
                  transition: 'transform 0.1s ease'
                }}
              >
                {soloMode ? '🔄 Hop Again!' : `🚀 Challenge ${player2?.username}!`}
              </Button>
            )}

            {isP2 && phase === 'p2_jumping' && (
              <Button
                variant="contained"
                onClick={handlePlayer2Submit}
                sx={{
                  py: 1.2,
                  px: 3.5,
                  borderRadius: 4,
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  bgcolor: '#38bdf8',
                  color: '#000000',
                  border: '3px solid #000000',
                  boxShadow: '0 6px 0 #000000',
                  '&:hover': { bgcolor: '#0ea5e9', transform: 'translateY(-2px)' },
                  transition: 'transform 0.1s ease'
                }}
              >
                🏆 View Match Results!
              </Button>
            )}

            <Button
              variant="text"
              onClick={resetLocalGame}
              sx={{
                color: '#fef08a',
                fontWeight: 900,
                fontSize: '0.9rem',
                textDecoration: 'underline',
                textShadow: '0 2px 4px rgba(0,0,0,0.8)'
              }}
            >
              Try Jump Again
            </Button>
          </Box>
        )}

        {/* WAITING SCREEN (Shown to Player 1 while Player 2 is playing) */}
        {!amICurrentJumper && phase !== 'finished' && (
          <Box sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(15, 23, 42, 0.82)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 3,
            textAlign: 'center',
            zIndex: 20
          }}>
            <Box sx={{
              width: 70,
              height: 70,
              borderRadius: '50%',
              bgcolor: 'rgba(56, 189, 248, 0.2)',
              border: '3px solid #38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.4rem',
              animation: 'pulse 1.8s infinite'
            }}>
              ⏳
            </Box>

            <Typography sx={{
              fontFamily: '"Fredoka One", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: '1.25rem',
              color: '#ffffff',
              letterSpacing: 0.5
            }}>
              {phase === 'p2_challenge'
                ? `Challenge Sent to ${player2?.username}!`
                : `${player2?.username} is Hopping!`
              }
            </Typography>

            <Box sx={{
              bgcolor: 'rgba(255, 255, 255, 0.12)',
              borderRadius: 3,
              p: 1.8,
              border: '1px solid rgba(255, 255, 255, 0.2)',
              maxWidth: 240
            }}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.92)', lineHeight: 1.5 }}>
                You scored <b>{p1Score} ⭐</b>! Waiting for {player2?.username} to hop and beat your challenge!
              </Typography>
            </Box>
          </Box>
        )}

        {/* FINISHED / RESULTS SCREEN */}
        {phase === 'finished' && (
          <Box sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: 'rgba(15, 23, 42, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            p: 3,
            textAlign: 'center',
            zIndex: 25
          }}>
            <Typography sx={{ fontSize: 52, filter: 'drop-shadow(0 4px 12px rgba(250, 204, 21, 0.6))' }}>
              {winnerId === 'draw' ? '🤝' : (winnerId === userId ? '🏆' : '👑')}
            </Typography>

            <Typography sx={{
              fontFamily: '"Fredoka One", "Arial Black", sans-serif',
              fontWeight: 900,
              fontSize: '1.45rem',
              color: winnerId === 'draw' ? '#facc15' : (winnerId === userId ? '#4ade80' : '#38bdf8'),
              textShadow: '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 4px 0 #000'
            }}>
              {winnerId === 'draw'
                ? "It's a Tie!"
                : (winnerId === userId ? 'YOU WON THE HOP! 🐔' : `${oppName} WON! 🏆`)
              }
            </Typography>

            {/* Matchup Comparison Card */}
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-around',
              width: '100%',
              maxWidth: 260,
              py: 1.8,
              px: 2,
              borderRadius: 4,
              bgcolor: '#ffffff',
              border: '3px solid #000000',
              boxShadow: '0 8px 0 #000000'
            }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ color: '#ef4444', fontWeight: 900, fontSize: '0.8rem' }}>
                  {player1?.username}
                </Typography>
                <Typography sx={{ color: '#000000', fontWeight: 900, fontSize: '1.35rem' }}>
                  {p1Score} ⭐
                </Typography>
                <Typography sx={{
                  fontSize: '0.72rem',
                  fontWeight: 900,
                  color: winnerId === player1?.id ? '#16a34a' : '#64748b'
                }}>
                  {winnerId === player1?.id ? 'WINNER 🏆' : (winnerId === 'draw' ? 'TIED' : '')}
                </Typography>
              </Box>

              <Typography sx={{ color: '#94a3b8', alignSelf: 'center', fontWeight: 900, fontSize: '1rem' }}>
                VS
              </Typography>

              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ color: '#0284c7', fontWeight: 900, fontSize: '0.8rem' }}>
                  {player2?.username}
                </Typography>
                <Typography sx={{ color: '#000000', fontWeight: 900, fontSize: '1.35rem' }}>
                  {p2Score} ⭐
                </Typography>
                <Typography sx={{
                  fontSize: '0.72rem',
                  fontWeight: 900,
                  color: winnerId === player2?.id ? '#16a34a' : '#64748b'
                }}>
                  {winnerId === player2?.id ? 'WINNER 🏆' : (winnerId === 'draw' ? 'TIED' : '')}
                </Typography>
              </Box>
            </Box>

            <Button
              variant="contained"
              onClick={handleRematch}
              sx={{
                py: 1.2,
                px: 4,
                borderRadius: 4,
                fontWeight: 900,
                fontSize: '1rem',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: '#ffffff',
                border: '3px solid #000000',
                boxShadow: '0 6px 0 #000000',
                '&:hover': { background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)', transform: 'translateY(-2px)' },
                transition: 'transform 0.1s ease'
              }}
            >
              🔄 Rematch!
            </Button>
          </Box>
        )}
      </Box>

      {/* Help Dialog */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 4,
            border: '3px solid #000000',
            boxShadow: '0 12px 0 #000000',
            p: 1
          }
        }}
      >
        <DialogTitle sx={{
          fontWeight: 900,
          fontFamily: '"Fredoka One", "Arial Black", sans-serif',
          textAlign: 'center',
          color: '#ea580c'
        }}>
          How to Play Chicken Jumper 🐔
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>➡️</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Forward Move [ ➡️ / D ]:</b> Hold or tap to walk the chicken forward along the platform! Watch out and don't walk off the edge!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🚀</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Jump to Box [ Space / ⬆️ / W ]:</b> Click to leap across the gap onto the next floating island box!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⭐</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Center Sweet Spot:</b> Land close to the center of the platform for a <b>PERFECT! ⭐</b> jump bonus!
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

// Initial Data Generator for JumpChicken (Preserved 100% for external contracts)
export const jumpChickenInitialData = (player1, player2) => ({
  gameType: 'jumpchicken',
  status: 'active',
  phase: 'p1_jumping',
  player1,
  player2,
  p1Score: null,
  p2Score: null,
  winnerId: null,
  turnPlayerId: player1?.id
});

export default JumpChickenGame;
