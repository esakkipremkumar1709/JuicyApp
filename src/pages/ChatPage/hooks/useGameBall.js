import { useState, useRef, useEffect } from 'react';

const useGameBall = ({
  selectedUser,
  setGameSelectorOpen,
}) => {
  // ── In-Chat Game Assistive Ball (draggable, defaultly positioned on top of Voice icon) ──
  const [gameBallPos, setGameBallPos] = useState(null);
  const gameBallDragRef = useRef({ dragging: false, startX: 0, startY: 0, originX: 0, originY: 0, startTime: 0, hasDragged: false });
  const gameBallMoved = useRef(false);

  const onGameBallPointerDown = (e) => {
    e.preventDefault();
    try {
      if (e.currentTarget?.setPointerCapture) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    } catch (_) {}
    const rect = e.currentTarget.getBoundingClientRect();
    gameBallDragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      startTime: Date.now(),
      hasDragged: false,
    };
    gameBallMoved.current = false;
  };

  const onGameBallPointerMove = (e) => {
    if (!gameBallDragRef.current.dragging) return;
    const dx = e.clientX - gameBallDragRef.current.startX;
    const dy = e.clientY - gameBallDragRef.current.startY;
    const dist = Math.hypot(dx, dy);

    // Require genuine movement threshold (> 18px) to distinguish drag from mobile finger tap jitter
    if (dist > 18) {
      gameBallMoved.current = true;
      gameBallDragRef.current.hasDragged = true;
    }
    if (!gameBallMoved.current) return;

    const W = typeof window !== 'undefined' ? window.innerWidth : 400;
    const H = typeof window !== 'undefined' ? window.innerHeight : 800;
    const BALL_SZ = 44;
    const nextX = Math.max(0, Math.min(gameBallDragRef.current.originX + dx, W - BALL_SZ));
    const nextY = Math.max(0, Math.min(gameBallDragRef.current.originY + dy, H - BALL_SZ));
    gameBallDragRef.current.last = { x: nextX, y: nextY };
    setGameBallPos({ x: nextX, y: nextY });
  };

  const onGameBallPointerUp = (e) => {
    if (!gameBallDragRef.current.dragging) return;
    gameBallDragRef.current.dragging = false;

    try {
      if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}

    const dx = e.clientX - gameBallDragRef.current.startX;
    const dy = e.clientY - gameBallDragRef.current.startY;
    const dist = Math.hypot(dx, dy);
    const duration = Date.now() - (gameBallDragRef.current.startTime || 0);

    // Treat as tap if no genuine drag (dist < 18px) OR quick short press
    const isTap = !gameBallDragRef.current.hasDragged || dist < 18 || (duration < 400 && dist < 24);

    if (isTap) {
      gameBallMoved.current = false;
      setGameSelectorOpen(true);
    } else {
      const dropped = gameBallDragRef.current.last;
      if (dropped) setGameBallPos(dropped);
      gameBallMoved.current = true;
      setTimeout(() => {
        gameBallMoved.current = false;
      }, 300);
    }
  };

  const onGameBallPointerCancel = (e) => {
    if (!gameBallDragRef.current.dragging) return;
    gameBallDragRef.current.dragging = false;

    try {
      if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch (_) {}

    const dx = (e?.clientX ?? gameBallDragRef.current.startX) - gameBallDragRef.current.startX;
    const dy = (e?.clientY ?? gameBallDragRef.current.startY) - gameBallDragRef.current.startY;
    const dist = Math.hypot(dx, dy);
    const duration = Date.now() - (gameBallDragRef.current.startTime || 0);

    if (!gameBallDragRef.current.hasDragged && dist < 18 && duration < 400) {
      gameBallMoved.current = false;
      setGameSelectorOpen(true);
    } else {
      const dropped = gameBallDragRef.current.last;
      if (gameBallMoved.current && dropped) {
        setGameBallPos(dropped);
      }
      setTimeout(() => {
        gameBallMoved.current = false;
      }, 300);
    }
  };

  // Reset ball position to default on top of Voice icon when switching chats
  useEffect(() => {
    setGameBallPos(null);
  }, [selectedUser?._id]);

  useEffect(() => {
    const handleResize = () => {
      setGameBallPos((prev) => {
        if (!prev) return prev;
        const W = typeof window !== 'undefined' ? window.innerWidth : 400;
        const H = typeof window !== 'undefined' ? window.innerHeight : 800;
        const BALL_SZ = 44;
        return {
          x: Math.max(0, Math.min(prev.x, W - BALL_SZ)),
          y: Math.max(0, Math.min(prev.y, H - BALL_SZ)),
        };
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    gameBallPos,
    setGameBallPos,
    gameBallDragRef,
    gameBallMoved,
    onGameBallPointerDown,
    onGameBallPointerMove,
    onGameBallPointerUp,
    onGameBallPointerCancel,
  };
};

export default useGameBall;
