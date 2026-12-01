import { useState, useRef, useEffect } from 'react';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileOpener } from '@capawesome-team/capacitor-file-opener';
import toast from 'react-hot-toast';
import { isNativeApp, getMimeType, getFileType, getBlobUrlFromDataUrl, readTextFileContent } from '../utils/fileHelpers';

const useDocumentActions = ({
  docDialogFile,
  setPreviewTextContent,
  setPreviewUrl,
  setPreviewType,
  setPreviewName,
  setPreviewTheme,
  setPreviewZoom,
  setPreviewDialogOpen,
  setSimulatedAppName,
  setOpeningSimulated,
  setDocDialogOpen,
  setShowReaderSelection,
}) => {
  // Helper: check and request permission for writing to public directories
  const requestStoragePermission = async () => {
    try {
      const status = await Filesystem.checkPermissions();
      if (status.publicStorage !== 'granted') {
        const request = await Filesystem.requestPermissions();
        return request.publicStorage === 'granted';
      }
      return true;
    } catch (err) {
      console.warn('Filesystem permissions check failed or not supported:', err);
      return true;
    }
  };

  // --- WhatsApp-style Document Open Handler ---
  // On Android: writes file to cache → opens with system default app via FileOpener
  // On Web: uses Blob URL for browser display or anchor download
  const performOpen = async (readerType) => {
    if (!docDialogFile?.data) return;

    const fileName = docDialogFile.name;
    const mimeType = getMimeType(fileName);

    // --- NATIVE (Android/iOS via Capacitor) ---
    if (isNativeApp()) {
      try {
        // Extract base64 data (strip the data URL prefix)
        const base64Data = docDialogFile.data.includes(';base64,')
          ? docDialogFile.data.split(';base64,')[1]
          : docDialogFile.data;

        if (readerType === 'download') {
          // Ask for storage permission first
          const hasPermission = await requestStoragePermission();
          if (!hasPermission) {
            toast.error('Permission denied: cannot save file.');
            return;
          }

          // Save to Downloads directory (persistent, user-visible)
          try {
            const { AudioRoute } = window.Capacitor.Plugins || {};
            if (AudioRoute && typeof AudioRoute.saveFileToDownloads === 'function') {
              await AudioRoute.saveFileToDownloads({
                base64Data: base64Data,
                fileName: fileName,
                mimeType: mimeType
              });
              toast.success(`Saved to device Downloads: ${fileName}`);
            } else {
              const savedFile = await Filesystem.writeFile({
                path: `Download/${fileName}`,
                data: base64Data,
                directory: Directory.ExternalStorage,
                recursive: true
              });
              console.log('File saved to Downloads:', savedFile.uri);
              toast.success(`Saved to device: Download/${fileName}`);
            }
          } catch (writeErr) {
            console.warn('Failed to write to ExternalStorage, trying Documents folder...', writeErr);
            try {
              const savedFile = await Filesystem.writeFile({
                path: fileName,
                data: base64Data,
                directory: Directory.Documents,
                recursive: true
              });
              console.log('File saved to Documents:', savedFile.uri);
              toast.success(`Saved to Documents: ${fileName}`);
            } catch (docErr) {
              console.error('Failed to write to Documents folder:', docErr);
              toast.error('Could not save file to device storage.');
            }
          }
        } else {
          // Write to app cache (temporary) and open with system default app
          const savedFile = await Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: Directory.Cache
          });

          // Open with system default app (WhatsApp-style intent chooser)
          await FileOpener.openFile({
            path: savedFile.uri,
            mimeType: mimeType
          });
        }
      } catch (err) {
        console.error('Native file operation failed:', err);
        toast.error('Could not open file natively. Opening preview...');

        // Fallback: try web-based opening or in-app previewer
        try {
          const blobUrl = getBlobUrlFromDataUrl(docDialogFile.data);
          const fileType = getFileType(fileName);
          if (fileType === 'text') {
            const text = readTextFileContent(docDialogFile.data);
            setPreviewTextContent(text);
          } else {
            setPreviewTextContent('');
          }
          setPreviewUrl(blobUrl);
          setPreviewType(fileType);
          setPreviewName(fileName);
          setPreviewTheme('drive');
          setPreviewZoom(100);
          setPreviewDialogOpen(true);
        } catch (fallbackErr) {
          console.error('Fallback open also failed:', fallbackErr);
          toast.error('Failed to preview document.');
        }
      }
      return;
    }

    // --- WEB BROWSER ---
    const blobUrl = getBlobUrlFromDataUrl(docDialogFile.data);

    if (readerType === 'download') {
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (readerType === 'open') {
      // Open built-in premium viewer for supported types, or new tab
      const fileType = getFileType(fileName);
      if (fileType === 'text') {
        const text = readTextFileContent(docDialogFile.data);
        setPreviewTextContent(text);
      } else {
        setPreviewTextContent('');
      }
      setPreviewUrl(blobUrl);
      setPreviewType(fileType);
      setPreviewName(fileName);
      setPreviewTheme('drive');
      setPreviewZoom(100);
      setPreviewDialogOpen(true);
    } else {
      // Fallback: open in new browser tab
      window.open(blobUrl, '_blank');
    }
  };

  // --- WHATSAPP DOCUMENT DOWNLOAD STATE ---
  const [downloadingDocs, setDownloadingDocs] = useState({}); // { [msgId]: { progress: number, active: boolean, completed: boolean } }
  const downloadIntervalsRef = useRef({});

  // Cleanup download intervals on unmount
  useEffect(() => {
    return () => {
      if (downloadIntervalsRef.current) {
        Object.values(downloadIntervalsRef.current).forEach(clearInterval);
      }
    };
  }, []);

  // WhatsApp-style "Open With" handler — simplified to Open or Download
  const handleOpenWithApp = (actionType) => {
    if (!docDialogFile?.data) return;

    const appName = actionType === 'download' ? 'Saving to Device...' : 'Opening...';
    setSimulatedAppName(appName);
    setOpeningSimulated(true);

    setTimeout(async () => {
      try {
        await performOpen(actionType);
      } catch (e) {
        console.error('Failed to open document:', e);
      }

      setDocDialogOpen(false);
      setShowReaderSelection(false);
      setOpeningSimulated(false);
    }, 800);
  };

  // --- WhatsApp-style Download Handler ---
  // On Android: writes the file to Downloads via Capacitor Filesystem
  // On Web: uses anchor element click download
  const handleStartDownload = (msgId, documentName, documentData) => {
    if (!msgId || !documentData) return;

    if (downloadIntervalsRef.current[msgId]) {
      clearInterval(downloadIntervalsRef.current[msgId]);
    }

    setDownloadingDocs(prev => ({
      ...prev,
      [msgId]: { progress: 0, active: true, completed: false }
    }));

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 12) + 6;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        delete downloadIntervalsRef.current[msgId];

        // Perform actual download/save
        (async () => {
          try {
            if (isNativeApp()) {
              // Ask for storage permission first
              const hasPermission = await requestStoragePermission();
              if (!hasPermission) {
                toast.error('Permission denied: cannot save file.');
                return;
              }

              const base64Data = documentData.includes(';base64,')
                ? documentData.split(';base64,')[1]
                : documentData;

              // Save to Downloads directory (persistent, user-visible)
              try {
                const { AudioRoute } = window.Capacitor.Plugins || {};
                if (AudioRoute && typeof AudioRoute.saveFileToDownloads === 'function') {
                  await AudioRoute.saveFileToDownloads({
                    base64Data: base64Data,
                    fileName: documentName,
                    mimeType: getMimeType(documentName)
                  });
                  toast.success(`Saved to device Downloads: ${documentName}`);
                } else {
                  const savedFile = await Filesystem.writeFile({
                    path: `Download/${documentName}`,
                    data: base64Data,
                    directory: Directory.ExternalStorage,
                    recursive: true
                  });
                  console.log('File saved to Downloads:', savedFile.uri);
                  toast.success(`Saved to device: Download/${documentName}`);
                }
              } catch (writeErr) {
                console.warn('Failed to write to ExternalStorage, trying Documents folder...', writeErr);
                try {
                  const savedFile = await Filesystem.writeFile({
                    path: documentName,
                    data: base64Data,
                    directory: Directory.Documents,
                    recursive: true
                  });
                  console.log('File saved to Documents:', savedFile.uri);
                  toast.success(`Saved to Documents: ${documentName}`);
                } catch (docErr) {
                  console.error('Failed to write to Documents folder:', docErr);
                  toast.error('Could not save file to device storage.');
                }
              }
            } else {
              // Web: anchor download
              const link = document.createElement('a');
              link.href = documentData;
              link.download = documentName;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }
          } catch (e) {
            console.error('Failed to trigger download:', e);
            toast.error('Failed to download document.');
          }
        })();

        setDownloadingDocs(prev => ({
          ...prev,
          [msgId]: { progress: 100, active: false, completed: true }
        }));
      } else {
        setDownloadingDocs(prev => ({
          ...prev,
          [msgId]: { progress: currentProgress, active: true, completed: false }
        }));
      }
    }, 120);

    downloadIntervalsRef.current[msgId] = interval;
  };

  const handleCancelDownload = (msgId) => {
    if (downloadIntervalsRef.current[msgId]) {
      clearInterval(downloadIntervalsRef.current[msgId]);
      delete downloadIntervalsRef.current[msgId];
    }
    setDownloadingDocs(prev => {
      const updated = { ...prev };
      delete updated[msgId];
      return updated;
    });
  };

  return {
    downloadingDocs,
    setDownloadingDocs,
    downloadIntervalsRef,
    requestStoragePermission,
    performOpen,
    handleOpenWithApp,
    handleStartDownload,
    handleCancelDownload,
  };
};

export default useDocumentActions;
