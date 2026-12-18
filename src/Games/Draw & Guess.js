import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Tooltip,
  Chip
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import UndoIcon from '@mui/icons-material/Undo';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import BrushIcon from '@mui/icons-material/Brush';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

// ============================================================================
//  DRAW & GUESS 3D ARCADE - PREMIUM 2-PLAYER & SOLO EXPERIENCE
//  - Player 1 (Artist):
//      * Picks a secret prompt word from 3 options
//      * 60s timed sketch canvas with full colors, brush sizes, eraser, undo, clear
//      * Records stroke-by-stroke vectors + timestamps for replay
//      * Submits challenge to Player 2
//  - Player 2 (Guesser):
//      * Stroke-by-stroke animated replay on canvas
//      * Word letter blanks: _ _ _ _
//      * Tap-to-guess scrambled letter keyboard + backspace (mobile & desktop friendly)
//      * Hint system to reveal letters
//      * Fast guess awards higher score
//  - Solo Mode:
//      * "Arcade Guess Rush": Watch animated sketches replay and guess words
//        against a 60s clock to rack up high scores for the leaderboard!
//      * Or switch to Free Draw Practice Mode
//  - Web Audio API Sound Synthesizer:
//      * Drawing stroke squeaks, pop letter clicks, correct guess chimes,
//        wrong guess buzz, countdown ticks, and victory fanfare
// ============================================================================

const CANVAS_W = 480;
const CANVAS_H = 340;
const DRAW_TIME_LIMIT = 60;
const GUESS_TIME_LIMIT = 45;

// Color palette for artist
const PALETTE = [
  '#000000', // Black
  '#ef4444', // Red
  '#f97316', // Orange
  '#facc15', // Yellow
  '#22c55e', // Green
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#854d0e', // Brown
];

const BRUSH_SIZES = [
  { label: 'Fine', size: 3 },
  { label: 'Med', size: 6 },
  { label: 'Bold', size: 12 },
];

