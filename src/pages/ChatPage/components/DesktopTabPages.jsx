import React from 'react';
import { Box, Typography } from '@mui/material';
import Call from '../../../call';
import SearchPage from '../../../SearchPage';
import Settings from '../../../Settings';
import Yourmood from '../../../Yourmood';
import UserProfile from '../../../UserProfile';
import DesktopSplash from './DesktopSplash';

const DesktopTabPages = ({
  isMobile,
  bottomNav,
  setBottomNav,
  callLogs,
  handleInitiateCall,
  handleSelectUser,
  isChristmasTheme,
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
  if (isMobile) return null;

  return (
              bottomNav === 1 ? (
                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                    bgcolor: 'var(--background-color, #fff6f8)',
                    borderLeft: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(241,220,220,0.5)',
                  }}
                >
                  <Call callLogs={callLogs} onInitiateCall={handleInitiateCall} onSelectUser={handleSelectUser} />
                </Box>
              ) : bottomNav === 2 ? (
                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                    bgcolor: 'var(--background-color, #fff6f8)',
                    borderLeft: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(241,220,220,0.5)',
                  }}
                >
                  <SearchPage />
                </Box>
              ) : bottomNav === 3 ? (
                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                    bgcolor: isChristmasTheme ? '#A81818' : 'var(--background-color, #fff6f8)',
                    borderLeft: isChristmasTheme ? '1px solid rgba(168,24,24,0.15)' : isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(241,220,220,0.5)',
                  }}
                >
                  <Settings onBack={() => setBottomNav(0)} />
                </Box>
              ) : bottomNav === 5 ? (
                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                    bgcolor: isChristmasTheme ? '#A81818' : 'var(--background-color, #fff6f8)',
                    backgroundImage: isChristmasTheme
                      ? 'radial-gradient(circle at 20% 20%, #C41E1E 0%, #8C1010 60%, #6B0D0D 100%)'
                      : 'none',
                    borderLeft: isChristmasTheme
                      ? '1px solid rgba(168,24,24,0.15)'
                      : isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(241,220,220,0.5)',
                    p: 3,
                    position: 'relative'
                  }}
                >
                  {/* Christmas Sparkles on desktop */}
                  {isChristmasTheme && (
                    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
                      {['❄', '✦', '❅', '✧', '❆', '✦', '❄', '✧'].map((s, i) => (
                        <Box key={i} component="span" sx={{
                          position: 'absolute',
                          left: `${8 + i * 12}%`,
                          top: `${6 + (i % 3) * 28}%`,
                          fontSize: `${11 + (i % 3) * 5}px`,
                          color: 'rgba(255,255,255,0.18)',
                          userSelect: 'none'
                        }}>{s}</Box>
                      ))}
                    </Box>
                  )}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                      p: isChristmasTheme ? '12px 20px' : 0,
                      borderRadius: isChristmasTheme ? '16px' : 0,
                      bgcolor: isChristmasTheme ? '#FAF3E6' : 'transparent',
                      border: isChristmasTheme ? '1px solid rgba(168,24,24,0.15)' : 'none',
                      position: 'relative',
                      zIndex: 1
                    }}
                  >
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 800,
                        background: isChristmasTheme
                          ? 'linear-gradient(135deg, #8B1E1E 0%, #C41E1E 100%)'
                          : 'inherit',
                        WebkitBackgroundClip: isChristmasTheme ? 'text' : 'unset',
                        WebkitTextFillColor: isChristmasTheme ? 'transparent' : 'inherit',
                        color: isChristmasTheme ? 'transparent' : 'var(--text-color, #1e293b)'
                      }}
                    >
                      Daily Moods & Notes
                    </Typography>
                  </Box>
                  <Box sx={{ flex: 1, overflowY: 'auto', position: 'relative', zIndex: 1 }}>
                    <Yourmood
                      user={user}
                      dbFriends={dbFriends.filter((f) => f && !lockedSet.has(String(f._id)))}
                      onlineUserIds={onlineUserIds}
                      socket={socket}
                      handleSelectUser={handleSelectUser}
                      setReplyMetadata={setReplyMetadata}
                      setMessage={setMessage}
                      isMobile={false}
                    />
                  </Box>
                </Box>
              ) : (
                <>
                  {/* UserProfile — always mounted, hidden/shown instantly via CSS */}
                  <Box
                    sx={{
                      display: bottomNav === 4 ? 'flex' : 'none',
                      flex: 1,
                      flexDirection: 'column',
                      height: '100%',
                      overflow: 'hidden',
                      bgcolor: 'var(--background-color, #fff6f8)',
                      borderLeft: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(241,220,220,0.5)',
                    }}
                  >
                    <UserProfile
                      friendRequestsList={pendingIncomingRequests}
                      onAcceptFriend={handleAcceptFriend}
                      onBlockChange={fetchBlockedStatus}
                      hideProfileCard={isNotificationView}
                      initialTab={isNotificationView ? 1 : 0}
                      onMessageFriend={handleSelectUser}
                    />
                  </Box>
                  <DesktopSplash
                    bottomNav={bottomNav}
                    isDarkTheme={isDarkTheme}
                    isChristmasTheme={isChristmasTheme}
                  />
                </>
              )
  );
};

export default DesktopTabPages;
