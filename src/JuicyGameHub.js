import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box, Typography, IconButton, Avatar, Tooltip, Dialog, Chip, Button,
  Menu, MenuItem, ListItemIcon, ListItemText, Divider
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import LooksOneIcon from '@mui/icons-material/LooksOne';
import LooksTwoIcon from '@mui/icons-material/LooksTwo';
import Looks3Icon from '@mui/icons-material/Looks3';
import ReplayIcon from '@mui/icons-material/Replay';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import RefreshIcon from '@mui/icons-material/Refresh';
import { API_BASE_URL } from './config/apiConfig';
import { useSocket } from './context/socketContext';
import logoImage from './logo/juicee2.png';

import highstrikerImg from './gameimgs/highstriker.png';
import fallingboxesImg from './gameimgs/fallingboxes.png';
import fruitcuttingImg from './gameimgs/fruitcutting.png';
import fluffyjumpImg from './gameimgs/fluffyjump.png';
import coffeepongImg from './gameimgs/coffeepong.png';
import miniarcheryImg from './gameimgs/miniarchery.png';
import bowlingImg from './gameimgs/bowling.png';
import minigolfImg from './gameimgs/minigolf.png';
import carraceImg from './gameimgs/carrace.png';
import watersortImg from './gameimgs/watersort.png';
import wordsearchImg from './gameimgs/wordsearch.png';
import spacebattleImg from './gameimgs/spacebattle.png';
import chickenjumpImg from './gameimgs/chickenjump.png';
import whackamoleImg from './gameimgs/whackamole.png';
import drawandguessImg from './gameimgs/drawandguess.png';
import challengedrawImg from './gameimgs/challengedraw.png';
import templerunImg from './gameimgs/templerun.png';
import tinyfishingImg from './gameimgs/tiny-fishing-logo.jpeg';
import tetriesImg from './gameimgs/tetries.png';

import { HighStrikerGame, highStrikerInitialData } from './Games/HighStriker';
import { FallingBoxesGame, fallingBoxesInitialData } from './Games/FallingBoxes';
import { FruitCuttingGame, fruitCuttingInitialData } from './Games/FruitCutting';
import { FluffyJumpGame, fluffyJumpInitialData } from './Games/FluffyJump';
import { CoffeePongGame, beerPongInitialData } from './Games/Coffee Pong';
import { MiniArcheryGame, miniArcheryInitialData } from './Games/Mini Archery';
import { PogoBowlingGame, pogoBowlingInitialData } from './Games/PogoBowling';
import { MiniGolfGame, miniGolfInitialData } from './Games/Mini Golf';
import { CarRaceGame, carRaceInitialData } from './Games/CarRace';
import { WaterSortGame, waterSortInitialData } from './Games/WaterSort';
import { WordGame, wordGameInitialData } from './Games/WordGame';
import { SpaceBattleGame, spaceBattleInitialData } from './Games/SpaceBattle';
import { JumpChickenGame, jumpChickenInitialData } from './Games/jumpChicken';
import { WhackAMoleGame, whackAMoleInitialData } from './Games/whack_a_mole';
import { DrawAndGuessGame, drawAndGuessInitialData } from './Games/Draw & Guess';
import { ChallengeDrawGame, challengeDrawInitialData } from './Games/ChallengeDraw';
import { TempleRunGame, templeRunInitialData } from './Games/Temple_run';
import TinyFishing, { tinyFishingInitialData } from './Games/tinyFishing';
import { TetriesGame, tetriesInitialData } from './Games/Tetries';
import { WhoKnowsWhomGame, whoKnowsWhomInitialData } from './Games/Who_Knows_Whom';

const SOLO_GAMES = [
  { id: 'highstriker', label: 'High Striker', image: highstrikerImg, color: '#f97316', emoji: '🔨', Component: HighStrikerGame, initialData: highStrikerInitialData },
  { id: 'fallingboxes', label: 'Falling Boxes', image: fallingboxesImg, color: '#f59e0b', emoji: '📦', Component: FallingBoxesGame, initialData: fallingBoxesInitialData },
  { id: 'fruitcutting', label: 'Fruit Cutter', image: fruitcuttingImg, color: '#f43f5e', emoji: '🍉', Component: FruitCuttingGame, initialData: fruitCuttingInitialData },
  { id: 'fluffyjump', label: 'Fluffy Jump', image: fluffyjumpImg, color: '#10b981', emoji: '🐰', Component: FluffyJumpGame, initialData: fluffyJumpInitialData },
  { id: 'beerpong', label: 'Coffee Pong', image: coffeepongImg, color: '#3b82f6', emoji: '☕', Component: CoffeePongGame, initialData: beerPongInitialData },
  { id: 'miniarchery', label: 'Mini Archery', image: miniarcheryImg, color: '#14b8a6', emoji: '🏹', Component: MiniArcheryGame, initialData: miniArcheryInitialData },
  { id: 'pogobowling', label: 'Pogo Bowling', image: bowlingImg, color: '#ec4899', emoji: '🎳', Component: PogoBowlingGame, initialData: pogoBowlingInitialData },
  { id: 'minigolf', label: 'Mini Golf', image: minigolfImg, color: '#22c55e', emoji: '⛳', Component: MiniGolfGame, initialData: miniGolfInitialData },
  { id: 'carrace', label: 'Car Race', image: carraceImg, color: '#0ea5e9', emoji: '🏎', Component: CarRaceGame, initialData: carRaceInitialData },
  { id: 'watersort', label: 'Water Sort', image: watersortImg, color: '#fb923c', emoji: '💧', Component: WaterSortGame, initialData: waterSortInitialData },
  { id: 'wordgame', label: 'Word Search', image: wordsearchImg, color: '#06b6d4', emoji: '🔤', Component: WordGame, initialData: wordGameInitialData },
  { id: 'spacebattle', label: 'Space Battle', image: spacebattleImg, color: '#8b5cf6', emoji: '🚀', Component: SpaceBattleGame, initialData: spaceBattleInitialData },
  { id: 'jumpchicken', label: 'Chicken Jump', image: chickenjumpImg, color: '#eab308', emoji: '🐔', Component: JumpChickenGame, initialData: jumpChickenInitialData },
  { id: 'whackamole', label: 'Whack A Mole', image: whackamoleImg, color: '#84cc16', emoji: '🔨', Component: WhackAMoleGame, initialData: whackAMoleInitialData },
  { id: 'drawandguess', label: 'Draw & Guess', image: drawandguessImg, color: '#ec4899', emoji: '🎨', Component: DrawAndGuessGame, initialData: drawAndGuessInitialData },
  { id: 'challengedraw', label: 'One Line Draw', image: challengedrawImg, color: '#06b6d4', emoji: '✏️', Component: ChallengeDrawGame, initialData: challengeDrawInitialData },
  { id: 'templerun', label: 'Temple Run', image: templerunImg, color: '#f59e0b', emoji: '🏃‍♂️', Component: TempleRunGame, initialData: templeRunInitialData },
  { id: 'tinyfishing', label: 'Tiny Fishing', image: tinyfishingImg, color: '#38bdf8', emoji: '🎣', Component: TinyFishing, initialData: tinyFishingInitialData },
  { id: 'tetries', label: 'Tetris', image: tetriesImg, color: '#a855f7', emoji: '🧱', Component: TetriesGame, initialData: tetriesInitialData },
];

const LS_SCORES_KEY = 'juicy_solo_scores';
const LS_GLOBAL_KEY = 'juicy_global_leaderboard';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

// ================= 7-Day Synchronized Expiration Engine =================
// Both MongoDB (TTL index) and localStorage use exact 7 days (604,800,000 ms)
const loadSoloScores = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_SCORES_KEY) || '{}');
    const now = Date.now();
    const result = {};
    let hasExpired = false;

    Object.entries(raw).forEach(([gId, val]) => {
      if (typeof val === 'number') {
        result[gId] = val;
      } else if (val && typeof val.score === 'number') {
        const isAlive = (now - (val.timestamp || now)) < SEVEN_DAYS_MS;
        if (isAlive) {
          result[gId] = val.score;
        } else {
          hasExpired = true; // Score has passed 7 days - marked for deletion!
        }
      }
    });

    // If any score expired past 7 days, purge it from localStorage immediately
    if (hasExpired) {
      const cleaned = {};
      Object.entries(raw).forEach(([gId, val]) => {
        if (val && typeof val.score === 'number' && (now - (val.timestamp || now)) < SEVEN_DAYS_MS) {
          cleaned[gId] = val;
        }
      });
      localStorage.setItem(LS_SCORES_KEY, JSON.stringify(cleaned));
    }

    return result;
  } catch {
    return {};
  }
};

const saveSoloScores = (scoresObj) => {
  try {
    const now = Date.now();
    const toSave = {};
    Object.entries(scoresObj).forEach(([gId, val]) => {
      const s = typeof val === 'number' ? val : val?.score;
      toSave[gId] = { score: s, timestamp: now };
    });
    localStorage.setItem(LS_SCORES_KEY, JSON.stringify(toSave));
  } catch { }
};

const loadGlobalBoard = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_GLOBAL_KEY) || '{}');
    const now = Date.now();
    let hasExpired = false;
    const cleaned = {};

    Object.entries(raw).forEach(([gameId, entries]) => {
      if (Array.isArray(entries)) {
        // Auto-purge any scores older than 7 days from localStorage (matching MongoDB TTL)
        const validEntries = entries.filter(e => {
          const entryTime = e.timestamp || e.createdAt || now;
          const isAlive = (now - entryTime) < SEVEN_DAYS_MS;
          if (!isAlive) hasExpired = true;
          return isAlive;
        }).map(e => ({
          ...e,
          timestamp: e.timestamp || e.createdAt || now
        }));
        cleaned[gameId] = validEntries;
      }
    });

    // Write back cleaned board so expired entries are deleted from localStorage
    if (hasExpired) {
      saveGlobalBoard(cleaned);
    }
    return cleaned;
  } catch {
    return {};
  }
};

const saveGlobalBoard = (b) => {
  try {
    localStorage.setItem(LS_GLOBAL_KEY, JSON.stringify(b));
  } catch { }
};

