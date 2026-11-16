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
import RefreshIcon from '@mui/icons-material/Refresh';

// ============================================================================
//  TETRIS 3D / TETRIES - RETRO ARCADE 2-PLAYER ASYNC CHALLENGE & SOLO
//  - Fully responsive HTML5 Canvas rendering (High-DPI sharp)
//  - 7 Standard Tetrominoes with 7-Bag Randomizer
//  - SRS-style wall kicks
//  - Hard Drop (Space / ⚡), Soft Drop (Down / ⬇), Hold/Swap (C / 📦)
//  - Line clear flash, particle sparks explosion & screen shake
//  - Web Audio API Sound Synthesizer (Zero external assets required)
//  - Touch swipes + On-screen virtual buttons + Full Keyboard controls
//  - 2-Player Challenge: Player 1 sets score -> Player 2 races to beat it!
// ============================================================================

const COLS = 10;
const ROWS = 20;
const CANVAS_W = 340;
const CANVAS_H = 520;
const CELL_SIZE = 23;
const BOARD_X = 14;
const BOARD_Y = 24;
const BOARD_W = COLS * CELL_SIZE; // 230
const BOARD_H = ROWS * CELL_SIZE; // 460

// ----------------------------------------------------------------------------
// TETROMINO DEFINITIONS & 3D PALETTES
// ----------------------------------------------------------------------------
const TETROMINOES = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ],
    color: '#06b6d4',
    light: '#67e8f9',
    dark: '#0e7490'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#3b82f6',
    light: '#93c5fd',
    dark: '#1d4ed8'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#f97316',
    light: '#fdba74',
    dark: '#c2410c'
  },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#eab308',
    light: '#fef08a',
    dark: '#a16207'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0]
    ],
    color: '#10b981',
    light: '#6ee7b7',
    dark: '#047857'
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0]
    ],
    color: '#a855f7',
    light: '#d8b4fe',
    dark: '#7e22ce'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0]
    ],
    color: '#ef4444',
    light: '#fca5a5',
    dark: '#b91c1c'
  }
};

const PIECE_KEYS = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

// Rotate matrix 90 degrees clockwise
const rotateMatrixCW = (mat) => {
  const N = mat.length;
  return mat.map((row, i) => row.map((_, j) => mat[N - 1 - j][i]));
};

// Rotate matrix 90 degrees counter-clockwise
const rotateMatrixCCW = (mat) => {
  const N = mat.length;
  return mat.map((row, i) => row.map((_, j) => mat[j][N - 1 - i]));
};

// 7-Bag generator for balanced piece distribution
const createBag = () => {
  const bag = [...PIECE_KEYS];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
};

// ----------------------------------------------------------------------------
// SOUND SYNTHESIZER (Web Audio API)
// ----------------------------------------------------------------------------
class TetrisAudio {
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
  playMove() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(240, t + 0.05);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }
  playRotate() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(660, t + 0.07);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.07);
    } catch (e) {}
  }
  playDrop() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, t);
      osc.frequency.exponentialRampToValueAtTime(50, t + 0.08);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {}
  }
  playHardDrop() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.15);
      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    } catch (e) {}
  }
  playLineClear(lines = 1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const notes = lines >= 4
        ? [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6 (TETRIS fanfare!)
        : lines === 3
        ? [440, 554.37, 659.25]
        : lines === 2
        ? [392, 523.25]
        : [523.25];

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, t + idx * 0.07);
        gain.gain.setValueAtTime(0.15, t + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.07 + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.07);
        osc.stop(t + idx * 0.07 + 0.19);
      });
    } catch (e) {}
  }
  playHold() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(350, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.09);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    } catch (e) {}
  }
  playGameOver() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [330, 311, 293, 261].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t + idx * 0.12);
        gain.gain.setValueAtTime(0.18, t + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.12 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + idx * 0.12);
        osc.stop(t + idx * 0.12 + 0.22);
      });
    } catch (e) {}
  }
}

