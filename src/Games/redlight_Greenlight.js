import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Box,
    Typography,
    Button,
    IconButton,
    Chip,
    Tooltip,
    Avatar,
    LinearProgress,
    Dialog,
    DialogTitle,
    DialogContent
} from '@mui/material';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ReplayIcon from '@mui/icons-material/Replay';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

// ============================================================================
//  RED LIGHT, GREEN LIGHT 3D - LIVE HEAD-TO-HEAD DUO ARCADE
//  Exact UI Match:
//  - Squid Game sand arena with 3D perspective side walls and blue sky
//  - Top center: Digital black rectangular scoreboard with red LED "60" timer
//  - Top left: White Squid Game geometric icons (Square, Triangle, Circle)
//  - Far horizon: Dead branching tree, Giant robotic Doll, and Pink Guards
//  - Red finish line marked across the sand
//  - Crowd of contestants in teal tracksuits (#456, #067, etc.) with shadows
//  - Exact Title Screen: "RED LIGHT GREEN LIGHT", circular Pink Play Button, "TAP TO PLAY"
//  - Duo Mode: Synchronized head-to-head live running, freezing, and elimination
//  - Web Audio Synthesizer: Eerie Doll singing, robot servo turns, warning alarms, laser blast
// ============================================================================

const GAME_DURATION = 60; // 60 seconds countdown
const FINISH_LINE_POS = 100; // Target distance percentage (0% to 100%)
const PLAYER_SPEED = 0.55; // Distance units per frame while holding run
const NPC_COUNT = 14; // Background contestants
const SYNC_INTERVAL_MS = 90; // network update rate per player (~11/sec, same on every device)

// Web Audio API Synthesizer
class RedLightAudioSynthesizer {
    constructor() {
        this.ctx = null;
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

    // Eerie doll singing tune: "Mugunghwa kkochi pieot seumnida"
    playDollSing() {
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            // Melody note frequencies: G4, E4, E4, G4, A4, G4, E4, D4, E4
            const notes = [392, 329.6, 329.6, 392, 440, 392, 329.6, 293.7, 329.6];
            const durations = [0.22, 0.22, 0.22, 0.22, 0.28, 0.25, 0.25, 0.28, 0.45];

            let start = t;
            notes.forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.18, start);
                gain.gain.exponentialRampToValueAtTime(0.01, start + durations[i]);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(start);
                osc.stop(start + durations[i]);
                start += durations[i] * 0.95;
            });
        } catch (e) { }
    }

    // Robot servo head rotation snap
    playServoTurn() {
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(160, t);
            osc.frequency.linearRampToValueAtTime(420, t + 0.12);
            gain.gain.setValueAtTime(0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.14);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.14);
        } catch (e) { }
    }

    // Red light alert buzzer
    playRedAlert() {
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440, t);
            osc.frequency.linearRampToValueAtTime(220, t + 0.25);
            gain.gain.setValueAtTime(0.22, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.28);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.28);
        } catch (e) { }
    }

    // Elimination blast
    playElimination() {
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(140, t);
            osc.frequency.exponentialRampToValueAtTime(40, t + 0.35);
            gain.gain.setValueAtTime(0.35, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.35);
        } catch (e) { }
    }

    // Running footstep crunch
    playStep() {
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(120, t);
            osc.frequency.exponentialRampToValueAtTime(60, t + 0.05);
            gain.gain.setValueAtTime(0.1, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.05);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.05);
        } catch (e) { }
    }

    // Victory Fanfare
    playVictory() {
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + idx * 0.1);
                gain.gain.setValueAtTime(0.25, t + idx * 0.1);
                gain.gain.exponentialRampToValueAtTime(0.01, t + idx * 0.1 + 0.35);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + idx * 0.1);
                osc.stop(t + idx * 0.1 + 0.35);
            });
        } catch (e) { }
    }
}

// Initial Data Factory
export const redLightGreenLightInitialData = (player1, player2) => {
    const p1Id = String(player1?._id || player1?.id || 'p1');
    const p2Id = String(player2?._id || player2?.id || 'p2');
    return {
        gameType: 'redlight_greenlight',
        status: 'invited',
        player1,
        player2,
        p1Pos: 0,
        p2Pos: 0,
        p1Alive: true,
        p2Alive: true,
        p1Score: 0,
        p2Score: 0,
        scores: {
            [p1Id]: 0,
            [p2Id]: 0
        },
        phase: 'lobby', // 'lobby' | 'playing' | 'finished'
        dollState: 'green', // 'green' | 'turning' | 'red'
        timeLeft: GAME_DURATION,
        winnerId: null,
        gameStartedAt: null,
        turnPlayerId: p1Id,
        mode: 'live'
    };
};

