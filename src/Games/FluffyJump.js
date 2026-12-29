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
//  FLUFFY JUMP - PREMIUM RETRO ARCADE 2-PLAYER JUMP GAME
//  - Fully redesigned with stunning retro-arcade parallax art & juicy particles
//  - Fixes auto-restart bug by decoupling render loops from parent re-renders
//  - Delta-time normalized physics for consistent jump feel on 60Hz/120Hz screens
//  - Feather puffs on flap, golden starburst & floating score on cleared pipes
//  - Responsive canvas layout (fits mobile chat bubbles & full GameArena3D)
//  - Turn-based 2-Player Challenge: Player 1 sets score -> Player 2 beats it!
// ============================================================================

const TOTAL_ROUNDS = 3;
const CANVAS_W = 320;
const CANVAS_H = 480;
const GROUND_H = 54;
const GROUND_Y = CANVAS_H - GROUND_H;
const PIPE_W = 26; // gate thickness
const PIPE_LIP_W = 34;
const PIPE_LIP_H = 14;
const PIPE_GAP = 128;
const PIPE_BASE_SPEED = 2.1;
const PIPE_SPAWN_DIST = 175; // vertical space between gates
const DRIFT_SPEED = 1.8; // bird glides left/right by itself
const CAMERA_Y = 250; // view scrolls up when the bird climbs above this
const GRAVITY = 0.32;
const JUMP_IMPULSE = -6.2;

// --- Web Audio Synthesizer for Retro Arcade Sound FX ---
class RetroAudioSynthesizer {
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
  playFlap() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(720, t + 0.08);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {}
  }
  playScore() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, t); // D5
      osc.frequency.setValueAtTime(880, t + 0.08); // A5
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    } catch (e) {}
  }
  playHit() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.16);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    } catch (e) {}
  }
  playDie() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.38);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    } catch (e) {}
  }
  playMedal() {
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
        gain.gain.setValueAtTime(0.15, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.2);
        osc.start(st);
        osc.stop(st + 0.2);
      });
    } catch (e) {}
  }
}

const audio = new RetroAudioSynthesizer();