// Curated Word Bank with Categories & Built-in Animated Vector Strokes for Solo Mode
const WORD_BANK = [
  {
    word: 'CAT',
    category: 'Animals 🐱',
    strokes: [
      // Head
      { color: '#854d0e', size: 5, points: [{ x: 200, y: 150 }, { x: 280, y: 150 }, { x: 280, y: 220 }, { x: 200, y: 220 }, { x: 200, y: 150 }] },
      // Left Ear
      { color: '#854d0e', size: 5, points: [{ x: 200, y: 150 }, { x: 215, y: 110 }, { x: 235, y: 150 }] },
      // Right Ear
      { color: '#854d0e', size: 5, points: [{ x: 245, y: 150 }, { x: 265, y: 110 }, { x: 280, y: 150 }] },
      // Eyes
      { color: '#000000', size: 6, points: [{ x: 225, y: 175 }, { x: 225, y: 176 }] },
      { color: '#000000', size: 6, points: [{ x: 255, y: 175 }, { x: 255, y: 176 }] },
      // Nose & Mouth
      { color: '#ec4899', size: 4, points: [{ x: 240, y: 188 }, { x: 240, y: 196 }] },
      { color: '#000000', size: 3, points: [{ x: 230, y: 202 }, { x: 240, y: 196 }, { x: 250, y: 202 }] },
      // Whiskers
      { color: '#000000', size: 3, points: [{ x: 190, y: 180 }, { x: 220, y: 185 }] },
      { color: '#000000', size: 3, points: [{ x: 190, y: 195 }, { x: 220, y: 192 }] },
      { color: '#000000', size: 3, points: [{ x: 260, y: 185 }, { x: 290, y: 180 }] },
      { color: '#000000', size: 3, points: [{ x: 260, y: 192 }, { x: 290, y: 195 }] },
      // Body & Tail
      { color: '#854d0e', size: 5, points: [{ x: 240, y: 220 }, { x: 240, y: 280 }, { x: 310, y: 280 }, { x: 330, y: 240 }, { x: 350, y: 230 }] }
    ]
  },
  {
    word: 'PIZZA',
    category: 'Food 🍕',
    strokes: [
      // Crust Arc
      { color: '#d97706', size: 8, points: [{ x: 160, y: 110 }, { x: 240, y: 95 }, { x: 320, y: 110 }] },
      // Slice Wedge
      { color: '#facc15', size: 5, points: [{ x: 160, y: 110 }, { x: 240, y: 270 }, { x: 320, y: 110 }] },
      // Pepperoni
      { color: '#ef4444', size: 8, points: [{ x: 210, y: 140 }, { x: 210, y: 142 }] },
      { color: '#ef4444', size: 8, points: [{ x: 265, y: 145 }, { x: 265, y: 147 }] },
      { color: '#ef4444', size: 8, points: [{ x: 238, y: 190 }, { x: 238, y: 192 }] },
      { color: '#22c55e', size: 4, points: [{ x: 190, y: 160 }, { x: 200, y: 165 }] },
      { color: '#22c55e', size: 4, points: [{ x: 275, y: 180 }, { x: 285, y: 175 }] }
    ]
  },
  {
    word: 'ROCKET',
    category: 'Space 🚀',
    strokes: [
      // Body
      { color: '#3b82f6', size: 5, points: [{ x: 210, y: 220 }, { x: 210, y: 130 }, { x: 240, y: 80 }, { x: 270, y: 130 }, { x: 270, y: 220 }, { x: 210, y: 220 }] },
      // Window
      { color: '#06b6d4', size: 6, points: [{ x: 240, y: 145 }, { x: 240, y: 147 }] },
      // Left Fin
      { color: '#ef4444', size: 5, points: [{ x: 210, y: 190 }, { x: 175, y: 235 }, { x: 210, y: 225 }] },
      // Right Fin
      { color: '#ef4444', size: 5, points: [{ x: 270, y: 190 }, { x: 305, y: 235 }, { x: 270, y: 225 }] },
      // Flame
      { color: '#f97316', size: 5, points: [{ x: 225, y: 225 }, { x: 240, y: 270 }, { x: 255, y: 225 }] },
      { color: '#facc15', size: 4, points: [{ x: 232, y: 225 }, { x: 240, y: 255 }, { x: 248, y: 225 }] }
    ]
  },
  {
    word: 'STAR',
    category: 'Sky ⭐',
    strokes: [
      {
        color: '#facc15',
        size: 5,
        points: [
          { x: 240, y: 90 }, { x: 255, y: 140 }, { x: 305, y: 140 }, { x: 265, y: 170 },
          { x: 280, y: 220 }, { x: 240, y: 190 }, { x: 200, y: 220 }, { x: 215, y: 170 },
          { x: 175, y: 140 }, { x: 225, y: 140 }, { x: 240, y: 90 }
        ]
      },
      // Cute eyes & smile
      { color: '#000000', size: 4, points: [{ x: 230, y: 155 }, { x: 230, y: 156 }] },
      { color: '#000000', size: 4, points: [{ x: 250, y: 155 }, { x: 250, y: 156 }] },
      { color: '#ef4444', size: 3, points: [{ x: 233, y: 168 }, { x: 240, y: 172 }, { x: 247, y: 168 }] }
    ]
  },
  {
    word: 'HOUSE',
    category: 'Objects 🏠',
    strokes: [
      // Base square
      { color: '#3b82f6', size: 5, points: [{ x: 180, y: 170 }, { x: 300, y: 170 }, { x: 300, y: 270 }, { x: 180, y: 270 }, { x: 180, y: 170 }] },
      // Roof triangle
      { color: '#ef4444', size: 6, points: [{ x: 165, y: 170 }, { x: 240, y: 100 }, { x: 315, y: 170 }, { x: 165, y: 170 }] },
      // Door
      { color: '#854d0e', size: 4, points: [{ x: 225, y: 270 }, { x: 225, y: 215 }, { x: 255, y: 215 }, { x: 255, y: 270 }] },
      // Window
      { color: '#facc15', size: 4, points: [{ x: 265, y: 185 }, { x: 285, y: 185 }, { x: 285, y: 205 }, { x: 265, y: 205 }, { x: 265, y: 185 }] },
      // Chimney
      { color: '#854d0e', size: 4, points: [{ x: 270, y: 130 }, { x: 270, y: 95 }, { x: 285, y: 95 }, { x: 285, y: 145 }] }
    ]
  },
  {
    word: 'APPLE',
    category: 'Food 🍎',
    strokes: [
      // Apple body
      {
        color: '#ef4444',
        size: 6,
        points: [
          { x: 240, y: 135 }, { x: 210, y: 120 }, { x: 180, y: 150 }, { x: 185, y: 210 },
          { x: 210, y: 250 }, { x: 240, y: 245 }, { x: 270, y: 250 }, { x: 295, y: 210 },
          { x: 300, y: 150 }, { x: 270, y: 120 }, { x: 240, y: 135 }
        ]
      },
      // Stem
      { color: '#854d0e', size: 4, points: [{ x: 240, y: 135 }, { x: 245, y: 95 }] },
      // Leaf
      { color: '#22c55e', size: 4, points: [{ x: 245, y: 105 }, { x: 270, y: 95 }, { x: 265, y: 115 }, { x: 245, y: 105 }] }
    ]
  },
  {
    word: 'SUN',
    category: 'Nature ☀️',
    strokes: [
      // Core circle
      {
        color: '#facc15',
        size: 6,
        points: [
          { x: 240, y: 130 }, { x: 280, y: 150 }, { x: 290, y: 190 }, { x: 270, y: 230 },
          { x: 230, y: 240 }, { x: 190, y: 220 }, { x: 180, y: 180 }, { x: 200, y: 140 }, { x: 240, y: 130 }
        ]
      },
      // Rays
      { color: '#f97316', size: 4, points: [{ x: 240, y: 110 }, { x: 240, y: 80 }] },
      { color: '#f97316', size: 4, points: [{ x: 240, y: 255 }, { x: 240, y: 285 }] },
      { color: '#f97316', size: 4, points: [{ x: 165, y: 185 }, { x: 135, y: 185 }] },
      { color: '#f97316', size: 4, points: [{ x: 305, y: 185 }, { x: 335, y: 185 }] },
      { color: '#f97316', size: 4, points: [{ x: 190, y: 135 }, { x: 168, y: 115 }] },
      { color: '#f97316', size: 4, points: [{ x: 285, y: 135 }, { x: 308, y: 115 }] },
      { color: '#f97316', size: 4, points: [{ x: 190, y: 235 }, { x: 168, y: 255 }] },
      { color: '#f97316', size: 4, points: [{ x: 285, y: 235 }, { x: 308, y: 255 }] }
    ]
  },
  {
    word: 'BOAT',
    category: 'Vehicles ⛵',
    strokes: [
      // Hull
      { color: '#854d0e', size: 5, points: [{ x: 160, y: 220 }, { x: 190, y: 260 }, { x: 290, y: 260 }, { x: 320, y: 220 }, { x: 160, y: 220 }] },
      // Mast
      { color: '#000000', size: 5, points: [{ x: 240, y: 220 }, { x: 240, y: 100 }] },
      // Big sail
      { color: '#ef4444', size: 4, points: [{ x: 240, y: 110 }, { x: 300, y: 190 }, { x: 240, y: 200 }, { x: 240, y: 110 }] },
      // Small sail
      { color: '#3b82f6', size: 4, points: [{ x: 235, y: 125 }, { x: 190, y: 195 }, { x: 235, y: 200 }, { x: 235, y: 125 }] },
      // Water waves
      { color: '#06b6d4', size: 3, points: [{ x: 130, y: 275 }, { x: 170, y: 265 }, { x: 210, y: 275 }, { x: 250, y: 265 }, { x: 290, y: 275 }, { x: 330, y: 265 }, { x: 370, y: 275 }] }
    ]
  }
];

