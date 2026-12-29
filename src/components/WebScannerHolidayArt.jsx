import React from 'react';
import { Box, Typography } from '@mui/material';
import jerrySantaGif from '../bot/jerry.gif';

/**
 * Crisp 4-corner holiday decoration clusters (frosted pine branches,
 * candy canes, glossy pink baubles, and white snowflakes) matching the Figma layout.
 */
export function CornerHolidayDecor() {
    const cornerBaseSx = {
        position: 'fixed',
        pointerEvents: 'none',
        zIndex: 2,
        width: { xs: 110, sm: 155, md: 205, lg: 245 },
        height: { xs: 110, sm: 155, md: 205, lg: 245 },
        userSelect: 'none',
    };

    const renderSnowflake = (cx, cy, r, opacity = 0.92) => (
        <g transform={`translate(${cx}, ${cy})`} opacity={opacity}>
            {[0, 60, 120].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                    <line x1="0" y1={-r} x2="0" y2={r} stroke="#ffffff" strokeWidth={Math.max(1.5, r * 0.14)} strokeLinecap="round" />
                    <polyline
                        points={`${-r * 0.28},${-r * 0.62} 0,${-r * 0.42} ${r * 0.28},${-r * 0.62}`}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={Math.max(1.2, r * 0.11)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <polyline
                        points={`${-r * 0.28},${r * 0.62} 0,${r * 0.42} ${r * 0.28},${r * 0.62}`}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={Math.max(1.2, r * 0.11)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </g>
            ))}
            <circle cx="0" cy="0" r={r * 0.16} fill="#ffffff" />
        </g>
    );

    const renderBauble = (id, cx, cy, r, stringTopY) => (
        <g>
            <line x1={cx} y1={stringTopY} x2={cx} y2={cy - r} stroke="#93c5fd" strokeWidth="1.5" />
            <rect x={cx - r * 0.22} y={cy - r - r * 0.18} width={r * 0.44} height={r * 0.24} rx="2" fill="#f5d08a" />
            <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
            <ellipse cx={cx - r * 0.32} cy={cy - r * 0.32} rx={r * 0.26} ry={r * 0.14} transform={`rotate(-35 ${cx - r * 0.32} ${cy - r * 0.32})`} fill="rgba(255,255,255,0.65)" />
        </g>
    );

    const renderCandyCane = (id, x, y, rotateDeg, scale = 1) => (
        <g transform={`translate(${x}, ${y}) rotate(${rotateDeg}) scale(${scale})`}>
            <path
                d="M 16 74 L 16 26 C 16 8, 44 8, 44 26"
                fill="none"
                stroke="#ffffff"
                strokeWidth="12"
                strokeLinecap="round"
            />
            <path
                d="M 16 74 L 16 26 C 16 8, 44 8, 44 26"
                fill="none"
                stroke={`url(#${id})`}
                strokeWidth="12"
                strokeLinecap="round"
            />
            <path
                d="M 13 72 L 13 26 C 13 13, 32 10, 40 19"
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
        </g>
    );

    const renderPineSprigs = (flipX = false, flipY = false) => (
        <g transform={`scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1}) translate(${flipX ? -240 : 0}, ${flipY ? -240 : 0})`}>
            {/* Frosted blue-white pine branches */}
            <g opacity="0.92">
                <path d="M-10,15 Q60,30 140,12" stroke="#93c5fd" strokeWidth="3" fill="none" />
                {[10, 26, 42, 58, 74, 90, 106, 122].map((x, idx) => (
                    <g key={`b1-${idx}`}>
                        <line x1={x} y1={20 - idx * 0.5} x2={x + 14} y2={20 - idx * 0.5 - 22} stroke={idx % 2 === 0 ? '#ffffff' : '#bfdbfe'} strokeWidth="3" strokeLinecap="round" />
                        <line x1={x} y1={20 - idx * 0.5} x2={x + 18} y2={20 - idx * 0.5 + 22} stroke={idx % 2 === 0 ? '#bfdbfe' : '#ffffff'} strokeWidth="3" strokeLinecap="round" />
                    </g>
                ))}
            </g>
            <g opacity="0.88">
                <path d="M12,-8 Q30,65 18,145" stroke="#60a5fa" strokeWidth="3" fill="none" />
                {[10, 26, 42, 58, 74, 90, 106, 122].map((y, idx) => (
                    <g key={`b2-${idx}`}>
                        <line x1={18} y1={y} x2={18 - 22} y2={y + 14} stroke={idx % 2 === 0 ? '#ffffff' : '#bfdbfe'} strokeWidth="3" strokeLinecap="round" />
                        <line x1={18} y1={y} x2={18 + 24} y2={y + 16} stroke={idx % 2 === 0 ? '#bfdbfe' : '#ffffff'} strokeWidth="3" strokeLinecap="round" />
                    </g>
                ))}
            </g>
            {/* Diagonal branch */}
            <g opacity="0.85">
                <path d="M0,0 Q55,55 112,92" stroke="#93c5fd" strokeWidth="2.5" fill="none" />
                {[18, 34, 50, 66, 82, 98].map((d, idx) => (
                    <g key={`b3-${idx}`}>
                        <line x1={d} y1={d * 0.82} x2={d + 18} y2={d * 0.82 - 12} stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" />
                        <line x1={d} y1={d * 0.82} x2={d - 8} y2={d * 0.82 + 20} stroke="#dbeafe" strokeWidth="2.6" strokeLinecap="round" />
                    </g>
                ))}
            </g>
            {/* Satin Dark Blue Ribbon Swirl */}
            <path
                d="M 8 56 C 48 44, 62 12, 96 24 C 122 33, 88 68, 52 54"
                fill="none"
                stroke="#2563eb"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.82"
            />
            <path
                d="M 8 56 C 48 44, 62 12, 96 24"
                fill="none"
                stroke="#bfdbfe"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
            />
        </g>
    );

    const defs = (suffix) => (
        <defs>
            <radialGradient id={`bauble-${suffix}`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#93c5fd" />
                <stop offset="50%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#0f1b4c" />
            </radialGradient>
            <pattern id={`cane-${suffix}`} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
                <rect width="16" height="16" fill="#ffffff" />
                <rect width="8" height="16" fill="#1e3a8a" />
            </pattern>
        </defs>
    );

    return (
        <>
            {/* Top-Left */}
            <Box aria-hidden="true" sx={{ ...cornerBaseSx, top: 0, left: 0 }}>
                <svg viewBox="0 0 240 240" width="100%" height="100%">
                    {defs('tl')}
                    {renderPineSprigs(false, false)}
                    {renderCandyCane('cane-tl', 92, 6, 32, 0.95)}
                    {renderBauble('bauble-tl', 36, 78, 22, 16)}
                    {renderBauble('bauble-tl', 82, 48, 13, 12)}
                    {renderSnowflake(116, 86, 17, 0.95)}
                    {renderSnowflake(56, 132, 14, 0.85)}
                </svg>
            </Box>

            {/* Top-Right */}
            <Box aria-hidden="true" sx={{ ...cornerBaseSx, top: 0, right: 0 }}>
                <svg viewBox="0 0 240 240" width="100%" height="100%">
                    {defs('tr')}
                    {renderPineSprigs(true, false)}
                    {renderCandyCane('cane-tr', 112, 8, -28, 0.95)}
                    {renderBauble('bauble-tr', 202, 76, 22, 16)}
                    {renderBauble('bauble-tr', 156, 48, 13, 12)}
                    {renderSnowflake(122, 88, 17, 0.95)}
                    {renderSnowflake(182, 134, 14, 0.85)}
                </svg>
            </Box>

            {/* Bottom-Left */}
            <Box aria-hidden="true" sx={{ ...cornerBaseSx, bottom: 0, left: 0 }}>
                <svg viewBox="0 0 240 240" width="100%" height="100%">
                    {defs('bl')}
                    {renderPineSprigs(false, true)}
                    {renderBauble('bauble-bl', 38, 190, 18, 138)}
                    {renderSnowflake(104, 196, 24, 0.96)}
                    {renderSnowflake(52, 142, 14, 0.85)}
                </svg>
            </Box>

            {/* Bottom-Right */}
            <Box aria-hidden="true" sx={{ ...cornerBaseSx, bottom: 0, right: 0 }}>
                <svg viewBox="0 0 240 240" width="100%" height="100%">
                    {defs('br')}
                    {renderPineSprigs(true, true)}
                    {renderCandyCane('cane-br', 142, 148, 52, 0.85)}
                    {renderBauble('bauble-br', 194, 182, 20, 128)}
                    {renderSnowflake(116, 196, 24, 0.96)}
                    {renderSnowflake(188, 134, 14, 0.85)}
                </svg>
            </Box>

            {/* Subtle background snowflakes */}
            {[
                { top: '18%', left: '25%', size: 16, opacity: 0.45 },
                { top: '22%', right: '26%', size: 14, opacity: 0.4 },
                { top: '52%', left: '2%', size: 18, opacity: 0.45 },
                { top: '55%', right: '2%', size: 18, opacity: 0.45 },
                { bottom: '18%', left: '27%', size: 14, opacity: 0.35 },
                { bottom: '20%', right: '27%', size: 14, opacity: 0.35 },
            ].map((sf, i) => (
                <Box
                    key={i}
                    aria-hidden="true"
                    sx={{
                        position: 'fixed',
                        top: sf.top,
                        left: sf.left,
                        right: sf.right,
                        bottom: sf.bottom,
                        width: sf.size,
                        height: sf.size,
                        opacity: sf.opacity,
                        pointerEvents: 'none',
                        zIndex: 1,
                    }}
                >
                    <svg viewBox="0 0 32 32" width="100%" height="100%">
                        {renderSnowflake(16, 16, 13, 1)}
                    </svg>
                </Box>
            ))}
        </>
    );
}

/**
 * "HAPPY NEW YEAR" + Metallic 3D Pink & Gold "2027" + Fireworks
 */
export function Metallic2027Hero() {
    const renderFirework = (cx, cy, r, rays = 16) => (
        <g transform={`translate(${cx}, ${cy})`} opacity="0.72">
            {Array.from({ length: rays }).map((_, idx) => {
                const angle = (idx * 360) / rays;
                const inner = r * 0.18;
                const outer = idx % 2 === 0 ? r : r * 0.72;
                return (
                    <g key={idx} transform={`rotate(${angle})`}>
                        <line
                            x1="0"
                            y1={-inner}
                            x2="0"
                            y2={-outer}
                            stroke="url(#fireworkGrad)"
                            strokeWidth={idx % 2 === 0 ? '1.3' : '0.9'}
                            strokeLinecap="round"
                            strokeDasharray={idx % 2 === 0 ? 'none' : '3 3'}
                        />
                        <circle cx="0" cy={-outer - 2} r={idx % 2 === 0 ? '1.6' : '1.1'} fill="#f5c07a" />
                    </g>
                );
            })}
            <circle cx="0" cy="0" r="3" fill="#fde68a" opacity="0.8" />
        </g>
    );

    return (
        <Box sx={{ position: 'relative', width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Eyebrow: — HAPPY NEW YEAR — */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, width: '100%', mb: 0.2 }}>
                <Box sx={{ width: { xs: 30, sm: 46 }, height: '1.5px', background: 'linear-gradient(90deg, transparent, #1e3a8a)' }} />
                <Typography
                    sx={{
                        fontSize: { xs: '0.72rem', sm: '0.82rem' },
                        fontWeight: 800,
                        letterSpacing: '0.2em',
                        color: '#172554',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                    }}
                >
                    HAPPY NEW YEAR
                </Typography>
                <Box sx={{ width: { xs: 30, sm: 46 }, height: '1.5px', background: 'linear-gradient(90deg, #1e3a8a, transparent)' }} />
            </Box>

            {/* 2027 3D Pink-Gold Typography + Fireworks */}
            <Box sx={{ position: 'relative', width: { xs: 280, sm: 340, md: 390, lg: 'clamp(300px, 30vw, 410px)' }, maxWidth: '100%', my: -0.5 }}>
                <svg viewBox="0 0 540 165" width="100%" style={{ display: 'block', height: 'auto', overflow: 'visible' }}>
                    <defs>
                        <linearGradient id="fireworkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#93c5fd" />
                            <stop offset="55%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.2" />
                        </linearGradient>
                        <linearGradient id="goldRim" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#eef4ff" />
                            <stop offset="35%" stopColor="#93b4f5" />
                            <stop offset="70%" stopColor="#1e3a8a" />
                            <stop offset="100%" stopColor="#c7d8fa" />
                        </linearGradient>
                        <linearGradient id="pinkMetallic" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#60a5fa" />
                            <stop offset="35%" stopColor="#2563eb" />
                            <stop offset="75%" stopColor="#1e3a8a" />
                            <stop offset="100%" stopColor="#0f1b4c" />
                        </linearGradient>
                        <linearGradient id="pinkGloss" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
                            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.05" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                        </linearGradient>
                        <filter id="numShadow" x="-15%" y="-15%" width="130%" height="140%">
                            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#0f1b4c" floodOpacity="0.3" />
                        </filter>
                    </defs>

                    {/* Fireworks bursts behind 2027 */}
                    {renderFirework(48, 36, 42, 18)}
                    {renderFirework(28, 102, 30, 14)}
                    {renderFirework(456, 26, 40, 18)}
                    {renderFirework(504, 104, 34, 16)}

                    {/* 3D Extrusion Depth */}
                    <text
                        x="273"
                        y="134"
                        textAnchor="middle"
                        fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
                        fontWeight="900"
                        fontSize="138"
                        letterSpacing="4"
                        fill="#0d1538"
                        stroke="#0d1538"
                        strokeWidth="12"
                        strokeLinejoin="round"
                        filter="url(#numShadow)"
                    >
                        2027
                    </text>

                    {/* Metallic Gold Outer Trim */}
                    <text
                        x="268"
                        y="129"
                        textAnchor="middle"
                        fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
                        fontWeight="900"
                        fontSize="138"
                        letterSpacing="4"
                        fill="url(#goldRim)"
                        stroke="url(#goldRim)"
                        strokeWidth="11"
                        strokeLinejoin="round"
                    >
                        2027
                    </text>

                    {/* Glossy Hot Pink Face */}
                    <text
                        x="268"
                        y="129"
                        textAnchor="middle"
                        fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
                        fontWeight="900"
                        fontSize="138"
                        letterSpacing="4"
                        fill="url(#pinkMetallic)"
                    >
                        2027
                    </text>

                    {/* Top Specular Gloss Highlight */}
                    <text
                        x="268"
                        y="127"
                        textAnchor="middle"
                        fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
                        fontWeight="900"
                        fontSize="138"
                        letterSpacing="4"
                        fill="url(#pinkGloss)"
                    >
                        2027
                    </text>
                </svg>
            </Box>
        </Box>
    );
}

/**
 * Center illustration: Jerry (with Santa hat) behind pastel pink laptop & smartphone,
 * flanked by pink wrapped gifts, frosted sprigs, and glossy baubles.
 */
export function JerryHolidayScene() {
    return (
        <Box
            sx={{
                position: 'relative',
                width: { xs: 290, sm: 340, md: 360, lg: 'clamp(310px, 31vw, 390px)' },
                height: { xs: 175, sm: 200, md: 215 },
                maxWidth: '100%',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                userSelect: 'none',
                mt: 0.5,
            }}
        >
            {/* Soft Studio Floor Glow */}
            <Box
                sx={{
                    position: 'absolute',
                    bottom: 2,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '92%',
                    height: 34,
                    borderRadius: '50%',
                    background: 'radial-gradient(ellipse at center, rgba(30, 58, 138, 0.24) 0%, rgba(59, 130, 246, 0.14) 50%, transparent 75%)',
                    filter: 'blur(6px)',
                    zIndex: 1,
                }}
            />

            {/* Left Frosted Sprig + Gift Box + Snowflake */}
            <Box
                sx={{
                    position: 'absolute',
                    left: { xs: 6, sm: 12 },
                    bottom: 12,
                    width: 72,
                    height: 76,
                    zIndex: 2,
                }}
            >
                <svg viewBox="0 0 80 80" width="100%" height="100%">
                    <defs>
                        <linearGradient id="giftPinkL" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#1e3a8a" />
                        </linearGradient>
                    </defs>
                    {/* Frosted sprig behind gift */}
                    <path d="M18,62 Q8,36 22,16" stroke="#bfdbfe" strokeWidth="2.5" fill="none" />
                    <line x1="15" y1="45" x2="4" y2="38" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="16" y1="34" x2="6" y2="26" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="17" y1="42" x2="27" y2="34" stroke="#bfdbfe" strokeWidth="2.5" strokeLinecap="round" />
                    {/* Blue Gift Box */}
                    <rect x="18" y="34" width="38" height="32" rx="4" fill="url(#giftPinkL)" />
                    <rect x="15" y="28" width="44" height="10" rx="3" fill="#2563eb" />
                    <rect x="33" y="28" width="8" height="38" fill="#bfdbfe" opacity="0.9" />
                    <rect x="18" y="46" width="38" height="6" fill="#bfdbfe" opacity="0.85" />
                    {/* Ribbon Bow */}
                    <ellipse cx="32" cy="25" rx="7" ry="4" transform="rotate(-20 32 25)" fill="#93c5fd" />
                    <ellipse cx="42" cy="25" rx="7" ry="4" transform="rotate(20 42 25)" fill="#93c5fd" />
                    <circle cx="37" cy="27" r="3.5" fill="#eff6ff" />
                    {/* Tiny Snowflake in front */}
                    <g transform="translate(56, 62)">
                        {[0, 60, 120].map((d) => (
                            <line key={d} x1="0" y1="-9" x2="0" y2="9" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" transform={`rotate(${d})`} />
                        ))}
                    </g>
                </svg>
            </Box>

            {/* JERRY MASCOT (Replaces Tiger!) */}
            <Box
                sx={{
                    position: 'relative',
                    zIndex: 3,
                    width: { xs: 138, sm: 158, md: 170 },
                    height: { xs: 152, sm: 174, md: 186 },
                    mb: 2,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    animation: 'jerryGentleBob 4.2s ease-in-out infinite',
                    '@keyframes jerryGentleBob': {
                        '0%, 100%': { transform: 'translateY(0px)' },
                        '50%': { transform: 'translateY(-5px)' },
                    },
                }}
            >
                <img
                    src={jerrySantaGif}
                    alt="Jerry Bot Holiday Mascot"
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 10px 18px rgba(30, 58, 138, 0.24))',
                        pointerEvents: 'none',
                    }}
                />
            </Box>

            {/* Pastel Pink Laptop (Front-Left, overlapping Jerry's lower waist like the Figma composition) */}
            <Box
                sx={{
                    position: 'absolute',
                    left: { xs: 28, sm: 42, md: 48 },
                    bottom: 8,
                    width: { xs: 132, sm: 152, md: 162 },
                    height: { xs: 84, sm: 96, md: 102 },
                    zIndex: 4,
                    pointerEvents: 'none',
                }}
            >
                <svg viewBox="0 0 180 115" width="100%" height="100%">
                    <defs>
                        <linearGradient id="laptopLid" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#bfdbfe" />
                            <stop offset="55%" stopColor="#60a5fa" />
                            <stop offset="100%" stopColor="#1e3a8a" />
                        </linearGradient>
                        <linearGradient id="laptopBase" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#60a5fa" />
                            <stop offset="50%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#172554" />
                        </linearGradient>
                        <filter id="lapShadow" x="-10%" y="-10%" width="120%" height="130%">
                            <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#0f1b4c" floodOpacity="0.26" />
                        </filter>
                    </defs>

                    {/* Keyboard Deck extending right */}
                    <polygon points="75,92 172,82 152,106 54,106" fill="#172554" opacity="0.92" filter="url(#lapShadow)" />
                    <polygon points="54,106 152,106 172,82 172,87 152,110 54,110" fill="url(#laptopBase)" />

                    {/* Open Blue Laptop Lid tilted left-front */}
                    <polygon points="10,12 114,22 104,104 22,96" rx="10" fill="url(#laptopLid)" stroke="#eff6ff" strokeWidth="2" strokeLinejoin="round" filter="url(#lapShadow)" />

                    {/* White Heart Logo on Pink Laptop Lid */}
                    <g transform="translate(61, 56) scale(1.15) rotate(-5)">
                        <path
                            d="M0 9.5 C-1.5 8 -10 1.5 -10 -4.5 C-10 -8 -7.2 -10.5 -4 -10.5 C-1.8 -10.5 0 -9.2 0 -7.5 C0 -9.2 1.8 -10.5 4 -10.5 C7.2 -10.5 10 -8 10 -4.5 C10 1.5 1.5 8 0 9.5 Z"
                            fill="#ffffff"
                            opacity="0.95"
                        />
                    </g>
                </svg>
            </Box>

            {/* Pastel Pink Smartphone (Front-Right, tilted slightly) */}
            <Box
                sx={{
                    position: 'absolute',
                    right: { xs: 44, sm: 58, md: 64 },
                    bottom: 10,
                    width: { xs: 54, sm: 62, md: 66 },
                    height: { xs: 94, sm: 106, md: 112 },
                    zIndex: 4,
                    pointerEvents: 'none',
                }}
            >
                <svg viewBox="0 0 80 135" width="100%" height="100%">
                    <defs>
                        <linearGradient id="phoneBody" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#bfdbfe" />
                            <stop offset="55%" stopColor="#60a5fa" />
                            <stop offset="100%" stopColor="#1e3a8a" />
                        </linearGradient>
                        <filter id="phoneShadow" x="-15%" y="-10%" width="130%" height="130%">
                            <feDropShadow dx="2" dy="6" stdDeviation="4" floodColor="#0f1b4c" floodOpacity="0.26" />
                        </filter>
                    </defs>
                    <g transform="rotate(4 40 68)" filter="url(#phoneShadow)">
                        <rect x="10" y="8" width="60" height="118" rx="13" fill="url(#phoneBody)" stroke="#eff6ff" strokeWidth="2" />
                        {/* Camera Bump */}
                        <rect x="16" y="15" width="22" height="24" rx="6" fill="#2563eb" stroke="#bfdbfe" strokeWidth="1" />
                        <circle cx="23" cy="22" r="4" fill="#0f1b4c" />
                        <circle cx="23" cy="22" r="1.6" fill="#60a5fa" opacity="0.7" />
                        <circle cx="23" cy="33" r="4" fill="#0f1b4c" />
                        <circle cx="32" cy="27" r="2" fill="#eff6ff" />
                        {/* White Heart Logo */}
                        <g transform="translate(40, 70) scale(0.95)">
                            <path
                                d="M0 9.5 C-1.5 8 -10 1.5 -10 -4.5 C-10 -8 -7.2 -10.5 -4 -10.5 C-1.8 -10.5 0 -9.2 0 -7.5 C0 -9.2 1.8 -10.5 4 -10.5 C7.2 -10.5 10 -8 10 -4.5 C10 1.5 1.5 8 0 9.5 Z"
                                fill="#ffffff"
                                opacity="0.95"
                            />
                        </g>
                    </g>
                </svg>
            </Box>

            {/* Right Gift Box + Bauble + Frosted Sprigs */}
            <Box
                sx={{
                    position: 'absolute',
                    right: { xs: 4, sm: 10 },
                    bottom: 10,
                    width: 72,
                    height: 78,
                    zIndex: 3,
                }}
            >
                <svg viewBox="0 0 80 80" width="100%" height="100%">
                    <defs>
                        <linearGradient id="giftPinkR" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#0f1b4c" />
                        </linearGradient>
                        <radialGradient id="miniBauble" cx="35%" cy="30%" r="70%">
                            <stop offset="0%" stopColor="#93c5fd" />
                            <stop offset="55%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#0f1b4c" />
                        </radialGradient>
                    </defs>
                    {/* Frosted Pine Sprig */}
                    <path d="M52,62 Q68,36 56,14" stroke="#bfdbfe" strokeWidth="2.5" fill="none" />
                    <line x1="58" y1="42" x2="70" y2="34" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="58" y1="30" x2="68" y2="22" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="54" y1="38" x2="43" y2="28" stroke="#bfdbfe" strokeWidth="2.5" strokeLinecap="round" />
                    {/* Gift Box */}
                    <rect x="20" y="34" width="34" height="30" rx="4" fill="url(#giftPinkR)" />
                    <rect x="17" y="29" width="40" height="9" rx="3" fill="#2563eb" />
                    <rect x="33" y="29" width="7" height="35" fill="#bfdbfe" opacity="0.9" />
                    <ellipse cx="32" cy="26" rx="6" ry="3.5" transform="rotate(-20 32 26)" fill="#93c5fd" />
                    <ellipse cx="41" cy="26" rx="6" ry="3.5" transform="rotate(20 41 26)" fill="#93c5fd" />
                    {/* Mini Bauble */}
                    <circle cx="58" cy="60" r="10" fill="url(#miniBauble)" />
                    <ellipse cx="55" cy="57" rx="3" ry="1.6" transform="rotate(-35 55 57)" fill="rgba(255,255,255,0.7)" />
                </svg>
            </Box>
        </Box>
    );
}
