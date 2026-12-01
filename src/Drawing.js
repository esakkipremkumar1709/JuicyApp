import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box, Button, Typography, IconButton, Slider, useTheme, useMediaQuery, Dialog, Slide
} from '@mui/material';
import {
  Close as CloseIcon,
  Delete as DeleteIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';
import BrushIcon from '@mui/icons-material/Brush';
import { generateUniqueId } from './utils/uniqueIdGenerator';

const MAX_HISTORY = 30;

const formatDate = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid Date';
    return d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  } catch (e) {
    return 'Invalid Date';
  }
};

const formatTime = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '--:--';
  }
};

// Copy a canvas into a new offscreen canvas (synchronous, no image decoding)
const snapshotOf = (canvas) => {
  const snap = document.createElement('canvas');
  snap.width = canvas.width;
  snap.height = canvas.height;
  snap.getContext('2d').drawImage(canvas, 0, 0);
  return snap;
};

const Drawing = ({ open, onClose, user, selectedUser, socket, setMessages }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const readIsChristmas = () => {
    try {
      const saved = localStorage.getItem('appTheme');
      if (saved) {
        const parsed = JSON.parse(saved);
        const id = (parsed.id || '').toLowerCase();
        return id.includes('christmas') || id.includes('xmas');
      }
    } catch (e) {}
    return false;
  };

  const [isChristmasTheme, setIsChristmasTheme] = useState(readIsChristmas);

  useEffect(() => {
    const handleThemeChange = () => setIsChristmasTheme(readIsChristmas());
    window.addEventListener('themeChanged', handleThemeChange);
    window.addEventListener('storage', handleThemeChange);
    return () => {
      window.removeEventListener('themeChanged', handleThemeChange);
      window.removeEventListener('storage', handleThemeChange);
    };
  }, []);

  // ---------- Refs (no re-render needed for drawing state) ----------
  const canvasRef = useRef(null);
  const colorsContainerRef = useRef(null);
  const initializedCanvasRef = useRef(null); // which canvas element has been sized/painted
  const cssSizeRef = useRef({ w: 0, h: 0 }); // canvas size in CSS px
  const strokeRef = useRef(null);            // { pointerId, last, mid } while drawing
  const baseRef = useRef(null);              // snapshot before the oldest kept stroke
  const historyRef = useRef([]);             // snapshots after each completed stroke

  // ---------- UI state ----------
  const [doodleTool, setDoodleTool] = useState('pen'); // 'pen' | 'eraser'
  const [doodleColor, setDoodleColor] = useState('#ff2d55');
  const [doodleSize, setDoodleSize] = useState(6);
  const [historyCount, setHistoryCount] = useState(0);

  const handleColorsScroll = (direction) => {
    if (colorsContainerRef.current) {
      const nudgeAmount = 80;
      const newScrollLeft = colorsContainerRef.current.scrollLeft + (direction === 'left' ? -nudgeAmount : nudgeAmount);
      colorsContainerRef.current.scrollTo({ left: newScrollLeft, behavior: 'smooth' });
    }
  };

  // ---------- Snapshot helpers ----------
  const topSnapshot = () => {
    const h = historyRef.current;
    return h.length ? h[h.length - 1] : baseRef.current;
  };

  // Replace the visible canvas contents with a snapshot (sync, in CSS px coordinates)
  const paintSnapshot = (snap) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { w, h } = cssSizeRef.current;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    if (snap) ctx.drawImage(snap, 0, 0, w, h);
  };

  // ---------- Canvas sizing ----------
  // Sizes the bitmap to match the displayed canvas. Preserves existing ink.
  // Never runs on pointer down, so it cannot wipe an in-progress stroke.
  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    const isFresh = canvas !== initializedCanvasRef.current;
    const prev = cssSizeRef.current;
    const same = !isFresh
      && canvas.width === w && canvas.height === h
      && prev.w === rect.width && prev.h === rect.height;
    if (same) return;

    // Keep current ink on a real resize; a freshly mounted canvas shows the latest state
    const keep = isFresh
      ? topSnapshot()
      : (canvas.width && canvas.height ? snapshotOf(canvas) : null);

    initializedCanvasRef.current = canvas;
    canvas.width = w;
    canvas.height = h;
    cssSizeRef.current = { w: rect.width, h: rect.height };

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (keep) ctx.drawImage(keep, 0, 0, rect.width, rect.height);
  }, []);

  // Observe size changes while open (covers slide-in transitions and window resizes)
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => syncCanvasSize()) : null;
    if (ro && canvas) ro.observe(canvas);
    const t = setTimeout(syncCanvasSize, 350);
    window.addEventListener('resize', syncCanvasSize);
    return () => {
      if (ro) ro.disconnect();
      clearTimeout(t);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [open, syncCanvasSize]);

  // ---------- Drawing ----------
  const toCanvasPoint = (clientX, clientY) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const applyBrush = (ctx) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = doodleSize || 4;
    if (doodleTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000';
      ctx.fillStyle = '#000';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = doodleColor || '#000';
      ctx.fillStyle = doodleColor || '#000';
    }
  };

  const startStroke = (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return; // primary button / touch / pen only
    if (canvasRef.current !== initializedCanvasRef.current) syncCanvasSize();
    const canvas = canvasRef.current;
    if (!canvas) return;

    try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}

    const p = toCanvasPoint(ev.clientX, ev.clientY);
    strokeRef.current = { pointerId: ev.pointerId, last: p, mid: p };

    // Dot for a single tap
    const ctx = canvas.getContext('2d');
    applyBrush(ctx);
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.5, (doodleSize || 4) / 2), 0, Math.PI * 2);
    ctx.fill();
  };

  const moveStroke = (ev) => {
    const s = strokeRef.current;
    if (!s || ev.pointerId !== s.pointerId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const native = ev.nativeEvent || ev;
    const coalesced = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [];
    const samples = coalesced && coalesced.length ? coalesced : [native];

    const ctx = canvas.getContext('2d');
    applyBrush(ctx);

    for (const sample of samples) {
      const pt = toCanvasPoint(sample.clientX, sample.clientY);
      const mid = { x: (s.last.x + pt.x) / 2, y: (s.last.y + pt.y) / 2 };
      // Curve from previous midpoint, controlled by previous point, to new midpoint
      ctx.beginPath();
      ctx.moveTo(s.mid.x, s.mid.y);
      ctx.quadraticCurveTo(s.last.x, s.last.y, mid.x, mid.y);
      ctx.stroke();
      s.mid = mid;
      s.last = pt;
    }
  };

  const endStroke = (ev) => {
    const s = strokeRef.current;
    if (!s || (ev && ev.pointerId !== s.pointerId)) return;
    const canvas = canvasRef.current;
    strokeRef.current = null;
    if (!canvas) return;

    // Finish the final segment
    const ctx = canvas.getContext('2d');
    applyBrush(ctx);
    ctx.beginPath();
    ctx.moveTo(s.mid.x, s.mid.y);
    ctx.lineTo(s.last.x, s.last.y);
    ctx.stroke();

    try { canvas.releasePointerCapture(s.pointerId); } catch (e) {}

    // Commit this state as one undo step
    let history = [...historyRef.current, snapshotOf(canvas)];
    if (history.length > MAX_HISTORY) {
      baseRef.current = history.shift();
    }
    historyRef.current = history;
    setHistoryCount(history.length);
  };

  const clearDoodle = () => {
    historyRef.current = [];
    baseRef.current = null;
    paintSnapshot(null);
    setHistoryCount(0);
  };

  const undoDoodle = () => {
    if (historyRef.current.length === 0) return;
    historyRef.current = historyRef.current.slice(0, -1);
    paintSnapshot(topSnapshot());
    setHistoryCount(historyRef.current.length);
  };

  const sendDoodle = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onClose();
      return;
    }
    if (!socket || !user || !selectedUser) {
      onClose();
      return;
    }
    if (historyRef.current.length === 0) return;

    const dataUrl = canvas.toDataURL('image/png');
    const msgId = generateUniqueId();
    const newMessage = {
      id: msgId,
      senderId: user._id,
      senderUsername: user.username,
      receiverId: selectedUser._id,
      receiverUsername: selectedUser.username,
      roomId: [user._id, selectedUser._id].sort().join('-'),
      image: dataUrl,
      type: 'doodle',
      timestamp: Date.now()
    };

    try { socket.emit('send_message', newMessage); } catch (e) { console.warn(e); }

    setMessages(prev => {
      const updated = { ...prev };
      if (!updated[selectedUser._id]) updated[selectedUser._id] = [];
      updated[selectedUser._id].push({
        id: msgId,
        localId: msgId,
        sender: 'You',
        senderId: user._id,
        receiverId: selectedUser._id,
        image: dataUrl,
        type: 'doodle',
        timestamp: formatTime(new Date()),
        date: formatDate(new Date()),
        createdAt: new Date().toISOString()
      });
      return updated;
    });

    clearDoodle();
    onClose();
  };

  // Bottom toolbar height differs on mobile (two rows) vs desktop (one row)
  const toolbarHeight = isMobile ? 92 : 56;
  const pillBottom = toolbarHeight + 8;
  const canUndo = historyCount > 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={isMobile ? 'sm' : 'xs'}
      TransitionComponent={isMobile ? Slide : undefined}
      TransitionProps={isMobile ? { direction: 'up' } : undefined}
      PaperProps={{
        sx: isMobile ? {
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          m: 0,
          borderRadius: '20px 20px 0 0',
          width: '100%',
          height: { xs: '85vh', sm: '80vh', md: '75vh' },
          overflow: 'hidden',
          bgcolor: isChristmasTheme ? '#FAF3E6' : 'var(--surface-color, background.paper)',
          borderTop: isChristmasTheme ? '2px solid #8B1E1E' : undefined,
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: 'env(safe-area-inset-bottom)'
        } : {
          borderRadius: '24px',
          width: '520px',
          height: '680px',
          maxHeight: '90vh',
          overflow: 'hidden',
          bgcolor: isChristmasTheme ? '#FAF3E6' : 'var(--surface-color, background.paper)',
          border: isChristmasTheme ? '1.5px solid #8B1E1E' : undefined,
          display: 'flex',
          flexDirection: 'column',
          boxShadow: isChristmasTheme ? '0 16px 48px rgba(139, 30, 30, 0.25)' : '0 12px 40px rgba(0,0,0,0.15)'
        }
      }}
      BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.35)' } }}
    >
      <Box sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}>
        {/* Header */}
        <Box sx={{
          px: 3,
          pt: isMobile ? 1 : 2,
          pb: isMobile ? 1 : 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: isChristmasTheme
            ? 'linear-gradient(90deg, #A81818 0%, #8C1010 100%)'
            : 'linear-gradient(90deg, var(--primary-color, #ff7aa3), var(--primary-color, #ff4d86))',
          color: isChristmasTheme ? '#FAF3E6' : '#fff',
          zIndex: 12,
          flexShrink: 0
        }}>
          {isMobile && (
            <Box sx={{
              width: 42,
              height: 6,
              borderRadius: 3,
              bgcolor: isChristmasTheme ? 'rgba(250, 243, 230, 0.6)' : 'rgba(255,255,255,0.6)',
              mb: 1
            }} />
          )}
          <Box sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <IconButton onClick={onClose} size={isMobile ? 'small' : 'medium'} sx={{ color: isChristmasTheme ? '#FAF3E6' : '#fff' }}>
              <CloseIcon sx={{ fontSize: isMobile ? 20 : 24 }} />
            </IconButton>
            <Typography sx={{ fontWeight: 700, color: isChristmasTheme ? '#FAF3E6' : '#fff', fontSize: isMobile ? 16 : 18 }}>
              Drawing
            </Typography>
            <Button
              onClick={sendDoodle}
              disabled={!canUndo}
              size={isMobile ? 'small' : 'medium'}
              sx={{
                color: isChristmasTheme ? '#8B1E1E !important' : '#fff',
                background: isChristmasTheme
                  ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                  : 'transparent',
                border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                borderRadius: isChristmasTheme ? '16px' : undefined,
                boxShadow: isChristmasTheme ? '0 2px 8px rgba(0,0,0,0.15)' : 'none',
                fontWeight: 750,
                fontSize: isMobile ? 13 : 14,
                minWidth: 'auto',
                px: isMobile ? 1.5 : 2.5,
                '&:hover': {
                  filter: isChristmasTheme ? 'brightness(1.08)' : undefined,
                  bgcolor: isChristmasTheme ? undefined : 'rgba(255,255,255,0.1)'
                },
                '&.Mui-disabled': {
                  color: isChristmasTheme ? 'rgba(139, 30, 30, 0.4) !important' : 'rgba(255,255,255,0.4)',
                  bgcolor: isChristmasTheme ? 'rgba(250, 243, 230, 0.3) !important' : 'transparent',
                  borderColor: isChristmasTheme ? 'transparent !important' : undefined
                }
              }}
            >
              Share
            </Button>
          </Box>
        </Box>

        {/* Canvas area */}
        <Box sx={{
          flex: 1,
          position: 'relative',
          pb: `${toolbarHeight}px`,
          background: isChristmasTheme ? '#FFFDF8' : 'var(--background-color, #fafafa)',
          overflow: 'hidden',
          minHeight: 0
        }}>
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '100%',
              touchAction: 'none',
              display: 'block',
              cursor: 'crosshair'
            }}
            onPointerDown={startStroke}
            onPointerMove={moveStroke}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
          />
        </Box>

        {/* Floating left pill: pen + size slider */}
        <Box sx={{
          position: 'absolute',
          left: isMobile ? 6 : 12,
          bottom: pillBottom,
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0.5,
          bgcolor: isChristmasTheme ? '#FAF3E6' : 'var(--surface-color, rgba(255,255,255,0.98))',
          border: isChristmasTheme ? '1.5px solid #8B1E1E' : undefined,
          borderRadius: 999,
          px: 0.5,
          py: 0.75,
          boxShadow: isChristmasTheme ? '0 4px 14px rgba(139, 30, 30, 0.15)' : '0 4px 14px rgba(0,0,0,0.10)'
        }}>
          <IconButton
            onClick={() => setDoodleTool('pen')}
            size="small"
            sx={{
              p: 0.25,
              width: isMobile ? 30 : 36,
              height: isMobile ? 30 : 36,
              bgcolor: doodleTool === 'pen'
                ? (isChristmasTheme ? 'rgba(139, 30, 30, 0.12)' : 'var(--background-color, #f0f8ff)')
                : 'transparent',
              border: doodleTool === 'pen'
                ? (isChristmasTheme ? '1.5px solid #8B1E1E' : '1px solid var(--primary-color, #0095f6)')
                : 'none',
              borderRadius: 5
            }}
          >
            <BrushIcon sx={{
              color: doodleTool === 'pen'
                ? (isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #0095f6)')
                : (isChristmasTheme ? '#6b5757' : 'var(--text-color, #666)'),
              fontSize: isMobile ? 16 : 18
            }} />
          </IconButton>

          <Box sx={{
            height: isMobile ? 80 : 120,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            px: 0.25
          }}>
            <Slider
              value={doodleSize}
              onChange={(e, v) => setDoodleSize(v)}
              min={1}
              max={40}
              orientation="vertical"
              size="small"
              sx={{
                height: isMobile ? 65 : 100,
                '& .MuiSlider-thumb': {
                  width: isMobile ? 8 : 10,
                  height: isMobile ? 8 : 10,
                  color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #0095f6)'
                },
                '& .MuiSlider-track': {
                  color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #0095f6)'
                },
                '& .MuiSlider-rail': {
                  opacity: 0.25,
                  color: isChristmasTheme ? '#8B1E1E' : 'var(--text-color, #666)'
                }
              }}
            />
          </Box>

          <Box sx={{
            width: Math.max(5, Math.min(16, doodleSize)),
            height: Math.max(5, Math.min(16, doodleSize)),
            borderRadius: '50%',
            bgcolor: doodleColor || 'var(--text-color, #000)',
            border: '1px solid rgba(0,0,0,0.06)',
            boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
          }} />
        </Box>

        {/* Bottom toolbar */}
        <Box sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          bgcolor: isChristmasTheme ? '#FAF3E6' : 'var(--surface-color, #fff)',
          borderTop: isChristmasTheme ? '1.5px solid #8B1E1E' : '1px solid rgba(0,0,0,0.08)',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          zIndex: 14,
          borderTopRightRadius: 16,
          borderTopLeftRadius: 16,
          pb: 'env(safe-area-inset-bottom, 0px)'
        }}>
          {/* Color palette */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            flex: isMobile ? 'none' : 1,
            borderBottom: isMobile ? (isChristmasTheme ? '1px solid rgba(139, 30, 30, 0.1)' : '1px solid rgba(0,0,0,0.04)') : 'none',
            overflow: 'hidden'
          }}>
            {!isMobile && (
              <IconButton
                onClick={() => handleColorsScroll('left')}
                size="small"
                sx={{
                  position: 'absolute',
                  left: 2,
                  zIndex: 2,
                  bgcolor: isChristmasTheme ? '#FAF3E6' : 'rgba(255,255,255,0.9)',
                  border: isChristmasTheme ? '1px solid #8B1E1E' : '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  color: isChristmasTheme ? '#8B1E1E' : undefined,
                  '&:hover': { bgcolor: isChristmasTheme ? 'rgba(139, 30, 30, 0.08)' : '#f5f5f5' },
                  width: 24,
                  height: 24,
                  p: 0
                }}
              >
                <ChevronLeftIcon sx={{ fontSize: 16 }} />
              </IconButton>
            )}

            <Box
              ref={colorsContainerRef}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                overflowX: 'auto',
                px: isMobile ? 1.5 : 4,
                py: isMobile ? 0.75 : 0.5,
                flex: 1,
                '&::-webkit-scrollbar': { height: 0, display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
                justifyContent: isMobile ? 'center' : 'flex-start',
                scrollBehavior: 'smooth'
              }}
            >
              {['#8B1E1E', '#dfb755', '#000000', '#ffffff', '#ff4d4d', '#ffd500', '#4dff4d', '#4d79ff', '#b366ff', '#ff66b3', '#ff9f43', '#00d2d3', '#0a3d62', '#ff9ff3', '#10ac84', '#5f27cd', '#8d6e63', '#00cbff', '#808000'].map((c) => (
                <Box
                  key={c}
                  onClick={() => setDoodleColor(c)}
                  sx={{
                    minWidth: isMobile ? 26 : 28,
                    minHeight: isMobile ? 26 : 28,
                    width: isMobile ? 26 : 28,
                    height: isMobile ? 26 : 28,
                    borderRadius: '50%',
                    bgcolor: c,
                    border: doodleColor === c
                      ? (isChristmasTheme ? '2.5px solid #8B1E1E' : '2.5px solid var(--primary-color, #0095f6)')
                      : c === '#ffffff'
                        ? '1.5px solid #ddd'
                        : '2px solid transparent',
                    cursor: 'pointer',
                    flex: '0 0 auto',
                    boxShadow: doodleColor === c
                      ? (isChristmasTheme ? '0 0 0 2px rgba(139, 30, 30, 0.3)' : '0 0 0 2px rgba(0,149,246,0.2)')
                      : '0 1px 2px rgba(0,0,0,0.06)',
                    transition: 'border 0.15s, box-shadow 0.15s'
                  }}
                />
              ))}

              <input
                type="color"
                value={doodleColor}
                onChange={(e) => setDoodleColor(e.target.value)}
                style={{
                  width: isMobile ? 22 : 24,
                  height: isMobile ? 22 : 24,
                  border: 'none',
                  padding: 0,
                  background: 'transparent',
                  cursor: 'pointer',
                  borderRadius: '50%',
                  flexShrink: 0
                }}
              />
            </Box>

            {!isMobile && (
              <IconButton
                onClick={() => handleColorsScroll('right')}
                size="small"
                sx={{
                  position: 'absolute',
                  right: 2,
                  zIndex: 2,
                  bgcolor: isChristmasTheme ? '#FAF3E6' : 'rgba(255,255,255,0.9)',
                  border: isChristmasTheme ? '1px solid #8B1E1E' : '1px solid rgba(0,0,0,0.08)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  color: isChristmasTheme ? '#8B1E1E' : undefined,
                  '&:hover': { bgcolor: isChristmasTheme ? 'rgba(139, 30, 30, 0.08)' : '#f5f5f5' },
                  width: 24,
                  height: 24,
                  p: 0
                }}
              >
                <ChevronRightIcon sx={{ fontSize: 16 }} />
              </IconButton>
            )}
          </Box>

          {/* Tools + actions */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? 0.5 : 1,
            px: isMobile ? 1 : 2,
            py: isMobile ? 0.5 : 0.75,
            justifyContent: isMobile ? 'space-between' : 'flex-end',
            flexShrink: 0
          }}>
            <IconButton
              onClick={() => setDoodleTool('pen')}
              sx={{
                p: 0.5,
                width: isMobile ? 34 : 40,
                height: isMobile ? 34 : 40,
                bgcolor: doodleTool === 'pen'
                  ? (isChristmasTheme ? 'rgba(139, 30, 30, 0.12)' : 'var(--background-color, #f0f8ff)')
                  : 'transparent',
                border: doodleTool === 'pen'
                  ? (isChristmasTheme ? '1.5px solid #8B1E1E' : '1.5px solid var(--primary-color, #0095f6)')
                  : '1.5px solid transparent',
                borderRadius: 2
              }}
              size="small"
            >
              <BrushIcon sx={{
                color: doodleTool === 'pen'
                  ? (isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #0095f6)')
                  : (isChristmasTheme ? '#6b5757' : 'var(--text-color, #666)'),
                fontSize: isMobile ? 18 : 20
              }} />
            </IconButton>

            <IconButton
              onClick={() => setDoodleTool('eraser')}
              sx={{
                p: 0.5,
                width: isMobile ? 34 : 40,
                height: isMobile ? 34 : 40,
                bgcolor: doodleTool === 'eraser'
                  ? (isChristmasTheme ? 'rgba(139, 30, 30, 0.12)' : 'var(--background-color, #fff0f0)')
                  : 'transparent',
                border: doodleTool === 'eraser'
                  ? (isChristmasTheme ? '1.5px solid #8B1E1E' : '1.5px solid var(--primary-color, #ff4d4d)')
                  : '1.5px solid transparent',
                borderRadius: 2
              }}
              size="small"
            >
              <DeleteIcon sx={{
                color: doodleTool === 'eraser'
                  ? (isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff4d4d)')
                  : (isChristmasTheme ? '#6b5757' : 'var(--text-color, #666)'),
                fontSize: isMobile ? 18 : 20
              }} />
            </IconButton>

            {isMobile && <Box sx={{ flex: 1 }} />}

            <Button
              variant="contained"
              onClick={undoDoodle}
              disabled={!canUndo}
              size="small"
              sx={{
                borderRadius: 20,
                minWidth: isMobile ? 56 : 80,
                height: isMobile ? 32 : 38,
                fontSize: isMobile ? 11 : 13,
                px: isMobile ? 1.5 : 2,
                fontWeight: 750,
                background: isChristmasTheme
                  ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                  : 'var(--primary-color, linear-gradient(135deg, #0095f6, #0076c4))',
                color: isChristmasTheme ? '#8B1E1E !important' : '#fff',
                border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                boxShadow: isChristmasTheme ? '0 3px 10px rgba(139, 30, 30, 0.2)' : '0 3px 10px rgba(0, 149, 246, 0.25)',
                textTransform: 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  filter: isChristmasTheme ? 'brightness(1.08)' : undefined,
                  background: isChristmasTheme ? undefined : 'var(--primary-color, linear-gradient(135deg, #0084db, #0063a5))',
                  boxShadow: isChristmasTheme ? '0 5px 14px rgba(139, 30, 30, 0.3)' : '0 5px 14px rgba(0, 149, 246, 0.35)',
                  transform: 'translateY(-1px)'
                },
                '&:active': {
                  transform: 'translateY(0px)',
                  boxShadow: isChristmasTheme ? '0 2px 6px rgba(139, 30, 30, 0.2)' : '0 2px 6px rgba(0, 149, 246, 0.25)'
                },
                '&.Mui-disabled': {
                  background: isChristmasTheme ? '#e6dec8 !important' : '#e0e0e0',
                  color: isChristmasTheme ? '#a89c88 !important' : '#a0a0a0',
                  border: isChristmasTheme ? '1px solid transparent !important' : 'none',
                  boxShadow: 'none'
                }
              }}
            >
              Undo
            </Button>

            <Button
              variant="contained"
              onClick={clearDoodle}
              size="small"
              sx={{
                borderRadius: 20,
                minWidth: isMobile ? 56 : 80,
                height: isMobile ? 32 : 38,
                fontSize: isMobile ? 11 : 13,
                px: isMobile ? 1.5 : 2,
                fontWeight: 750,
                background: isChristmasTheme
                  ? 'linear-gradient(135deg, #A81818 0%, #8C1010 100%) !important'
                  : 'var(--primary-color, linear-gradient(135deg, #ff4d4d, #ff6b6b))',
                color: isChristmasTheme ? '#FAF3E6 !important' : '#fff',
                border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                boxShadow: isChristmasTheme ? '0 3px 10px rgba(139, 30, 30, 0.25)' : '0 3px 10px rgba(255, 77, 77, 0.25)',
                textTransform: 'none',
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: isChristmasTheme ? 'linear-gradient(135deg, #8C1010 0%, #700c0c 100%) !important' : 'var(--primary-color, linear-gradient(135deg, #ff3333, #ff5555))',
                  boxShadow: isChristmasTheme ? '0 5px 14px rgba(139, 30, 30, 0.35)' : '0 5px 14px rgba(255, 77, 77, 0.35)',
                  transform: 'translateY(-1px)'
                },
                '&:active': {
                  transform: 'translateY(0px)',
                  boxShadow: '0 2px 6px rgba(139, 30, 30, 0.25)'
                }
              }}
            >
              Clear
            </Button>
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
};

export default Drawing;