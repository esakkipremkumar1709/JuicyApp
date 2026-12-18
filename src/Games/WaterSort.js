import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import UndoIcon from '@mui/icons-material/Undo';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';

// ============================================================================
//  WATER SORT PUZZLE - 3 LEVEL, 2-PLAYER COLOR SORTING ARCADE
//  - 3 levels: Easy (7 tubes) -> Medium (9 tubes) -> Hard (12 tubes)
//  - Colors are randomly picked from a big palette + randomly shuffled,
//    but SEEDED (puzzleSeed) so both players get the SAME puzzle.
//  - Every generated puzzle is checked with a solver (always solvable).
//  - Hints (3 per level), undo, restart level, valid-move highlights,
//    sealed-tube glow, no-moves-left detection.
//  - Score = sum of 3 level scores. Player 2 must beat Player 1's total.
// ============================================================================

const TUBE_CAPACITY = 4;

export const LEVELS = [
  { id: 1, name: 'Easy',   colors: 5,  empty: 2, cols: 4, tubeW: 44, tubeH: 140, gap: 16, base: 300 },
  { id: 2, name: 'Medium', colors: 7,  empty: 2, cols: 5, tubeW: 38, tubeH: 132, gap: 12, base: 500 },
  { id: 3, name: 'Hard',   colors: 10, empty: 2, cols: 6, tubeW: 32, tubeH: 124, gap: 8,  base: 700 }
];

const MAX_HINTS_PER_LEVEL = 3;

// Big palette - each level randomly picks from these
export const LIQUID_COLORS = {
  orange: { bg: '#f97316', top: '#fb923c', name: 'Orange' },
  red:    { bg: '#ef4444', top: '#f87171', name: 'Red' },
  blue:   { bg: '#2563eb', top: '#60a5fa', name: 'Blue' },
  green:  { bg: '#059669', top: '#34d399', name: 'Green' },
  purple: { bg: '#a855f7', top: '#c084fc', name: 'Purple' },
  yellow: { bg: '#facc15', top: '#fde047', name: 'Yellow' },
  pink:   { bg: '#ec4899', top: '#f472b6', name: 'Pink' },
  cyan:   { bg: '#06b6d4', top: '#22d3ee', name: 'Cyan' },
  lime:   { bg: '#a3e635', top: '#d9f99d', name: 'Lime' },
  brown:  { bg: '#92400e', top: '#b45309', name: 'Brown' },
  gray:   { bg: '#94a3b8', top: '#cbd5e1', name: 'Gray' }
};

// ---------------------------------------------------------------------------
//  Seeded random + puzzle helpers
// ---------------------------------------------------------------------------
const mulberry32 = (seed) => {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffle = (arr, rnd) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const newSeed = () => Math.floor(Math.random() * 1e9) + 1;

const isTubeComplete = (tube) =>
  tube.length === TUBE_CAPACITY && tube.every((c) => c === tube[0]);

// Check if the puzzle is completely solved
const checkPuzzleSolved = (tubes) =>
  tubes.every((tube) => tube.length === 0 || isTubeComplete(tube));

const canPour = (from, to) => {
  if (!from || !to || from.length === 0) return false;
  if (to.length >= TUBE_CAPACITY) return false;
  if (to.length === 0) return true;
  return to[to.length - 1] === from[from.length - 1];
};

// Pure move: pours the top contiguous block of `from` into `to`
const applyMove = (tubes, fromIdx, toIdx) => {
  const next = tubes.map((t) => [...t]);
  const from = next[fromIdx];
  const to = next[toIdx];
  const color = from[from.length - 1];
  let block = 0;
  for (let i = from.length - 1; i >= 0 && from[i] === color; i--) block++;
  const amount = Math.min(block, TUBE_CAPACITY - to.length);
  const moved = from.splice(from.length - amount, amount);
  to.push(...moved);
  return next;
};

const getMoves = (tubes) => {
  const toColored = [];
  const toEmpty = [];
  for (let f = 0; f < tubes.length; f++) {
    const from = tubes[f];
    if (from.length === 0) continue;
    const fromUniform = from.every((c) => c === from[0]);
    for (let t = 0; t < tubes.length; t++) {
      if (t === f || !canPour(from, tubes[t])) continue;
      if (tubes[t].length === 0) {
        if (fromUniform) continue; // pointless: moving a uniform tube to empty
        toEmpty.push({ from: f, to: t });
      } else {
        toColored.push({ from: f, to: t });
      }
    }
  }
  return [...toColored, ...toEmpty]; // prefer stacking on same color first
};

const tubesKey = (tubes) => tubes.map((t) => t.join(',')).sort().join('|');

// DFS solver with node cap. Returns array of moves, or null if not found.
const solveTubes = (start, maxNodes = 8000) => {
  const visited = new Set();
  let nodes = 0;
  const dfs = (tubes) => {
    if (checkPuzzleSolved(tubes)) return [];
    if (++nodes > maxNodes) return null;
    const key = tubesKey(tubes);
    if (visited.has(key)) return null;
    visited.add(key);
    const moves = getMoves(tubes);
    for (const m of moves) {
      const res = dfs(applyMove(tubes, m.from, m.to));
      if (res) return [m, ...res];
      if (nodes > maxNodes) return null;
    }
    return null;
  };
  return dfs(start);
};

// Generate a randomized, always-solvable puzzle for a level (deterministic per seed)
export const generateTubes = (levelIdx, seed = 1) => {
  const cfg = LEVELS[levelIdx] || LEVELS[0];
  let last = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    const rnd = mulberry32(seed * 7919 + levelIdx * 104729 + attempt * 1299709);
    const keys = shuffle(Object.keys(LIQUID_COLORS), rnd).slice(0, cfg.colors);
    const pool = shuffle(keys.flatMap((k) => Array(TUBE_CAPACITY).fill(k)), rnd);
    const tubes = [];
    for (let i = 0; i < cfg.colors; i++) {
      tubes.push(pool.slice(i * TUBE_CAPACITY, (i + 1) * TUBE_CAPACITY));
    }
    for (let i = 0; i < cfg.empty; i++) tubes.push([]);
    last = tubes;
    if (tubes.some(isTubeComplete)) continue; // don't start with a sorted tube
    if (solveTubes(tubes, 8000)) return tubes;
  }
  return last;
};

