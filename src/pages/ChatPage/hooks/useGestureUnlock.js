import { useEffect } from 'react';
import { normalizeGesture, matchGestures } from '../../../finder';

const useGestureUnlock = ({
  showGestureOverlay,
  setShowGestureOverlay,
  isDrawingGesture,
  setIsDrawingGesture,
  gesturePoints,
  setGesturePoints,
  gestureStatus,
  setGestureStatus,
  gestureCanvasRef,
  gestureUnlockTarget,
  setGestureUnlockTarget,
  openChatNormally,
  dbFriends,
}) => {
  // Gesture Drawing Logic
  useEffect(() => {
    if (showGestureOverlay && gestureCanvasRef.current) {
      const canvas = gestureCanvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ec407a'; // Match Juicee Pink
      ctx.shadowColor = '#ec407a';
      ctx.shadowBlur = 8;
      setGesturePoints([]);
      setGestureStatus(null);
    }
  }, [showGestureOverlay]);

  const clearGestureCanvas = () => {
    const canvas = gestureCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setGesturePoints([]);
    setGestureStatus(null);
  };

  const getCanvasTouchPos = (canvas, touchEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: touchEvent.touches[0].clientX - rect.left,
      y: touchEvent.touches[0].clientY - rect.top
    };
  };

  const handleGestureStart = (e) => {
    const canvas = gestureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();

    let pos;
    if (e.touches) {
      e.preventDefault();
      pos = getCanvasTouchPos(canvas, e);
    } else {
      const rect = canvas.getBoundingClientRect();
      pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    ctx.moveTo(pos.x, pos.y);
    setIsDrawingGesture(true);
    setGesturePoints([pos]);
    setGestureStatus(null);
  };

  const handleGestureDraw = (e) => {
    if (!isDrawingGesture) return;
    const canvas = gestureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let pos;
    if (e.touches) {
      e.preventDefault();
      pos = getCanvasTouchPos(canvas, e);
    } else {
      const rect = canvas.getBoundingClientRect();
      pos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setGesturePoints(prev => [...prev, pos]);
  };

  const handleGestureEnd = () => {
    if (!isDrawingGesture) return;
    setIsDrawingGesture(false);

    if (gesturePoints.length < 5) {
      setGestureStatus({ success: false, message: 'Stroke too short. Try again!' });
      setTimeout(() => setGestureStatus(null), 1500);
      return;
    }

    // Process gesture points
    const normalizedDrawn = normalizeGesture(gesturePoints, 32, 200);

    // Retrieve saved gestures
    const savedGesturesStr = localStorage.getItem('juicy_contact_gestures');
    if (!savedGesturesStr) {
      setGestureStatus({ success: false, message: 'No contact gestures mapped yet!' });
      setTimeout(() => setGestureStatus(null), 2000);
      return;
    }

    let savedGestures;
    try {
      savedGestures = JSON.parse(savedGesturesStr);
    } catch (err) {
      console.error('Error parsing gestures:', err);
      setGestureStatus({ success: false, message: 'Error loading gestures.' });
      return;
    }

    const MATCH_THRESHOLD = 45;

    // Targeted Unlock Mode
    if (gestureUnlockTarget) {
      const targetGesture = savedGestures[gestureUnlockTarget._id];
      if (!targetGesture) {
        setGestureStatus({ success: false, message: 'No gesture set for this contact.' });
        setTimeout(() => {
          setGestureUnlockTarget(null);
          setShowGestureOverlay(false);
          clearGestureCanvas();
        }, 1500);
        return;
      }

      const dist = matchGestures(normalizedDrawn, targetGesture.points);
      if (dist < MATCH_THRESHOLD) {
        setGestureStatus({
          success: true,
          message: `Correct gesture! Unlocking chat with ${gestureUnlockTarget.username || gestureUnlockTarget.name}...`
        });
        setTimeout(() => {
          openChatNormally(gestureUnlockTarget);
          setGestureUnlockTarget(null);
          setShowGestureOverlay(false);
          clearGestureCanvas();
        }, 1200);
      } else {
        setGestureStatus({ success: false, message: 'Incorrect gesture! Try again.' });
        setTimeout(() => {
          clearGestureCanvas();
        }, 1200);
      }
      return;
    }

    // Shortcut Mode (Search all templates)
    let minDistance = Infinity;
    let matchedFriendId = null;

    Object.keys(savedGestures).forEach(friendId => {
      const template = savedGestures[friendId].points;
      const dist = matchGestures(normalizedDrawn, template);
      if (dist < minDistance) {
        minDistance = dist;
        matchedFriendId = friendId;
      }
    });

    if (matchedFriendId && minDistance < MATCH_THRESHOLD) {
      const matchedFriend = dbFriends.find(f => String(f._id) === String(matchedFriendId));
      if (matchedFriend) {
        setGestureStatus({
          success: true,
          message: `Matched with ${matchedFriend.username || matchedFriend.name}! Opening chat...`
        });
        setTimeout(() => {
          openChatNormally(matchedFriend);
          setShowGestureOverlay(false);
          clearGestureCanvas();
        }, 1200);
      } else {
        setGestureStatus({ success: false, message: 'Matched contact not found in friends list.' });
        setTimeout(() => setGestureStatus(null), 2000);
      }
    } else {
      setGestureStatus({ success: false, message: 'No match found. Try again!' });
      setTimeout(() => {
        clearGestureCanvas();
      }, 1200);
    }
  };

  return {
    clearGestureCanvas,
    getCanvasTouchPos,
    handleGestureStart,
    handleGestureDraw,
    handleGestureEnd,
  };
};

export default useGestureUnlock;
