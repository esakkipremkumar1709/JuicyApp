import React, { useState, useEffect } from 'react';
import {
  Box, Avatar, Typography, Dialog, Paper, IconButton, TextField, Button, Slide
} from '@mui/material';
import {
  Add as AddIcon,
  MusicNote as MusicNoteIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Reply as ReplyIcon
} from '@mui/icons-material';
import API_BASE_URL from './config/apiConfig';
// import { generateUniqueId } from './utils/uniqueIdGenerator';

const moodEmojis = [
  { emoji: "😊", name: "Happy" },
  { emoji: "🤢", name: "Sick" },
  { emoji: "😢", name: "Sad" },
  { emoji: "😴", name: "Tired" },
  { emoji: "😐", name: "Neutral" },
  { emoji: "⚡", name: "Energetic" },
  { emoji: "🥰", name: "In Love" },
  { emoji: "😎", name: "Cool" },
  { emoji: "🤔", name: "Thinking" },
  { emoji: "😤", name: "Frustrated" },
  { emoji: "🎮", name: "Gaming" },
  { emoji: "🎵", name: "Music" },
  { emoji: "🍽️", name: "Eating" },
  { emoji: "💪", name: "Working Out" },
  { emoji: "📚", name: "Studying" }
];

const getMoodCountdown = (moodTimestamp) => {
  try {
    if (!moodTimestamp) return '';
    const moodDate = new Date(moodTimestamp);
    if (isNaN(moodDate.getTime())) return '';
    const now = new Date();
    const expiryTime = new Date(moodDate.getTime() + 24 * 60 * 60 * 1000);
    const timeRemaining = expiryTime - now;

    if (timeRemaining <= 0) return '';

    const totalMinutes = Math.floor(timeRemaining / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours}h ${minutes}m`;
  } catch (e) {
    return '';
  }
};

const getProfileSrc = (u) => {
  if (!u) return '';
  if (u.profileImage) {
    try {
      return u.profileImage.startsWith('data:') ? u.profileImage : `data:image/jpeg;base64,${u.profileImage}`;
    } catch (e) {
      return u.profileImage;
    }
  }
  return u.profilePic || u.image || '';
};

const formatTime = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return '--:--';
  }
};

const Yourmood = ({
  user,
  dbFriends,
  onlineUserIds = [],
  socket,
  handleSelectUser,
  setReplyMetadata,
  setMessage,
  isMobile
}) => {
  const [showMoodDialog, setShowMoodDialog] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodText, setMoodText] = useState('');
  const [moods, setMoods] = useState([]);
  const [viewingMood, setViewingMood] = useState(null);

  // music states
  const [isSearchingSong, setIsSearchingSong] = useState(false);
  const [songSearchQuery, setSongSearchQuery] = useState('');
  const [songSearchResults, setSongSearchResults] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [playingSongUrl, setPlayingSongUrl] = useState(null);
  const [playingSongStartTime, setPlayingSongStartTime] = useState(0);
  const [showMusicSearch, setShowMusicSearch] = useState(false);
  const [musicEditorSong, setMusicEditorSong] = useState(null);
  const [clipDuration, setClipDuration] = useState(15);
  const [showDurationPicker, setShowDurationPicker] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(true);

  const isOwnMood = (mood) => {
    if (!mood || !user?._id) return false;
    const mUserId = mood.userId?._id || mood.userId || mood.user?._id || mood.user;
    return String(mUserId) === String(user._id);
  };

  // reply UI state for mood dialog
  /* const [replyText, setReplyText] = useState('');
  const [replyToEmoji, setReplyToEmoji] = useState(null);
  const [replyToText, setReplyToText] = useState(null); */

  const handleSearchSong = async (query) => {
    setSongSearchQuery(query);
    if (!query.trim()) {
      setSongSearchResults([]);
      return;
    }
    try {
      setIsSearchingSong(true);
      const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=10`);
      const data = await res.json();
      if (data && data.results) {
        const results = data.results.map(r => ({
          trackName: r.trackName,
          artistName: r.artistName,
          previewUrl: r.previewUrl,
          artworkUrl100: r.artworkUrl100
        })).filter(r => r.previewUrl);
        setSongSearchResults(results);
      }
    } catch (e) {
      console.error('Error fetching songs', e);
    } finally {
      setIsSearchingSong(false);
    }
  };

  const handleViewMood = (mood) => {
    setViewingMood(mood);
    const text = mood?.text || '';
    const songMatch = text.match(/‹song›(.*?)‹\/song›/);
    if (songMatch) {
      try {
        const songData = JSON.parse(songMatch[1]);
        setPlayingSongUrl(songData.previewUrl);
        setPlayingSongStartTime(songData.startTime || 0);
      } catch (e) {
        setPlayingSongUrl(null);
        setPlayingSongStartTime(0);
      }
    } else {
      setPlayingSongUrl(null);
      setPlayingSongStartTime(0);
    }
  };

  const handleDeleteMood = async (moodId) => {
    const id = moodId || viewingMood?.id || viewingMood?._id;
    if (!user?._id || !id) {
      console.error('Missing required data for delete:', { userId: user?._id, moodId: id, viewingMood });
      return;
    }

    try {
      console.log('Instant-Deleting mood locally:', { id, userId: user._id });

      // 1. Instantly update UI (Optimistic update)
      setMoods(prev => prev.filter(m => {
        const mid = m._id || m.id;
        return mid && String(mid) !== String(id);
      }));

      // 2. Instantly close view dialog and stop any active audio playback
      setViewingMood(null);
      setPlayingSongUrl(null);

      // 3. Instantly emit delete event to friends via sockets
      if (socket) {
        socket.emit('delete_mood', { id });
        console.log('Sockets delete_mood event emitted instantly');
      }

      // 4. Perform database deletion in background
      fetch(`${API_BASE_URL}/api/auth/moods/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userId: user._id })
      }).then(async (response) => {
        if (!response.ok) {
          console.error('Backend delete response failed with status:', response.status);
        } else {
          console.log('Backend deletion completed successfully:', id);
        }
      }).catch((err) => {
        console.error('Backend deletion fetch error:', err);
      });

    } catch (error) {
      console.error('Error in instant-deleting mood:', error);
    }
  };

  const handleMoodReplyInChat = (mood, replyToEmoji, replyToText) => {
    console.log("handleMoodReplyInChat clicked:", { mood, replyToEmoji, replyToText });

    const targetUserId = mood.userId?._id || mood.userId || mood.user?._id || mood.user;
    if (!targetUserId) {
      console.warn("No target user ID found in mood:", mood);
      return;
    }

    const moodUser = dbFriends.find(f => {
      const friendId = f._id?.toString() || f._id;
      const parsedTargetId = targetUserId?.toString() || targetUserId;
      return String(friendId) === String(parsedTargetId);
    });

    if (!moodUser) {
      console.warn("No friend found in dbFriends matching ID:", targetUserId, "dbFriends:", dbFriends);
      return;
    }

    setViewingMood(null);
    handleSelectUser(moodUser);

    const quoteText = replyToEmoji || replyToText || '';
    const replyMetadataObj = {
      type: 'mood_reply',
      originalContent: quoteText,
      originalType: replyToEmoji ? 'emoji' : 'text',
      moodId: mood.id || mood._id,
      timestamp: mood.timestamp || Date.now()
    };

    setReplyMetadata(replyMetadataObj);
    setMessage('');

    setTimeout(() => {
      const inputElement = document.querySelector('input[placeholder="Type a message"]');
      if (inputElement) {
        inputElement.focus();
      }
    }, 120);
  };

  const handleShareMood = () => {
    if (!selectedMood && !moodText.trim() && !selectedSong) return;

    // Build the mood text payload
    const moodTextPayload = selectedSong
      ? `${moodText.trim()} ‹song›${JSON.stringify(selectedSong)}‹/song›`
      : moodText.trim();

    // 1. Instantly build an optimistic mood object for immediate UI update
    const optimisticMood = {
      id: `temp-${Date.now()}`,
      _id: `temp-${Date.now()}`,
      userId: user._id,
      username: user.username,
      profilePic: user.profilePic || user.profileImage || '',
      emoji: selectedMood?.emoji || '💭',
      text: moodTextPayload,
      timestamp: new Date().toISOString(),
      user: user
    };

    // 2. Instantly add to local state so it appears in the UI immediately
    setMoods(prev => [optimisticMood, ...prev]);

    // 3. Instantly close the dialog and reset all editor state
    setSelectedMood(null);
    setMoodText('');
    setSelectedSong(null);
    setShowMusicSearch(false);
    setSongSearchQuery('');
    setSongSearchResults([]);
    setShowMoodDialog(false);

    // 4. Persist to backend in the background (fire-and-forget)
    fetch(`${API_BASE_URL}/api/auth/moods`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        userId: user._id,
        emoji: selectedMood?.emoji || '💭',
        text: moodTextPayload
      })
    }).then(async (response) => {
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Mood share failed with status:', response.status, errorData);
        if (response.status === 429) {
          // Remove the optimistic mood if rate-limited, so user knows it failed
          setMoods(prev => prev.filter(m => m.id !== optimisticMood.id));
          alert('You can only post one mood per day. Delete your previous mood to post a new one.');
        }
        return;
      }
      // Replace optimistic mood with the real one from the server
      const realMood = await response.json();
      setMoods(prev => prev.map(m => (m.id === optimisticMood.id ? realMood : m)));
      console.log('Mood saved to backend:', realMood._id || realMood.id);
    }).catch((err) => {
      console.error('Mood share network error:', err);
      // Silently keep the optimistic mood in place - it will re-sync on next load
    });
  };


  // Load moods effect
  useEffect(() => {
    if (!user?._id) return;

    const loadMoods = async () => {
      try {
        console.log('Loading moods...');
        const response = await fetch(`${API_BASE_URL}/api/mood/${user._id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (!response.ok) {
          console.error('Response status:', response.status);
          throw new Error('Failed to load moods');
        }

        const data = await response.json();
        console.log('Loaded moods:', data);
        setMoods(data);
      } catch (error) {
        console.error('Error loading moods:', error);
      }
    };

    loadMoods();
  }, [user?._id]);

  // Update mood countdown every minute
  useEffect(() => {
    if (!viewingMood) return;
    const timer = setInterval(() => {
      setViewingMood(prev => prev ? ({ ...prev }) : null); // trigger re-render to update countdown
    }, 60000); // update every 60 seconds
    return () => clearInterval(timer);
  }, [viewingMood]);

  // Periodically clean up expired moods from local state and trigger re-render
  useEffect(() => {
    const interval = setInterval(() => {
      const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
      setMoods(prev => {
        const filtered = prev.filter(m => new Date(m.timestamp).getTime() > twentyFourHoursAgo);
        if (filtered.length !== prev.length) {
          return filtered;
        }
        return prev;
      });
    }, 30000); // check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Socket effects
  useEffect(() => {
    if (!socket) return;

    socket.on('initial_moods', (list) => {
      const valid = list.filter(m => (Date.now() - new Date(m.timestamp).getTime()) < 24 * 60 * 60 * 1000);
      setMoods(valid);
      console.log('initial moods received', valid.length);
    });

    socket.on('receive_mood', (mood) => {
      setMoods(prev => {
        if (prev.some(m => m.id === mood.id)) return prev;
        return [mood, ...prev];
      });
      console.log('receive_mood', mood.id);
    });

    socket.on('delete_mood', ({ id }) => {
      setMoods(prev => prev.filter(m => {
        const mid = m.id || m._id;
        return String(mid) !== String(id);
      }));
      console.log('delete_mood', id);
    });

    return () => {
      socket.off('initial_moods');
      socket.off('receive_mood');
      socket.off('delete_mood');
    };
  }, [socket]);

  const renderNoteBubble = (mood) => {
    if (!mood) return null;
    const text = mood.text || '';
    const songMatch = text.match(/‹song›(.*?)‹\/song›/);
    let displayText = text;
    let songData = null;

    if (songMatch) {
      try {
        songData = JSON.parse(songMatch[1]);
        displayText = text.replace(songMatch[0], '').trim();
      } catch (e) { }
    }

    if (!displayText && !songData) return null;

    const isSingleEmoji = displayText && (displayText.length <= 4) && /[\u{1F300}-\u{1F9FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]/u.test(displayText);

    return (
      <Box sx={{
        position: 'absolute',
        bottom: 'calc(100% - 6px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: !isMobile ? 74 : { xs: 80, sm: 92 },
        bgcolor: '#ffffff',
        borderRadius: '16px',
        py: '5px',
        px: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10
      }}>
        {/* Curved thought bubble tail circles */}
        <Box sx={{
          position: 'absolute',
          bottom: -4,
          left: '42%',
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: '#ffffff',
          boxShadow: '0 1.5px 3px rgba(0,0,0,0.02)'
        }} />
        <Box sx={{
          position: 'absolute',
          bottom: -9,
          left: '32%',
          width: 3.5,
          height: 3.5,
          borderRadius: '50%',
          bgcolor: '#ffffff',
          boxShadow: '0 1.5px 3px rgba(0,0,0,0.02)'
        }} />

        {songData && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, width: '100%', justifyContent: 'center', mb: displayText ? '3px' : 0 }}>
            {/* Equalizer Playing Animation in brand color pink */}
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '1px', height: 10, width: 8, flexShrink: 0 }}>
              <Box sx={{ width: 1.5, bgcolor: '#ff4d86', borderRadius: '0.3px', animation: 'eqBar1 0.6s ease-in-out infinite alternate' }} />
              <Box sx={{ width: 1.5, bgcolor: '#ff4d86', borderRadius: '0.3px', animation: 'eqBar2 0.4s ease-in-out infinite alternate' }} />
              <Box sx={{ width: 1.5, bgcolor: '#ff4d86', borderRadius: '0.3px', animation: 'eqBar3 0.7s ease-in-out infinite alternate' }} />
            </Box>
            <Typography sx={{
              fontSize: '0.65rem',
              fontWeight: 700,
              color: '#ff4d86',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1.1
            }}>
              {songData.trackName}
            </Typography>
          </Box>
        )}

        {displayText && (
          isSingleEmoji ? (
            <Typography sx={{
              fontSize: '1.25rem',
              textAlign: 'center',
              lineHeight: 1.1
            }}>
              {displayText}
            </Typography>
          ) : (
            <Typography sx={{
              fontSize: '0.65rem',
              color: '#262626',
              fontWeight: 400,
              textAlign: 'center',
              lineHeight: 1.15,
              wordBreak: 'break-word',
              width: '100%',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}>
              {displayText}
            </Typography>
          )
        )}
      </Box>
    );
  };

  const ownActiveMood = moods.find(
    mood => isOwnMood(mood) && (new Date() - new Date(mood.timestamp) <= 24 * 60 * 60 * 1000)
  );

  const friendsMoods = moods.filter(
    mood => !isOwnMood(mood) && dbFriends.some(f => {
      const friendId = f._id?.toString() || f._id;
      const moodUserId = mood.userId?._id || mood.userId || mood.user?._id || mood.user;
      return String(friendId) === String(moodUserId);
    }) && (new Date() - new Date(mood.timestamp) <= 24 * 60 * 60 * 1000)
  );

  const hasAnyActiveNotes = ownActiveMood || friendsMoods.length > 0;

  return (
    <>
      <Box component="style">{`
        @keyframes eqBar1 {
          0% { height: 3px; }
          100% { height: 11px; }
        }
        @keyframes eqBar2 {
          0% { height: 11px; }
          100% { height: 3px; }
        }
        @keyframes eqBar3 {
          0% { height: 5px; }
          100% { height: 12px; }
        }
      `}</Box>

      {/* Daily mood row */}
      <Box sx={{
        display: 'flex',
        gap: !isMobile ? 2 : { xs: 2.5, sm: 4.5 },
        pt: !isMobile ? '12px' : (hasAnyActiveNotes ? { xs: '48px', sm: '54px' } : { xs: '12px', sm: '16px' }),
        pb: { xs: 1, sm: 1.5 },
        alignItems: 'center',
        overflowX: 'auto',
        px: { xs: 1, sm: 1.5 },
        '&::-webkit-scrollbar': { display: 'none' },
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
        transition: 'padding-top 0.2s ease-in-out'
      }}>
        {/* Unified "Your note" item */}
        <Box
          key="own-note-item"
          onClick={() => {
            if (ownActiveMood) {
              handleViewMood(ownActiveMood);
            } else {
              setShowMoodDialog(true);
            }
          }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            minWidth: !isMobile ? 58 : { xs: 58, sm: 72 },
            cursor: 'pointer',
            position: 'relative'
          }}
        >
          <Box sx={{ position: 'relative' }}>
            <Avatar
              src={getProfileSrc(user)}
              sx={{
                width: !isMobile ? 52 : { xs: 52, sm: 68 },
                height: !isMobile ? 52 : { xs: 52, sm: 68 },
                border: '1.5px solid rgba(0,0,0,0.06)',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
              }}
            />

            {/* Overlap badge if inactive */}
            {!ownActiveMood && (
              <Box sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 22,
                height: 22,
                bgcolor: '#262626',
                borderRadius: '50%',
                border: '2.5px solid var(--surface-color, #fff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 3,
                boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
              }}>
                <AddIcon sx={{ color: '#fff', fontSize: 13, fontWeight: 'bold' }} />
              </Box>
            )}

            {/* Bubble above avatar if active */}
            {ownActiveMood && renderNoteBubble(ownActiveMood)}
          </Box>
          <Typography variant="caption" sx={{ mt: 0.8, color: 'var(--text-color, #262626)', fontWeight: 500, fontSize: '0.75rem', textAlign: 'center' }}>
            Your note
          </Typography>
        </Box>

        {/* Display friends' moods */}
        {friendsMoods
          .map((mood, index) => {
            const moodUserId = mood.userId?._id || mood.userId || mood.user?._id || mood.user;
            const isFriendOnline = onlineUserIds.some(oid => String(oid) === String(moodUserId));

            return (
              <Box
                key={mood._id || mood.id || `friend-${index}`}
                onClick={() => handleViewMood(mood)}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: !isMobile ? 58 : { xs: 58, sm: 72 },
                  cursor: 'pointer',
                  position: 'relative'
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={mood.profilePic}
                    sx={{
                      width: !isMobile ? 52 : { xs: 52, sm: 68 },
                      height: !isMobile ? 52 : { xs: 52, sm: 68 },
                      border: '1.5px solid rgba(0,0,0,0.06)',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
                    }}
                  />
                  {/* Speech Bubble above avatar */}
                  {renderNoteBubble(mood)}

                  {/* Online dot badge */}
                  {isFriendOnline && (
                    <Box sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      width: 15,
                      height: 15,
                      bgcolor: '#31a24c',
                      borderRadius: '50%',
                      border: '2.5px solid var(--surface-color, #fff)',
                      zIndex: 3,
                      boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
                    }} />
                  )}
                </Box>
                <Typography variant="caption" sx={{
                  mt: 0.5,
                  color: 'var(--text-color, #262626)',
                  fontWeight: 500,
                  fontSize: { xs: '0.65rem', sm: '0.75rem' },
                  maxWidth: { xs: 58, sm: 72 },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  textAlign: 'center'
                }}>
                  {mood.username}
                </Typography>
              </Box>
            );
          })}
      </Box>

      {/* Mood viewing dialog (Instagram-style bottom sheet) */}
      <Dialog
        open={!!viewingMood}
        onClose={() => {
          setViewingMood(null);
          setPlayingSongUrl(null);
        }}
        fullWidth
        maxWidth="sm"
        TransitionComponent={Slide}
        TransitionProps={{ direction: "up" }}
        PaperProps={{
          sx: {
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            m: 0,
            borderRadius: '16px 16px 0 0',
            width: '100%',
            height: { xs: '78vh', sm: '70vh', md: '60vh' },
            overflow: 'hidden',
            bgcolor: 'var(--surface-color, background.paper)'
          }
        }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.35)' } }}
      >
        {viewingMood && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Fancy Header with Gradient */}
            <Box
              sx={{
                px: 2,
                pt: 1,
                pb: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                background: 'linear-gradient(90deg, var(--primary-color, #ff7aa3), var(--primary-color, #ff4d86))',
                color: '#fff'
              }}
            >
              <Avatar
                src={getProfileSrc(viewingMood.user)}
                sx={{
                  width: 44,
                  height: 44,
                  border: '2px solid rgba(255,255,255,0.8)'
                }}
              />
              <Box sx={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography noWrap sx={{ fontWeight: 700, color: 'white' }}>
                    {viewingMood.username}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                    {formatTime(new Date(viewingMood.timestamp || Date.now()))}
                  </Typography>
                </Box>
                {(() => {
                  const text = viewingMood.text || '';
                  const songMatch = text.match(/‹song›(.*?)‹\/song›/);
                  if (songMatch) {
                    try {
                      const songData = JSON.parse(songMatch[1]);
                      return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: -0.2 }}>
                          <MusicNoteIcon sx={{ fontSize: 12, color: 'white' }} />
                          <Box sx={{ overflow: 'hidden', whiteSpace: 'nowrap', position: 'relative', flex: 1 }}>
                            <Typography variant="caption" sx={{
                              color: 'white',
                              display: 'inline-block',
                              animation: 'marquee 10s linear infinite',
                              '@keyframes marquee': {
                                '0%': { transform: 'translateX(100%)' },
                                '100%': { transform: 'translateX(-100%)' }
                              }
                            }}>
                              {songData.trackName} • {songData.artistName}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    } catch (e) { }
                  }
                  return null;
                })()}
              </Box>
              <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
                {isOwnMood(viewingMood) && (
                  <IconButton
                    key="delete-mood-btn"
                    onClick={() => {
                      const id = viewingMood?.id || viewingMood?._id;
                      if (id) handleDeleteMood(id);
                    }}
                    sx={{ color: 'white' }}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
                <IconButton
                  key="close-mood-btn"
                  onClick={() => {
                    setViewingMood(null);
                    setPlayingSongUrl(null);
                  }}
                  sx={{ color: 'white' }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            </Box>

            <Box sx={{
              px: 3, pt: 3, pb: 12, overflowY: 'auto', flex: 1, bgcolor: 'var(--background-color, #fafafa)'
            }}>
              {/* Text Content First - Instagram Style */}
              {(() => {
                const text = viewingMood.text || '';
                const songMatch = text.match(/‹song›(.*?)‹\/song›/);
                let displayText = text;
                let songDuration = 15;
                if (songMatch) {
                  try {
                    const songData = JSON.parse(songMatch[1]);
                    displayText = text.replace(songMatch[0], '').trim();
                    songDuration = songData.duration || 15;
                  } catch (e) { }
                }

                return (
                  <>
                    {displayText && (
                      <Box sx={{ mb: 4, position: 'relative' }}>
                        <Paper sx={{
                          p: 3,
                          borderRadius: 3,
                          bgcolor: 'var(--surface-color, #fff)',
                          width: '100%',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.06)'
                        }}>
                          <Typography
                            sx={{
                              whiteSpace: 'pre-wrap',
                              fontSize: '1.1rem',
                              lineHeight: 1.6,
                              fontWeight: 500,
                              color: 'var(--text-color, #000)'
                            }}
                          >
                            {displayText}
                          </Typography>
                        </Paper>
                        <IconButton
                          onClick={() => {
                            const text = viewingMood.text || '';
                            const songMatch = text.match(/‹song›(.*?)‹\/song›/);
                            let cleanVal = text;
                            if (songMatch) cleanVal = text.replace(songMatch[0], '').trim();
                            handleMoodReplyInChat(viewingMood, null, cleanVal || '🎵 Song Note');
                          }}
                          sx={{
                            position: 'absolute',
                            right: -8,
                            bottom: -8,
                            bgcolor: 'var(--surface-color, #fff)',
                            boxShadow: '0 2px 12px rgba(255,77,134,0.2)',
                            '&:hover': {
                              bgcolor: 'var(--background-color, #fff0f4)',
                              transform: 'scale(1.1)',
                              transition: 'all 0.2s ease'
                            }
                          }}
                        >
                          <ReplyIcon sx={{ color: 'var(--primary-color, #ff4d86)' }} />
                        </IconButton>
                      </Box>
                    )}
                    {playingSongUrl && (
                      <audio
                        autoPlay
                        src={playingSongUrl}
                        onTimeUpdate={(e) => {
                          if (e.target.currentTime >= playingSongStartTime + songDuration) {
                            e.target.pause();
                            setPlayingSongUrl(null);
                          }
                        }}
                        onLoadedMetadata={(e) => {
                          e.target.currentTime = playingSongStartTime;
                        }}
                        onEnded={() => setPlayingSongUrl(null)}
                      />
                    )}
                  </>
                );
              })()}

              {/* Large Centered Emoji with Animation */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                  mt: 2
                }}
              >
                <Box sx={{
                  width: 160,
                  height: 160,
                  borderRadius: '50%',
                  bgcolor: 'var(--surface-color, #fff)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 84,
                  boxShadow: '0 12px 28px rgba(0,0,0,0.08)',
                  animation: 'pulseEmoji 2s infinite ease-in-out',
                  '@keyframes pulseEmoji': {
                    '0%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.05)' },
                    '100%': { transform: 'scale(1)' }
                  }
                }}>
                  {viewingMood.emoji}
                </Box>
                <IconButton
                  onClick={() => {
                    handleMoodReplyInChat(viewingMood, viewingMood.emoji, null);
                  }}
                  sx={{
                    position: 'absolute',
                    right: -8,
                    bottom: -8,
                    bgcolor: 'var(--surface-color, #fff)',
                    boxShadow: '0 2px 12px rgba(255,77,134,0.2)',
                    transform: 'scale(1.2)',
                    '&:hover': {
                      bgcolor: 'var(--background-color, #fff0f4)',
                      transform: 'scale(1.3)',
                      transition: 'all 0.2s ease'
                    }
                  }}
                >
                  <ReplyIcon sx={{ color: 'var(--primary-color, #ff4d86)' }} />
                </IconButton>
              </Box>

              {/* Stats/Info Row */}
              <Box sx={{
                mt: 4,
                display: 'flex',
                justifyContent: 'center',
                gap: 4,
                color: 'var(--text-color, #666)'
              }}>
                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <Typography variant="caption">Posted</Typography>
                  <Typography sx={{ fontWeight: 600, color: 'var(--text-color, #000)' }}>
                    {new Date(viewingMood.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </Typography>
                </Box>
                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center'
                }}>
                  <Typography sx={{ fontWeight: 600, color: 'var(--text-color, #000)', fontSize: '1rem' }}>{getMoodCountdown(viewingMood.timestamp)}</Typography>
                  <Typography sx={{ fontWeight: 600, color: 'var(--text-color, #000)', fontSize: '2.5rem', mt: 1 }}>{viewingMood.emoji}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      </Dialog>

      {/* Bottom-sheet mood dialog - Instagram style */}
      <Dialog
        open={showMoodDialog}
        onClose={() => setShowMoodDialog(false)}
        fullWidth
        maxWidth="sm"
        TransitionComponent={Slide}
        TransitionProps={{ direction: "up" }}
        PaperProps={{
          sx: {
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            m: 0,
            borderRadius: '16px 16px 0 0',
            width: '100%',
            height: { xs: '78vh', sm: '70vh', md: '60vh' },
            overflow: 'hidden',
            bgcolor: 'var(--surface-color, background.paper)'
          }
        }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.35)' } }}
      >
        {musicEditorSong ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#121212', color: '#fff' }}>
            <Box sx={{ px: 2, pt: 1, pb: 0.5, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box sx={{ width: 42, height: 5, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.3)', mb: 2 }} />
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography onClick={() => { setMusicEditorSong(null); setIsAudioPlaying(true); setClipDuration(15); setShowDurationPicker(false); }} sx={{ cursor: 'pointer', fontSize: 16 }}>Cancel</Typography>
                <Typography onClick={() => { setSelectedSong({ ...musicEditorSong, duration: clipDuration }); setMusicEditorSong(null); setIsAudioPlaying(true); }} sx={{ cursor: 'pointer', fontSize: 16, fontWeight: 600 }}>Done</Typography>
              </Box>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 3 }}>
              <Avatar src={musicEditorSong.artworkUrl100} variant="rounded" sx={{ width: 80, height: 80, mb: 3, border: '1px solid rgba(255,255,255,0.2)' }} />
              <Typography sx={{ fontWeight: 600, fontSize: 18, mb: 0.5 }}>{musicEditorSong.trackName}</Typography>
              <Typography sx={{ color: '#aaa', fontSize: 14, mb: 6 }}>{musicEditorSong.artistName}</Typography>

              <Box sx={{ width: '100%', mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
                {/* Clickable Clip Duration Selector */}
                <Box
                  onClick={() => setShowDurationPicker(prev => !prev)}
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    border: '1.5px solid rgba(255,255,255,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#fff',
                    cursor: 'pointer',
                    bgcolor: 'rgba(255,255,255,0.1)',
                    position: 'relative',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
                  }}
                >
                  {clipDuration}

                  {/* Duration Picker Dropdown List */}
                  {showDurationPicker && (
                    <Box sx={{
                      position: 'absolute',
                      bottom: 'calc(100% + 8px)',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      bgcolor: '#1c1c1e',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '8px',
                      py: 0.5,
                      width: 60,
                      zIndex: 20,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      {[5, 10, 15, 30].map((sec) => (
                        <Box
                          key={sec}
                          onClick={(e) => {
                            e.stopPropagation();
                            setClipDuration(sec);
                            setShowDurationPicker(false);
                            // Adjust start time if duration pushes it past the 30s boundary
                            if ((musicEditorSong.startTime || 0) + sec > 30) {
                              setMusicEditorSong(prev => ({ ...prev, startTime: Math.max(0, 30 - sec) }));
                            }
                          }}
                          sx={{
                            py: 0.75,
                            textAlign: 'center',
                            color: clipDuration === sec ? '#ff4d86' : '#fff',
                            fontSize: 12,
                            fontWeight: clipDuration === sec ? 700 : 500,
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
                          }}
                        >
                          {sec}s
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>

                {/* Progress bar */}
                <Box sx={{ flex: 1, height: 2, bgcolor: 'rgba(255,255,255,0.2)', position: 'relative' }}>
                  <Box sx={{
                    position: 'absolute',
                    left: `${(musicEditorSong.startTime || 0) / 30 * 100}%`,
                    width: `${clipDuration / 30 * 100}%`,
                    height: '100%',
                    bgcolor: '#fff',
                    borderRadius: 1
                  }} />
                </Box>

                {/* Play/Stop Audio Button */}
                <Box
                  onClick={() => setIsAudioPlaying(prev => !prev)}
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    bgcolor: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    '&:hover': { transform: 'scale(1.05)' },
                    transition: 'all 0.1s ease'
                  }}
                >
                  {isAudioPlaying ? (
                    // Stop Square Icon
                    <Box sx={{ width: 10, height: 10, bgcolor: '#000', borderRadius: 0.5 }} />
                  ) : (
                    // Play Triangle Icon
                    <Box sx={{
                      width: 0,
                      height: 0,
                      borderTop: '5px solid transparent',
                      borderBottom: '5px solid transparent',
                      borderLeft: '9px solid #000',
                      ml: '2px'
                    }} />
                  )}
                </Box>
              </Box>

              <Box sx={{ width: '100%', position: 'relative', overflow: 'hidden' }}>
                <Box sx={{ position: 'relative', width: '100%', height: 64, overflow: 'hidden' }}>
                  <Box sx={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 140,
                    height: 64,
                    border: '3px solid white',
                    borderLeft: '6px solid #ff4d86',
                    borderRadius: '8px',
                    boxShadow: '0 0 0 9999px rgba(0,0,0,0.75)',
                    pointerEvents: 'none',
                    zIndex: 2
                  }} />

                  <Box
                    sx={{
                      width: '100%',
                      height: '100%',
                      overflowX: 'auto',
                      overflowY: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      scrollBehavior: 'smooth',
                      '&::-webkit-scrollbar': { display: 'none' }
                    }}
                    onScroll={(e) => {
                      const maxScroll = e.target.scrollWidth - e.target.clientWidth;
                      if (maxScroll > 0) {
                        const percentage = e.target.scrollLeft / maxScroll;
                        const maxStartTime = Math.max(0, 30 - clipDuration);
                        const newStartTime = percentage * maxStartTime;
                        setMusicEditorSong(prev => ({ ...prev, startTime: newStartTime }));
                      }
                    }}
                  >
                    <Box sx={{ minWidth: 'calc(50% - 70px)' }} />
                    <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      {Array.from({ length: 60 }).map((_, i) => (
                        <Box key={i} sx={{ width: 3, height: [12, 24, 36, 48, 20, 30, 40, 15, 25, 45][i % 10] * 1.2, bgcolor: 'rgba(255,255,255,0.9)', borderRadius: 2 }} />
                      ))}
                    </Box>
                    <Box sx={{ minWidth: 'calc(50% - 70px)' }} />
                  </Box>
                </Box>
              </Box>
            </Box>

            {isAudioPlaying && (
              <audio
                autoPlay
                src={musicEditorSong.previewUrl}
                onTimeUpdate={(e) => {
                  const st = musicEditorSong.startTime || 0;
                  if (e.target.currentTime < st || e.target.currentTime >= st + clipDuration) {
                    e.target.currentTime = st;
                    e.target.play().catch(err => console.error("Audio error:", err));
                  }
                }}
                onLoadedMetadata={(e) => { e.target.currentTime = musicEditorSong.startTime || 0; }}
              />
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Box sx={{
              px: 2, pt: 1, pb: 0.5, display: 'flex', flexDirection: 'column', alignItems: 'center',
              background: 'linear-gradient(90deg, var(--primary-color, #ff7aa3), var(--primary-color, #ff4d86))',
              color: '#fff'
            }}>
              <Box sx={{
                width: 42, height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.6)', mb: 1
              }} />
              <Typography sx={{ fontWeight: 700, fontSize: 16 }}>Share your feelings</Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, mt: 0.5 }}>Post a mood — lasts 24 hours</Typography>
            </Box>

            <Box sx={{
              px: 2, pt: 2, flex: 1, overflowY: 'auto', bgcolor: 'var(--background-color, #fafafa)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar src={getProfileSrc(user)} sx={{ width: 52, height: 52 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{
                      width: 44, height: 44, borderRadius: '50%', bgcolor: 'var(--surface-color, #fff)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: '2px solid rgba(255,255,255,0.6)', fontSize: 22
                    }}>
                      {selectedMood?.emoji || '🙂'}
                    </Box>
                    <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                      <Box sx={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        position: 'relative',
                        lineHeight: '1.1'
                      }}>
                        <Box sx={{
                          display: 'inline-block',
                          px: 0.5,
                          animation: moodText ? 'moodMarquee 8s linear infinite' : 'none'
                        }}>
                          <Typography sx={{
                            fontWeight: 600, fontSize: 14, color: 'var(--text-color, #222)'
                          }}>{user?.username || 'You'}</Typography>
                          <Typography variant="body2" sx={{ color: 'var(--text-color, #555)' }}>
                            {moodText || (selectedMood ? selectedMood.name : 'No note')}
                          </Typography>
                        </Box>
                        <Box component="style">{`
                        @keyframes moodMarquee {
                          0% { transform: translateX(100%); }
                          100% { transform: translateX(-100%); }
                        }
                      `}</Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>

              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(5, 1fr)', sm: 'repeat(6, 1fr)', md: 'repeat(8, 1fr)' },
                gap: 1.25,
                mb: 2
              }}>
                {moodEmojis.map((m) => {
                  const isSelected = selectedMood?.emoji === m.emoji;
                  return (
                    <Box
                      key={m.emoji}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedMood(null);
                          setMoodText(prev => (prev || '').replace(new RegExp(`^${m.emoji}\\s?`, 'g'), ''));
                        } else {
                          setSelectedMood(m);
                          setMoodText(prev => {
                            const without = (prev || '').replace(/^(\p{Emoji_Presentation}|\p{Emoji})+\s?/u, '');
                            return `${m.emoji} ${without}`.trim();
                          });
                        }
                      }}
                      sx={{
                        height: { xs: 56, sm: 64 },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '12px',
                        fontSize: { xs: 20, sm: 24 },
                        cursor: 'pointer',
                        bgcolor: isSelected ? 'var(--background-color, #fff0f4)' : 'var(--surface-color, #fff)',
                        border: isSelected ? '2px solid var(--primary-color, #ff4d86)' : '1px solid var(--background-color, #f0e6e8)',
                        boxShadow: isSelected ? '0 6px 18px rgba(255,77,134,0.12)' : 'none',
                        '&:hover': {
                          bgcolor: isSelected ? 'var(--background-color, #fff0f4)' : 'var(--background-color, #f5f5f5)',
                          transform: 'scale(1.05)'
                        }
                      }}
                    >
                      {m.emoji}
                    </Box>
                  );
                })}
              </Box>

              <TextField
                value={moodText}
                onChange={(e) => setMoodText(e.target.value)}
                placeholder="Write something... (optional)"
                fullWidth
                multiline
                minRows={2}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'var(--background-color, #fbfbfb)',
                    borderRadius: 2,
                    color: 'var(--text-color, #000)',
                    '& fieldset': {
                      borderColor: 'var(--primary-color, #ff4d86)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'var(--primary-color, #ff4d86)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'var(--primary-color, #ff4d86)',
                    },
                  },
                  mb: 2
                }}
              />

              {/* MUSIC SECTION */}
              <Box sx={{ mb: 2 }}>
                {selectedSong ? (
                  <Box sx={{
                    display: 'flex', alignItems: 'center', p: 1, borderRadius: 2,
                    bgcolor: 'var(--background-color, #f0f0f0)', gap: 2, position: 'relative'
                  }}>
                    <Avatar src={selectedSong.artworkUrl100} variant="rounded" sx={{ width: 40, height: 40 }} />
                    <Box sx={{ flex: 1, overflow: 'hidden' }}>
                      <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>{selectedSong.trackName}</Typography>
                      <Typography noWrap sx={{ fontSize: 12, color: 'text.secondary' }}>{selectedSong.artistName}</Typography>
                    </Box>
                    <IconButton size="small" onClick={() => setSelectedSong(null)}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ) : (
                  <Box>
                    {showMusicSearch ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <TextField
                          size="small"
                          placeholder="Search for a song..."
                          value={songSearchQuery}
                          onChange={(e) => handleSearchSong(e.target.value)}
                          autoFocus
                          InputProps={{
                            startAdornment: <MusicNoteIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 18 }} />,
                            endAdornment: isSearchingSong ? <Typography variant="caption">...</Typography> : null
                          }}
                        />
                        {songSearchResults.length > 0 && (
                          <Box sx={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #eee', borderRadius: 1 }}>
                            {songSearchResults.map((song, idx) => (
                              <Box
                                key={idx}
                                onClick={() => {
                                  setMusicEditorSong({ ...song, startTime: 0 });
                                  setShowMusicSearch(false);
                                  setSongSearchResults([]);
                                  setSongSearchQuery('');
                                }}
                                sx={{
                                  display: 'flex', alignItems: 'center', gap: 1.5, p: 1,
                                  cursor: 'pointer', '&:hover': { bgcolor: '#f9f9f9' }
                                }}
                              >
                                <Avatar src={song.artworkUrl100} variant="rounded" sx={{ width: 32, height: 32 }} />
                                <Box sx={{ flex: 1, overflow: 'hidden' }}>
                                  <Typography noWrap sx={{ fontSize: 13, fontWeight: 500 }}>{song.trackName}</Typography>
                                  <Typography noWrap sx={{ fontSize: 11, color: 'text.secondary' }}>{song.artistName}</Typography>
                                </Box>
                              </Box>
                            ))}
                          </Box>
                        )}
                      </Box>
                    ) : (
                      <Button
                        variant="text"
                        startIcon={<MusicNoteIcon />}
                        onClick={() => setShowMusicSearch(true)}
                        sx={{ textTransform: 'none', color: 'var(--primary-color, #ff4d86)', fontWeight: 600 }}
                      >
                        Add Music
                      </Button>
                    )}
                  </Box>
                )}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-color, #777)', fontSize: 13 }}>
                <Typography sx={{ color: 'var(--text-color, #777)' }}>Visible to friends</Typography>
                <Typography sx={{ color: 'var(--text-color, #777)' }}>{selectedMood ? selectedMood.name : 'No emoji selected'}</Typography>
              </Box>
            </Box>

            <Box sx={{
              display: 'flex',
              gap: 2,
              p: 2,
              borderTop: '1px solid var(--background-color, #eee)',
              bgcolor: '#fff'
            }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setSelectedMood(null);
                  setMoodText('');
                  setSelectedSong(null);
                  setShowMusicSearch(false);
                  setSongSearchQuery('');
                  setSongSearchResults([]);
                  setShowMoodDialog(false);
                }}
                sx={{
                  borderRadius: 10,
                  height: 48,
                  color: 'var(--text-color, #000)',
                  borderColor: 'var(--text-color, #000)',
                  '&:hover': {
                    borderColor: 'var(--primary-color, #ff4d86)',
                    bgcolor: 'var(--background-color, #fff0f4)'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                fullWidth
                variant="contained"
                onClick={handleShareMood}
                disabled={!selectedMood && !moodText.trim() && !selectedSong}
                sx={{
                  borderRadius: 10,
                  height: 48,
                  bgcolor: 'var(--primary-color, #ff4d86)',
                  '&:hover': {
                    bgcolor: 'var(--primary-color, #ff3373)'
                  },
                  '&.Mui-disabled': {
                    bgcolor: 'var(--background-color, #ccc)'
                  }
                }}
              >
                Share
              </Button>
            </Box>
          </Box>
        )}
      </Dialog>
    </>
  );
};

export default Yourmood;
