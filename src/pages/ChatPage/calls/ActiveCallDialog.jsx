import React from 'react';
import { Dialog, Box, Typography, Tooltip, IconButton, Avatar } from '@mui/material';
import {
  Lock as LockIcon,
  ArrowDownward as ArrowDownwardIcon,
  Videocam as VideocamIcon,
  Phone as PhoneIcon,
  Flip as FlipIcon
} from '@mui/icons-material';
import CallControls from './CallControls';
import CallVolumeControl from './CallVolumeControl';

const ActiveCallDialog = ({
  videoCall,
  showCallScreen,
  setShowCallScreen,
  isPipMode,
  selectedUser,
  dbFriends,
  user,
  handleCallEnd
}) => {
  const open = Boolean(videoCall.callAccepted && videoCall.callStarted && showCallScreen);

  if (!videoCall.callAccepted || !videoCall.callStarted) return null;

  return (
    <Dialog
      open={open}
      onClose={() => setShowCallScreen(false)}
      fullScreen
      PaperProps={{
        sx: {
          background: 'radial-gradient(ellipse at 50% 18%, #4a0026 0%, #290015 40%, #14000a 75%, #080004 100%)',
          backdropFilter: 'blur(20px)'
        }
      }}
      BackdropProps={{ sx: { backgroundColor: 'transparent' } }}
    >
      <Box sx={{
        height: '100dvh',
        maxHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        color: '#fff',
        background: 'radial-gradient(ellipse at 50% 18%, #4a0026 0%, #290015 40%, #14000a 75%, #080004 100%)',
        overflow: 'hidden'
      }}>
        {/* Status bar + minimize button — hidden in Android PiP mode */}
        {!isPipMode && (
          <Box sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: { xs: 2, sm: 3 },
            pt: { xs: 1, sm: 1.5 },
            color: '#fff',
            fontSize: '0.9rem',
            fontWeight: 600,
            zIndex: 20,
            height: 48
          }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: 'rgba(255,255,255,0.92)' }}>
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
            </Typography>

            {/* End-to-end Encrypted Center Badge */}
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              backdropFilter: 'blur(12px)',
              px: 1.4,
              py: 0.4,
              borderRadius: '16px',
              fontSize: '0.72rem',
              fontWeight: 500,
              color: 'rgba(255, 255, 255, 0.9)'
            }}>
              <LockIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }} />
              End-to-end Encrypted
            </Box>

            {/* 3D Glass Minimize Button — hides call screen without ending the call */}
            <Tooltip title="Minimize call">
              <IconButton
                onClick={() => setShowCallScreen(false)}
                sx={{
                  color: '#fff',
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.06) 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.4)',
                  transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  '&:hover': {
                    transform: 'scale(1.1) translateY(-2px)',
                    background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.12) 100%)',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.4)'
                  },
                  '&:active': { transform: 'scale(0.92)' }
                }}
              >
                <ArrowDownwardIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        {/* Ambient Background Elements (Shown for Audio Call or Connecting) */}
        {!(videoCall.callType === 'video' && videoCall.remoteStream) && (
          <>
            <Box sx={{
              position: 'absolute',
              top: { xs: '32%', sm: '30%' },
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: 360, sm: 440 },
              height: { xs: 360, sm: 440 },
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 45, 108, 0.45) 0%, rgba(255, 45, 108, 0.15) 50%, transparent 70%)',
              filter: 'blur(45px)',
              pointerEvents: 'none',
              zIndex: 1,
              animation: 'juicyAuraGlow 4s ease-in-out infinite alternate'
            }} />
            <Box sx={{
              position: 'absolute',
              width: { xs: 260, sm: 340 },
              height: { xs: 260, sm: 340 },
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 105, 180, 0.25) 0%, transparent 70%)',
              top: '-60px',
              left: '-60px',
              filter: 'blur(40px)',
              pointerEvents: 'none',
              animation: 'juicyFloatSlow 7s ease-in-out infinite'
            }} />
            <Box sx={{
              position: 'absolute',
              width: { xs: 280, sm: 360 },
              height: { xs: 280, sm: 360 },
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(168, 85, 247, 0.2) 0%, transparent 70%)',
              bottom: '-70px',
              right: '-70px',
              filter: 'blur(50px)',
              pointerEvents: 'none',
              animation: 'juicyFloatSlow 9s ease-in-out infinite reverse'
            }} />
            {[
              { top: '15%', left: '20%', size: 4, delay: '0s' },
              { top: '22%', right: '18%', size: 5, delay: '1.2s' },
              { top: '48%', left: '12%', size: 3, delay: '2s' },
              { top: '52%', right: '14%', size: 4, delay: '0.6s' },
              { top: '72%', left: '22%', size: 3, delay: '1.8s' }
            ].map((p, idx) => (
              <Box
                key={idx}
                sx={{
                  position: 'absolute',
                  top: p.top,
                  left: p.left,
                  right: p.right,
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255, 182, 193, 0.7)',
                  boxShadow: '0 0 8px rgba(255, 105, 180, 0.9)',
                  pointerEvents: 'none',
                  zIndex: 2,
                  animation: `particleTwinkle 3s ease-in-out ${p.delay} infinite`
                }}
              />
            ))}
          </>
        )}

        {/* Top Call Header for Video Calls when remoteStream active */}
        {!isPipMode && videoCall.callType === 'video' && videoCall.remoteStream && (
          <Box
            className="juicy-call-header"
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              textAlign: 'center',
              pt: { xs: 6, sm: 7 },
              pb: { xs: 2, sm: 3 },
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 70%, transparent 100%)',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 0.8
            }}
          >
            <Typography sx={{
              fontSize: { xs: '1.4rem', sm: '1.75rem' },
              fontWeight: 800,
              color: '#fff',
              textShadow: '0 2px 10px rgba(0,0,0,0.7)'
            }}>
              {videoCall.call?.callerName || selectedUser?.username || selectedUser?.name || 'Juicy Video Call'}
            </Typography>

            {/* 3D Glass Duration Capsule */}
            <Box sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 0.4,
              borderRadius: '20px',
              bgcolor: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
            }}>
              <Box sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: '#10b981',
                boxShadow: '0 0 8px #10b981',
                animation: 'callBlink 1.5s ease-in-out infinite'
              }} />
              <Typography sx={{
                fontSize: '0.88rem',
                fontWeight: 700,
                fontFamily: 'monospace',
                color: '#fff',
                letterSpacing: 0.5
              }}>
                {videoCall.callDuration}
              </Typography>
            </Box>
          </Box>
        )}

        {/* Center 3D Glass Avatar & Call Info (Audio Call or Video Connecting) */}
        {!(videoCall.callType === 'video' && videoCall.remoteStream) && (
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            my: 'auto',
            zIndex: 5,
            width: '100%',
            maxWidth: 380,
            px: 2
          }}>
            {/* 3D Avatar Container + Rings */}
            <Box sx={{
              width: { xs: 160, sm: 180 },
              height: { xs: 160, sm: 180 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              mb: 2.5
            }}>
              {/* Floating Orbit Ring 1 */}
              <Box sx={{
                position: 'absolute',
                inset: -18,
                borderRadius: '50%',
                border: '1.5px dashed rgba(255, 105, 180, 0.35)',
                boxShadow: '0 0 25px rgba(255, 77, 134, 0.2)',
                animation: 'juicyOrbitSpin 20s linear infinite',
                pointerEvents: 'none'
              }} />

              {/* Floating Orbit Ring 2 */}
              <Box sx={{
                position: 'absolute',
                inset: -9,
                borderRadius: '50%',
                border: '1.5px solid rgba(255, 182, 193, 0.4)',
                boxShadow: '0 0 20px rgba(255, 105, 180, 0.25)',
                animation: 'juicyOrbitCounterSpin 25s linear infinite',
                pointerEvents: 'none'
              }} />

              {/* Inner 3D Glass Pedestal Rim */}
              <Box sx={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.22) 0%, rgba(255, 77, 134, 0.22) 100%)',
                border: '3px solid rgba(255, 255, 255, 0.75)',
                boxShadow: '0 0 35px rgba(255, 45, 108, 0.65), inset 0 0 16px rgba(255, 255, 255, 0.5), 0 15px 35px rgba(0, 0, 0, 0.45)',
                animation: 'juicyRipple1 3s ease-in-out infinite'
              }} />

              {/* 3D Elevated Avatar */}
              {(() => {
                const avatarSrc = selectedUser?.profilePic || selectedUser?.image || (videoCall.call?.from ? dbFriends.find(f => f._id === videoCall.call.from)?.profilePic : null);
                const initial = videoCall.call?.callerName ? videoCall.call.callerName.charAt(0).toUpperCase() : (selectedUser?.username ? selectedUser.username.charAt(0).toUpperCase() : 'J');
                return (
                  <Avatar
                    src={avatarSrc}
                    sx={{
                      width: { xs: 115, sm: 125 },
                      height: { xs: 115, sm: 125 },
                      borderRadius: '50%',
                      border: '3px solid rgba(255, 255, 255, 0.95)',
                      boxShadow: '0 12px 30px rgba(0, 0, 0, 0.5), inset 0 2px 4px rgba(255,255,255,0.4)',
                      fontSize: { xs: 46, sm: 52 },
                      fontWeight: 700,
                      bgcolor: '#ff2d6c'
                    }}
                  >
                    {initial}
                  </Avatar>
                );
              })()}

              {/* Call Type Floating Badge */}
              <Box sx={{
                position: 'absolute',
                bottom: 4,
                right: 4,
                width: 38,
                height: 38,
                borderRadius: '50%',
                bgcolor: 'rgba(255, 45, 108, 0.95)',
                border: '2px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 4px 16px rgba(255, 45, 108, 0.7), inset 0 1px 2px rgba(255,255,255,0.6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 4
              }}>
                {videoCall.callType === 'video'
                  ? <VideocamIcon sx={{ fontSize: 20, color: '#fff' }} />
                  : <PhoneIcon sx={{ fontSize: 18, color: '#fff' }} />}
              </Box>
            </Box>

            {/* Contact Name */}
            <Typography sx={{
              fontSize: { xs: '1.75rem', sm: '2.1rem' },
              fontWeight: 800,
              color: '#fff',
              textAlign: 'center',
              mb: 1.2,
              letterSpacing: '-0.02em',
              textShadow: '0 2px 10px rgba(0,0,0,0.6), 0 0 25px rgba(255, 77, 134, 0.4)'
            }}>
              {videoCall.call?.callerName || selectedUser?.username || selectedUser?.name || 'Juicy Call'}
            </Typography>

            {/* 3D Glass Call Duration & Connection Capsule Pill */}
            <Box sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.2,
              px: 2.4,
              py: 0.8,
              borderRadius: '24px',
              bgcolor: 'rgba(255, 255, 255, 0.12)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: '0 4px 18px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.3)',
              mb: 1.5
            }}>
              <Box sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                bgcolor: '#10b981',
                boxShadow: '0 0 10px #10b981',
                animation: 'callBlink 1.5s ease-in-out infinite'
              }} />
              <Typography sx={{
                fontSize: '1rem',
                fontWeight: 700,
                fontFamily: 'monospace',
                color: '#fff',
                letterSpacing: 0.8
              }}>
                {videoCall.callDuration}
              </Typography>
              <Box sx={{ width: 1, height: 14, bgcolor: 'rgba(255,255,255,0.3)' }} />
              <Typography sx={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'rgba(255,255,255,0.92)'
              }}>
                {videoCall.stream ? 'Connected' : 'Connecting...'}
              </Typography>
            </Box>

            {/* Soundwave Visualizer for Audio Call */}
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.8,
              height: 36,
              my: 0.5
            }}>
              {[0, 1, 2, 3, 4].map(i => (
                <Box
                  key={i}
                  sx={{
                    width: 3.5,
                    bgcolor: 'rgba(255, 255, 255, 0.85)',
                    borderRadius: 2,
                    boxShadow: '0 0 8px rgba(255,255,255,0.5)',
                    animation: `wave 0.8s ease-in-out ${i * 0.15}s infinite`
                  }}
                />
              ))}
            </Box>
          </Box>
        )}

        {/* Video UI - Remote fullscreen */}
        {videoCall.callType === 'video' && videoCall.remoteStream && (
          <>
            <Box sx={{ position: 'absolute', inset: 0, zIndex: 1, backgroundColor: '#000' }}>
              <video
                ref={(el) => {
                  if (videoCall.userVideo) {
                    videoCall.userVideo.current = el;
                  }
                  // ⚡ FIX 5: When the React element mounts, let the single consolidated
                  // attach path handle srcObject + play() with proper track-unmute waiting.
                  // Do NOT set srcObject directly here — that races against the
                  // attachRemoteVideoWhenReady path which waits for the track to unmute first.
                  if (el && videoCall.remoteStream && videoCall.attachRemoteVideoWhenReady) {
                    // Only kick off the attach if srcObject isn't already set (idempotent)
                    if (el.srcObject !== videoCall.remoteStream) {
                      console.log('📺 [Callback Ref] Element mounted — delegating to attachRemoteVideoWhenReady');
                      videoCall.attachRemoteVideoWhenReady(videoCall.remoteStream, videoCall.userVideo);
                    }
                  }
                }}
                autoPlay={true}
                playsInline={true}
                muted={true}
                controls={false}
                crossOrigin="anonymous"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  background: '#000',
                  display: 'block'
                }}
              />
            </Box>

            {/* Local Self Video (3D Glass PiP Style Overlay) */}
            {!isPipMode && videoCall.stream && (
              <Box
                className="juicy-self-video-pip"
                sx={{
                  position: 'absolute',
                  top: { xs: 80, sm: 90 },
                  right: 18,
                  width: { xs: 115, sm: 140 },
                  height: { xs: 160, sm: 195 },
                  borderRadius: '20px',
                  border: '2px solid rgba(255,255,255,0.4)',
                  boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
                  overflow: 'hidden',
                  zIndex: 4,
                  backgroundColor: '#1c1c1e',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  backdropFilter: 'blur(16px)'
                }}
              >
                {!videoCall.isCameraOff ? (
                  <>
                    <video
                      ref={(el) => {
                        if (el && videoCall.stream) {
                          if (el.srcObject !== videoCall.stream) {
                            el.srcObject = videoCall.stream;
                            el.muted = true;
                            el.play().catch(err => console.warn('Self-video play failed:', err));
                          }
                        }
                      }}
                      autoPlay
                      playsInline
                      muted
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transform: videoCall.cameraFacing === 'user' ? 'scaleX(-1)' : 'none',
                        display: 'block'
                      }}
                    />
                    {/* Round Arrow Switch Camera Button overlayed on PiP */}
                    <IconButton
                      disabled={videoCall.switchingCamera}
                      onClick={(e) => {
                        e.stopPropagation();
                        videoCall.switchCamera();
                      }}
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        right: 8,
                        background: 'rgba(0, 0, 0, 0.65)',
                        color: '#fff',
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        zIndex: 5,
                        border: '1px solid rgba(255,255,255,0.3)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          background: 'rgba(0, 0, 0, 0.85)',
                          transform: 'scale(1.1) rotate(180deg)'
                        },
                        '&:active': {
                          transform: 'scale(0.95)'
                        }
                      }}
                    >
                      <FlipIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, p: 2 }}>
                    <Avatar
                      src={user?.profilePic || user?.image}
                      sx={{
                        width: { xs: 44, sm: 54 },
                        height: { xs: 44, sm: 54 },
                        border: '2px solid rgba(255,255,255,0.4)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                      }}
                    />
                    <Typography variant="caption" sx={{ color: '#fff', fontSize: '0.75rem', fontWeight: 600, opacity: 0.85, textAlign: 'center' }}>
                      Camera Off
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </>
        )}

        {/* Volume-reactive animated hardware volume HUD (Mobile & Tablet) */}
        <CallVolumeControl
          videoCall={videoCall}
          isPipMode={isPipMode}
        />

        {/* 3D Glass Floating Call Control Dock — hidden in PiP mode */}
        <CallControls
          isPipMode={isPipMode}
          videoCall={videoCall}
          handleCallEnd={handleCallEnd}
        />
      </Box>
    </Dialog>
  );
};

export default ActiveCallDialog;
