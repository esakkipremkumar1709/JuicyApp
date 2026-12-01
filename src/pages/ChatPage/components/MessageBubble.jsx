import React from 'react';
import { Paper, Box, Typography, IconButton } from '@mui/material';
import {
  PlayArrow as PlayArrowIcon,
  ArrowDownward as ArrowDownwardIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { FloatingHearts } from '../../../MessgeFormat';
import { VoiceMessagePlayer } from '../../../VoiceMessage';
import { GameBubble } from '../../../Game';
import { REPLY_MARKER_START } from '../constants/replyMarkers';
import { formatReplyContent } from '../utils/replyMarkers';
import { getTimeUntilExpiry } from '../utils/timeFormat';

const MessageBubble = ({
  msg,
  idx,
  user,
  selectedUser,
  isChristmasTheme,
  isDarkTheme,
  hearts,
  playingAudioIdx,
  setPlayingAudioIdx,
  startLongPress,
  cancelLongPress,
  handleMessageMenuOpen,
  isLongPressActive,
  detectWishType,
  triggerPopAnimation,
  detectHeartKeyword,
  triggerHeartAnimation,
  scrollToMessage,
  latestGameMsgIds,
  handleGameMove,
  setActiveGameData,
  setGameArenaOpen,
  handleAcceptGame,
  handleViewImage,
  setDocDialogFile,
  setDocDialogOpen,
  downloadingDocs,
  handleStartDownload,
  handleCancelDownload,
  handleReactMessage
}) => {
  return (
                        <Paper
                          id={`msg-${msg.id || msg._id}`}
                          data-msg-id={msg.id || msg._id}
                          data-msg-text={msg.text || ''}
                          data-msg-time={msg.timestamp || ''}
                          className="message-paper-swipe"
                          onMouseDown={(e) => startLongPress(e, msg)}
                          onMouseUp={cancelLongPress}
                          onMouseLeave={cancelLongPress}
                          onTouchStart={(e) => startLongPress(e, msg)}
                          onTouchEnd={cancelLongPress}
                          onTouchMove={cancelLongPress}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            handleMessageMenuOpen(e, msg);
                          }}
                          onClick={(e) => {
                            if (isLongPressActive.current) {
                              e.stopPropagation();
                              isLongPressActive.current = false;
                              return;
                            }
                            const msgWishType = detectWishType(msg.text);
                            if (msgWishType) {
                              triggerPopAnimation(msgWishType);
                            } else if (detectHeartKeyword(msg.text)) {
                              triggerHeartAnimation(msg.id || msg._id);
                            }
                          }}

                          sx={{
                            userSelect: 'none',
                            WebkitUserSelect: 'none',
                            MozUserSelect: 'none',
                            msUserSelect: 'none',
                            WebkitTouchCallout: 'none',
                            p: msg.text?.startsWith('JUICY_GAME:') ? 0 : (msg.type === 'sticker' ? 0.5 : '10px 14px 8px'),
                            maxWidth: msg.text?.startsWith('JUICY_GAME:')
                              ? { xs: '78%', sm: '72%' }
                              : (msg.document ? { xs: '85%', sm: '75%' } : '78%'),
                            borderRadius: msg.text?.startsWith('JUICY_GAME:')
                              ? 0
                              : (msg.type === 'sticker'
                                ? 0
                                : ((msg.senderId === user?._id || msg.sender === 'You')
                                  ? '20px 20px 4px 20px'
                                  : '20px 20px 20px 4px')),
                            background: msg.text?.startsWith('JUICY_GAME:')
                              ? 'transparent'
                              : (msg.type === 'sticker'
                                ? 'transparent'
                                : ((msg.senderId === user?._id || msg.sender === 'You')
                                  ? (isChristmasTheme
                                      ? 'radial-gradient(ellipse at 40% 30%, #fef0a5 0%, #dfb755 45%, #b28320 85%, #8c6310 100%)'
                                      : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))')
                                  : (isDarkTheme ? 'rgba(32, 26, 36, 0.95)' : (isChristmasTheme ? '#FAF3E6' : '#ffffff')))),
                            color: msg.text?.startsWith('JUICY_GAME:')
                              ? 'inherit'
                              : (msg.type === 'sticker'
                                ? 'inherit'
                                : ((msg.senderId === user?._id || msg.sender === 'You')
                                  ? (isChristmasTheme ? '#5B1010' : '#ffffff')
                                  : (isDarkTheme ? '#f3e8ee' : (isChristmasTheme ? '#111111' : '#1e1a24')))),
                            border: msg.text?.startsWith('JUICY_GAME:')
                              ? 'none'
                              : (msg.type === 'sticker'
                                ? 'none'
                                : ((msg.senderId === user?._id || msg.sender === 'You')
                                  ? (isChristmasTheme ? '1.5px solid rgba(255, 235, 140, 0.85)' : '1px solid rgba(255, 255, 255, 0.18)')
                                  : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.08)' : (isChristmasTheme ? '1.5px solid rgba(139,30,30,0.2)' : '1px solid rgba(125, 125, 125, 0.15)')))),
                            boxShadow: msg.text?.startsWith('JUICY_GAME:')
                              ? 'none'
                              : (msg.type === 'sticker'
                                ? 'none'
                                : ((msg.senderId === user?._id || msg.sender === 'You')
                                  ? (isChristmasTheme ? '0 4px 14px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.7)' : '0 6px 18px var(--primary-color-glow, rgba(255, 45, 108, 0.22)), 0 2px 6px var(--primary-color-alpha, rgba(255, 45, 108, 0.12))')
                                  : (isDarkTheme ? '0 4px 16px rgba(0, 0, 0, 0.35)' : (isChristmasTheme ? '0 4px 14px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.9)' : '0 4px 16px rgba(0, 0, 0, 0.06), 0 2px 4px rgba(0,0,0,0.03)')))),
                            position: 'relative',
                            overflow: msg.text?.startsWith('JUICY_GAME:') ? 'hidden' : 'visible',
                            cursor: (detectWishType(msg.text) || detectHeartKeyword(msg.text)) ? 'pointer' : 'default',
                            transition: 'transform 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
                            '&:hover': (detectWishType(msg.text) || detectHeartKeyword(msg.text)) ? {
                              transform: 'scale(1.03)',
                              boxShadow: '0 8px 20px rgba(255, 45, 108, 0.25)',
                            } : {},
                            '&:active': (detectWishType(msg.text) || detectHeartKeyword(msg.text)) ? {
                              transform: 'scale(0.98)',
                            } : {},
                            ...(msg.replyTo && {
                              mt: 1,
                              '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: -8,
                                left: (msg.senderId === user?._id || msg.sender === 'You') ? 'auto' : 12,
                                right: (msg.senderId === user?._id || msg.sender === 'You') ? 12 : 'auto',
                                width: 2,
                                height: 8,
                                bgcolor: (msg.senderId === user?._id || msg.sender === 'You') ? '#ffffff' : 'var(--primary-color, #ff4d86)'
                              }
                            })
                          }}
                        >
                          {/* Local floating hearts inside the card */}
                          <FloatingHearts
                            hearts={hearts}
                            msgId={msg.id || msg._id}
                            localId={msg.localId}
                            text={msg.text}
                            detectHeartKeyword={detectHeartKeyword}
                          />

                          {msg.type === 'deleted' || msg.deletedForEveryone ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, py: 0.5, pr: 1.5 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                                <Box component="span" sx={{ fontSize: '0.9rem', color: '#999', display: 'flex', alignItems: 'center', userSelect: 'none' }}>
                                  🚫
                                </Box>
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: 'text.secondary',
                                    fontStyle: 'italic',
                                    lineHeight: 1.4,
                                  }}
                                >
                                  {String(msg.senderId) === String(user?._id) || msg.sender === 'You'
                                    ? 'You deleted this message'
                                    : 'This message was deleted'}
                                </Typography>
                              </Box>
                              {/* {msg.originalText && (
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: isDarkTheme ? '#888' : '#777',
                                    textDecoration: 'line-through',
                                    fontStyle: 'italic',
                                    pl: 2.8,
                                    wordBreak: 'break-word'
                                  }}
                                >
                                  {msg.originalText}
                                </Typography>
                              )} */}
                            </Box>
                          ) : (
                            <>
                              {(msg.replyTo || msg.replyMetadata) && ['mood_reply', 'message_reply'].includes((msg.replyTo || msg.replyMetadata).type) && (
                                <Box
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const rep = msg.replyTo || msg.replyMetadata;
                                    if (rep) {
                                      scrollToMessage(rep.msgId, rep.originalContent, rep.timestamp);
                                    }
                                  }}
                                  sx={{
                                    bgcolor: (msg.senderId === user?._id || msg.sender === 'You')
                                      ? 'rgba(0, 0, 0, 0.16)'
                                      : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 92, 141, 0.08)'),
                                    borderLeft: (msg.senderId === user?._id || msg.sender === 'You')
                                      ? '4px solid #ffffff'
                                      : '4px solid var(--primary-color, #ff4d86)',
                                    borderRadius: '8px',
                                    p: 1,
                                    mb: 1,
                                    fontSize: '0.9em',
                                    cursor: 'pointer',
                                    userSelect: 'none',
                                    transition: 'background-color 0.2s ease',
                                    '&:hover': {
                                      bgcolor: (msg.senderId === user?._id || msg.sender === 'You')
                                        ? 'rgba(0, 0, 0, 0.22)'
                                        : 'rgba(255, 92, 141, 0.14)'
                                    },
                                    '&:active': {
                                      bgcolor: (msg.senderId === user?._id || msg.sender === 'You')
                                        ? 'rgba(0, 0, 0, 0.28)'
                                        : 'rgba(255, 92, 141, 0.2)'
                                    }
                                  }}
                                >
                                  <Typography variant="caption" sx={{ color: (msg.senderId === user?._id || msg.sender === 'You') ? '#ffffff' : 'var(--primary-color, #ff4d86)', fontWeight: 700 }}>
                                    {((msg.replyTo || msg.replyMetadata).type === 'message_reply')
                                      ? '💬 Replying to message'
                                      : (((msg.replyTo || msg.replyMetadata).originalType === 'emoji') ? '😊 Replying to emoji' : '💬 Replying to mood')}
                                  </Typography>
                                  <Typography sx={{ color: (msg.senderId === user?._id || msg.sender === 'You') ? 'rgba(255, 255, 255, 0.9)' : 'text.secondary', mt: 0.25, wordBreak: 'break-word' }}>
                                    {formatReplyContent((msg.replyTo || msg.replyMetadata).originalContent)}
                                  </Typography>
                                </Box>
                              )}

                              {msg.text && !msg.text.startsWith(REPLY_MARKER_START) && (
                                msg.text.startsWith('JUICY_GAME:') ? (
                                  <GameBubble
                                    msg={msg}
                                    userId={user?._id}
                                    username={user?.username}
                                    selectedUser={selectedUser}
                                    onSendGameMessage={handleGameMove}
                                    isDarkTheme={isDarkTheme}
                                    isLatest={latestGameMsgIds.has(String(msg.id || msg.localId || ''))}
                                    onOpenArena={(g) => {
                                      setActiveGameData(g);
                                      setGameArenaOpen(true);
                                    }}
                                    onAcceptGame={handleAcceptGame}
                                  />
                                ) : (
                                  <Typography
                                    variant="body1"
                                    sx={{
                                      color: msg.text === "Social media links are restricted"
                                        ? '#90a4ae' // Light Ash color
                                        : 'inherit', // Inherits correct light/dark color from parent Paper
                                      fontStyle: msg.text === "Social media links are restricted" ? 'italic' : 'normal',
                                      wordBreak: 'break-word',
                                      lineHeight: 1.4,
                                      whiteSpace: 'pre-wrap',
                                      userSelect: 'none',
                                      WebkitUserSelect: 'none',
                                      MozUserSelect: 'none',
                                      msUserSelect: 'none',
                                    }}
                                  >
                                    {msg.text}
                                  </Typography>
                                )
                              )}

                              {msg.image && (
                                <Box
                                  sx={{
                                    mt: msg.text ? 1 : 0,
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    maxWidth: msg.type === 'sticker'
                                      ? { xs: '100px', sm: '130px' }
                                      : { xs: '220px', sm: '260px' },
                                    maxHeight: msg.type === 'sticker' ? 'none' : '200px',
                                    background: 'transparent',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: msg.type === 'sticker' ? 'none' : '0 1px 2px rgba(0,0,0,0.1)'
                                  }}
                                >
                                  <img
                                    src={msg.image}
                                    alt={msg.type === 'sticker' ? 'sticker' : 'sent-img'}
                                    style={{
                                      width: '100%',
                                      height: msg.type === 'sticker' ? 'auto' : '200px',
                                      objectFit: msg.type === 'sticker' ? 'contain' : 'cover',
                                      display: 'block',
                                      cursor: msg.type === 'sticker' ? 'default' : 'pointer'
                                    }}
                                    onClick={msg.type === 'sticker' ? undefined : () => handleViewImage(msg)}
                                  />
                                </Box>
                              )}

                              {/* YouTube preview (thumbnail + link) */}
                              {msg.youtube && (
                                <Box
                                  sx={{
                                    mt: msg.text ? 1 : 0,
                                    borderRadius: 1,
                                    overflow: 'hidden',
                                    maxWidth: '100%',
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => {
                                    try { window.open(msg.youtube.url || `https://youtu.be/${msg.youtube.videoId}`, '_blank'); } catch (e) { console.warn(e); }
                                  }}
                                >
                                  <Box sx={{ position: 'relative', display: 'inline-block' }}>
                                    <img
                                      src={msg.youtube.thumbnail}
                                      alt="youtube-thumb"
                                      style={{ display: 'block', width: 320, maxWidth: '100%', height: 'auto', borderRadius: 8 }}
                                    />
                                    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                                      <PlayArrowIcon sx={{ fontSize: 56, color: 'rgba(255,255,255,0.9)' }} />
                                    </Box>
                                  </Box>
                                  <Typography variant="body2" sx={{ mt: 0.5, color: 'inherit', wordBreak: 'break-word' }}>
                                    {msg.youtube.url || (msg.youtube.videoId ? `https://youtu.be/${msg.youtube.videoId}` : 'YouTube video')}
                                  </Typography>
                                </Box>
                              )}

                              {(msg.opened) && (
                                <Box sx={{ mt: 1 }}>
                                  <Typography variant="caption" sx={{ color: '#888' }}>
                                    Opened
                                  </Typography>
                                </Box>
                              )}

                              {msg.document && (() => {
                                const isPdf = msg.document.toLowerCase().endsWith('.pdf');
                                const extension = msg.document.split('.').pop().toUpperCase() || 'FILE';
                                const isSent = String(msg.senderId) === String(user?._id) || msg.sender === 'You';

                                let sizeStr = '0.0 KB';
                                if (msg.documentData) {
                                  const base64Length = msg.documentData.length - (msg.documentData.indexOf(',') + 1);
                                  const sizeInBytes = (base64Length * 3) / 4;
                                  if (sizeInBytes > 1024 * 1024) {
                                    sizeStr = `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
                                  } else {
                                    sizeStr = `${(sizeInBytes / 1024).toFixed(0)} KB`;
                                  }
                                }

                                const downloadState = downloadingDocs[msg.id];
                                const isDownloading = downloadState?.active;
                                const progress = downloadState?.progress || 0;
                                const isCompleted = downloadState?.completed || isSent;

                                const handleCardClick = () => {
                                  if (isCompleted && msg.documentData) {
                                    setDocDialogFile({ name: msg.document, data: msg.documentData });
                                    setDocDialogOpen(true);
                                  }
                                };

                                return (
                                  <Box
                                    onClick={handleCardClick}
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      width: '100%',
                                      minWidth: { xs: 200, sm: 250 },
                                      maxWidth: 290,
                                      borderRadius: '8px',
                                      overflow: 'hidden',
                                      border: '1px solid rgba(0, 0, 0, 0.08)',
                                      bgcolor: isDarkTheme ? 'rgba(0, 0, 0, 0.2)' : (isSent ? '#d9fdd3' : '#ffffff'),
                                      mt: 1,
                                      p: 1.2,
                                      gap: 1.2,
                                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                      cursor: isCompleted ? 'pointer' : 'default',
                                      transition: 'opacity 0.2s',
                                      '&:hover': isCompleted ? { opacity: 0.95 } : {},
                                    }}
                                  >
                                    {/* Icon or Download Trigger */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                                      {!isCompleted && !isDownloading ? (
                                        <IconButton
                                          size="small"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            if (msg.documentData) {
                                              handleStartDownload(msg.id, msg.document, msg.documentData);
                                            }
                                          }}
                                          disabled={!msg.documentData}
                                          sx={{
                                            bgcolor: '#075E54',
                                            color: '#fff',
                                            '&:hover': { bgcolor: '#128C7E' },
                                            width: 36,
                                            height: 36,
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.15)'
                                          }}
                                        >
                                          <ArrowDownwardIcon sx={{ fontSize: 18 }} />
                                        </IconButton>
                                      ) : isDownloading ? (
                                        <IconButton
                                          size="small"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleCancelDownload(msg.id);
                                          }}
                                          sx={{
                                            width: 36,
                                            height: 36,
                                            bgcolor: 'rgba(0,0,0,0.05)',
                                            color: '#ff2d55',
                                            '&:hover': { bgcolor: 'rgba(255,45,85,0.1)' }
                                          }}
                                        >
                                          <CancelIcon sx={{ fontSize: 18 }} />
                                        </IconButton>
                                      ) : (
                                        <Box
                                          sx={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '6px',
                                            bgcolor: isPdf ? '#ff2d55' : '#128C7E',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#fff',
                                            fontWeight: 800,
                                            fontSize: '0.65rem',
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                          }}
                                        >
                                          {isPdf ? 'PDF' : extension.slice(0, 3)}
                                        </Box>
                                      )}
                                    </Box>

                                    {/* Filename and size info */}
                                    <Box
                                      sx={{
                                        flex: 1,
                                        minWidth: 0,
                                      }}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          fontWeight: 600,
                                          color: 'inherit',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                          fontSize: '0.85rem'
                                        }}
                                      >
                                        {msg.document}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          color: 'text.secondary',
                                          display: 'block',
                                          fontSize: '0.75rem',
                                          mt: 0.1
                                        }}
                                      >
                                        {isDownloading ? (
                                          <span style={{ color: '#075E54', fontWeight: 600 }}>Downloading... {progress}%</span>
                                        ) : (
                                          `${sizeStr} · ${extension}`
                                        )}
                                      </Typography>
                                    </Box>
                                  </Box>
                                );
                              })()}

                              {msg.contact && (
                                <Box sx={{ mt: 1 }}>
                                  <Typography variant="body2" sx={{ color: 'inherit' }}>📱 <strong>{msg.contact.name}</strong></Typography>
                                  <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.8 }}>{msg.contact.phone}</Typography>
                                </Box>
                              )}

                              {msg.audio && (
                                <VoiceMessagePlayer
                                  msg={msg}
                                  idx={idx}
                                  selectedUser={selectedUser}
                                  playingAudioIdx={playingAudioIdx}
                                  setPlayingAudioIdx={setPlayingAudioIdx}
                                  handleAudioMenuOpen={handleMessageMenuOpen}
                                />
                              )}
                            </>
                          )}

                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'flex-end',
                              gap: 0.5,
                              mt: 0.5,
                              ml: 'auto',
                              alignSelf: 'flex-end',
                            }}
                          >
                            {msg.edited && (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: (msg.senderId === user?._id || msg.sender === 'You')
                                    ? (msg.text?.startsWith('JUICY_GAME:')
                                        ? (isDarkTheme ? 'rgba(255, 255, 255, 0.75)' : 'rgba(0, 0, 0, 0.55)')
                                        : 'rgba(255, 255, 255, 0.75)')
                                    : (isDarkTheme ? '#8696a0' : (isChristmasTheme ? '#734B4B' : '#8e8e93')),
                                  fontSize: '0.65rem',
                                  mr: 0.5,
                                }}
                              >
                                edited
                              </Typography>
                            )}
                            <Typography
                              variant="caption"
                              sx={{
                                color: (msg.senderId === user?._id || msg.sender === 'You')
                                  ? (msg.text?.startsWith('JUICY_GAME:')
                                      ? (isDarkTheme ? 'rgba(255, 255, 255, 0.85)' : 'rgba(0, 0, 0, 0.65)')
                                      : (isChristmasTheme ? '#734B4B' : 'rgba(255, 255, 255, 0.85)'))
                                  : (isDarkTheme ? '#8696a0' : (isChristmasTheme ? '#734B4B' : '#8e8e93')),
                                fontSize: '0.7rem',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {msg.timestamp}
                            </Typography>
                            {(msg.senderId === user?._id || msg.sender === 'You') && (() => {
                              // Read receipts
                              const isTempId = msg.id && !/^[0-9a-fA-F]{24}$/.test(String(msg.id));
                              const isRead = msg.read === true;
                              const isDelivered = !isRead && (msg.delivered === true || (!isTempId && msg.delivered !== false));

                              const isJuicyGame = msg.text?.startsWith('JUICY_GAME:');
                              const tickColorSeen = '#34B7F1'; // WhatsApp Vibrant Sky Blue Tick
                              const tickColorDelivered = isChristmasTheme ? '#8B1E1E' : (isJuicyGame ? (isDarkTheme ? 'rgba(255, 255, 255, 0.75)' : 'rgba(0, 0, 0, 0.5)') : 'rgba(255, 255, 255, 0.75)');
                              const tickColorSent = isChristmasTheme ? '#8B1E1E' : (isJuicyGame ? (isDarkTheme ? 'rgba(255, 255, 255, 0.75)' : 'rgba(0, 0, 0, 0.5)') : 'rgba(255, 255, 255, 0.75)');

                              if (isRead) {
                                // Double ticks (seen - Bright WhatsApp Blue)
                                return (
                                  <Box
                                    component="span"
                                    sx={{ display: 'inline-flex', alignItems: 'center', ml: 0.3, flexShrink: 0 }}
                                    title="Read"
                                  >
                                    <svg width="18" height="11" viewBox="0 0 18 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 5.5L4.5 9L10 2" stroke={tickColorSeen} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M6 5.5L9.5 9L17 1" stroke={tickColorSeen} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  </Box>
                                );
                              } else if (isDelivered) {
                                // Double ticks (delivered, not yet read - Grey)
                                return (
                                  <Box
                                    component="span"
                                    sx={{ display: 'inline-flex', alignItems: 'center', ml: 0.3, flexShrink: 0 }}
                                    title="Delivered"
                                  >
                                    <svg width="18" height="11" viewBox="0 0 18 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 5.5L4.5 9L10 2" stroke={tickColorDelivered} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                      <path d="M6 5.5L9.5 9L17 1" stroke={tickColorDelivered} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  </Box>
                                );
                              } else {
                                // Single tick (sent, pending delivery - Grey)
                                return (
                                  <Box
                                    component="span"
                                    sx={{ display: 'inline-flex', alignItems: 'center', ml: 0.3, flexShrink: 0 }}
                                    title="Sent"
                                  >
                                    <svg width="12" height="11" viewBox="0 0 12 11" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M1 5.5L4.5 9L11 1" stroke={tickColorSent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  </Box>
                                );
                              }
                            })()}
                            {getTimeUntilExpiry && getTimeUntilExpiry(msg.timestamp) && (
                              <Typography variant="caption" sx={{ color: '#ff9800', fontSize: '0.65rem', ml: 0.5 }}>
                                {getTimeUntilExpiry(msg.timestamp)}
                              </Typography>
                            )}
                          </Box>

                          {/* Reactions Pill (WhatsApp Style) */}
                          {msg.reactions && msg.reactions.length > 0 && (
                            <Box
                              sx={{
                                position: 'absolute',
                                bottom: -10,
                                right: (msg.senderId === user._id || msg.sender === 'You') ? 16 : 'auto',
                                left: (msg.senderId === user._id || msg.sender === 'You') ? 'auto' : 16,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2px',
                                bgcolor: isDarkTheme ? '#2a222f' : '#ffffff',
                                border: isDarkTheme ? '1px solid rgba(255, 92, 141, 0.3)' : '1px solid rgba(255, 92, 141, 0.2)',
                                borderRadius: '14px',
                                px: '7px',
                                py: '2px',
                                boxShadow: '0 4px 12px rgba(255, 45, 108, 0.15)',
                                zIndex: 3,
                                cursor: 'pointer',
                                userSelect: 'none',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  transform: 'scale(1.08)',
                                  boxShadow: '0 6px 16px rgba(255, 45, 108, 0.25)'
                                }
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                const myReaction = msg.reactions.find(r => String(r.userId) === String(user?._id));
                                if (myReaction) {
                                  handleReactMessage(msg, myReaction.emoji);
                                } else {
                                  handleMessageMenuOpen(e, msg);
                                }
                              }}
                            >
                              {/* List unique emojis */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: '1px' }}>
                                {Array.from(new Set(msg.reactions.map(r => r.emoji))).slice(0, 3).map((emoji, i) => (
                                  <span key={i} style={{ fontSize: '0.85rem' }}>{emoji}</span>
                                ))}
                              </Box>
                              {/* Show count if more than 1 reaction */}
                              {msg.reactions.length > 1 && (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    color: 'text.secondary',
                                    pl: '2px'
                                  }}
                                >
                                  {msg.reactions.length}
                                </Typography>
                              )}
                            </Box>
                          )}
                        </Paper>
  );
};

export default MessageBubble;
