import React from 'react';
import { Box } from '@mui/material';
import ChatList from '../../../ChatList';

const ChatListColumn = ({
  isMobile,
  bottomNav,
  selectedUser,
  sidebarWidth,
  isDarkTheme,
  searchTerm,
  setSearchTerm,
  user,
  dbFriends,
  lockedSet,
  blockedUsers = [],
  deletedUserIds = [],
  hiddenChatIds = [],
  onlineUserIds,
  socket,
  handleSelectUser,
  setReplyMetadata,
  setMessage,
  filteredMembers,
  sortedMembers,
  setQuickProfileUser,
  formatLastSeen,
  lastSeenTimes,
  messages,
  unread,
  setShowGestureOverlay,
  setContactSyncDialogOpen,
  showFinder,
  setShowFinder,
  handleDeleteChats,
  setSignOutDialogOpen,
  showCatalog,
  showUserGuide,
  isChristmasTheme
}) => {
  if (!(!isMobile || (bottomNav === 0 && !selectedUser))) {
    return null;
  }

  return (
            <Box
              sx={{
                width: isMobile ? '100%' : `${sidebarWidth}px`,
                minWidth: isMobile ? '100%' : `${sidebarWidth}px`,
                maxWidth: isMobile ? '100%' : `${sidebarWidth}px`,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'var(--surface-color, #fff)',
                borderRight: isMobile ? 'none' : (isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1dcdc'),
                overflow: 'hidden'
              }}
            >
              {isMobile ? (
                <ChatList
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  user={user}
                  dbFriends={dbFriends}
                  lockedSet={lockedSet}
                  blockedUsers={blockedUsers}
                  deletedUserIds={deletedUserIds}
                  hiddenChatIds={hiddenChatIds}
                  onlineUserIds={onlineUserIds}
                  socket={socket}
                  handleSelectUser={handleSelectUser}
                  setReplyMetadata={setReplyMetadata}
                  setMessage={setMessage}
                  isMobile={true}
                  filteredMembers={filteredMembers}
                  sortedMembers={sortedMembers}
                  setQuickProfileUser={setQuickProfileUser}
                  formatLastSeen={formatLastSeen}
                  lastSeenTimes={lastSeenTimes}
                  messages={messages}
                  unread={unread}
                  setShowGestureOverlay={setShowGestureOverlay}
                  setContactSyncDialogOpen={setContactSyncDialogOpen}
                  bottomNav={bottomNav}
                  showChatList={true}
                  selectedUser={selectedUser}
                  showFinder={showFinder}
                  setShowFinder={setShowFinder}
                  handleDeleteChats={handleDeleteChats}
                  onSignOut={() => setSignOutDialogOpen(true)}
                  hideJerryBot={showCatalog || showUserGuide}
                  isChristmasTheme={isChristmasTheme}
                />
              ) : (
                // Desktop always displays ChatList in this column
                <ChatList
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  user={user}
                  dbFriends={dbFriends}
                  lockedSet={lockedSet}
                  blockedUsers={blockedUsers}
                  deletedUserIds={deletedUserIds}
                  hiddenChatIds={hiddenChatIds}
                  onlineUserIds={onlineUserIds}
                  socket={socket}
                  handleSelectUser={handleSelectUser}
                  setReplyMetadata={setReplyMetadata}
                  setMessage={setMessage}
                  isMobile={false}
                  filteredMembers={filteredMembers}
                  sortedMembers={sortedMembers}
                  setQuickProfileUser={setQuickProfileUser}
                  formatLastSeen={formatLastSeen}
                  lastSeenTimes={lastSeenTimes}
                  messages={messages}
                  unread={unread}
                  setShowGestureOverlay={setShowGestureOverlay}
                  setContactSyncDialogOpen={setContactSyncDialogOpen}
                  bottomNav={bottomNav}
                  showChatList={true}
                  selectedUser={selectedUser}
                  showFinder={showFinder}
                  setShowFinder={setShowFinder}
                  handleDeleteChats={handleDeleteChats}
                  onSignOut={() => setSignOutDialogOpen(true)}
                  hideJerryBot={showCatalog || showUserGuide}
                  isChristmasTheme={isChristmasTheme}
                />
              )}
            </Box>
  );
};

export default ChatListColumn;
