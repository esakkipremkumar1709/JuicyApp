import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';

// ============================================================================
//  LINE DRAWING: NO LIFT PUZZLE (ONE LINE DRAW 3D)
//  - Mathematically Certified Eulerian Path Graphs (100% solvable in 1 stroke)
//  - Non-repeating randomized pattern deck with session history tracking
//  - INSTANT GAME OVER if player drags along an already drawn edge!
//  - Zero-lag Web Audio API synthesizer for electric laser FX & arcade sound
//  - Full compatibility with Juicy 2-Player Challenge System & Solo Arcade Hub
// ============================================================================

const CANVAS_W = 340;
const CANVAS_H = 430;
const PADDING = 45;
const NODE_RADIUS = 13;
const SNAP_RADIUS = 28;
const LEVEL_TIME = 45; // 45 seconds per puzzle
const RECENT_PATTERNS_KEY = 'juicy_challengedraw_recent_patterns';
const HIGH_SCORE_KEY = 'juicy_challengedraw_high_score';

// 22 Eulerian graphs (0 or 2 odd-degree vertices, connected).
// `oddVertices` is computed automatically from the edge list below, so it can
// never go out of sync with the real graph.
const RAW_PATTERNS = [
    {
        id: 'house',
        name: 'Classic House',
        nodes: [
            { x: 0.16, y: 0.84 }, // 0: bottom-left
            { x: 0.84, y: 0.84 }, // 1: bottom-right
            { x: 0.84, y: 0.44 }, // 2: top-right
            { x: 0.16, y: 0.44 }, // 3: top-left
            { x: 0.50, y: 0.14 }  // 4: roof apex
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 4], [3, 4]]
    },
    {
        id: 'pentagram',
        name: 'Star Pentagram',
        nodes: [
            { x: 0.50, y: 0.12 }, // 0: top
            { x: 0.88, y: 0.38 }, // 1: right-upper
            { x: 0.74, y: 0.86 }, // 2: right-lower
            { x: 0.26, y: 0.86 }, // 3: left-lower
            { x: 0.12, y: 0.38 }  // 4: left-upper
        ],
        edges: [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]
    },
    {
        id: 'penta_ring',
        name: 'Pentagram Ring',
        nodes: [
            { x: 0.50, y: 0.12 },
            { x: 0.88, y: 0.38 },
            { x: 0.74, y: 0.86 },
            { x: 0.26, y: 0.86 },
            { x: 0.12, y: 0.38 }
        ],
        edges: [
            [0, 1], [1, 2], [2, 3], [3, 4], [4, 0],
            [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]
        ]
    },
    {
        id: 'hourglass',
        name: 'Neon Hourglass',
        nodes: [
            { x: 0.18, y: 0.16 }, // 0: top-left
            { x: 0.82, y: 0.16 }, // 1: top-right
            { x: 0.50, y: 0.50 }, // 2: center
            { x: 0.18, y: 0.84 }, // 3: bottom-left
            { x: 0.82, y: 0.84 }  // 4: bottom-right
        ],
        edges: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]]
    },
    {
        // FIX: was an exact duplicate of "Classic House". Now a real envelope
        // (rectangle with a triangular flap pointing inward).
        id: 'envelope',
        name: 'Secret Envelope',
        nodes: [
            { x: 0.12, y: 0.22 }, // 0: top-left
            { x: 0.88, y: 0.22 }, // 1: top-right
            { x: 0.88, y: 0.80 }, // 2: bottom-right
            { x: 0.12, y: 0.80 }, // 3: bottom-left
            { x: 0.50, y: 0.54 }  // 4: flap tip
        ],
        // Edge numbers (1-based, in this order) match the example sketch:
        // 1 = flap-left, 2 = flap-right, 3 = top, 4 = left, 5 = bottom, 6 = right
        edges: [[0, 4], [4, 1], [0, 1], [0, 3], [3, 2], [1, 2]]
    },
    {
        // FIX: diagonal 0-2 used to run straight through the old centre node.
        id: 'diamond_crest',
        name: 'Diamond Crest',
        nodes: [
            { x: 0.50, y: 0.10 }, // 0: top
            { x: 0.90, y: 0.50 }, // 1: right
            { x: 0.50, y: 0.90 }, // 2: bottom
            { x: 0.10, y: 0.50 }, // 3: left
            { x: 0.34, y: 0.50 }  // 4: inner gem (off the diagonal)
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4], [0, 2]]
    },
    {
        id: 'golden_fish',
        name: 'Golden Fish',
        nodes: [
            { x: 0.10, y: 0.50 }, // 0: mouth
            { x: 0.42, y: 0.22 }, // 1: top fin
            { x: 0.42, y: 0.78 }, // 2: bottom fin
            { x: 0.65, y: 0.50 }, // 3: tail base
            { x: 0.92, y: 0.24 }, // 4: tail upper
            { x: 0.92, y: 0.76 }  // 5: tail lower
        ],
        edges: [[0, 1], [1, 3], [3, 2], [2, 0], [1, 2], [3, 4], [4, 5], [5, 3]]
    },
    {
        id: 'cube',
        name: '3D Cyber Cube',
        nodes: [
            { x: 0.50, y: 0.10 }, // 0: top
            { x: 0.86, y: 0.30 }, // 1: top-right
            { x: 0.86, y: 0.70 }, // 2: bot-right
            { x: 0.50, y: 0.90 }, // 3: bot
            { x: 0.14, y: 0.70 }, // 4: bot-left
            { x: 0.14, y: 0.30 }, // 5: top-left
            { x: 0.50, y: 0.50 }  // 6: center
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [3, 6]]
    },
    {
        // FIX: diagonal 0-3 used to pass through the centre node. Replaced with a
        // top "wing bar" 0-2 so the graph stays Eulerian and nothing overlaps.
        id: 'butterfly',
        name: 'Neon Butterfly',
        nodes: [
            { x: 0.12, y: 0.16 }, // 0: left top wing
            { x: 0.12, y: 0.84 }, // 1: left bot wing
            { x: 0.88, y: 0.16 }, // 2: right top wing
            { x: 0.88, y: 0.84 }, // 3: right bot wing
            { x: 0.50, y: 0.50 }  // 4: center
        ],
        edges: [[0, 1], [1, 4], [4, 0], [2, 3], [3, 4], [4, 2], [0, 2]]
    },
    {
        // FIX: tail nodes were only ~41-48px apart (hard to hit). Spread out.
        id: 'kite',
        name: 'Windmill Kite',
        nodes: [
            { x: 0.50, y: 0.08 }, // 0: top
            { x: 0.86, y: 0.34 }, // 1: right
            { x: 0.50, y: 0.60 }, // 2: bottom of kite
            { x: 0.14, y: 0.34 }, // 3: left
            { x: 0.50, y: 0.79 }, // 4: tail mid
            { x: 0.50, y: 0.98 }  // 5: tail ribbon
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [2, 4], [4, 5]]
    },
    {
        id: 'triforce',
        name: 'Triforce Legend',
        nodes: [
            { x: 0.50, y: 0.14 }, // 0: top apex
            { x: 0.88, y: 0.84 }, // 1: bot-right
            { x: 0.12, y: 0.84 }, // 2: bot-left
            { x: 0.69, y: 0.49 }, // 3: mid-right
            { x: 0.50, y: 0.84 }, // 4: mid-bottom
            { x: 0.31, y: 0.49 }  // 5: mid-left
        ],
        edges: [
            [0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 0],
            [3, 4], [4, 5], [5, 3]
        ]
    },
    {
        id: 'hexagram',
        name: 'Hexagram Seal',
        nodes: [
            { x: 0.50, y: 0.08 }, // 0: top
            { x: 0.86, y: 0.28 }, // 1: top-right
            { x: 0.86, y: 0.72 }, // 2: bot-right
            { x: 0.50, y: 0.92 }, // 3: bot
            { x: 0.14, y: 0.72 }, // 4: bot-left
            { x: 0.14, y: 0.28 }  // 5: top-left
        ],
        edges: [
            [0, 2], [2, 4], [4, 0],
            [1, 3], [3, 5], [5, 1],
            [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]
        ]
    },
    {
        // FIX: front/back centre nodes sat on the vertical axis, so edges 0-2 and
        // 5-4 ran through other nodes. Nodes are now offset diagonally.
        id: 'gem_crystal',
        name: 'Gem Crystal',
        nodes: [
            { x: 0.50, y: 0.08 }, // 0: top point
            { x: 0.90, y: 0.46 }, // 1: right
            { x: 0.60, y: 0.60 }, // 2: front
            { x: 0.10, y: 0.54 }, // 3: left
            { x: 0.40, y: 0.40 }, // 4: back
            { x: 0.50, y: 0.94 }  // 5: bot point
        ],
        edges: [
            [1, 2], [2, 3], [3, 4], [4, 1],
            [0, 1], [0, 2], [0, 3], [0, 4],
            [5, 1], [5, 2], [5, 3], [5, 4]
        ]
    },
    {
        id: 'anchor',
        name: 'Cyber Anchor',
        nodes: [
            { x: 0.50, y: 0.12 }, // 0: ring
            { x: 0.20, y: 0.35 }, // 1: crossbar left
            { x: 0.50, y: 0.35 }, // 2: center cross
            { x: 0.80, y: 0.35 }, // 3: crossbar right
            { x: 0.50, y: 0.74 }, // 4: shank bottom
            { x: 0.15, y: 0.64 }, // 5: fluke left
            { x: 0.85, y: 0.64 }  // 6: fluke right
        ],
        edges: [
            [1, 0], [0, 3], [1, 2], [2, 3], [0, 2],
            [2, 4], [4, 5], [5, 6], [6, 4]
        ]
    },
    {
        id: 'crown',
        name: 'Royal Crown',
        nodes: [
            { x: 0.15, y: 0.80 }, // 0: base left
            { x: 0.85, y: 0.80 }, // 1: base right
            { x: 0.15, y: 0.35 }, // 2: peak left
            { x: 0.50, y: 0.20 }, // 3: peak mid
            { x: 0.85, y: 0.35 }, // 4: peak right
            { x: 0.32, y: 0.50 }, // 5: valley left
            { x: 0.68, y: 0.50 }  // 6: valley right
        ],
        edges: [
            [0, 1], [0, 2], [2, 5], [5, 3], [3, 6], [6, 4], [4, 1],
            [0, 5], [5, 1], [1, 6], [6, 0]
        ]
    },
    {
        // FIX: flame nodes widened (were only 50px apart).
        id: 'rocket',
        name: 'Cosmic Rocket',
        nodes: [
            { x: 0.50, y: 0.10 }, // 0: nose tip
            { x: 0.32, y: 0.32 }, // 1: left collar
            { x: 0.68, y: 0.32 }, // 2: right collar
            { x: 0.32, y: 0.68 }, // 3: left booster
            { x: 0.68, y: 0.68 }, // 4: right booster
            { x: 0.34, y: 0.92 }, // 5: left flame
            { x: 0.66, y: 0.92 }  // 6: right flame
        ],
        edges: [
            [0, 1], [0, 2], [1, 2],
            [1, 3], [2, 4], [3, 4], [1, 4], [2, 3],
            [3, 5], [4, 6], [5, 6]
        ]
    },
    {
        // FIX: iris nodes used to be stacked on the vertical axis, so edges ran
        // through other nodes. Iris is now a side-by-side diamond.
        id: 'mystic_eye',
        name: 'Mystic Eye',
        nodes: [
            { x: 0.08, y: 0.50 }, // 0: left corner
            { x: 0.92, y: 0.50 }, // 1: right corner
            { x: 0.50, y: 0.16 }, // 2: top eyelid
            { x: 0.50, y: 0.84 }, // 3: bot eyelid
            { x: 0.34, y: 0.50 }, // 4: iris left
            { x: 0.66, y: 0.50 }  // 5: iris right
        ],
        edges: [
            [0, 2], [2, 1], [1, 3], [3, 0],
            [2, 4], [4, 3], [3, 5], [5, 2]
        ]
    },
    {
        id: 'infinity',
        name: 'Infinity Loop',
        nodes: [
            { x: 0.50, y: 0.50 }, // 0: center crossover
            { x: 0.30, y: 0.25 }, // 1: left-top
            { x: 0.10, y: 0.50 }, // 2: left-apex
            { x: 0.30, y: 0.75 }, // 3: left-bot
            { x: 0.70, y: 0.25 }, // 4: right-top
            { x: 0.90, y: 0.50 }, // 5: right-apex
            { x: 0.70, y: 0.75 }  // 6: right-bot
        ],
        edges: [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [0, 4], [4, 5], [5, 6], [6, 0]
        ]
    },
    {
        // FIX: trunk nodes widened (were only 50px apart).
        id: 'pine_tree',
        name: 'Evergreen Pine',
        nodes: [
            { x: 0.50, y: 0.10 }, // 0: treetop
            { x: 0.32, y: 0.35 }, // 1: tier1 left
            { x: 0.68, y: 0.35 }, // 2: tier1 right
            { x: 0.16, y: 0.65 }, // 3: tier2 left
            { x: 0.84, y: 0.65 }, // 4: tier2 right
            { x: 0.36, y: 0.90 }, // 5: trunk left
            { x: 0.64, y: 0.90 }  // 6: trunk right
        ],
        edges: [
            [0, 1], [1, 2], [2, 0],
            [1, 3], [3, 4], [4, 2], [1, 4], [2, 3],
            [3, 5], [4, 6], [5, 6]
        ]
    },
    {
        // FIX: some edges ran within ~8-28px of unrelated nodes. Re-spaced.
        id: 'origami_bird',
        name: 'Origami Crane',
        nodes: [
            { x: 0.08, y: 0.34 }, // 0: beak
            { x: 0.36, y: 0.58 }, // 1: breast
            { x: 0.38, y: 0.10 }, // 2: wingtip left
            { x: 0.84, y: 0.20 }, // 3: wingtip right
            { x: 0.92, y: 0.90 }, // 4: tail
            { x: 0.62, y: 0.56 }  // 5: back
        ],
        edges: [
            [0, 1], [1, 2], [2, 5], [5, 3], [3, 1],
            [1, 5], [5, 4], [4, 1], [0, 5]
        ]
    },
    {
        // FIX: diagonals 1-3 / 2-4 used to run through the centre node and overlap
        // the spokes. Now a square with an inscribed diamond (8 nodes, all even).
        id: 'spider_web',
        name: 'Neon Web',
        nodes: [
            { x: 0.14, y: 0.14 }, // 0: top-left corner
            { x: 0.50, y: 0.14 }, // 1: top mid
            { x: 0.86, y: 0.14 }, // 2: top-right corner
            { x: 0.86, y: 0.50 }, // 3: right mid
            { x: 0.86, y: 0.86 }, // 4: bottom-right corner
            { x: 0.50, y: 0.86 }, // 5: bottom mid
            { x: 0.14, y: 0.86 }, // 6: bottom-left corner
            { x: 0.14, y: 0.50 }  // 7: left mid
        ],
        edges: [
            [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
            [1, 3], [3, 5], [5, 7], [7, 1]
        ]
    },
    {
        id: 'celtic_shield',
        name: 'Celtic Shield',
        nodes: [
            { x: 0.50, y: 0.10 }, // 0: top point
            { x: 0.90, y: 0.50 }, // 1: right point
            { x: 0.50, y: 0.90 }, // 2: bottom point
            { x: 0.10, y: 0.50 }, // 3: left point
            { x: 0.68, y: 0.32 }, // 4: inner top-right
            { x: 0.68, y: 0.68 }, // 5: inner bot-right
            { x: 0.32, y: 0.68 }, // 6: inner bot-left
            { x: 0.32, y: 0.32 }  // 7: inner top-left
        ],
        edges: [
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [0, 7], [1, 4], [1, 5],
            [2, 5], [2, 6], [3, 6], [3, 7]
        ]
    }
];

