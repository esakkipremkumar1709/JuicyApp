import React from 'react';
import { Box } from '@mui/material';

/**
 * Animated auto-rotating logo for the festive header:
 * Smoothly rotates in 3D between the Juicy Santa-hat logo and a
 * celebratory 2027 Happy New Year fireworks emblem.
 * Purely presentational — preserves all parent click/gesture logic.
 */
const NewYear2027Logo = ({ logoSrc }) => {
  const renderMiniFirework = (cx, cy, r, className) => (
    <g className={className} transform={`translate(${cx}, ${cy})`}>
      {Array.from({ length: 10 }).map((_, idx) => {
        const angle = (idx * 360) / 10;
        const outer = idx % 2 === 0 ? r : r * 0.68;
        return (
          <g key={idx} transform={`rotate(${angle})`}>
            <line
              x1="0"
              y1={-r * 0.25}
              x2="0"
              y2={-outer}
              stroke="url(#appBar2027-fwGrad)"
              strokeWidth={idx % 2 === 0 ? '1.6' : '1.1'}
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy={-outer - 2}
              r={idx % 2 === 0 ? '1.7' : '1.1'}
              fill={idx % 2 === 0 ? '#eb1773' : '#f59e0b'}
            />
          </g>
        );
      })}
      <circle cx="0" cy="0" r="2.2" fill="#fde68a" />
    </g>
  );

  return (
    <Box
      sx={{
        perspective: '750px',
        display: 'inline-flex',
        alignItems: 'center',
        position: 'relative',
        userSelect: 'none',
        '@keyframes ny2027LogoAutoRotate': {
          '0%, 36%': { transform: 'rotateY(0deg) scale(1)' },
          '42%': { transform: 'rotateY(90deg) rotateX(6deg) scale(1.06)' },
          '48%, 84%': { transform: 'rotateY(180deg) scale(1)' },
          '90%': { transform: 'rotateY(270deg) rotateX(-6deg) scale(1.06)' },
          '96%, 100%': { transform: 'rotateY(360deg) scale(1)' }
        },
        '@keyframes nySantaHatWiggle': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-6deg) translateY(-0.5px)' },
          '75%': { transform: 'rotate(5deg) translateY(-0.5px)' }
        },
        '@keyframes nyFireworkPulse': {
          '0%, 100%': { opacity: 0.55, transform: 'scale(0.84)' },
          '50%': { opacity: 1, transform: 'scale(1.12)' }
        },
        '@keyframes nyStarTwinkle': {
          '0%, 100%': { opacity: 0.3, transform: 'scale(0.75) rotate(0deg)' },
          '50%': { opacity: 1, transform: 'scale(1.2) rotate(18deg)' }
        },
        '@keyframes nySheenSweep': {
          '0%, 52%': { left: '-65%' },
          '68%, 100%': { left: '130%' }
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& .ny2027-stage, & .ny2027-hat, & .ny2027-fw, & .ny2027-star, & .ny2027-sheen': {
            animation: 'none !important'
          }
        },
        '& .ny2027-fw': {
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: 'nyFireworkPulse 1.6s ease-in-out infinite'
        },
        '& .ny2027-fw-right': {
          animationDelay: '0.45s'
        }
      }}
    >
      {/* 3D Flip Stage */}
      <Box
        className="ny2027-stage"
        sx={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          animation: 'ny2027LogoAutoRotate 9.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite'
        }}
      >
        {/* FRONT FACE: Juicy Logo + Animated Santa Hat */}
        <Box
          sx={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'translateZ(1px)'
          }}
        >
          <Box
            component="img"
            src={logoSrc}
            alt="Juicy"
            sx={{
              height: { xs: 44, sm: 50 },
              width: 'auto',
              objectFit: 'contain',
              display: 'block'
            }}
          />
          <Box
            component="span"
            className="ny2027-hat"
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: -9,
              left: 9,
              width: 22,
              height: 20,
              pointerEvents: 'none',
              transformOrigin: 'bottom center',
              animation: 'nySantaHatWiggle 3s ease-in-out infinite'
            }}
          >
            <svg viewBox="0 0 64 56" width="100%" height="100%">
              <path d="M10 46 C12 22 28 8 50 10 C46 18 48 30 54 46 Z" fill="#e53935" />
              <rect x="4" y="41" width="56" height="13" rx="6.5" fill="#ffffff" />
              <circle cx="52" cy="10" r="7" fill="#ffffff" />
            </svg>
          </Box>
        </Box>

        {/* BACK FACE: Animated 2027 Happy New Year Emblem */}
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg) translateZ(1px)',
            borderRadius: '999px',
            px: 0.75,
            background:
              'linear-gradient(135deg, rgba(255, 249, 232, 0.96) 0%, rgba(254, 240, 199, 0.92) 50%, rgba(255, 238, 244, 0.96) 100%)',
            border: '1.25px solid rgba(212, 175, 55, 0.85)',
            boxShadow:
              '0 3px 10px rgba(139, 30, 30, 0.16), 0 0 10px rgba(212, 175, 55, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.9)',
            overflow: 'hidden'
          }}
        >
          {/* Metallic Sheen Sweep */}
          <Box
            className="ny2027-sheen"
            sx={{
              position: 'absolute',
              top: 0,
              left: '-65%',
              width: '38%',
              height: '100%',
              background: 'linear-gradient(115deg, transparent, rgba(255, 255, 255, 0.75), transparent)',
              transform: 'skewX(-20deg)',
              animation: 'nySheenSweep 9.5s ease-in-out infinite',
              pointerEvents: 'none',
              zIndex: 2
            }}
          />

          <svg
            viewBox="0 0 220 84"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid meet"
            style={{ display: 'block', position: 'relative', zIndex: 1, overflow: 'visible' }}
          >
            <defs>
              <linearGradient id="appBar2027-fwGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="60%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#fde68a" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="appBar2027-goldRim" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fff6dc" />
                <stop offset="35%" stopColor="#eab76d" />
                <stop offset="72%" stopColor="#a96b32" />
                <stop offset="100%" stopColor="#f8d8a4" />
              </linearGradient>
              <linearGradient id="appBar2027-pinkFace" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ff76b9" />
                <stop offset="36%" stopColor="#eb1773" />
                <stop offset="76%" stopColor="#b80b56" />
                <stop offset="100%" stopColor="#85053c" />
              </linearGradient>
              <linearGradient id="appBar2027-pinkGloss" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
                <stop offset="48%" stopColor="#ffffff" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <filter id="appBar2027-shadow" x="-15%" y="-15%" width="130%" height="145%">
                <feDropShadow dx="0" dy="3" stdDeviation="2.2" floodColor="#831843" floodOpacity="0.28" />
              </filter>
            </defs>

            {/* Left & Right Animated Fireworks */}
            {renderMiniFirework(22, 46, 15, 'ny2027-fw')}
            {renderMiniFirework(198, 42, 15, 'ny2027-fw ny2027-fw-right')}

            {/* Twinkling 4-point Sparkle Stars */}
            <path
              className="ny2027-star"
              d="M36 16 L37.6 20.4 L42 22 L37.6 23.6 L36 28 L34.4 23.6 L30 22 L34.4 20.4 Z"
              fill="#eab308"
              style={{ transformOrigin: '36px 22px', animation: 'nyStarTwinkle 1.8s ease-in-out infinite' }}
            />
            <path
              className="ny2027-star"
              d="M185 16 L186.5 19.8 L190.5 21.3 L186.5 22.8 L185 26.8 L183.5 22.8 L179.5 21.3 L183.5 19.8 Z"
              fill="#eb1773"
              style={{ transformOrigin: '185px 21.3px', animation: 'nyStarTwinkle 2.1s ease-in-out 0.5s infinite' }}
            />

            {/* Eyebrow: HAPPY NEW YEAR */}
            <line x1="46" y1="18" x2="58" y2="18" stroke="#b45309" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
            <text
              x="110"
              y="21.5"
              textAnchor="middle"
              fontFamily="'Poppins', 'Montserrat', sans-serif"
              fontWeight="800"
              fontSize="10.5"
              letterSpacing="1.6"
              fill="#8B1E1E"
            >
              HAPPY NEW YEAR
            </text>
            <line x1="162" y1="18" x2="174" y2="18" stroke="#b45309" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />

            {/* 3D Extrusion Depth for 2027 */}
            <text
              x="112"
              y="70"
              textAnchor="middle"
              fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="49"
              letterSpacing="2"
              fill="#5e1334"
              stroke="#5e1334"
              strokeWidth="4.5"
              strokeLinejoin="round"
              filter="url(#appBar2027-shadow)"
            >
              2027
            </text>

            {/* Gold Rim Bevel */}
            <text
              x="110"
              y="68"
              textAnchor="middle"
              fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="49"
              letterSpacing="2"
              fill="url(#appBar2027-goldRim)"
              stroke="url(#appBar2027-goldRim)"
              strokeWidth="4"
              strokeLinejoin="round"
            >
              2027
            </text>

            {/* Glossy Hot Pink Face */}
            <text
              x="110"
              y="68"
              textAnchor="middle"
              fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="49"
              letterSpacing="2"
              fill="url(#appBar2027-pinkFace)"
            >
              2027
            </text>

            {/* Top Specular Gloss */}
            <text
              x="110"
              y="67"
              textAnchor="middle"
              fontFamily="'Poppins', 'Montserrat', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="49"
              letterSpacing="2"
              fill="url(#appBar2027-pinkGloss)"
            >
              2027
            </text>
          </svg>
        </Box>
      </Box>
    </Box>
  );
};

export default React.memo(NewYear2027Logo);