// ============================================================================
//  CANVAS FLUFFY JUMP ENGINE
// ============================================================================
const FluffyJumpEngine = ({
  roundIndex = 0,
  targetScore = null,
  onRoundOver,
  onOpenScoreSet,
  onScoreUpdate
}) => {
  const canvasRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [gameState, setGameState] = useState('idle'); // 'idle' | 'playing' | 'crashed'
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

  // Store onRoundOver in a ref so loop NEVER restarts when parent re-renders!
  const onRoundOverRef = useRef(onRoundOver);
  useEffect(() => {
    onRoundOverRef.current = onRoundOver;
  }, [onRoundOver]);

  const stateRef = useRef({
    gameState: 'idle',
    score: 0,
    bird: {
      x: CANVAS_W / 2,
      y: 270,
      vy: 0,
      radius: 14,
      rotation: 0,
      wingTimer: 0,
      wingFrame: 0
    },
    pipes: [],
    particles: [], // Feather & sparkle particles
    floatingScores: [], // "+1" floating animations
    groundOffset: 0,
    cloudOffset: 0,
    flashAlpha: 0,
    lastTime: 0,
    hasSentScore: false,
    medalUnlocked: null
  });

  const toggleSound = (e) => {
    e?.stopPropagation();
    const next = !soundOn;
    setSoundOn(next);
    audio.enabled = next;
  };

  // Feather particle spawner on flap
  const spawnFlapParticles = (bx, by) => {
    const s = stateRef.current;
    for (let i = 0; i < 4; i++) {
      s.particles.push({
        x: bx - 10 * (s.dir || 1) + (Math.random() * 8 - 4),
        y: by + (Math.random() * 8 - 4),
        vx: -(s.dir || 1) * (1.2 + Math.random() * 1.8),
        vy: (Math.random() - 0.5) * 2.2,
        radius: 2 + Math.random() * 2.5,
        alpha: 1.0,
        decay: 0.04 + Math.random() * 0.03,
        color: Math.random() > 0.4 ? '#fef08a' : '#ffffff',
        type: 'feather'
      });
    }
  };

  // Sparkle particle spawner on pipe pass
  const spawnScoreSparkles = (px, py) => {
    const s = stateRef.current;
    for (let i = 0; i < 8; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 2.5;
      s.particles.push({
        x: px,
        y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 2,
        alpha: 1.0,
        decay: 0.035,
        color: Math.random() > 0.5 ? '#facc15' : '#38bdf8',
        type: 'sparkle'
      });
    }
  };

  const handleFlap = useCallback(() => {
    const s = stateRef.current;
    if (s.gameState === 'idle') {
      s.gameState = 'playing';
      setGameState('playing');
      s.bird.vy = JUMP_IMPULSE;
      s.bird.rotation = -0.38;
      audio.playFlap();
      spawnFlapParticles(s.bird.x, s.bird.y);
      return;
    }
    if (s.gameState === 'playing') {
      s.bird.vy = JUMP_IMPULSE;
      s.bird.rotation = -0.38;
      audio.playFlap();
      spawnFlapParticles(s.bird.x, s.bird.y);
    }
  }, []);

  // Keyboard spacebar and up-arrow support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleFlap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlap]);

  // Main game animation loop - DEPENDS ONLY ON roundIndex (Stable!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    // Reset game state cleanly on fresh round mount
    stateRef.current = {
      gameState: 'idle',
      score: 0,
      bird: {
        x: CANVAS_W / 2,
        y: 270,
        vy: 0,
        radius: 14,
        rotation: 0,
        wingTimer: 0,
        wingFrame: 0
      },
      pipes: [{ y: 60, gapX: (CANVAS_W - PIPE_GAP) / 2, passed: false }],
      dir: 1,
      climbed: 0,
      particles: [],
      floatingScores: [],
      groundOffset: 0,
      cloudOffset: 0,
      flashAlpha: 0,
      lastTime: performance.now(),
      hasSentScore: false,
      medalUnlocked: null
    };
    setScore(0);
    setGameState('idle');

    // ----------------------------------------------------
    // DRAWING HELPERS
    // ----------------------------------------------------

    // 1. Sky Gradient & Floating Clouds
    const drawSkyAndBackground = (s) => {
      // Lush Sunset/Cyan Day Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, '#38bdf8'); // Sky blue top
      skyGrad.addColorStop(0.55, '#7dd3fc');
      skyGrad.addColorStop(0.85, '#bae6fd');
      skyGrad.addColorStop(1, '#e0f2fe'); // Soft glow baseline
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Higher = darker sky with stars
      const night = Math.min(1, s.climbed / 3500);
      ctx.fillStyle = `rgba(30, 27, 75, ${night * 0.85})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = `rgba(255, 255, 255, ${night})`;
      for (let i = 0; i < 40; i++) {
        ctx.fillRect((i * 83) % CANVAS_W, (i * 137 + s.climbed * 0.08) % CANVAS_H, 2, 2);
      }

      // Distant retro sun / warm glow
      const sunGrad = ctx.createRadialGradient(250, 75, 4, 250, 75, 45);
      sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      sunGrad.addColorStop(0.4, 'rgba(253, 224, 71, 0.45)');
      sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(250, 75, 45, 0, Math.PI * 2);
      ctx.fill();

      // Pixel / Fluffy Clouds
      const cloudSpeed = s.gameState === 'crashed' ? 0 : 0.35;
      s.cloudOffset = (s.cloudOffset + cloudSpeed) % (CANVAS_W + 140);

      const renderCloud = (baseX, baseY, scale, alpha = 0.9) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(baseX - s.cloudOffset, ((baseY + s.climbed * 0.3) % (CANVAS_H + 60)) - 30);
        if (baseX - s.cloudOffset < -140) {
          ctx.translate(CANVAS_W + 140, 0);
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(22 * scale, 18 * scale, 16 * scale, 0, Math.PI * 2);
        ctx.arc(42 * scale, 10 * scale, 22 * scale, 0, Math.PI * 2);
        ctx.arc(64 * scale, 14 * scale, 18 * scale, 0, Math.PI * 2);
        ctx.arc(82 * scale, 20 * scale, 14 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(12 * scale, 18 * scale, 80 * scale, 16 * scale);

        // Soft cloud shadow baseline
        ctx.fillStyle = '#c7eafb';
        ctx.fillRect(15 * scale, 28 * scale, 75 * scale, 6 * scale);
        ctx.restore();
      };

      renderCloud(50, 50, 0.85, 0.9);
      renderCloud(230, 95, 0.65, 0.75);
      renderCloud(390, 65, 1.0, 0.95);

      // Distant City Skyline
      ctx.save();
      ctx.translate(0, s.climbed * 0.7);
      const cityY = GROUND_Y - 58;
      ctx.fillStyle = '#64748b';
      const cityBuildings = [
        { x: 0, w: 26, h: 48 }, { x: 30, w: 20, h: 36 },
        { x: 54, w: 34, h: 56 }, { x: 92, w: 24, h: 40 },
        { x: 120, w: 28, h: 64 }, { x: 152, w: 22, h: 38 },
        { x: 178, w: 34, h: 52 }, { x: 216, w: 26, h: 44 },
        { x: 246, w: 30, h: 58 }, { x: 280, w: 24, h: 36 },
        { x: 308, w: 35, h: 52 }
      ];
      cityBuildings.forEach((b) => {
        ctx.fillRect(b.x, cityY + (64 - b.h), b.w, b.h);
        // Soft glowing windows
        ctx.fillStyle = '#fef08a';
        ctx.globalAlpha = 0.45;
        for (let wy = cityY + (64 - b.h) + 6; wy < cityY + 56; wy += 8) {
          for (let wx = b.x + 4; wx < b.x + b.w - 4; wx += 6) {
            ctx.fillRect(wx, wy, 2.5, 4);
          }
        }
        ctx.globalAlpha = 1.0;
        ctx.fillStyle = '#64748b';
      });

      // Rolling Green Bush Hills
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(32, GROUND_Y - 6, 42, Math.PI, 0);
      ctx.arc(104, GROUND_Y - 4, 50, Math.PI, 0);
      ctx.arc(180, GROUND_Y - 8, 46, Math.PI, 0);
      ctx.arc(252, GROUND_Y - 5, 52, Math.PI, 0);
      ctx.arc(318, GROUND_Y - 7, 44, Math.PI, 0);
      ctx.fill();

      // Bush highlights
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(104, GROUND_Y - 4, 40, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(252, GROUND_Y - 5, 42, Math.PI * 1.15, Math.PI * 1.85);
      ctx.fill();
      ctx.restore();
    };

    // 2. Draw Pipe with Metallic Specular Highlight & Shaded 3D Lips
    const drawPipe = (x, y, w, h, isTop) => {
      ctx.save();
      const pipeX = Math.round(x);
      const pipeY = Math.round(y);

      // Pipe Main Shaft Linear Gradient (Vibrant Emerald / Lime)
      const shaftGrad = ctx.createLinearGradient(pipeX, 0, pipeX + w, 0);
      shaftGrad.addColorStop(0, '#14532d'); // Dark left shadow
      shaftGrad.addColorStop(0.12, '#15803d');
      shaftGrad.addColorStop(0.28, '#86efac'); // Specular highlight streak
      shaftGrad.addColorStop(0.55, '#22c55e'); // Rich vivid green
      shaftGrad.addColorStop(0.85, '#16a34a');
      shaftGrad.addColorStop(1, '#052e16'); // Dark right edge

      ctx.fillStyle = shaftGrad;
      ctx.fillRect(pipeX, pipeY, w, h);

      // Dark borders
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(pipeX, pipeY, w, h);

      // Pipe Lip Collar
      const lipX = pipeX - (PIPE_LIP_W - w) / 2;
      const lipY = isTop ? pipeY + h - PIPE_LIP_H : pipeY;

      const lipGrad = ctx.createLinearGradient(lipX, 0, lipX + PIPE_LIP_W, 0);
      lipGrad.addColorStop(0, '#14532d');
      lipGrad.addColorStop(0.12, '#15803d');
      lipGrad.addColorStop(0.28, '#a7f3d0'); // Shiny highlight on lip
      lipGrad.addColorStop(0.55, '#22c55e');
      lipGrad.addColorStop(0.85, '#16a34a');
      lipGrad.addColorStop(1, '#052e16');

      ctx.fillStyle = lipGrad;
      ctx.fillRect(lipX, lipY, PIPE_LIP_W, PIPE_LIP_H);

      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(lipX, lipY, PIPE_LIP_W, PIPE_LIP_H);

      // Shiny vertical slit on collar
      ctx.fillStyle = '#d1fae5';
      ctx.fillRect(lipX + 13, lipY + 3, 5, PIPE_LIP_H - 6);

      // Pipe edge drop shadow inside opening
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      if (isTop) {
        ctx.fillRect(lipX + 2, lipY + PIPE_LIP_H - 4, PIPE_LIP_W - 4, 3);
      } else {
        ctx.fillRect(lipX + 2, lipY + 1, PIPE_LIP_W - 4, 3);
      }

      ctx.restore();
    };

    // 3. Ground with Scrolling Diagonal Retro Stripes
    const drawGround = (offset) => {
      // Dark Border Baseline
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, GROUND_Y, CANVAS_W, 4);

      // Lime Accent Line
      ctx.fillStyle = '#86efac';
      ctx.fillRect(0, GROUND_Y + 4, CANVAS_W, 3);

      // Main Ground Grass
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, GROUND_Y + 7, CANVAS_W, GROUND_H - 7);

      // Scrolling 45° Diagonal Stripes
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, GROUND_Y + 7, CANVAS_W, GROUND_H - 7);
      ctx.clip();

      ctx.fillStyle = '#15803d';
      const stripeW = 16;
      const totalW = CANVAS_W + stripeW * 2;
      const shift = offset % (stripeW * 2);

      for (let x = -stripeW * 2; x < totalW; x += stripeW * 2) {
        ctx.beginPath();
        ctx.moveTo(x - shift, GROUND_Y + GROUND_H);
        ctx.lineTo(x + stripeW - shift, GROUND_Y + GROUND_H);
        ctx.lineTo(x + stripeW + 28 - shift, GROUND_Y + 7);
        ctx.lineTo(x + 28 - shift, GROUND_Y + 7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Bottom baseline border
      ctx.fillStyle = '#052e16';
      ctx.fillRect(0, CANVAS_H - 3, CANVAS_W, 3);
    };

    // 4. Draw Fluffy Bird (Chubby Cute Chick with Expressive Face & Blushing Cheeks)
    const drawBird = (bird) => {
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.scale(stateRef.current.dir, 1);
      ctx.rotate(bird.rotation);

      // Tail Feather
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-22, -5);
      ctx.lineTo(-22, 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Chubby Body with Radial Gradient
      const bodyGrad = ctx.createRadialGradient(-3, -4, 3, 0, 0, 16);
      bodyGrad.addColorStop(0, '#fef9c3'); // Cream top highlight
      bodyGrad.addColorStop(0.35, '#facc15'); // Rich golden yellow
      bodyGrad.addColorStop(0.85, '#eab308');
      bodyGrad.addColorStop(1, '#ca8a04'); // Shaded rim

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // White chest belly
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 8, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rosy Pink Cheek Blush
      ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.beginPath();
      ctx.arc(3, 3, 4, 0, Math.PI * 2);
      ctx.fill();

      // Flapping Wing
      const wingYOffsets = [0, -3.5, 3.5];
      const wingDY = wingYOffsets[bird.wingFrame % 3];
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.ellipse(-5, 1 + wingDY, 8.5, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Big Cute Cartoon Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(6, -5, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Pupil with Catchlight
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(8, -5, 3.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(9.2, -6.2, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Glossy Orange Beak / Lips
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(10, -3);
      ctx.quadraticCurveTo(21, -4, 19, 0);
      ctx.lineTo(10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(19, 1, 17, 5.5);
      ctx.quadraticCurveTo(11, 5.5, 10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.restore();
    };

    // 5. Draw Particles (Feathers & Sparkles)
    const drawParticles = (particles) => {
      particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;

        if (p.type === 'feather') {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.radius * 1.5, p.radius, 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Sparkle star
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    };

    // 6. Draw Floating Score Notifications
    const drawFloatingScores = (list) => {
      list.forEach((fs) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, fs.alpha);
        ctx.font = '900 20px "Impact", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.strokeText('+1', fs.x, fs.y);
        ctx.fillStyle = '#fde047';
        ctx.fillText('+1', fs.x, fs.y);
        ctx.restore();
      });
    };

    // ----------------------------------------------------
    // MAIN ANIMATION FRAME
    // ----------------------------------------------------
    const render = (time) => {
      const s = stateRef.current;
      const rawDt = (time - s.lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, 0.008), 0.04);
      s.lastTime = time;

      // Delta time normalized speed factor (assumes 60 FPS baseline)
      const timeScale = dt / 0.01667;

      // Wing Flap Animation
      s.bird.wingTimer += dt;
      if (s.bird.wingTimer > 0.11) {
        s.bird.wingTimer = 0;
        s.bird.wingFrame = (s.bird.wingFrame + 1) % 3;
      }

      // STATE: IDLE (Gentle hover float)
      if (s.gameState === 'idle') {
        s.groundOffset += PIPE_BASE_SPEED * timeScale;
        s.bird.y = 270 + Math.sin(time / 220) * 8;
        s.bird.rotation = 0;
      }

      // STATE: PLAYING
      if (s.gameState === 'playing') {
        s.groundOffset += PIPE_BASE_SPEED * timeScale;

        // Apply Gravity (dt-normalized)
        s.bird.vy += GRAVITY * timeScale;
        s.bird.y += s.bird.vy * timeScale;

        // Tilt with vertical speed
        s.bird.rotation = Math.max(-0.42, Math.min(0.6, s.bird.vy * 0.07));

        // Glide sideways and bounce off the walls
        s.bird.x += s.dir * DRIFT_SPEED * timeScale;
        if (s.bird.x > CANVAS_W - 18) {
          s.bird.x = CANVAS_W - 18;
          s.dir = -1;
        } else if (s.bird.x < 18) {
          s.bird.x = 18;
          s.dir = 1;
        }

        // Camera follows the climb
        if (s.bird.y < CAMERA_Y) {
          const shift = CAMERA_Y - s.bird.y;
          s.bird.y = CAMERA_Y;
          s.climbed += shift;
          [s.pipes, s.particles, s.floatingScores].forEach((list) =>
            list.forEach((o) => {
              o.y += shift;
            })
          );
        }

        // Spawn new gates above
        while (s.pipes[s.pipes.length - 1].y > -PIPE_W) {
          s.pipes.push({
            y: s.pipes[s.pipes.length - 1].y - PIPE_SPAWN_DIST,
            gapX: Math.floor(16 + Math.random() * (CANVAS_W - PIPE_GAP - 32)),
            passed: false
          });
        }

        // Remove gates far below
        if (s.pipes.length > 1 && s.pipes[0].y > CANVAS_H + 40) {
          s.pipes.shift();
        }

        // Check Score Passing
        s.pipes.forEach((p) => {
          if (!p.passed && s.bird.y + s.bird.radius < p.y) {
            p.passed = true;
            s.score += 1;
            setScore(s.score);
            audio.playScore();

            // Spawn Sparkles & +1 Tag
            spawnScoreSparkles(s.bird.x, s.bird.y);
            s.floatingScores.push({
              x: s.bird.x,
              y: s.bird.y - 18,
              alpha: 1.0
            });

            // Medals at 5, 10, 20
            if (s.score === 5 || s.score === 10 || s.score === 20) {
              s.medalUnlocked = s.score;
              audio.playMedal();
            }
          }
        });

        // Gate hit (with 3.5px leeway) or fall to the ground / off screen
        const br = s.bird.radius - 3.5;
        const hitGate = s.pipes.some(
          (p) =>
            s.bird.y + br > p.y &&
            s.bird.y - br < p.y + PIPE_W &&
            (s.bird.x - br < p.gapX || s.bird.x + br > p.gapX + PIPE_GAP)
        );
        const fell = s.bird.y + s.bird.radius >= Math.min(GROUND_Y + s.climbed, CANVAS_H);

        if (hitGate || fell) {
          s.gameState = 'crashed';
          s.flashAlpha = 0.65;
          audio.playHit();
          audio.playDie();
        }
      }

      // STATE: CRASHED (Tumble down, then report score via ref safely)
      if (s.gameState === 'crashed') {
        const floor = Math.min(GROUND_Y + s.climbed, CANVAS_H + 30);
        if (s.bird.y + s.bird.radius < floor) {
          s.bird.vy += GRAVITY * 1.6 * timeScale;
          s.bird.y += s.bird.vy * timeScale;
          s.bird.rotation = Math.min(1.5, s.bird.rotation + 0.12 * timeScale);
        } else {
          s.bird.y = floor - s.bird.radius;
          if (!s.hasSentScore) {
            s.hasSentScore = true;
            setGameState('crashed');
            setTimeout(() => {
              if (onRoundOverRef.current) {
                onRoundOverRef.current(s.score);
              }
            }, 850);
          }
        }
      }

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx * timeScale;
        p.y += p.vy * timeScale;
        p.alpha -= p.decay * timeScale;
        if (p.alpha <= 0) {
          s.particles.splice(i, 1);
        }
      }

      // Update Floating Scores
      for (let i = s.floatingScores.length - 1; i >= 0; i--) {
        const fs = s.floatingScores[i];
        fs.y -= 1.0 * timeScale;
        fs.alpha -= 0.025 * timeScale;
        if (fs.alpha <= 0) {
          s.floatingScores.splice(i, 1);
        }
      }

      // ----------------------------------------------------
      // DRAW CANVAS SCENE
      // ----------------------------------------------------
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Sky & Background
      drawSkyAndBackground(s);

      // Pipes
      s.pipes.forEach((p) => {
        ctx.save();
        ctx.translate(0, p.y + PIPE_W);
        ctx.rotate(-Math.PI / 2);
        drawPipe(0, 0, PIPE_W, p.gapX, true);
        drawPipe(0, p.gapX + PIPE_GAP, PIPE_W, CANVAS_W - p.gapX - PIPE_GAP, false);
        ctx.restore();
      });

      // Ground (drops out of view as you climb)
      ctx.save();
      ctx.translate(0, s.climbed);
      drawGround(s.groundOffset);
      ctx.restore();

      // Particles & Floating Scores
      drawParticles(s.particles);
      drawFloatingScores(s.floatingScores);

      // Fluffy Bird
      drawBird(s.bird);

      // Flash on Collision
      if (s.flashAlpha > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${s.flashAlpha})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        s.flashAlpha = Math.max(0, s.flashAlpha - 0.08);
      }

      // Live Bold Arcade Score at Top Center
      if (s.gameState === 'playing' || s.gameState === 'crashed') {
        ctx.save();
        ctx.font = '900 42px "Impact", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.strokeText(`${s.score}`, CANVAS_W / 2, 64);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${s.score}`, CANVAS_W / 2, 64);
        ctx.restore();
      }

      // "GET READY!" overlay when idle
      if (s.gameState === 'idle') {
        ctx.save();
        ctx.font = '900 26px "Impact", "Arial Black", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.strokeText('GET READY!', CANVAS_W / 2, 135);
        ctx.fillStyle = '#facc15';
        ctx.fillText('GET READY!', CANVAS_W / 2, 135);

        ctx.font = '700 13px sans-serif';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        ctx.strokeText('TAP / CLICK / SPACE TO FLY', CANVAS_W / 2, 164);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('TAP / CLICK / SPACE TO FLY', CANVAS_W / 2, 164);

        if (targetScore !== null && targetScore > 0) {
          ctx.font = '800 12px sans-serif';
          ctx.strokeText(`🎯 TARGET: ${targetScore} PIPES`, CANVAS_W / 2, 188);
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(`🎯 TARGET: ${targetScore} PIPES`, CANVAS_W / 2, 188);
        }
        ctx.restore();
      }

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
        boxShadow: '0 16px 44px rgba(0,0,0,0.45)',
        cursor: 'pointer',
        touchAction: 'manipulation',
        mx: 'auto',
        userSelect: 'none'
      }}
      onClick={handleFlap}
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
            bgcolor: 'rgba(15, 23, 42, 0.8)',
            color: '#facc15',
            border: '1px solid rgba(250, 204, 21, 0.45)',
            backdropFilter: 'blur(6px)'
          }}
        />

        <Box sx={{ display: 'flex', gap: 0.6, pointerEvents: 'auto' }}>
          <IconButton
            size="small"
            onClick={toggleSound}
            sx={{
              bgcolor: 'rgba(15, 23, 42, 0.8)',
              color: soundOn ? '#22c55e' : '#94a3b8',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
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
              bgcolor: 'rgba(15, 23, 42, 0.8)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              backdropFilter: 'blur(6px)',
              textTransform: 'none',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' }
            }}
          >
            📊 Scores
          </Button>
        </Box>
      </Box>

      {/* Big On-Screen Tap to Fly Button (Mobile convenience) */}
      {gameState === 'idle' && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 68,
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              bgcolor: 'rgba(250, 204, 21, 0.95)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(234, 179, 8, 0.65)',
              animation: 'bounce 1.2s infinite ease-in-out'
            }}
          >
            <Typography sx={{ fontSize: 24 }}>👆</Typography>
          </Box>
          <Typography
            sx={{
              color: '#ffffff',
              fontWeight: 900,
              fontSize: 12,
              textShadow: '0 2px 6px rgba(0,0,0,0.85)'
            }}
          >
            TAP TO FLY
          </Typography>
        </Box>
      )}

      {/* Crash Banner Overlay */}
      {gameState === 'crashed' && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 74,
            left: '50%',
            transform: 'translateX(-50%)',
            bgcolor: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #ef4444',
            borderRadius: 3.5,
            px: 2.8,
            py: 1.2,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 10px 30px rgba(239, 68, 68, 0.4)'
          }}
        >
          <Typography sx={{ color: '#ef4444', fontWeight: 900, fontSize: 16 }}>
            💥 CRASHED!
          </Typography>
          <Typography sx={{ color: '#ffffff', fontWeight: 800, fontSize: 13 }}>
            Round Score: {score} pipes
          </Typography>
        </Box>
      )}
    </Box>
  );
};

