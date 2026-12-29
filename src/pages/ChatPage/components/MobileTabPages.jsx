import React from 'react';
import { Box, Typography } from '@mui/material';
import Call from '../../../call';
import SearchPage from '../../../SearchPage';
import Settings from '../../../Settings';
import Yourmood from '../../../Yourmood';
import UserProfile from '../../../UserProfile';
import { NewYearHangingOrnaments } from '../festive/NewYearDecor';

const MobileTabPages = ({
  isMobile,
  bottomNav,
  setBottomNav,
  callLogs,
  handleInitiateCall,
  handleSelectUser,
  isChristmasTheme,
  isNewYearTheme,
  isDarkTheme,
  user,
  dbFriends,
  lockedSet,
  onlineUserIds,
  socket,
  setReplyMetadata,
  setMessage,
  pendingIncomingRequests,
  handleAcceptFriend,
  fetchBlockedStatus,
  isNotificationView
}) => {
  if (!isMobile) return null;

  return (
    <>
          {isMobile && bottomNav === 1 && (
            <Box sx={{ width: '100%', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'stretch', overflow: 'hidden' }}>
              <Call callLogs={callLogs} onInitiateCall={handleInitiateCall} onSelectUser={handleSelectUser} />
            </Box>
          )}
          {isMobile && bottomNav === 2 && (
            <Box sx={{ width: '100%', height: '100%', flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', mt: { xs: 0, md: 2 }, bgcolor: isNewYearTheme && !isChristmasTheme ? '#dce5f7' : undefined }}>
              <SearchPage onMessageUser={handleSelectUser} />
            </Box>
          )}
          {isMobile && bottomNav === 3 && (
            <Box sx={{ width: '100%', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <Settings onBack={() => setBottomNav(0)} />
            </Box>
          )}
          {isMobile && bottomNav === 5 && (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                bgcolor: isChristmasTheme ? '#A81818' : (isNewYearTheme ? '#dce5f7' : 'var(--surface-color, #fff)'),
                backgroundImage: isChristmasTheme
                  ? 'radial-gradient(circle at 20% 20%, #C41E1E 0%, #8C1010 60%, #6B0D0D 100%)'
                  : (isNewYearTheme ? 'linear-gradient(180deg, #e1e9fa 0%, #d4dff6 100%)' : 'none'),
                position: 'relative'
              }}
            >
              {/* ✨ New Year 2027 Animated Hanging Ornaments */}
              {isNewYearTheme && !isChristmasTheme && <NewYearHangingOrnaments preset="mood" />}
              {/* Christmas Sparkles */}
              {isChristmasTheme && (
                <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
                  {['❄', '✦', '❅', '✧', '❆', '✦', '❄', '✧'].map((s, i) => (
                    <Box key={i} component="span" sx={{
                      position: 'absolute',
                      left: `${10 + i * 12}%`,
                      top: `${5 + (i % 3) * 28}%`,
                      fontSize: `${10 + (i % 3) * 4}px`,
                      color: 'rgba(255,255,255,0.18)',
                      userSelect: 'none'
                    }}>{s}</Box>
                  ))}
                </Box>
              )}
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  bgcolor: isChristmasTheme ? '#FAF3E6' : (isNewYearTheme ? 'rgba(225, 233, 250, 0.94)' : 'transparent'),
                  borderBottom: isChristmasTheme
                    ? '1px solid rgba(168,24,24,0.15)'
                    : isNewYearTheme
                      ? '1.5px solid rgba(29, 44, 107, 0.22)'
                      : isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(125,125,125,0.12)',
                  position: 'relative',
                  zIndex: 2
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    background: isChristmasTheme
                      ? 'linear-gradient(135deg, #8B1E1E 0%, #C41E1E 100%)'
                      : isNewYearTheme
                        ? 'linear-gradient(135deg, #191b35 0%, #4d4593 100%)'
                        : 'inherit',
                    WebkitBackgroundClip: (isChristmasTheme || isNewYearTheme) ? 'text' : 'unset',
                    WebkitTextFillColor: (isChristmasTheme || isNewYearTheme) ? 'transparent' : 'inherit',
                    color: (isChristmasTheme || isNewYearTheme) ? 'transparent' : 'var(--text-color, #1e293b)',
                    fontSize: '1.25rem'
                  }}
                >
                  Daily Moods & Notes
                </Typography>
              </Box>
              <Box sx={{ px: { xs: 1.5, sm: 2.5 }, py: 2, flex: 1, overflowY: 'auto', position: 'relative', zIndex: 1 }}>
                <Yourmood
                  user={user}
                  dbFriends={dbFriends.filter((f) => f && !lockedSet.has(String(f._id)))}
                  onlineUserIds={onlineUserIds}
                  socket={socket}
                  handleSelectUser={handleSelectUser}
                  setReplyMetadata={setReplyMetadata}
                  setMessage={setMessage}
                  isMobile={isMobile}
                />
              </Box>
            </Box>
          )}
          {isMobile && (
            <Box sx={{ display: bottomNav === 4 ? 'flex' : 'none', width: '100%', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
              <UserProfile
                friendRequestsList={pendingIncomingRequests}
                onAcceptFriend={handleAcceptFriend}
                onBlockChange={fetchBlockedStatus}
                hideProfileCard={isNotificationView}
                initialTab={isNotificationView ? 1 : 0}
                onMessageFriend={handleSelectUser}
              />
            </Box>
          )}
    </>
  );
};

export default MobileTabPages;
