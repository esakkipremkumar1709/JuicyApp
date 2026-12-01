export const formatDate = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid Date';
    return d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  } catch (e) {
    return 'Invalid Date';
  }
};

export const formatTime = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return '--:--';
  }
};

// Function to check if a message is expired (older than 7 days)
export const isMessageExpired = (messageTimestamp) => {
  try {
    if (!messageTimestamp) return false;
    const messageDate = new Date(messageTimestamp);
    if (isNaN(messageDate.getTime())) return false;
    const now = new Date();
    const ageInDays = (now - messageDate) / (1000 * 60 * 60 * 24);
    return ageInDays > 7;
  } catch (e) {
    return false;
  }
};

// Function to get time remaining until message expires
export const getTimeUntilExpiry = (messageTimestamp) => {
  try {
    if (!messageTimestamp) return '';
    const messageDate = new Date(messageTimestamp);
    if (isNaN(messageDate.getTime())) return '';
    const now = new Date();
    const expiryDate = new Date(messageDate.getTime() + 7 * 24 * 60 * 60 * 1000);
    const timeRemaining = expiryDate - now;

    if (timeRemaining <= 0) return 'Expired';

    const daysRemaining = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
    const hoursRemaining = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (daysRemaining > 0) {
      return `Expires in ${daysRemaining}d ${hoursRemaining}h`;
    }
    return `Expires in ${hoursRemaining}h`;
  } catch (e) {
    return '';
  }
};

export const formatLastSeen = (timestamp, formatType = 'whatsapp') => {
  if (!timestamp) return 'Offline';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Offline';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  const diffMins = Math.max(0, Math.floor(diffMs / 60000));
  const diffHours = Math.max(0, Math.floor(diffMs / 3600000));
  const diffDays = Math.max(0, Math.floor(diffMs / 86400000));

  if (formatType === 'instagram') {
    if (diffMins < 1) return 'Active moments ago';
    if (diffMins < 60) return `Active ${diffMins}m ago`;
    if (diffHours < 24) return `Active ${diffHours}h ago`;
    if (diffDays === 1) return 'Active yesterday';
    return `Active ${diffDays}d ago`;
  }

  const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (date.toDateString() === now.toDateString()) {
    return `Last seen today at ${timeString}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `Last seen yesterday at ${timeString}`;
  }

  const dateString = date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  return `Last seen on ${dateString} at ${timeString}`;
};

export const formatDuration = (seconds) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
