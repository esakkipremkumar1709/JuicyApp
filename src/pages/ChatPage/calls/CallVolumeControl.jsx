import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Typography, IconButton, useMediaQuery } from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon } from '@mui/icons-material';

const AUTO_HIDE_MS = 2800;

const getVolumeTheme = (percent, isMuted) => {
  if (isMuted || percent <= 0) {
    return {
      tier: 'muted',
      label: 'Muted',
      accent: '#ef4444',
      secondary: '#b91c1c',
      gradient: 'linear-gradient(180deg, #f87171 0%, #ef4444 55%, #b91c1c 100%)',
      glow: 'rgba(239, 68, 68, 0.55)',
      ring: 'rgba(248, 113, 113, 0.35)'
    };
  }
  if (percent <= 35) {
    return {
      tier: 'low',
      label: 'Soft',
      accent: '#38bdf8',
      secondary: '#0284c7',
      gradient: 'linear-gradient(180deg, #7dd3fc 0%, #38bdf8 55%, #0284c7 100%)',
      glow: 'rgba(56, 189, 248, 0.5)',
      ring: 'rgba(125, 211, 252, 0.35)'
    };
  }
  if (percent <= 70) {
    return {
      tier: 'medium',
      label: 'Balanced',
      accent: '#ff6595',
      secondary: '#ec4899',
      gradient: 'linear-gradient(180deg, #f9a8d4 0%, #ff6595 55%, #db2777 100%)',
      glow: 'rgba(255, 101, 149, 0.55)',
      ring: 'rgba(255, 148, 184, 0.4)'
    };
  }
  return {
    tier: 'high',
    label: percent >= 95 ? 'Max' : 'Loud',
    accent: '#ff2d6c',
    secondary: '#a855f7',
    gradient: 'linear-gradient(180deg, #fbcfe8 0%, #ff2d6c 45%, #a855f7 100%)',
    glow: 'rgba(255, 45, 108, 0.7)',
    ring: 'rgba(244, 114, 182, 0.48)'
  };
};

/**
 * Animated SVG speaker icon whose soundwave arcs respond dynamically to volume level.
 */
const AnimatedVolumeIcon = ({ percent, isMuted, color, size = 22 }) => {
  const muted = isMuted || percent <= 0;
  const showWave1 = !muted && percent > 0;
  const showWave2 = !muted && percent > 35;
  const showWave3 = !muted && percent > 70;
  const pulseDuration = percent > 70 ? '0.9s' : percent > 35 ? '1.4s' : '2s';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ overflow: 'visible', display: 'block', transition: 'transform 220ms ease' }}
    >
      <path
        d="M11 5L6 9H3C2.45 9 2 9.45 2 10V14C2 14.55 2.45 15 3 15H6L11 19V5Z"
        fill={muted ? 'rgba(248, 113, 113, 0.85)' : '#fff'}
        stroke={muted ? '#fca5a5' : 'rgba(255,255,255,0.95)'}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {muted ? (
        <g stroke="#fca5a5" strokeWidth="2.1" strokeLinecap="round">
          <line x1="16" y1="9" x2="21.5" y2="14.5" />
          <line x1="21.5" y1="9" x2="16" y2="14.5" />
        </g>
      ) : (
        <g stroke={color} strokeWidth="2" strokeLinecap="round" fill="none">
          {showWave1 && (
            <path
              d="M14.8 9.2C15.9 10.2 15.9 13.8 14.8 14.8"
              style={{
                opacity: 0.95,
                animation: `juicyVolWavePulse ${pulseDuration} ease-in-out infinite`
              }}
            />
          )}
          {showWave2 && (
            <path
              d="M17.4 6.8C19.8 9.1 19.8 14.9 17.4 17.2"
              style={{
                opacity: 0.85,
                animation: `juicyVolWavePulse ${pulseDuration} ease-in-out 0.14s infinite`
              }}
            />
          )}
          {showWave3 && (
            <path
              d="M20 4.5C23.5 8 23.5 16 20 19.5"
              style={{
                opacity: 0.78,
                animation: `juicyVolWavePulse ${pulseDuration} ease-in-out 0.28s infinite`
              }}
            />
          )}
        </g>
      )}
    </svg>
  );
};