// Compute odd-degree vertices from the edge list (single source of truth)
const computeOddVertices = (pattern) => {
    const deg = new Array(pattern.nodes.length).fill(0);
    pattern.edges.forEach(([u, v]) => {
        deg[u]++;
        deg[v]++;
    });
    return deg.reduce((acc, d, i) => (d % 2 === 1 ? [...acc, i] : acc), []);
};

export const PATTERNS = RAW_PATTERNS.map((p) => ({
    ...p,
    oddVertices: computeOddVertices(p)
}));

// Fisher-Yates shuffle with recent-history exclusion to guarantee non-repeating patterns
const generateNonRepeatingDeck = (avoidFirstId = null) => {
    let recentIds = [];
    try {
        const raw = sessionStorage.getItem(RECENT_PATTERNS_KEY);
        if (raw) recentIds = JSON.parse(raw);
    } catch { }

    const unseen = PATTERNS.filter((p) => !recentIds.includes(p.id));
    const seen = PATTERNS.filter((p) => recentIds.includes(p.id));

    const shuffle = (list) => {
        const arr = [...list];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    let ordered = [...shuffle(unseen), ...shuffle(seen)];
    if (ordered.length === 0) ordered = shuffle(PATTERNS);

    // Never start a fresh deck with the pattern the player just finished
    if (avoidFirstId && ordered.length > 1 && ordered[0].id === avoidFirstId) {
        const last = ordered.length - 1;
        [ordered[0], ordered[last]] = [ordered[last], ordered[0]];
    }
    return ordered;
};

// Web Audio API Synthesizer for High-Tech Zero-Lag Arcade Audio FX
class ChallengeDrawAudioSynthesizer {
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

    dispose() {
        try {
            if (this.ctx && this.ctx.state !== 'closed') this.ctx.close();
        } catch { }
        this.ctx = null;
    }

    // Soft high-tech pop on node touch
    playNodeTouch() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(540, t);
            osc.frequency.exponentialRampToValueAtTime(880, t + 0.04);
            gain.gain.setValueAtTime(0.12, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.05);
        } catch { }
    }

    // Ascending musical chime as consecutive edges are drawn in one continuous stroke
    playEdgeDrawn(edgeIndex = 1) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const pentatonic = [329.63, 392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77, 1174.66, 1318.51, 1567.98];
            const freq = pentatonic[(edgeIndex - 1) % pentatonic.length];

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.05, t + 0.12);

            gain.gain.setValueAtTime(0.18, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.14);
        } catch { }
    }

    // Triumphant arpeggio fanfare on level completion
    playLevelComplete() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
            notes.forEach((f, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                const start = this.ctx.currentTime + i * 0.07;
                osc.frequency.setValueAtTime(f, start);
                gain.gain.setValueAtTime(0.2, start);
                gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(start);
                osc.stop(start + 0.35);
            });
        } catch { }
    }

    // Harsh retro downward slide / buzz FX when retracing an edge triggers INSTANT GAME OVER!
    playGameOverRetraced() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            // Sawtooth deep alarm buzz
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(280, t);
            osc.frequency.exponentialRampToValueAtTime(60, t + 0.45);
            gain.gain.setValueAtTime(0.35, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.45);

            // Low frequency sub-thud
            const subOsc = this.ctx.createOscillator();
            const subGain = this.ctx.createGain();
            subOsc.type = 'square';
            subOsc.frequency.setValueAtTime(110, t);
            subOsc.frequency.exponentialRampToValueAtTime(40, t + 0.3);
            subGain.gain.setValueAtTime(0.25, t);
            subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
            subOsc.connect(subGain);
            subGain.connect(this.ctx.destination);
            subOsc.start(t);
            subOsc.stop(t + 0.3);
        } catch { }
    }

    // Time-up buzzer (softer than the retrace crash)
    playTimeUp() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(220, t);
            osc.frequency.exponentialRampToValueAtTime(90, t + 0.4);
            gain.gain.setValueAtTime(0.2, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.4);
        } catch { }
    }

    // Timer warning tick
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
            gain.gain.setValueAtTime(0.08, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.03);
        } catch { }
    }
}

