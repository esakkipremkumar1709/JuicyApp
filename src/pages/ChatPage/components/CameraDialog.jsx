import React from 'react';
import { Dialog, Box, IconButton } from '@mui/material';
import {
  Close as CloseIcon,
  CameraAlt as CameraAltIcon,
  Flip as FlipIcon
} from '@mui/icons-material';

const CameraDialog = ({
  showCamera,
  handleCloseCamera,
  videoRef,
  captureFacingMode,
  handleCapture,
  handleSwitchCaptureCamera
}) => {
  return (
    <Dialog
      open={showCamera}
      onClose={handleCloseCamera}
      maxWidth="md"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          bgcolor: '#000', // Camera background should always be black
          borderRadius: 2,
          overflow: 'hidden'
        }
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: captureFacingMode === 'user' ? 'scaleX(-1)' : 'none'
          }}
        />
        <Box sx={{
          position: 'absolute',
          bottom: 16,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 2
        }}>
          <IconButton
            onClick={handleCloseCamera}
            sx={{
              color: '#fff',
              bgcolor: 'rgba(0,0,0,0.5)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
            }}
          >
            <CloseIcon />
          </IconButton>
          <IconButton
            onClick={handleCapture}
            sx={{
              color: '#000',
              bgcolor: '#fff',
              width: 64,
              height: 64,
              '&:hover': { bgcolor: '#f5f5f5' }
            }}
          >
            <CameraAltIcon sx={{ fontSize: 32 }} />
          </IconButton>
          <IconButton
            onClick={handleSwitchCaptureCamera}
            sx={{
              color: '#fff',
              bgcolor: 'rgba(0,0,0,0.5)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
            }}
          >
            <FlipIcon />
          </IconButton>
        </Box>
      </Box>
    </Dialog>
  );
};

export default CameraDialog;
