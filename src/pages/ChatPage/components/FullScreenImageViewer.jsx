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
  Save as SaveIcon,
  Send as SendIcon
} from '@mui/icons-material';

const FullScreenImageViewer = ({
  fullScreenImage,
  handleCloseFullScreen,
  imgZoomContainerRef,
  imgZoom,
  setImgZoom,
  imgPos,
  setImgPos,
  imgDragRef,
  imgPinchRef,
  imgLastTapRef,
  isNativeApp,
  requestStoragePermission,
  toast,
  Filesystem,
  Directory,
  setCapturedImage,
  setSelectedShareFriends,
  setShareDialogOpen
}) => {
  // Doodles (drawings) show on a white background; normal photos keep the black viewer
  const isDoodle = !!fullScreenImage?.isDoodle;
  const viewerBg = isDoodle ? '#fff' : '#000';
  const viewerFg = isDoodle ? '#111' : '#fff';
  const barBg = isDoodle ? '#fff' : 'rgba(0,0,0,0.7)';
  const barBorder = isDoodle ? '1px solid rgba(0,0,0,0.1)' : '1px solid rgba(255,255,255,0.1)';

  return (
    <Dialog
      open={!!fullScreenImage}
      onClose={handleCloseFullScreen}
      fullScreen
      PaperProps={{
        sx: {
          bgcolor: viewerBg,
          color: viewerFg,
          display: 'flex',
          flexDirection: 'column'
        }
      }}
      TransitionComponent={Slide}
      TransitionProps={{ direction: "up" }}
    >
      {/* Header */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
        bgcolor: barBg,
        backdropFilter: 'blur(10px)',
        zIndex: 10,
        borderBottom: barBorder
      }}>
        <IconButton
          onClick={handleCloseFullScreen}
          sx={{
            color: viewerFg,
            '&:hover': { bgcolor: isDoodle ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)' }
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Photo</Typography>
        <Box sx={{ width: 40 }} /> {/* Spacer */}
      </Box>

      {/* Image Display Area - Full Screen Zoomable */}
      <Box
        ref={imgZoomContainerRef}
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: viewerBg,
          position: 'relative',
          overflow: 'hidden',
          touchAction: 'none',
          cursor: imgZoom > 1 ? 'grab' : 'default',
          userSelect: 'none'
        }}
        onMouseDown={(e) => {
          if (imgZoom <= 1) return;
          imgDragRef.current = { dragging: true, startX: e.clientX - imgPos.x, startY: e.clientY - imgPos.y, lastX: imgPos.x, lastY: imgPos.y };
        }}
        onMouseMove={(e) => {
          if (!imgDragRef.current.dragging) return;
          setImgPos({ x: e.clientX - imgDragRef.current.startX, y: e.clientY - imgDragRef.current.startY });
        }}
        onMouseUp={() => { imgDragRef.current.dragging = false; }}
        onMouseLeave={() => { imgDragRef.current.dragging = false; }}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            // Pinch start
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            imgPinchRef.current = { pinching: true, startDist: Math.hypot(dx, dy), startZoom: imgZoom };
          } else if (e.touches.length === 1) {
            // Double-tap detection
            const now = Date.now();
            if (now - imgLastTapRef.current < 300) {
              // Double tap: toggle zoom
              if (imgZoom > 1) {
                setImgZoom(1);
                setImgPos({ x: 0, y: 0 });
              } else {
                setImgZoom(2.5);
              }
              imgLastTapRef.current = 0;
            } else {
              imgLastTapRef.current = now;
              // Pan start
              if (imgZoom > 1) {
                imgDragRef.current = { dragging: true, startX: e.touches[0].clientX - imgPos.x, startY: e.touches[0].clientY - imgPos.y };
              }
            }
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && imgPinchRef.current.pinching) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const dist = Math.hypot(dx, dy);
            const scale = dist / imgPinchRef.current.startDist;
            const next = Math.min(Math.max(imgPinchRef.current.startZoom * scale, 1), 5);
            if (next === 1) setImgPos({ x: 0, y: 0 });
            setImgZoom(next);
          } else if (e.touches.length === 1 && imgDragRef.current.dragging && imgZoom > 1) {
            setImgPos({ x: e.touches[0].clientX - imgDragRef.current.startX, y: e.touches[0].clientY - imgDragRef.current.startY });
          }
        }}
        onTouchEnd={(e) => {
          if (e.touches.length < 2) imgPinchRef.current.pinching = false;
          if (e.touches.length === 0) imgDragRef.current.dragging = false;
        }}
      >
        {fullScreenImage && (
          <Box
            component="img"
            src={fullScreenImage.src}
            alt="full-screen"
            draggable={false}
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transform: `scale(${imgZoom}) translate(${imgPos.x / imgZoom}px, ${imgPos.y / imgZoom}px)`,
              transition: imgDragRef.current?.dragging ? 'none' : 'transform 0.2s ease-out',
              pointerEvents: 'none',
              animation: 'fadeIn 0.3s ease-in',
              '@keyframes fadeIn': {
                '0%': { opacity: 0 },
                '100%': { opacity: 1 }
              }
            }}
          />
        )}
      </Box>

      {/* Bottom Info Bar - WhatsApp Style */}
      <Box sx={{
        display: 'flex',
        justifyContent: fullScreenImage?.isProfileImage ? 'center' : 'space-between',
        alignItems: 'center',
        p: 2,
        bgcolor: barBg,
        backdropFilter: 'blur(10px)',
        borderTop: barBorder,
        gap: 2
      }}>
        {/* Download button - hidden for profile images */}
        {!fullScreenImage?.isProfileImage && (
          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            onClick={async () => {
              const imgSrc = fullScreenImage?.src || (typeof fullScreenImage === 'string' ? fullScreenImage : null);
              if (!imgSrc) return;

              if (isNativeApp()) {
                const hasPermission = await requestStoragePermission();
                if (!hasPermission) {
                  toast.error('Permission denied: cannot save photo.');
                  return;
                }

                try {
                  const { AudioRoute } = window.Capacitor?.Plugins || {};
                  const fileName = `photo-${Date.now()}.jpg`;
                  let base64Data = null;

                  if (imgSrc.startsWith('data:image')) {
                    base64Data = imgSrc.includes(';base64,') ? imgSrc.split(';base64,')[1] : imgSrc;
                  }

                  if (AudioRoute && (typeof AudioRoute.saveImageToGallery === 'function' || typeof AudioRoute.saveFileToDownloads === 'function')) {
                    const saveMethod = AudioRoute.saveImageToGallery || AudioRoute.saveFileToDownloads;
                    if (base64Data) {
                      await saveMethod({
                        base64Data: base64Data,
                        fileName: fileName,
                        mimeType: 'image/jpeg'
                      });
                    } else {
                      await saveMethod({
                        url: imgSrc,
                        fileName: fileName,
                        mimeType: 'image/jpeg'
                      });
                    }
                    toast.success('Photo saved to device!');
                  } else {
                    if (!base64Data && (imgSrc.startsWith('http://') || imgSrc.startsWith('https://'))) {
                      const res = await fetch(imgSrc);
                      const blob = await res.blob();
                      base64Data = await new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result.split(',')[1]);
                        reader.readAsDataURL(blob);
                      });
                    }

                    if (base64Data) {
                      await Filesystem.writeFile({
                        path: `Download/${fileName}`,
                        data: base64Data,
                        directory: Directory.ExternalStorage,
                        recursive: true
                      });
                      toast.success('Photo saved to device Downloads!');
                    } else {
                      toast.error('Could not save photo.');
                    }
                  }
                } catch (err) {
                  console.error('Failed to save image natively:', err);
                  toast.error('Failed to save photo.');
                }
              } else {
                try {
                  const link = document.createElement('a');
                  link.href = imgSrc;
                  link.download = `photo-${Date.now()}.jpg`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  toast.success('Photo download started.');
                } catch (err) {
                  console.error('Failed to trigger web download:', err);
                  toast.error('Could not download photo.');
                }
              }
            }}
            sx={{
              color: viewerFg,
              borderColor: viewerFg,
              borderRadius: 50,
              px: 3,
              py: 1.2,
              fontWeight: 600,
              textTransform: 'none',
              transition: 'all 0.3s ease',
              '&:hover': {
                borderColor: viewerFg,
                bgcolor: isDoodle ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.15)',
                transform: 'scale(1.05)'
              },
              '&:active': {
                transform: 'scale(0.95)'
              }
            }}
          >
            Save
          </Button>
        )}

        {/* Share button - hidden for profile images */}
        {!fullScreenImage?.isProfileImage && (
          <Button
            variant="outlined"
            startIcon={<SendIcon />}
            onClick={() => {
              if (fullScreenImage?.src) {
                setCapturedImage(fullScreenImage.src);
                setSelectedShareFriends([]);
                setShareDialogOpen(true);
              }
            }}
            sx={{
              color: viewerFg,
              borderColor: viewerFg,
              borderRadius: 50,
              px: 3,
              py: 1.2,
              fontWeight: 600,
              textTransform: 'none',
              transition: 'all 0.3s ease',
              '&:hover': {
                borderColor: viewerFg,
                bgcolor: isDoodle ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.15)',
                transform: 'scale(1.05)'
              },
              '&:active': {
                transform: 'scale(0.95)'
              }
            }}
          >
            Share
          </Button>
        )}

        {/* Close button - round icon for profile images, normal button for chat images */}
        {fullScreenImage?.isProfileImage ? (
          <IconButton
            onClick={handleCloseFullScreen}
            sx={{
              bgcolor: 'var(--primary-color, #ff4d86)',
              color: '#fff',
              width: 48,
              height: 48,
              boxShadow: '0 4px 12px rgba(255,77,134,0.4)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'var(--primary-color, #ff3373)',
                boxShadow: '0 6px 16px rgba(255,77,134,0.6)',
                transform: 'scale(1.1)'
              },
              '&:active': {
                transform: 'scale(0.95)'
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        ) : (
          <Button
            variant="contained"
            startIcon={<CloseIcon />}
            onClick={handleCloseFullScreen}
            sx={{
              bgcolor: 'var(--primary-color, #ff4d86)',
              color: '#fff',
              borderRadius: 50,
              px: 3,
              py: 1.2,
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(255,77,134,0.4)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: 'var(--primary-color, #ff3373)',
                boxShadow: '0 6px 16px rgba(255,77,134,0.6)',
                transform: 'scale(1.05)'
              },
              '&:active': {
                transform: 'scale(0.95)'
              }
            }}
          >
            Close
          </Button>
        )}
      </Box>
    </Dialog>
  );
};

export default FullScreenImageViewer;