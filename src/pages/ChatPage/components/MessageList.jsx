import React from 'react';
import { Box, Typography } from '@mui/material';
import MessageBubble from './MessageBubble';
import { formatDate } from '../utils/timeFormat';

const MessageList = ({
  currentConversationMessages,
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
  handleReactMessage,
  setReplyMetadata
}) => {
  return (
    <>
                  {currentConversationMessages.map((msg, idx) => (
                    <React.Fragment key={msg.id || idx}>
                      {(() => {
                        const prev = currentConversationMessages[idx - 1];
                        const showDateSeparator = !prev || prev.date !== msg.date;
                        return showDateSeparator ? (
                          <Box sx={{ textAlign: 'center', mb: 2.5, mt: 2 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                color: isChristmasTheme ? '#8B1E1E' : (isDarkTheme ? '#e0c8d6' : '#8a6279'),
                                bgcolor: isChristmasTheme ? '#FAF3E6' : (isDarkTheme ? 'rgba(38, 28, 42, 0.75)' : 'rgba(255, 255, 255, 0.82)'),
                                backdropFilter: 'blur(10px)',
                                WebkitBackdropFilter: 'blur(10px)',
                                px: 2,
                                py: 0.5,
                                borderRadius: '12px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                boxShadow: isChristmasTheme ? '0 2px 8px rgba(0,0,0,0.25)' : '0 2px 8px rgba(255, 45, 108, 0.08)',
                                border: isChristmasTheme ? '1.5px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 92, 141, 0.2)' : '1px solid rgba(255, 92, 141, 0.15)'),
                                display: 'inline-block'
                              }}
                            >
                              {msg.date || formatDate(new Date(msg.timestamp || Date.now()))}
                            </Typography>
                          </Box>
                        ) : null;
                      })()}
                      <Box
                        className="message-swipe-container"
                        onTouchStart={(e) => {
                          const touch = e.touches[0];
                          e.currentTarget.dataset.startX = touch.clientX;
                          e.currentTarget.dataset.startY = touch.clientY;
                          e.currentTarget.dataset.isSwiping = 'false';
                        }}
                        onTouchMove={(e) => {
                          const startX = parseFloat(e.currentTarget.dataset.startX);
                          const startY = parseFloat(e.currentTarget.dataset.startY);
                          if (isNaN(startX) || isNaN(startY)) return;

                          const touch = e.touches[0];
                          const deltaX = touch.clientX - startX;
                          const deltaY = touch.clientY - startY;

                          if (e.currentTarget.dataset.isSwiping !== 'true') {
                            if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY)) {
                              e.currentTarget.dataset.isSwiping = 'true';
                            }
                          }

                          if (e.currentTarget.dataset.isSwiping === 'true') {
                            const paper = e.currentTarget.querySelector('.message-paper-swipe');
                            if (paper) {
                              const translateX = Math.max(0, Math.min(deltaX, 60));
                              paper.style.transform = `translateX(${translateX}px)`;
                            }
                          }
                        }}
                        onTouchEnd={(e) => {
                          const paper = e.currentTarget.querySelector('.message-paper-swipe');
                          if (e.currentTarget.dataset.isSwiping === 'true') {
                            const startX = parseFloat(e.currentTarget.dataset.startX);
                            const touch = e.changedTouches[0];
                            const deltaX = touch.clientX - startX;

                            if (deltaX > 40) {
                              const content = msg.text || (msg.image ? 'Photo' : 'Message');
                              const replyMetadataObj = {
                                type: 'message_reply',
                                originalContent: content,
                                originalType: msg.image ? 'image' : 'text',
                                msgId: msg.id || msg._id,
                                timestamp: msg.timestamp || Date.now()
                              };
                              setReplyMetadata(replyMetadataObj);

                              setTimeout(() => {
                                const inputElement = document.querySelector('input[placeholder="Type a message"]');
                                if (inputElement) inputElement.focus();
                              }, 100);
                            }
                          }

                          if (paper) {
                            paper.style.transition = 'transform 0.2s ease-out';
                            paper.style.transform = 'translateX(0px)';
                            setTimeout(() => {
                              if (paper) paper.style.transition = '';
                            }, 200);
                          }

                          e.currentTarget.dataset.startX = '';
                          e.currentTarget.dataset.startY = '';
                          e.currentTarget.dataset.isSwiping = 'false';
                        }}
                        sx={{
                          mb: (msg.reactions && msg.reactions.length > 0) ? 3.5 : 2,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: (msg.senderId === user?._id || msg.sender === 'You') ? 'flex-end' : 'flex-start',
                          pr: (msg.senderId === user?._id || msg.sender === 'You') ? 2 : 0,
                          pl: (msg.senderId === user?._id || msg.sender === 'You') ? 0 : 2,
                          overflow: 'visible',
                          userSelect: 'none',
                          WebkitUserSelect: 'none',
                          WebkitTouchCallout: 'none'
                        }}
                      >
                        <MessageBubble
                          msg={msg}
                          idx={idx}
                          user={user}
                          selectedUser={selectedUser}
                          isChristmasTheme={isChristmasTheme}
                          isDarkTheme={isDarkTheme}
                          hearts={hearts}
                          playingAudioIdx={playingAudioIdx}
                          setPlayingAudioIdx={setPlayingAudioIdx}
                          startLongPress={startLongPress}
                          cancelLongPress={cancelLongPress}
                          handleMessageMenuOpen={handleMessageMenuOpen}
                          isLongPressActive={isLongPressActive}
                          detectWishType={detectWishType}
                          triggerPopAnimation={triggerPopAnimation}
                          detectHeartKeyword={detectHeartKeyword}
                          triggerHeartAnimation={triggerHeartAnimation}
                          scrollToMessage={scrollToMessage}
                          latestGameMsgIds={latestGameMsgIds}
                          handleGameMove={handleGameMove}
                          setActiveGameData={setActiveGameData}
                          setGameArenaOpen={setGameArenaOpen}
                          handleAcceptGame={handleAcceptGame}
                          handleViewImage={handleViewImage}
                          setDocDialogFile={setDocDialogFile}
                          setDocDialogOpen={setDocDialogOpen}
                          downloadingDocs={downloadingDocs}
                          handleStartDownload={handleStartDownload}
                          handleCancelDownload={handleCancelDownload}
                          handleReactMessage={handleReactMessage}
                        />
                      </Box>
                    </React.Fragment>
                  ))}
    </>
  );
};

export default MessageList;
