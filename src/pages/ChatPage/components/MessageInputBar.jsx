import React from 'react';
import { Box, Typography, IconButton, TextField, Paper } from '@mui/material';
import {
  AttachFile as AttachFileIcon,
  InsertEmoticon as InsertEmoticonIcon,
  Send as SendIcon,
  Mic as MicIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import Picker from '@emoji-mart/react';
import data from '@emoji-mart/data';
import { VoiceMessageRecorder } from '../../../VoiceMessage';
import PenTypingIndicator from '../../../Type';
import { generateUniqueId } from '../../../utils/uniqueIdGenerator';
import { formatTime, formatDate } from '../utils/timeFormat';
import AttachMenu from './AttachMenu';
import JerryBubble from './JerryBubble';
import GameBall from './GameBall';
import JerryPanel from './JerryPanel';

const MessageInputBar = ({
  inputRef,
  isMobile,
  isKeyboardOpen,
  isDarkTheme,
  isChristmasTheme,
  blockedUsers,
  selectedUser,
  setUserToUnblock,
  setUnblockConfirmOpen,
  replyMetadata,
  setReplyMetadata,
  formatReplyContent,
  otherTyping,
  isRecording,
  setIsRecording,
  recordingPreviewUrl,
  setRecordingPreviewUrl,
  setGameSelectorOpen,
  hideGameBall,
  juicyGameImg,
  showAttachMenu,
  setShowAttachMenu,
  attachMenuRef,
  fileInputRef,
  handleCaptureClick,
  setShowStickerDialog,
  setDoodleMode,
  messageInputRef,
  message,
  handleTyping,
  handleKeyPress,
  setShowJerryBubble,
  setShowEmojiPicker,
  messagesContainerRef,
  showEmojiPicker,
  emojiPickerRef,
  setMessage,
  showJerryBubble,
  messages,
  user,
  showJerryPanel,
  setShowJerryPanel,
  fetchJerrySuggestions,
  onGameBallPointerDown,
  onGameBallPointerMove,
  onGameBallPointerUp,
  onGameBallPointerCancel,
  gameBallPos,
  gameBallMoved,
  gameBallDragRef,
  handleSendMessage,
  handleMicClick,
  socket,
  moveChatToTop,
  setMessages,
  handleFileSelect,
  jerryPanelRef,
  jerryBotGif,
  jerryLoading,
  jerrySuggestions
}) => {
  return (
              <Box
                ref={inputRef}
                className={`chat-input-bar-container${isKeyboardOpen ? ' keyboard-open' : ''}`}
                sx={{
                  p: 0,
                  borderTop: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                  bgcolor: 'transparent',
                  position: isMobile ? 'relative !important' : 'relative',
                  bottom: 'auto !important',
                  left: 'auto !important',
                  right: 'auto !important',
                  width: '100%',
                  zIndex: 1100,
                  boxShadow: 'none',
                  flexShrink: 0,
                  pb: isMobile
                    ? (isKeyboardOpen ? '8px !important' : 'calc(env(safe-area-inset-bottom, 0px) + 8px) !important')
                    : '8px !important'
                }}
              >
                {/* Typing Indicator above type field */}
                {otherTyping && (
                  <Box sx={{ px: 2, pt: 1.5, pb: 0.5, display: 'flex', alignItems: 'center' }}>
                    <PenTypingIndicator userName={selectedUser?.name || selectedUser?.username} />
                  </Box>
                )}
                {/* Reply Badge (when active, show above input) */}
                {replyMetadata && (
                  <Paper
                    sx={{
                      p: 1.25,
                      bgcolor: isDarkTheme ? 'rgba(38, 28, 42, 0.92)' : 'rgba(255, 240, 246, 0.95)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      borderRadius: '16px',
                      border: isDarkTheme ? '1px solid rgba(255, 92, 141, 0.25)' : '1px solid rgba(255, 92, 141, 0.2)',
                      borderLeft: '4px solid var(--primary-color, #ff2d6c)',
                      boxShadow: '0 4px 14px var(--primary-color-alpha, rgba(255, 45, 108, 0.1))',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      mx: 1.5,
                      mt: 1
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="caption" sx={{ color: 'var(--primary-color, #ff2d6c)', fontWeight: 700, fontSize: '0.75rem' }}>
                        Replying to
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: isDarkTheme ? '#e0c8d6' : '#333', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {formatReplyContent(replyMetadata.originalContent)}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={() => setReplyMetadata(null)}
                      sx={{
                        bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : '#ffffff',
                        border: '1px solid rgba(255, 92, 141, 0.2)',
                        flexShrink: 0,
                        p: 0.5,
                        '&:hover': { bgcolor: 'rgba(255, 77, 134, 0.1)' }
                      }}
                    >
                      <CloseIcon sx={{ fontSize: 16, color: 'var(--text-color, #000)' }} />
                    </IconButton>
                  </Paper>
                )}

                {/* Single Merged Row: + icon, type bar, mic/send button (OR recording state) */}
                {selectedUser && blockedUsers.includes(selectedUser._id) ? (
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    py: 1.5,
                    px: 3,
                    bgcolor: isDarkTheme ? 'rgba(255, 145, 0, 0.12)' : 'rgba(255, 145, 0, 0.08)',
                    borderRadius: '20px',
                    mx: 1.5,
                    my: 1,
                    border: '1px solid rgba(255, 145, 0, 0.25)',
                    width: 'calc(100% - 24px)',
                    boxSizing: 'border-box'
                  }}>
                    <Typography sx={{ color: '#ff9100', fontWeight: 600, fontSize: '0.9rem', textAlign: 'center' }}>
                      You blocked this contact.{' '}
                      <span
                        style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 700 }}
                        onClick={() => {
                          setUserToUnblock(selectedUser);
                          setUnblockConfirmOpen(true);
                        }}
                      >
                        Tap to unblock.
                      </span>
                    </Typography>
                  </Box>
                ) : !isRecording && !recordingPreviewUrl ? (
                  <Box sx={{
                    position: 'relative',
                    display: 'flex',
                    gap: 1.25,
                    alignItems: 'center',
                    px: { xs: 1.25, sm: 2 },
                    py: 1,
                    bgcolor: 'transparent',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}>
                    {/* Input Pill */}
                    <Box
                      onClick={() => setShowJerryBubble(true)}
                      sx={{
                      display: 'flex',
                      alignItems: 'center',
                      flex: 1,
                      bgcolor: isChristmasTheme ? '#FAF3E6' : (isDarkTheme ? 'rgba(30, 24, 34, 0.9)' : 'rgba(255, 255, 255, 0.92)'),
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      borderRadius: '28px',
                      px: 1,
                      py: 0.5,
                      border: isChristmasTheme ? '1.5px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 92, 141, 0.25)' : '1.5px solid rgba(255, 92, 141, 0.2)'),
                      boxShadow: isChristmasTheme ? '0 4px 14px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.9)' : (isDarkTheme ? '0 4px 18px rgba(0, 0, 0, 0.3)' : '0 6px 20px rgba(255, 45, 108, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9)'),
                      position: 'relative',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                      '&:focus-within': {
                        borderColor: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff2d6c)',
                        boxShadow: isChristmasTheme ? '0 8px 24px rgba(139, 30, 30, 0.2)' : '0 8px 24px var(--primary-color-glow, rgba(255, 45, 108, 0.16))',
                      }
                    }}>
                      {/* Attach button */}
                      {!selectedUser.isBot && (
                        <IconButton
                          id="attach-menu-button"
                          onClick={() => {
                            setShowAttachMenu(!showAttachMenu);
                            setShowEmojiPicker(false);
                          }}
                          sx={{
                            color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff2d6c)',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              bgcolor: isChristmasTheme ? 'rgba(168, 24, 24, 0.1)' : 'rgba(255, 77, 134, 0.12)',
                              transform: 'scale(1.08)'
                            },
                            flexShrink: 0,
                            p: 0.75,
                          }}
                        >
                          <AttachFileIcon sx={{ fontSize: 24, transform: 'rotate(45deg)' }} />
                        </IconButton>
                      )}

                      <AttachMenu
                        showAttachMenu={showAttachMenu}
                        attachMenuRef={attachMenuRef}
                        isChristmasTheme={isChristmasTheme}
                        isDarkTheme={isDarkTheme}
                        fileInputRef={fileInputRef}
                        setShowAttachMenu={setShowAttachMenu}
                        handleCaptureClick={handleCaptureClick}
                        setShowStickerDialog={setShowStickerDialog}
                        setDoodleMode={setDoodleMode}
                      />

                      {/* Text input */}
                      <TextField
                        inputRef={messageInputRef}
                        value={message}
                        onChange={handleTyping}
                        onKeyPress={handleKeyPress}
                        onClick={() => {
                          setShowJerryBubble(true);
                        }}
                        onFocus={() => {
                          setShowJerryBubble(true);
                          setShowEmojiPicker(false);
                          setShowAttachMenu(false);
                          setTimeout(() => {
                            if (messagesContainerRef.current) {
                              messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
                            }
                          }, 150);
                        }}
                        placeholder="Type something"
                        multiline
                        maxRows={6}
                        variant="standard"
                        fullWidth
                        InputProps={{
                          disableUnderline: true,
                          sx: {
                            px: 1,
                            fontSize: isMobile ? '16px' : '0.95rem',
                            color: 'var(--text-color, #000)',
                            '& textarea': {
                              padding: '4px 0',
                              fontSize: isMobile ? '16px' : '0.95rem',
                            }
                          }
                        }}
                        sx={{
                          flex: 1,
                          mx: 0.5
                        }}
                      />

                      {/* Emoji button */}
                      <IconButton
                        id="emoji-picker-button"
                        onClick={() => {
                          setShowEmojiPicker((prev) => !prev);
                          setShowAttachMenu(false);
                        }}
                        sx={{
                          color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff2d6c)',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            bgcolor: isChristmasTheme ? 'rgba(168, 24, 24, 0.1)' : 'rgba(255, 77, 134, 0.12)',
                            transform: 'scale(1.08)'
                          },
                          flexShrink: 0,
                          p: 0.75,
                        }}
                      >
                        <InsertEmoticonIcon sx={{ fontSize: 24 }} />
                      </IconButton>

                    </Box>

                    {showEmojiPicker && (
                      <Box
                        ref={emojiPickerRef}
                        sx={{
                          position: 'absolute',
                          bottom: '100%',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          right: 'auto',
                          zIndex: 2000,
                          width: 'min(calc(100vw - 24px), 350px)',
                          bgcolor: 'transparent',
                          borderRadius: 2,
                          boxShadow: 3,
                          overflow: 'hidden',
                          mb: 1.5
                        }}>
                        <Picker
                          data={data}
                          onEmojiSelect={(emoji) => {
                            setMessage((prev) => prev + emoji.native);
                          }}
                          theme="light"
                          maxFrequentRows={2}
                        />
                      </Box>
                    )}

                    {/* ── Jerry Bot Assist Bubble ─────────────────────────── */}
                    <JerryBubble
                      showJerryBubble={showJerryBubble}
                      selectedUser={selectedUser}
                      messages={messages}
                      user={user}
                      showJerryPanel={showJerryPanel}
                      setShowJerryPanel={setShowJerryPanel}
                      fetchJerrySuggestions={fetchJerrySuggestions}
                      isDarkTheme={isDarkTheme}
                      jerryBotGif={jerryBotGif}
                    />
                    {/* ── End Jerry Bot Bubble ─────────────────────────────── */}

                    {/* Action Button Area (Voice / Send) with Game Assistive Ball on Top */}
                    <Box sx={{
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flexShrink: 0
                    }}>
                      {/* 🎮 Game Assistive Ball (Positioned directly on top of Voice icon, draggable) */}
                      <GameBall
                        selectedUser={selectedUser}
                        onGameBallPointerDown={onGameBallPointerDown}
                        onGameBallPointerMove={onGameBallPointerMove}
                        onGameBallPointerUp={onGameBallPointerUp}
                        onGameBallPointerCancel={onGameBallPointerCancel}
                        gameBallDragRef={gameBallDragRef}
                        gameBallMoved={gameBallMoved}
                        setGameSelectorOpen={setGameSelectorOpen}
                        gameBallPos={gameBallPos}
                        juicyGameImg={juicyGameImg}
                        hideGameBall={hideGameBall}
                      />

                      {/* Circular Action Button */}
                      {message.trim() || selectedUser.isBot ? (
                        <IconButton
                          onClick={handleSendMessage}
                          disabled={!message.trim()}
                          sx={{
                            background: isChristmasTheme
                              ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                              : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%)) !important',
                            color: isChristmasTheme ? '#8B1E1E !important' : '#ffffff !important',
                            border: isChristmasTheme ? '2px solid #8B1E1E !important' : 'none',
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            flexShrink: 0,
                            boxShadow: isChristmasTheme
                              ? '0 4px 14px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255, 255, 255, 0.75)'
                              : '0 8px 20px var(--primary-color-glow, rgba(255, 45, 108, 0.35)), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                            '&:hover': {
                              transform: 'translateY(-2px) scale(1.05)',
                              boxShadow: '0 12px 26px var(--primary-color-glow, rgba(255, 45, 108, 0.45))',
                            },
                            '&:active': {
                              transform: 'scale(0.92)',
                            },
                            '&.Mui-disabled': {
                              background: isDarkTheme ? 'rgba(255, 255, 255, 0.12) !important' : 'rgba(0, 0, 0, 0.12) !important',
                              color: isDarkTheme ? 'rgba(255, 255, 255, 0.35) !important' : 'rgba(0, 0, 0, 0.25) !important',
                              boxShadow: 'none',
                            },
                          }}
                        >
                          <SendIcon sx={{ fontSize: 22 }} />
                        </IconButton>
                      ) : (
                        <IconButton
                          onClick={handleMicClick}
                          sx={{
                            background: isChristmasTheme
                              ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                              : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%)) !important',
                            color: isChristmasTheme ? '#8B1E1E !important' : '#ffffff !important',
                            border: isChristmasTheme ? '2px solid #8B1E1E !important' : 'none',
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            flexShrink: 0,
                            boxShadow: isChristmasTheme
                              ? '0 4px 14px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255, 255, 255, 0.75)'
                              : '0 8px 20px rgba(255, 45, 108, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                            transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                            '&:hover': {
                              transform: 'translateY(-2px) scale(1.05)',
                              boxShadow: isChristmasTheme ? '0 12px 26px rgba(139,30,30,0.5)' : '0 12px 26px rgba(255, 45, 108, 0.45)',
                            },
                            '&:active': {
                              transform: 'scale(0.92)',
                            },
                          }}
                        >
                          <MicIcon sx={{ fontSize: 22 }} />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                ) : (
                  <VoiceMessageRecorder
                    isRecording={isRecording}
                    setIsRecording={setIsRecording}
                    recordingPreviewUrl={recordingPreviewUrl}
                    setRecordingPreviewUrl={setRecordingPreviewUrl}
                    onSendAudio={(base64Audio) => {
                      if (selectedUser && socket && user) {
                        const newMessage = {
                          id: generateUniqueId(),
                          senderId: user._id,
                          senderUsername: user.username,
                          receiverId: selectedUser._id,
                          receiverUsername: selectedUser.username,
                          roomId: [user._id, selectedUser._id].sort().join('-'),
                          audio: base64Audio,
                          timestamp: formatTime(new Date()),
                          date: formatDate(new Date()),
                        };
                        socket.emit('send_message', newMessage);
                        moveChatToTop(selectedUser._id);

                        setMessages(prev => {
                          const updated = { ...prev };
                          if (!updated[selectedUser._id]) updated[selectedUser._id] = [];
                          updated[selectedUser._id].push({
                            id: newMessage.id,
                            sender: 'You',
                            audio: base64Audio,
                            timestamp: newMessage.timestamp,
                            date: newMessage.date,
                            createdAt: new Date().toISOString(),
                          });
                          return updated;
                        });
                      }
                    }}
                  />
                )}

                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleFileSelect}
                />

              {/* ── Jerry Bot Reply Suggestions Panel (fixed, never clipped) ── */}
              <JerryPanel
                showJerryPanel={showJerryPanel}
                selectedUser={selectedUser}
                messages={messages}
                user={user}
                jerryPanelRef={jerryPanelRef}
                isMobile={isMobile}
                isDarkTheme={isDarkTheme}
                jerryBotGif={jerryBotGif}
                setShowJerryPanel={setShowJerryPanel}
                jerryLoading={jerryLoading}
                jerrySuggestions={jerrySuggestions}
                handleSendMessage={handleSendMessage}
                setShowJerryBubble={setShowJerryBubble}
              />
              {/* ── End Jerry Bot Panel ─────────────────────────────────────── */}

            </Box>
  );
};

export default MessageInputBar;