const getNativeAudioRoute = () => {
  if (typeof window === 'undefined') return null;
  const plugin = window.Capacitor?.Plugins?.AudioRoute;
  if (plugin && typeof plugin.getCallVolume === 'function') return plugin;
  return null;
};

const getRemoteAudioEl = () => {
  if (typeof document === 'undefined') return null;
  return document.getElementById('juicy-remote-audio-element');
};

const triggerHaptic = (ms = 8) => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch (_) {}
};

const CallVolumeControl = ({ videoCall, isPipMode }) => {
  const isTablet = useMediaQuery('(min-width:600px)');
  const isShortLandscape = useMediaQuery('(max-height:560px)');
  const isAudioCall = videoCall?.callType !== 'video';

  const [percent, setPercent] = useState(85);
  const [isMuted, setIsMuted] = useState(false);
  const [volumeInfo, setVolumeInfo] = useState({ min: 0, max: 5, volume: 4 });
  const [hudVisible, setHudVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [bounceClass, setBounceClass] = useState('');
  const [rippleKey, setRippleKey] = useState(0);

  const hideTimerRef = useRef(null);
  const bounceTimerRef = useRef(null);
  const trackRef = useRef(null);
  const lastNonZeroPercentRef = useRef(85);
  const softMutedRef = useRef(false);
  const isDraggingRef = useRef(false);
  isDraggingRef.current = isDragging;
  const percentRef = useRef(percent);
  percentRef.current = percent;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const scheduleAutoHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (!isDraggingRef.current) {
        setHudVisible(false);
      }
    }, AUTO_HIDE_MS);
  }, []);

  const triggerBounce = useCallback((direction) => {
    if (!direction) return;
    setBounceClass(direction > 0 ? 'juicy-vol-bounce-up' : 'juicy-vol-bounce-down');
    setRippleKey((k) => k + 1);
    if (bounceTimerRef.current) clearTimeout(bounceTimerRef.current);
    bounceTimerRef.current = setTimeout(() => setBounceClass(''), 260);
  }, []);

  const showHud = useCallback(
    (direction = 0) => {
      setHudVisible(true);
      if (direction !== 0) triggerBounce(direction);
      scheduleAutoHide();
    },
    [scheduleAutoHide, triggerBounce]
  );

  // Sync volume level to native Android or web fallback
  const applyVolume = useCallback(
    (targetPercent, { source = 'ui', direction = 0, haptic = false } = {}) => {
      const clamped = Math.max(0, Math.min(100, Math.round(targetPercent)));
      const prev = percentRef.current;
      const computedDir = direction || Math.sign(clamped - prev);

      if (clamped > 0) {
        lastNonZeroPercentRef.current = clamped;
      }

      const audioRoute = getNativeAudioRoute();
      const audioEl = getRemoteAudioEl();

      if (clamped === 0) {
        softMutedRef.current = true;
        setIsMuted(true);
        setPercent(0);
        if (audioEl) audioEl.muted = true;
        if (audioRoute && typeof audioRoute.setCallVolume === 'function') {
          audioRoute.setCallVolume({ percent: 0 }).catch(() => {});
        }
      } else {
        softMutedRef.current = false;
        setIsMuted(false);
        setPercent(clamped);
        if (audioEl) {
          audioEl.muted = false;
          // On native Android, hardware STREAM_VOICE_CALL controls actual loudness,
          // so keep HTML audio element at 1.0 to avoid double-attenuation.
          audioEl.volume = audioRoute ? 1.0 : clamped / 100;
        }
        if (audioRoute && typeof audioRoute.setCallVolume === 'function') {
          audioRoute
            .setCallVolume({ percent: clamped })
            .then((res) => {
              if (res && typeof res.max === 'number') {
                setVolumeInfo({
                  min: res.min ?? 0,
                  max: res.max ?? 5,
                  volume: res.volume ?? 0
                });
              }
            })
            .catch(() => {});
        }
      }

      if (haptic && clamped !== prev) {
        triggerHaptic(clamped === 0 || clamped === 100 ? 16 : 6);
      }

      if (source !== 'init') {
        showHud(computedDir);
      }
    },
    [showHud]
  );

  // Activate native hardware volume button routing while active call dialog is mounted
  useEffect(() => {
    const audioRoute = getNativeAudioRoute();
    const callType = videoCall?.callType || 'audio';

    if (audioRoute) {
      if (typeof audioRoute.setVolumeControlActive === 'function') {
        audioRoute.setVolumeControlActive({ active: true, callType }).catch(() => {});
      }
      audioRoute
        .getCallVolume()
        .then((res) => {
          if (res && typeof res.percent === 'number') {
            setPercent(res.percent);
            setIsMuted(Boolean(res.isMuted));
            if (res.percent > 0) lastNonZeroPercentRef.current = res.percent;
            setVolumeInfo({
              min: res.min ?? 0,
              max: res.max ?? 5,
              volume: res.volume ?? 0
            });
          }
        })
        .catch(() => {});
    } else {
      const audioEl = getRemoteAudioEl();
      if (audioEl) {
        const initPct = audioEl.muted ? 0 : Math.round((audioEl.volume ?? 1) * 100);
        setPercent(initPct);
        setIsMuted(audioEl.muted || initPct === 0);
        if (initPct > 0) lastNonZeroPercentRef.current = initPct;
      }
    }

    const handleNativeVolumeEvent = (e) => {
      const d = e?.detail;
      if (!d || typeof d.percent !== 'number') return;

      // Ignore echoed UI updates while actively dragging the slider
      if (isDraggingRef.current && d.source === 'ui') return;

      const audioEl = getRemoteAudioEl();
      // If user presses hardware Volume Up while soft-muted from UI, unmute immediately
      if (softMutedRef.current && (d.direction > 0 || d.source === 'hardware')) {
        if (d.direction > 0) {
          softMutedRef.current = false;
          if (audioEl) {
            audioEl.muted = false;
            audioEl.volume = 1.0;
          }
        }
      }

      const effectiveMuted = softMutedRef.current ? true : Boolean(d.isMuted);
      const effectivePercent = softMutedRef.current ? 0 : d.percent;

      setPercent(effectivePercent);
      setIsMuted(effectiveMuted);
      if (effectivePercent > 0) lastNonZeroPercentRef.current = effectivePercent;
      setVolumeInfo({
        min: d.min ?? 0,
        max: d.max ?? 5,
        volume: d.volume ?? 0
      });

      if (d.source === 'hardware' || d.source === 'system') {
        triggerHaptic(effectivePercent === 0 || effectivePercent === 100 ? 14 : 6);
        showHud(d.direction || 0);
      }
    };

    // Keyboard volume keys fallback for tablet keyboards / web testing
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;

      const audioRouteNow = getNativeAudioRoute();
      if (audioRouteNow) return; // Native Android handles hardware keys directly

      if (e.key === 'AudioVolumeUp' || e.key === 'ArrowUp') {
        e.preventDefault();
        const next = Math.min(100, percentRef.current + 10);
        applyVolume(next, { source: 'keyboard', direction: 1, haptic: true });
      } else if (e.key === 'AudioVolumeDown' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.max(0, percentRef.current - 10);
        applyVolume(next, { source: 'keyboard', direction: -1, haptic: true });
      } else if (e.key === 'AudioVolumeMute') {
        e.preventDefault();
        if (isMutedRef.current || percentRef.current === 0) {
          applyVolume(lastNonZeroPercentRef.current || 70, { source: 'keyboard', direction: 1 });
        } else {
          applyVolume(0, { source: 'keyboard', direction: -1 });
        }
      }
    };

    window.addEventListener('juicyCallVolumeChanged', handleNativeVolumeEvent);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('juicyCallVolumeChanged', handleNativeVolumeEvent);
      window.removeEventListener('keydown', handleKeyDown);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (bounceTimerRef.current) clearTimeout(bounceTimerRef.current);

      const ar = getNativeAudioRoute();
      if (ar && typeof ar.setVolumeControlActive === 'function') {
        ar.setVolumeControlActive({ active: false }).catch(() => {});
      }
      // Restore soft-mute cleanly on call end so next call is always audible
      if (softMutedRef.current) {
        softMutedRef.current = false;
        const audioEl = getRemoteAudioEl();
        if (audioEl) {
          audioEl.muted = false;
          audioEl.volume = 1.0;
        }
      }
    };
  }, [videoCall?.callType, showHud, applyVolume]);

  // Pointer scrubbing on vertical track
  const updateFromPointerY = useCallback(
    (clientY) => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect || rect.height <= 0) return;
      const ratio = 1 - (clientY - rect.top) / rect.height;
      const nextPercent = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      applyVolume(nextPercent, { source: 'ui', haptic: true });
    },
    [applyVolume]
  );

  const handleTrackPointerDown = useCallback(
    (e) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setIsDragging(true);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      updateFromPointerY(e.clientY);
    },
    [updateFromPointerY]
  );

  const handleTrackPointerMove = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;
      e.stopPropagation();
      updateFromPointerY(e.clientY);
    },
    [updateFromPointerY]
  );

  const handleTrackPointerUp = useCallback(
    (e) => {
      if (!isDraggingRef.current) return;
      e.stopPropagation();
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      setIsDragging(false);
      scheduleAutoHide();
    },
    [scheduleAutoHide]
  );

  const handleStep = useCallback(
    (delta) => {
      const audioRoute = getNativeAudioRoute();
      if (audioRoute && volumeInfo.max > 0) {
        const stepPct = Math.max(5, Math.round(100 / volumeInfo.max));
        const next = Math.max(0, Math.min(100, percentRef.current + (delta > 0 ? stepPct : -stepPct)));
        applyVolume(next, { source: 'ui', direction: delta > 0 ? 1 : -1, haptic: true });
      } else {
        const next = Math.max(0, Math.min(100, percentRef.current + delta));
        applyVolume(next, { source: 'ui', direction: delta > 0 ? 1 : -1, haptic: true });
      }
    },
    [applyVolume, volumeInfo.max]
  );

  const handleToggleMute = useCallback(
    (e) => {
      e.stopPropagation();
      if (isMutedRef.current || percentRef.current === 0) {
        const restore = lastNonZeroPercentRef.current > 0 ? lastNonZeroPercentRef.current : 75;
        applyVolume(restore, { source: 'ui', direction: 1, haptic: true });
      } else {
        applyVolume(0, { source: 'ui', direction: -1, haptic: true });
      }
    },
    [applyVolume]
  );

  // Never render overlay in Android native PiP floating window
  if (isPipMode) return null;

  const displayPercent = isMuted ? 0 : percent;
  const theme = getVolumeTheme(displayPercent, isMuted);

  // Responsive dimensions tuned for mobile vs tablet vs landscape
  const capsuleWidth = isTablet ? 70 : 56;
  const trackHeight = isShortLandscape ? 128 : isTablet ? 220 : 162;
  const trackWidth = isTablet ? 14 : 11;
  const leftOffset = isTablet ? 28 : 14;
  const shimmerSpeed = displayPercent > 70 ? '1.3s' : displayPercent > 35 ? '2.1s' : '3s';

  const tickSteps = isTablet ? [20, 40, 60, 80] : [25, 50, 75];
  const eqBars = [0.55, 0.9, 0.72, 1.0, 0.62];

  return (
    <>
      {/* Subtle Ambient Volume Edge Glow when adjusting */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: -40,
          transform: `translateY(-50%) scale(${hudVisible ? 1 : 0.6})`,
          width: isTablet ? 190 : 140,
          height: isShortLandscape ? 220 : isTablet ? 360 : 280,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${theme.glow} 0%, transparent 72%)`,
          opacity: hudVisible ? (0.28 + (displayPercent / 100) * 0.42) : 0,
          filter: 'blur(34px)',
          pointerEvents: 'none',
          transition: 'opacity 320ms ease, transform 380ms cubic-bezier(0.22, 1, 0.36, 1), background 280ms ease',
          zIndex: 18
        }}
      />

      {/* Compact Floating Volume Pill Trigger (tap anytime to show/adjust) */}
      <Box
        onClick={(e) => {
          e.stopPropagation();
          if (hudVisible) {
            setHudVisible(false);
          } else {
            showHud(0);
          }
        }}
        role="button"
        aria-label="Adjust call volume"
        sx={{
          position: 'absolute',
          top: isShortLandscape ? 54 : isAudioCall ? (isTablet ? 76 : 64) : (isTablet ? 90 : 78),
          left: leftOffset,
          zIndex: 25,
          display: 'flex',
          alignItems: 'center',
          gap: 0.7,
          px: isTablet ? 1.4 : 1.1,
          py: isTablet ? 0.7 : 0.55,
          borderRadius: '999px',
          cursor: 'pointer',
          userSelect: 'none',
          background: hudVisible
            ? `linear-gradient(135deg, rgba(25, 5, 15, 0.85) 0%, rgba(45, 10, 28, 0.85) 100%)`
            : 'linear-gradient(145deg, rgba(255, 255, 255, 0.16) 0%, rgba(20, 4, 12, 0.52) 100%)',
          border: `1px solid ${hudVisible ? theme.accent : 'rgba(255, 255, 255, 0.24)'}`,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: hudVisible
            ? `0 6px 22px ${theme.glow}, inset 0 1px 1px rgba(255,255,255,0.35)`
            : '0 4px 16px rgba(0,0,0,0.32), inset 0 1px 1px rgba(255,255,255,0.28)',
          opacity: hudVisible ? 0 : 1,
          transform: hudVisible ? 'scale(0.85) translateX(-10px)' : 'scale(1) translateX(0)',
          pointerEvents: hudVisible ? 'none' : 'auto',
          transition: 'all 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:active': { transform: 'scale(0.92)' }
        }}
      >
        <AnimatedVolumeIcon
          percent={displayPercent}
          isMuted={isMuted}
          color={theme.accent}
          size={isTablet ? 20 : 18}
        />
        <Typography
          sx={{
            fontSize: isTablet ? '0.78rem' : '0.7rem',
            fontWeight: 700,
            fontFamily: 'monospace',
            color: 'rgba(255,255,255,0.95)',
            minWidth: isTablet ? 32 : 27,
            textAlign: 'right'
          }}
        >
          {displayPercent}%
        </Typography>
      </Box>

      {/* Main Animated Responsive Volume Capsule HUD */}
      <Box
        className={bounceClass}
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        }}
        onMouseLeave={() => {
          if (hudVisible && !isDraggingRef.current) scheduleAutoHide();
        }}
        sx={{
          position: 'absolute',
          left: leftOffset,
          top: '50%',
          zIndex: 30,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: capsuleWidth,
          py: isTablet ? 1.5 : 1.15,
          px: isTablet ? 1 : 0.75,
          gap: isShortLandscape ? 0.6 : isTablet ? 1.1 : 0.85,
          borderRadius: isTablet ? '36px' : '30px',
          background: 'linear-gradient(165deg, rgba(38, 8, 24, 0.82) 0%, rgba(16, 2, 10, 0.86) 100%)',
          border: `1.5px solid rgba(255, 255, 255, 0.24)`,
          backdropFilter: 'blur(26px) saturate(180%)',
          WebkitBackdropFilter: 'blur(26px) saturate(180%)',
          boxShadow: `0 18px 46px rgba(0, 0, 0, 0.58), 0 0 28px ${theme.ring}, inset 0 1px 2px rgba(255, 255, 255, 0.35)`,
          transform: hudVisible
            ? 'translateY(-50%) translateX(0) scale(1)'
            : 'translateY(-50%) translateX(-110%) scale(0.88)',
          opacity: hudVisible ? 1 : 0,
          pointerEvents: hudVisible ? 'auto' : 'none',
          transition: isDragging
            ? 'box-shadow 180ms ease, border-color 180ms ease'
            : 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 260ms ease, box-shadow 260ms ease',
          userSelect: 'none',
          touchAction: 'none'
        }}
      >
        {/* Expanding Ripple Halo on Volume Step Change */}
        <Box
          key={rippleKey}
          sx={{
            position: 'absolute',
            inset: -4,
            borderRadius: isTablet ? '40px' : '34px',
            border: `2px solid ${theme.accent}`,
            pointerEvents: 'none',
            opacity: 0,
            animation: rippleKey > 0 ? 'juicyVolRipple 520ms ease-out forwards' : 'none'
          }}
        />

        {/* Percentage Pill & Tier Badge */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}>
          <Typography
            sx={{
              fontSize: isTablet ? '0.92rem' : '0.78rem',
              fontWeight: 800,
              fontFamily: 'monospace',
              color: '#fff',
              textShadow: `0 0 12px ${theme.glow}`,
              letterSpacing: '-0.02em'
            }}
          >
            {displayPercent}%
          </Typography>
          {!isShortLandscape && (
            <Typography
              sx={{
                fontSize: isTablet ? '0.58rem' : '0.52rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: theme.accent,
                mt: 0.25,
                transition: 'color 220ms ease'
              }}
            >
              {theme.label}
            </Typography>
          )}
        </Box>

        {/* Quick Increment Button (+) */}
        <IconButton
          size="small"
          onClick={() => handleStep(10)}
          aria-label="Volume up"
          sx={{
            width: isTablet ? 30 : 24,
            height: isTablet ? 30 : 24,
            color: 'rgba(255,255,255,0.9)',
            bgcolor: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.18)',
            transition: 'all 180ms ease',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)', transform: 'scale(1.08)' },
            '&:active': { transform: 'scale(0.88)' }
          }}
        >
          <AddIcon sx={{ fontSize: isTablet ? 16 : 14 }} />
        </IconButton>

        {/* Interactive Vertical Liquid Fill Track */}
        <Box
          ref={trackRef}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
          sx={{
            position: 'relative',
            width: isTablet ? 36 : 30,
            height: trackHeight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'ns-resize',
            touchAction: 'none'
          }}
        >
          {/* Recessed Glass Tube */}
          <Box
            sx={{
              position: 'relative',
              width: trackWidth,
              height: '100%',
              borderRadius: '999px',
              bgcolor: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.5)',
              overflow: 'hidden'
            }}
          >
            {/* Tick Marks */}
            {tickSteps.map((step) => (
              <Box
                key={step}
                sx={{
                  position: 'absolute',
                  left: 2,
                  right: 2,
                  bottom: `${step}%`,
                  height: '1px',
                  bgcolor: displayPercent >= step ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)',
                  pointerEvents: 'none',
                  zIndex: 2
                }}
              />
            ))}

            {/* Animated Liquid Gradient Level */}
            <Box
              sx={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: `${displayPercent}%`,
                borderRadius: '999px',
                background: theme.gradient,
                boxShadow: `0 0 18px ${theme.glow}`,
                transition: isDragging
                  ? 'background 180ms ease'
                  : 'height 220ms cubic-bezier(0.22, 1, 0.36, 1), background 240ms ease',
                overflow: 'hidden'
              }}
            >
              {/* Animated upward shimmer wave inside liquid */}
              {displayPercent > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.05) 35%, transparent 65%, rgba(255,255,255,0.25) 100%)',
                    backgroundSize: '100% 200%',
                    animation: `juicyVolShimmer ${shimmerSpeed} linear infinite`,
                    opacity: 0.45 + (displayPercent / 100) * 0.45
                  }}
                />
              )}
            </Box>
          </Box>

          {/* Glowing Floating Thumb Orb */}
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              bottom: `calc(${displayPercent}% - ${isTablet ? 9 : 7.5}px)`,
              transform: `translateX(-50%) scale(${isDragging ? 1.24 : 1})`,
              width: isTablet ? 18 : 15,
              height: isTablet ? 18 : 15,
              borderRadius: '50%',
              bgcolor: '#fff',
              border: `2px solid ${theme.accent}`,
              boxShadow: `0 0 14px ${theme.glow}, 0 2px 6px rgba(0,0,0,0.45)`,
              pointerEvents: 'none',
              transition: isDragging
                ? 'transform 120ms ease, border-color 180ms ease'
                : 'bottom 220ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms ease, border-color 220ms ease',
              zIndex: 3
            }}
          />
        </Box>

        {/* Quick Decrement Button (-) */}
        <IconButton
          size="small"
          onClick={() => handleStep(-10)}
          aria-label="Volume down"
          sx={{
            width: isTablet ? 30 : 24,
            height: isTablet ? 30 : 24,
            color: 'rgba(255,255,255,0.9)',
            bgcolor: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.18)',
            transition: 'all 180ms ease',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)', transform: 'scale(1.08)' },
            '&:active': { transform: 'scale(0.88)' }
          }}
        >
          <RemoveIcon sx={{ fontSize: isTablet ? 16 : 14 }} />
        </IconButton>

        {/* Tap-to-Mute Animated Speaker Button */}
        <IconButton
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Unmute call speaker' : 'Mute call speaker'}
          sx={{
            width: isTablet ? 44 : 38,
            height: isTablet ? 44 : 38,
            borderRadius: '50%',
            bgcolor: isMuted ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.14)',
            border: `1.5px solid ${isMuted ? '#ef4444' : theme.accent}`,
            boxShadow: `0 4px 16px ${theme.ring}, inset 0 1px 1px rgba(255,255,255,0.35)`,
            transition: 'all 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            '&:hover': { transform: 'scale(1.08)' },
            '&:active': { transform: 'scale(0.9)' }
          }}
        >
          <AnimatedVolumeIcon
            percent={displayPercent}
            isMuted={isMuted}
            color={theme.accent}
            size={isTablet ? 22 : 19}
          />
        </IconButton>
      </Box>

      {/* Tablet-Friendly Side Live Equalizer Meter (appears next to capsule when adjusting) */}
      <Box
        sx={{
          position: 'absolute',
          left: leftOffset + capsuleWidth + (isTablet ? 12 : 8),
          top: '50%',
          transform: hudVisible ? 'translateY(-50%) scale(1)' : 'translateY(-50%) scale(0.75)',
          opacity: hudVisible ? 1 : 0,
          pointerEvents: 'none',
          zIndex: 29,
          display: 'flex',
          alignItems: 'center',
          gap: isTablet ? 0.55 : 0.4,
          height: isTablet ? 38 : 30,
          px: isTablet ? 1.2 : 0.9,
          borderRadius: '999px',
          background: 'rgba(20, 4, 12, 0.62)',
          border: `1px solid rgba(255, 255, 255, 0.18)`,
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          boxShadow: `0 6px 18px rgba(0,0,0,0.35), 0 0 14px ${theme.ring}`,
          transition: 'opacity 260ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1)'
        }}
      >
        {eqBars.map((scaleFactor, idx) => {
          const activeRatio = Math.max(0.14, (displayPercent / 100) * scaleFactor);
          const barMaxPx = isTablet ? 22 : 16;
          return (
            <Box
              key={idx}
              sx={{
                width: isTablet ? 3.5 : 3,
                height: displayPercent <= 0 ? 4 : Math.max(5, Math.round(barMaxPx * activeRatio)),
                borderRadius: '999px',
                background: displayPercent <= 0 ? 'rgba(248, 113, 113, 0.6)' : theme.accent,
                boxShadow: displayPercent <= 0 ? 'none' : `0 0 8px ${theme.glow}`,
                transformOrigin: 'center',
                animation:
                  displayPercent > 0
                    ? `juicyVolEqBar ${Math.max(0.42, 1.05 - displayPercent * 0.005)}s ease-in-out ${idx * 0.1}s infinite`
                    : 'none',
                transition: 'height 180ms ease, background 220ms ease'
              }}
            />
          );
        })}
      </Box>
    </>
  );
};

export default CallVolumeControl;
