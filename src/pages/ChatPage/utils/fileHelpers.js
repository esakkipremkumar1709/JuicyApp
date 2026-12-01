export const getBlobUrlFromDataUrl = (dataUrl) => {
  try {
    if (!dataUrl) return '';
    // If already a blob URL or external URL, return it
    if (dataUrl.startsWith('blob:') || dataUrl.startsWith('http://') || dataUrl.startsWith('https://')) {
      return dataUrl;
    }
    const parts = dataUrl.split(';base64,');
    if (parts.length < 2) return dataUrl;
    const contentType = parts[0].split(':')[1];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);
    for (let i = 0; i < rawLength; ++i) {
      uInt8Array[i] = raw.charCodeAt(i);
    }
    const blob = new Blob([uInt8Array], { type: contentType });
    return URL.createObjectURL(blob);
  } catch (e) {
    console.error('Failed to convert base64 to Blob URL:', e);
    return dataUrl;
  }
};

export const getFileType = (fileName) => {
  if (!fileName) return 'other';
  const ext = fileName.toLowerCase().split('.').pop();
  if (ext === 'pdf') return 'pdf';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
  if (['txt', 'log', 'json', 'js', 'html', 'css', 'csv'].includes(ext)) return 'text';
  return 'other';
};

// Helper: get MIME type from file name
export const getMimeType = (fileName) => {
  if (!fileName) return 'application/octet-stream';
  const ext = fileName.toLowerCase().split('.').pop();
  const mimeMap = {
    pdf: 'application/pdf',
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml',
    txt: 'text/plain', log: 'text/plain', csv: 'text/csv', json: 'application/json',
    js: 'text/javascript', html: 'text/html', css: 'text/css',
    doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    zip: 'application/zip', rar: 'application/x-rar-compressed',
    mp3: 'audio/mpeg', mp4: 'video/mp4', wav: 'audio/wav',
    apk: 'application/vnd.android.package-archive'
  };
  return mimeMap[ext] || 'application/octet-stream';
};

// Helper: detect if running on native Capacitor
export const isNativeApp = () => {
  return typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
};

export const getOfficeColor = (fileName) => {
  if (!fileName) return '#2b579a';
  const ext = fileName.toLowerCase().split('.').pop();
  if (['xls', 'xlsx', 'csv'].includes(ext)) return '#107c41'; // Excel green
  if (['ppt', 'pptx'].includes(ext)) return '#d83b01'; // PowerPoint orange
  return '#2b579a'; // Word blue
};

export const readTextFileContent = (base64Data) => {
  try {
    if (!base64Data) return '';
    const parts = base64Data.split(';base64,');
    if (parts.length < 2) return '';
    const decoded = atob(parts[1]);
    return decoded;
  } catch (e) {
    console.error('Failed to decode text file:', e);
    return '';
  }
};
