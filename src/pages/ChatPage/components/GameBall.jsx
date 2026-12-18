import React from 'react';
import { Box, Tooltip } from '@mui/material';

const GameBall = ({
  selectedUser,
  onGameBallPointerDown,
  onGameBallPointerMove,
  onGameBallPointerUp,
  onGameBallPointerCancel,
  gameBallDragRef,
  gameBallMoved,
  setGameSelectorOpen,
  gameBallPos,
  juicyGameImg,
  hideGameBall
}) => {
  if (!selectedUser || selectedUser.isBot || selectedUser._id === 'lovebot') {
    return null;
  }

  // Game box (selector / arena) is open -> hide the ball; it shows again when the box closes
  if (hideGameBall) {
    return null;
  }

  return (
    <Tooltip title="Play Games 🎮" placement="left" arrow disableTouchListener>
      <Box
        component="button"
        type="button"
        aria-label="Open Games"
        onPointerDown={onGameBallPointerDown}
        onPointerMove={onGameBallPointerMove}
        onPointerUp={onGameBallPointerUp}
        onPointerCancel={onGameBallPointerCancel}
        onClick={(e) => {
          e.stopPropagation();
          // onClick fires after pointerUp; only open here on non-pointer devices (mouse fallback)
          // On touch, pointerUp already handles open — skip if a drag just finished
          if (!gameBallDragRef.current.hasDragged && !gameBallMoved.current) {
            setGameSelectorOpen(true);
          }
        }}
        sx={{
          ...(gameBallPos && typeof gameBallPos.x === 'number' && typeof gameBallPos.y === 'number' ? {
            position: 'fixed',
            left: gameBallPos.x,
            top: gameBallPos.y,
            transform: 'none',
          } : {
            position: 'absolute',
            bottom: 'calc(100% + 10px)',
            left: '50%',
            transform: 'translateX(-50%)',
          }),
          width: 44,
          height: 44,
          borderRadius: '50%',
          bgcolor: 'transparent',
          background: 'transparent',
          border: 'none',
          boxShadow: 'none',
          outline: 'none',
          boxSizing: 'border-box',
          p: 0,
          m: 0,
          cursor: gameBallDragRef.current?.dragging ? 'grabbing' : 'pointer',
          zIndex: 2050,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          WebkitTapHighlightColor: 'transparent',
          touchAction: 'none',
          userSelect: 'none',
          transition: gameBallDragRef.current?.dragging ? 'none' : 'left 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.1s ease, transform 0.2s ease',
          animation: gameBallDragRef.current?.dragging ? 'none' : 'gameAssistiveBallFloat 3s ease-in-out infinite',
          '@keyframes gameAssistiveBallFloat': {
            '0%, 100%': {
              transform: (gameBallPos && typeof gameBallPos.x === 'number')
                ? 'translateY(0) scale(1)'
                : 'translateX(-50%) translateY(0) scale(1)'
            },
            '50%': {
              transform: (gameBallPos && typeof gameBallPos.x === 'number')
                ? 'translateY(-5px) scale(1.06)'
                : 'translateX(-50%) translateY(-5px) scale(1.06)'
            },
          },
          '&:hover': {
            transform: (gameBallPos && typeof gameBallPos.x === 'number') ? 'scale(1.08)' : 'translateX(-50%) scale(1.08)',
          },
          '&:active': {
            transform: (gameBallPos && typeof gameBallPos.x === 'number') ? 'scale(0.94)' : 'translateX(-50%) scale(0.94)',
          }
        }}
      >
        <img
          src={juicyGameImg}
          alt="Games"
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            objectFit: 'cover',
            pointerEvents: 'none',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))'
          }}
        />
      </Box>
    </Tooltip>
  );
};

export default GameBall;