// Web Audio API Sound Synthesizer
class DrawAndGuessAudioSynthesizer {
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

  playDraw() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(400 + Math.random() * 200, t);
      gain.gain.setValueAtTime(0.02, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    } catch (e) {}
  }

  playKey() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {}
  }

  playCorrect() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + i * 0.08);
        gain.gain.setValueAtTime(0.18, t + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + i * 0.08);
        osc.stop(t + i * 0.08 + 0.25);
      });
    } catch (e) {}
  }

  playWrong() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.linearRampToValueAtTime(90, t + 0.15);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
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
      osc.frequency.setValueAtTime(800, t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    } catch (e) {}
  }
}

// Initial Data Generator
export const drawAndGuessInitialData = (player1, player2) => ({
  gameType: 'drawandguess',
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
  secretWord: null,
  category: null,
  drawingDataUrl: null,
  strokes: [],
  winnerId: null,
  turnPlayerId: player1?.id,
  challengerId: player1?.id,
  rounds: []
});

export const DrawAndGuessGame = ({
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
    secretWord: savedWord,
    category: savedCategory,
    strokes: savedStrokes = [],
    winnerId,
    turnPlayerId
  } = gameData || {};

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const isSolo = soloMode || !player2 || player1?.id === player2?.id;

  // Determine current active mode
  // If Solo: user plays Guess Rush (or Practice Draw)
  // If 2P: P1 draws, P2 guesses
  const isDrawingRole = isSolo ? false : (phase === 'p1' && isP1);
  const isGuessingRole = isSolo ? true : ((phase === 'p2' || phase === 'p2_challenge') && isP2);

  // Sound Synthesizer
  const audioRef = useRef(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);

  // Drawing Tools State (for Artist)
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState(() => savedWord ? { word: savedWord, category: savedCategory } : WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)]);
  const [strokes, setStrokes] = useState(() => savedStrokes || []);
  const [isDrawing, setIsDrawing] = useState(false);
  const currentStrokeRef = useRef(null);
  const canvasRef = useRef(null);

  // Timer & Game Loop State
  const [timeLeft, setTimeLeft] = useState(isDrawingRole ? DRAW_TIME_LIMIT : GUESS_TIME_LIMIT);
  const [gameStarted, setGameStarted] = useState(false);
  const [roundOver, setRoundOver] = useState(false);
  const [soloScore, setSoloScore] = useState(0);
  const [soloRoundIdx, setSoloRoundIdx] = useState(0);

  // Broadcast live solo score to parent hub without affecting 2-player mode
  useEffect(() => {
    if (!isSolo) return;
    if (onScoreUpdate && typeof onScoreUpdate === 'function') {
      onScoreUpdate(soloScore);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score: soloScore } }));
    }
  }, [isSolo, soloScore, onScoreUpdate]);

  // Guessing State (for Guesser)
  const targetWord = (isSolo ? WORD_BANK[soloRoundIdx % WORD_BANK.length].word : (savedWord || currentPrompt.word)).toUpperCase();
  const targetCategory = (isSolo ? WORD_BANK[soloRoundIdx % WORD_BANK.length].category : (savedCategory || currentPrompt.category));
  const [currentGuess, setCurrentGuess] = useState('');
  const [scrambledLetters, setScrambledLetters] = useState([]);
  const [revealedHints, setRevealedHints] = useState([]);
  const [isCorrectGuess, setIsCorrectGuess] = useState(false);
  const [replayProgress, setReplayProgress] = useState(0);

  const gameDataRef = useRef(gameData);
  useEffect(() => {
    gameDataRef.current = gameData;
  }, [gameData]);

  // Init audio
  useEffect(() => {
    audioRef.current = new DrawAndGuessAudioSynthesizer();
    return () => {
      if (audioRef.current && audioRef.current.ctx) {
        audioRef.current.ctx.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.enabled = soundEnabled;
  }, [soundEnabled]);

  // Prepare scrambled keyboard letters for guessing
  useEffect(() => {
    if (!targetWord) return;
    const wordLetters = targetWord.split('');
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const extraCount = Math.max(4, 12 - wordLetters.length);
    const extras = [];
    for (let i = 0; i < extraCount; i++) {
      extras.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
    }
    const combined = [...wordLetters, ...extras];
    // Shuffle
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    setScrambledLetters(combined.map((char, id) => ({ char, id, used: false })));
    setCurrentGuess('');
    setRevealedHints([]);
    setIsCorrectGuess(false);
  }, [targetWord, soloRoundIdx]);

  // Redraw canvas whenever strokes change or during replay
  const redrawCanvas = useCallback((activeStrokes, maxStrokeIdx = null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle paper grid texture
    ctx.strokeStyle = 'rgba(0,0,0,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_W; x += 25) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_H); ctx.stroke();
    }
    for (let y = 0; y < CANVAS_H; y += 25) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke();
    }

    const strokesToDraw = maxStrokeIdx !== null ? activeStrokes.slice(0, maxStrokeIdx) : activeStrokes;

    strokesToDraw.forEach(stroke => {
      if (!stroke.points || stroke.points.length === 0) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    });
  }, []);

  // Sync canvas redraw with strokes
  useEffect(() => {
    if (isDrawingRole) {
      redrawCanvas(strokes);
    }
  }, [strokes, isDrawingRole, redrawCanvas]);

  // Stroke-by-stroke replay animation during Guessing Role
  useEffect(() => {
    if (!isGuessingRole) return;
    const strokesToPlay = isSolo ? WORD_BANK[soloRoundIdx % WORD_BANK.length].strokes : (savedStrokes && savedStrokes.length > 0 ? savedStrokes : WORD_BANK[0].strokes);
    if (!strokesToPlay || strokesToPlay.length === 0) return;

    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx++;
      redrawCanvas(strokesToPlay, currentIdx);
      setReplayProgress(Math.min(100, Math.round((currentIdx / strokesToPlay.length) * 100)));
      if (currentIdx >= strokesToPlay.length) {
        clearInterval(interval);
      }
    }, 180);

    return () => clearInterval(interval);
  }, [isGuessingRole, isSolo, soloRoundIdx, savedStrokes, redrawCanvas]);

  // Timer countdown
  useEffect(() => {
    if (!gameStarted || roundOver) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeExpire();
          return 0;
        }
        if (prev <= 6 && audioRef.current) {
          audioRef.current.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, roundOver]);

  // Handle timer expiry
  const handleTimeExpire = useCallback(() => {
    setRoundOver(true);
    setGameStarted(false);

    if (isDrawingRole) {
      // Auto-submit Player 1 Drawing
      handleSubmitDrawing();
    } else if (isGuessingRole) {
      // Guesser failed to guess in time
      if (audioRef.current) audioRef.current.playWrong();
      if (!isSolo) {
        // Player 2 gets 0, Player 1 wins
        const p1S = Number(gameDataRef.current?.p1Score ?? 100);
        if (onSendGameMessage) {
          onSendGameMessage({
            ...gameDataRef.current,
            status: 'finished',
            phase: 'finished',
            p1Score: p1S,
            p2Score: 0,
            p1TotalScore: p1S,
            p2TotalScore: 0,
            p1FinalScore: p1S,
            p2FinalScore: 0,
            winnerId: player1?.id,
            rounds: [{ p1Score: p1S, p2Score: 0 }],
            turnPlayerId: null
          });
        }
      }
    }
  }, [isDrawingRole, isGuessingRole, isSolo, player1, onSendGameMessage]);

  // --------------------------------------------------------------------------
  // DRAWING CANVAS TOUCH & MOUSE HANDLERS (For Artist)
  // --------------------------------------------------------------------------
  const getCanvasCoords = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (clientX, clientY) => {
    if (!isDrawingRole && !isSolo) return;
    setIsDrawing(true);
    const pt = getCanvasCoords(clientX, clientY);
    const newStroke = {
      color: isEraser ? '#ffffff' : brushColor,
      size: isEraser ? brushSize * 2.5 : brushSize,
      points: [pt]
    };
    currentStrokeRef.current = newStroke;
    setStrokes(prev => [...prev, newStroke]);
    if (audioRef.current) audioRef.current.playDraw();
  };

  const handlePointerMove = (clientX, clientY) => {
    if (!isDrawing || !currentStrokeRef.current) return;
    const pt = getCanvasCoords(clientX, clientY);
    currentStrokeRef.current.points.push(pt);

    // Live draw stroke segment on canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const pts = currentStrokeRef.current.points;
        const len = pts.length;
        if (len >= 2) {
          ctx.beginPath();
          ctx.strokeStyle = currentStrokeRef.current.color;
          ctx.lineWidth = currentStrokeRef.current.size;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.moveTo(pts[len - 2].x, pts[len - 2].y);
          ctx.lineTo(pts[len - 1].x, pts[len - 1].y);
          ctx.stroke();
        }
      }
    }
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    currentStrokeRef.current = null;
  };

  const handleUndo = () => {
    setStrokes(prev => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
  };

  const handleShufflePrompt = () => {
    const available = WORD_BANK.filter(w => w.word !== currentPrompt.word);
    const next = available[Math.floor(Math.random() * available.length)];
    setCurrentPrompt(next);
    setStrokes([]);
  };

  // --------------------------------------------------------------------------
  // ARTIST SUBMIT CHALLENGE (Player 1)
  // --------------------------------------------------------------------------
  const handleSubmitDrawing = () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas ? canvas.toDataURL('image/png') : null;
    const elapsed = DRAW_TIME_LIMIT - timeLeft;
    const p1ScoreCalculated = Math.max(50, 100 - Math.floor(elapsed * 0.8) + Math.min(20, strokes.length * 2));

    setRoundOver(true);
    setGameStarted(false);

    if (onSendGameMessage) {
      onSendGameMessage({
        ...gameDataRef.current,
        status: 'invited',
        phase: 'p2_challenge',
        secretWord: currentPrompt.word,
        category: currentPrompt.category,
        drawingDataUrl: dataUrl,
        strokes,
        p1Score: p1ScoreCalculated,
        p1TotalScore: p1ScoreCalculated,
        p1FinalScore: p1ScoreCalculated,
        p2Score: null,
        p2TotalScore: 0,
        turnPlayerId: player2?.id,
        challengerId: player1?.id,
        rounds: [{ p1Score: p1ScoreCalculated, p2Score: null }]
      });
    }
  };

  // --------------------------------------------------------------------------
  // GUESSER INTERACTION (Player 2 or Solo)
  // --------------------------------------------------------------------------
  const handleLetterTap = (item) => {
    if (isCorrectGuess || roundOver) return;
    if (item.used) return;
    if (currentGuess.length >= targetWord.length) return;

    if (audioRef.current) audioRef.current.playKey();

    // Mark tile as used
    setScrambledLetters(prev => prev.map(l => l.id === item.id ? { ...l, used: true } : l));
    const nextGuess = currentGuess + item.char;
    setCurrentGuess(nextGuess);

    // Check if guess is complete
    if (nextGuess.length === targetWord.length) {
      validateGuess(nextGuess);
    }
  };

  const handleBackspace = () => {
    if (currentGuess.length === 0 || isCorrectGuess || roundOver) return;
    const charToRemove = currentGuess[currentGuess.length - 1];
    setCurrentGuess(prev => prev.slice(0, -1));

    // Free up the corresponding used letter tile
    setScrambledLetters(prev => {
      let restored = false;
      return prev.map(l => {
        if (!restored && l.used && l.char === charToRemove) {
          restored = true;
          return { ...l, used: false };
        }
        return l;
      });
    });
  };

  const handleHint = () => {
    if (isCorrectGuess || roundOver) return;
    const unrevealedIndices = [];
    for (let i = 0; i < targetWord.length; i++) {
      if (!revealedHints.includes(i)) unrevealedIndices.push(i);
    }
    if (unrevealedIndices.length === 0) return;

    const chosenIdx = unrevealedIndices[0];
    setRevealedHints(prev => [...prev, chosenIdx]);
    if (audioRef.current) audioRef.current.playKey();
  };

  const validateGuess = (guess) => {
    if (guess.toUpperCase() === targetWord) {
      // CORRECT GUESS! 🎉
      setIsCorrectGuess(true);
      if (audioRef.current) audioRef.current.playCorrect();

      const timeBonus = Math.max(20, timeLeft * 2);
      const hintPenalty = revealedHints.length * 15;
      const roundEarned = Math.max(30, 100 + timeBonus - hintPenalty);

      if (isSolo) {
        setSoloScore(prev => prev + roundEarned);
        setTimeout(() => {
          setSoloRoundIdx(prev => prev + 1);
          setTimeLeft(GUESS_TIME_LIMIT);
        }, 1500);
      } else {
        // Player 2 finished challenge!
        const p1S = Number(gameDataRef.current?.p1Score ?? 100);
        const p2S = roundEarned;
        let overallWinner = 'draw';
        if (p2S > p1S) overallWinner = player2?.id;
        else if (p1S > p2S) overallWinner = player1?.id;

        setRoundOver(true);
        if (onSendGameMessage) {
          onSendGameMessage({
            ...gameDataRef.current,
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
    } else {
      // WRONG GUESS ❌
      if (audioRef.current) audioRef.current.playWrong();
      // Clear guess after quick shake delay
      setTimeout(() => {
        setCurrentGuess('');
        setScrambledLetters(prev => prev.map(l => ({ ...l, used: false })));
      }, 500);
    }
  };

  const handleRematch = () => {
    const fresh = drawAndGuessInitialData(player1, player2);
    if (onSendGameMessage) {
      onSendGameMessage({
        ...fresh,
        status: 'active',
        phase: 'p1',
        turnPlayerId: player1?.id,
        challengerId: player1?.id
      });
    }
    setStrokes([]);
    setGameStarted(true);
    setRoundOver(false);
    setTimeLeft(DRAW_TIME_LIMIT);
  };

  // Replay strokes on canvas
  const handleReplay = () => {
    const strokesToPlay = isSolo ? WORD_BANK[soloRoundIdx % WORD_BANK.length].strokes : (savedStrokes || WORD_BANK[0].strokes);
    if (!strokesToPlay || strokesToPlay.length === 0) return;
    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx++;
      redrawCanvas(strokesToPlay, currentIdx);
      setReplayProgress(Math.min(100, Math.round((currentIdx / strokesToPlay.length) * 100)));
      if (currentIdx >= strokesToPlay.length) {
        clearInterval(interval);
      }
    }, 120);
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
          TOP STATUS BAR
         ==================================================================== */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          maxWidth: CANVAS_W,
          mb: 1.2,
          gap: 1
        }}
      >
        {/* Time Remaining Card */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: '#e0f2fe',
            border: '2px solid #7dd3fc',
            borderRadius: '10px',
            px: { xs: 1.2, sm: 2 },
            py: 0.6,
            boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
          }}
        >
          <Typography sx={{ fontWeight: 800, fontSize: { xs: '0.82rem', sm: '0.95rem' }, color: '#1e3a8a' }}>
            Time Remaining:
          </Typography>
          <Box
            sx={{
              bgcolor: '#f97316',
              color: '#ffffff',
              borderRadius: '16px',
              px: { xs: 1.4, sm: 1.8 },
              py: 0.2,
              fontWeight: 900,
              fontSize: { xs: '0.9rem', sm: '1.05rem' },
              minWidth: 36,
              textAlign: 'center'
            }}
          >
            {timeLeft}
          </Box>
        </Box>

        {/* Word Info or Score Card */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: '#fdf4ff',
            border: '2px solid #f0abfc',
            borderRadius: '10px',
            px: { xs: 1.2, sm: 2 },
            py: 0.6,
            boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
          }}
        >
          <Typography sx={{ fontWeight: 800, fontSize: { xs: '0.82rem', sm: '0.95rem' }, color: '#86198f' }}>
            {isDrawingRole ? 'Draw Prompt:' : 'Category:'}
          </Typography>
          <Chip
            label={isDrawingRole ? currentPrompt.word : targetCategory}
            size="small"
            sx={{
              bgcolor: '#ec4899',
              color: '#ffffff',
              fontWeight: 900,
              fontSize: { xs: '0.8rem', sm: '0.9rem' }
            }}
          />
        </Box>
      </Box>

      {/* ====================================================================
          CANVAS & DRAWING / REPLAY STAGE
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
          bgcolor: '#ffffff',
          cursor: isDrawingRole ? 'crosshair' : 'default',
          touchAction: isDrawingRole ? 'none' : 'manipulation'
        }}
        onPointerDown={(e) => isDrawingRole && handlePointerDown(e.clientX, e.clientY)}
        onPointerMove={(e) => isDrawingRole && handlePointerMove(e.clientX, e.clientY)}
        onPointerUp={() => isDrawingRole && handlePointerUp()}
        onPointerLeave={() => isDrawingRole && handlePointerUp()}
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

        {/* Replay Button for Guesser */}
        {isGuessingRole && (
          <Box sx={{ position: 'absolute', top: 10, right: 10, display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              onClick={handleReplay}
              startIcon={<PlayArrowIcon />}
              sx={{
                bgcolor: 'rgba(15, 23, 42, 0.85)',
                color: '#ffffff',
                border: '2px solid #000000',
                borderRadius: 3,
                fontSize: '0.75rem',
                fontWeight: 800,
                textTransform: 'none',
                '&:hover': { bgcolor: '#0f172a' }
              }}
            >
              Replay ({replayProgress}%)
            </Button>
          </Box>
        )}

        {/* Sound & Help Buttons */}
        <Box sx={{ position: 'absolute', bottom: 10, right: 10, display: 'flex', gap: 1, zIndex: 10 }}>
          <Tooltip title={soundEnabled ? 'Mute' : 'Unmute'}>
            <IconButton
              size="small"
              onClick={() => setSoundEnabled(!soundEnabled)}
              sx={{ bgcolor: 'rgba(255,255,255,0.85)', color: '#000', border: '2px solid #000' }}
            >
              {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Tooltip title="How to Play">
            <IconButton
              size="small"
              onClick={() => setHelpOpen(true)}
              sx={{ bgcolor: 'rgba(255,255,255,0.85)', color: '#000', border: '2px solid #000' }}
            >
              <HelpOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Start Game Overlay for Player 1 */}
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
                color: '#facc15',
                textShadow: '0 4px 0 #000000',
                textAlign: 'center',
                fontSize: { xs: '1.6rem', sm: '2.2rem' }
              }}
            >
              🎨 DRAW & GUESS!
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: '#ffffff',
                textAlign: 'center',
                fontWeight: 700,
                maxWidth: 360,
                fontSize: { xs: '0.85rem', sm: '1rem' }
              }}
            >
              {isDrawingRole
                ? `You are the Artist! Draw "${currentPrompt.word}" on the canvas before time runs out!`
                : `Challenge from ${player1?.username || 'Player 1'}! Guess what was drawn!`}
            </Typography>

            <Button
              variant="contained"
              onClick={() => {
                setGameStarted(true);
                setTimeLeft(isDrawingRole ? DRAW_TIME_LIMIT : GUESS_TIME_LIMIT);
              }}
              sx={{
                py: 1.2,
                px: 4.5,
                borderRadius: 4,
                fontWeight: 900,
                fontSize: '1.1rem',
                background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                color: '#ffffff',
                border: '3px solid #000000',
                boxShadow: '0 6px 0 #000000',
                '&:hover': { background: 'linear-gradient(135deg, #db2777 0%, #be185d 100%)' }
              }}
            >
              🎮 START GAME!
            </Button>
          </Box>
        )}

        {/* Round Over / Game Over Overlay */}
        {roundOver && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(5px)',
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
                fontSize: { xs: '1.8rem', sm: '2.4rem' }
              }}
            >
              {isCorrectGuess ? 'CORRECT! 🎉' : "TIME'S UP! ⏰"}
            </Typography>

            <Box
              sx={{
                bgcolor: 'rgba(255,255,255,0.95)',
                border: '3px solid #000000',
                borderRadius: 3,
                p: 2,
                textAlign: 'center',
                boxShadow: '0 6px 0 #000000',
                minWidth: 260
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 800, color: '#64748b' }}>
                SECRET WORD
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 900, color: '#ec4899', my: 0.5 }}>
                {targetWord}
              </Typography>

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
              {!isSolo && (
                <Button
                  variant="contained"
                  onClick={handleRematch}
                  sx={{
                    py: 1,
                    px: 3,
                    borderRadius: 3,
                    fontWeight: 900,
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: '#ffffff',
                    border: '3px solid #000000',
                    boxShadow: '0 5px 0 #000000'
                  }}
                >
                  ⚔️ Rematch
                </Button>
              )}

              {isSolo && (
                <Button
                  variant="contained"
                  onClick={() => {
                    setRoundOver(false);
                    setGameStarted(true);
                    setTimeLeft(GUESS_TIME_LIMIT);
                    setSoloRoundIdx(prev => prev + 1);
                  }}
                  sx={{
                    py: 1,
                    px: 3,
                    borderRadius: 3,
                    fontWeight: 900,
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: '#ffffff',
                    border: '3px solid #000000',
                    boxShadow: '0 5px 0 #000000'
                  }}
                >
                  🔄 Play Again
                </Button>
              )}
            </Box>
          </Box>
        )}
      </Box>

      {/* ====================================================================
          ARTIST TOOLBAR (When user is drawing)
         ==================================================================== */}
      {isDrawingRole && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            width: '100%',
            maxWidth: CANVAS_W,
            mt: 1.5,
            p: 1.5,
            bgcolor: '#f8fafc',
            border: '2px solid #000000',
            borderRadius: 3,
            boxShadow: '0 4px 0 #000000'
          }}
        >
          {/* Colors & Eraser row */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap', alignItems: 'center' }}>
              {PALETTE.map(c => (
                <Box
                  key={c}
                  onClick={() => { setBrushColor(c); setIsEraser(false); }}
                  sx={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    bgcolor: c,
                    border: brushColor === c && !isEraser ? '3px solid #000000' : '2px solid #cbd5e1',
                    transform: brushColor === c && !isEraser ? 'scale(1.2)' : 'none',
                    cursor: 'pointer',
                    transition: 'transform 0.1s ease'
                  }}
                />
              ))}
            </Box>

            <Box sx={{ display: 'flex', gap: 0.8 }}>
              <Button
                size="small"
                variant={isEraser ? 'contained' : 'outlined'}
                onClick={() => setIsEraser(!isEraser)}
                sx={{
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  bgcolor: isEraser ? '#ec4899' : 'transparent',
                  color: isEraser ? '#fff' : '#000',
                  border: '2px solid #000'
                }}
              >
                🧹 Eraser
              </Button>

              <IconButton size="small" onClick={handleUndo} sx={{ border: '2px solid #000' }}>
                <UndoIcon fontSize="small" />
              </IconButton>

              <IconButton size="small" onClick={handleClear} sx={{ border: '2px solid #000', color: '#ef4444' }}>
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          {/* Action Row: Brush Sizes + Shuffle + Submit */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 0.5 }}>
            <Box sx={{ display: 'flex', gap: 0.6 }}>
              {BRUSH_SIZES.map(b => (
                <Button
                  key={b.size}
                  size="small"
                  variant={brushSize === b.size && !isEraser ? 'contained' : 'outlined'}
                  onClick={() => { setBrushSize(b.size); setIsEraser(false); }}
                  sx={{
                    px: 1,
                    py: 0.2,
                    minWidth: 42,
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    textTransform: 'none',
                    border: '2px solid #000'
                  }}
                >
                  {b.label}
                </Button>
              ))}
            </Box>

            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                onClick={handleShufflePrompt}
                startIcon={<ShuffleIcon />}
                sx={{
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  border: '2px solid #000',
                  color: '#000'
                }}
              >
                Shuffle
              </Button>

              <Button
                size="small"
                variant="contained"
                onClick={handleSubmitDrawing}
                startIcon={<CheckCircleIcon />}
                sx={{
                  fontWeight: 900,
                  fontSize: '0.8rem',
                  textTransform: 'none',
                  background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                  color: '#ffffff',
                  border: '2px solid #000000',
                  boxShadow: '0 3px 0 #000000'
                }}
              >
                Submit Challenge 🚀
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* ====================================================================
          GUESSER INTERFACE (Letter blanks & Scrambled letter keyboard)
         ==================================================================== */}
      {isGuessingRole && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.5,
            width: '100%',
            maxWidth: CANVAS_W,
            mt: 1.5,
            p: 1.5,
            bgcolor: '#fdf4ff',
            border: '2px solid #000000',
            borderRadius: 3,
            boxShadow: '0 4px 0 #000000'
          }}
        >
          {/* Word Blanks */}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', my: 0.5 }}>
            {targetWord.split('').map((char, idx) => {
              const guessedChar = currentGuess[idx];
              const isHinted = revealedHints.includes(idx);
              const displayChar = isHinted ? char : (guessedChar || '');

              return (
                <Box
                  key={idx}
                  sx={{
                    width: { xs: 34, sm: 42 },
                    height: { xs: 40, sm: 48 },
                    borderRadius: 2,
                    bgcolor: displayChar ? '#ffffff' : '#f1f5f9',
                    border: '3px solid #000000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: { xs: '1.2rem', sm: '1.5rem' },
                    fontWeight: 900,
                    color: isHinted ? '#f59e0b' : '#000000',
                    boxShadow: '0 3px 0 #000000'
                  }}
                >
                  {displayChar}
                </Box>
              );
            })}
          </Box>

          {/* Letter Tiles Keyboard */}
          <Box sx={{ display: 'flex', gap: 0.8, justifyContent: 'center', flexWrap: 'wrap', maxWidth: 420 }}>
            {scrambledLetters.map(item => (
              <Box
                key={item.id}
                onClick={() => handleLetterTap(item)}
                sx={{
                  width: { xs: 34, sm: 40 },
                  height: { xs: 36, sm: 42 },
                  borderRadius: 2,
                  bgcolor: item.used ? '#cbd5e1' : '#ffffff',
                  color: item.used ? '#94a3b8' : '#000000',
                  border: '2px solid #000000',
                  boxShadow: item.used ? 'none' : '0 3px 0 #000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: { xs: '1rem', sm: '1.2rem' },
                  cursor: item.used ? 'default' : 'pointer',
                  transform: item.used ? 'none' : 'translateY(0)',
                  '&:hover': {
                    transform: item.used ? 'none' : 'translateY(-2px)'
                  },
                  transition: 'transform 0.1s ease'
                }}
              >
                {item.char}
              </Box>
            ))}
          </Box>

          {/* Guess Actions: Hint & Backspace */}
          <Box sx={{ display: 'flex', gap: 1.5, width: '100%', justifyContent: 'center', mt: 0.5 }}>
            <Button
              size="small"
              variant="outlined"
              onClick={handleHint}
              startIcon={<LightbulbIcon />}
              sx={{
                borderRadius: 2.5,
                fontWeight: 800,
                textTransform: 'none',
                border: '2px solid #000000',
                color: '#854d0e',
                bgcolor: '#fef3c7'
              }}
            >
              Hint 💡 (-15 pts)
            </Button>

            <Button
              size="small"
              variant="contained"
              onClick={handleBackspace}
              sx={{
                borderRadius: 2.5,
                fontWeight: 800,
                textTransform: 'none',
                bgcolor: '#f43f5e',
                color: '#ffffff',
                border: '2px solid #000000',
                boxShadow: '0 3px 0 #000000',
                '&:hover': { bgcolor: '#e11d48' }
              }}
            >
              ⌫ Delete
            </Button>
          </Box>
        </Box>
      )}

      {/* ====================================================================
          HOW TO PLAY MODAL
         ==================================================================== */}
      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        PaperProps={{
          sx: { borderRadius: 4, border: '3px solid #000000', boxShadow: '0 12px 0 #000000', p: 1 }
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 900,
            fontFamily: '"Fredoka One", "Arial Black", sans-serif',
            textAlign: 'center',
            color: '#ec4899'
          }}
        >
          How to Play Draw & Guess 🎨
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🎨</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Artist Round:</b> Draw the secret word within 60 seconds using the colors and brush sizes, then click Submit Challenge!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>💡</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Guesser Round:</b> Watch the drawing replay stroke-by-stroke. Tap the letter tiles to guess the secret word before time expires!
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '1.4rem' }}>🏆</Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                <b>Scoring & Victory:</b> Faster guesses earn bonus speed points! Player with the highest round score wins the match!
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default DrawAndGuessGame;
