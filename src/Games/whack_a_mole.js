import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Tooltip
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ReplayIcon from '@mui/icons-material/Replay';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// ============================================================================
//  WHACK-A-MOLE 3D ARCADE - PREMIUM 2-PLAYER & SOLO EXPERIENCE
//  - Faithful visual reproduction of the cartoon farm reference image:
//      * Rolling lush green meadow with subtle hills
//      * Warm wooden post-and-rail farm fence across the horizon
//      * 9 perspective dirt holes in 3x3 layout
//      * Cute cartoon mole with yellow miner hard hat & glowing headlamp,
//        glossy eyes, whiskers, buck teeth, and green collar!
//      * Interactive wooden mallet swing on whack
//      * Comic star bursts, floating score popups ("+10", "+25"), and dizzy mole animations
//  - Web Audio API Sound Synthesizer:
//      * Bubbly mole pop-up squeak
//      * Crunchy wooden mallet bonk
//      * Golden mole sparkle chime
//      * Final countdown warning beeps
//      * Victory fanfare celebration
//  - Turn-based 2-Player Challenge & Solo mode support
// ============================================================================

const CANVAS_W = 500;
const CANVAS_H = 380;
const ROUND_TIME = 30; // 30 seconds as in reference image

// 9 Holes arranged in 3 perspective rows
const HOLES = [
  // Row 1 (top / farthest)
  { id: 0, x: 100, y: 205, scale: 0.82, radiusX: 52, radiusY: 18 },
  { id: 1, x: 250, y: 205, scale: 0.82, radiusX: 52, radiusY: 18 },
  { id: 2, x: 400, y: 205, scale: 0.82, radiusX: 52, radiusY: 18 },
  // Row 2 (middle)
  { id: 3, x: 85,  y: 270, scale: 0.94, radiusX: 62, radiusY: 22 },
  { id: 4, x: 250, y: 270, scale: 0.94, radiusX: 62, radiusY: 22 },
  { id: 5, x: 415, y: 270, scale: 0.94, radiusX: 62, radiusY: 22 },
  // Row 3 (bottom / nearest)
  { id: 6, x: 70,  y: 335, scale: 1.08, radiusX: 72, radiusY: 25 },
  { id: 7, x: 250, y: 335, scale: 1.08, radiusX: 72, radiusY: 25 },
  { id: 8, x: 430, y: 335, scale: 1.08, radiusX: 72, radiusY: 25 },
];

// Web Audio API Synthesizer
class WhackAudioSynthesizer {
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

  playPop() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.08);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {}
  }

  playBonk() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      // Punchy square/triangle bonk sound
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(450, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.12);
      gain.gain.setValueAtTime(0.25, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.12);

      // Wood click transient
      const click = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      click.type = 'square';
      click.frequency.setValueAtTime(800, t);
      click.frequency.exponentialRampToValueAtTime(200, t + 0.03);
      clickGain.gain.setValueAtTime(0.18, t);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      click.connect(clickGain);
      clickGain.connect(this.ctx.destination);
      click.start(t);
      click.stop(t + 0.03);
    } catch (e) {}
  }

  playBonus() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [659, 880, 1046].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.05);
        gain.gain.setValueAtTime(0.15, t + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.05);
        osc.stop(t + idx * 0.05 + 0.12);
      });
    } catch (e) {}
  }

  playMiss() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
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
      osc.frequency.setValueAtTime(880, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) {}
  }

  playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [392, 523, 659, 784];
      const t = this.ctx.currentTime;
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.11);
        gain.gain.setValueAtTime(0.18, t + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.11 + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.11);
        osc.stop(t + i * 0.11 + 0.28);
      });
    } catch (e) {}
  }
}

// Initial Data Generator
export const whackAMoleInitialData = (player1, player2) => ({
  gameType: 'whackamole',
  status: 'active',
  phase: 'p1', // 'p1' | 'p2_challenge' | 'p2' | 'finished'
  player1,
  player2,
  p1Score: null,
  p2Score: null,
  p1TotalScore: null,
  p2TotalScore: null,
  p1FinalScore: null,
  p2FinalScore: null,
  winnerId: null,
  turnPlayerId: player1?.id,
  challengerId: player1?.id,
  rounds: []
});