export const RedLightGreenLightGame = ({
    gameData,
    userId,
    onSendGameMessage,
    isDarkTheme = true,
    soloMode = false
}) => {
    const canvasRef = useRef(null);
    const audioRef = useRef(null);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [showHowToPlay, setShowHowToPlay] = useState(false);

    // Local active state
    const finishLockRef = useRef(null);
    const rawData = gameData || {
        player1: { id: 'p1', username: 'Player 1', avatar: '' },
        player2: { id: 'p2', username: 'Player 2', avatar: '' },
        p1Pos: 0,
        p2Pos: 0,
        p1Alive: true,
        p2Alive: true,
        p1Score: 0,
        p2Score: 0,
        phase: 'lobby',
        dollState: 'green',
        timeLeft: GAME_DURATION,
        winnerId: null,
        status: 'active'
    };

    // Once a match is finished it stays finished: a late "playing" message coming from the
    // other device can no longer re-open the match.
    let activeData = rawData;
    if (rawData.phase === 'finished') {
        finishLockRef.current = rawData;
    } else if (finishLockRef.current) {
        if (
            rawData.phase === 'playing' &&
            rawData.gameStartedAt &&
            rawData.gameStartedAt === finishLockRef.current.gameStartedAt
        ) {
            activeData = finishLockRef.current;
        } else {
            finishLockRef.current = null;
        }
    }

    const {
        player1,
        player2,
        p1Pos = 0,
        p2Pos = 0,
        p1Alive = true,
        p2Alive = true,
        p1Score = 0,
        p2Score = 0,
        phase = 'lobby',
        dollState = 'green',
        timeLeft = GAME_DURATION,
        winnerId,
        status = 'active'
    } = activeData;

    const p1Id = String(player1?._id || player1?.id || 'p1');
    const p2Id = String(player2?._id || player2?.id || 'p2');
    const myId = String(userId || p1Id);
    const isP1 = myId === p1Id;
    const isP2 = myId === p2Id;

    // Local movement flags
    const [isHoldingRun, setIsHoldingRun] = useState(false);
    const isHoldingRunRef = useRef(false);
    const gameDataRef = useRef(activeData);
    const dollCycleTimerRef = useRef(null);
    const animationFrameRef = useRef(null);
    const onSendRef = useRef(onSendGameMessage);
    onSendRef.current = onSendGameMessage; // always the newest callback, no effect restarts
    const renderPosRef = useRef({ p1: 0, p2: 0 }); // smoothed positions used only for drawing

    // Always merge into the LATEST known state (never a stale snapshot), so one player's
    // update can't wipe out the other player's position / alive status.
    const sendState = useCallback((patch) => {
        const next = { ...(gameDataRef.current || {}), ...patch };
        gameDataRef.current = next;
        if (onSendRef.current) onSendRef.current(next);
        return next;
    }, []);

    // ── CANVAS DATA REF: updated immediately → zero-lag local rendering ──
    const canvasDataRef = useRef({
        p1Pos: p1Pos || 0,
        p2Pos: p2Pos || 0,
        p1Alive: p1Alive !== undefined ? p1Alive : true,
        p2Alive: p2Alive !== undefined ? p2Alive : true,
        timeLeft: timeLeft || GAME_DURATION,
        isHoldingRun: false
    });

    // Synchronized Doll rotation cycle parameters
    const [dollAngle, setDollAngle] = useState(180); // 180° = facing tree (Green), 0° = facing players (Red)
    const dollAngleRef = useRef(180);
    const dollStateRef = useRef('green');

    // NPC Runners for the crowd
    const npcsRef = useRef([]);
    useEffect(() => {
        const list = [];
        for (let i = 0; i < NPC_COUNT; i++) {
            list.push({
                id: i,
                x: (i + 1) / (NPC_COUNT + 1), // normalized 0..1 horizontal position
                y: Math.random() * 8, // starting position
                alive: true,
                speed: 0.15 + Math.random() * 0.25,
                hesitation: Math.random() * 0.4,
                animFrame: Math.floor(Math.random() * 20),
                number: String(100 + Math.floor(Math.random() * 800))
            });
        }
        npcsRef.current = list;
    }, []);

    useEffect(() => {
        audioRef.current = new RedLightAudioSynthesizer();
    }, []);

    useEffect(() => {
        const prev = gameDataRef.current || {};
        let merged = activeData;

        const sameMatch =
            !!activeData.gameStartedAt &&
            prev.gameStartedAt === activeData.gameStartedAt &&
            (prev.phase === 'playing' || prev.phase === 'finished') &&
            (activeData.phase === 'playing' || activeData.phase === 'finished');

        if (sameMatch) {
            // Inside one match positions only go forward and a dead player stays dead,
            // so a delayed / out-of-order network message can never rubber-band anyone.
            merged = { ...activeData };
            ['p1', 'p2'].forEach((k) => {
                merged[k + 'Pos'] = Math.max(prev[k + 'Pos'] || 0, activeData[k + 'Pos'] || 0);
                merged[k + 'Score'] = Math.max(prev[k + 'Score'] || 0, activeData[k + 'Score'] || 0);
                if (prev[k + 'Alive'] === false) merged[k + 'Alive'] = false;
            });
            if (prev.phase === 'playing' && activeData.phase === 'playing') {
                if (isP1 || soloMode) {
                    // Host owns the doll state + countdown
                    if (prev.dollState !== undefined) merged.dollState = prev.dollState;
                    if (prev.timeLeft !== undefined) merged.timeLeft = prev.timeLeft;
                } else if (prev.timeLeft !== undefined && activeData.timeLeft !== undefined) {
                    merged.timeLeft = Math.min(prev.timeLeft, activeData.timeLeft);
                }
            }
        }

        gameDataRef.current = merged;
        // Sync state into canvas ref (opponent position, alive status, timer)
        canvasDataRef.current = {
            ...canvasDataRef.current,
            p1Pos: merged.p1Pos !== undefined ? merged.p1Pos : canvasDataRef.current.p1Pos,
            p2Pos: merged.p2Pos !== undefined ? merged.p2Pos : canvasDataRef.current.p2Pos,
            p1Alive: merged.p1Alive !== undefined ? merged.p1Alive : true,
            p2Alive: merged.p2Alive !== undefined ? merged.p2Alive : true,
            timeLeft: merged.timeLeft !== undefined ? merged.timeLeft : GAME_DURATION
        };
    }, [activeData, isP1, soloMode]);

    // Audio helper
    const playSfx = useCallback((type) => {
        if (!soundEnabled || !audioRef.current) return;
        try {
            if (type === 'sing') audioRef.current.playDollSing();
            else if (type === 'servo') audioRef.current.playServoTurn();
            else if (type === 'alert') audioRef.current.playRedAlert();
            else if (type === 'elim') audioRef.current.playElimination();
            else if (type === 'step') audioRef.current.playStep();
            else if (type === 'victory') audioRef.current.playVictory();
        } catch (e) { }
    }, [soundEnabled]);

    // ── DOLL STATE CYCLE ENGINE (Leader P1 controls Doll cycle to keep it 100% sync) ──
    useEffect(() => {
        if (phase !== 'playing') {
            clearInterval(dollCycleTimerRef.current);
            return;
        }

        // Only Player 1 (or solo) drives the state schedule, then broadcasts state
        if (isP1 || soloMode) {
            let isMounted = true;

            const runDollCycle = () => {
                if (!isMounted) return;

                // Phase 1: GREEN LIGHT (Doll looking away, singing)
                dollStateRef.current = 'green';
                dollAngleRef.current = 180;
                setDollAngle(180);
                playSfx('sing');

                broadcastDollState('green');

                // Green light lasts 2.5s to 4.5s
                const greenDuration = 2800 + Math.random() * 1800;

                dollCycleTimerRef.current = setTimeout(() => {
                    if (!isMounted) return;

                    // Phase 2: TURNING HEAD (Warning servo sound!)
                    dollStateRef.current = 'turning';
                    broadcastDollState('turning');
                    playSfx('servo');

                    // Smooth turning transition: 600ms
                    let startTurn = Date.now();
                    const turnInterval = setInterval(() => {
                        const elapsed = Date.now() - startTurn;
                        const progress = Math.min(1, elapsed / 600);
                        dollAngleRef.current = 180 * (1 - progress);
                        setDollAngle(dollAngleRef.current);
                        if (progress >= 1) clearInterval(turnInterval);
                    }, 30);

                    setTimeout(() => {
                        if (!isMounted) return;

                        // Phase 3: RED LIGHT (Doll facing players, scanning eyes!)
                        dollStateRef.current = 'red';
                        dollAngleRef.current = 0;
                        setDollAngle(0);
                        playSfx('alert');
                        broadcastDollState('red');

                        // Red light lasts 2.2s to 3.8s
                        const redDuration = 2200 + Math.random() * 1600;

                        dollCycleTimerRef.current = setTimeout(() => {
                            if (!isMounted) return;

                            // Phase 4: Head turns back to tree
                            playSfx('servo');
                            dollStateRef.current = 'turning';
                            let startBack = Date.now();
                            const backInterval = setInterval(() => {
                                const elapsed = Date.now() - startBack;
                                const progress = Math.min(1, elapsed / 500);
                                dollAngleRef.current = 180 * progress;
                                setDollAngle(dollAngleRef.current);
                                if (progress >= 1) clearInterval(backInterval);
                            }, 30);

                            setTimeout(() => {
                                if (isMounted) runDollCycle();
                            }, 550);
                        }, redDuration);
                    }, 650);
                }, greenDuration);
            };

            runDollCycle();

            return () => {
                isMounted = false;
                clearTimeout(dollCycleTimerRef.current);
            };
        }
    }, [phase, isP1, soloMode, playSfx]);

    // Synchronize doll state from gameData for Player 2
    useEffect(() => {
        if (!isP1 && !soloMode && dollState) {
            dollStateRef.current = dollState;
            if (dollState === 'green') {
                dollAngleRef.current = 180;
                setDollAngle(180);
            } else if (dollState === 'red') {
                dollAngleRef.current = 0;
                setDollAngle(0);
                playSfx('alert');
            } else if (dollState === 'turning') {
                dollAngleRef.current = 90;
                setDollAngle(90);
                playSfx('servo');
            }
        }
    }, [dollState, isP1, soloMode, playSfx]);

    // Broadcast doll state update
    const broadcastDollState = (newDollState) => {
        sendState({ dollState: newDollState });
    };

    // ── GAME COUNTDOWN TIMER ───────────────────────────────────────────
    useEffect(() => {
        if (phase !== 'playing') return;
        if (isP1 || soloMode) {
            const timer = setInterval(() => {
                const gd = gameDataRef.current || activeData;
                if (gd.phase === 'finished') {
                    clearInterval(timer);
                    return;
                }
                const nextTime = Math.max(0, (gd.timeLeft !== undefined ? gd.timeLeft : GAME_DURATION) - 1);

                if (nextTime === 0) {
                    // Time expired! Evaluate winner
                    clearInterval(timer);
                    const p1Crossed = gd.p1Pos >= FINISH_LINE_POS;
                    const p2Crossed = gd.p2Pos >= FINISH_LINE_POS;
                    let winId = 'draw';
                    if (p1Crossed && !p2Crossed) winId = p1Id;
                    else if (p2Crossed && !p1Crossed) winId = p2Id;
                    else if (gd.p1Pos > gd.p2Pos) winId = p1Id;
                    else if (gd.p2Pos > gd.p1Pos) winId = p2Id;

                    sendState({
                        timeLeft: 0,
                        phase: 'finished',
                        status: 'finished',
                        winnerId: winId
                    });
                } else {
                    sendState({ timeLeft: nextTime });
                }
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [phase, isP1, soloMode, p1Id, p2Id, sendState]);

    // ── RUN / HOLD HANDLERS (Pointer Events – works for touch + mouse) ──
    const handleStartHold = useCallback((e) => {
        if (e && e.cancelable) e.preventDefault();
        if (phase !== 'playing') return;
        const gd = gameDataRef.current || activeData;
        const amAlive = isP1 ? gd.p1Alive : gd.p2Alive;
        if (!amAlive) return;
        // Mobile: keep the touch attached to the button even if the finger drifts off it
        if (e && e.currentTarget && e.currentTarget.setPointerCapture && e.pointerId !== undefined) {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { }
        }
        isHoldingRunRef.current = true;
        setIsHoldingRun(true);
        canvasDataRef.current = { ...canvasDataRef.current, isHoldingRun: true };
    }, [phase, isP1]);

    const handleEndHold = useCallback((e) => {
        if (e && e.cancelable) e.preventDefault();
        const wasHolding = isHoldingRunRef.current;
        isHoldingRunRef.current = false;
        setIsHoldingRun(false);
        canvasDataRef.current = { ...canvasDataRef.current, isHoldingRun: false };

        // Push the exact stop position right away so the opponent sees us freeze at the right spot
        if (wasHolding) {
            const k = isP1 ? 'p1' : 'p2';
            const gd = gameDataRef.current;
            if (gd && gd.phase === 'playing' && gd[k + 'Alive'] !== false) {
                const pos = canvasDataRef.current[k + 'Pos'] || 0;
                sendState({ [k + 'Pos']: pos, [k + 'Score']: Math.round(pos * 10) });
            }
        }
    }, [isP1, sendState]);

    // Keyboard Spacebar / Arrow Up support
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                if (!isHoldingRunRef.current) handleStartHold();
            }
        };
        const handleKeyUp = (e) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                handleEndHold();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [phase, handleStartHold, handleEndHold]);

    // Mobile safety: if the app / tab goes to background or loses focus, stop running
    useEffect(() => {
        const stop = () => {
            if (isHoldingRunRef.current) handleEndHold();
        };
        const onVisibility = () => {
            if (document.hidden) stop();
        };
        window.addEventListener('blur', stop);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            window.removeEventListener('blur', stop);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [handleEndHold]);

    // ── LOCAL PLAYER RUN LOOP & RED LIGHT DETECTION ────────────────────
    useEffect(() => {
        if (phase !== 'playing') return;

        let stepInterval = 0;
        let lastFrameTime = 0;
        let lastSyncTime = 0;
        let lastBotSyncTime = 0;
        const myKey = isP1 ? 'p1' : 'p2';
        const myPosKey = myKey + 'Pos';
        const myAliveKey = myKey + 'Alive';
        const myScoreKey = myKey + 'Score';

        const gameLoop = (now) => {
            const t = typeof now === 'number' ? now : performance.now();
            // Frame-rate independent movement: 1 unit = one frame at 60fps, so a 120Hz phone
            // does not run twice as fast as a 60Hz one in a live match.
            const dt = lastFrameTime ? Math.min(3, Math.max(0, (t - lastFrameTime) / 16.667)) : 1;
            lastFrameTime = t;

            const gd = gameDataRef.current || activeData;
            const amAlive = gd[myAliveKey] !== false;
            // My own runner is driven by the LOCAL position (never waits for the network echo)
            const myCurrentPos = canvasDataRef.current[myPosKey] || 0;

            // 1. If holding run and alive
            if (isHoldingRunRef.current && amAlive && myCurrentPos < FINISH_LINE_POS) {
                stepInterval++;
                if (stepInterval % 12 === 0) playSfx('step');

                // Check if RED LIGHT is active while moving!
                if (dollStateRef.current === 'red') {
                    // BUSTED! ELIMINATED!
                    isHoldingRunRef.current = false;
                    setIsHoldingRun(false);
                    canvasDataRef.current = { ...canvasDataRef.current, isHoldingRun: false, [myAliveKey]: false };
                    playSfx('elim');

                    const p1Now = isP1 ? myCurrentPos : gd.p1Pos;
                    const p2Now = isP1 ? gd.p2Pos : myCurrentPos;
                    const otherAlive = isP1 ? gd.p2Alive : gd.p1Alive;
                    const patch = {
                        [myPosKey]: myCurrentPos,
                        [myAliveKey]: false,
                        [myScoreKey]: Math.round(myCurrentPos * 10)
                    };

                    // If both eliminated or opponent already crossed
                    if (!otherAlive) {
                        patch.phase = 'finished';
                        patch.status = 'finished';
                        patch.winnerId = p1Now > p2Now ? p1Id : (p2Now > p1Now ? p2Id : 'draw');
                    } else if (soloMode) {
                        patch.phase = 'finished';
                        patch.status = 'finished';
                        patch.winnerId = p2Id;
                    }

                    sendState(patch);
                    animationFrameRef.current = requestAnimationFrame(gameLoop);
                    return;
                }

                // Advance position forward
                const newPos = Math.min(FINISH_LINE_POS, myCurrentPos + PLAYER_SPEED * dt);

                // Check if reached finish line!
                if (newPos >= FINISH_LINE_POS) {
                    isHoldingRunRef.current = false;
                    setIsHoldingRun(false);
                    canvasDataRef.current = { ...canvasDataRef.current, isHoldingRun: false, [myPosKey]: FINISH_LINE_POS };
                    playSfx('victory');

                    sendState({
                        [myPosKey]: FINISH_LINE_POS,
                        [myScoreKey]: 1000 + (gd.timeLeft || 0) * 20,
                        phase: 'finished',
                        status: 'finished',
                        winnerId: myId
                    });
                    animationFrameRef.current = requestAnimationFrame(gameLoop);
                    return;
                }

                // Immediately update canvas + local state for zero-lag rendering
                canvasDataRef.current = { ...canvasDataRef.current, [myPosKey]: newPos };
                gameDataRef.current = { ...gd, [myPosKey]: newPos, [myScoreKey]: Math.round(newPos * 10) };

                // Time-based network sync (same rate on every device)
                if (t - lastSyncTime >= SYNC_INTERVAL_MS) {
                    lastSyncTime = t;
                    sendState({});
                }
            }

            // 2. Solo Bot AI runner logic
            if (soloMode) {
                const g = gameDataRef.current || gd;
                const botPos = canvasDataRef.current.p2Pos || 0;
                if (g.p2Alive !== false && botPos < FINISH_LINE_POS && dollStateRef.current === 'green') {
                    // Bot runs forward smoothly
                    const botNextPos = Math.min(FINISH_LINE_POS, botPos + PLAYER_SPEED * 0.92 * dt);
                    if (botNextPos >= FINISH_LINE_POS) {
                        playSfx('victory');
                        canvasDataRef.current = { ...canvasDataRef.current, p2Pos: FINISH_LINE_POS };
                        sendState({
                            p2Pos: FINISH_LINE_POS,
                            p2Score: 1000,
                            phase: 'finished',
                            status: 'finished',
                            winnerId: p2Id
                        });
                        animationFrameRef.current = requestAnimationFrame(gameLoop);
                        return;
                    }
                    canvasDataRef.current = { ...canvasDataRef.current, p2Pos: botNextPos };
                    gameDataRef.current = { ...g, p2Pos: botNextPos };
                    if (t - lastBotSyncTime >= SYNC_INTERVAL_MS) {
                        lastBotSyncTime = t;
                        sendState({});
                    }
                }
            }

            // 3. Update NPC runners
            npcsRef.current.forEach((npc) => {
                if (!npc.alive) return;
                if (dollStateRef.current === 'green') {
                    npc.y += npc.speed;
                    npc.animFrame++;
                } else if (dollStateRef.current === 'red') {
                    // 8% chance an NPC gets eliminated during red light for cinematic atmosphere
                    if (Math.random() < 0.003) {
                        npc.alive = false;
                    }
                }
            });

            animationFrameRef.current = requestAnimationFrame(gameLoop);
        };

        animationFrameRef.current = requestAnimationFrame(gameLoop);
        return () => cancelAnimationFrame(animationFrameRef.current);
    }, [phase, isP1, soloMode, myId, p1Id, p2Id, sendState, playSfx]);

    // ── START GAME FROM TAP TO PLAY ────────────────────────────────────
    const handleStartGame = () => {
        playSfx('servo');
        const gd = gameDataRef.current || activeData;
        const startedGd = {
            ...gd,
            phase: 'playing',
            status: 'active',
            p1Pos: 0,
            p2Pos: 0,
            p1Alive: true,
            p2Alive: true,
            timeLeft: GAME_DURATION,
            dollState: 'green',
            winnerId: null,
            gameStartedAt: Date.now()
        };
        if (onSendGameMessage) onSendGameMessage(startedGd);
    };

    // ── REMATCH / PLAY AGAIN ───────────────────────────────────────────
    const handleRematch = () => {
        playSfx('servo');
        const fresh = redLightGreenLightInitialData(player1, player2);
        fresh.status = 'active';
        fresh.phase = 'playing';
        fresh.gameStartedAt = Date.now();
        if (onSendGameMessage) onSendGameMessage(fresh);
    };

    // ── CANVAS RESIZE: crisp rendering on any screen/DPR ────────────────
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const parent = canvas.parentElement;
        if (!parent) return;
        const ro = new ResizeObserver(() => {
            const { width } = parent.getBoundingClientRect();
            if (width < 1) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(width * dpr * (10 / 16));
        });
        ro.observe(parent);
        return () => ro.disconnect();
    }, []);

    // ── CANVAS 3D RENDERING LOOP ───────────────────────────────────────
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animId;

        const render = () => {
            // Read from refs every frame → instant update, zero network-lag
            const { p1Pos: p1Target, p2Pos: p2Target, p1Alive, p2Alive, timeLeft, isHoldingRun: holdRun } = canvasDataRef.current;

            // Draw in a fixed 640x400 logical space and scale it to the real canvas,
            // so the arena looks the same on small phones, big phones and desktop.
            const k = canvas.width / 640;
            const w = 640;
            const h = canvas.height / k;
            // Small screens get slightly bigger HUD text so it stays readable
            const ui = Math.min(1.7, Math.max(1, 640 / (canvas.clientWidth || 640)));

            // My own runner is drawn exactly where I am; the opponent glides between network updates
            const rp = renderPosRef.current;
            const glide = (cur, target, isOwn) => {
                const diff = target - cur;
                if (isOwn || Math.abs(diff) > 25) return target;
                return cur + diff * 0.25;
            };
            const p1Pos = glide(rp.p1, p1Target, isP1);
            const p2Pos = glide(rp.p2, p2Target, isP2);
            const p1Moving = Math.abs(p1Pos - rp.p1) > 0.02;
            const p2Moving = Math.abs(p2Pos - rp.p2) > 0.02;
            rp.p1 = p1Pos;
            rp.p2 = p2Pos;

            // 1. Clear background
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.scale(k, k);

            // 2. Sky gradient
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.45);
            skyGrad.addColorStop(0, '#38bdf8');
            skyGrad.addColorStop(0.7, '#7dd3fc');
            skyGrad.addColorStop(1, '#bae6fd');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h * 0.45);

            // 3. Distant horizon landscape
            ctx.fillStyle = '#caa36c';
            ctx.fillRect(0, h * 0.4, w, h * 0.05);

            // 4. Sandy Arena Ground (Linear perspective)
            const sandGrad = ctx.createLinearGradient(0, h * 0.42, 0, h);
            sandGrad.addColorStop(0, '#caa266');
            sandGrad.addColorStop(0.4, '#eab308');
            sandGrad.addColorStop(1, '#ca8a04');
            ctx.fillStyle = sandGrad;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.42);
            ctx.lineTo(w, h * 0.42);
            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.fill();

            // Sand perspective grid lines
            ctx.strokeStyle = 'rgba(161, 98, 7, 0.2)';
            ctx.lineWidth = 1;
            const vanX = w * 0.5;
            const vanY = h * 0.42;
            for (let x = -w * 0.5; x <= w * 1.5; x += w * 0.15) {
                ctx.beginPath();
                ctx.moveTo(vanX, vanY);
                ctx.lineTo(x, h);
                ctx.stroke();
            }

            // 5. Side Concrete Walls in 3D perspective
            // Left Wall
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(w * 0.08, h * 0.42);
            ctx.lineTo(w * 0.08, h);
            ctx.lineTo(0, h);
            ctx.closePath();
            ctx.fill();

            // Left Wall Top Rim
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Right Wall
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.moveTo(w, 0);
            ctx.lineTo(w * 0.92, h * 0.42);
            ctx.lineTo(w * 0.92, h);
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fill();

            // Right Wall Top Rim
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.stroke();

            // 6. RED FINISH LINE across the arena
            const finishY = h * 0.46;
            ctx.fillStyle = '#ef4444';
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 10;
            ctx.fillRect(w * 0.1, finishY, w * 0.8, 6);
            ctx.shadowBlur = 0;

            // 7. THE DEAD BARE TREE at the end
            const treeX = w * 0.5;
            const treeY = h * 0.42;
            ctx.fillStyle = '#271c19';
            // Trunk
            ctx.beginPath();
            ctx.moveTo(treeX - 8, treeY);
            ctx.lineTo(treeX - 14, treeY - 70);
            ctx.lineTo(treeX + 14, treeY - 70);
            ctx.lineTo(treeX + 8, treeY);
            ctx.closePath();
            ctx.fill();

            // Bare Branches
            ctx.strokeStyle = '#271c19';
            ctx.lineWidth = 3;
            [
                [-25, -95], [-45, -80], [30, -95], [50, -80], [-15, -110], [15, -110]
            ].forEach(([bx, by]) => {
                ctx.beginPath();
                ctx.moveTo(treeX, treeY - 60);
                ctx.lineTo(treeX + bx, treeY + by);
                ctx.stroke();
            });

            // 8. PINK GUARDS flanking the tree
            const drawPinkGuard = (gx, gy) => {
                // Hooded Pink Suit
                ctx.fillStyle = '#ec4899';
                ctx.beginPath();
                ctx.ellipse(gx, gy - 20, 9, 18, 0, 0, Math.PI * 2);
                ctx.fill();
                // Black Mask with white shape
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(gx, gy - 32, 7, 0, Math.PI * 2);
                ctx.fill();
                // White symbol on mask
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(gx - 2.5, gy - 34.5, 5, 5);
            };
            drawPinkGuard(treeX - 45, treeY);
            drawPinkGuard(treeX + 45, treeY);

            // 9. THE GIANT CREEPY DOLL
            const dollX = treeX;
            const dollY = treeY;

            // Doll body (Orange dress + yellow shirt)
            // Legs & white socks
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(dollX - 7, dollY - 14, 4, 14);
            ctx.fillRect(dollX + 3, dollY - 14, 4, 14);
            // Black shoes
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(dollX - 8, dollY - 3, 6, 4);
            ctx.fillRect(dollX + 2, dollY - 3, 6, 4);

            // Orange Dress
            ctx.fillStyle = '#ea580c';
            ctx.beginPath();
            ctx.moveTo(dollX - 16, dollY - 14);
            ctx.lineTo(dollX + 16, dollY - 14);
            ctx.lineTo(dollX + 10, dollY - 40);
            ctx.lineTo(dollX - 10, dollY - 40);
            ctx.closePath();
            ctx.fill();

            // Yellow top collar & arms
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(dollX, dollY - 42, 10, 0, Math.PI * 2);
            ctx.fill();
            // Arms
            ctx.fillRect(dollX - 16, dollY - 40, 5, 18);
            ctx.fillRect(dollX + 11, dollY - 40, 5, 18);

            // Doll Head (Rotates 0° to 180°)
            const currentAngle = dollAngleRef.current;
            const isFacingPlayers = currentAngle < 45;

            ctx.save();
            ctx.translate(dollX, dollY - 56);

            // Head porcelain circle
            ctx.fillStyle = '#fed7aa';
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();

            // Pigtails Hair
            ctx.fillStyle = '#1e1b4b';
            ctx.beginPath();
            ctx.arc(0, -4, 14, Math.PI, Math.PI * 2);
            ctx.fill();
            // Left and right pigtail buns
            ctx.beginPath();
            ctx.arc(-15, 0, 6, 0, Math.PI * 2);
            ctx.arc(15, 0, 6, 0, Math.PI * 2);
            ctx.fill();

            // If facing players: Draw creepy face + glowing red scanning eyes
            if (isFacingPlayers) {
                // Red hairpins
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(-10, -10, 4, 3);
                ctx.fillRect(6, -10, 4, 3);

                // Cheeks
                ctx.fillStyle = '#fca5a5';
                ctx.beginPath();
                ctx.arc(-6, 3, 3, 0, Math.PI * 2);
                ctx.arc(6, 3, 3, 0, Math.PI * 2);
                ctx.fill();

                // Eyes (Glowing Crimson Red during Red Light!)
                ctx.fillStyle = dollStateRef.current === 'red' ? '#ef4444' : '#0f172a';
                ctx.shadowColor = '#ef4444';
                ctx.shadowBlur = dollStateRef.current === 'red' ? 12 : 0;
                ctx.beginPath();
                ctx.arc(-5, -2, 2.5, 0, Math.PI * 2);
                ctx.arc(5, -2, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Small creepy mouth
                ctx.strokeStyle = '#dc2626';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.arc(0, 6, 3, 0, Math.PI);
                ctx.stroke();

                // Red Scanning Laser Beams projecting down arena during RED LIGHT!
                if (dollStateRef.current === 'red') {
                    ctx.restore();
                    ctx.save();
                    const scanGrad = ctx.createRadialGradient(dollX, dollY - 56, 5, dollX, h * 0.75, w * 0.45);
                    scanGrad.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
                    scanGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.15)');
                    scanGrad.addColorStop(1, 'transparent');
                    ctx.fillStyle = scanGrad;
                    ctx.beginPath();
                    ctx.moveTo(dollX - 10, dollY - 56);
                    ctx.lineTo(w * 0.1, h);
                    ctx.lineTo(w * 0.9, h);
                    ctx.lineTo(dollX + 10, dollY - 56);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                    ctx.save();
                    ctx.translate(dollX, dollY - 56);
                }
            } else {
                // Back of head (all dark navy hair)
                ctx.fillStyle = '#1e1b4b';
                ctx.beginPath();
                ctx.arc(0, 0, 14, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 10. NPC RUNNERS (Crowd of contestants in teal tracksuits)
            npcsRef.current.forEach((npc) => {
                // Depth perspective projection
                const progress = Math.min(1, npc.y / FINISH_LINE_POS);
                const ny = h * 0.88 - progress * (h * 0.42);
                const spread = w * (0.2 + progress * 0.4);
                const nx = w * 0.5 - spread * 0.5 + npc.x * spread;
                const scale = 0.5 + (1 - progress) * 0.5;

                // Shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                ctx.beginPath();
                ctx.ellipse(nx, ny + 3 * scale, 12 * scale, 4 * scale, 0, 0, Math.PI * 2);
                ctx.fill();

                if (!npc.alive) {
                    // Fallen contestant
                    ctx.fillStyle = '#0d9488';
                    ctx.fillRect(nx - 14 * scale, ny - 6 * scale, 28 * scale, 8 * scale);
                    ctx.fillStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.arc(nx + 8 * scale, ny, 3 * scale, 0, Math.PI * 2);
                    ctx.fill();
                    return;
                }

                // Teal Tracksuit Body (Back view)
                ctx.fillStyle = '#0d9488';
                ctx.beginPath();
                ctx.ellipse(nx, ny - 18 * scale, 10 * scale, 15 * scale, 0, 0, Math.PI * 2);
                ctx.fill();

                // White side stripes
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5 * scale;
                ctx.stroke();

                // Legs
                const legSwing = Math.sin(npc.animFrame * 0.4) * 6 * scale;
                ctx.fillStyle = '#0d9488';
                ctx.fillRect(nx - 7 * scale, ny - 10 * scale, 5 * scale, 12 * scale + legSwing);
                ctx.fillRect(nx + 2 * scale, ny - 10 * scale, 5 * scale, 12 * scale - legSwing);

                // Head
                ctx.fillStyle = '#1e1b4b';
                ctx.beginPath();
                ctx.arc(nx, ny - 34 * scale, 7 * scale, 0, Math.PI * 2);
                ctx.fill();
            });

            // 11. PLAYER 1 (YOU / LEFT LANE) & PLAYER 2 (OPPONENT / RIGHT LANE)
            const renderPlayer = (name, num, pos, isAlive, isMe, isLeftLane, isMoving) => {
                const progress = Math.min(1, pos / FINISH_LINE_POS);
                const py = h * 0.88 - progress * (h * 0.42);
                const laneOffset = isLeftLane ? -w * 0.14 : w * 0.14;
                const px = w * 0.5 + laneOffset * (1 - progress * 0.4);
                const scale = 0.65 + (1 - progress) * 0.45;

                // Realistic Ground Shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
                ctx.beginPath();
                ctx.ellipse(px, py + 4 * scale, 16 * scale, 6 * scale, 0, 0, Math.PI * 2);
                ctx.fill();

                if (!isAlive) {
                    // Eliminated player icon
                    ctx.fillStyle = '#0d9488';
                    ctx.fillRect(px - 18 * scale, py - 8 * scale, 36 * scale, 10 * scale);
                    ctx.fillStyle = '#ef4444';
                    ctx.font = `bold ${Math.round(11 * scale * ui)}px sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.fillText('❌ ELIMINATED', px, py - 18 * scale);
                    return;
                }

                // Active Player Glow Ring
                ctx.strokeStyle = isMe ? '#facc15' : '#38bdf8';
                ctx.lineWidth = 2.5 * scale;
                ctx.beginPath();
                ctx.ellipse(px, py + 4 * scale, 18 * scale, 7 * scale, 0, 0, Math.PI * 2);
                ctx.stroke();

                // Teal Tracksuit Body (Back View)
                ctx.fillStyle = '#0f766e';
                ctx.beginPath();
                ctx.ellipse(px, py - 22 * scale, 13 * scale, 18 * scale, 0, 0, Math.PI * 2);
                ctx.fill();

                // White side stripes
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2 * scale;
                ctx.stroke();

                // Number on back (#456 / #067)
                ctx.fillStyle = '#ffffff';
                ctx.font = `bold ${Math.round(8 * scale)}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(num, px, py - 20 * scale);

                // Animated Running Legs
                const runCycle = (isMe ? holdRun : isMoving) ? Math.sin(Date.now() * 0.02) * 8 * scale : 0;
                ctx.fillStyle = '#0f766e';
                ctx.fillRect(px - 9 * scale, py - 12 * scale, 6 * scale, 15 * scale + runCycle);
                ctx.fillRect(px + 3 * scale, py - 12 * scale, 6 * scale, 15 * scale - runCycle);

                // White Shoes
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(px - 10 * scale, py + 3 * scale + runCycle, 7 * scale, 4 * scale);
                ctx.fillRect(px + 2 * scale, py + 3 * scale - runCycle, 7 * scale, 4 * scale);

                // Head (Black hair)
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(px, py - 42 * scale, 9 * scale, 0, Math.PI * 2);
                ctx.fill();

                // Name Tag Floating Badge
                ctx.fillStyle = isMe ? '#facc15' : '#38bdf8';
                ctx.font = `bold ${Math.round(11 * scale * ui)}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(isMe ? `★ YOU (${Math.round(pos)}%)` : `${name} (${Math.round(pos)}%)`, px, py - 56 * scale);
            };

            // Draw P1 (left) and P2 (right)
            renderPlayer(player1?.username || 'P1', '#456', p1Pos, p1Alive, isP1, true, p1Moving);
            renderPlayer(player2?.username || 'P2', '#067', p2Pos, p2Alive, isP2, false, p2Moving);

            // 12. TOP LEFT SQUID GAME ICON (Circle, Triangle, Square)
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = 2.5;
            // Circle
            ctx.beginPath();
            ctx.arc(w * 0.08, 28, 8, 0, Math.PI * 2);
            ctx.stroke();
            // Triangle
            ctx.beginPath();
            ctx.moveTo(w * 0.08 + 18, 36);
            ctx.lineTo(w * 0.08 + 26, 20);
            ctx.lineTo(w * 0.08 + 34, 36);
            ctx.closePath();
            ctx.stroke();
            // Square
            ctx.strokeRect(w * 0.08 + 42, 20, 16, 16);

            // 13. TOP SCOREBOARD (Digital LED Display "60")
            const boxW = 84 * ui;
            const boxH = 36 * ui;
            const boxX = w * 0.5 - boxW * 0.5;
            const boxY = 14;

            ctx.fillStyle = '#000000';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.5;
            ctx.fillRect(boxX, boxY, boxW, boxH);
            ctx.strokeRect(boxX, boxY, boxW, boxH);

            // Digital Red LED digits
            ctx.fillStyle = '#ef4444';
            ctx.font = `bold ${Math.round(22 * ui)}px monospace`;
            ctx.textAlign = 'center';
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 8;
            ctx.fillText(String(timeLeft).padStart(2, '0'), w * 0.5, boxY + 26 * ui);
            ctx.shadowBlur = 0;

            ctx.setTransform(1, 0, 0, 1, 0, 0);
            animId = requestAnimationFrame(render);
        };

        animId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(animId);
        // Positions, alive & timer are read from canvasDataRef on each frame – no re-mount needed
    }, [isP1, isP2, player1, player2]);

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: { xs: '100%', sm: 680 },
                mx: 'auto',
                my: 'auto',
                p: { xs: 0.8, sm: 2.5 },
                color: '#fff',
                borderRadius: { xs: 2, sm: 4 },
                background: 'linear-gradient(145deg, #09090b, #18181b)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(236, 72, 153, 0.3)',
                fontFamily: "'Inter', sans-serif",
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* ── TOP HEADER ───────────────────────────────────────────────── */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1.5,
                    pb: 1,
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'linear-gradient(135deg, #ef4444, #10b981)',
                            color: '#fff',
                            fontSize: '1.2rem',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)'
                        }}
                    >
                        🚦
                    </Box>
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.15rem' }, letterSpacing: '-0.02em' }}>
                                Red Light, Green Light
                            </Typography>
                            <Chip
                                label="LIVE DUO"
                                size="small"
                                sx={{
                                    height: 20,
                                    fontSize: '0.68rem',
                                    fontWeight: 800,
                                    background: 'linear-gradient(135deg, #ec4899, #db2777)',
                                    color: '#fff',
                                    px: 0.5
                                }}
                            />
                        </Box>
                        <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                            Head-to-Head Survival Race • Hold to Run, Release to Freeze!
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                    <Tooltip title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}>
                        <IconButton size="small" onClick={() => setSoundEnabled(!soundEnabled)} sx={{ color: '#cbd5e1' }}>
                            {soundEnabled ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="How to Play">
                        <IconButton size="small" onClick={() => setShowHowToPlay(true)} sx={{ color: '#cbd5e1' }}>
                            <HelpOutlineIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {/* ── LIVE DUO STATUS BAR ─────────────────────────────────────── */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto 1fr',
                    alignItems: 'center',
                    gap: { xs: 0.5, sm: 1.5 },
                    p: { xs: 0.7, sm: 1.2 },
                    mb: { xs: 0.8, sm: 1.5 },
                    borderRadius: 2.5,
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)'
                }}
            >
                {/* Player 1 Card */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
                    <Avatar
                        src={player1?.avatar}
                        sx={{ width: { xs: 28, sm: 34 }, height: { xs: 28, sm: 34 }, border: '2px solid #facc15', bgcolor: '#0f766e', fontWeight: 800, fontSize: { xs: '0.7rem', sm: '0.85rem' } }}
                    >
                        456
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.72rem', sm: '0.82rem' }, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: { xs: 60, sm: 'unset' } }}>
                                {player1?.username || 'P1'}
                            </Typography>
                            {isP1 && <Chip label="YOU" size="small" sx={{ height: 14, fontSize: '0.55rem', bgcolor: '#facc15', color: '#000', fontWeight: 800 }} />}
                        </Box>
                        <Typography sx={{ fontSize: { xs: '0.68rem', sm: '0.75rem' }, fontWeight: 700, color: p1Alive ? '#10b981' : '#ef4444' }}>
                            {p1Alive ? `${Math.round(p1Pos)}%` : '☠️ Out'}
                        </Typography>
                    </Box>
                </Box>

                {/* Center Light State Gauge */}
                <Box sx={{ textAlign: 'center' }}>
                    <Chip
                        label={
                            dollState === 'green'
                                ? '🟢 GO!'
                                : (dollState === 'red' ? '🔴 STOP!' : '🟡 ...')
                        }
                        sx={{
                            fontWeight: 900,
                            fontSize: { xs: '0.7rem', sm: '0.78rem' },
                            height: { xs: 24, sm: 'auto' },
                            bgcolor: dollState === 'green'
                                ? '#10b981'
                                : (dollState === 'red' ? '#ef4444' : '#eab308'),
                            color: '#fff',
                            boxShadow: dollState === 'red'
                                ? '0 0 16px rgba(239, 68, 68, 0.8)'
                                : (dollState === 'green' ? '0 0 16px rgba(16, 185, 129, 0.8)' : 'none')
                        }}
                    />
                </Box>

                {/* Player 2 Card */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: { xs: 0.5, sm: 1 } }}>
                    <Box sx={{ textAlign: 'right', minWidth: 0 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                            {isP2 && <Chip label="YOU" size="small" sx={{ height: 14, fontSize: '0.55rem', bgcolor: '#38bdf8', color: '#000', fontWeight: 800 }} />}
                            <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.72rem', sm: '0.82rem' }, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: { xs: 60, sm: 'unset' } }}>
                                {player2?.username || 'P2'}
                            </Typography>
                        </Box>
                        <Typography sx={{ fontSize: { xs: '0.68rem', sm: '0.75rem' }, fontWeight: 700, color: p2Alive ? '#38bdf8' : '#ef4444' }}>
                            {p2Alive ? `${Math.round(p2Pos)}%` : '☠️ Out'}
                        </Typography>
                    </Box>
                    <Avatar
                        src={player2?.avatar}
                        sx={{ width: { xs: 28, sm: 34 }, height: { xs: 28, sm: 34 }, border: '2px solid #38bdf8', bgcolor: '#0f766e', fontWeight: 800, fontSize: { xs: '0.7rem', sm: '0.85rem' } }}
                    >
                        067
                    </Avatar>
                </Box>
            </Box>

            {/* ── 3D CANVAS ARENA VIEWPORT ─────────────────────────────────── */}
            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    borderRadius: { xs: 2, sm: 3 },
                    overflow: 'hidden',
                    border: '2px solid rgba(255, 255, 255, 0.15)',
                    background: '#000',
                    aspectRatio: '16/10',
                    userSelect: 'none',
                    touchAction: 'none',
                    WebkitUserSelect: 'none'
                }}
            >
                <canvas
                    ref={canvasRef}
                    width={640}
                    height={400}
                    style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }}
                />

                {/* ── START SCREEN OVERLAY (MATCHING SCREENSHOT EXACT UI) ─────── */}
                {phase === 'lobby' && (
                    <Box
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(0, 0, 0, 0.45)',
                            backdropFilter: 'blur(2px)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            p: 2,
                            animation: 'fadeIn 0.3s ease'
                        }}
                    >
                        {/* Title: RED LIGHT GREEN LIGHT */}
                        <Typography
                            sx={{
                                fontWeight: 900,
                                fontSize: { xs: '1.8rem', sm: '2.5rem' },
                                lineHeight: 1.1,
                                letterSpacing: '0.04em',
                                color: '#ffffff',
                                textShadow: '0 4px 14px rgba(0,0,0,0.8)',
                                mb: 0.5
                            }}
                        >
                            RED LIGHT
                        </Typography>
                        <Typography
                            sx={{
                                fontWeight: 900,
                                fontSize: { xs: '1.8rem', sm: '2.5rem' },
                                lineHeight: 1.1,
                                letterSpacing: '0.04em',
                                color: '#22c55e',
                                textShadow: '0 4px 14px rgba(0,0,0,0.8)',
                                mb: 3
                            }}
                        >
                            GREEN LIGHT
                        </Typography>

                        {/* Giant Pink Circular Play Button */}
                        <Box
                            onClick={handleStartGame}
                            sx={{
                                width: { xs: 80, sm: 94 },
                                height: { xs: 80, sm: 94 },
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #f43f5e 0%, #ec4899 50%, #db2777 100%)',
                                boxShadow: '0 12px 30px rgba(244, 63, 94, 0.6), inset 0 2px 4px rgba(255,255,255,0.4)',
                                border: '3px solid #ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                '&:hover': {
                                    transform: 'scale(1.08)',
                                    boxShadow: '0 16px 36px rgba(244, 63, 94, 0.8)'
                                },
                                '&:active': {
                                    transform: 'scale(0.96)'
                                }
                            }}
                        >
                            <PlayArrowIcon sx={{ fontSize: { xs: '3rem', sm: '3.6rem' }, color: '#ffffff', ml: 0.5 }} />
                        </Box>

                        {/* TAP TO PLAY (Bold Italic matching screenshot) */}
                        <Typography
                            onClick={handleStartGame}
                            sx={{
                                mt: 2.5,
                                fontWeight: 900,
                                fontStyle: 'italic',
                                fontSize: { xs: '1.25rem', sm: '1.6rem' },
                                letterSpacing: '0.05em',
                                color: '#ffffff',
                                textShadow: '0 3px 8px rgba(0,0,0,0.9)',
                                cursor: 'pointer'
                            }}
                        >
                            TAP TO PLAY
                        </Typography>
                    </Box>
                )}

                {/* ── FINISHED OVERLAY (VICTORY / ELIMINATION PODIUM) ───────── */}
                {phase === 'finished' && (
                    <Box
                        sx={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(10, 10, 15, 0.88)',
                            backdropFilter: 'blur(5px)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            p: 3,
                            animation: 'fadeIn 0.3s ease'
                        }}
                    >
                        <Box
                            sx={{
                                width: 64,
                                height: 64,
                                borderRadius: '50%',
                                mb: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: winnerId === myId
                                    ? 'linear-gradient(135deg, #10b981, #059669)'
                                    : (winnerId === 'draw' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #ef4444, #dc2626)'),
                                fontSize: '2rem',
                                boxShadow: '0 8px 24px rgba(0,0,0,0.5)'
                            }}
                        >
                            {winnerId === myId ? '🏆' : (winnerId === 'draw' ? '🤝' : '💀')}
                        </Box>

                        <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.4rem', sm: '1.8rem' }, mb: 0.5 }}>
                            {winnerId === myId
                                ? 'VICTORY! YOU SURVIVED!'
                                : (winnerId === 'draw' ? 'MATCH DRAW!' : `${(winnerId === p1Id ? player1?.username : player2?.username) || 'Opponent'} SURVIVED!`)}
                        </Typography>

                        <Typography sx={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: 400, mb: 2.5 }}>
                            {winnerId === myId
                                ? 'You sprinted across the finish line and claimed the prize money!'
                                : 'Red Light caught you moving! Better reflexes next time!'}
                        </Typography>

                        <Button
                            variant="contained"
                            onClick={handleRematch}
                            startIcon={<ReplayIcon />}
                            sx={{
                                background: 'linear-gradient(135deg, #f43f5e, #ec4899)',
                                color: '#fff',
                                fontWeight: 800,
                                fontSize: '1rem',
                                px: 4,
                                py: 1.2,
                                borderRadius: 3,
                                textTransform: 'none',
                                boxShadow: '0 6px 20px rgba(244, 63, 94, 0.4)'
                            }}
                        >
                            Play Again 🔄
                        </Button>
                    </Box>
                )}
            </Box>

            {/* ── IN-GAME INTERACTIVE ACTION BUTTON (Pointer Events API) ─────── */}
            {phase === 'playing' && (
                <Box sx={{ mt: { xs: 0.8, sm: 2 }, textAlign: 'center' }}>
                    {/* Using Box + onPointerDown/Up/Cancel → unified mouse+touch, no MUI override bugs */}
                    <Box
                        role="button"
                        aria-label={isHoldingRun ? 'Running – release to freeze' : 'Hold to run'}
                        onPointerDown={handleStartHold}
                        onPointerUp={handleEndHold}
                        onPointerLeave={handleEndHold}
                        onPointerCancel={handleEndHold}
                        onContextMenu={(e) => e.preventDefault()}
                        sx={{
                            width: '100%',
                            py: { xs: 2.8, sm: 3 },
                            px: 2,
                            borderRadius: 3,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: { xs: 1, sm: 1.5 },
                            cursor: 'pointer',
                            /* ── Critical mobile fixes ── */
                            touchAction: 'none',
                            userSelect: 'none',
                            WebkitUserSelect: 'none',
                            WebkitTapHighlightColor: 'transparent',
                            /* ── Visual ── */
                            fontWeight: 900,
                            fontSize: { xs: '1.05rem', sm: '1.3rem' },
                            letterSpacing: '0.03em',
                            color: '#fff',
                            fontFamily: "'Inter', sans-serif",
                            background: isHoldingRun
                                ? (dollState === 'red'
                                    ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                                    : 'linear-gradient(135deg, #10b981, #059669)')
                                : 'linear-gradient(135deg, #ec4899, #f43f5e)',
                            boxShadow: isHoldingRun
                                ? (dollState === 'red'
                                    ? '0 0 32px rgba(239,68,68,0.85), 0 4px 16px rgba(0,0,0,0.4)'
                                    : '0 0 32px rgba(16,185,129,0.85), 0 4px 16px rgba(0,0,0,0.4)')
                                : '0 8px 28px rgba(244,63,94,0.5), 0 4px 12px rgba(0,0,0,0.3)',
                            transform: isHoldingRun ? 'scale(0.97)' : 'scale(1)',
                            transition: 'background 0.12s ease, box-shadow 0.12s ease, transform 0.08s ease',
                            boxSizing: 'border-box',
                            outline: 'none',
                            border: 'none'
                        }}
                    >
                        <Box component="span" sx={{ fontSize: { xs: '1.6rem', sm: '1.8rem' }, lineHeight: 1 }}>
                            {isHoldingRun ? '🏃' : '👆'}
                        </Box>
                        <Box component="span">
                            {isHoldingRun
                                ? (dollState === 'red' ? '⚠️ RED LIGHT! RELEASE NOW!' : 'RUNNING! RELEASE TO FREEZE')
                                : 'HOLD TO RUN'}
                        </Box>
                    </Box>
                    <Typography
                        variant="caption"
                        sx={{ color: '#94a3b8', display: { xs: 'none', sm: 'block' }, mt: 0.8 }}
                    >
                        💡 Tip: Hold <strong>SPACEBAR</strong> or <strong>UP ARROW</strong> on desktop!
                    </Typography>
                </Box>
            )}

            {/* ── HOW TO PLAY MODAL ────────────────────────────────────────── */}
            <Dialog
                open={showHowToPlay}
                onClose={() => setShowHowToPlay(false)}
                PaperProps={{
                    sx: { bgcolor: '#18181b', color: '#fff', borderRadius: 3, p: 1.5, maxWidth: 440 }
                }}
            >
                <DialogTitle sx={{ fontWeight: 800, fontSize: '1.2rem', pb: 1 }}>
                    🚦 Squid Game: Red Light, Green Light Rules
                </DialogTitle>
                <DialogContent sx={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                    <Typography variant="body2" paragraph>
                        <strong>1. Green Light:</strong> The robotic Doll sings facing the tree. <strong>HOLD TO RUN</strong> forward as fast as you can!
                    </Typography>
                    <Typography variant="body2" paragraph>
                        <strong>2. Red Light:</strong> The Doll abruptly stops singing and snaps around with scanning laser eyes! <strong>RELEASE IMMEDIATELY TO FREEZE STILL</strong>!
                    </Typography>
                    <Typography variant="body2" paragraph>
                        <strong>3. Elimination:</strong> If you are caught moving or holding the button during Red Light, you are instantly eliminated!
                    </Typography>
                    <Typography variant="body2" paragraph>
                        <strong>4. First to Finish Wins:</strong> Safely cross the Red Finish Line before the 60-second timer expires to win the grand prize!
                    </Typography>
                    <Box sx={{ textAlign: 'center', mt: 2 }}>
                        <Button
                            variant="contained"
                            onClick={() => setShowHowToPlay(false)}
                            sx={{ background: 'linear-gradient(135deg, #f43f5e, #ec4899)', color: '#fff', fontWeight: 700, borderRadius: 2 }}
                        >
                            Ready to Race! 🏃
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};

export default RedLightGreenLightGame;