const pendingScorePosts = new Map();

const postScoreToBackend = (gameId, userId, username, profilePic, score) => {
  const uid = userId ? String(userId) : '';
  if (!uid || uid === 'guest' || uid === 'solo_guest' || !(Number(score) > 0)) {
    return Promise.resolve(null);
  }

  const numericScore = Number(score);
  const key = `${gameId}:${uid}`;

  const reqPromise = fetch(`${API_BASE_URL}/api/games/score`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      gameId,
      userId: uid,
      username: username || 'You',
      profilePic: profilePic || '',
      score: numericScore
    })
  })
    .then(async (res) => {
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status} ${errText}`);
      }
      return res.json();
    })
    .then((data) => {
      if (data?.success) {
        const currentBoard = loadGlobalBoard();
        if (currentBoard[gameId]) {
          const entry = currentBoard[gameId].find((e) => String(e.userId) === uid);
          if (entry && entry.score <= Math.max(numericScore, Number(data.bestScore || 0))) {
            if (data.timestamp) entry.timestamp = data.timestamp;
            if (typeof data.bestScore === 'number' && data.bestScore > entry.score) {
              entry.score = data.bestScore;
            }
            entry.syncedToDb = true;
            saveGlobalBoard(currentBoard);
          }
        }
      }
      return data;
    })
    .catch((err) => {
      console.warn('Database score save note:', err?.message);
      return null;
    })
    .finally(() => {
      if (pendingScorePosts.get(key) === reqPromise) {
        pendingScorePosts.delete(key);
      }
    });

  pendingScorePosts.set(key, reqPromise);
  return reqPromise;
};

// Syncs remote MongoDB database leaderboard with localStorage and purges expired items on both
export const syncGlobalBoardWithDB = async (userId) => {
  try {
    if (pendingScorePosts.size > 0) {
      await Promise.allSettled(Array.from(pendingScorePosts.values()));
    }

    const resolvedUid = userId || (typeof window !== 'undefined' ? localStorage.getItem('userId') : null);
    const uidStr = resolvedUid ? String(resolvedUid) : null;

    const res = await fetch(`${API_BASE_URL}/api/games/leaderboard`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.success || !data.leaderboard) return null;

    const dbLeaderboard = data.leaderboard;
    const now = Date.now();
    const localBoard = loadGlobalBoard();
    const mergedBoard = {};
    const unsyncedToPush = [];

    SOLO_GAMES.forEach(g => {
      const gId = g.id;
      const dbEntries = Array.isArray(dbLeaderboard[gId]) ? dbLeaderboard[gId] : [];
      const localEntries = Array.isArray(localBoard[gId]) ? localBoard[gId] : [];

      const userMap = {};
      const dbScoreByUser = {};

      // 1. Process DB entries (keep highest per user in case of duplicate rows)
      dbEntries.forEach(e => {
        const t = e.timestamp || now;
        const entryUid = String(e.userId);
        if ((now - t) < SEVEN_DAYS_MS) {
          if (dbScoreByUser[entryUid] === undefined || e.score > dbScoreByUser[entryUid]) {
            dbScoreByUser[entryUid] = e.score;
            userMap[entryUid] = { ...e, userId: entryUid, timestamp: t, syncedToDb: true };
          }
        }
      });

      // 2. Process local entries (keep only active <= 7 days)
      localEntries.forEach(e => {
        const t = e.timestamp || now;
        const entryUid = String(e.userId);
        if ((now - t) < SEVEN_DAYS_MS) {
          const dbScore = dbScoreByUser[entryUid];
          if (dbScore === undefined || e.score > dbScore) {
            userMap[entryUid] = { ...e, userId: entryUid, timestamp: t, syncedToDb: false };
            if (uidStr && uidStr !== 'guest' && uidStr !== 'solo_guest' && entryUid === uidStr) {
              unsyncedToPush.push({
                gameId: gId,
                userId: uidStr,
                username: e.username,
                profilePic: e.profilePic,
                score: e.score
              });
            }
          }
        }
      });

      mergedBoard[gId] = Object.values(userMap)
        .sort((a, b) => b.score - a.score)
        .slice(0, 50);
    });

    // Save cleaned merged board to localStorage (all expired items removed)
    saveGlobalBoard(mergedBoard);

    // Push any local-only or higher local scores for the current user to backend
    if (unsyncedToPush.length > 0) {
      await Promise.allSettled(
        unsyncedToPush.map(item =>
          postScoreToBackend(item.gameId, item.userId, item.username, item.profilePic, item.score)
        )
      );
    }

    const latestBoard = loadGlobalBoard();

    // Sync my best scores to local storage as well
    if (uidStr && uidStr !== 'guest' && uidStr !== 'solo_guest') {
      const currentSolo = loadSoloScores();
      let changed = false;
      SOLO_GAMES.forEach(g => {
        const myEntry = latestBoard[g.id]?.find(e => String(e.userId) === uidStr);
        if (myEntry && myEntry.score > (currentSolo[g.id] || 0)) {
          currentSolo[g.id] = myEntry.score;
          changed = true;
        }
      });
      if (changed) {
        saveSoloScores(currentSolo);
      }
    }

    return latestBoard;
  } catch (err) {
    console.warn('Leaderboard DB sync note:', err?.message);
    return null;
  }
};

// Delete score from BOTH Database and LocalStorage simultaneously
export const deleteScoreBoth = async (gameId, userId) => {
  const resolvedUid = userId || (typeof window !== 'undefined' ? localStorage.getItem('userId') : null);
  const uidStr = resolvedUid ? String(resolvedUid) : '';

  try {
    // 1. Delete from LocalStorage immediately
    const solo = JSON.parse(localStorage.getItem(LS_SCORES_KEY) || '{}');
    if (gameId && gameId !== 'all') {
      delete solo[gameId];
    } else {
      localStorage.removeItem(LS_SCORES_KEY);
    }
    localStorage.setItem(LS_SCORES_KEY, JSON.stringify(solo));

    const board = loadGlobalBoard();
    if (gameId && gameId !== 'all') {
      if (board[gameId]) {
        board[gameId] = board[gameId].filter(e => String(e.userId) !== uidStr);
      }
    } else {
      Object.keys(board).forEach(k => {
        board[k] = board[k].filter(e => String(e.userId) !== uidStr);
      });
    }
    saveGlobalBoard(board);
  } catch (e) {
    console.warn('Local score delete error:', e);
  }

  // 2. Delete from Database simultaneously
  if (uidStr && uidStr !== 'guest' && uidStr !== 'solo_guest') {
    try {
      await fetch(`${API_BASE_URL}/api/games/score`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, userId: uidStr })
      });
    } catch (e) {
      console.warn('Database score delete error:', e);
    }
  }
};

// Records score to LocalStorage AND MongoDB Database with synchronized 7-day TTL expiration
const recordGlobalScore = (gameId, userId, username, profilePic, score) => {
  const uid = userId ? String(userId) : 'guest';
  const board = loadGlobalBoard();
  if (!board[gameId]) board[gameId] = [];
  const now = Date.now();
  const idx = board[gameId].findIndex(e => String(e.userId) === uid);

  let scoreToSync = score;
  let shouldSyncToBackend = false;

  if (idx >= 0) {
    if (score > board[gameId][idx].score) {
      board[gameId][idx] = {
        ...board[gameId][idx],
        score,
        username,
        profilePic,
        timestamp: now,
        syncedToDb: false
      };
      shouldSyncToBackend = true;
    } else {
      board[gameId][idx] = {
        ...board[gameId][idx],
        username,
        profilePic
      };
      if (!board[gameId][idx].syncedToDb) {
        scoreToSync = board[gameId][idx].score;
        shouldSyncToBackend = true;
      }
    }
  } else {
    board[gameId].push({
      userId: uid,
      username,
      profilePic,
      score,
      timestamp: now,
      syncedToDb: false
    });
    shouldSyncToBackend = true;
  }

  board[gameId].sort((a, b) => b.score - a.score);
  board[gameId] = board[gameId].slice(0, 50);
  saveGlobalBoard(board);

  // Record to MongoDB Database (same 7-day TTL expiration)
  if (shouldSyncToBackend && uid && uid !== 'guest' && uid !== 'solo_guest') {
    postScoreToBackend(gameId, uid, username, profilePic, scoreToSync);
  }

  return board;
};

const formatRemainingTime = (timestamp) => {
  if (!timestamp) return '7d left';
  const elapsed = Date.now() - timestamp;
  const remainingMs = Math.max(0, SEVEN_DAYS_MS - elapsed);
  const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
  if (remainingHours >= 24) {
    const days = Math.ceil(remainingHours / 24);
    return `${days}d left`;
  }
  const hours = Math.max(1, remainingHours);
  return `${hours}h left`;
};

// ================= Overall (all-games) leaderboard =================
// Overall score = sum of each user's best score across every game (7-day window).
const DARK_GOLD_ROW = 'linear-gradient(135deg,#2b1203 0%,#5e3f08 50%,#2b1203 100%)';
const DARK_GOLD_ME = 'linear-gradient(135deg,#5c4306 0%,#a67c00 50%,#4a3305 100%)';
const DARK_GOLD_TOP = 'linear-gradient(135deg,#8a6508 0%,#D4AF37 38%,#FFE98A 55%,#B8860B 100%)';
const DARK_GOLD_BAR = 'linear-gradient(135deg,#1f0505 0%,#5e3f08 55%,#B8860B 100%)';
const OVERALL_ID = 'overall';
const OVERALL_META = { id: OVERALL_ID, label: 'Overall (All Games)', emoji: '🏆', color: '#FFB300', image: logoImage };

const buildOverallBoard = (board) => {
  const users = {};
  SOLO_GAMES.forEach((g) => {
    (Array.isArray(board?.[g.id]) ? board[g.id] : []).forEach((e) => {
      if (!e || !e.userId || !(e.score > 0)) return;
      const u = users[e.userId] || (users[e.userId] = { userId: e.userId, username: e.username, profilePic: e.profilePic, score: 0, games: 0, bestGame: '', bestScore: 0, timestamp: 0 });
      u.score += e.score;
      u.games += 1;
      if (e.score >= u.bestScore) { u.bestScore = e.score; u.bestGame = g.label; }
      u.username = e.username || u.username;
      u.profilePic = e.profilePic || u.profilePic;
      u.timestamp = Math.max(u.timestamp, e.timestamp || 0);
    });
  });
  return Object.values(users).sort((a, b) => b.score - a.score || b.games - a.games).slice(0, 50);
};

const getBoardFor = (board, gameId) => (gameId === OVERALL_ID ? buildOverallBoard(board) : (board?.[gameId] || []));

// ================= Juicy App Theme Tokens =================
// Reads the same CSS variables App.js sets from the saved app theme
// (--primary-color, --primary-gradient, --primary-rgb, --background-color ...)
// so the Arcade always matches whatever theme the user picked in Settings.
const PRIMARY = 'var(--primary-color, #ff2d6c)';
const PRIMARY_GRADIENT = 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))';
const primaryA = (a) => `rgba(var(--primary-rgb, 255, 45, 108), ${a})`;

// 🎄 Christmas palette helpers (only used when the Christmas theme is active)
const GOLD_BG = 'linear-gradient(135deg, #FFE98A 0%, #FFD700 45%, #D4AF37 100%)';
const GOLD_BTN_SX = {
  background: GOLD_BG,
  color: '#8B1E1E',
  border: '1.5px solid rgba(255, 244, 170, 0.9)',
  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.55)',
  '&:hover': {
    background: 'linear-gradient(135deg, #FFF0A8 0%, #FFE04D 45%, #E0B93A 100%)',
    boxShadow: '0 5px 14px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.6)'
  }
};

const getHubTheme = (isDark, isChristmas = false) => ({
  isDark: isChristmas ? false : isDark,
  isChristmas,
  primary: PRIMARY,
  gradient: isChristmas ? 'linear-gradient(135deg, #C8102E 0%, #8B1E1E 100%)' : PRIMARY_GRADIENT,
  bg: isChristmas ? 'radial-gradient(circle at 20% 15%, #C41E1E 0%, #8C1010 60%, #6B0D0D 100%)' : (isDark ? '#120f17' : 'var(--background-color, #fff7f9)'),
  surface: isChristmas ? '#FFF9EE' : (isDark ? 'rgba(255,255,255,0.06)' : '#ffffff'),
  surfaceHover: isChristmas ? '#FFF1CC' : (isDark ? 'rgba(255,255,255,0.1)' : primaryA(0.06)),
  border: isChristmas ? 'rgba(212, 175, 55, 0.55)' : (isDark ? 'rgba(255,255,255,0.1)' : primaryA(0.16)),
  text: isChristmas ? '#3a1a1a' : (isDark ? '#ffffff' : 'var(--text-color, #2b1f26)'),
  muted: isChristmas ? 'rgba(58,26,26,0.62)' : (isDark ? 'rgba(255,255,255,0.55)' : 'rgba(43,31,38,0.6)'),
  chipBg: isDark ? 'rgba(255,255,255,0.08)' : primaryA(0.08),
  shadow: isChristmas ? '0 8px 22px -8px rgba(0,0,0,0.45)' : (isDark ? '0 8px 24px -10px rgba(0,0,0,0.6)' : `0 8px 22px -10px ${primaryA(0.35)}`),
  iconBtnBg: isDark ? 'rgba(255,255,255,0.1)' : '#ffffff',
  // Text/accents that sit directly on the page background (not inside a card)
  onBg: isChristmas ? '#FFF3D6' : (isDark ? '#ffffff' : 'var(--text-color, #2b1f26)'),
  onBgMuted: isChristmas ? 'rgba(255,243,214,0.8)' : (isDark ? 'rgba(255,255,255,0.55)' : 'rgba(43,31,38,0.6)'),
  accentOnBg: isChristmas ? '#FFD700' : PRIMARY,
  titleGradient: isChristmas ? GOLD_BG : PRIMARY_GRADIENT,
  menuBg: isChristmas ? '#FFF9EE' : null,
  goldBtnSx: isChristmas ? GOLD_BTN_SX : {},
});

// Animated falling snow for the Christmas theme (visual only, no logic)
const SNOW_GLYPHS = ['❄', '✦', '❅', '✧', '❆', '✦', '❄', '✧', '❅', '❆', '✦', '❄', '❅', '✧', '❆', '❄', '✦', '❅', '❆', '✧', '❄', '❅', '✦', '❆'];
const SNOW_FLAKES = SNOW_GLYPHS.map((glyph, i) => ({
  glyph,
  left: (i * 37 + 5) % 96,
  size: 10 + ((i * 7) % 5) * 3,
  duration: 11 + ((i * 5) % 9),
  delay: -((i * 13) % 17),
  sway: 14 + ((i * 11) % 28),
  opacity: 0.16 + ((i * 3) % 5) * 0.05,
  spin: i % 2 === 0 ? 360 : -360,
}));

const ChristmasSnowfall = React.memo(({ zIndex = 0 }) => (
  <Box
    aria-hidden="true"
    sx={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex,
      '@keyframes xmasSnowFall': {
        '0%':   { transform: 'translate3d(0, -8vh, 0) rotate(0deg)' },
        '25%':  { transform: 'translate3d(var(--sway), 28vh, 0) rotate(calc(var(--spin) * 0.25))' },
        '50%':  { transform: 'translate3d(calc(var(--sway) * -0.6), 58vh, 0) rotate(calc(var(--spin) * 0.5))' },
        '75%':  { transform: 'translate3d(var(--sway), 88vh, 0) rotate(calc(var(--spin) * 0.75))' },
        '100%': { transform: 'translate3d(0, 112vh, 0) rotate(var(--spin))' },
      },
      '& .xmas-flake': {
        position: 'absolute',
        top: 0,
        color: '#fff',
        userSelect: 'none',
        willChange: 'transform',
        animationName: 'xmasSnowFall',
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      },
      '@media (prefers-reduced-motion: reduce)': {
        '& .xmas-flake': { animation: 'none', transform: 'translateY(30vh)' },
      },
    }}
  >
    {SNOW_FLAKES.map((f, i) => (
      <Box
        key={i}
        component="span"
        className="xmas-flake"
        sx={{
          left: `${f.left}%`,
          fontSize: `${f.size}px`,
          opacity: f.opacity,
          animationDuration: `${f.duration}s`,
          animationDelay: `${f.delay}s`,
          '--sway': `${f.sway}px`,
          '--spin': `${f.spin}deg`,
        }}
      >
        {f.glyph}
      </Box>
    ))}
  </Box>
));

// Responsive content width: full on phones, centred column on tablets/desktop
const CONTENT_MAX_WIDTH = { xs: '100%', sm: 720, md: 980, lg: 1160 };
const SAFE_TOP = 'env(safe-area-inset-top, 0px)';
const SAFE_BOTTOM = 'env(safe-area-inset-bottom, 0px)';
const reduceMotion = { '@media (prefers-reduced-motion: reduce)': { animation: 'none !important', transition: 'none !important' } };

// Themed 3-dot menu (mobile). zIndex is above the full-screen Dialog (1400).
const HubMenu = ({ anchorEl, onClose, t, items }) => (
  <Menu
    anchorEl={anchorEl}
    open={Boolean(anchorEl)}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
    sx={{ zIndex: 1500 }}
    PaperProps={{
      sx: {
        mt: 0.8, minWidth: 210, borderRadius: '16px',
        background: t.menuBg || (t.isDark ? '#1e1a26' : '#ffffff'),
        color: t.isDark ? '#fff' : '#2b1f26',
        border: `1px solid ${t.border}`,
        boxShadow: `0 14px 34px -8px ${primaryA(0.4)}`
      }
    }}
    MenuListProps={{ sx: { py: 0.6 } }}
  >
    {items.map((it, i) => it.divider ? (
      <Divider key={`d${i}`} sx={{ borderColor: t.border, my: 0.4 }} />
    ) : (
      <MenuItem
        key={it.label}
        onClick={() => { onClose(); it.onClick(); }}
        sx={{ py: 1.1, px: 2, gap: 0.5, '&:hover': { background: t.surfaceHover } }}
      >
        <ListItemIcon sx={{ minWidth: 34, color: PRIMARY }}>{it.icon}</ListItemIcon>
        <ListItemText primary={it.label} primaryTypographyProps={{ fontWeight: 700, fontSize: '0.9rem' }} />
      </MenuItem>
    ))}
  </Menu>
);

// 🥇🥈🥉 Rank skins for the Christmas leaderboard (1st gold, 2nd silver, 3rd bronze; others use the normal row colour)
const RANK_SKINS = [
  { bg: 'linear-gradient(135deg,#8a6508 0%,#D4AF37 38%,#FFE98A 55%,#B8860B 100%)', border: '#FFE98A', avatar: '#FFD700', text: '#2a1500', sub: 'rgba(42,21,0,0.75)', medal: '#5a3a00',
    glow: '0 8px 22px -6px rgba(255,215,0,0.75), inset 0 1px 0 rgba(255,255,255,0.5)',
    chipBg: 'linear-gradient(135deg,#1f0505 0%,#5a1010 100%)', chipBorder: '#2a1500', chipScore: '#FFE98A', chipPts: '#FFD700' },
  { bg: 'linear-gradient(135deg,#6b7280 0%,#C0C0C0 38%,#F7F7F7 55%,#9aa0a6 100%)', border: '#F2F2F2', avatar: '#F5F5F5', text: '#1b1f24', sub: 'rgba(27,31,36,0.72)', medal: '#2b3138',
    glow: '0 8px 22px -6px rgba(200,200,210,0.7), inset 0 1px 0 rgba(255,255,255,0.55)',
    chipBg: 'linear-gradient(135deg,#1c2128 0%,#3b4450 100%)', chipBorder: '#1b1f24', chipScore: '#F2F2F2', chipPts: '#C0C0C0' },
  { bg: 'linear-gradient(135deg,#6b3410 0%,#CD7F32 38%,#F0B27A 55%,#A0522D 100%)', border: '#E8A86B', avatar: '#E8A86B', text: '#2b1305', sub: 'rgba(43,19,5,0.75)', medal: '#4a2208',
    glow: '0 8px 22px -6px rgba(205,127,50,0.7), inset 0 1px 0 rgba(255,225,190,0.45)',
    chipBg: 'linear-gradient(135deg,#2b1305 0%,#5a2d0c 100%)', chipBorder: '#2b1305', chipScore: '#FFD2A0', chipPts: '#E8A86B' }
];

const RankMedal = ({ rank, t }) => {
  if (t.isChristmas && rank <= 3) {
    const MedalIcon = rank === 1 ? LooksOneIcon : rank === 2 ? LooksTwoIcon : Looks3Icon;
    return <MedalIcon sx={{ color: RANK_SKINS[rank - 1].medal, fontSize: { xs: 22, sm: 26 } }} />;
  }
  if (rank === 1) return <LooksOneIcon sx={{ color: '#FFD700', fontSize: { xs: 22, sm: 26 } }} />;
  if (rank === 2) return <LooksTwoIcon sx={{ color: '#C0C0C0', fontSize: { xs: 22, sm: 26 } }} />;
  if (rank === 3) return <Looks3Icon sx={{ color: '#CD7F32', fontSize: { xs: 22, sm: 26 } }} />;
  return <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: t.isChristmas ? '#FFE98A' : t.muted, minWidth: 22, textAlign: 'center' }}>#{rank}</Typography>;
};

const GlobalLeaderboard = ({ gameId, userId, onClose, t }) => {
  const socket = useSocket();
  const [selectedGame, setSelectedGame] = useState(gameId || SOLO_GAMES[0].id);
  const [board, setBoard] = useState(() => getBoardFor(loadGlobalBoard(), selectedGame));
  const [isSyncing, setIsSyncing] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const loadData = useCallback(async () => {
    // 1. Instant local display
    setBoard(getBoardFor(loadGlobalBoard(), selectedGame));

    // 2. Fetch fresh from DB (which purges expired DB & localStorage scores)
    setIsSyncing(true);
    try {
      const synced = await syncGlobalBoardWithDB(userId);
      if (synced && (selectedGame === OVERALL_ID || synced[selectedGame])) {
        setBoard(getBoardFor(synced, selectedGame));
      }
    } finally {
      setIsSyncing(false);
    }
  }, [selectedGame, userId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live refresh when another user updates a score, tab regains focus, or periodically
  useEffect(() => {
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') loadData();
    };
    window.addEventListener('focus', loadData);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const pollId = setInterval(loadData, 15000);

    if (socket) {
      socket.on('gameLeaderboardUpdated', loadData);
    }

    return () => {
      window.removeEventListener('focus', loadData);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      clearInterval(pollId);
      if (socket) {
        socket.off('gameLeaderboardUpdated', loadData);
      }
    };
  }, [loadData, socket]);

  const isOverall = selectedGame === OVERALL_ID;
  const currentGame = isOverall ? OVERALL_META : SOLO_GAMES.find(g => g.id === selectedGame);
  const accent = currentGame?.color || '#ff2d6c';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', background: t.bg, overflow: 'hidden', ...(t.isChristmas ? { position: 'relative', isolation: 'isolate' } : {}) }}>
      {/* Christmas Falling Snow (animated) */}
      {t.isChristmas && <ChristmasSnowfall zIndex={-1} />}
      {/* Header (full-bleed, themed) */}
      <Box sx={{ background: t.isChristmas ? DARK_GOLD_BAR : t.gradient, pt: `calc(${SAFE_TOP} + 12px)`, pb: 1.8, px: { xs: 1.5, sm: 3 }, boxShadow: `0 8px 24px -10px ${primaryA(0.5)}`, flexShrink: 0, ...(t.isChristmas ? { borderBottom: '1px solid #D4AF37' } : {}) }}>
        <Box sx={{ maxWidth: CONTENT_MAX_WIDTH, mx: 'auto', display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <IconButton onClick={onClose} aria-label="Back" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)', p: 0.8, '&:hover': { bgcolor: 'rgba(255,255,255,0.28)' }, ...t.goldBtnSx }}><ArrowBackIcon /></IconButton>
          <LeaderboardIcon sx={{ color: '#fff', fontSize: { xs: 26, sm: 30 } }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.05rem', sm: '1.25rem' }, color: '#fff', lineHeight: 1.2 }}>Global Leaderboard</Typography>
              <Chip label="7-Day Sync" size="small" sx={{ height: 18, fontSize: '0.58rem', fontWeight: 800, bgcolor: 'rgba(255,255,255,0.25)', color: '#fff' }} />
              {isSyncing && (
                <Chip label="Syncing..." size="small" sx={{ height: 18, fontSize: '0.55rem', fontWeight: 700, bgcolor: 'rgba(255,255,255,0.9)', color: PRIMARY }} />
              )}
            </Box>
            <Typography sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, color: 'rgba(255,255,255,0.9)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {isOverall ? 'All games combined · Total points (last 7 days)' : `${currentGame?.label} · Top Scores (Saved for 7 days in DB & Local)`}
            </Typography>
          </Box>
          <Tooltip title="Refresh leaderboard" placement="left">
            <IconButton
              onClick={loadData}
              aria-label="Refresh leaderboard"
              sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)', p: 0.8, '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }, ...t.goldBtnSx }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Select game" placement="left">
            <IconButton
              onClick={(e) => setMenuAnchor(e.currentTarget)}
              aria-label="Select game"
              aria-haspopup="true"
              aria-expanded={Boolean(menuAnchor)}
              sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)', p: 0.8, '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }, ...t.goldBtnSx }}
            >
              <MoreVertIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Current game strip (tap to change) + 3-dot game picker menu */}
      <Box sx={{ flexShrink: 0, borderBottom: `1px solid ${t.border}`, ...(t.isChristmas ? { background: DARK_GOLD_ROW, borderBottom: '1px solid #D4AF37' } : {}) }}>
        <Box
          onClick={(e) => setMenuAnchor(e.currentTarget)}
          role="button"
          tabIndex={0}
          aria-label="Change game"
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMenuAnchor(e.currentTarget); } }}
          sx={{ maxWidth: CONTENT_MAX_WIDTH, mx: 'auto', display: 'flex', alignItems: 'center', gap: 1.2, px: { xs: 1.5, sm: 3 }, py: 1, cursor: 'pointer', outline: 'none' }}
        >
          <Box component="img" src={currentGame?.image} alt="" sx={{ width: 34, height: 34, borderRadius: '10px', objectFit: 'cover', border: `2px solid ${accent}77` }} />
          <Typography sx={{ flex: 1, fontWeight: 800, fontSize: { xs: '0.9rem', sm: '1rem' }, color: t.isChristmas ? '#FFF3D6' : t.onBg }}>{currentGame?.label}</Typography>
          <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: t.isChristmas ? '#FFD700' : t.accentOnBg }}>Change game</Typography>
        </Box>
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ zIndex: 1500 }}
        PaperProps={{
          sx: {
            mt: 0.5,
            width: { xs: 'min(280px, 88vw)', sm: 320 },
            maxHeight: { xs: '65dvh', sm: '70dvh' },
            borderRadius: '18px',
            background: t.menuBg || (t.isDark ? '#1c1724' : '#ffffff'),
            color: t.text,
            border: `1px solid ${t.border}`,
            boxShadow: `0 16px 40px -10px ${primaryA(0.45)}`
          }
        }}
        MenuListProps={{ sx: { py: 0.8 } }}
      >
        <Typography sx={{ px: 2, pt: 0.5, pb: 0.8, fontSize: '0.7rem', fontWeight: 800, color: t.muted, letterSpacing: 0.8 }}>SELECT GAME</Typography>
        {[OVERALL_META, ...SOLO_GAMES].map(g => {
          const active = selectedGame === g.id;
          return (
            <MenuItem
              key={g.id}
              selected={active}
              onClick={() => { setSelectedGame(g.id); setMenuAnchor(null); }}
              sx={{
                gap: 1.3, mx: 0.8, my: 0.2, borderRadius: '12px', py: 0.8,
                '&.Mui-selected': { background: primaryA(0.14) },
                '&.Mui-selected:hover, &:hover': { background: primaryA(0.2) }
              }}
            >
              <Box component="img" src={g.image} alt="" sx={{ width: 34, height: 34, borderRadius: '10px', objectFit: 'cover', border: `2px solid ${g.color}77`, flexShrink: 0 }} />
              <Typography sx={{ flex: 1, fontWeight: active ? 800 : 600, fontSize: '0.9rem', color: active ? PRIMARY : t.text }}>{g.label}</Typography>
              {active && <CheckRoundedIcon sx={{ fontSize: 20, color: PRIMARY }} />}
            </MenuItem>
          );
        })}
      </Menu>

      {/* Rows */}
      <Box sx={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch', '&::-webkit-scrollbar': { display: 'none' } }}>
        <Box sx={{ maxWidth: { xs: '100%', sm: 680, md: 760 }, mx: 'auto', px: { xs: 1.5, sm: 3 }, pt: 1.5, pb: `calc(${SAFE_BOTTOM} + 20px)` }}>
          {board.length === 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, pt: 8 }}>
              <Typography sx={{ fontSize: '3rem', animation: 'bounce 2s ease infinite', ...reduceMotion, '@keyframes bounce': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } } }}>{currentGame?.emoji}</Typography>
              <Typography sx={{ color: t.onBgMuted, fontWeight: 600, textAlign: 'center', fontSize: '0.9rem' }}>{isOverall ? 'No scores yet in the last 7 days! Play any game to appear here.' : 'No scores in the last 7 days! Be the first to play.'}</Typography>
            </Box>
          ) : board.map((entry, idx) => {
            const isMe = entry.userId === userId;
            const skin = t.isChristmas ? RANK_SKINS[idx] : undefined;
            return (
              <Box
                key={entry.userId + idx}
                sx={{
                  display: 'flex', alignItems: 'center', gap: { xs: 1.3, sm: 2 }, px: { xs: 1.5, sm: 2.2 }, py: { xs: 1.1, sm: 1.4 }, mb: 0.9, borderRadius: '18px',
                  background: isMe ? primaryA(0.12) : idx === 0 ? 'rgba(255,215,0,0.14)' : t.surface,
                  border: isMe ? `1.5px solid ${primaryA(0.5)}` : idx === 0 ? '1.5px solid rgba(255,190,0,0.45)' : `1px solid ${t.border}`,
                  boxShadow: isMe ? `0 6px 18px -8px ${primaryA(0.5)}` : t.isDark ? 'none' : '0 2px 10px rgba(0,0,0,0.04)',
                  ...(t.isChristmas ? {
                    background: skin ? skin.bg : isMe ? DARK_GOLD_ME : DARK_GOLD_ROW,
                    border: isMe ? '2px solid #FFD700' : skin ? `1.5px solid ${skin.border}` : '1.5px solid rgba(212,175,55,0.75)',
                    boxShadow: skin ? skin.glow : '0 6px 16px -8px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,215,0,0.18)'
                  } : {}),
                  animation: 'leaderFadeIn 0.35s ease both', animationDelay: `${Math.min(idx, 12) * 40}ms`,
                  ...reduceMotion,
                  '@keyframes leaderFadeIn': { '0%': { opacity: 0, transform: 'translateX(-12px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
                  transition: 'transform 0.15s ease',
                  '@media (hover: hover)': { '&:hover': { transform: 'translateX(4px)' } }
                }}
              >
                <RankMedal rank={idx + 1} t={t} />
                <Avatar src={entry.profilePic} sx={{ width: { xs: 38, sm: 46 }, height: { xs: 38, sm: 46 }, border: t.isChristmas ? `2px solid ${skin ? skin.avatar : '#FFD700'}` : isMe ? `2px solid ${PRIMARY}` : `2px solid ${t.border}`, background: t.gradient, color: '#fff', fontSize: '0.9rem', fontWeight: 700 }}>{(entry.username || '?')[0].toUpperCase()}</Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography component="div" sx={{ fontWeight: 800, fontSize: { xs: '0.88rem', sm: '1rem' }, color: t.isChristmas ? (skin ? skin.text : '#FFF3D6') : t.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.username}
                    {isMe && <Chip label="YOU" size="small" sx={{ ml: 0.8, height: 16, fontSize: '0.55rem', fontWeight: 900, background: t.isChristmas ? GOLD_BG : t.gradient, color: t.isChristmas ? '#2a1500' : '#fff' }} />}
                  </Typography>
                  <Typography sx={{ fontSize: { xs: '0.62rem', sm: '0.72rem' }, color: t.isChristmas ? (skin ? skin.sub : 'rgba(255,233,138,0.8)') : t.muted, fontWeight: 600 }}>
                    {isOverall ? `🎮 ${entry.games} game${entry.games > 1 ? 's' : ''} · Best: ${entry.bestGame}` : `⏱ ${formatRemainingTime(entry.timestamp)}`}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', px: 1.3, py: 0.5, minWidth: 56, borderRadius: '12px', background: idx === 0 ? 'linear-gradient(135deg,#FFD700,#FFA500)' : primaryA(0.12), border: idx === 0 ? '1px solid #FFD70099' : `1px solid ${primaryA(0.25)}`, ...(t.isChristmas ? (skin ? { background: skin.chipBg, border: `1px solid ${skin.chipBorder}` } : { background: GOLD_BG, border: '1px solid #FFE98A' }) : {}) }}>
                  <Typography sx={{ fontWeight: 900, fontSize: { xs: '1rem', sm: '1.1rem' }, lineHeight: 1.1, color: t.isChristmas ? (skin ? skin.chipScore : '#2a1500') : idx === 0 ? '#1a0800' : t.isDark ? '#fff' : PRIMARY }}>{entry.score.toLocaleString()}</Typography>
                  <Typography sx={{ fontSize: '0.55rem', fontWeight: 700, color: t.isChristmas ? (skin ? skin.chipPts : '#5a3a00') : idx === 0 ? '#3d1f00' : t.muted, letterSpacing: 0.5 }}>PTS</Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
};

const GameCard = ({ game, myBest, onClick, onLeaderboard, t, index }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
    <Box
      role="button"
      tabIndex={0}
      aria-label={`Play ${game.label}`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
      sx={{
        position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.6,
        pt: { xs: 1.3, sm: 1.8 }, pb: { xs: 0.9, sm: 1.3 }, px: { xs: 0.7, sm: 1.2 },
        borderRadius: { xs: '20px', sm: '24px' },
        background: t.surface, border: `1.5px solid ${t.border}`, boxShadow: t.shadow,
        cursor: 'pointer', userSelect: 'none', WebkitTapHighlightColor: 'transparent', outline: 'none',
        transition: 'transform 0.22s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s ease, border-color 0.22s ease',
        animation: 'gamePop 0.35s cubic-bezier(0.34,1.56,0.64,1) both', animationDelay: `${Math.min(index, 14) * 35}ms`,
        ...reduceMotion,
        '@keyframes gamePop': { '0%': { opacity: 0, transform: 'scale(0.78) translateY(10px)' }, '100%': { opacity: 1, transform: 'scale(1) translateY(0)' } },
        '@media (hover: hover)': { '&:hover': { transform: 'translateY(-4px) scale(1.03)', borderColor: PRIMARY, boxShadow: `0 14px 28px -10px ${primaryA(0.5)}` } },
        '&:active': { transform: 'scale(0.95)' },
        '&:focus-visible': { borderColor: PRIMARY, boxShadow: `0 0 0 3px ${primaryA(0.35)}` }
      }}
    >
      <Box sx={{ width: '100%', maxWidth: { xs: 72, sm: 92, md: 104 }, aspectRatio: '1 / 1', borderRadius: { xs: '16px', sm: '20px' }, overflow: 'hidden', border: `2px solid ${game.color}66`, boxShadow: `0 6px 14px -4px ${game.color}77`, flexShrink: 0 }}>
        <Box component="img" src={game.image} alt={game.label} loading="lazy" draggable={false} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </Box>
      <Typography sx={{ fontSize: { xs: '0.63rem', sm: '0.78rem' }, fontWeight: 800, color: t.text, textAlign: 'center', lineHeight: 1.2, wordBreak: 'break-word' }}>{game.label}</Typography>
      {myBest != null && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, bgcolor: primaryA(0.12), border: `1px solid ${primaryA(0.3)}`, borderRadius: '8px', px: 0.7, py: 0.15 }}>
          <StarIcon sx={{ fontSize: { xs: 9, sm: 11 }, color: PRIMARY }} />
          <Typography sx={{ fontSize: { xs: '0.58rem', sm: '0.7rem' }, fontWeight: 800, color: PRIMARY }}>{myBest.toLocaleString()}</Typography>
        </Box>
      )}
    </Box>
    <Box onClick={onLeaderboard} role="button" aria-label={`${game.label} leaderboard`} sx={{ display: 'flex', alignItems: 'center', gap: 0.3, cursor: 'pointer', py: 0.3, px: 0.8, '&:hover': { opacity: 0.75 } }}>
      <LeaderboardIcon sx={{ fontSize: { xs: 10, sm: 13 }, color: t.accentOnBg }} />
      <Typography sx={{ fontSize: { xs: '0.56rem', sm: '0.7rem' }, color: t.accentOnBg, fontWeight: 800 }}>Board</Typography>
    </Box>
  </Box>
);

// Helper to create fully valid solo game initial data with current user
const createSoloInitialData = (game, userId, username, profilePic) => {
  const me = {
    id: userId,
    _id: userId,
    username: username || 'You',
    name: username || 'You',
    profilePic: profilePic || ''
  };
  const bot = {
    id: 'solo_guest',
    _id: 'solo_guest',
    username: 'Guest',
    name: 'Guest',
    profilePic: ''
  };

  let base = {};
  if (typeof game.initialData === 'function') {
    try {
      base = game.initialData(me, bot) || {};
    } catch (e) {
      console.warn('Error creating game initial data:', e);
      base = {};
    }
  } else if (game.initialData) {
    base = { ...game.initialData };
  }

  return {
    ...base,
    gameType: game.id,
    player1: me,
    player2: bot,
    player1Id: me.id,
    player2Id: bot.id,
    turnPlayerId: me.id,
    challengerId: me.id,
    status: 'active'
  };
};

// Comprehensive score extractor supporting all 13 challenge games
const extractGameScore = (newData) => {
  if (!newData) return 0;
  const candidates = [
    newData.p1TotalScore,
    newData.p1FinalScore,
    newData.p1Score,
    newData.score,
    newData.player1Score,
    newData.p1Hit,
    newData.p1RoundWins,
    newData.p1ChallengeScore,
    (newData.rounds && newData.rounds[0]?.p1Score)
  ];
  for (const c of candidates) {
    if (typeof c === 'number' && !isNaN(c) && c > 0) return c;
  }
  return 0;
};

const GameArena = ({ game, user, userId, username, profilePic, myBestScore = 0, onClose, onScoreUpdate, onOpenLeaderboard, arenaCloseRef, swipeBlockUntilRef, arenaIsPlayingRef, t }) => {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [arenaKey, setArenaKey] = useState(0);
  const [gameData, setGameData] = useState(() => createSoloInitialData(game, userId, username, profilePic));
  const [isGameOver, setIsGameOver] = useState(false);
  const [isClosedEarly, setIsClosedEarly] = useState(false);
  const [lastScore, setLastScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const isGameOverRef = useRef(false);
  const isClosedEarlyRef = useRef(false);
  const liveScoreRef = useRef(0);
  const gameStageRef = useRef(null);

  const GameComponent = game.Component;

  const handleLiveScoreUpdate = useCallback((value) => {
    if (isGameOverRef.current || isClosedEarlyRef.current) return;
    const n = Number(value);
    if (Number.isFinite(n) && n >= 0) {
      liveScoreRef.current = n;
    }
  }, []);

  useEffect(() => {
    const onGlobalScore = (e) => {
      if (isGameOverRef.current || isClosedEarlyRef.current) return;
      const raw = e?.detail?.score !== undefined ? e.detail.score : e?.detail;
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) {
        liveScoreRef.current = n;
      }
    };
    window.addEventListener('juicy_game_score_update', onGlobalScore);
    return () => window.removeEventListener('juicy_game_score_update', onGlobalScore);
  }, []);

  const handlePlayAgain = useCallback(() => {
    isGameOverRef.current = false;
    isClosedEarlyRef.current = false;
    liveScoreRef.current = 0;
    setIsGameOver(false);
    setIsClosedEarly(false);
    setIsNewRecord(false);
    setLastScore(0);
    setGameData(createSoloInitialData(game, userId, username, profilePic));
    setArenaKey(k => k + 1);
  }, [game, userId, username, profilePic]);

  const handleMsg = useCallback((newData) => {
    // Ignore late callbacks if game over or early close already happened
    if (isGameOverRef.current || isClosedEarlyRef.current) return;
    setGameData(newData);
    const score = extractGameScore(newData);
    setLastScore(score);

    if (score > 0) {
      onScoreUpdate(game.id, score);
      if (score > (myBestScore || 0)) {
        setIsNewRecord(true);
      }
    }
    // Any message sent by a game component indicates the round or run is finished
    isGameOverRef.current = true;
    setIsGameOver(true);
  }, [game.id, myBestScore, onScoreUpdate]);

  const handleRequestClose = useCallback(() => {
    if (!isGameOverRef.current) {
      // Closed mid-game before finishing: show Game Over with earned score, but do not update DB/leaderboard
      isClosedEarlyRef.current = true;
      isGameOverRef.current = true;
      setIsClosedEarly(true);
      setIsGameOver(true);
      setLastScore(liveScoreRef.current || 0);
      setIsNewRecord(false);
      return 'gameover';
    }
    onClose();
    return 'grid';
  }, [onClose]);

  useEffect(() => {
    if (!arenaCloseRef) return;
    arenaCloseRef.current = () => {
      if (menuAnchor) {
        setMenuAnchor(null);
        return 'menu';
      }
      return handleRequestClose();
    };
    return () => {
      arenaCloseRef.current = null;
    };
  }, [arenaCloseRef, menuAnchor, handleRequestClose]);

  // Keep parent back-guard aware of active gameplay & prevent left-to-right drag from going back
  useEffect(() => {
    if (arenaIsPlayingRef) {
      arenaIsPlayingRef.current = !isGameOver;
    }
    try {
      window.GameGestureBridge?.setEnabled?.(!isGameOver);
    } catch { }
    return () => {
      if (arenaIsPlayingRef) {
        arenaIsPlayingRef.current = false;
      }
      try {
        window.GameGestureBridge?.setEnabled?.(false);
      } catch { }
    };
  }, [isGameOver, arenaIsPlayingRef]);

  useEffect(() => {
    const stageEl = gameStageRef.current;
    if (!stageEl || isGameOver) return;

    let startX = 0;
    let startY = 0;
    let isTouching = false;
    let isEdgeStart = false;
    let isLeftToRightDrag = false;

    const blockBackFor = (ms) => {
      if (!swipeBlockUntilRef) return;
      const until = Date.now() + ms;
      if (until > swipeBlockUntilRef.current) {
        swipeBlockUntilRef.current = until;
      }
    };

    const onTouchStart = (e) => {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      startX = touch.clientX;
      startY = touch.clientY;
      isTouching = true;
      isEdgeStart = startX <= 48;
      isLeftToRightDrag = false;
      if (isEdgeStart) {
        blockBackFor(600);
      }
    };

    const onTouchMove = (e) => {
      if (!isTouching) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - startX;
      const dy = Math.abs(touch.clientY - startY);
      if (dx > 10 && dx > dy) {
        isLeftToRightDrag = true;
        blockBackFor(600);
        if (e.cancelable) e.preventDefault();
      } else if (isEdgeStart && e.cancelable) {
        blockBackFor(600);
        e.preventDefault();
      }
    };

    const onTouchEnd = () => {
      if (isEdgeStart || isLeftToRightDrag) {
        blockBackFor(350);
      }
      isTouching = false;
      isEdgeStart = false;
      isLeftToRightDrag = false;
    };

    const onTouchCancel = () => {
      if (isTouching || isEdgeStart || isLeftToRightDrag) {
        blockBackFor(900);
      }
      isTouching = false;
      isEdgeStart = false;
      isLeftToRightDrag = false;
    };

    stageEl.addEventListener('touchstart', onTouchStart, { passive: true });
    stageEl.addEventListener('touchmove', onTouchMove, { passive: false });
    stageEl.addEventListener('touchend', onTouchEnd, { passive: true });
    stageEl.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      stageEl.removeEventListener('touchstart', onTouchStart);
      stageEl.removeEventListener('touchmove', onTouchMove);
      stageEl.removeEventListener('touchend', onTouchEnd);
      stageEl.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [isGameOver, swipeBlockUntilRef]);

  return (
    <Box
      data-juicy-game-active={!isGameOver ? 'true' : undefined}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        background: '#0a0a0a',
        overflow: 'hidden',
        position: 'relative',
        overscrollBehavior: 'none',
        overscrollBehaviorX: 'none',
        overscrollBehaviorY: 'none'
      }}
    >
      {/* Top Bar - Juicy primary gradient */}
      <Box sx={{
        flexShrink: 0,
        background: t.gradient,
        pt: `calc(${SAFE_TOP} + 8px)`,
        pb: { xs: 1, sm: 1.3 },
        px: { xs: 1.2, sm: 3 },
        boxShadow: `0 6px 20px -8px ${primaryA(0.6)}`,
        zIndex: 10,
        '@media (orientation: landscape) and (max-height: 500px)': { pt: `calc(${SAFE_TOP} + 4px)`, pb: 0.5 }
      }}>
        <Box sx={{ maxWidth: CONTENT_MAX_WIDTH, mx: 'auto', display: 'flex', alignItems: 'center', gap: { xs: 1.1, sm: 1.6 } }}>
          <IconButton onClick={handleRequestClose} aria-label="Back" sx={{ color: '#fff', bgcolor: 'rgba(255,255,255,0.18)', p: 0.7, '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }, ...t.goldBtnSx }}>
            <ArrowBackIcon />
          </IconButton>
          <Box component="img" src={game.image} alt="" sx={{ width: { xs: 34, sm: 42 }, height: { xs: 34, sm: 42 }, borderRadius: '10px', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.55)' }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 900, fontSize: { xs: '0.95rem', sm: '1.1rem' }, color: '#fff', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {game.label}
            </Typography>
            {myBestScore > 0 && (
              <Typography sx={{ fontSize: { xs: '0.65rem', sm: '0.76rem' }, color: 'rgba(255,255,255,0.92)', fontWeight: 700 }}>
                Best: {myBestScore.toLocaleString()} pts
              </Typography>
            )}
          </Box>
          <Button
            size="small"
            startIcon={<ReplayIcon sx={{ fontSize: 16 }} />}
            onClick={handlePlayAgain}
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              bgcolor: 'rgba(255,255,255,0.95)',
              color: PRIMARY,
              fontWeight: 800,
              fontSize: { xs: '0.72rem', sm: '0.82rem' },
              borderRadius: '14px',
              px: { xs: 1.4, sm: 2 },
              py: 0.5,
              textTransform: 'none',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              '&:hover': { bgcolor: '#fff' },
              ...t.goldBtnSx
            }}
          >
            Play Again
          </Button>
          {/* Mobile: 3-dot options */}
          <IconButton
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            aria-label="More options"
            sx={{ display: { xs: 'inline-flex', sm: 'none' }, color: '#fff', bgcolor: 'rgba(255,255,255,0.18)', p: 0.7, '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }, ...t.goldBtnSx }}
          >
            <MoreVertIcon />
          </IconButton>
          <HubMenu
            anchorEl={menuAnchor}
            onClose={() => setMenuAnchor(null)}
            t={t}
            items={[
              { label: 'Play Again', icon: <ReplayIcon fontSize="small" />, onClick: handlePlayAgain },
              { label: `${game.label} Leaderboard`, icon: <LeaderboardIcon fontSize="small" />, onClick: () => onOpenLeaderboard && onOpenLeaderboard() },
              { divider: true },
              { label: 'Back to Games', icon: <ArrowBackIcon fontSize="small" />, onClick: handleRequestClose },
            ]}
          />
        </Box>
      </Box>

      {/* Main Game Area */}
      <Box
        ref={gameStageRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pb: SAFE_BOTTOM,
          overscrollBehavior: 'none',
          overscrollBehaviorX: 'none',
          overscrollBehaviorY: 'none',
          WebkitOverflowScrolling: 'auto',
          userSelect: 'none',
          WebkitUserSelect: 'none'
        }}
      >
        {!isGameOver && (GameComponent ? (
          <GameComponent
            key={`${game.id}-${arenaKey}`}
            gameData={gameData}
            userId={userId}
            onSendGameMessage={handleMsg}
            onScoreUpdate={handleLiveScoreUpdate}
            isDarkTheme={true}
            isLatest={true}
            soloMode={true}
          />
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>Game not available</Typography>
          </Box>
        ))}

        {/* Solo Game Over Overlay */}
        {isGameOver && (
          <Box sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 100,
            background: 'rgba(14, 10, 20, 0.92)',
            backdropFilter: 'blur(16px)',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: { xs: 1.6, sm: 2.4 },
            p: 3,
            animation: 'soloGameOverFade 0.25s ease both',
            ...reduceMotion,
            '@keyframes soloGameOverFade': {
              '0%': { opacity: 0, transform: 'scale(0.95)' },
              '100%': { opacity: 1, transform: 'scale(1)' }
            },
            '@media (orientation: landscape) and (max-height: 500px)': { gap: 1, p: 1.5 }
          }}>
            <Box sx={{
              width: { xs: 72, sm: 92 },
              height: { xs: 72, sm: 92 },
              borderRadius: '22px',
              overflow: 'hidden',
              border: `3px solid ${isClosedEarly ? '#ef4444' : PRIMARY}`,
              boxShadow: `0 8px 32px ${isClosedEarly ? 'rgba(239, 68, 68, 0.5)' : primaryA(0.55)}`,
              flexShrink: 0,
              '@media (orientation: landscape) and (max-height: 500px)': { width: 48, height: 48 }
            }}>
              <Box component="img" src={game.image} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </Box>

            {isClosedEarly && (
              <Chip
                label="GAME OVER"
                size="small"
                sx={{
                  bgcolor: 'rgba(239, 68, 68, 0.2)',
                  color: '#fca5a5',
                  border: '1px solid rgba(239, 68, 68, 0.55)',
                  fontWeight: 900,
                  fontSize: '0.78rem',
                  letterSpacing: 1.5
                }}
              />
            )}

            <Typography sx={{ fontSize: { xs: '1.4rem', sm: '1.8rem' }, fontWeight: 900, color: '#fff', textAlign: 'center' }}>
              {game.label}
            </Typography>

            <Box sx={{
              background: 'rgba(255,255,255,0.06)',
              border: `1.5px solid ${isClosedEarly ? 'rgba(239, 68, 68, 0.45)' : primaryA(0.45)}`,
              borderRadius: '20px',
              px: { xs: 3.5, sm: 5 },
              py: { xs: 1.8, sm: 2.4 },
              textAlign: 'center',
              minWidth: { xs: 190, sm: 240 }
            }}>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: 'rgba(255,255,255,0.65)', letterSpacing: 1 }}>
                {isClosedEarly ? 'YOUR SCORE' : 'FINAL SCORE'}
              </Typography>
              <Typography sx={{ fontSize: { xs: '2.2rem', sm: '2.8rem' }, fontWeight: 900, color: '#FFD700', lineHeight: 1.2 }}>
                {lastScore.toLocaleString()}
              </Typography>
              {isClosedEarly ? (
                <Typography sx={{ mt: 0.8, fontSize: '0.72rem', fontWeight: 700, color: '#fca5a5' }}>
                </Typography>
              ) : isNewRecord && (
                <Chip
                  icon={<EmojiEventsIcon sx={{ fontSize: 14, color: '#1a0800 !important' }} />}
                  label="NEW BEST RECORD!"
                  size="small"
                  sx={{ mt: 1, bgcolor: '#FFD700', color: '#1a0800', fontWeight: 900, fontSize: '0.65rem' }}
                />
              )}
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, mt: 1 }}>
              <Button
                variant="contained"
                onClick={handlePlayAgain}
                startIcon={<ReplayIcon sx={{ fontSize: 20 }} />}
                sx={{
                  px: { xs: 4, sm: 5 },
                  py: 1.3,
                  borderRadius: '18px',
                  fontWeight: 900,
                  fontSize: '1rem',
                  background: t.gradient,
                  boxShadow: `0 10px 26px -6px ${primaryA(0.6)}`,
                  textTransform: 'none',
                  color: '#fff',
                  '&:hover': {
                    background: t.gradient,
                    transform: 'translateY(-2px)',
                    boxShadow: `0 14px 30px -6px ${primaryA(0.75)}`
                  },
                  ...(t.isChristmas ? {
                    ...t.goldBtnSx,
                    '&:hover': { ...t.goldBtnSx['&:hover'], transform: 'translateY(-2px)' }
                  } : {})
                }}
              >
                Play Again
              </Button>
              {isClosedEarly && (
                <Button
                  variant="text"
                  onClick={onClose}
                  startIcon={<ArrowBackIcon sx={{ fontSize: 18 }} />}
                  sx={{
                    color: 'rgba(255,255,255,0.78)',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    textTransform: 'none',
                    '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.08)' }
                  }}
                >
                  Back to Games
                </Button>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export const getOverallTopPlayer = () => {
  try {
    const board = loadGlobalBoard();
    const stats = {};
    SOLO_GAMES.forEach((g) => {
      const list = (Array.isArray(board[g.id]) ? board[g.id] : []).filter(e => e && e.userId && e.score > 0).sort((a, b) => b.score - a.score);
      list.slice(0, 3).forEach((e, idx) => {
        const s = stats[e.userId] || (stats[e.userId] = { userId: e.userId, username: e.username, profilePic: e.profilePic, wins: 0, top3: 0, bestScore: 0, gameLabel: '', gameEmoji: '', ts: 0 });
        s.top3 += 1;
        if (idx === 0) {
          s.wins += 1;
          if (e.score >= s.bestScore) { s.bestScore = e.score; s.gameLabel = g.label; s.gameEmoji = g.emoji; }
        }
        s.username = e.username || s.username;
        s.profilePic = e.profilePic || s.profilePic;
        s.ts = Math.max(s.ts, e.timestamp || 0);
      });
    });
    const arr = Object.values(stats).filter(s => s.wins > 0);
    if (!arr.length) return null;
    arr.sort((a, b) => b.wins - a.wins || b.top3 - a.top3 || b.ts - a.ts);
    return arr[0];
  } catch { return null; }
};

// Returns the top-3 overall players (same order as the Overall leaderboard: total points)
export const getTop3Players = () => {
  try {
    const board = loadGlobalBoard();
    const stats = {};
    SOLO_GAMES.forEach((g) => {
      const list = (Array.isArray(board[g.id]) ? board[g.id] : []).filter(e => e && e.userId && e.score > 0).sort((a, b) => b.score - a.score);
      list.slice(0, 3).forEach((e, idx) => {
        const s = stats[e.userId] || (stats[e.userId] = { userId: e.userId, username: e.username, profilePic: e.profilePic, wins: 0, top3: 0, bestScore: 0, gameLabel: '', gameEmoji: '', ts: 0 });
        s.top3 += 1;
        if (idx === 0) s.wins += 1;
        // Track best score for ALL positions (not just #1) so 2nd/3rd users have a score to display
        if (e.score >= s.bestScore) { s.bestScore = e.score; s.gameLabel = g.label; s.gameEmoji = g.emoji; }
        s.username = e.username || s.username;
        s.profilePic = e.profilePic || s.profilePic;
        s.ts = Math.max(s.ts, e.timestamp || 0);
      });
    });
    // Rank EXACTLY like the Global Leaderboard "Overall (All Games)" view (total points,
    // 7-day window) so the chat-list banner place always matches the leaderboard place.
    const overall = buildOverallBoard(board).slice(0, 3);
    return overall.map((o) => {
      const st = stats[o.userId];
      const bestGameMeta = SOLO_GAMES.find((g) => g.label === o.bestGame);
      return {
        userId: o.userId,
        username: o.username || st?.username,
        profilePic: o.profilePic || st?.profilePic,
        wins: st ? st.wins : 0,
        top3: st ? st.top3 : 0,
        bestScore: o.bestScore,
        gameLabel: o.bestGame,
        gameEmoji: bestGameMeta ? bestGameMeta.emoji : '🏆',
        ts: o.timestamp,
        points: o.score,
        games: o.games,
      };
    });
  } catch { return []; }
};

const JuicyGameHub = ({ open, onClose, user, isDarkTheme, initialView }) => {
  const cachedUser = React.useMemo(() => {
    if (user && (user._id || user.id)) return user;
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('juicy_cached_user') : null;
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [user]);
  const rawUserId = user?._id || user?.id || user?.userId || cachedUser?._id || cachedUser?.id || (typeof window !== 'undefined' ? localStorage.getItem('userId') : null);
  const userId = rawUserId ? String(rawUserId) : 'guest';
  const username = user?.username || user?.name || cachedUser?.username || cachedUser?.name || 'You';
  const profilePic = user?.profilePic || user?.profileImage || cachedUser?.profilePic || cachedUser?.profileImage || '';
  const [view, setView] = useState('grid');
  const [activeGame, setActiveGame] = useState(null);
  const [soloScores, setSoloScores] = useState(loadSoloScores);
  const soloScoresRef = useRef(soloScores);
  useEffect(() => {
    soloScoresRef.current = soloScores;
  }, [soloScores]);
  const [leaderboardGame, setLeaderboardGame] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  // 🎄 Christmas theme detection (same logic as Settings; Christmas is the default theme)
  const [isChristmasTheme, setIsChristmasTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const id = (JSON.parse(saved).id || '').toLowerCase();
        return id.includes('christmas') || id.includes('xmas');
      }
    } catch (e) { }
    return true;
  });
  useEffect(() => {
    const onThemeChanged = () => {
      try {
        const saved = localStorage.getItem('appTheme');
        if (saved) {
          const id = (JSON.parse(saved).id || '').toLowerCase();
          setIsChristmasTheme(id.includes('christmas') || id.includes('xmas'));
        }
      } catch (e) { }
    };
    window.addEventListener('themeChanged', onThemeChanged);
    return () => window.removeEventListener('themeChanged', onThemeChanged);
  }, []);
  const t = React.useMemo(() => getHubTheme(!!isDarkTheme, isChristmasTheme), [isDarkTheme, isChristmasTheme]);
  const openTimeRef = useRef(Date.now());
  const arenaCloseRef = useRef(null);
  const swipeBlockUntilRef = useRef(0);
  const arenaIsPlayingRef = useRef(false);

  useEffect(() => {
    if (open) {
      openTimeRef.current = Date.now();
      setSoloScores(loadSoloScores());
      if (initialView === 'leaderboard') {
        setView('leaderboard');
        setLeaderboardGame(OVERALL_META);
        setActiveGame(null);
      } else {
        setView('grid');
        setActiveGame(null);
      }
      // Synchronize with database and purge expired scores (both DB & localStorage)
      syncGlobalBoardWithDB(userId).then(() => {
        setSoloScores(loadSoloScores());
      });
    }
  }, [open, userId, initialView]);

  const handlePlayGame = useCallback((game) => {
    // Prevent ghost clicks / accidental clicks right after opening the Arcade
    if (Date.now() - openTimeRef.current < 450) return;
    setActiveGame(game);
    setView('arena');
  }, []);

  const handleScoreUpdate = useCallback((gameId, score) => {
    if (!(score > 0)) return;

    const currentSolo = soloScoresRef.current || {};
    const prevBest = currentSolo[gameId] || 0;

    if (score > prevBest) {
      const updated = { ...currentSolo, [gameId]: score };
      soloScoresRef.current = updated;
      saveSoloScores(updated);
      setSoloScores(updated);
    }

    const currentBoard = loadGlobalBoard();
    const myEntry = Array.isArray(currentBoard[gameId])
      ? currentBoard[gameId].find((e) => String(e.userId) === String(userId))
      : null;

    if (score > prevBest || !myEntry || !myEntry.syncedToDb || score > myEntry.score) {
      recordGlobalScore(gameId, userId, username, profilePic, Math.max(score, myEntry?.score || 0));
    }
  }, [userId, username, profilePic]);

  const handleOpenLeaderboard = useCallback((game) => {
    if (Date.now() - openTimeRef.current < 450) return;
    setLeaderboardGame(game);
    setView('leaderboard');
  }, []);

  const handleBackToGrid = useCallback(() => {
    openTimeRef.current = Date.now();
    setView('grid');
    setActiveGame(null);
    setLeaderboardGame(null);
    setSoloScores(loadSoloScores());
  }, []);

  // Push a history entry when the Game Hub opens so mobile browser/PWA back fires popstate
  useEffect(() => {
    if (open) {
      window.history.pushState({ juicyGameHub: true }, '');
    }
  }, [open]);

  // Handle mobile hardware back button (Capacitor Android via App.js) and browser back (popstate)
  useEffect(() => {
    if (!open) return;

    const handleHubBack = () => {
      if (view === 'arena') {
        if (arenaCloseRef.current) {
          return arenaCloseRef.current();
        }
        handleBackToGrid();
        return 'grid';
      }
      if (view === 'leaderboard') {
        handleBackToGrid();
        return 'grid';
      }
      if (menuAnchor) {
        setMenuAnchor(null);
        return 'menu';
      }
      onClose();
      return 'closed';
    };

    const handleHardwareBack = (e) => {
      if (e.detail?.handled) return;
      if (e.detail) e.detail.handled = true;
      // Ignore left-to-right drag / edge-swipe gestures while actively playing a game
      if (view === 'arena' && arenaIsPlayingRef.current && Date.now() < swipeBlockUntilRef.current) {
        return;
      }
      handleHubBack();
    };

    const handlePopState = (e) => {
      if (view === 'arena') {
        e.stopImmediatePropagation?.();
      }
      // Ignore left-to-right drag / edge-swipe navigation while actively playing a game
      if (view === 'arena' && arenaIsPlayingRef.current && Date.now() < swipeBlockUntilRef.current) {
        window.history.pushState({ juicyGameHub: true }, '');
        return;
      }
      const result = handleHubBack();
      if (result === 'grid' || result === 'menu' || result === 'gameover') {
        window.history.pushState({ juicyGameHub: true }, '');
      }
    };

    window.addEventListener('hardwareBack', handleHardwareBack);
    window.addEventListener('popstate', handlePopState, { capture: true });
    return () => {
      window.removeEventListener('hardwareBack', handleHardwareBack);
      window.removeEventListener('popstate', handlePopState, { capture: true });
    };
  }, [open, view, menuAnchor, handleBackToGrid, onClose]);

  const handleDialogClose = useCallback(() => {
    if (view === 'arena') {
      if (arenaCloseRef.current) {
        arenaCloseRef.current();
      } else {
        handleBackToGrid();
      }
      return;
    }
    if (view === 'leaderboard') {
      handleBackToGrid();
      return;
    }
    onClose();
  }, [view, handleBackToGrid, onClose]);

  return (
    <Dialog open={open} onClose={handleDialogClose} fullScreen PaperProps={{ sx: { background: 'transparent', boxShadow: 'none', m: 0 } }} sx={{ zIndex: 1400 }}>
      <Box sx={{ width: '100%', height: '100dvh', maxHeight: '100%', background: t.bg, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

        {view === 'grid' && (
          <>
            {/* Soft theme glows */}
            <Box sx={{ position: 'absolute', top: -40, left: '25%', width: 240, height: 240, borderRadius: '50%', background: `radial-gradient(circle, ${primaryA(0.22)}, transparent 70%)`, pointerEvents: 'none', filter: 'blur(24px)', animation: 'blobPulse 6s ease-in-out infinite', ...reduceMotion, '@keyframes blobPulse': { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.15)' } } }} />
            <Box sx={{ position: 'absolute', bottom: -60, right: '-5%', width: 260, height: 260, borderRadius: '50%', background: `radial-gradient(circle, ${primaryA(0.14)}, transparent 70%)`, pointerEvents: 'none', filter: 'blur(28px)' }} />

            {/* Christmas Falling Snow (animated) */}
            {t.isChristmas && <ChristmasSnowfall />}

            {/* Header */}
            <Box sx={{ flexShrink: 0, position: 'relative', pt: `calc(${SAFE_TOP} + 14px)`, pb: 1.5, px: { xs: 2, sm: 3 } }}>
              <Box sx={{ maxWidth: CONTENT_MAX_WIDTH, mx: 'auto', display: 'flex', alignItems: 'center', gap: { xs: 1.3, sm: 2 } }}>
                <IconButton onClick={onClose} aria-label="Close arcade" sx={{ color: t.text, bgcolor: t.iconBtnBg, border: `1px solid ${t.border}`, boxShadow: t.isDark ? 'none' : `0 4px 12px -4px ${primaryA(0.3)}`, '&:hover': { bgcolor: t.surfaceHover }, ...t.goldBtnSx }}><CloseIcon /></IconButton>
                <Box component="img" src={logoImage} alt="Juicy" sx={{ height: { xs: 30, sm: 38 }, width: 'auto', display: { xs: 'none', sm: 'block' } }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.45rem', sm: '1.8rem' }, background: t.titleGradient, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent', lineHeight: 1.15 }}>Juicy Arcade 🎮</Typography>
                  <Typography sx={{ color: t.onBgMuted, fontSize: { xs: '0.72rem', sm: '0.85rem' }, fontWeight: 600 }}>Solo play · Beat your best score</Typography>
                </Box>
                <Tooltip title="Global Leaderboard" placement="left">
                  <IconButton onClick={() => handleOpenLeaderboard(SOLO_GAMES[0])} aria-label="Global leaderboard" sx={{ display: { xs: 'none', sm: 'inline-flex' }, color: '#fff', background: t.gradient, boxShadow: `0 6px 16px -4px ${primaryA(0.55)}`, transition: 'transform 0.2s ease', '&:hover': { background: t.gradient, transform: 'scale(1.08)' }, ...(t.isChristmas ? { ...t.goldBtnSx, '&:hover': { ...t.goldBtnSx['&:hover'], transform: 'scale(1.08)' } } : {}) }}><EmojiEventsIcon /></IconButton>
                </Tooltip>
                {/* Mobile: 3-dot options */}
                <IconButton
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  aria-label="More options"
                  sx={{ display: { xs: 'inline-flex', sm: 'none' }, color: t.text, bgcolor: t.iconBtnBg, border: `1px solid ${t.border}`, boxShadow: t.isDark ? 'none' : `0 4px 12px -4px ${primaryA(0.3)}`, '&:hover': { bgcolor: t.surfaceHover }, ...t.goldBtnSx }}
                >
                  <MoreVertIcon />
                </IconButton>
                <HubMenu
                  anchorEl={menuAnchor}
                  onClose={() => setMenuAnchor(null)}
                  t={t}
                  items={[
                    { label: 'Global Leaderboard', icon: <EmojiEventsIcon fontSize="small" />, onClick: () => handleOpenLeaderboard(SOLO_GAMES[0]) },
                    { label: 'Refresh Scores', icon: <RefreshIcon fontSize="small" />, onClick: () => { syncGlobalBoardWithDB(userId).then(() => setSoloScores(loadSoloScores())); } },
                    { divider: true },
                    { label: 'Close Arcade', icon: <CloseIcon fontSize="small" />, onClick: onClose },
                  ]}
                />
              </Box>
            </Box>

            {/* Scrollable body */}
            <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', position: 'relative', '&::-webkit-scrollbar': { display: 'none' } }}>
              <Box sx={{ maxWidth: CONTENT_MAX_WIDTH, mx: 'auto', px: { xs: 2, sm: 3 }, pb: `calc(${SAFE_BOTTOM} + 24px)` }}>

                {/* Games grid: 2 cols tiny phones, 3 phones, 4 small tablets, 5 tablets, 6 desktop, 5-6 landscape phones */}
                <Box sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))', md: 'repeat(5, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' },
                  gap: { xs: 1.4, sm: 2, md: 2.4 },
                  alignContent: 'start',
                  '@media (max-width: 339px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
                  '@media (orientation: landscape) and (max-height: 500px)': { gridTemplateColumns: 'repeat(6, minmax(0, 1fr))' }
                }}>
                  {SOLO_GAMES.map((game, idx) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      index={idx}
                      t={t}
                      myBest={soloScores[game.id]}
                      onClick={() => handlePlayGame(game)}
                      onLeaderboard={() => handleOpenLeaderboard(game)}
                    />
                  ))}
                </Box>
              </Box>
            </Box>
          </>
        )}

        {view === 'arena' && activeGame && (
          <GameArena
            game={activeGame}
            user={user}
            userId={userId}
            username={username}
            profilePic={profilePic}
            myBestScore={soloScores[activeGame.id] || 0}
            onClose={handleBackToGrid}
            onScoreUpdate={handleScoreUpdate}
            onOpenLeaderboard={() => handleOpenLeaderboard(activeGame)}
            arenaCloseRef={arenaCloseRef}
            swipeBlockUntilRef={swipeBlockUntilRef}
            arenaIsPlayingRef={arenaIsPlayingRef}
            t={t}
          />
        )}

        {view === 'leaderboard' && leaderboardGame && (
          <GlobalLeaderboard gameId={leaderboardGame.id} userId={userId} onClose={handleBackToGrid} t={t} />
        )}
      </Box>
    </Dialog>
  );
};

export default JuicyGameHub;