// Kept for backward compatibility with older imports
export const getInitialTubes = (levelIdx = 0, seed = 1) => generateTubes(levelIdx, seed);

const calculateLevelScore = (levelIdx, r) =>
  Math.max(50, LEVELS[levelIdx].base - r.moves * 8 - r.time * 2 - r.hints * 40);

// --- Web Audio Synthesizer for Water Sort Liquids ---
class WaterSortAudioSynthesizer {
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

  playPourStream() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.linearRampToValueAtTime(780, t + 0.18);
      osc.frequency.linearRampToValueAtTime(520, t + 0.35);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    } catch (e) {}
  }

  playTubeTap() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    } catch (e) {}
  }

  playTubeComplete() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const notes = [587.33, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        const st = this.ctx.currentTime + i * 0.08;
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.18, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.25);
        osc.start(st);
        osc.stop(st + 0.25);
      });
    } catch (e) {}
  }

  playVictory() {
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
        const st = this.ctx.currentTime + i * 0.1;
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.2, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + 0.3);
        osc.start(st);
        osc.stop(st + 0.3);
      });
    } catch (e) {}
  }
}

export const WaterSortGame = ({ gameData, userId, onSendGameMessage, isDarkTheme, soloMode = false, onScoreUpdate }) => {
  const {
    player1,
    player2,
    phase = 'p1_sorting', // 'p1_sorting' | 'p2_challenge' | 'p2_sorting' | 'finished'
    p1Score = null,
    p1Moves = null,
    p1Time = null,
    p2Score = null,
    p2Moves = null,
    p2Time = null,
    winnerId = null,
    status = 'active',
    puzzleSeed = 1
  } = gameData;

  const isP1 = userId === player1?.id;
  const isP2 = userId === player2?.id;
  const oppName = isP1 ? player2?.username : player1?.username;

  // Determines if current user is the one solving right now
  const amICurrentSolver =
    (phase === 'p1_sorting' && isP1) ||
    (phase === 'p2_sorting' && isP2);

  // ---------------- Local game state ----------------
  const [runSeed, setRunSeed] = useState(puzzleSeed);
  const [levelIdx, setLevelIdx] = useState(0);
  const [tubes, setTubes] = useState(() => generateTubes(0, puzzleSeed));
  const [selectedTube, setSelectedTube] = useState(null);
  const [pouringInfo, setPouringInfo] = useState(null); // { fromIdx, toIdx, color }
  const [history, setHistory] = useState([]);
  const [moveCount, setMoveCount] = useState(0); // moves in current level
  const [timerSeconds, setTimerSeconds] = useState(0); // seconds in current level
  const [levelResults, setLevelResults] = useState([]); // [{ moves, time, hints }]
  const [levelHints, setLevelHints] = useState(0);
  const [hint, setHint] = useState(null); // { from, to }
  const [hintMsg, setHintMsg] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const level = LEVELS[levelIdx];
  const levelDone = levelResults.length === levelIdx + 1;
  const isSolved = levelResults.length === LEVELS.length;

  const totalMoves = useMemo(() => levelResults.reduce((s, r) => s + r.moves, 0), [levelResults]);
  const totalTime = useMemo(() => levelResults.reduce((s, r) => s + r.time, 0), [levelResults]);
  const totalScore = useMemo(
    () => levelResults.reduce((s, r, i) => s + calculateLevelScore(i, r), 0),
    [levelResults]
  );

  // Broadcast live solo score to parent hub without affecting 2-player mode
  useEffect(() => {
    if (!soloMode) return;
    if (onScoreUpdate && typeof onScoreUpdate === 'function') {
      onScoreUpdate(totalScore);
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score: totalScore } }));
    }
  }, [soloMode, totalScore, onScoreUpdate]);

  const audioRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const pourTimeoutRef = useRef(null);
  const startTubesRef = useRef(tubes); // board at the start of the current level
  const stateRef = useRef({});
  stateRef.current = { tubes, moveCount, timerSeconds, levelResults, levelHints };

  useEffect(() => {
    audioRef.current = new WaterSortAudioSynthesizer();
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (pourTimeoutRef.current) clearTimeout(pourTimeoutRef.current);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (audioRef.current) audioRef.current.enabled = next;
  };

  // Timer loop while solving (paused between levels)
  useEffect(() => {
    if (amICurrentSolver && !isSolved && !levelDone) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds((s) => s + 1);
      }, 1000);
    } else if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [amICurrentSolver, isSolved, levelDone]);

  // ---------------- Run / level control ----------------
  const resetRun = (seed) => {
    if (pourTimeoutRef.current) clearTimeout(pourTimeoutRef.current);
    const t = generateTubes(0, seed);
    startTubesRef.current = t;
    setRunSeed(seed);
    setLevelIdx(0);
    setTubes(t);
    setLevelResults([]);
    setMoveCount(0);
    setTimerSeconds(0);
    setLevelHints(0);
    setHistory([]);
    setSelectedTube(null);
    setPouringInfo(null);
    setHint(null);
    setHintMsg('');
  };

  // New seed from the server (rematch / new challenge) -> reset the whole run
  useEffect(() => {
    if (puzzleSeed !== runSeed) resetRun(puzzleSeed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzleSeed]);

  const handleNextLevel = () => {
    if (!levelDone || isSolved) return;
    const next = levelIdx + 1;
    const t = generateTubes(next, runSeed);
    startTubesRef.current = t;
    setLevelIdx(next);
    setTubes(t);
    setMoveCount(0);
    setTimerSeconds(0);
    setLevelHints(0);
    setHistory([]);
    setSelectedTube(null);
    setPouringInfo(null);
    setHint(null);
    setHintMsg('');
    if (audioRef.current) audioRef.current.playTubeTap();
  };

  // Restart current level (timer keeps running)
  const handleRestart = () => {
    if (pouringInfo || levelDone || isSolved) return;
    setTubes(startTubesRef.current.map((t) => [...t]));
    setSelectedTube(null);
    setHistory([]);
    setMoveCount(0);
    setHint(null);
    setHintMsg('');
    if (audioRef.current) audioRef.current.playTubeTap();
  };

  // Undo move
  const handleUndo = () => {
    if (history.length === 0 || isSolved || levelDone || pouringInfo) return;
    const prev = history[history.length - 1];
    setTubes(prev);
    setHistory((h) => h.slice(0, h.length - 1));
    setSelectedTube(null);
    setHint(null);
    setHintMsg('');
    setMoveCount((m) => Math.max(0, m - 1));
    if (audioRef.current) audioRef.current.playTubeTap();
  };

  // Hint: ask solver for next best move
  const handleHint = () => {
    if (!amICurrentSolver || isSolved || levelDone || pouringInfo) return;
    if (levelHints >= MAX_HINTS_PER_LEVEL) return;
    const path = solveTubes(tubes, 30000);
    if (path && path.length > 0) {
      setHint(path[0]);
      setHintMsg('');
      setLevelHints((h) => h + 1);
      setSelectedTube(null);
      if (audioRef.current) audioRef.current.playTubeTap();
    } else {
      setHint(null);
      setHintMsg('No hint found - try Undo or Restart');
    }
  };

  // Start pouring animation + apply move
  const startPour = (fromIdx, toIdx) => {
    const fromTube = tubes[fromIdx];
    const topColor = fromTube[fromTube.length - 1];

    setHistory((prev) => [...prev, tubes.map((t) => [...t])]);
    setPouringInfo({ fromIdx, toIdx, color: topColor });
    if (audioRef.current) audioRef.current.playPourStream();

    pourTimeoutRef.current = setTimeout(() => {
      const s = stateRef.current;
      const next = applyMove(s.tubes, fromIdx, toIdx);
      const newMoves = s.moveCount + 1;

      setTubes(next);
      setMoveCount(newMoves);
      setSelectedTube(null);
      setPouringInfo(null);

      if (isTubeComplete(next[toIdx]) && audioRef.current) audioRef.current.playTubeComplete();

      if (checkPuzzleSolved(next)) {
        setLevelResults([
          ...s.levelResults,
          { moves: newMoves, time: s.timerSeconds, hints: s.levelHints }
        ]);
        if (audioRef.current) audioRef.current.playVictory();
      }
    }, 350);
  };

  // Handle clicking on a tube
  const handleTubeClick = (tubeIdx) => {
    if (!amICurrentSolver || isSolved || levelDone || pouringInfo) return;
    setHint(null);
    setHintMsg('');

    if (selectedTube === null) {
      if (tubes[tubeIdx].length === 0) return; // can't pick empty tube
      setSelectedTube(tubeIdx);
      if (audioRef.current) audioRef.current.playTubeTap();
      return;
    }

    if (selectedTube === tubeIdx) {
      setSelectedTube(null);
      return;
    }

    if (canPour(tubes[selectedTube], tubes[tubeIdx])) {
      startPour(selectedTube, tubeIdx);
    } else if (tubes[tubeIdx].length > 0) {
      setSelectedTube(tubeIdx);
      if (audioRef.current) audioRef.current.playTubeTap();
    } else {
      setSelectedTube(null);
    }
  };

  // No-moves-left detection
  const noMovesLeft = useMemo(
    () => !levelDone && !isSolved && getMoves(tubes).length === 0,
    [tubes, levelDone, isSolved]
  );

  // ---------------- Multiplayer submit ----------------
  const handlePlayer1Submit = () => {
    onSendGameMessage({
      ...gameData,
      puzzleSeed: runSeed,
      status: 'invited',
      phase: 'p2_challenge',
      p1Score: totalScore,
      p1Moves: totalMoves,
      p1Time: totalTime,
      turnPlayerId: player2?.id
    });
  };

  const handlePlayer2Submit = () => {
    const p1S = p1Score || 0;
    const p2S = totalScore;

    let finalWinner = 'draw';
    if (p1S > p2S) finalWinner = player1?.id;
    else if (p2S > p1S) finalWinner = player2?.id;

    onSendGameMessage({
      ...gameData,
      status: 'finished',
      phase: 'finished',
      p2Score: p2S,
      p2Moves: totalMoves,
      p2Time: totalTime,
      winnerId: finalWinner
    });
  };

  // Auto-submit when all 3 levels are done (solo mode for P1, or Player 2)
  useEffect(() => {
    if (soloMode && isP1 && phase === 'p1_sorting' && isSolved && onSendGameMessage) {
      const autoTimer = setTimeout(() => {
        onSendGameMessage({
          ...gameData,
          status: 'finished',
          p1Score: totalScore,
          score: totalScore,
          p1Moves: totalMoves,
          p1Time: totalTime
        });
      }, 700);
      return () => clearTimeout(autoTimer);
    }
    if (isP2 && phase === 'p2_sorting' && isSolved) {
      const autoTimer = setTimeout(() => {
        handlePlayer2Submit();
      }, 2500);
      return () => clearTimeout(autoTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soloMode, isP1, isP2, phase, isSolved, totalMoves, totalTime, totalScore]);

  // Rematch (new random puzzle for both players)
  const handleRematch = () => {
    const seed = newSeed();
    onSendGameMessage({
      ...gameData,
      puzzleSeed: seed,
      status: 'active',
      phase: 'p1_sorting',
      p1Score: null,
      p1Moves: null,
      p1Time: null,
      p2Score: null,
      p2Moves: null,
      p2Time: null,
      winnerId: null,
      turnPlayerId: player1?.id
    });
    resetRun(seed);
  };

  const lastResult = levelResults[levelIdx];
  const lastLevelScore = lastResult ? calculateLevelScore(levelIdx, lastResult) : 0;
  const hintsLeft = MAX_HINTS_PER_LEVEL - levelHints;

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%',
      maxWidth: 360,
      userSelect: 'none',
      position: 'relative',
      p: 1,
      '@keyframes pourFlow': {
        '0%': { transform: 'scaleY(0)', transformOrigin: 'top' },
        '100%': { transform: 'scaleY(1)', transformOrigin: 'top' }
      },
      '@keyframes hintPulse': {
        '0%, 100%': { opacity: 1 },
        '50%': { opacity: 0.45 }
      }
    }}>
      {/* 1. TOP HEADER & HUD BAR */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        mb: 1,
        px: 0.5
      }}>
        {/* Moves & Timer Badges */}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip
            size="small"
            label={`Moves: ${moveCount}`}
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.75rem',
              border: '1px solid rgba(255,255,255,0.15)'
            }}
          />
          <Chip
            size="small"
            label={`⏱️ ${timerSeconds}s`}
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              color: '#00f2fe',
              fontWeight: 800,
              fontSize: '0.75rem',
              border: '1px solid rgba(0, 242, 254, 0.3)'
            }}
          />
        </Box>

        {/* Controls: Hint, Undo, Restart, Sound */}
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
          <IconButton
            size="small"
            onClick={handleHint}
            disabled={!amICurrentSolver || isSolved || levelDone || hintsLeft <= 0}
            sx={{ color: '#facc15', bgcolor: 'rgba(255,255,255,0.08)', p: 0.5, '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
          >
            <LightbulbOutlinedIcon sx={{ fontSize: 18 }} />
            <Typography component="span" sx={{ fontSize: 11, fontWeight: 900, ml: 0.2 }}>
              {hintsLeft}
            </Typography>
          </IconButton>
          <IconButton
            size="small"
            onClick={handleUndo}
            disabled={history.length === 0 || isSolved || levelDone || !amICurrentSolver}
            sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.08)', p: 0.5, '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
          >
            <UndoIcon sx={{ fontSize: 18 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={handleRestart}
            disabled={isSolved || levelDone || !amICurrentSolver}
            sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.08)', p: 0.5, '&.Mui-disabled': { color: 'rgba(255,255,255,0.25)' } }}
          >
            <RestartAltIcon sx={{ fontSize: 18 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={toggleSound}
            sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.08)', p: 0.5 }}
          >
            {soundEnabled ? <VolumeUpIcon sx={{ fontSize: 18 }} /> : <VolumeOffIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        </Box>
      </Box>

      {/* LEVEL PROGRESS */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        mb: 1.2,
        px: 0.5
      }}>
        <Box sx={{ display: 'flex', gap: 0.7 }}>
          {LEVELS.map((lv, i) => {
            const done = levelResults.length > i;
            const current = i === levelIdx && !isSolved;
            return (
              <Box
                key={lv.id}
                sx={{
                  minWidth: 30,
                  px: 0.9,
                  py: 0.2,
                  borderRadius: 2,
                  textAlign: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 900,
                  color: done ? '#052e1b' : (current ? '#001a1d' : 'rgba(255,255,255,0.4)'),
                  bgcolor: done ? '#22c55e' : (current ? '#00f2fe' : 'rgba(255,255,255,0.08)'),
                  border: '1px solid rgba(255,255,255,0.12)'
                }}
              >
                {done ? '✓' : `L${lv.id}`}
              </Box>
            );
          })}
        </Box>
        <Typography sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem', fontWeight: 700 }}>
          Level {levelIdx + 1}: {level.name} • {tubes.length} tubes
        </Typography>
      </Box>

      {/* Target to beat badge for Player 2 */}
      {phase === 'p2_sorting' && p1Score !== null && (
        <Box sx={{
          width: '100%',
          py: 0.6,
          px: 1.5,
          mb: 1.5,
          borderRadius: 2,
          bgcolor: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          textAlign: 'center'
        }}>
          <Typography sx={{ color: '#f87171', fontWeight: 800, fontSize: '0.8rem' }}>
            TARGET TO BEAT: {p1Moves} MOVES ({p1Time}s) • {p1Score} PTS
          </Typography>
        </Box>
      )}

      {/* 2. MAIN TEST TUBE PUZZLE ARENA */}
      <Box sx={{
        width: '100%',
        minHeight: 280,
        bgcolor: '#121418',
        borderRadius: 3.5,
        border: '1.5px solid rgba(255,255,255,0.12)',
        boxShadow: '0 12px 36px rgba(0,0,0,0.6)',
        p: 2,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
      }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${level.cols}, ${level.tubeW}px)`,
          justifyContent: 'center',
          columnGap: `${level.gap}px`,
          rowGap: '30px',
          alignItems: 'end',
          width: '100%',
          position: 'relative',
          pt: 2,
          pb: 1
        }}>
          {tubes.map((tube, idx) => {
            const isSelected = selectedTube === idx;
            const isPouringSource = pouringInfo && pouringInfo.fromIdx === idx;
            const isPouringTarget = pouringInfo && pouringInfo.toIdx === idx;
            const isHintFrom = hint && hint.from === idx;
            const isHintTo = hint && hint.to === idx;
            const isComplete = isTubeComplete(tube);
            const completeColor = isComplete ? (LIQUID_COLORS[tube[0]] || {}).bg : null;
            const isValidTarget =
              selectedTube !== null &&
              selectedTube !== idx &&
              !pouringInfo &&
              canPour(tubes[selectedTube], tube);

            // Tilt angle toward target
            let tiltTransform = 'none';
            if (isPouringSource) {
              const diff = pouringInfo.toIdx - pouringInfo.fromIdx;
              const angle = diff > 0 ? 60 : -60;
              tiltTransform = `translateY(-30px) rotate(${angle}deg)`;
            } else if (isSelected) {
              tiltTransform = 'translateY(-16px)';
            }

            let borderColor = 'rgba(255, 255, 255, 0.45)';
            let glow = 'inset 0 0 10px rgba(255,255,255,0.06)';
            if (isComplete) {
              borderColor = completeColor;
              glow = `0 0 14px ${completeColor}99, inset 0 0 10px rgba(255,255,255,0.06)`;
            }
            if (isValidTarget) {
              borderColor = 'rgba(74, 222, 128, 0.9)';
              glow = '0 0 10px rgba(74, 222, 128, 0.4)';
            }
            if (isHintFrom) {
              borderColor = '#facc15';
              glow = '0 0 14px rgba(250, 204, 21, 0.6)';
            }
            if (isSelected) {
              borderColor = '#00f2fe';
              glow = '0 0 16px rgba(0, 242, 254, 0.5)';
            }

            return (
              <Box
                key={idx}
                onClick={() => handleTubeClick(idx)}
                sx={{
                  position: 'relative',
                  width: level.tubeW,
                  height: level.tubeH,
                  cursor: amICurrentSolver && !isSolved && !levelDone ? 'pointer' : 'default',
                  transform: tiltTransform,
                  transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  zIndex: isPouringSource ? 20 : (isSelected ? 10 : 1),
                  outline: isHintTo ? '2px dashed #facc15' : 'none',
                  outlineOffset: 4,
                  borderRadius: `0 0 ${level.tubeW / 2}px ${level.tubeW / 2}px`,
                  animation: isHintFrom || isHintTo ? 'hintPulse 0.9s ease-in-out infinite' : 'none'
                }}
              >
                {/* Pouring stream falling into the target tube */}
                {isPouringTarget && (
                  <Box sx={{
                    position: 'absolute',
                    top: -34,
                    left: '50%',
                    ml: '-2px',
                    width: 4,
                    height: 44,
                    bgcolor: LIQUID_COLORS[pouringInfo.color]?.bg || '#f97316',
                    boxShadow: `0 0 8px ${LIQUID_COLORS[pouringInfo.color]?.bg || '#f97316'}`,
                    borderRadius: 2,
                    zIndex: 30,
                    pointerEvents: 'none',
                    animation: 'pourFlow 0.35s ease-out'
                  }} />
                )}

                {/* Glass Test Tube Body with rounded bottom */}
                <Box sx={{
                  width: '100%',
                  height: '100%',
                  border: `${isSelected ? 2 : 1.5}px solid ${borderColor}`,
                  borderTop: 'none',
                  borderRadius: `0 0 ${level.tubeW / 2}px ${level.tubeW / 2}px`,
                  bgcolor: 'rgba(255, 255, 255, 0.04)',
                  backdropFilter: 'blur(4px)',
                  boxShadow: glow,
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  overflow: 'hidden',
                  transition: 'box-shadow 0.25s ease, border-color 0.25s ease'
                }}>
                  {/* Glass Top Rim / Lip */}
                  <Box sx={{
                    position: 'absolute',
                    top: 0,
                    left: -2,
                    right: -2,
                    height: 4,
                    border: `1.5px solid ${isComplete ? completeColor : 'rgba(255,255,255,0.6)'}`,
                    borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.2)'
                  }} />

                  {/* Glass Highlight Sheen along left side */}
                  <Box sx={{
                    position: 'absolute',
                    top: 8,
                    bottom: 12,
                    left: 4,
                    width: 3,
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: 2,
                    zIndex: 5,
                    pointerEvents: 'none'
                  }} />

                  {/* Liquid Segments (Bottom to Top) */}
                  {tube.map((colorKey, segIdx) => {
                    const colorData = LIQUID_COLORS[colorKey] || { bg: '#3b82f6', top: '#60a5fa' };
                    const isTopSegment = segIdx === tube.length - 1;

                    return (
                      <Box
                        key={segIdx}
                        sx={{
                          width: '100%',
                          height: `${100 / TUBE_CAPACITY}%`,
                          bgcolor: colorData.bg,
                          borderTop: isTopSegment ? `2px solid ${colorData.top}` : '1px solid rgba(0,0,0,0.15)',
                          position: 'relative',
                          transition: 'height 0.2s ease',
                          boxShadow: 'inset 0 0 8px rgba(0,0,0,0.2)'
                        }}
                      >
                        {/* Meniscus wave curve for top of liquid layer */}
                        {isTopSegment && (
                          <Box sx={{
                            position: 'absolute',
                            top: -2,
                            left: 0,
                            right: 0,
                            height: 4,
                            bgcolor: colorData.top,
                            borderRadius: '50%'
                          }} />
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            );
          })}
        </Box>

        {hintMsg && (
          <Typography sx={{ color: '#facc15', fontSize: '0.75rem', fontWeight: 700, mt: 1 }}>
            {hintMsg}
          </Typography>
        )}
      </Box>

      {/* NO MOVES LEFT */}
      {amICurrentSolver && noMovesLeft && !pouringInfo && (
        <Box sx={{
          mt: 2,
          p: 1.5,
          borderRadius: 3,
          bgcolor: 'rgba(239, 68, 68, 0.15)',
          border: '1.5px solid rgba(239, 68, 68, 0.4)',
          width: '100%',
          textAlign: 'center'
        }}>
          <Typography sx={{ fontWeight: 900, color: '#f87171' }}>😵 No moves left!</Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)' }}>
            Use Undo or Restart to try again.
          </Typography>
        </Box>
      )}

      {/* 3a. LEVEL COMPLETE BANNER */}
      {amICurrentSolver && levelDone && !isSolved && lastResult && (
        <Box sx={{
          mt: 2,
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(0, 242, 254, 0.1)',
          border: '1.5px solid rgba(0, 242, 254, 0.4)',
          width: '100%',
          textAlign: 'center'
        }}>
          <Typography variant="h6" sx={{ fontWeight: 900, color: '#00f2fe', mb: 0.5 }}>
            ✅ Level {levelIdx + 1} Complete!
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 1.5 }}>
            <b>{lastResult.moves} moves</b> in {lastResult.time}s
            {lastResult.hints > 0 ? ` • ${lastResult.hints} hint${lastResult.hints > 1 ? 's' : ''}` : ''}
            {' '}• <b>+{lastLevelScore} pts</b>
          </Typography>
          <Button
            variant="contained"
            onClick={handleNextLevel}
            sx={{
              py: 1,
              px: 3,
              borderRadius: 2.5,
              fontWeight: 900,
              background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
              color: '#000',
              boxShadow: '0 4px 15px rgba(0, 242, 254, 0.4)'
            }}
          >
            ▶ Next: {LEVELS[levelIdx + 1].name} ({LEVELS[levelIdx + 1].colors + LEVELS[levelIdx + 1].empty} tubes)
          </Button>
        </Box>
      )}

      {/* 3b. ALL LEVELS SOLVED BANNER / SUBMIT BUTTONS */}
      {amICurrentSolver && isSolved && (
        <Box sx={{
          mt: 2,
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(16, 185, 129, 0.15)',
          border: '1.5px solid rgba(16, 185, 129, 0.4)',
          width: '100%',
          textAlign: 'center'
        }}>
          <Typography variant="h6" sx={{ fontWeight: 900, color: '#10b981', mb: 0.5 }}>
            🎉 ALL 3 LEVELS SOLVED!
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 0.5 }}>
            Total <b>{totalMoves} moves</b> ({totalTime}s) • Score: <b>{totalScore} pts</b>
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)', display: 'block', mb: 1.5 }}>
            {levelResults.map((r, i) => `L${i + 1}: ${calculateLevelScore(i, r)}`).join('  |  ')}
          </Typography>

          {isP1 && phase === 'p1_sorting' && (
            <Button
              variant="contained"
              onClick={soloMode ? () => resetRun(newSeed()) : handlePlayer1Submit}
              sx={{
                py: 1,
                px: 3,
                borderRadius: 2.5,
                fontWeight: 900,
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#fff',
                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
              }}
            >
              {soloMode ? '🔄 Play Again!' : `🚀 Challenge ${player2?.username}!`}
            </Button>
          )}

          {isP2 && phase === 'p2_sorting' && (
            <Button
              variant="contained"
              onClick={handlePlayer2Submit}
              sx={{
                py: 1,
                px: 3,
                borderRadius: 2.5,
                fontWeight: 900,
                background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
                color: '#000',
                boxShadow: '0 4px 15px rgba(0, 242, 254, 0.4)'
              }}
            >
              🏆 View Match Results!
            </Button>
          )}
        </Box>
      )}

      {/* WAITING SCREEN: When Player 1 has set score and is waiting for Player 2 */}
      {!amICurrentSolver && phase !== 'finished' && (
        <Box sx={{
          mt: 2,
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid rgba(255,255,255,0.15)',
          width: '100%',
          textAlign: 'center'
        }}>
          <Typography sx={{ fontSize: 32 }}>⏳</Typography>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#fff', mt: 0.5 }}>
            {phase === 'p2_challenge'
              ? `Challenge Sent to ${player2?.username}!`
              : `${player2?.username} is Solving the Tubes!`
            }
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block', mt: 0.5 }}>
            You solved all 3 levels in {p1Moves} moves ({p1Time}s). Waiting for them to complete!
          </Typography>
        </Box>
      )}

      {/* FINISHED SCREEN: Winner & Loser Announcement */}
      {phase === 'finished' && (
        <Box sx={{
          mt: 2,
          p: 2,
          borderRadius: 3,
          bgcolor: 'rgba(10, 15, 30, 0.95)',
          border: '1.5px solid rgba(255,255,255,0.15)',
          width: '100%',
          textAlign: 'center'
        }}>
          <Typography sx={{ fontSize: 36 }}>
            {winnerId === 'draw' ? '🤝' : (winnerId === userId ? '🏆' : '👑')}
          </Typography>
          <Typography variant="h6" sx={{
            fontWeight: 900,
            color: winnerId === 'draw' ? '#f59e0b' : (winnerId === userId ? '#22c55e' : '#00f2fe')
          }}>
            {winnerId === 'draw'
              ? "It's a Tie!"
              : (winnerId === userId ? 'YOU WON THE SORT! 🎉' : `${oppName} WON! 🏆`)
            }
          </Typography>

          <Box sx={{
            display: 'flex',
            justifyContent: 'space-around',
            my: 1.5,
            p: 1.2,
            borderRadius: 2,
            bgcolor: 'rgba(255,255,255,0.06)'
          }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#2563eb', fontWeight: 800 }}>
                {player1?.username} {winnerId === player1?.id ? '🏆 WIN' : (winnerId === 'draw' ? '🤝' : '💔 LOSE')}
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#fff' }}>
                {p1Moves} moves ({p1Time}s)
              </Typography>
              <Typography variant="caption" sx={{ color: '#fbbf24', fontWeight: 700 }}>
                {p1Score} pts
              </Typography>
            </Box>

            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', alignSelf: 'center' }}>VS</Typography>

            <Box>
              <Typography variant="caption" sx={{ color: '#00f2fe', fontWeight: 800 }}>
                {player2?.username} {winnerId === player2?.id ? '🏆 WIN' : (winnerId === 'draw' ? '🤝' : '💔 LOSE')}
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 900, color: '#fff' }}>
                {p2Moves} moves ({p2Time}s)
              </Typography>
              <Typography variant="caption" sx={{ color: '#fbbf24', fontWeight: 700 }}>
                {p2Score} pts
              </Typography>
            </Box>
          </Box>

          <Button
            variant="contained"
            onClick={handleRematch}
            sx={{
              py: 0.8,
              px: 3,
              borderRadius: 2,
              fontWeight: 900,
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#fff'
            }}
          >
            🔄 Play Again!
          </Button>
        </Box>
      )}
    </Box>
  );
};

// Initial Data Generator for WaterSort (random seed -> random colors/layout)
export const waterSortInitialData = (player1, player2) => ({
  gameType: 'watersort',
  status: 'active',
  phase: 'p1_sorting',
  player1,
  player2,
  p1Score: null,
  p1Moves: null,
  p1Time: null,
  p2Score: null,
  p2Moves: null,
  p2Time: null,
  winnerId: null,
  puzzleSeed: newSeed(),
  turnPlayerId: player1?.id
});