export const WhackAMoleGame = ({
  gameData,
  userId,
  onSendGameMessage,
  isDarkTheme = false,
  soloMode = false,
  onScoreUpdate
}) => {
  const {
    status = 'active',
    phase = 'p1',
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
    (status === 'active' && phase === 'p1' && isP1) ||
    ((phase === 'p2' || phase === 'p2_challenge') && isP2);

  // High score from local storage
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('whackamole_high_score') || 0);
    } catch {
      return 0;
    }
  });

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
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);

  // References
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const gameLoopRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const moleSpawnTimeoutRef = useRef(null);

  // Game internal state
  const molesRef = useRef(
    HOLES.map(h => ({
      ...h,
      active: false,
      isGolden: false,
      progress: 0, // 0 = fully in hole, 1 = fully popped up
      state: 'down', // 'rising', 'up', 'falling', 'whacked', 'down'
      stateTimer: 0,
      dizzyTimer: 0,
      whackImpact: 0,
      blinkTimer: Math.random() * 80 + 40
    }))
  );

  const particlesRef = useRef([]);
  const scorePopupsRef = useRef([]);
  const malletRef = useRef({ active: false, x: 0, y: 0, angle: 0, timer: 0 });

  // Init audio synthesizer
  useEffect(() => {
    audioRef.current = new WhackAudioSynthesizer();
    return () => {
      if (audioRef.current && audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.enabled = soundEnabled;
    }
  }, [soundEnabled]);

  // Keep gameData fresh in ref
  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // --------------------------------------------------------------------------
  // SPAWN LOGIC: Generates moles at random intervals
  // --------------------------------------------------------------------------
  const scheduleNextSpawn = useCallback(() => {
    if (!gameStarted || roundOver) return;

    // Faster spawns as time decreases
    const elapsed = ROUND_TIME - timeLeft;
    const baseDelay = Math.max(450, 1100 - elapsed * 22);

    moleSpawnTimeoutRef.current = setTimeout(() => {
      const moles = molesRef.current;
      const inactiveMoles = moles.filter(m => m.state === 'down');

      if (inactiveMoles.length > 0) {
        // Choose 1 or occasionally 2 holes if elapsed > 12s
        const spawnCount = (elapsed > 12 && Math.random() < 0.35 && inactiveMoles.length >= 2) ? 2 : 1;

        for (let i = 0; i < spawnCount; i++) {
          const available = moles.filter(m => m.state === 'down');
          if (available.length === 0) break;
          const chosen = available[Math.floor(Math.random() * available.length)];
          const isGolden = Math.random() < 0.16;

          chosen.active = true;
          chosen.isGolden = isGolden;
          chosen.progress = 0;
          chosen.state = 'rising';
          chosen.stateTimer = 0;
          chosen.whackImpact = 0;
          chosen.dizzyTimer = 0;

          if (audioRef.current) audioRef.current.playPop();
        }
      }

      scheduleNextSpawn();
    }, baseDelay);
  }, [gameStarted, roundOver, timeLeft]);

  // --------------------------------------------------------------------------
  // START ROUND
  // --------------------------------------------------------------------------
  const startRound = useCallback(() => {
    setCurrentScore(0);
    setTimeLeft(ROUND_TIME);
    setRoundOver(false);
    setGameStarted(true);

    // Reset all moles
    molesRef.current.forEach(m => {
      m.active = false;
      m.progress = 0;
      m.state = 'down';
      m.whackImpact = 0;
    });
    particlesRef.current = [];
    scorePopupsRef.current = [];

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current);
          return 0;
        }
        if (prev <= 6 && audioRef.current) {
          audioRef.current.playTick();
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // When timer hits 0
  useEffect(() => {
    if (gameStarted && timeLeft === 0 && !roundOver) {
      setRoundOver(true);
      setGameStarted(false);
      if (moleSpawnTimeoutRef.current) clearTimeout(moleSpawnTimeoutRef.current);
      if (audioRef.current) audioRef.current.playFanfare();

      // Update High Score
      if (currentScore > highScore) {
        setHighScore(currentScore);
        try {
          localStorage.setItem('whackamole_high_score', String(currentScore));
        } catch (e) {}
      }

      // Handle challenge submission
      const current = gameDataRef.current || {};
      const curPhase = current.phase || phase;

      if (isSolo) {
        if (onSendGameMessage) {
          onSendGameMessage({
            ...current,
            status: 'finished',
            phase: 'finished',
            p1Score: currentScore,
            p1TotalScore: currentScore,
            p1FinalScore: currentScore,
            score: currentScore,
            winnerId: player1?.id
          });
        }
      } else if (curPhase === 'p1') {
        if (onSendGameMessage) {
          onSendGameMessage({
            ...current,
            status: 'invited',
            phase: 'p2_challenge',
            p1Score: currentScore,
            p1TotalScore: currentScore,
            p1FinalScore: currentScore,
            p2Score: null,
            p2TotalScore: 0,
            p2FinalScore: null,
            turnPlayerId: player2?.id,
            challengerId: player1?.id,
            rounds: [{ p1Score: currentScore, p2Score: null }]
          });
        }
      } else if (curPhase === 'p2' || curPhase === 'p2_challenge') {
        const p1S = Number(current.p1Score ?? current.p1TotalScore ?? current.p1FinalScore ?? p1Score ?? 0);
        const p2S = currentScore;
        let overallWinner = 'draw';
        if (p2S > p1S) overallWinner = player2?.id;
        else if (p1S > p2S) overallWinner = player1?.id;

        if (onSendGameMessage) {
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
            winnerId: overallWinner,
            rounds: [{ p1Score: p1S, p2Score: p2S }],
            turnPlayerId: null
          });
        }
      }
    }
  }, [
    timeLeft,
    gameStarted,
    roundOver,
    currentScore,
    highScore,
    isSolo,
    phase,
    player1,
    player2,
    p1Score,
    onSendGameMessage
  ]);

  // Start spawning when round begins
  useEffect(() => {
    if (gameStarted && !roundOver) {
      scheduleNextSpawn();
    }
    return () => {
      if (moleSpawnTimeoutRef.current) clearTimeout(moleSpawnTimeoutRef.current);
    };
  }, [gameStarted, roundOver, scheduleNextSpawn]);

  // Clean intervals on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (moleSpawnTimeoutRef.current) clearTimeout(moleSpawnTimeoutRef.current);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, []);

  // --------------------------------------------------------------------------
  // SPAWN PARTICLES & POPUPS
  // --------------------------------------------------------------------------
  const spawnStarParticles = (x, y, isGolden = false) => {
    const count = isGolden ? 14 : 9;
    const colors = isGolden
      ? ['#facc15', '#fbbf24', '#fde047', '#ffffff']
      : ['#f97316', '#38bdf8', '#fbbf24', '#f43f5e', '#a855f7'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5);
      const speed = Math.random() * 4 + 2.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 5 + 3,
        life: 1.0,
        decay: Math.random() * 0.03 + 0.03,
        isStar: true
      });
    }
  };

  const spawnScorePopup = (x, y, text, color = '#f97316') => {
    scorePopupsRef.current.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      vy: -1.8
    });
  };

  // --------------------------------------------------------------------------
  // CLICK / TAP HANDLER (WHACK INTERACTION)
  // --------------------------------------------------------------------------
  const handleCanvasInteraction = useCallback((clientX, clientY) => {
    if (!gameStarted || roundOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const clickX = (clientX - rect.left) * scaleX;
    const clickY = (clientY - rect.top) * scaleY;

    // Trigger Mallet swing
    malletRef.current = {
      active: true,
      x: clickX,
      y: clickY,
      angle: -0.6,
      timer: 8
    };

    let hit = false;
    const moles = molesRef.current;

    // Check bottom rows first (since they are in front)
    for (let i = moles.length - 1; i >= 0; i--) {
      const mole = moles[i];
      if (mole.state === 'down' || mole.state === 'whacked') continue;

      // Mole bounding box when popped up
      const moleHeight = 70 * mole.scale * mole.progress;
      const moleTopY = mole.y - moleHeight;
      const moleWidth = 65 * mole.scale;

      const dx = clickX - mole.x;
      const dy = clickY - (moleTopY + moleHeight * 0.45);

      if (Math.abs(dx) < moleWidth * 0.65 && clickY >= moleTopY && clickY <= mole.y + 10) {
        // Direct Hit!
        hit = true;
        mole.state = 'whacked';
        mole.whackImpact = 1.0;
        mole.dizzyTimer = 20;

        const points = mole.isGolden ? 25 : 10;
        setCurrentScore(prev => {
          const next = prev + points;
          if (next > highScore) {
            setHighScore(next);
            try {
              localStorage.setItem('whackamole_high_score', String(next));
            } catch (e) {}
          }
          return next;
        });

        if (mole.isGolden) {
          if (audioRef.current) audioRef.current.playBonus();
          spawnScorePopup(mole.x, moleTopY - 10, `+${points} ⭐`, '#facc15');
          spawnStarParticles(mole.x, moleTopY, true);
        } else {
          if (audioRef.current) audioRef.current.playBonk();
          spawnScorePopup(mole.x, moleTopY - 10, `+${points}`, '#f97316');
          spawnStarParticles(mole.x, moleTopY, false);
        }
        break;
      }
    }

    if (!hit && audioRef.current) {
      audioRef.current.playMiss();
    }
  }, [gameStarted, roundOver, highScore]);

  // --------------------------------------------------------------------------
  // GAME ANIMATION LOOP & DRAWING ENGINE
  // --------------------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;

    const render = () => {
      // 1. UPDATE LOGIC
      const moles = molesRef.current;

      moles.forEach(mole => {
        mole.blinkTimer--;
        if (mole.blinkTimer <= 0) {
          mole.blinkTimer = Math.random() * 90 + 50;
        }

        if (mole.state === 'rising') {
          mole.progress += 0.12;
          if (mole.progress >= 1) {
            mole.progress = 1;
            mole.state = 'up';
            // Stay up duration scales down with time
            const elapsed = ROUND_TIME - timeLeft;
            mole.stateTimer = Math.max(22, 45 - elapsed * 0.6);
          }
        } else if (mole.state === 'up') {
          mole.stateTimer--;
          if (mole.stateTimer <= 0) {
            mole.state = 'falling';
          }
        } else if (mole.state === 'falling') {
          mole.progress -= 0.08;
          if (mole.progress <= 0) {
            mole.progress = 0;
            mole.state = 'down';
            mole.active = false;
          }
        } else if (mole.state === 'whacked') {
          if (mole.dizzyTimer > 0) {
            mole.dizzyTimer--;
          } else {
            mole.progress -= 0.15;
            if (mole.progress <= 0) {
              mole.progress = 0;
              mole.state = 'down';
              mole.active = false;
            }
          }
        }
      });

      // Update particles
      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15; // gravity
        p.life -= p.decay;
      });
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);

      // Update score popups
      scorePopupsRef.current.forEach(sp => {
        sp.y += sp.vy;
        sp.life -= 0.03;
      });
      scorePopupsRef.current = scorePopupsRef.current.filter(sp => sp.life > 0);

      // Update mallet swing
      if (malletRef.current.active) {
        malletRef.current.timer--;
        if (malletRef.current.timer > 4) {
          malletRef.current.angle = 0.5; // swing strike down
        } else {
          malletRef.current.angle = -0.3; // recover
        }
        if (malletRef.current.timer <= 0) {
          malletRef.current.active = false;
        }
      }

      // 2. RENDER GRAPHICS
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // --- A. SKY GRADIENT ---
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 180);
      skyGrad.addColorStop(0, '#7dd3fc');
      skyGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, 180);

      // --- B. FLUFFY WHITE CLOUDS ---
      drawClouds(ctx);

      // --- C. DISTANT WOODEN FENCE ---
      drawWoodenFence(ctx);

      // --- D. LUSH GREEN PASTURE / MEADOW ---
      drawRollingPasture(ctx);

      // --- E. 9 MOLE HOLES WITH EMERGENCE & RIMS ---
      moles.forEach(mole => {
        drawHoleBase(ctx, mole);
        if (mole.progress > 0) {
          drawMole(ctx, mole);
        }
        drawHoleFrontRim(ctx, mole);
      });

      // --- F. PARTICLES & POPUPS ---
      drawParticles(ctx);
      drawScorePopups(ctx);

      // --- G. MALLET HAMMER ANIMATION ---
      if (malletRef.current.active) {
        drawMallet(ctx, malletRef.current.x, malletRef.current.y, malletRef.current.angle);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [timeLeft]);

  // --------------------------------------------------------------------------
  // CANVAS DRAWING HELPERS
  // --------------------------------------------------------------------------
  const drawClouds = (ctx) => {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    // Cloud 1 (Left)
    drawSingleCloud(ctx, 80, 75, 42);
    // Cloud 2 (Center-Right)
    drawSingleCloud(ctx, 290, 95, 50);
    // Cloud 3 (Right)
    drawSingleCloud(ctx, 450, 65, 36);
  };

  const drawSingleCloud = (ctx, cx, cy, r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.7, cy + r * 0.2, r * 0.65, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.7, cy + r * 0.2, r * 0.65, 0, Math.PI * 2);
    ctx.arc(cx - r * 1.3, cy + r * 0.35, r * 0.45, 0, Math.PI * 2);
    ctx.arc(cx + r * 1.3, cy + r * 0.35, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawWoodenFence = (ctx) => {
    ctx.save();
    // 2 Horizontal curved rails
    ctx.strokeStyle = '#9a6b42';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';

    // Top rail
    ctx.beginPath();
    ctx.moveTo(-10, 115);
    ctx.bezierCurveTo(150, 135, 350, 120, CANVAS_W + 10, 140);
    ctx.stroke();

    // Bottom rail
    ctx.beginPath();
    ctx.moveTo(-10, 155);
    ctx.bezierCurveTo(150, 175, 350, 160, CANVAS_W + 10, 180);
    ctx.stroke();

    // Wood highlight line
    ctx.strokeStyle = '#b78358';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, 112);
    ctx.bezierCurveTo(150, 132, 350, 117, CANVAS_W + 10, 137);
    ctx.stroke();

    // Vertical wooden posts
    const postX = [40, 160, 280, 400];
    postX.forEach(x => {
      // Wood post body
      ctx.fillStyle = '#855832';
      ctx.fillRect(x - 9, 85, 18, 110);
      // Top bevel
      ctx.beginPath();
      ctx.moveTo(x - 9, 85);
      ctx.lineTo(x, 75);
      ctx.lineTo(x + 9, 85);
      ctx.fill();
      // Highlight on edge
      ctx.fillStyle = '#a67246';
      ctx.fillRect(x - 9, 85, 4, 110);
    });

    ctx.restore();
  };

  const drawRollingPasture = (ctx) => {
    ctx.save();

    // Green Meadow Grass Gradient
    const grassGrad = ctx.createLinearGradient(0, 140, 0, CANVAS_H);
    grassGrad.addColorStop(0, '#8ec339');
    grassGrad.addColorStop(0.35, '#84cc16');
    grassGrad.addColorStop(1, '#65a30d');

    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.moveTo(0, 145);
    ctx.bezierCurveTo(140, 175, 360, 155, CANVAS_W, 185);
    ctx.lineTo(CANVAS_W, CANVAS_H);
    ctx.lineTo(0, CANVAS_H);
    ctx.closePath();
    ctx.fill();

    // Soft rolling hill wave
    ctx.fillStyle = 'rgba(77, 124, 15, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, 230);
    ctx.bezierCurveTo(200, 245, 380, 220, CANVAS_W, 250);
    ctx.lineTo(CANVAS_W, CANVAS_H);
    ctx.lineTo(0, CANVAS_H);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  const drawHoleBase = (ctx, hole) => {
    ctx.save();
    const { x, y, radiusX, radiusY } = hole;

    // Outer dirt mound back shadow
    ctx.fillStyle = '#3f2913';
    ctx.beginPath();
    ctx.ellipse(x, y - 2, radiusX + 3, radiusY + 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep black/brown underground cavern
    const holeGrad = ctx.createRadialGradient(x, y + 4, 2, x, y, radiusX);
    holeGrad.addColorStop(0, '#1c1209');
    holeGrad.addColorStop(0.7, '#2a1a0c');
    holeGrad.addColorStop(1, '#3b2512');

    ctx.fillStyle = holeGrad;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const drawHoleFrontRim = (ctx, hole) => {
    ctx.save();
    const { x, y, radiusX, radiusY } = hole;

    // Dirt mound lip covering front of hole & mole paws
    ctx.fillStyle = '#4a2f16';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, radiusX + 2, radiusY * 0.72, 0, 0, Math.PI);
    ctx.fill();

    // Dirt rim highlight
    ctx.strokeStyle = '#614022';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, radiusX * 0.92, radiusY * 0.65, 0, 0, Math.PI);
    ctx.stroke();

    // Cute green grass tufts over the front rim
    ctx.fillStyle = '#65a30d';
    const tufts = [-0.65, -0.3, 0.1, 0.45, 0.75];
    tufts.forEach(t => {
      const gx = x + radiusX * t;
      const gy = y + 2 + Math.sin(t * Math.PI) * radiusY * 0.5;
      ctx.beginPath();
      ctx.moveTo(gx - 3, gy + 3);
      ctx.lineTo(gx, gy - 5);
      ctx.lineTo(gx + 3, gy + 3);
      ctx.fill();
    });

    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // DRAW CUTE CARTOON MOLE (MATCHING USER REFERENCE IMAGE)
  // --------------------------------------------------------------------------
  const drawMole = (ctx, mole) => {
    ctx.save();
    const { x, y, scale, progress, isGolden, state, dizzyTimer } = mole;

    // Clipping region so mole emerges strictly from inside the hole
    ctx.beginPath();
    ctx.rect(x - 90 * scale, y - 110 * scale, 180 * scale, 114 * scale);
    ctx.clip();

    // Height offset based on emergence progress
    const maxRise = 85 * scale;
    const currentRise = maxRise * progress;
    const moleBaseY = y - currentRise + 20 * scale;

    ctx.translate(x, moleBaseY);
    ctx.scale(scale, scale);

    const isHit = state === 'whacked';
    const bodyColor = isGolden ? '#d97706' : '#a77348';
    const bellyColor = isGolden ? '#fef08a' : '#e2b794';
    const hatColor = isGolden ? '#facc15' : '#f59e0b';

    // 1. Mole Body / Torso
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 25, 34, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Mole Head
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -10, 32, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheeks
    ctx.beginPath();
    ctx.arc(-22, -6, 12, 0, Math.PI * 2);
    ctx.arc(22, -6, 12, 0, Math.PI * 2);
    ctx.fill();

    // 3. Yellow Miner Helmet (Hard Hat)
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.arc(0, -22, 24, Math.PI, 0); // Dome
    ctx.lineTo(28, -20);
    ctx.bezierCurveTo(15, -15, -15, -15, -28, -20); // Curved brim
    ctx.closePath();
    ctx.fill();

    // Helmet Brim Shadow & Highlight
    ctx.fillStyle = isGolden ? '#fde047' : '#fbbf24';
    ctx.fillRect(-22, -22, 44, 4);

    // Miner Headlamp on Helmet
    ctx.fillStyle = '#64748b'; // Lamp casing
    ctx.beginPath();
    ctx.arc(0, -26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isGolden ? '#67e8f9' : '#fef08a'; // Glowing bulb
    ctx.beginPath();
    ctx.arc(0, -26, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // 4. Eyes & Facial Expression
    if (isHit || dizzyTimer > 0) {
      // Dizzy / Whacked "X X" Eyes
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      // Left X
      ctx.beginPath();
      ctx.moveTo(-15, -14); ctx.lineTo(-7, -6);
      ctx.moveTo(-7, -14); ctx.lineTo(-15, -6);
      ctx.stroke();
      // Right X
      ctx.beginPath();
      ctx.moveTo(7, -14); ctx.lineTo(15, -6);
      ctx.moveTo(15, -14); ctx.lineTo(7, -6);
      ctx.stroke();
    } else {
      // Big Glossy Cartoon Eyes
      const blink = mole.blinkTimer < 8;
      if (blink) {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-11, -10, 6, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(11, -10, 6, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
      } else {
        // Eye whites
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-11, -10, 6, 8, 0, 0, Math.PI * 2);
        ctx.ellipse(11, -10, 6, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dark pupils
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(-10, -9, 4, 0, Math.PI * 2);
        ctx.arc(12, -9, 4, 0, Math.PI * 2);
        ctx.fill();

        // Shiny highlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-11.5, -11, 1.8, 0, Math.PI * 2);
        ctx.arc(10.5, -11, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Snout / Muzzle (Light Tan)
    ctx.fillStyle = bellyColor;
    ctx.beginPath();
    ctx.ellipse(0, 1, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark Rounded Nose
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(0, -3, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smiling Mouth with 2 White Buck Teeth!
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 1, 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();

    // Buck Teeth
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, 3, 3, 4);
    ctx.fillRect(0.5, 3, 3, 4);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 0.6;
    ctx.strokeRect(-3, 3, 3, 4);
    ctx.strokeRect(0.5, 3, 3, 4);

    // 6. Whiskers (3 on each cheek)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    // Left whiskers
    ctx.beginPath();
    ctx.moveTo(-16, -2); ctx.lineTo(-32, -5);
    ctx.moveTo(-17, 1);  ctx.lineTo(-33, 2);
    ctx.moveTo(-16, 4);  ctx.lineTo(-31, 8);
    ctx.stroke();
    // Right whiskers
    ctx.beginPath();
    ctx.moveTo(16, -2); ctx.lineTo(32, -5);
    ctx.moveTo(17, 1);  ctx.lineTo(33, 2);
    ctx.moveTo(16, 4);  ctx.lineTo(31, 8);
    ctx.stroke();

    // 7. Green Collar / Bowtie
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(0, 13, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(0, 13, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 8. Cute Paws on Edge of Hole
    ctx.fillStyle = bellyColor;
    ctx.beginPath();
    ctx.ellipse(-24, 20, 8, 5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(24, 20, 8, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Dizzy Stars around Head if whacked
    if (isHit || dizzyTimer > 0) {
      const angle = (Date.now() / 120) % (Math.PI * 2);
      ctx.fillStyle = '#facc15';
      for (let s = 0; s < 3; s++) {
        const sa = angle + (s * Math.PI * 2) / 3;
        const sx = Math.cos(sa) * 26;
        const sy = -32 + Math.sin(sa) * 9;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  };

  const drawParticles = (ctx) => {
    particlesRef.current.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  const drawScorePopups = (ctx) => {
    scorePopupsRef.current.forEach(sp => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.font = '900 22px "Fredoka One", "Arial Black", sans-serif';
      ctx.textAlign = 'center';

      // Outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeText(sp.text, sp.x, sp.y);

      // Fill
      ctx.fillStyle = sp.color;
      ctx.fillText(sp.text, sp.x, sp.y);
      ctx.restore();
    });
  };

  const drawMallet = (ctx, x, y, angle) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Mallet Handle
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-4, -50, 8, 55);

    // Wooden Mallet Head
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(-24, -68, 48, 24, 6);
    ctx.fill();

    // Wood rings on hammer
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-20, -68, 6, 24);
    ctx.fillRect(14, -68, 6, 24);

    ctx.restore();
  };

  // --------------------------------------------------------------------------
  // REMATCH HANDLER
  // --------------------------------------------------------------------------
  const handleRematch = () => {
    const fresh = whackAMoleInitialData(player1, player2);
    if (onSendGameMessage) {
      onSendGameMessage({
        ...fresh,
        status: 'active',
        phase: 'p1',
        turnPlayerId: player1?.id,
        challengerId: player1?.id
      });
    }
    startRound();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        maxWidth: 580,
        mx: 'auto',
        p: { xs: 1, sm: 2 },
        fontFamily: '"Fredoka One", "Nunito", "Arial", sans-serif',
        userSelect: 'none',
        WebkitUserSelect: 'none'
      }}
    >
      {/* ====================================================================
          TOP CARDS BAR (EXACT FAITHFUL MATCH TO USER REFERENCE IMAGE)
         ==================================================================== */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          width: '100%',
          maxWidth: CANVAS_W,
          mb: 1.2,
          gap: 1
        }}
      >
        {/* Top-Left: Time Remaining Card */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.2,
            bgcolor: '#e0f2fe',
            border: '2px solid #7dd3fc',
            borderRadius: '10px',
            px: { xs: 1.2, sm: 2 },
            py: { xs: 0.6, sm: 0.8 },
            boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: { xs: '0.85rem', sm: '1.05rem' },
              color: '#1e3a8a'
            }}
          >
            Time Remaining:
          </Typography>
          <Box
            sx={{
              bgcolor: '#f97316',
              color: '#ffffff',
              borderRadius: '16px',
              px: { xs: 1.5, sm: 2 },
              py: 0.3,
              fontWeight: 900,
              fontSize: { xs: '0.9rem', sm: '1.1rem' },
              minWidth: { xs: 36, sm: 44 },
              textAlign: 'center',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)'
            }}
          >
            {timeLeft}
          </Box>
        </Box>

        {/* Top-Right: Stacked High Score & Score Cards */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
          {/* High Score Card */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              bgcolor: '#e0f2fe',
              border: '2px solid #7dd3fc',
              borderRadius: '10px',
              px: { xs: 1.2, sm: 2 },
              py: { xs: 0.4, sm: 0.6 },
              boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
              minWidth: { xs: 135, sm: 170 }
            }}
          >
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                color: '#1e3a8a'
              }}
            >
              High Score:
            </Typography>
            <Box
              sx={{
                bgcolor: '#f97316',
                color: '#ffffff',
                borderRadius: '16px',
                px: { xs: 1.2, sm: 1.8 },
                py: 0.2,
                fontWeight: 900,
                fontSize: { xs: '0.85rem', sm: '1rem' },
                minWidth: { xs: 30, sm: 38 },
                textAlign: 'center'
              }}
            >
              {highScore}
            </Box>
          </Box>

          {/* Current Score Card */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              bgcolor: '#e0f2fe',
              border: '2px solid #7dd3fc',
              borderRadius: '10px',
              px: { xs: 1.2, sm: 2 },
              py: { xs: 0.4, sm: 0.6 },
              boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
              minWidth: { xs: 135, sm: 170 }
            }}
          >
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                color: '#1e3a8a'
              }}
            >
              Score:
            </Typography>
            <Box
              sx={{
                bgcolor: '#f97316',
                color: '#ffffff',
                borderRadius: '16px',
                px: { xs: 1.2, sm: 1.8 },
                py: 0.2,
                fontWeight: 900,
                fontSize: { xs: '0.85rem', sm: '1rem' },
                minWidth: { xs: 30, sm: 38 },
                textAlign: 'center'
              }}
            >
              {currentScore}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ====================================================================
          GAME CANVAS & OVERLAY STAGE
         ==================================================================== */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: CANVAS_W,
          borderRadius: 4,
          overflow: 'hidden',
          border: '3px solid #000000',
          boxShadow: '0 8px 0 #000000',
          bgcolor: '#bae6fd',
          cursor: 'crosshair',
          touchAction: 'manipulation'
        }}
        onClick={(e) => handleCanvasInteraction(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            handleCanvasInteraction(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            aspectRatio: `${CANVAS_W} / ${CANVAS_H}`
          }}
        />

        {/* Floating Utilities (Mute, Help) in corners */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 12,
            right: 12,
            display: 'flex',
            gap: 1,
            zIndex: 10
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Tooltip title={soundEnabled ? 'Mute' : 'Unmute'}>
            <IconButton
              size="small"
              onClick={() => setSoundEnabled(!soundEnabled)}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.85)',
                color: '#1e293b',
                border: '2px solid #000000',
                '&:hover': { bgcolor: '#ffffff' }
              }}
            >
              {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Tooltip title="How to Play">
            <IconButton
              size="small"
              onClick={() => setHelpOpen(true)}
              sx={{
                bgcolor: 'rgba(255, 255, 255, 0.85)',
                color: '#1e293b',
                border: '2px solid #000000',
                '&:hover': { bgcolor: '#ffffff' }
              }}
            >
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Start Game Overlay */}
        {!gameStarted && !roundOver && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              p: 2,
              zIndex: 20
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 900,
                color: '#ffffff',
                textShadow: '0 4px 0 #000000',
                letterSpacing: 1,
                textAlign: 'center',
                fontSize: { xs: '1.6rem', sm: '2.2rem' }
              }}
            >
              WHACK A MOLE! 🔨
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: '#fef08a',
                textAlign: 'center',
                fontWeight: 700,
                maxWidth: 340,
                fontSize: { xs: '0.85rem', sm: '1rem' }
              }}
            >
              {isMyTurn
                ? 'Tap or click the moles fast when they pop up! Whack as many as you can in 30 seconds!'
                : `Waiting for ${turnPlayerId === player1?.id ? player1?.username : player2?.username} to finish their turn...`}
            </Typography>

            {isMyTurn && (
              <Button
                variant="contained"
                onClick={startRound}
                sx={{
                  py: 1.2,
                  px: 4.5,
                  borderRadius: 4,
                  fontWeight: 900,
                  fontSize: '1.1rem',
                  background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                  color: '#ffffff',
                  border: '3px solid #000000',
                  boxShadow: '0 6px 0 #000000',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
                    transform: 'translateY(-2px)'
                  },
                  transition: 'transform 0.1s ease'
                }}
              >
                🎮 START GAME!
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
              bgcolor: 'rgba(15, 23, 42, 0.78)',
              backdropFilter: 'blur(5px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1.5,
              p: 2,
              zIndex: 25
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 900,
                color: '#fde047',
                textShadow: '0 4px 0 #000000',
                fontSize: { xs: '1.8rem', sm: '2.4rem' }
              }}
            >
              TIME'S UP! ⏰
            </Typography>

            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.92)',
                border: '3px solid #000000',
                borderRadius: 3,
                p: 2,
                textAlign: 'center',
                boxShadow: '0 6px 0 #000000',
                minWidth: 240
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#64748b' }}>
                YOUR FINAL SCORE
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 900,
                  color: '#ea580c',
                  my: 0.5
                }}
              >
                {currentScore} ⭐
              </Typography>

              {currentScore >= highScore && currentScore > 0 && (
                <Typography sx={{ color: '#16a34a', fontWeight: 900, fontSize: '0.85rem' }}>
                  🏆 NEW HIGH SCORE!
                </Typography>
              )}

              {/* 2-Player Match Details */}
              {!isSolo && phase === 'finished' && (
                <Box sx={{ mt: 1, pt: 1, borderTop: '2px dashed #cbd5e1' }}>
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>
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
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  color: '#ffffff',
                  border: '3px solid #000000',
                  boxShadow: '0 5px 0 #000000',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                🔄 Play Again
              </Button>

              {!isSolo && (
                <Button
                  variant="contained"
                  onClick={handleRematch}
                  sx={{
                    py: 1,
                    px: 3,
                    borderRadius: 3,
                    fontWeight: 900,
                    fontSize: '0.95rem',
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: '#ffffff',
                    border: '3px solid #000000',
                    boxShadow: '0 5px 0 #000000',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                      transform: 'translateY(-2px)'
                    }
                  }}
                >
                  ⚔️ Rematch
                </Button>
              )}
            </Box>
          </Box>
        )}
      </Box>

      {/* ====================================================================
          HOW TO PLAY MODAL
         ==================================================================== */}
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
        <DialogTitle
          sx={{
            fontWeight: 900,
            fontFamily: '"Fredoka One", "Arial Black", sans-serif',
            textAlign: 'center',
            color: '#ea580c'
          }}
        >
          How to Play Whack-A-Mole 🔨
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🦔</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Whack the Moles:</b> Tap or click moles as soon as they peek out of their holes before they duck back underground!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⭐</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Golden Moles:</b> Watch out for rare golden helmet moles — they award <b>+25 Bonus Points</b>!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⏰</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>30-Second Rush:</b> Moles get faster and pop up more often as the timer winds down. Beat the high score to win!
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default WhackAMoleGame;
