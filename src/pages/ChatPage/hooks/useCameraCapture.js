import toast from 'react-hot-toast';
import { isMediaDevicesSupported, requestUserMedia } from '../../../utils/mediaHelper';

const useCameraCapture = ({
  captureFacingMode,
  setCaptureFacingMode,
  cameraStream,
  setCameraStream,
  setShowCamera,
  setCapturedImage,
  setImagePreviewOpen,
  videoRef,
  captureInputRef,
  capturedImage,
  selectedUser,
  handleSendImage,
  setSelectedShareFriends,
  setShareDialogOpen,
}) => {
  const handleCaptureClick = async () => {
    try {
      if (!isMediaDevicesSupported()) {
        toast.error('Camera requires HTTPS or native iOS permissions (NSCameraUsageDescription).');
        return;
      }
      setCaptureFacingMode('user'); // Reset to front camera when first opening
      const stream = await requestUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      setCameraStream(stream);
      setShowCamera(true);

      // Wait for the dialog to open before setting video source
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(err => console.error('Error playing video:', err));
        }
      }, 100);

    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Could not access camera. Please allow camera access.');
    }
  };

  const handleSwitchCaptureCamera = async () => {
    const newFacing = captureFacingMode === 'user' ? 'environment' : 'user';
    setCaptureFacingMode(newFacing);

    // Stop current stream tracks
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }

    try {
      // Request camera with new facing mode and flexible ideal resolutions
      const constraints = {
        video: {
          facingMode: newFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };
      console.log('🔄 Switching capture camera facingMode:', newFacing, 'with constraints:', constraints);
      const stream = await requestUserMedia(constraints);
      setCameraStream(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(err => console.error('Error playing video:', err));
      }
    } catch (err) {
      console.warn('⚠️ Switch capture camera failed with resolution constraints, retrying with simple facingMode:', err);
      try {
        // Fallback: simple facingMode without resolution parameters to prevent OverconstrainedError
        const stream = await requestUserMedia({
          video: { facingMode: newFacing }
        });
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(err => console.error('Error playing video:', err));
        }
      } catch (fallbackErr) {
        console.error('❌ Error switching camera:', fallbackErr);
        alert('Could not switch camera. Device may not support this facing mode.');
      }
    }
  };

  const handleCapture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;

    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    const imageData = canvas.toDataURL('image/jpeg', 0.9);

    // Stop camera stream
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }

    setCameraStream(null);
    setShowCamera(false);
    setCapturedImage(imageData);
    setImagePreviewOpen(true);
  };

  const handleCloseCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraStream(null);
    setShowCamera(false);
  };

  const handleFileSelected = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCapturedImage(reader.result);
      setImagePreviewOpen(true);
      // clear input so subsequent captures trigger change
      if (captureInputRef.current) captureInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleSendCaptured = () => {
    if (!capturedImage) return;

    if (selectedUser) {
      handleSendImage(capturedImage);
      setImagePreviewOpen(false);
      setCapturedImage(null);
    } else {
      setSelectedShareFriends([]);
      setShareDialogOpen(true);
    }
  };

  const handleCancelCaptured = () => {
    setImagePreviewOpen(false);
    setCapturedImage(null);
  };

  const handleRetake = () => {
    setImagePreviewOpen(false);
    setCapturedImage(null);
    handleCaptureClick();
  };

  return {
    handleCaptureClick,
    handleSwitchCaptureCamera,
    handleCapture,
    handleCloseCamera,
    handleFileSelected,
    handleSendCaptured,
    handleCancelCaptured,
    handleRetake,
  };
};

export default useCameraCapture;