// ============================================================================
//  SCORE SET MODAL FOR FLUFFY JUMP
// ============================================================================
const FluffyScoreSetDialog = ({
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
        🐤 Fluffy Jump - Score Set
      </DialogTitle>
      <DialogContent sx={{ px: 2, pb: 2 }}>
        {/* Total Score Comparison */}
        <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2, p: 1.8, bgcolor: 'action.hover', borderRadius: 2.5 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 800, display: 'block' }}>
              {player1?.username || 'Player 1'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#10b981' }}>
              {p1TotalScore}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Pipes Passed</Typography>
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
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>Pipes Passed</Typography>
          </Box>
        </Box>

        {/* Round by Round Table */}
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2.5, mb: 2 }}>
          <Table size="small">
            <TableHead sx={{ bgcolor: 'action.selected' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, fontSize: 11 }}>Round</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800, fontSize: 11, color: '#10b981' }}>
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
                if (rData && rData.p1Score !== null && rData.p2Score !== null) {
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
            <Button variant="contained" onClick={onNextRound} sx={{ fontWeight: 800, bgcolor: '#10b981' }}>
              Next Round ▶
            </Button>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

// ============================================================================
//  MAIN FLUFFY JUMP GAME COMPONENT
// ============================================================================
export const FluffyJumpGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, onScoreUpdate, soloMode = false }) => {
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
      // Player 1 finished their run -> send challenge to Player 2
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
      // Player 2 finished their run -> compute winner & finish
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
      if (winnerId === userId) return { text: '🏆 You Won the Match!', color: '#10b981' };
      const wName = winnerId === player1?.id ? player1?.username : player2?.username;
      return { text: `👑 ${wName} Won the Match!`, color: '#f59e0b' };
    }
    if (phase === 'result') {
      return { text: `Round ${currentRound} Finished! Check Score Set.`, color: '#38bdf8' };
    }
    if (phase === 'p1') {
      if (isP1 && isMyTurn) return { text: `🎮 Your Turn - Tap anywhere to Fly Fluffy!`, color: '#10b981' };
      return { text: `⏳ ${player1?.username || 'Player 1'} is flying...`, color: '#94a3b8' };
    }
    if (phase === 'p2' || phase === 'p2_challenge') {
      const target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;
      if (isP2 && isMyTurn) return { text: `🎯 Target to beat: ${target} pipes! Fly!`, color: '#10b981' };
      return { text: `⏳ ${player2?.username || 'Player 2'} is flying...`, color: '#94a3b8' };
    }
    return { text: 'Waiting for game to begin...', color: '#94a3b8' };
  };

  const banner = getBannerInfo();
  const showPlayableCanvas = phase !== 'result' && phase !== 'finished' && isMyTurn;
  const isSpectating = phase !== 'result' && phase !== 'finished' && !isMyTurn;
  const p1Target = gameData?.p1Score ?? gameData?.p1TotalScore ?? p1TotalScore ?? 0;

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
              <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 800, display: 'block', fontSize: 11 }}>
                {player1?.username || 'Player 1'}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 900, color: '#10b981' }}>
                {p1TotalScore} <span style={{ fontSize: 10, fontWeight: 600 }}>pipes</span>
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
                {p2TotalScore} <span style={{ fontSize: 10, fontWeight: 600 }}>pipes</span>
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
        <FluffyJumpEngine
          key={`fluffy-canvas-r${currentRound}-${phase}`}
          roundIndex={currentRound}
          targetScore={phase === 'p2' || phase === 'p2_challenge' ? p1Target : null}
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
            🐤
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 900, mb: 0.5 }}>
            {phase === 'p1' ? player1?.username : player2?.username} is Flying Fluffy!
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 2 }}>
            Waiting for their flight score... You will fly next to beat them!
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
              <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 800 }}>
                {player1?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#10b981' }}>
                {p1TotalScore} pipes
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: 'text.disabled', alignSelf: 'center' }}>vs</Typography>
            <Box>
              <Typography variant="caption" sx={{ color: '#0ea5e9', fontWeight: 800 }}>
                {player2?.username}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#0ea5e9' }}>
                {p2TotalScore} pipes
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
                background: 'linear-gradient(135deg, #10b981, #059669)'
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

      {/* Score Set Dialog */}
      <FluffyScoreSetDialog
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
export const fluffyJumpInitialData = (player1, player2) => ({
  gameType: 'fluffyjump',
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