// ----------------------------------------------------------------------------
// COMPONENT
// ----------------------------------------------------------------------------
export const TetriesGame = ({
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
    winnerId
  } = gameData || {};

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const isSolo = soloMode || !player2 || player1?.id === player2?.id;

  // Turn verification
  const isMyTurn = isSolo ||
    (status === 'active' && (phase === 'p1' || !phase) && isP1) ||
    ((phase === 'p2' || phase === 'p2_challenge' || phase === 'playing') && isP2);

  // Target score for Player 2 to beat
  const targetScoreToBeat = Number(
    gameData?.p1Score ??
    gameData?.p1TotalScore ??
    gameData?.p1FinalScore ??
    (gameData?.rounds && gameData.rounds[0]?.p1Score) ??
    0
  );

  // High score in local storage
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem('tetries_high_score') || 0);
    } catch {
      return 0;
    }
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('tetries_sound');
      return saved !== 'false';
    } catch {
      return true;
    }
  });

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
  const [lines, setLines] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // Canvas & Audio refs
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const animFrameRef = useRef(null);
  const lastDropTimeRef = useRef(0);
  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // Touch tracking for canvas gestures
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 });

  // Internal mutable state for high-performance 60fps render loop
  const engineRef = useRef({
    board: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    currentPiece: null,
    currentX: 0,
    currentY: 0,
    nextQueue: [],
    holdPieceKey: null,
    canHold: true,
    bag: [],
    score: 0,
    lines: 0,
    level: 1,
    combo: 0,
    clearingRows: [],
    clearingTimer: 0,
    particles: [],
    popups: [],
    shakeFrames: 0,
    lockDelayTimer: null,
    isOver: false
  });

  // Initialize sound synthesizer
  useEffect(() => {
    audioRef.current = new TetrisAudio();
    audioRef.current.enabled = soundEnabled;
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (audioRef.current) audioRef.current.enabled = next;
    try {
      localStorage.setItem('tetries_sound', String(next));
    } catch (e) {}
  };

  // ----------------------------------------------------------------------------
  // PIECE UTILS & COLLISION DETECTION
  // ----------------------------------------------------------------------------
  const getNextFromBag = () => {
    const e = engineRef.current;
    if (e.bag.length === 0) {
      e.bag = createBag();
    }
    return e.bag.pop();
  };

  const checkCollision = (shape, posX, posY, board) => {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const x = posX + c;
          const y = posY + r;
          if (x < 0 || x >= COLS || y >= ROWS) return true;
          if (y >= 0 && board[y][x] !== null) return true;
        }
      }
    }
    return false;
  };

  // ----------------------------------------------------------------------------
  // SPAWN NEW PIECE
  // ----------------------------------------------------------------------------
  const spawnPiece = () => {
    const e = engineRef.current;
    while (e.nextQueue.length < 3) {
      e.nextQueue.push(getNextFromBag());
    }
    const nextKey = e.nextQueue.shift();
    const proto = TETROMINOES[nextKey];
    const piece = {
      key: nextKey,
      shape: proto.shape.map((row) => [...row]),
      color: proto.color,
      light: proto.light,
      dark: proto.dark
    };

    const posX = Math.floor((COLS - piece.shape[0].length) / 2);
    const posY = 0;

    // Check game over on spawn
    if (checkCollision(piece.shape, posX, posY, e.board)) {
      triggerGameOver();
      return;
    }

    e.currentPiece = piece;
    e.currentX = posX;
    e.currentY = posY;
    e.canHold = true;
  };

  // ----------------------------------------------------------------------------
  // TRIGGER GAME OVER & SUBMIT SCORE
  // ----------------------------------------------------------------------------
  const triggerGameOver = useCallback(() => {
    const e = engineRef.current;
    if (e.isOver) return;
    e.isOver = true;
    setGameOver(true);
    setGameStarted(false);

    if (audioRef.current) audioRef.current.playGameOver();

    const finalScore = e.score;
    const finalLines = e.lines;

    // Save high score
    if (finalScore > highScore) {
      setHighScore(finalScore);
      try {
        localStorage.setItem('tetries_high_score', String(finalScore));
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
          p1Score: finalScore,
          p1TotalScore: finalScore,
          p1FinalScore: finalScore,
          score: finalScore,
          winnerId: player1?.id
        });
      }
    } else if (curPhase === 'p1' || !curPhase) {
      // Player 1 completed their run -> Send challenge to Player 2
      if (onSendGameMessage) {
        onSendGameMessage({
          ...current,
          status: 'invited',
          phase: 'p2_challenge',
          p1Score: finalScore,
          p1TotalScore: finalScore,
          p1FinalScore: finalScore,
          p2Score: null,
          p2TotalScore: 0,
          p2FinalScore: null,
          turnPlayerId: player2?.id,
          challengerId: player1?.id,
          rounds: [{ p1Score: finalScore, p2Score: null }]
        });
      }
    } else if (curPhase === 'p2' || curPhase === 'p2_challenge' || curPhase === 'playing') {
      // Player 2 completed their run -> Compare and declare winner
      const p1F = Number(
        current.p1Score ??
        current.p1TotalScore ??
        current.p1FinalScore ??
        p1Score ??
        targetScoreToBeat ??
        0
      );
      const p2F = finalScore;
      let overallWinner = 'draw';
      if (p2F > p1F) overallWinner = player2?.id;
      else if (p1F > p2F) overallWinner = player1?.id;

      if (onSendGameMessage) {
        onSendGameMessage({
          ...current,
          status: 'finished',
          phase: 'finished',
          p2Score: finalScore,
          p2TotalScore: finalScore,
          p2FinalScore: finalScore,
          winnerId: overallWinner,
          turnPlayerId: null,
          rounds: [{ p1Score: p1F, p2Score: p2F }]
        });
      }
    }
  }, [highScore, isSolo, onSendGameMessage, phase, player1, player2, p1Score, targetScoreToBeat]);

  // ----------------------------------------------------------------------------
  // LOCK PIECE & LINE CLEARING
  // ----------------------------------------------------------------------------
  const lockPiece = () => {
    const e = engineRef.current;
    if (!e.currentPiece) return;

    // Lock into board
    const shape = e.currentPiece.shape;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const y = e.currentY + r;
          const x = e.currentX + c;
          if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
            e.board[y][x] = {
              color: e.currentPiece.color,
              light: e.currentPiece.light,
              dark: e.currentPiece.dark
            };
          }
        }
      }
    }

    if (audioRef.current) audioRef.current.playDrop();

    // Check for full rows
    const fullRows = [];
    for (let r = 0; r < ROWS; r++) {
      if (e.board[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      e.clearingRows = fullRows;
      e.clearingTimer = 10; // frames for flash animation
      if (audioRef.current) audioRef.current.playLineClear(fullRows.length);

      // Particle explosion for each cleared row
      fullRows.forEach((r) => {
        for (let i = 0; i < 20; i++) {
          e.particles.push({
            x: BOARD_X + Math.random() * BOARD_W,
            y: BOARD_Y + r * CELL_SIZE + CELL_SIZE / 2,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8 - 2,
            color: ['#06b6d4', '#eab308', '#a855f7', '#10b981', '#f97316'][Math.floor(Math.random() * 5)],
            size: Math.random() * 5 + 3,
            alpha: 1,
            life: 25
          });
        }
      });

      // Calculate score & notifications
      const basePoints = [0, 100, 300, 500, 800][fullRows.length] || 100;
      const pts = basePoints * e.level + e.combo * 50 * e.level;
      e.score += pts;
      e.lines += fullRows.length;
      e.combo += 1;
      const nextLevel = Math.floor(e.lines / 10) + 1;
      e.level = nextLevel;

      setScore(e.score);
      setLines(e.lines);
      setLevel(e.level);

      const label = fullRows.length >= 4 ? '💥 TETRIS!' : fullRows.length === 3 ? 'TRIPLE!' : fullRows.length === 2 ? 'DOUBLE!' : 'SINGLE!';
      e.popups.push({
        text: `${label} +${pts}`,
        x: BOARD_X + BOARD_W / 2,
        y: BOARD_Y + fullRows[0] * CELL_SIZE,
        color: fullRows.length >= 4 ? '#eab308' : '#38bdf8',
        alpha: 1,
        life: 40
      });

      if (fullRows.length >= 4) {
        e.shakeFrames = 8;
        if (navigator.vibrate) try { navigator.vibrate([40, 30, 40]); } catch (err) {}
      }
    } else {
      e.combo = 0;
      spawnPiece();
    }
  };

  // ----------------------------------------------------------------------------
  // CONTROLS / ACTIONS
  // ----------------------------------------------------------------------------
  const moveLeft = useCallback(() => {
    const e = engineRef.current;
    if (e.isOver || isPaused || !e.currentPiece) return;
    if (!checkCollision(e.currentPiece.shape, e.currentX - 1, e.currentY, e.board)) {
      e.currentX -= 1;
      if (audioRef.current) audioRef.current.playMove();
    }
  }, [isPaused]);

  const moveRight = useCallback(() => {
    const e = engineRef.current;
    if (e.isOver || isPaused || !e.currentPiece) return;
    if (!checkCollision(e.currentPiece.shape, e.currentX + 1, e.currentY, e.board)) {
      e.currentX += 1;
      if (audioRef.current) audioRef.current.playMove();
    }
  }, [isPaused]);

  const rotate = useCallback((cw = true) => {
    const e = engineRef.current;
    if (e.isOver || isPaused || !e.currentPiece) return;
    const rotated = cw
      ? rotateMatrixCW(e.currentPiece.shape)
      : rotateMatrixCCW(e.currentPiece.shape);

    // Wall-kick offsets: test standard offsets
    const kicks = [
      [0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]
    ];
    for (const [kx, ky] of kicks) {
      if (!checkCollision(rotated, e.currentX + kx, e.currentY + ky, e.board)) {
        e.currentPiece.shape = rotated;
        e.currentX += kx;
        e.currentY += ky;
        if (audioRef.current) audioRef.current.playRotate();
        return;
      }
    }
  }, [isPaused]);

  const softDrop = useCallback(() => {
    const e = engineRef.current;
    if (e.isOver || isPaused || !e.currentPiece) return;
    if (!checkCollision(e.currentPiece.shape, e.currentX, e.currentY + 1, e.board)) {
      e.currentY += 1;
      e.score += 1;
      setScore(e.score);
    } else {
      lockPiece();
    }
  }, [isPaused]);

  const hardDrop = useCallback(() => {
    const e = engineRef.current;
    if (e.isOver || isPaused || !e.currentPiece) return;
    let dropped = 0;
    while (!checkCollision(e.currentPiece.shape, e.currentX, e.currentY + 1, e.board)) {
      e.currentY += 1;
      dropped += 1;
    }
    e.score += dropped * 2;
    setScore(e.score);
    e.shakeFrames = 4;
    if (audioRef.current) audioRef.current.playHardDrop();
    if (navigator.vibrate) try { navigator.vibrate(30); } catch (err) {}
    lockPiece();
  }, [isPaused]);

  const holdPiece = useCallback(() => {
    const e = engineRef.current;
    if (e.isOver || isPaused || !e.currentPiece || !e.canHold) return;
    if (audioRef.current) audioRef.current.playHold();

    const currentKey = e.currentPiece.key;
    if (e.holdPieceKey === null) {
      e.holdPieceKey = currentKey;
      spawnPiece();
    } else {
      const temp = e.holdPieceKey;
      e.holdPieceKey = currentKey;
      const proto = TETROMINOES[temp];
      e.currentPiece = {
        key: temp,
        shape: proto.shape.map((row) => [...row]),
        color: proto.color,
        light: proto.light,
        dark: proto.dark
      };
      e.currentX = Math.floor((COLS - e.currentPiece.shape[0].length) / 2);
      e.currentY = 0;
    }
    e.canHold = false;
  }, [isPaused]);

  // ----------------------------------------------------------------------------
  // KEYBOARD CONTROLS
  // ----------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!gameStarted || gameOver || isPaused) {
        if (e.key === 'p' || e.key === 'P') setIsPaused((p) => !p);
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          moveLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          moveRight();
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case 'x':
        case 'X':
          rotate(true);
          break;
        case 'z':
        case 'Z':
          rotate(false);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          softDrop();
          break;
        case ' ':
          hardDrop();
          break;
        case 'c':
        case 'C':
        case 'Shift':
          holdPiece();
          break;
        case 'p':
        case 'P':
        case 'Escape':
          setIsPaused((prev) => !prev);
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver, isPaused, moveLeft, moveRight, rotate, softDrop, hardDrop, holdPiece]);

  // ----------------------------------------------------------------------------
  // START / RESET GAME
  // ----------------------------------------------------------------------------
  const startGame = () => {
    if (audioRef.current) audioRef.current.init();
    const e = engineRef.current;
    e.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    e.nextQueue = [];
    e.bag = [];
    e.holdPieceKey = null;
    e.canHold = true;
    e.score = 0;
    e.lines = 0;
    e.level = 1;
    e.combo = 0;
    e.clearingRows = [];
    e.particles = [];
    e.popups = [];
    e.shakeFrames = 0;
    e.isOver = false;

    setScore(0);
    setLines(0);
    setLevel(1);
    setGameOver(false);
    setIsPaused(false);
    setGameStarted(true);

    spawnPiece();
    lastDropTimeRef.current = performance.now();
  };

  // ----------------------------------------------------------------------------
  // MAIN GAME TICK & CANVAS RENDER LOOP (60 FPS)
  // ----------------------------------------------------------------------------
  useEffect(() => {
    if (!gameStarted || gameOver || isPaused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (now) => {
      const e = engineRef.current;

      // 1. Process Cleared Rows Animation
      if (e.clearingRows.length > 0) {
        e.clearingTimer -= 1;
        if (e.clearingTimer <= 0) {
          // Remove rows and collapse
          const newBoard = e.board.filter((_, idx) => !e.clearingRows.includes(idx));
          while (newBoard.length < ROWS) {
            newBoard.unshift(Array(COLS).fill(null));
          }
          e.board = newBoard;
          e.clearingRows = [];
          spawnPiece();
        }
      } else if (e.currentPiece) {
        // 2. Normal Gravity Drop Tick
        const dropInterval = Math.max(100, 800 - (e.level - 1) * 65);
        if (now - lastDropTimeRef.current > dropInterval) {
          if (!checkCollision(e.currentPiece.shape, e.currentX, e.currentY + 1, e.board)) {
            e.currentY += 1;
          } else {
            lockPiece();
          }
          lastDropTimeRef.current = now;
        }
      }

      // 3. Clear Screen & Screen Shake
      ctx.save();
      if (e.shakeFrames > 0) {
        const dx = (Math.random() - 0.5) * 6;
        const dy = (Math.random() - 0.5) * 6;
        ctx.translate(dx, dy);
        e.shakeFrames -= 1;
      }

      // Background
      ctx.fillStyle = '#0a0d17';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Cyber Grid lines in backdrop
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < CANVAS_W; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_H);
        ctx.stroke();
      }

      // 4. Draw Playfield Frame & Backdrop
      ctx.fillStyle = '#05070e';
      ctx.fillRect(BOARD_X, BOARD_Y, BOARD_W, BOARD_H);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(BOARD_X - 1, BOARD_Y - 1, BOARD_W + 2, BOARD_H + 2);

      // Playfield subtle inner cell grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 1;
      for (let r = 0; r <= ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(BOARD_X, BOARD_Y + r * CELL_SIZE);
        ctx.lineTo(BOARD_X + BOARD_W, BOARD_Y + r * CELL_SIZE);
        ctx.stroke();
      }
      for (let c = 0; c <= COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(BOARD_X + c * CELL_SIZE, BOARD_Y);
        ctx.lineTo(BOARD_X + c * CELL_SIZE, BOARD_Y + BOARD_H);
        ctx.stroke();
      }

      // Helper to draw a single 3D-beveled Tetris block
      const drawBlock = (bx, by, color, light, dark, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        // Main block fill
        ctx.fillStyle = color;
        ctx.fillRect(bx, by, CELL_SIZE, CELL_SIZE);

        // Top & left bevel (lighter)
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + CELL_SIZE, by);
        ctx.lineTo(bx + CELL_SIZE - 3, by + 3);
        ctx.lineTo(bx + 3, by + 3);
        ctx.lineTo(bx + 3, by + CELL_SIZE - 3);
        ctx.lineTo(bx, by + CELL_SIZE);
        ctx.closePath();
        ctx.fill();

        // Bottom & right bevel (darker)
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(bx + CELL_SIZE, by);
        ctx.lineTo(bx + CELL_SIZE, by + CELL_SIZE);
        ctx.lineTo(bx, by + CELL_SIZE);
        ctx.lineTo(bx + 3, by + CELL_SIZE - 3);
        ctx.lineTo(bx + CELL_SIZE - 3, by + CELL_SIZE - 3);
        ctx.lineTo(bx + CELL_SIZE - 3, by + 3);
        ctx.closePath();
        ctx.fill();

        // Center jewel shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fillRect(bx + 5, by + 5, 4, 4);
        ctx.restore();
      };

      // 5. Draw Board Placed Blocks
      for (let r = 0; r < ROWS; r++) {
        const isClearing = e.clearingRows.includes(r);
        for (let c = 0; c < COLS; c++) {
          const cell = e.board[r][c];
          if (cell) {
            const bx = BOARD_X + c * CELL_SIZE;
            const by = BOARD_Y + r * CELL_SIZE;
            if (isClearing) {
              // Flashing white line effect
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(bx, by, CELL_SIZE, CELL_SIZE);
            } else {
              drawBlock(bx, by, cell.color, cell.light, cell.dark);
            }
          }
        }
      }

      // 6. Draw Active Falling Piece (ghost/drop shadow removed)
      if (e.currentPiece && e.clearingRows.length === 0) {
        const shape = e.currentPiece.shape;
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c]) {
              const px = BOARD_X + (e.currentX + c) * CELL_SIZE;
              const py = BOARD_Y + (e.currentY + r) * CELL_SIZE;
              drawBlock(px, py, e.currentPiece.color, e.currentPiece.light, e.currentPiece.dark);
            }
          }
        }
      }

      // 8. Draw Side HUD (Hold Slot, Next Queue, Stats)
      const SIDE_X = 256;
      const BOX_W = 72;

      // HOLD BOX
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(SIDE_X, BOARD_Y, BOX_W, 76);
      ctx.strokeStyle = e.canHold ? 'rgba(56, 189, 248, 0.4)' : 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(SIDE_X, BOARD_Y, BOX_W, 76);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOLD', SIDE_X + BOX_W / 2, BOARD_Y + 16);

      if (e.holdPieceKey) {
        const proto = TETROMINOES[e.holdPieceKey];
        const hShape = proto.shape;
        const miniCell = 12;
        const offX = SIDE_X + (BOX_W - hShape[0].length * miniCell) / 2;
        const offY = BOARD_Y + 28 + (40 - hShape.length * miniCell) / 2;
        for (let r = 0; r < hShape.length; r++) {
          for (let c = 0; c < hShape[r].length; c++) {
            if (hShape[r][c]) {
              ctx.fillStyle = e.canHold ? proto.color : '#64748b';
              ctx.fillRect(offX + c * miniCell, offY + r * miniCell, miniCell - 1, miniCell - 1);
            }
          }
        }
      }

      // NEXT BOX
      const NEXT_Y = BOARD_Y + 86;
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(SIDE_X, NEXT_Y, BOX_W, 140);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
      ctx.strokeRect(SIDE_X, NEXT_Y, BOX_W, 140);

      ctx.fillStyle = '#94a3b8';
      ctx.fillText('NEXT', SIDE_X + BOX_W / 2, NEXT_Y + 16);

      // Render top 2 upcoming pieces
      e.nextQueue.slice(0, 2).forEach((nKey, idx) => {
        const proto = TETROMINOES[nKey];
        const nShape = proto.shape;
        const miniCell = 11;
        const offX = SIDE_X + (BOX_W - nShape[0].length * miniCell) / 2;
        const offY = NEXT_Y + 28 + idx * 52 + (38 - nShape.length * miniCell) / 2;
        for (let r = 0; r < nShape.length; r++) {
          for (let c = 0; c < nShape[r].length; c++) {
            if (nShape[r][c]) {
              ctx.fillStyle = proto.color;
              ctx.fillRect(offX + c * miniCell, offY + r * miniCell, miniCell - 1, miniCell - 1);
            }
          }
        }
      });

      // STATS BOX (Level, Lines, Score)
      const STATS_Y = NEXT_Y + 150;
      ctx.fillStyle = '#0f1423';
      ctx.fillRect(SIDE_X, STATS_Y, BOX_W, 140);
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.4)';
      ctx.strokeRect(SIDE_X, STATS_Y, BOX_W, 140);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('LEVEL', SIDE_X + BOX_W / 2, STATS_Y + 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 16px sans-serif';
      ctx.fillText(String(e.level), SIDE_X + BOX_W / 2, STATS_Y + 36);

      ctx.fillStyle = '#06b6d4';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('LINES', SIDE_X + BOX_W / 2, STATS_Y + 58);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 15px sans-serif';
      ctx.fillText(String(e.lines), SIDE_X + BOX_W / 2, STATS_Y + 76);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('SCORE', SIDE_X + BOX_W / 2, STATS_Y + 98);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 13px sans-serif';
      ctx.fillText(String(e.score), SIDE_X + BOX_W / 2, STATS_Y + 118);

      // TARGET BADGE (Player 2 Challenge Mode)
      if (!isSolo && isP2 && targetScoreToBeat > 0) {
        const TGT_Y = STATS_Y + 148;
        const isBeaten = e.score > targetScoreToBeat;
        ctx.fillStyle = isBeaten ? 'rgba(34, 197, 94, 0.25)' : 'rgba(244, 63, 94, 0.2)';
        ctx.fillRect(SIDE_X, TGT_Y, BOX_W, 58);
        ctx.strokeStyle = isBeaten ? '#22c55e' : '#f43f5e';
        ctx.lineWidth = 1;
        ctx.strokeRect(SIDE_X, TGT_Y, BOX_W, 58);

        ctx.fillStyle = isBeaten ? '#4ade80' : '#fca5a5';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(isBeaten ? 'BEATEN! 🎉' : 'TO BEAT', SIDE_X + BOX_W / 2, TGT_Y + 16);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 13px sans-serif';
        ctx.fillText(String(targetScoreToBeat), SIDE_X + BOX_W / 2, TGT_Y + 36);
      }

      // 9. Particles
      for (let i = e.particles.length - 1; i >= 0; i--) {
        const p = e.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25; // gravity
        p.alpha -= 1 / p.life;
        if (p.alpha <= 0) {
          e.particles.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
          ctx.restore();
        }
      }

      // 10. Popups
      for (let i = e.popups.length - 1; i >= 0; i--) {
        const pop = e.popups[i];
        pop.y -= 1.2;
        pop.alpha -= 1 / pop.life;
        if (pop.alpha <= 0) {
          e.popups.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = pop.alpha;
          ctx.fillStyle = pop.color;
          ctx.font = '900 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(pop.text, pop.x, pop.y);
          ctx.restore();
        }
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameStarted, gameOver, isPaused, isP2, isSolo, targetScoreToBeat]);

  // ----------------------------------------------------------------------------
  // TOUCH GESTURE HANDLING ON CANVAS
  // ----------------------------------------------------------------------------
  const handleTouchStart = (evt) => {
    if (!gameStarted || gameOver || isPaused) return;
    const touch = evt.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };
  };

  const handleTouchMove = (evt) => {
    if (!gameStarted || gameOver || isPaused) return;
    const touch = evt.touches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;

    if (Math.abs(dx) > 28) {
      if (dx > 0) moveRight();
      else moveLeft();
      touchStartRef.current.x = touch.clientX;
    }
    if (dy > 32) {
      softDrop();
      touchStartRef.current.y = touch.clientY;
    }
  };

  const handleTouchEnd = (evt) => {
    if (!gameStarted || gameOver || isPaused) return;
    const dt = Date.now() - touchStartRef.current.time;
    if (evt.changedTouches.length > 0) {
      const touch = evt.changedTouches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      // Quick tap without drag -> Rotate
      if (Math.abs(dx) < 14 && Math.abs(dy) < 14 && dt < 240) {
        rotate(true);
      }
    }
  };

  // ----------------------------------------------------------------------------
  // RENDER INTERFACE
  // ----------------------------------------------------------------------------
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 440,
        mx: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        p: { xs: 0.5, sm: 1.5 }
      }}
    >
      {/* HEADER BAR */}
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 1,
          py: 0.5,
          mb: 0.8,
          borderRadius: 2,
          background: isDarkTheme ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
          border: '1px solid rgba(168, 85, 247, 0.2)'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontSize: '1.4rem' }}>🧱</Typography>
          <Box>
            <Typography sx={{ fontWeight: 900, fontSize: '1.05rem', color: isDarkTheme ? '#fff' : '#1e1b4b', lineHeight: 1.1 }}>
              Tetris 3D
            </Typography>
            <Typography sx={{ fontSize: '0.72rem', color: '#a855f7', fontWeight: 700 }}>
              {isSolo ? 'Solo Arcade' : isP1 ? 'Round 1 · Set Score' : 'Round 2 · Beat Score'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <IconButton size="small" onClick={toggleSound} sx={{ color: soundEnabled ? '#38bdf8' : '#94a3b8' }}>
            {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
          </IconButton>
          <IconButton size="small" onClick={() => setHelpOpen(true)} sx={{ color: '#a855f7' }}>
            <HelpOutlineIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* CHALLENGE TARGET BANNER */}
      {!isSolo && isP2 && targetScoreToBeat > 0 && (
        <Box
          sx={{
            width: '100%',
            mb: 1,
            py: 0.7,
            px: 1.5,
            borderRadius: 2,
            background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.15), rgba(168, 85, 247, 0.15))',
            border: '1.5px solid #ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Typography sx={{ fontSize: '0.82rem', fontWeight: 800, color: '#fca5a5' }}>
            🎯 Target to beat: <b>{targetScoreToBeat} pts</b>
          </Typography>
          <Chip
            size="small"
            label={score > targetScoreToBeat ? 'Leading! 👑' : `${Math.max(0, targetScoreToBeat - score)} pts left`}
            sx={{
              fontWeight: 900,
              fontSize: '0.72rem',
              bgcolor: score > targetScoreToBeat ? '#22c55e' : '#f59e0b',
              color: '#fff'
            }}
          />
        </Box>
      )}

      {/* CANVAS CONTAINER */}
      <Box
        sx={{
          position: 'relative',
          width: CANVAS_W,
          height: CANVAS_H,
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
          border: '2px solid rgba(168, 85, 247, 0.35)',
          bgcolor: '#0a0d17',
          touchAction: 'none'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />

        {/* OVERLAY: START GAME */}
        {!gameStarted && !gameOver && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(10, 13, 23, 0.88)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              p: 3,
              gap: 2
            }}
          >
            <Typography sx={{ fontSize: '3rem' }}>🧱</Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#fff', textAlign: 'center' }}>
              Tetris Challenge
            </Typography>
            <Typography sx={{ fontSize: '0.86rem', color: '#cbd5e1', textAlign: 'center', maxWidth: 280 }}>
              {isSolo
                ? 'Stack blocks, clear lines and set your personal best!'
                : isP1
                ? `Set a tough score for ${player2?.name || 'opponent'} to beat!`
                : `Score more than ${targetScoreToBeat} pts to win!`}
            </Typography>

            {highScore > 0 && (
              <Chip
                icon={<EmojiEventsIcon sx={{ fill: '#eab308' }} />}
                label={`Best Record: ${highScore}`}
                sx={{ bgcolor: 'rgba(234, 179, 8, 0.15)', color: '#fef08a', fontWeight: 800 }}
              />
            )}

            <Button
              variant="contained"
              size="large"
              onClick={startGame}
              sx={{
                fontWeight: 900,
                fontSize: '1.05rem',
                px: 4,
                py: 1.2,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #a855f7, #6366f1)',
                boxShadow: '0 6px 20px rgba(168, 85, 247, 0.5)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #9333ea, #4f46e5)'
                }
              }}
            >
              Start Game 🚀
            </Button>
          </Box>
        )}

        {/* OVERLAY: GAME OVER */}
        {gameOver && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(10, 13, 23, 0.92)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              p: 3,
              gap: 1.5
            }}
          >
            <Typography sx={{ fontSize: '2.8rem' }}>
              {!isSolo && isP2 && score > targetScoreToBeat ? '👑' : '🏁'}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 900, color: '#fff' }}>
              {!isSolo && isP2
                ? score > targetScoreToBeat
                  ? 'Victory!'
                  : 'Challenge Ended'
                : 'Round Finished!'}
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, my: 0.5 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>FINAL SCORE</Typography>
                <Typography sx={{ fontSize: '1.6rem', fontWeight: 900, color: '#fef08a' }}>{score}</Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography sx={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>LINES</Typography>
                <Typography sx={{ fontSize: '1.6rem', fontWeight: 900, color: '#38bdf8' }}>{lines}</Typography>
              </Box>
            </Box>

            {!isSolo && (
              <Typography sx={{ fontSize: '0.84rem', color: '#cbd5e1', textAlign: 'center' }}>
                {isP1
                  ? 'Score submitted! Waiting for opponent to take the challenge.'
                  : score > targetScoreToBeat
                  ? `You defeated ${player1?.name || 'opponent'}! 🏆`
                  : `${player1?.name || 'Opponent'} keeps the crown!`}
              </Typography>
            )}

            <Button
              variant="contained"
              size="medium"
              onClick={startGame}
              startIcon={<RefreshIcon />}
              sx={{
                mt: 1,
                fontWeight: 900,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #10b981, #059669)',
                px: 3
              }}
            >
              Play Again 🔄
            </Button>
          </Box>
        )}
      </Box>

      {/* MOBILE TOUCH VIRTUAL BUTTONS */}
      <Box
        sx={{
          width: '100%',
          maxWidth: CANVAS_W,
          mt: 1.2,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.8
        }}
      >
        {/* ROW 1: HOLD, ROTATE, HARD DROP */}
        <Box sx={{ display: 'flex', gap: 0.8 }}>
          <Button
            fullWidth
            variant="contained"
            onClick={holdPiece}
            disabled={!gameStarted || gameOver}
            sx={{
              py: 1,
              fontWeight: 900,
              fontSize: '0.8rem',
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #0284c7, #0369a1)'
            }}
          >
            📦 Hold
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={() => rotate(true)}
            disabled={!gameStarted || gameOver}
            sx={{
              py: 1,
              fontWeight: 900,
              fontSize: '0.88rem',
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #a855f7, #7e22ce)'
            }}
          >
            🔄 Rotate
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={hardDrop}
            disabled={!gameStarted || gameOver}
            sx={{
              py: 1,
              fontWeight: 900,
              fontSize: '0.8rem',
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #eab308, #ca8a04)'
            }}
          >
            ⚡ Drop
          </Button>
        </Box>

        {/* ROW 2: LEFT, DOWN, RIGHT */}
        <Box sx={{ display: 'flex', gap: 0.8 }}>
          <Button
            fullWidth
            variant="contained"
            onClick={moveLeft}
            disabled={!gameStarted || gameOver}
            sx={{
              py: 1.2,
              fontWeight: 900,
              fontSize: '1.2rem',
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #334155, #1e293b)'
            }}
          >
            ◀
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={softDrop}
            disabled={!gameStarted || gameOver}
            sx={{
              py: 1.2,
              fontWeight: 900,
              fontSize: '1.2rem',
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #334155, #1e293b)'
            }}
          >
            ▼
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={moveRight}
            disabled={!gameStarted || gameOver}
            sx={{
              py: 1.2,
              fontWeight: 900,
              fontSize: '1.2rem',
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #334155, #1e293b)'
            }}
          >
            ▶
          </Button>
        </Box>
      </Box>

      {/* HOW TO PLAY DIALOG */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: 3,
            bgcolor: '#0f172a',
            color: '#f8fafc',
            border: '1px solid rgba(168, 85, 247, 0.4)',
            p: 1
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 900, color: '#fef08a', textAlign: 'center' }}>
          How to Play Tetris 3D 🧱
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, fontSize: '0.88rem' }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>◀ ▶</Typography>
              <Typography variant="body2">
                <b>Move Left / Right:</b> Use Left / Right arrow keys, 'A' / 'D', touch buttons, or swipe horizontally on canvas.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🔄</Typography>
              <Typography variant="body2">
                <b>Rotate:</b> Up Arrow, 'W', 'X', or tap the canvas to rotate clockwise. 'Z' for counter-clockwise.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⚡</Typography>
              <Typography variant="body2">
                <b>Hard Drop:</b> Spacebar or ⚡ button to instantly slam the piece down and score bonus points!
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>📦</Typography>
              <Typography variant="body2">
                <b>Hold Piece:</b> Press 'C', Shift, or Hold button to save the current piece for later.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>💥</Typography>
              <Typography variant="body2">
                <b>Tetris & Scoring:</b> Clear 4 lines at once for a massive TETRIS (+800 pts) bonus!
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>⚔️</Typography>
              <Typography variant="body2">
                <b>Challenge Mode:</b> Player 1 sets the score; Player 2 races to beat it!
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
export const tetriesInitialData = (player1, player2) => ({
  gameType: 'tetries',
  status: 'active',
  player1,
  player2,
  rounds: [],
  currentRound: 0,
  p1TotalScore: 0,
  p2TotalScore: 0,
  p1Score: null,
  p2Score: null,
  p1FinalScore: null,
  p2FinalScore: null,
  phase: 'p1',
  turnPlayerId: player1?.id,
  challengerId: player1?.id,
  lastMove: null
});

export const tetrisInitialData = tetriesInitialData;
export const Tetries = TetriesGame;
export default TetriesGame;