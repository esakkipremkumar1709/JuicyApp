import React from 'react';
import { Dialog, Box, Typography, Avatar, IconButton } from '@mui/material';
import {
  Lock as LockIcon,
  Videocam as VideocamIcon,
  Phone as PhoneIcon
} from '@mui/icons-material';

const OutgoingCallDialog = ({
  videoCall,
  selectedUser,
  handleCallEnd
}) => {
  const open = Boolean(videoCall.calling && !videoCall.callAccepted && !videoCall.callBusy);

  if (!open) return null;

  return (
    <Dialog
      open={open}
      onClose={() => { }}
      fullScreen
      PaperProps={{
        sx: {
          background: 'radial-gradient(ellipse at 50% 18%, #4a0026 0%, #290015 40%, #14000a 75%, #080004 100%)',
          backdropFilter: 'blur(20px)'
        }
      }}
      BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.6)' } }}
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
        overflow: 'hidden',
        py: { xs: 2, sm: 3.5 },
        px: 2
      }}>
        {/* Ambient Radial Glow Behind Avatar */}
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

        {/* Ambient Floating Orbs */}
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

        {/* Subtle Glowing Particles */}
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

        {/* Top Status Area with Time & Encrypted Badge */}
        <Box sx={{
          width: '100%',
          maxWidth: 480,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: { xs: 1.5, sm: 2 },
          pt: { xs: 0.5, sm: 1 },
          zIndex: 10
        }}>
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: 'rgba(255,255,255,0.92)' }}>
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
          </Typography>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.22)',
            backdropFilter: 'blur(12px)',
            px: 1.4,
            py: 0.45,
            borderRadius: '16px',
            fontSize: '0.72rem',
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.9)'
          }}>
            <LockIcon sx={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }} />
            End-to-end Encrypted
          </Box>
        </Box>

        {/* Upper-Middle & Middle Section: 3D Avatar, Orbit Rings, Name, Status Pill */}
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
          {/* 3D Glass Avatar Container + Orbit Rings */}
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
            }}>
              <Box sx={{
                position: 'absolute',
                top: '12%',
                right: '12%',
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: '#ff6595',
                boxShadow: '0 0 10px #ff2d6c'
              }} />
            </Box>

            {/* Floating Orbit Ring 2 */}
            <Box sx={{
              position: 'absolute',
              inset: -9,
              borderRadius: '50%',
              border: '1.5px solid rgba(255, 182, 193, 0.4)',
              boxShadow: '0 0 20px rgba(255, 105, 180, 0.25)',
              animation: 'juicyOrbitCounterSpin 25s linear infinite',
              pointerEvents: 'none'
            }}>
              <Box sx={{
                position: 'absolute',
                bottom: '15%',
                left: '12%',
                width: 5,
                height: 5,
                borderRadius: '50%',
                bgcolor: '#00f2fe',
                boxShadow: '0 0 8px #00f2fe'
              }} />
            </Box>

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
            <Avatar
              src={selectedUser?.profilePic || selectedUser?.image}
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
              {selectedUser?.username ? selectedUser.username.charAt(0).toUpperCase() : (selectedUser?.name ? selectedUser.name.charAt(0).toUpperCase() : 'J')}
            </Avatar>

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

          {/* Recipient Name */}
          <Typography sx={{
            fontSize: { xs: '1.75rem', sm: '2.1rem' },
            fontWeight: 800,
            color: '#fff',
            textAlign: 'center',
            mb: 1,
            letterSpacing: '-0.02em',
            textShadow: '0 2px 10px rgba(0,0,0,0.6), 0 0 25px rgba(255, 77, 134, 0.4)'
          }}>
            {selectedUser?.username || selectedUser?.name || 'Juicy Call'}
          </Typography>

          {/* Status Capsule Pill */}
          <Box sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            px: 2.2,
            py: 0.75,
            borderRadius: '24px',
            bgcolor: 'rgba(255, 255, 255, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: '0 4px 18px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.3)',
            mb: 1
          }}>
            <Box sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: videoCall.callingTimeout ? '#ef4444' : (videoCall.isRinging ? '#34d399' : '#00f2fe'),
              boxShadow: videoCall.callingTimeout ? '0 0 10px #ef4444' : (videoCall.isRinging ? '0 0 10px #34d399' : '0 0 10px #00f2fe'),
              animation: 'callBlink 1.2s ease-in-out infinite'
            }} />
            <Typography sx={{
              fontSize: { xs: '0.85rem', sm: '0.92rem' },
              fontWeight: 600,
              color: 'rgba(255,255,255,0.95)',
              letterSpacing: '0.03em'
            }}>
              {videoCall.callingTimeout
                ? 'Call not answered'
                : videoCall.isRinging
                  ? 'Ringing...'
                  : 'Calling...'}
            </Typography>
          </Box>

          {/* Subtext info */}
          <Typography sx={{
            fontSize: '0.82rem',
            color: 'rgba(255, 255, 255, 0.7)',
            textAlign: 'center',
            fontWeight: 500,
            letterSpacing: 0.3,
            mb: 2
          }}>
            {videoCall.isRinging ? 'Ringing user phone...' : 'Waiting for response... (up to 30s)'}
          </Typography>

          {/* Soundwave Visualizer */}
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

        {/* Bottom: 3D Red End Call Button */}
        <Box sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.2,
          pb: { xs: 3, sm: 4.5 },
          zIndex: 5
        }}>
          <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box
              sx={{
                position: 'absolute',
                inset: -8,
                borderRadius: '50%',
                bgcolor: 'rgba(248, 113, 113, 0.25)',
                filter: 'blur(10px)',
                pointerEvents: 'none',
                animation: 'juicyRipple1 2.2s infinite ease-in-out'
              }}
            />
            <IconButton
              onClick={handleCallEnd}
              sx={{
                width: { xs: 72, sm: 78 },
                height: { xs: 72, sm: 78 },
                borderRadius: '50%',
                bgcolor: '#ef4444',
                backgroundImage: 'linear-gradient(145deg, #f87171 0%, #ef4444 50%, #b91c1c 100%)',
                color: '#fff',
                border: '2.5px solid rgba(255, 255, 255, 0.75)',
                boxShadow: '0 14px 34px rgba(239, 68, 68, 0.6), 0 0 35px rgba(248, 113, 113, 0.45), inset 0 2.5px 4px rgba(255, 255, 255, 0.75), inset 0 -3px 6px rgba(0, 0, 0, 0.35)',
                transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                position: 'relative',
                zIndex: 2,
                animation: 'declineGlowPulse 2.2s infinite ease-in-out',
                '&:hover': {
                  transform: 'scale(1.12) translateY(-2px)',
                  boxShadow: '0 18px 44px rgba(239, 68, 68, 0.8), 0 0 50px rgba(248, 113, 113, 0.65)'
                },
                '&:active': {
                  transform: 'scale(0.94)'
                }
              }}
            >
              <PhoneIcon sx={{ fontSize: { xs: 32, sm: 36 }, transform: 'rotate(135deg)' }} />
            </IconButton>
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: '#fff',
              opacity: 0.95,
              fontWeight: 700,
              fontSize: '0.92rem',
              letterSpacing: 0.5,
              textShadow: '0 2px 6px rgba(0,0,0,0.6)'
            }}
          >
            End Call
          </Typography>
        </Box>
      </Box>
    </Dialog>
  );
};

export default OutgoingCallDialog;
