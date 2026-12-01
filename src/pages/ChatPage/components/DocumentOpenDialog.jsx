import React from 'react';
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Button,
  CircularProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

const DocumentOpenDialog = ({
  docDialogOpen,
  setDocDialogOpen,
  setShowReaderSelection,
  setOpeningSimulated,
  openingSimulated,
  simulatedAppName,
  docDialogFile,
  handleOpenWithApp,
  isNativeApp
}) => {
  return (
    <Dialog
      open={docDialogOpen}
      onClose={() => {
        setDocDialogOpen(false);
        setShowReaderSelection(false);
        setOpeningSimulated(false);
      }}
      PaperProps={{
        sx: {
          borderRadius: '20px',
          padding: 0,
          maxWidth: '360px',
          width: '90%',
          boxShadow: '0 15px 40px rgba(0,0,0,0.2)',
          bgcolor: 'var(--dialog-bg, #ffffff)',
          color: 'var(--text-color, #000)',
          overflow: 'hidden',
          transition: 'all 0.3s ease-in-out'
        }
      }}
    >
      {openingSimulated ? (
        // Loading state while opening/saving
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 5, textAlign: 'center' }}>
          <CircularProgress sx={{ color: '#25D366', mb: 3 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            {simulatedAppName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', px: 2 }}>
            Please wait...
          </Typography>
        </Box>
      ) : (
        <>
          {/* Header */}
          <Box sx={{
            background: 'linear-gradient(135deg, #075E54 0%, #128C7E 100%)',
            px: 2.5,
            py: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}>
            {/* File type badge */}
            <Box sx={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              bgcolor: 'rgba(255,255,255,0.2)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '0.8rem', letterSpacing: 0.5 }}>
                {docDialogFile?.name?.split('.').pop()?.toUpperCase()?.slice(0, 4) || 'FILE'}
              </Typography>
            </Box>
            {/* File info */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{
                color: '#fff',
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: '0.95rem'
              }}>
                {docDialogFile?.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.75)', display: 'block', mt: 0.3 }}>
                {(() => {
                  if (!docDialogFile?.data) return '';
                  const base64Length = docDialogFile.data.length - (docDialogFile.data.indexOf(',') + 1);
                  const sizeInBytes = (base64Length * 3) / 4;
                  if (sizeInBytes > 1024 * 1024) return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
                  return `${(sizeInBytes / 1024).toFixed(0)} KB`;
                })()} · {docDialogFile?.name?.split('.').pop()?.toUpperCase() || 'FILE'} document
              </Typography>
            </Box>
            {/* Close X */}
            <IconButton
              onClick={() => {
                setDocDialogOpen(false);
                setShowReaderSelection(false);
              }}
              sx={{ color: 'rgba(255,255,255,0.8)', '&:hover': { color: '#fff' } }}
              size="small"
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ px: 2.5, py: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {/* Open Button */}
            <Button
              fullWidth
              variant="contained"
              startIcon={<OpenInNewIcon />}
              onClick={() => handleOpenWithApp('open')}
              sx={{
                borderRadius: '14px',
                textTransform: 'none',
                fontWeight: 700,
                py: 1.5,
                fontSize: '0.95rem',
                bgcolor: '#25D366',
                color: '#fff',
                boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
                '&:hover': {
                  bgcolor: '#128C7E',
                  boxShadow: '0 6px 18px rgba(18, 140, 126, 0.4)'
                },
                '&:active': { transform: 'scale(0.98)' },
                transition: 'all 0.2s ease'
              }}
            >
              {isNativeApp() ? 'Open with...' : 'Open'}
            </Button>

            {/* Save to Device Button */}
            <Button
              fullWidth
              variant="outlined"
              startIcon={<ArrowDownwardIcon />}
              onClick={() => handleOpenWithApp('download')}
              sx={{
                borderRadius: '14px',
                textTransform: 'none',
                fontWeight: 600,
                py: 1.3,
                fontSize: '0.9rem',
                borderColor: 'rgba(0,0,0,0.12)',
                color: 'var(--text-color, #333)',
                '&:hover': {
                  borderColor: '#25D366',
                  bgcolor: 'rgba(37, 211, 102, 0.06)',
                  color: '#075E54'
                },
                '&:active': { transform: 'scale(0.98)' },
                transition: 'all 0.2s ease'
              }}
            >
              Save to Device
            </Button>
          </Box>
        </>
      )}
    </Dialog>
  );
};

export default DocumentOpenDialog;
