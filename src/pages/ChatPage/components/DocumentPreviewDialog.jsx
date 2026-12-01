import React from 'react';
import {
  Dialog,
  Box,
  IconButton,
  Typography,
  Paper,
  Card,
  Avatar,
  Button
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Description as DocumentIcon,
  ZoomOut as ZoomOutIcon,
  ZoomIn as ZoomInIcon,
  Print as PrintIcon,
  OpenInNew as OpenInNewIcon,
  Download as DownloadIcon,
  Close as CloseIcon
} from '@mui/icons-material';

const DocumentPreviewDialog = ({
  previewDialogOpen,
  setPreviewDialogOpen,
  isMobile,
  previewTheme,
  previewName,
  previewType,
  previewZoom,
  setPreviewZoom,
  previewUrl,
  performOpen,
  previewTextContent,
  isNativeApp,
  getOfficeColor
}) => {
  return (
    <Dialog
      open={previewDialogOpen}
      onClose={() => setPreviewDialogOpen(false)}
      fullScreen={isMobile}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: isMobile ? '100%' : '85vh',
          maxHeight: isMobile ? '100%' : '800px',
          bgcolor: previewTheme === 'drive' ? '#202124' : '#f3f2f1',
          color: previewTheme === 'drive' ? '#ffffff' : '#323130',
          borderRadius: isMobile ? 0 : '16px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
        }
      }}
    >
      {/* Header bar */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 2,
        py: 1,
        bgcolor: previewTheme === 'drive' ? '#2d2e30' : getOfficeColor(previewName),
        color: '#ffffff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        zIndex: 10,
        flexShrink: 0
      }}>
        {/* File info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, maxWidth: '50%' }}>
          <IconButton onClick={() => setPreviewDialogOpen(false)} size="small" sx={{ color: '#ffffff' }}>
            <ArrowBackIcon />
          </IconButton>
          <DocumentIcon sx={{ fontSize: 24, color: '#ffffff' }} />
          <Typography variant="subtitle1" fontWeight={600} noWrap sx={{ color: '#ffffff' }}>
            {previewName}
          </Typography>
        </Box>

        {/* Action Tools */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.5 } }}>
          {/* Zoom controls for Image & Text */}
          {(previewType === 'image' || previewType === 'text') && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: { xs: 0.5, sm: 2 } }}>
              <IconButton
                onClick={() => setPreviewZoom(prev => Math.max(25, prev - 25))}
                size="small"
                sx={{ color: '#ffffff' }}
                title="Zoom Out"
              >
                <ZoomOutIcon fontSize="small" />
              </IconButton>
              <Typography variant="body2" sx={{ minWidth: 40, textAlign: 'center', fontWeight: 600 }}>
                {previewZoom}%
              </Typography>
              <IconButton
                onClick={() => setPreviewZoom(prev => Math.min(300, prev + 25))}
                size="small"
                sx={{ color: '#ffffff' }}
                title="Zoom In"
              >
                <ZoomInIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {/* Print (Only for PDF and Image on desktop) */}
          {!isMobile && (previewType === 'pdf' || previewType === 'image') && (
            <IconButton
              onClick={() => {
                try {
                  const printWindow = window.open(previewUrl);
                  if (printWindow) printWindow.print();
                } catch (e) {
                  console.error('Print failed:', e);
                }
              }}
              size="small"
              sx={{ color: '#ffffff' }}
              title="Print"
            >
              <PrintIcon />
            </IconButton>
          )}

          {/* Open in New Tab */}
          <IconButton
            onClick={() => {
              if (isNativeApp()) {
                setPreviewDialogOpen(false);
                performOpen('open');
              } else {
                window.open(previewUrl, '_blank');
              }
            }}
            size="small"
            sx={{ color: '#ffffff' }}
            title={isNativeApp() ? "Open Natively" : "Open in Browser Tab"}
          >
            <OpenInNewIcon />
          </IconButton>

          {/* Download */}
          <IconButton
            onClick={() => {
              if (isNativeApp()) {
                performOpen('download');
              } else {
                const link = document.createElement('a');
                link.href = previewUrl;
                link.download = previewName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }
            }}
            size="small"
            sx={{ color: '#ffffff' }}
            title={isNativeApp() ? "Save to Device" : "Download File"}
          >
            <DownloadIcon />
          </IconButton>

          {/* Close */}
          <IconButton onClick={() => setPreviewDialogOpen(false)} size="small" sx={{ color: '#ffffff' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Content Viewer Area */}
      <Box sx={{
        flex: 1,
        position: 'relative',
        overflow: 'auto',
        display: 'flex',
        justifyContent: 'center',
        alignItems: previewType === 'other' ? 'center' : 'flex-start',
        bgcolor: previewTheme === 'drive' ? '#1e1e1e' : '#fdfdfd',
        p: previewType === 'other' ? 4 : 0,
      }}>
        {previewType === 'pdf' && (
          <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            {isNativeApp() ? (
              <Box sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                p: 4,
                textAlign: 'center',
                bgcolor: '#1e1e1e',
                color: '#fff'
              }}>
                <DocumentIcon sx={{ fontSize: 64, color: '#ff5722', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#fff' }}>
                  PDF Preview Not Available Natively
                </Typography>
                <Typography variant="body2" sx={{ color: '#aaa', mb: 3, maxWidth: '280px' }}>
                  Android WebView does not support rendering PDF documents inline.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    onClick={() => {
                      setPreviewDialogOpen(false);
                      performOpen('open');
                    }}
                    sx={{
                      bgcolor: '#25D366',
                      color: '#fff',
                      fontWeight: 700,
                      px: 3,
                      borderRadius: '12px',
                      '&:hover': { bgcolor: '#128C7E' }
                    }}
                  >
                    Open Natively
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      performOpen('download');
                    }}
                    sx={{
                      borderColor: '#fff',
                      color: '#fff',
                      fontWeight: 600,
                      px: 3,
                      borderRadius: '12px',
                      '&:hover': { borderColor: '#25D366', color: '#25D366', bgcolor: 'rgba(37, 211, 102, 0.05)' }
                    }}
                  >
                    Save to Device
                  </Button>
                </Box>
              </Box>
            ) : (
              <>
                {/* Optional mobile banner */}
                {isMobile && (
                  <Box
                    onClick={() => window.open(previewUrl, '_blank')}
                    sx={{
                      bgcolor: '#25D366',
                      color: '#fff',
                      textAlign: 'center',
                      py: 1,
                      px: 2,
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 1
                    }}
                  >
                    <OpenInNewIcon fontSize="small" />
                    Tap here if PDF doesn't load or to view fullscreen
                  </Box>
                )}
                <iframe
                  src={previewUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 'none', background: '#ffffff', flex: 1 }}
                  title="Google Drive PDF Previewer"
                />
              </>
            )}
          </Box>
        )}

        {previewType === 'image' && (
          <Box sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            overflow: 'auto',
            p: 2
          }}>
            <img
              src={previewUrl}
              alt={previewName}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                transform: `scale(${previewZoom / 100})`,
                transition: 'transform 0.15s ease-out',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
              }}
            />
          </Box>
        )}

        {previewType === 'text' && (
          <Box sx={{
            width: '100%',
            maxWidth: '800px',
            mx: 'auto',
            p: 3,
            boxSizing: 'border-box'
          }}>
            <Paper sx={{
              p: 3,
              bgcolor: previewTheme === 'drive' ? '#2d2d2d' : '#f9f9f9',
              color: previewTheme === 'drive' ? '#e0e0e0' : '#333333',
              borderRadius: '8px',
              border: previewTheme === 'drive' ? '1px solid #444' : '1px solid #ddd',
              overflowX: 'auto',
            }}>
              <pre style={{
                margin: 0,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                fontFamily: 'Consolas, Monaco, "Courier New", Courier, monospace',
                fontSize: `${14 * (previewZoom / 100)}px`,
                lineHeight: 1.6
              }}>
                {previewTextContent}
              </pre>
            </Paper>
          </Box>
        )}

        {previewType === 'other' && (
          <Card sx={{
            p: 4,
            maxWidth: 400,
            width: '100%',
            textAlign: 'center',
            borderRadius: '16px',
            boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
            bgcolor: 'var(--surface-color, #ffffff)',
            color: 'var(--text-color, #000000)',
            border: '1px solid rgba(0,0,0,0.08)'
          }}>
            <Avatar sx={{
              bgcolor: previewTheme === 'drive' ? '#34A853' : getOfficeColor(previewName),
              color: '#fff',
              width: 64,
              height: 64,
              mx: 'auto',
              mb: 2
            }}>
              <DocumentIcon sx={{ fontSize: 32 }} />
            </Avatar>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              No Preview Available
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
              This file format is not supported for inline rendering. You can open it in a new tab or download it directly to view.
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Button
                variant="contained"
                onClick={() => {
                  if (isNativeApp()) {
                    setPreviewDialogOpen(false);
                    performOpen('open');
                  } else {
                    window.open(previewUrl, '_blank');
                  }
                }}
                startIcon={<OpenInNewIcon />}
                sx={{
                  borderRadius: '24px',
                  textTransform: 'none',
                  fontWeight: 600,
                  bgcolor: '#2196F3',
                  color: '#fff',
                  '&:hover': { bgcolor: '#1976D2' }
                }}
              >
                {isNativeApp() ? 'Open Natively' : 'Open in Browser Tab'}
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  if (isNativeApp()) {
                    performOpen('download');
                  } else {
                    const link = document.createElement('a');
                    link.href = previewUrl;
                    link.download = previewName;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }
                }}
                startIcon={<DownloadIcon />}
                sx={{
                  borderRadius: '24px',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderColor: '#ccc',
                  color: 'text.primary',
                  '&:hover': { borderColor: '#999', bgcolor: 'rgba(0,0,0,0.04)' }
                }}
              >
                {isNativeApp() ? 'Save to Device' : 'Download File'}
              </Button>
            </Box>
          </Card>
        )}
      </Box>
    </Dialog>
  );
};

export default DocumentPreviewDialog;
