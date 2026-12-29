import React from 'react';
import { Box, IconButton, Avatar, Typography } from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Phone as PhoneIcon,
  Videocam as VideocamIcon
} from '@mui/icons-material';
import { SantaHat } from '../festive/ChristmasDecor';
import { NEW_YEAR_COLORS } from '../festive/NewYearDecor';
import { formatLastSeen } from '../utils/timeFormat';

const ChatHeader = ({
  headerRef,
  isMobile,
  isChristmasTheme,
  isNewYearTheme,
  isDarkTheme,
  selectedUser,
  handleBackToList,
  isUserOnline,
  lastSeenTimes,
  videoCall,
  handleInitiateCall,
  setQuickProfileUser,
  setQuickProfileToggleAbout,
  getProfileSrc
}) => {
  return (
              <Box
                ref={headerRef}
                className="chat-header-fixed"
                sx={isMobile ? {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  position: 'fixed !important',
                  top: 'calc(env(safe-area-inset-top, 0px) + 10px) !important',
                  left: '12px !important',
                  right: '12px !important',
                  width: 'calc(100% - 24px) !important',
                  zIndex: 1200,
                  flexShrink: 0,
                  bgcolor: 'transparent',
                  border: 'none',
                  p: 0,
                  gap: '8px',
                  boxSizing: 'border-box',
                  animation: 'slideDownFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  '@keyframes slideDownFade': {
                    '0%': {
                      transform: 'translateY(-10px)',
                      opacity: 0
                    },
                    '100%': {
                      transform: 'translateY(0)',
                      opacity: 1
                    }
                  }
                } : {
                  display: 'flex',
                  alignItems: 'center',
                  bgcolor: isChristmasTheme ? '#FAF3E6' : (isNewYearTheme ? 'rgba(20, 23, 51, 0.92)' : (isDarkTheme ? 'rgba(28, 22, 32, 0.92)' : 'rgba(255, 255, 255, 0.92)')),
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  borderBottom: isChristmasTheme ? '1px solid rgba(168,24,24,0.2)' : (isNewYearTheme ? `1px solid ${NEW_YEAR_COLORS.paneBorder}` : (isDarkTheme ? '1px solid rgba(255, 92, 141, 0.15)' : '1px solid rgba(255, 92, 141, 0.14)')),
                  boxShadow: isChristmasTheme ? '0 4px 20px rgba(139,30,30,0.1)' : (isNewYearTheme ? '0 4px 20px rgba(10, 12, 34, 0.3)' : '0 4px 20px rgba(255, 45, 108, 0.06)'),
                  justifyContent: 'space-between',
                  px: 2,
                  position: 'sticky !important',
                  top: '0 !important',
                  left: 'auto !important',
                  right: 'auto !important',
                  width: '100% !important',
                  height: '60px !important',
                  zIndex: 1200,
                  flexShrink: 0,
                  boxSizing: 'border-box'
                }}
              >
                {isMobile ? (
                  <>
                    {/* Back Button Pill */}
                    <IconButton
                      onClick={handleBackToList}
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        background: isChristmasTheme
                          ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                          : (isDarkTheme ? 'rgba(30, 24, 34, 0.88) !important' : 'rgba(255, 255, 255, 0.92) !important'),
                        border: isChristmasTheme ? '2px solid #8B1E1E !important' : (isDarkTheme ? '1px solid rgba(255, 92, 141, 0.25)' : '1.5px solid rgba(255, 92, 141, 0.2)'),
                        boxShadow: isChristmasTheme ? '0 4px 14px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.75)' : '0 8px 24px rgba(255, 45, 108, 0.12), inset 0 1px 0 rgba(255,255,255,0.8)',
                        color: isChristmasTheme ? '#8B1E1E !important' : 'var(--text-color, #000) !important',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: 0,
                        flexShrink: 0,
                        transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        '&:active': { transform: 'scale(0.92)' }
                      }}
                    >
                      <ArrowBackIcon sx={{ color: isChristmasTheme ? '#8B1E1E' : 'var(--text-color, #000)', fontSize: 22 }} />
                    </IconButton>

                    {/* User Card Pill */}
                    <Box
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        height: 48,
                        borderRadius: '24px',
                        backdropFilter: 'blur(20px)',
                        WebkitBackdropFilter: 'blur(20px)',
                        background: isChristmasTheme ? '#FAF3E6' : (isDarkTheme ? 'rgba(30, 24, 34, 0.88)' : 'rgba(255, 255, 255, 0.92)'),
                        border: isChristmasTheme ? '1.5px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 92, 141, 0.25)' : '1.5px solid rgba(255, 92, 141, 0.2)'),
                        boxShadow: isChristmasTheme ? '0 4px 14px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.9)' : '0 8px 24px rgba(255, 45, 108, 0.12), inset 0 1px 0 rgba(255,255,255,0.8)',
                        display: 'flex',
                        alignItems: 'center',
                        px: 1.5,
                        gap: 1.25
                      }}
                    >
                      <Box
                        sx={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }}
                        onClick={() => {
                          if (selectedUser) {
                            setQuickProfileToggleAbout(false);
                            setQuickProfileUser(selectedUser);
                          }
                        }}
                      >
                        {isChristmasTheme && <SantaHat size={26} />}
                        <Avatar
                          src={getProfileSrc(selectedUser) || undefined}
                          sx={{
                            width: 36,
                            height: 36,
                            background: !getProfileSrc(selectedUser) ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            boxShadow: '0 2px 8px var(--primary-color-glow, rgba(255, 45, 108, 0.25))',
                            '& .MuiAvatar-img': (selectedUser.isBot || selectedUser._id === 'lovebot') ? {
                              objectPosition: 'center 35%',
                              transform: 'scale(1.25)'
                            } : {}
                          }}
                        >
                          {(selectedUser.username || selectedUser.name || '?')[0].toUpperCase()}
                        </Avatar>
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: 10,
                            height: 10,
                            borderRadius: '50%',
                            backgroundColor: selectedUser.isBot ? '#31a24c' : (isUserOnline(selectedUser._id) ? '#31a24c' : '#bdbdbd'),
                            border: isDarkTheme ? '2px solid #1e1822' : '2px solid #ffffff',
                            boxShadow: selectedUser.isBot || isUserOnline(selectedUser._id) ? '0 0 6px #31a24c' : 'none'
                          }}
                        />
                      </Box>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: isChristmasTheme ? '#8B1E1E' : 'var(--text-color, #000)',
                            fontSize: '15px',
                            lineHeight: 1.2,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {selectedUser.username || selectedUser.name}
                        </Typography>
                        {(() => {
                          const statusText = selectedUser.isBot ? 'AI Love Assistant 🤖' : (isUserOnline(selectedUser._id) ? 'Online' : formatLastSeen(lastSeenTimes[selectedUser._id?.toString()], 'whatsapp'));
                          const isLong = statusText && statusText.length > 15 && !isUserOnline(selectedUser._id);
                          return (
                            <div className="lastseen-scroll-container">
                              <span
                                className={`lastseen-scroll-text ${isLong ? 'marquee-active' : ''}`}
                                style={{
                                  fontSize: '11px',
                                  fontWeight: 500,
                                  color: selectedUser.isBot ? '#ff2d6c' : (isUserOnline(selectedUser._id) ? '#31a24c' : 'var(--text-color, #666)'),
                                  opacity: selectedUser.isBot || isUserOnline(selectedUser._id) ? 1 : 0.7,
                                }}
                              >
                                {isLong ? `${statusText} \u00a0\u00a0\u00a0\u00a0\u00a0\u00a0 ${statusText} \u00a0\u00a0\u00a0\u00a0\u00a0\u00a0` : statusText}
                              </span>
                            </div>
                          );
                        })()}
                      </Box>
                    </Box>

                    {/* Action Buttons Pill */}
                    {!selectedUser.isBot && (
                      <Box
                        sx={{
                          height: 48,
                          borderRadius: '24px',
                          backdropFilter: 'blur(20px)',
                          WebkitBackdropFilter: 'blur(20px)',
                          background: isChristmasTheme ? '#FAF3E6' : (isDarkTheme ? 'rgba(30, 24, 34, 0.88)' : 'rgba(255, 255, 255, 0.92)'),
                          border: isChristmasTheme ? '1.5px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 92, 141, 0.25)' : '1.5px solid rgba(255, 92, 141, 0.2)'),
                          boxShadow: isChristmasTheme ? '0 4px 14px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.9)' : '0 8px 24px rgba(255, 45, 108, 0.12), inset 0 1px 0 rgba(255,255,255,0.8)',
                          display: 'flex',
                          alignItems: 'center',
                          px: 0.75,
                          gap: 0.75,
                          flexShrink: 0
                        }}
                      >
                        <IconButton
                          key="audio-call-btn"
                          onClick={() => handleInitiateCall(selectedUser._id, 'audio')}
                          disabled={videoCall.switchingCamera}
                          title="Audio call"
                          sx={{
                            background: isChristmasTheme
                              ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                              : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                            boxShadow: isChristmasTheme ? '0 2px 6px rgba(139,30,30,0.2)' : '0 4px 12px rgba(16, 185, 129, 0.35)',
                            color: isChristmasTheme ? '#8B1E1E !important' : '#ffffff !important',
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                              background: isChristmasTheme
                                ? 'radial-gradient(circle at 35% 35%, #fff6bd 0%, #ecc466 45%, #c79728 100%) !important'
                                : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                              boxShadow: isChristmasTheme ? '0 2px 6px rgba(139,30,30,0.2)' : '0 6px 16px rgba(16, 185, 129, 0.5)',
                              transform: 'scale(1.12)'
                            },
                            '&:active': {
                              transform: 'scale(0.95)'
                            }
                          }}
                        >
                          <PhoneIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                        <IconButton
                          key="video-call-btn"
                          onClick={() => handleInitiateCall(selectedUser._id, 'video')}
                          disabled={videoCall.switchingCamera}
                          title="Video call"
                          sx={{
                            background: isChristmasTheme
                              ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                              : (isNewYearTheme
                                ? 'linear-gradient(135deg, #564da0 0%, #443c86 100%)'
                                : 'var(--primary-gradient, linear-gradient(135deg, #ff2d6c 0%, #ff5c8d 100%))'),
                            border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                            boxShadow: isChristmasTheme ? '0 2px 6px rgba(139,30,30,0.2)' : '0 4px 12px rgba(0, 0, 0, 0.18)',
                            color: isChristmasTheme ? '#8B1E1E !important' : '#ffffff !important',
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                              background: isChristmasTheme
                                ? 'radial-gradient(circle at 35% 35%, #fff6bd 0%, #ecc466 45%, #c79728 100%) !important'
                                : (isNewYearTheme
                                  ? 'linear-gradient(135deg, #6258b2 0%, #4d4593 100%)'
                                  : 'var(--primary-gradient, linear-gradient(135deg, #ff2d6c 0%, #ff5c8d 100%))'),
                              ...(isChristmasTheme ? {} : { filter: 'brightness(1.08)' }),
                              boxShadow: isChristmasTheme ? '0 2px 6px rgba(139,30,30,0.2)' : '0 6px 16px rgba(0, 0, 0, 0.25)',
                              transform: 'scale(1.12)'
                            },
                            '&:active': {
                              transform: 'scale(0.95)'
                            }
                          }}
                        >
                          <VideocamIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    )}
                  </>
                ) : (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <IconButton
                        onClick={handleBackToList}
                        sx={{
                          mr: 1,
                          color: isChristmasTheme ? '#8B1E1E' : 'var(--text-color, #000)',
                          borderRadius: '50%',
                          '&:hover': { bgcolor: isChristmasTheme ? 'rgba(168, 24, 24, 0.08)' : 'rgba(255, 77, 134, 0.08)' }
                        }}
                      >
                        <ArrowBackIcon sx={{ color: isChristmasTheme ? '#8B1E1E' : (isNewYearTheme ? '#d4d8f5' : 'var(--text-color, #000)') }} />
                      </IconButton>
                      <Box
                        sx={{ position: 'relative', mr: 1.5, cursor: 'pointer' }}
                        onClick={() => {
                          if (selectedUser) {
                            setQuickProfileToggleAbout(false);
                            setQuickProfileUser(selectedUser);
                          }
                        }}
                      >
                        {isChristmasTheme && <SantaHat size={28} />}
                        <Avatar
                          src={getProfileSrc(selectedUser) || undefined}
                          sx={{
                            width: 40,
                            height: 40,
                            background: !getProfileSrc(selectedUser) ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            boxShadow: '0 2px 8px var(--primary-color-glow, rgba(255, 45, 108, 0.2))',
                            '& .MuiAvatar-img': (selectedUser.isBot || selectedUser._id === 'lovebot') ? {
                              objectPosition: 'center 35%',
                              transform: 'scale(1.25)'
                            } : {}
                          }}
                        >
                          {(selectedUser.username || selectedUser.name || '?')[0].toUpperCase()}
                        </Avatar>
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            backgroundColor: selectedUser.isBot ? '#31a24c' : (isUserOnline(selectedUser._id) ? '#31a24c' : '#bdbdbd'),
                            border: isDarkTheme ? '2px solid #1c1620' : '2px solid white',
                            boxShadow: selectedUser.isBot || isUserOnline(selectedUser._id) ? '0 0 6px #31a24c' : 'none'
                          }}
                        />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, color: isChristmasTheme ? '#8B1E1E' : (isNewYearTheme ? '#f4f5ff' : 'var(--text-color, #000)'), fontSize: '1rem' }}>
                          {selectedUser.username || selectedUser.name}
                        </Typography>
                        {(() => {
                          const statusText = selectedUser.isBot ? 'AI Love Assistant 🤖' : (isUserOnline(selectedUser._id) ? 'Online' : formatLastSeen(lastSeenTimes[selectedUser._id?.toString()], 'whatsapp'));
                          const isLong = statusText && statusText.length > 20 && !isUserOnline(selectedUser._id);
                          return (
                            <div className="lastseen-scroll-container" style={{ maxWidth: '220px' }}>
                              <span
                                className={`lastseen-scroll-text ${isLong ? 'marquee-active' : ''}`}
                                style={{
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  color: selectedUser.isBot ? '#ff2d6c' : (isUserOnline(selectedUser._id) ? '#31a24c' : '#999'),
                                }}
                              >
                                {isLong ? `${statusText} \u00a0\u00a0\u00a0\u00a0\u00a0\u00a0 ${statusText} \u00a0\u00a0\u00a0\u00a0\u00a0\u00a0` : statusText}
                              </span>
                            </div>
                          );
                        })()}
                      </Box>
                    </Box>

                    {!selectedUser.isBot && (
                      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                        <IconButton
                          key="audio-call-btn"
                          size="small"
                          disabled={videoCall.switchingCamera}
                          onClick={() => {
                            handleInitiateCall(selectedUser._id, 'audio');
                          }}
                          title="Audio call"
                          sx={{
                            color: isChristmasTheme ? '#8B1E1E' : '#ffffff',
                            background: isChristmasTheme
                              ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                              : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                            boxShadow: isChristmasTheme ? '0 4px 14px rgba(139,30,30,0.2)' : '0 4px 12px rgba(16, 185, 129, 0.35)',
                            borderRadius: '50%',
                            p: 1,
                            transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                              background: isChristmasTheme
                                ? 'radial-gradient(circle at 35% 35%, #fff6bd 0%, #ecc466 45%, #c79728 100%) !important'
                                : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                              transform: 'scale(1.12)',
                              boxShadow: isChristmasTheme ? '0 4px 14px rgba(139,30,30,0.25)' : '0 6px 16px rgba(16, 185, 129, 0.5)',
                            },
                            '&:active': {
                              transform: 'scale(0.96)',
                            }
                          }}
                        >
                          <PhoneIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                        <IconButton
                          key="video-call-btn"
                          size="small"
                          disabled={videoCall.switchingCamera}
                          onClick={() => {
                            handleInitiateCall(selectedUser._id, 'video');
                          }}
                          title="Video call"
                          sx={{
                            color: isChristmasTheme ? '#8B1E1E' : '#ffffff',
                            background: isChristmasTheme
                              ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                              : (isNewYearTheme
                                ? 'linear-gradient(135deg, #564da0 0%, #443c86 100%)'
                                : 'var(--primary-gradient, linear-gradient(135deg, #ff2d6c 0%, #ff5c8d 100%))'),
                            border: isChristmasTheme ? '1.5px solid #8B1E1E !important' : 'none',
                            boxShadow: isChristmasTheme ? '0 4px 14px rgba(139, 30, 30, 0.2)' : '0 4px 12px rgba(0, 0, 0, 0.15)',
                            borderRadius: '50%',
                            p: 1,
                            transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                              background: isChristmasTheme
                                ? 'radial-gradient(circle at 35% 35%, #fff6bd 0%, #ecc466 45%, #c79728 100%) !important'
                                : (isNewYearTheme
                                  ? 'linear-gradient(135deg, #6258b2 0%, #4d4593 100%)'
                                  : 'var(--primary-gradient, linear-gradient(135deg, #ff2d6c 0%, #ff5c8d 100%))'),
                              ...(isChristmasTheme ? {} : { filter: 'brightness(1.08)' }),
                              transform: 'scale(1.12)',
                              boxShadow: isChristmasTheme ? '0 4px 14px rgba(139, 30, 30, 0.25)' : '0 6px 16px rgba(0, 0, 0, 0.25)',
                            },
                            '&:active': {
                              transform: 'scale(0.96)',
                            }
                          }}
                        >
                          <VideocamIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                      </Box>
                    )}
                  </>
                )}
              </Box>
  );
};

export default ChatHeader;
