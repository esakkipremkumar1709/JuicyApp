import React from 'react';
import {
  Dialog,
  Box,
  IconButton,
  Typography,
  Button,
  Slide
} from '@mui/material';
import {
  Close as CloseIcon,
  CameraAlt as CameraAltIcon,
  Send as SendIcon
} from '@mui/icons-material';

const ImagePreviewDialog = ({
  imagePreviewOpen,
  handleCancelCaptured,
  capturedImage,
  handleRetake,
  handleSendCaptured
}) => {
  return (
    <Dialog
      open={imagePreviewOpen}
      onClose={handleCancelCaptured}
      fullScreen
      PaperProps={{
        sx: {
          bgcolor: '#000',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
      TransitionComponent={Slide}
      TransitionProps={{ direction: "up" }}
    >
      {/* Header with close button */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
        bgcolor: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(10px)',
        zIndex: 10,
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <IconButton
          onClick={handleCancelCaptured}
          sx={{
            color: '#fff',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Photo Preview</Typography>
        <Box sx={{ width: 40 }} /> {/* Spacer for centering */}
      </Box>

      {/* Image display area - fill screen */}
      <Box sx={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#000',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {capturedImage && (
          <Box
            component="img"
            src={capturedImage}
            alt="preview"
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              animation: 'fadeIn 0.3s ease-in',
              '@keyframes fadeIn': {
                '0%': { opacity: 0 },
                '100%': { opacity: 1 }
              }
            }}
          />
        )}
      </Box>

      {/* Bottom action buttons - WhatsApp style */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        p: 3,
        bgcolor: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        gap: 2
      }}>
        {/* Retake button */}
        <Button
          variant="outlined"
          onClick={handleRetake}
          startIcon={<CameraAltIcon />}
          sx={{
            color: '#fff',
            borderColor: '#fff',
            borderRadius: 50,
            px: 4,
            py: 1.5,
            fontWeight: 600,
            textTransform: 'none',
            fontSize: '1rem',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: '#fff',
              bgcolor: 'rgba(255,255,255,0.15)',
              transform: 'scale(1.05)'
            },
            '&:active': {
              transform: 'scale(0.95)'
            }
          }}
        >
          Retake
        </Button>

        {/* Send button - prominent */}
        <Button
          variant="contained"
          onClick={handleSendCaptured}
          startIcon={<SendIcon />}
          sx={{
            bgcolor: 'var(--primary-color, #ff4d86)',
            color: '#fff',
            borderRadius: 50,
            px: 5,
            py: 1.5,
            fontWeight: 700,
            textTransform: 'none',
            fontSize: '1.05rem',
            boxShadow: '0 8px 24px rgba(255,77,134,0.4)',
            transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            '&:hover': {
              bgcolor: 'var(--primary-color, #ff3373)',
              boxShadow: '0 12px 32px rgba(255,77,134,0.6)',
              transform: 'scale(1.08)'
            },
            '&:active': {
              transform: 'scale(0.95)'
            }
          }}
        >
          Send
        </Button>
      </Box>
    </Dialog>
  );
};

export default ImagePreviewDialog;