// Convert normalized 0..1 coordinates into canvas pixel positions
const toCanvasCoords = (nx, ny, width, height) => {
    const drawW = width - PADDING * 2;
    const drawH = height - PADDING * 2;
    return {
        x: PADDING + nx * drawW,
        y: PADDING + ny * drawH
    };
};

const makeEdgeKey = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);

// Where to draw each edge's number badge (edge number = index + 1).
// Picks a spot along the edge that is clear of nodes and other badges.
const computeEdgeLabels = (pattern) => {
    const pts = pattern.nodes.map((n) => toCanvasCoords(n.x, n.y, CANVAS_W, CANVAS_H));
    const placed = [];
    return pattern.edges.map(([u, v]) => {
        const a = pts[u];
        const b = pts[v];
        let chosen = null;
        for (const t of [0.5, 0.38, 0.62, 0.28, 0.72]) {
            const p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
            const clearOfNodes = pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) >= NODE_RADIUS + 10);
            const clearOfLabels = placed.every((q) => Math.hypot(q.x - p.x, q.y - p.y) >= 20);
            if (clearOfNodes && clearOfLabels) {
                chosen = p;
                break;
            }
        }
        if (!chosen) chosen = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        placed.push(chosen);
        return chosen;
    });
};

export const ChallengeDrawGame = ({
    gameData,
    userId,
    onSendGameMessage,
    isDarkTheme = true,
    soloMode = false,
    onScoreUpdate
}) => {
    const {
        player1,
        player2,
        phase = 'p1_drawing',
        status = 'active',
        turnPlayerId
    } = gameData || {};

    const isP1 = userId === player1?.id;
    const isP2 = userId === player2?.id;
    const isSolo = soloMode || !player2 || player1?.id === player2?.id || player2?.id === 'solo_guest';

    // Whose turn is it in 2-Player Challenge?
    const isMyTurn = isSolo ||
        (status === 'active' && (phase === 'p1' || phase === 'p1_drawing') && isP1) ||
        ((phase === 'p2' || phase === 'p2_challenge') && isP2);

    const challengeFinished = !isSolo && (status === 'finished' || phase === 'finished');

    // High score tracking
    const highScoreRef = useRef(0);
    const [highScore, setHighScore] = useState(() => {
        try {
            const v = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
            highScoreRef.current = v;
            return v;
        } catch {
            return 0;
        }
    });
    const [isNewBest, setIsNewBest] = useState(false);

    const canvasRef = useRef(null);
    const audioRef = useRef(null);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [helpOpen, setHelpOpen] = useState(false);

    // Game state
    const [deck, setDeck] = useState(() => generateNonRepeatingDeck());
    const [deckIndex, setDeckIndex] = useState(0);
    const [level, setLevel] = useState(1);
    const [score, setScore] = useState(0);

    // Broadcast live solo score to parent hub without affecting 2-player mode
    useEffect(() => {
        if (!isSolo) return;
        if (onScoreUpdate && typeof onScoreUpdate === 'function') {
            onScoreUpdate(score);
        }
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('juicy_game_score_update', { detail: { score } }));
        }
    }, [isSolo, score, onScoreUpdate]);
    const [timeLeft, setTimeLeft] = useState(LEVEL_TIME);
    const [drawnCount, setDrawnCount] = useState(0);
    const [gameState, setGameState] = useState('ready'); // 'ready' | 'playing' | 'gameover' | 'level_clear'
    const [gameOverReason, setGameOverReason] = useState('');
    const [toastMessage, setToastMessage] = useState(null);
    const [trail, setTrail] = useState([]); // edge numbers in the order they were drawn
    const [showNumbers, setShowNumbers] = useState(true);

    const currentPattern = deck[deckIndex] || deck[0] || PATTERNS[0];
    const edgeLabels = useMemo(() => computeEdgeLabels(currentPattern), [currentPattern]);

    // Mutable refs: always hold the latest values so callbacks/timers never go stale
    const gameStateRef = useRef('ready');
    const scoreRef = useRef(0);
    const timeLeftRef = useRef(LEVEL_TIME);
    const deckRef = useRef(deck);
    const deckIndexRef = useRef(deckIndex);
    const patternRef = useRef(currentPattern);
    const submittedRef = useRef(false);
    const levelTimerRef = useRef(null);
    const toastTimerRef = useRef(null);
    const latestPropsRef = useRef({});
    const labelsRef = useRef([]);
    const showNumbersRef = useRef(true);

    deckRef.current = deck;
    labelsRef.current = edgeLabels;
    showNumbersRef.current = showNumbers;
    deckIndexRef.current = deckIndex;
    patternRef.current = currentPattern;
    latestPropsRef.current = {
        gameData,
        phase,
        isSolo,
        onSendGameMessage,
        player1Id: player1?.id,
        player2Id: player2?.id
    };

    // Drawing state refs
    const currentNodeRef = useRef(null);
    const drawnEdgesRef = useRef(new Set()); // Keys: `${min}_${max}`
    const isDraggingRef = useRef(false);
    const pointerPosRef = useRef({ x: 0, y: 0 });
    const failedEdgeRef = useRef(null);
    const shakeTimerRef = useRef(0);
    const particlesRef = useRef([]);
    const scorePopupsRef = useRef([]);
    const pulseCounterRef = useRef(0);

    const updateGameState = useCallback((next) => {
        gameStateRef.current = next;
        setGameState(next);
    }, []);

    const addScore = useCallback((delta) => {
        scoreRef.current += delta;
        setScore(scoreRef.current);
    }, []);

    const resetStroke = useCallback(() => {
        currentNodeRef.current = null;
        drawnEdgesRef.current.clear();
        isDraggingRef.current = false;
        failedEdgeRef.current = null;
        setDrawnCount(0);
        setTrail([]);
    }, []);

    // Sync Audio Synthesizer
    useEffect(() => {
        audioRef.current = new ChallengeDrawAudioSynthesizer();
        return () => {
            if (audioRef.current) audioRef.current.dispose();
            audioRef.current = null;
            clearTimeout(levelTimerRef.current);
            clearTimeout(toastTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (audioRef.current) audioRef.current.enabled = soundEnabled;
    }, [soundEnabled]);

    // Record pattern history to avoid repeating recent patterns in future runs
    const recordPatternToHistory = useCallback((patternId) => {
        try {
            let recent = [];
            const raw = sessionStorage.getItem(RECENT_PATTERNS_KEY);
            if (raw) recent = JSON.parse(raw);
            recent = [patternId, ...recent.filter((id) => id !== patternId)].slice(0, 15);
            sessionStorage.setItem(RECENT_PATTERNS_KEY, JSON.stringify(recent));
        } catch { }
    }, []);

    // Show floating prompt toast
    const showToast = useCallback((msg, duration = 1800) => {
        clearTimeout(toastTimerRef.current);
        setToastMessage(msg);
        toastTimerRef.current = setTimeout(() => {
            setToastMessage((prev) => (prev === msg ? null : prev));
        }, duration);
    }, []);

    // Spawn visual neon sparkle particles
    const spawnParticles = useCallback((x, y, count = 12, color = '#00f2fe') => {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 3.5;
            particlesRef.current.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 3,
                color,
                life: 0,
                maxLife: 20 + Math.floor(Math.random() * 15)
            });
        }
    }, []);

    // Spawn floating score popup
    const spawnScorePopup = useCallback((x, y, text, color = '#22c55e') => {
        scorePopupsRef.current.push({
            x,
            y,
            text,
            color,
            life: 0,
            maxLife: 35
        });
    }, []);

    // Submit the finished run to the Juicy Challenge network (runs exactly once per game-over)
    const submitResult = useCallback((finalScore) => {
        const {
            gameData: current,
            phase: curPhaseProp,
            isSolo: solo,
            onSendGameMessage: send,
            player1Id,
            player2Id
        } = latestPropsRef.current;

        if (!send) return;
        const data = current || {};
        const curPhase = data.phase || curPhaseProp;

        if (solo) {
            send({
                ...data,
                status: 'finished',
                phase: 'finished',
                p1Score: finalScore,
                p1TotalScore: finalScore,
                p1FinalScore: finalScore,
                score: finalScore,
                winnerId: player1Id
            });
            return;
        }

        // 2-player: never submit twice for the same challenge
        if (submittedRef.current) return;

        if (curPhase === 'p1' || curPhase === 'p1_drawing') {
            submittedRef.current = true;
            send({
                ...data,
                status: 'invited',
                phase: 'p2_challenge',
                p1Score: finalScore,
                p1TotalScore: finalScore,
                p1FinalScore: finalScore,
                p2Score: null,
                p2TotalScore: 0,
                p2FinalScore: null,
                turnPlayerId: player2Id,
                challengerId: player1Id,
                rounds: [{ p1Score: finalScore, p2Score: null }]
            });
        } else if (curPhase === 'p2' || curPhase === 'p2_challenge') {
            submittedRef.current = true;
            const p1S = Number(data.p1Score ?? data.p1TotalScore ?? data.p1FinalScore ?? 0);
            const p2S = finalScore;
            let overallWinner = 'draw';
            if (p2S > p1S) overallWinner = player2Id;
            else if (p1S > p2S) overallWinner = player1Id;

            send({
                ...data,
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
    }, []);

    // Handle Game Over (Retracing edge or Time up)
    const handleGameOver = useCallback((reason, retracedEdgeKey = null) => {
        if (gameStateRef.current !== 'playing') return; // already over: prevents double-fire
        updateGameState('gameover');
        setGameOverReason(reason);
        isDraggingRef.current = false;

        if (retracedEdgeKey) {
            failedEdgeRef.current = retracedEdgeKey;
            shakeTimerRef.current = 24; // Screen shake frames
            if (audioRef.current) audioRef.current.playGameOverRetraced();
        } else if (audioRef.current) {
            audioRef.current.playTimeUp();
        }

        const finalScore = scoreRef.current;

        // High score (side effects live here, NOT inside a state updater)
        if (finalScore > highScoreRef.current) {
            highScoreRef.current = finalScore;
            setHighScore(finalScore);
            setIsNewBest(true);
            try {
                localStorage.setItem(HIGH_SCORE_KEY, String(finalScore));
            } catch { }
        } else {
            setIsNewBest(false);
        }

        submitResult(finalScore);
    }, [updateGameState, submitResult]);

    // Handle Level Completion
    const handleLevelComplete = useCallback(() => {
        if (gameStateRef.current !== 'playing') return;
        updateGameState('level_clear');
        isDraggingRef.current = false;

        if (audioRef.current) audioRef.current.playLevelComplete();

        // Reward points: base bonus + time bonus
        const levelBonus = 150;
        const timeBonus = Math.max(0, timeLeftRef.current * 10);
        const addedScore = levelBonus + timeBonus;
        const clearedPattern = patternRef.current;

        addScore(addedScore);
        spawnParticles(CANVAS_W / 2, CANVAS_H / 2, 35, '#22c55e');
        spawnScorePopup(CANVAS_W / 2, CANVAS_H / 2 - 20, `+${addedScore} LEVEL BONUS! ⭐`, '#facc15');

        recordPatternToHistory(clearedPattern.id);
        showToast(`🎉 ${clearedPattern.name} Cleared!`, 1400);

        clearTimeout(levelTimerRef.current);
        levelTimerRef.current = setTimeout(() => {
            // Advance to next pattern in deck (reshuffle a fresh deck when it runs out)
            const currentDeck = deckRef.current;
            const nextIndex = deckIndexRef.current + 1;
            if (nextIndex >= currentDeck.length) {
                setDeck(generateNonRepeatingDeck(clearedPattern.id));
                setDeckIndex(0);
            } else {
                setDeckIndex(nextIndex);
            }
            setLevel((l) => l + 1);

            timeLeftRef.current = LEVEL_TIME;
            setTimeLeft(LEVEL_TIME);
            resetStroke();
            updateGameState('playing');
        }, 1200);
    }, [addScore, spawnParticles, spawnScorePopup, recordPatternToHistory, showToast, resetStroke, updateGameState]);

    // Start / Restart Game Run
    const startNewGame = useCallback(() => {
        // 2-player challenges are one attempt only
        if (!latestPropsRef.current.isSolo && submittedRef.current) return;

        clearTimeout(levelTimerRef.current);
        const newDeck = generateNonRepeatingDeck();
        setDeck(newDeck);
        setDeckIndex(0);
        setLevel(1);
        scoreRef.current = 0;
        setScore(0);
        timeLeftRef.current = LEVEL_TIME;
        setTimeLeft(LEVEL_TIME);
        setGameOverReason('');
        setIsNewBest(false);
        particlesRef.current = [];
        scorePopupsRef.current = [];
        shakeTimerRef.current = 0;
        resetStroke();
        updateGameState('playing');
    }, [resetStroke, updateGameState]);

    // 1-Second Countdown Timer (all side effects are OUTSIDE state updaters)
    useEffect(() => {
        if (gameState !== 'playing') return;
        const timer = setInterval(() => {
            if (gameStateRef.current !== 'playing') return;
            timeLeftRef.current -= 1;
            const t = timeLeftRef.current;
            setTimeLeft(Math.max(0, t));

            if (t <= 0) {
                handleGameOver("TIME'S UP! ⏰");
                return;
            }
            if (t <= 5 && audioRef.current) {
                audioRef.current.playTick();
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState, handleGameOver]);

    // Pointer Event Handlers for Mobile Touch & Desktop Mouse
    const getCanvasPointerCoords = (e) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
        const width = rect.width || CANVAS_W;
        const height = rect.height || CANVAS_H;
        return {
            x: (clientX - rect.left) * (CANVAS_W / width),
            y: (clientY - rect.top) * (CANVAS_H / height)
        };
    };

    // Returns the CLOSEST node inside the snap radius (not just the first one found)
    const findNearestNodeIndex = (x, y, radius = SNAP_RADIUS) => {
        const nodes = currentPattern.nodes;
        let best = null;
        let bestDist = radius;
        for (let i = 0; i < nodes.length; i++) {
            const pos = toCanvasCoords(nodes[i].x, nodes[i].y, CANVAS_W, CANVAS_H);
            const dist = Math.hypot(pos.x - x, pos.y - y);
            if (dist <= bestDist) {
                best = i;
                bestDist = dist;
            }
        }
        return best;
    };

    const handlePointerDown = (e) => {
        if (gameStateRef.current !== 'playing' || !isMyTurn) return;
        if (e && e.cancelable) e.preventDefault();

        // Keep receiving move/up events even if the finger/cursor leaves the canvas
        try {
            if (e.currentTarget && e.currentTarget.setPointerCapture) {
                e.currentTarget.setPointerCapture(e.pointerId);
            }
        } catch { }

        const { x, y } = getCanvasPointerCoords(e);
        const nodeIdx = findNearestNodeIndex(x, y);

        if (nodeIdx === null) return;

        if (currentNodeRef.current === null) {
            // If pattern has 2 odd vertices, guide player to start at one of them for Eulerian solvability
            const odd = currentPattern.oddVertices || [];
            if (odd.length === 2 && !odd.includes(nodeIdx)) {
                showToast('💡 Tip: Start at a glowing node to solve in one line!', 1600);
            }

            currentNodeRef.current = nodeIdx;
            drawnEdgesRef.current.clear();
            setDrawnCount(0);
            setTrail([]);
            isDraggingRef.current = true;
            pointerPosRef.current = { x, y };

            if (audioRef.current) audioRef.current.playNodeTouch();
            const pos = toCanvasCoords(currentPattern.nodes[nodeIdx].x, currentPattern.nodes[nodeIdx].y, CANVAS_W, CANVAS_H);
            spawnParticles(pos.x, pos.y, 8, '#38bdf8');
        } else if (nodeIdx === currentNodeRef.current) {
            // Resume dragging from current node
            isDraggingRef.current = true;
            pointerPosRef.current = { x, y };
        }
    };

    const handlePointerMove = (e) => {
        if (gameStateRef.current !== 'playing' || !isMyTurn || !isDraggingRef.current) return;
        if (e && e.cancelable) e.preventDefault();

        const { x, y } = getCanvasPointerCoords(e);
        pointerPosRef.current = { x, y };

        const curr = currentNodeRef.current;
        if (curr === null) return;

        const targetNodeIdx = findNearestNodeIndex(x, y, SNAP_RADIUS);
        if (targetNodeIdx === null || targetNodeIdx === curr) return;

        // Check if there is a graph edge between curr and targetNodeIdx
        const hasGraphEdge = currentPattern.edges.some(
            ([u, v]) => (u === curr && v === targetNodeIdx) || (u === targetNodeIdx && v === curr)
        );
        if (!hasGraphEdge) return;

        const edgeKey = makeEdgeKey(curr, targetNodeIdx);
        const edgeNumber = currentPattern.edges.findIndex(
            ([u, v]) => (u === curr && v === targetNodeIdx) || (u === targetNodeIdx && v === curr)
        ) + 1;

        // ====================================================================
        //  CORE RULE: IF USER DRAGS ALONG AN ALREADY DRAWN EDGE -> GAME OVER!
        // ====================================================================
        if (drawnEdgesRef.current.has(edgeKey)) {
            setTrail((prev) => [...prev, edgeNumber]); // shows e.g. 1 → 2 → 3 → 1 ✗
            handleGameOver('⚠️ EDGE ALREADY DRAWN! GAME OVER!', edgeKey);
            return;
        }

        // Draw new edge
        drawnEdgesRef.current.add(edgeKey);
        currentNodeRef.current = targetNodeIdx;

        const targetPos = toCanvasCoords(
            currentPattern.nodes[targetNodeIdx].x,
            currentPattern.nodes[targetNodeIdx].y,
            CANVAS_W,
            CANVAS_H
        );

        spawnParticles(targetPos.x, targetPos.y, 14, '#00f2fe');
        spawnScorePopup(targetPos.x, targetPos.y - 15, '+30', '#38bdf8');

        const currentDrawnCount = drawnEdgesRef.current.size;
        setDrawnCount(currentDrawnCount);
        setTrail((prev) => [...prev, edgeNumber]);
        if (audioRef.current) audioRef.current.playEdgeDrawn(currentDrawnCount);

        addScore(30);

        // Check if all edges are completed!
        if (currentDrawnCount === currentPattern.edges.length) {
            handleLevelComplete();
        }
    };

    const handlePointerUp = (e) => {
        if (e) {
            try {
                if (e.currentTarget && e.currentTarget.releasePointerCapture) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                }
            } catch { }
        }
        if (gameStateRef.current !== 'playing' || !isMyTurn) return;
        if (e && e.cancelable) e.preventDefault();

        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;

        // In a "No Lift Puzzle", lifting your finger before finishing breaks the stroke.
        // Always reset (also when only a node was tapped, so the player is never stuck).
        const drawn = drawnEdgesRef.current.size;
        if (drawn > 0 && drawn < patternRef.current.edges.length) {
            showToast('🖐️ Incomplete! Draw the whole shape in ONE continuous stroke without lifting!', 2000);
        }
        currentNodeRef.current = null;
        drawnEdgesRef.current.clear();
        setDrawnCount(0);
        setTrail([]);
    };

    // Desktop Keyboard Shortcuts (Space: Start/Restart, M: Mute, H: Help, #: Numbers)
    useEffect(() => {
        const handleKeyDown = (e) => {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;

            if (e.code === 'Space') {
                if (gameStateRef.current === 'ready' || (gameStateRef.current === 'gameover' && latestPropsRef.current.isSolo)) {
                    e.preventDefault();
                    startNewGame();
                }
            } else if (e.key === 'm' || e.key === 'M') {
                setSoundEnabled((v) => !v);
            } else if (e.key === 'h' || e.key === 'H') {
                setHelpOpen((v) => !v);
            } else if (e.key === '#') {
                setShowNumbers((v) => !v);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [startNewGame]);

    // Canvas setup & responsive auto-resizing: crisp rendering on high-DPI screens and dynamic viewports
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const updateCanvasResolution = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.max(window.devicePixelRatio || 1, 1);
            const w = Math.round((rect.width || CANVAS_W) * dpr);
            const h = Math.round((rect.height || CANVAS_H) * dpr);
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }
        };

        updateCanvasResolution();

        let ro;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(() => updateCanvasResolution());
            ro.observe(canvas);
        } else {
            window.addEventListener('resize', updateCanvasResolution);
        }

        return () => {
            if (ro) ro.disconnect();
            else window.removeEventListener('resize', updateCanvasResolution);
        };
    }, []);

    // Main Canvas Render Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let animId;

        // Labels are built from the SAME pattern this effect run draws, so the badge list
        // and currentPattern.edges can never disagree (a stale frame used to mix the two).
        const effectLabels = computeEdgeLabels(currentPattern);

        const render = () => {
            const scaleX = canvas.width / CANVAS_W;
            const scaleY = canvas.height / CANVAS_H;
            ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
            pulseCounterRef.current += 0.06;
            const pulse = pulseCounterRef.current;

            // Handle screen shake on gameover mistake
            let shakeX = 0;
            let shakeY = 0;
            if (shakeTimerRef.current > 0) {
                shakeTimerRef.current--;
                const mag = shakeTimerRef.current * 0.7;
                shakeX = (Math.random() - 0.5) * mag;
                shakeY = (Math.random() - 0.5) * mag;
            }

            ctx.save();
            ctx.translate(shakeX, shakeY);

            // 1. Deep Space Neon Background
            const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
            bgGrad.addColorStop(0, '#0a0e1a');
            bgGrad.addColorStop(0.5, '#060912');
            bgGrad.addColorStop(1, '#03050a');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(-20, -20, CANVAS_W + 40, CANVAS_H + 40);

            // 2. Subtle Tech Isometric Grid Lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
            ctx.lineWidth = 1;
            const gridSize = 24;
            for (let x = 0; x < CANVAS_W; x += gridSize) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, CANVAS_H);
                ctx.stroke();
            }
            for (let y = 0; y < CANVAS_H; y += gridSize) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(CANVAS_W, y);
                ctx.stroke();
            }

            // Convert pattern nodes to canvas pixels
            const nodeCoords = currentPattern.nodes.map((n) =>
                toCanvasCoords(n.x, n.y, CANVAS_W, CANVAS_H)
            );

            // 3. Render Untraversed Graph Edges (Dashed Translucent Neon Guide)
            currentPattern.edges.forEach(([u, v]) => {
                const edgeKey = makeEdgeKey(u, v);
                const isDrawn = drawnEdgesRef.current.has(edgeKey);
                const isFailed = failedEdgeRef.current === edgeKey;

                if (!isDrawn && !isFailed) {
                    const p1 = nodeCoords[u];
                    const p2 = nodeCoords[v];
                    ctx.beginPath();
                    ctx.setLineDash([5, 5]);
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
                    ctx.lineWidth = 3;
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
            });

            // 4. Render Traversed Edges (Bright Neon Cyan Glowing Laser Beams)
            currentPattern.edges.forEach(([u, v]) => {
                const edgeKey = makeEdgeKey(u, v);
                const isDrawn = drawnEdgesRef.current.has(edgeKey);
                const isFailed = failedEdgeRef.current === edgeKey;

                if (isDrawn) {
                    const p1 = nodeCoords[u];
                    const p2 = nodeCoords[v];

                    // Outer Glow
                    ctx.save();
                    ctx.shadowColor = '#00f2fe';
                    ctx.shadowBlur = 14;
                    ctx.strokeStyle = '#00f2fe';
                    ctx.lineWidth = 5;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();

                    // Inner Core Light
                    ctx.shadowBlur = 0;
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 2.2;
                    ctx.stroke();
                    ctx.restore();
                } else if (isFailed) {
                    // Highlight Failed Retraced Edge in Flaming Neon Red
                    const p1 = nodeCoords[u];
                    const p2 = nodeCoords[v];
                    ctx.save();
                    ctx.shadowColor = '#ef4444';
                    ctx.shadowBlur = 20;
                    ctx.strokeStyle = '#ef4444';
                    ctx.lineWidth = 6;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();

                    ctx.strokeStyle = '#fee2e2';
                    ctx.lineWidth = 2.5;
                    ctx.stroke();
                    ctx.restore();
                }
            });

            // 5. Active Dragging Laser (Follows finger/cursor from current node)
            if (isDraggingRef.current && currentNodeRef.current !== null && gameStateRef.current === 'playing') {
                const p1 = nodeCoords[currentNodeRef.current];
                const p2 = pointerPosRef.current;

                ctx.save();
                ctx.shadowColor = '#38bdf8';
                ctx.shadowBlur = 12;
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
                ctx.restore();
            }

            // 5b. Edge number badges (edge number = order in the pattern's edge list)
            if (showNumbersRef.current) {
                effectLabels.forEach((lb, i) => {
                    const edge = currentPattern.edges[i];
                    if (!edge || !lb) return;
                    const [u, v] = edge;
                    const key = makeEdgeKey(u, v);
                    const isDrawn = drawnEdgesRef.current.has(key);
                    const isFailed = failedEdgeRef.current === key;
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(lb.x, lb.y, 9, 0, Math.PI * 2);
                    ctx.fillStyle = isFailed ? '#ef4444' : isDrawn ? '#00f2fe' : 'rgba(15, 23, 42, 0.92)';
                    ctx.fill();
                    ctx.lineWidth = 1.2;
                    ctx.strokeStyle = isFailed ? '#fee2e2' : isDrawn ? '#ffffff' : 'rgba(148, 163, 184, 0.6)';
                    ctx.stroke();
                    ctx.fillStyle = isFailed ? '#ffffff' : isDrawn ? '#04202b' : '#cbd5e1';
                    ctx.font = '800 10px Arial, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(String(i + 1), lb.x, lb.y + 0.5);
                    ctx.restore();
                });
            }

            // 6. Render Nodes
            nodeCoords.forEach((p, idx) => {
                const isCurrent = currentNodeRef.current === idx;
                const isOdd = (currentPattern.oddVertices || []).includes(idx);
                const hasNoStroke = currentNodeRef.current === null;

                // Valid start node pulsing halo when stroke hasn't started yet
                if (hasNoStroke && (currentPattern.oddVertices.length === 0 || isOdd)) {
                    const pulseR = NODE_RADIUS + 4 + Math.sin(pulse * 3 + idx) * 3;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, pulseR, 0, Math.PI * 2);
                    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }

                // Active node glowing aura
                if (isCurrent) {
                    const activeR = NODE_RADIUS + 6 + Math.sin(pulse * 5) * 3;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, activeR, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0, 242, 254, 0.25)';
                    ctx.fill();
                }

                // Outer Metallic Rim
                ctx.save();
                ctx.beginPath();
                ctx.arc(p.x, p.y, NODE_RADIUS, 0, Math.PI * 2);
                ctx.fillStyle = isCurrent ? '#00f2fe' : (isOdd && hasNoStroke ? '#facc15' : '#1e293b');
                ctx.shadowColor = isCurrent ? '#00f2fe' : (isOdd && hasNoStroke ? '#facc15' : 'transparent');
                ctx.shadowBlur = isCurrent ? 12 : 6;
                ctx.fill();

                // Inner Pearl Core
                ctx.beginPath();
                ctx.arc(p.x, p.y, NODE_RADIUS - 4, 0, Math.PI * 2);
                ctx.fillStyle = isCurrent ? '#ffffff' : '#0f172a';
                ctx.fill();

                // Node Index / Dot
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
                ctx.fillStyle = isCurrent ? '#00f2fe' : (isOdd && hasNoStroke ? '#facc15' : '#64748b');
                ctx.fill();
                ctx.restore();
            });

            // 7. Update & Render Sparkle Particles
            particlesRef.current.forEach((pt) => {
                pt.x += pt.vx;
                pt.y += pt.vy;
                pt.life++;
                const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = pt.color;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
            particlesRef.current = particlesRef.current.filter((pt) => pt.life < pt.maxLife);

            // 8. Update & Render Score Popups
            scorePopupsRef.current.forEach((sp) => {
                sp.y -= 0.8;
                sp.life++;
                const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = sp.color;
                ctx.font = '900 14px "Fredoka One", "Arial Black", sans-serif';
                ctx.textAlign = 'center';
                ctx.shadowColor = '#000000';
                ctx.shadowBlur = 4;
                ctx.fillText(sp.text, sp.x, sp.y);
                ctx.restore();
            });
            scorePopupsRef.current = scorePopupsRef.current.filter((sp) => sp.life < sp.maxLife);

            ctx.restore();
            animId = requestAnimationFrame(render);
        };

        animId = requestAnimationFrame(render);
        return () => cancelAnimationFrame(animId);
    }, [currentPattern]);

    const waitingName = turnPlayerId === player1?.id ? player1?.username : player2?.username;

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: { xs: 'flex-start', sm: 'center' },
                width: '100%',
                height: '100%',
                bgcolor: isDarkTheme ? '#070a12' : '#0f172a',
                color: '#ffffff',
                p: { xs: 0.5, sm: 1.5, md: 2 },
                userSelect: 'none',
                position: 'relative',
                overflowY: 'auto',
                overflowX: 'hidden',
                WebkitOverflowScrolling: 'touch'
            }}
        >
            {/* Responsive Arcade Console Card for Mobile & Desktop */}
            <Box
                sx={{
                    width: '100%',
                    maxWidth: { xs: '100%', sm: 400, md: 440 },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    mx: 'auto',
                    bgcolor: { xs: 'transparent', sm: 'rgba(15, 23, 42, 0.45)' },
                    border: { xs: 'none', sm: '1px solid rgba(56, 189, 248, 0.15)' },
                    borderRadius: { xs: 0, sm: '24px' },
                    p: { xs: 0.5, sm: 2 },
                    boxShadow: { xs: 'none', sm: '0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05)' },
                    backdropFilter: { xs: 'none', sm: 'blur(10px)' }
                }}
            >
                {/* HUD Header Bar */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        mb: { xs: 0.5, sm: 1 },
                        px: { xs: 0.5, sm: 1 },
                        gap: { xs: 0.5, sm: 1 }
                    }}
                >
                    <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1, mr: 0.5 }}>
                        <Typography
                            noWrap
                            sx={{
                                fontWeight: 900,
                                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                                color: '#38bdf8',
                                letterSpacing: 0.5,
                                textTransform: 'uppercase'
                            }}
                        >
                            LVL {level}: {currentPattern.name}
                        </Typography>
                        <Typography sx={{ fontSize: { xs: '0.68rem', sm: '0.75rem' }, color: '#94a3b8', fontWeight: 700 }}>
                            Lines: {drawnCount} / {currentPattern.edges.length}
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 0.8 }, flexShrink: 0 }}>
                        <Box
                            sx={{
                                bgcolor: 'rgba(15, 23, 42, 0.8)',
                                border: '1.5px solid rgba(56, 189, 248, 0.4)',
                                borderRadius: { xs: '8px', sm: '12px' },
                                px: { xs: 0.9, sm: 1.4 },
                                py: { xs: 0.2, sm: 0.35 },
                                textAlign: 'center'
                            }}
                        >
                            <Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.85rem' }, fontWeight: 900, color: '#facc15' }}>
                                ⭐ {score}
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                bgcolor: timeLeft <= 10 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(15, 23, 42, 0.8)',
                                border: `1.5px solid ${timeLeft <= 10 ? '#ef4444' : 'rgba(56, 189, 248, 0.4)'}`,
                                borderRadius: { xs: '8px', sm: '12px' },
                                px: { xs: 0.75, sm: 1.2 },
                                py: { xs: 0.2, sm: 0.35 },
                                textAlign: 'center',
                                transition: 'background 0.2s ease'
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: { xs: '0.75rem', sm: '0.85rem' },
                                    fontWeight: 900,
                                    color: timeLeft <= 10 ? '#ef4444' : '#ffffff'
                                }}
                            >
                                ⏱️ {timeLeft}s
                            </Typography>
                        </Box>

                        <IconButton
                            size="small"
                            onClick={() => setSoundEnabled((v) => !v)}
                            sx={{
                                color: soundEnabled ? '#38bdf8' : '#64748b',
                                p: { xs: 0.25, sm: 0.5 },
                                width: { xs: 26, sm: 30 },
                                height: { xs: 26, sm: 30 }
                            }}
                            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
                        >
                            {soundEnabled ? (
                                <VolumeUpIcon sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }} />
                            ) : (
                                <VolumeOffIcon sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }} />
                            )}
                        </IconButton>

                        <IconButton
                            size="small"
                            onClick={() => setHelpOpen(true)}
                            sx={{
                                color: '#94a3b8',
                                p: { xs: 0.25, sm: 0.5 },
                                width: { xs: 26, sm: 30 },
                                height: { xs: 26, sm: 30 }
                            }}
                            title="How to play"
                        >
                            <HelpOutlineIcon sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }} />
                        </IconButton>

                        <IconButton
                            size="small"
                            onClick={() => setShowNumbers((v) => !v)}
                            sx={{
                                color: showNumbers ? '#38bdf8' : '#64748b',
                                p: { xs: 0.25, sm: 0.5 },
                                width: { xs: 26, sm: 30 },
                                height: { xs: 26, sm: 30 },
                                fontWeight: 900,
                                fontSize: { xs: '0.85rem', sm: '1rem' }
                            }}
                            title="Show / hide edge numbers"
                        >
                            #
                        </IconButton>
                    </Box>
                </Box>

                {/* Path trail: edges in the order drawn, e.g. 4 → 5 → 6 → 2 → 1 → 3 ✓ */}
                <Box sx={{ width: '100%', minHeight: { xs: 18, sm: 22 }, mb: 0.5, px: 1 }}>
                    <Typography
                        sx={{
                            fontSize: { xs: '0.72rem', sm: '0.78rem' },
                            fontWeight: 800,
                            letterSpacing: 0.3,
                            color: gameState === 'level_clear' ? '#22c55e' : gameState === 'gameover' ? '#ef4444' : '#7dd3fc',
                            wordBreak: 'break-word',
                            lineHeight: 1.2
                        }}
                    >
                        {trail.length > 0
                            ? `Path: ${trail.join(' → ')}${gameState === 'level_clear' ? ' ✓' : gameState === 'gameover' ? ' ✗' : ''}`
                            : ' '}
                    </Typography>
                </Box>

                {/* Main Interactive Canvas Area */}
                <Box
                    sx={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
                        maxHeight: {
                            xs: 'calc(100dvh - 200px)',
                            sm: 'calc(100dvh - 230px)',
                            md: 520
                        },
                        borderRadius: { xs: '16px', sm: '20px' },
                        overflow: 'hidden',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.8), 0 0 20px rgba(0, 242, 254, 0.15)',
                        border: '2px solid rgba(56, 189, 248, 0.3)',
                        touchAction: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto'
                    }}
                >
                    <canvas
                        ref={canvasRef}
                        style={{
                            width: '100%',
                            height: '100%',
                            display: 'block',
                            touchAction: 'none',
                            cursor: gameState === 'playing' ? 'crosshair' : 'default'
                        }}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                    />

                    {/* Floating Instruction / Toast Banner */}
                    {toastMessage && (
                        <Box
                            sx={{
                                position: 'absolute',
                                top: { xs: 10, sm: 16 },
                                left: '50%',
                                transform: 'translateX(-50%)',
                                bgcolor: 'rgba(15, 23, 42, 0.94)',
                                border: '1.5px solid #38bdf8',
                                borderRadius: '20px',
                                px: { xs: 1.5, sm: 2 },
                                py: { xs: 0.4, sm: 0.6 },
                                boxShadow: '0 4px 14px rgba(0, 242, 254, 0.35)',
                                zIndex: 10,
                                maxWidth: '90%',
                                width: 'max-content',
                                textAlign: 'center',
                                pointerEvents: 'none'
                            }}
                        >
                            <Typography sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' }, fontWeight: 800, color: '#f8fafc' }}>
                                {toastMessage}
                            </Typography>
                        </Box>
                    )}

                    {/* Start Game Overlay (Ready State) */}
                    {gameState === 'ready' && (
                        <Box
                            sx={{
                                position: 'absolute',
                                inset: 0,
                                bgcolor: 'rgba(7, 10, 18, 0.85)',
                                backdropFilter: 'blur(6px)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                p: { xs: 2, sm: 3 },
                                textAlign: 'center',
                                zIndex: 20
                            }}
                        >
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 900,
                                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                                    color: '#38bdf8',
                                    textShadow: '0 0 15px rgba(56, 189, 248, 0.6)',
                                    mb: { xs: 0.5, sm: 1 }
                                }}
                            >
                                ✏️ ONE LINE DRAW
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: { xs: '0.78rem', sm: '0.85rem' },
                                    color: '#cbd5e1',
                                    mb: { xs: 1.5, sm: 2 },
                                    lineHeight: 1.4,
                                    maxWidth: 290
                                }}
                            >
                                {challengeFinished
                                    ? 'This challenge is finished. Check the results in chat!'
                                    : isMyTurn
                                        ? 'Connect all lines in ONE continuous stroke without lifting your finger!'
                                        : `Waiting for ${waitingName || 'your opponent'} to finish their run...`}
                            </Typography>

                            <Box
                                sx={{
                                    bgcolor: 'rgba(239, 68, 68, 0.15)',
                                    border: '1px dashed #ef4444',
                                    borderRadius: '12px',
                                    p: { xs: 1, sm: 1.2 },
                                    mb: { xs: 2, sm: 3 },
                                    maxWidth: { xs: 250, sm: 270 }
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontSize: { xs: '0.7rem', sm: '0.75rem' },
                                        color: '#fca5a5',
                                        fontWeight: 800,
                                        lineHeight: 1.35
                                    }}
                                >
                                    ⚠️ NEVER drag along an already drawn edge — retracing is an INSTANT GAME OVER!
                                </Typography>
                            </Box>

                            {isMyTurn && !challengeFinished && (
                                <Button
                                    variant="contained"
                                    onClick={startNewGame}
                                    startIcon={<SportsEsportsIcon sx={{ fontSize: { xs: '1.1rem', sm: '1.3rem' } }} />}
                                    sx={{
                                        bgcolor: '#0ea5e9',
                                        color: '#ffffff',
                                        fontWeight: 900,
                                        fontSize: { xs: '0.85rem', sm: '1rem' },
                                        borderRadius: '14px',
                                        px: { xs: 3, sm: 4 },
                                        py: { xs: 0.9, sm: 1.2 },
                                        boxShadow: '0 0 20px rgba(14, 165, 233, 0.6)',
                                        '&:hover': {
                                            bgcolor: '#0284c7',
                                            boxShadow: '0 0 25px rgba(14, 165, 233, 0.9)'
                                        }
                                    }}
                                >
                                    START CHALLENGE!
                                </Button>
                            )}
                        </Box>
                    )}

                    {/* Game Over Modal / Result Overlay */}
                    {gameState === 'gameover' && (
                        <Box
                            sx={{
                                position: 'absolute',
                                inset: 0,
                                bgcolor: 'rgba(7, 10, 18, 0.9)',
                                backdropFilter: 'blur(8px)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                p: { xs: 2, sm: 3 },
                                textAlign: 'center',
                                zIndex: 30
                            }}
                        >
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 900,
                                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                                    color: '#ef4444',
                                    textShadow: '0 0 15px rgba(239, 68, 68, 0.6)',
                                    mb: 0.5
                                }}
                            >
                                {gameOverReason.includes('EDGE') ? '💥 EDGE RETRACED!' : 'GAME OVER!'}
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: { xs: '0.75rem', sm: '0.8rem' },
                                    color: '#fca5a5',
                                    fontWeight: 700,
                                    mb: { xs: 1.5, sm: 2 }
                                }}
                            >
                                {gameOverReason}
                            </Typography>

                            <Box
                                sx={{
                                    bgcolor: 'rgba(15, 23, 42, 0.9)',
                                    border: '1.5px solid rgba(56, 189, 248, 0.4)',
                                    borderRadius: '16px',
                                    p: { xs: 1.5, sm: 2 },
                                    mb: { xs: 2, sm: 2.5 },
                                    minWidth: { xs: 180, sm: 200 },
                                    maxWidth: 260,
                                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)'
                                }}
                            >
                                <Typography sx={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 800 }}>
                                    YOUR FINAL SCORE
                                </Typography>
                                <Typography
                                    variant="h4"
                                    sx={{
                                        fontWeight: 900,
                                        fontSize: { xs: '1.75rem', sm: '2.125rem' },
                                        color: '#facc15',
                                        my: 0.5,
                                        textShadow: '0 0 12px rgba(250, 204, 21, 0.5)'
                                    }}
                                >
                                    {score} ⭐
                                </Typography>
                                <Typography sx={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700 }}>
                                    Puzzles Solved: {level - 1}
                                </Typography>

                                {isNewBest && score > 0 && (
                                    <Typography sx={{ color: '#22c55e', fontWeight: 900, fontSize: '0.75rem', mt: 0.5 }}>
                                        🏆 NEW BEST SCORE!
                                    </Typography>
                                )}
                                {!isNewBest && highScore > 0 && (
                                    <Typography sx={{ color: '#94a3b8', fontWeight: 700, fontSize: '0.7rem', mt: 0.5 }}>
                                        Best: {highScore}
                                    </Typography>
                                )}
                            </Box>

                            {isSolo ? (
                                <Button
                                    variant="contained"
                                    onClick={startNewGame}
                                    sx={{
                                        bgcolor: '#0ea5e9',
                                        color: '#ffffff',
                                        fontWeight: 900,
                                        fontSize: { xs: '0.85rem', sm: '0.9rem' },
                                        borderRadius: '12px',
                                        px: { xs: 3, sm: 3.5 },
                                        py: { xs: 0.8, sm: 1 },
                                        boxShadow: '0 0 15px rgba(14, 165, 233, 0.5)',
                                        '&:hover': {
                                            bgcolor: '#0284c7'
                                        }
                                    }}
                                >
                                    🔄 PLAY AGAIN
                                </Button>
                            ) : (
                                <Typography sx={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 700 }}>
                                    ✅ Score submitted to the challenge!
                                </Typography>
                            )}
                        </Box>
                    )}
                </Box>
            </Box>

            {/* Rules & How to Play Dialog */}
            <Dialog
                open={helpOpen}
                onClose={() => setHelpOpen(false)}
                PaperProps={{
                    sx: {
                        bgcolor: '#0f172a',
                        color: '#ffffff',
                        borderRadius: '20px',
                        border: '1.5px solid rgba(56, 189, 248, 0.3)',
                        maxWidth: { xs: '90vw', sm: 380, md: 420 },
                        m: { xs: 1.5, sm: 2 },
                        p: { xs: 1, sm: 1.5 }
                    }
                }}
            >
                <DialogTitle sx={{ fontWeight: 900, textAlign: 'center', color: '#38bdf8', pb: 1, fontSize: { xs: '1.1rem', sm: '1.25rem' } }}>
                    How to Play ✏️
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#e2e8f0', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>One Continuous Stroke:</b> Drag your finger or mouse between the nodes to connect all lines without lifting!
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#fca5a5', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>⚠️ NEVER Retrace:</b> If you drag along an already drawn edge again, it is an <b>INSTANT GAME OVER!</b>
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#e2e8f0', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>Glowing Start Nodes:</b> When a pattern has glowing nodes, you must start from one of them to complete the puzzle!
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#e2e8f0', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>Edge Numbers:</b> The numbers on the lines show the order you drew them. Tap <b>#</b> to hide them.
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#86efac', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>✅ Example (Secret Envelope):</b> 4 → 5 → 6 → 2 → 1 → 3 uses every edge exactly once, so you win!
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#fca5a5', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>❌ Example:</b> 1 → 2 → 3 → 1 draws edge 1 twice, so it is an instant game over!
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.5, color: '#facc15', fontSize: { xs: '0.82rem', sm: '0.875rem' } }}>
                            • <b>Non-Repeating Patterns:</b> 22 unique geometric puzzles cycle continuously without repeating!
                        </Typography>
                    </Box>
                </DialogContent>
            </Dialog>
        </Box>
    );
};

// Initial Data Generator for ChallengeDraw (100% compliant with Juicy Challenge System)
export const challengeDrawInitialData = (player1, player2) => ({
    gameType: 'challengedraw',
    status: 'active',
    phase: 'p1_drawing',
    player1,
    player2,
    p1Score: null,
    p2Score: null,
    winnerId: null,
    turnPlayerId: player1?.id,
    challengerId: player1?.id
});

export default ChallengeDrawGame;