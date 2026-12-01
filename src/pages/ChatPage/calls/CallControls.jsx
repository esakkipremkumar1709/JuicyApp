import React from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Videocam as VideocamIcon,
  Flip as FlipIcon,
  PictureInPicture as PictureInPictureIcon,
  VolumeUp as VolumeUpIcon,
  Phone as PhoneIcon
} from '@mui/icons-material';

const CallControls = ({
  isPipMode,
  videoCall,
  handleCallEnd
}) => {
  return (
    <Box sx={{
      display: isPipMode ? 'none' : 'flex',
      gap: { xs: 1.5, sm: 2.2 },
      justifyContent: 'center',
      alignItems: 'center',
      position: 'absolute',
      bottom: { xs: 24, sm: 34 },
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 15,
      bgcolor: 'rgba(25, 5, 15, 0.72)',
      backdropFilter: 'blur(28px) saturate(180%)',
      WebkitBackdropFilter: 'blur(28px) saturate(180%)',
      border: '1.5px solid rgba(255, 255, 255, 0.22)',
      borderRadius: '50px',
      px: { xs: 2, sm: 3 },
      py: { xs: 1.2, sm: 1.5 },
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(255, 255, 255, 0.35)'
    }}>
      {/* Mute/Unmute - Microphone */}
      <Tooltip title={videoCall.isMicrophoneMuted ? "Unmute Microphone" : "Mute Microphone"}>
        <IconButton
          onClick={videoCall.toggleMicrophone}
          sx={{
            width: { xs: 48, sm: 54 },
            height: { xs: 48, sm: 54 },
            borderRadius: '50%',
            background: videoCall.isMicrophoneMuted
              ? 'linear-gradient(145deg, rgba(239, 68, 68, 0.4) 0%, rgba(185, 28, 28, 0.6) 100%)'
              : 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 100%)',
            color: '#fff',
            border: videoCall.isMicrophoneMuted ? '1.5px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: videoCall.isMicrophoneMuted
              ? '0 0 16px rgba(239, 68, 68, 0.5), inset 0 1px 1px rgba(255,255,255,0.3)'
              : '0 6px 18px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            '&:hover': {
              transform: 'scale(1.1) translateY(-2px)',
              boxShadow: videoCall.isMicrophoneMuted
                ? '0 0 22px rgba(239, 68, 68, 0.7)'
                : '0 8px 24px rgba(0,0,0,0.4)'
            },
            '&:active': {
              transform: 'scale(0.94)'
            }
          }}
        >
          {videoCall.isMicrophoneMuted ? (
            <MicOffIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
          ) : (
            <MicIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
          )}
        </IconButton>
      </Tooltip>

      {/* Camera On/Off - only for video calls */}
      {videoCall.callType === 'video' && (
        <Tooltip title={videoCall.isCameraOff ? "Turn Camera On" : "Turn Camera Off"}>
          <IconButton
            onClick={videoCall.toggleCamera}
            sx={{
              width: { xs: 48, sm: 54 },
              height: { xs: 48, sm: 54 },
              borderRadius: '50%',
              background: videoCall.isCameraOff
                ? 'linear-gradient(145deg, rgba(239, 68, 68, 0.4) 0%, rgba(185, 28, 28, 0.6) 100%)'
                : 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 100%)',
              color: '#fff',
              border: videoCall.isCameraOff ? '1.5px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: videoCall.isCameraOff
                ? '0 0 16px rgba(239, 68, 68, 0.5), inset 0 1px 1px rgba(255,255,255,0.3)'
                : '0 6px 18px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
              '&:hover': {
                transform: 'scale(1.1) translateY(-2px)',
                boxShadow: videoCall.isCameraOff
                  ? '0 0 22px rgba(239, 68, 68, 0.7)'
                  : '0 8px 24px rgba(0,0,0,0.4)'
              },
              '&:active': {
                transform: 'scale(0.94)'
              }
            }}
          >
            {videoCall.isCameraOff ? (
              <VideocamIcon sx={{ fontSize: { xs: 24, sm: 26 }, opacity: 0.6 }} />
            ) : (
              <VideocamIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
            )}
          </IconButton>
        </Tooltip>
      )}

      {/* Switch Camera - Rotate front/back */}
      {videoCall.callType === 'video' && (
        <Tooltip title="Rotate Camera">
          <IconButton
            disabled={videoCall.switchingCamera}
            onClick={videoCall.switchCamera}
            sx={{
              width: { xs: 48, sm: 54 },
              height: { xs: 48, sm: 54 },
              borderRadius: '50%',
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              color: '#fff',
              boxShadow: '0 6px 18px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
              '&:hover': {
                transform: 'scale(1.1) translateY(-2px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
              },
              '&:active': {
                transform: 'scale(0.94)'
              }
            }}
          >
            <FlipIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
          </IconButton>
        </Tooltip>
      )}

      {/* Native Picture in Picture */}
      {videoCall.callType === 'video' && document.pictureInPictureEnabled && (
        <Tooltip title="Multitask PiP">
          <IconButton
            onClick={async () => {
              try {
                if (document.pictureInPictureElement) {
                  await document.exitPictureInPicture();
                } else if (videoCall.userVideo.current) {
                  await videoCall.userVideo.current.requestPictureInPicture();
                }
              } catch (err) {
                console.error('Failed to toggle Picture-in-Picture:', err);
              }
            }}
            sx={{
              width: { xs: 48, sm: 54 },
              height: { xs: 48, sm: 54 },
              borderRadius: '50%',
              background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              color: '#fff',
              boxShadow: '0 6px 18px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
              '&:hover': {
                transform: 'scale(1.1) translateY(-2px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
              },
              '&:active': {
                transform: 'scale(0.94)'
              }
            }}
          >
            <PictureInPictureIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
          </IconButton>
        </Tooltip>
      )}

      {/* Speaker Phone - Toggle earpiece/speaker for Android */}
      <Tooltip title={videoCall.isSpeakerOn ? "Switch to earpiece" : "Switch to speaker"}>
        <IconButton
          onClick={videoCall.toggleSpeakerPhone}
          sx={{
            width: { xs: 48, sm: 54 },
            height: { xs: 48, sm: 54 },
            borderRadius: '50%',
            background: videoCall.isSpeakerOn
              ? 'linear-gradient(145deg, rgba(16, 185, 129, 0.4) 0%, rgba(5, 150, 105, 0.6) 100%)'
              : 'linear-gradient(145deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 100%)',
            color: '#fff',
            border: videoCall.isSpeakerOn ? '1.5px solid #10b981' : '1px solid rgba(255, 255, 255, 0.3)',
            boxShadow: videoCall.isSpeakerOn
              ? '0 0 16px rgba(16, 185, 129, 0.5), inset 0 1px 1px rgba(255,255,255,0.3)'
              : '0 6px 18px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            '&:hover': {
              transform: 'scale(1.1) translateY(-2px)',
              boxShadow: videoCall.isSpeakerOn
                ? '0 0 22px rgba(16, 185, 129, 0.7)'
                : '0 8px 24px rgba(0,0,0,0.4)'
            },
            '&:active': {
              transform: 'scale(0.94)'
            }
          }}
        >
          {videoCall.isSpeakerOn ? (
            <VolumeUpIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
          ) : (
            <PhoneIcon sx={{ fontSize: { xs: 24, sm: 26 } }} />
          )}
        </IconButton>
      </Tooltip>

      {/* Divider Line */}
      <Box sx={{ width: '1px', height: 28, bgcolor: 'rgba(255,255,255,0.25)', mx: 0.5 }} />

      {/* 3D End Call Button */}
      <Tooltip title="End Call">
        <IconButton
          onClick={handleCallEnd}
          sx={{
            width: { xs: 52, sm: 58 },
            height: { xs: 52, sm: 58 },
            borderRadius: '50%',
            bgcolor: '#ef4444',
            backgroundImage: 'linear-gradient(145deg, #f87171 0%, #ef4444 50%, #b91c1c 100%)',
            color: '#fff',
            border: '2px solid rgba(255, 255, 255, 0.75)',
            boxShadow: '0 8px 25px rgba(239, 68, 68, 0.7), inset 0 2px 3px rgba(255, 255, 255, 0.7), inset 0 -2px 4px rgba(0, 0, 0, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            animation: 'declineGlowPulse 2.2s infinite ease-in-out',
            '&:hover': {
              transform: 'scale(1.12) translateY(-2px)',
              boxShadow: '0 12px 32px rgba(239, 68, 68, 0.9)'
            },
            '&:active': {
              transform: 'scale(0.93)'
            }
          }}
        >
          <PhoneIcon sx={{ fontSize: { xs: 26, sm: 28 }, transform: 'rotate(135deg)', color: '#fff' }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export default CallControls;
