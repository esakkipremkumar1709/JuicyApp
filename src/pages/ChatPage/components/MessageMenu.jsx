import React from 'react';
import { Menu, MenuItem, Box } from '@mui/material';

const MessageMenu = ({
  messageMenuAnchor,
  handleMessageMenuClose,
  selectedMenuMessage,
  handleReactMessage,
  handleCopyMessage,
  setReplyMetadata,
  handleForwardMessage,
  handleEditClick,
  handleDeleteForMe,
  handleDeleteForEveryone,
  isBotChat = false
}) => {
  return (
    <Menu
      anchorEl={messageMenuAnchor}
      open={Boolean(messageMenuAnchor)}
      onClose={handleMessageMenuClose}
      disableRestoreFocus
      keepMounted={false}
      PaperProps={{
        sx: {
          bgcolor: 'var(--surface-color, #fff)',
          color: 'var(--text-color, #000)',
          mt: 0.5,
          borderRadius: 2,
          boxShadow: '0 4px 20px rgba(0,0,0,0.14)',
          minWidth: isBotChat ? 130 : 200,
          overflow: 'hidden',
          '& .MuiMenuItem-root': {
            fontSize: '0.9rem',
            fontWeight: 500,
            py: 1.2,
            px: 2.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            transition: 'all 0.15s ease',
            userSelect: 'none',
            '&:hover': {
              bgcolor: 'rgba(240, 98, 146, 0.07)'
            }
          }
        }
      }}
    >
      {/* Emoji Reactions Row */}
      {!isBotChat && (
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-around',
          px: 1.5,
          py: 1,
          borderBottom: '1px solid rgba(0,0,0,0.08)'
        }}>
          {['❤️','😂','😮','😢','👍','🙏'].map((emoji) => (
            <Box
              key={emoji}
              onClick={() => selectedMenuMessage && handleReactMessage(selectedMenuMessage, emoji)}
              sx={{
                fontSize: '1.5rem',
                cursor: 'pointer',
                borderRadius: '50%',
                p: 0.5,
                transition: 'transform 0.15s ease',
                '&:hover': { transform: 'scale(1.3)' }
              }}
            >
              {emoji}
            </Box>
          ))}
        </Box>
      )}

      {/* Copy */}
      <MenuItem onClick={handleCopyMessage}>
        <Box component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>📋</Box>
        Copy
      </MenuItem>

      {!isBotChat && [
          /* Reply */
          <MenuItem key="reply" onClick={() => {
            if (selectedMenuMessage) {
              const content = selectedMenuMessage.text || (selectedMenuMessage.image ? 'Photo' : 'Message');
              const replyMetadataObj = {
                type: 'message_reply',
                originalContent: content,
                originalType: selectedMenuMessage.image ? 'image' : 'text',
                msgId: selectedMenuMessage.id || selectedMenuMessage._id,
                timestamp: selectedMenuMessage.timestamp || Date.now()
              };
              setReplyMetadata(replyMetadataObj);
              setTimeout(() => {
                const inputElement = document.querySelector('input[placeholder="Type..."]');
                if (inputElement) inputElement.focus();
              }, 100);
            }
            handleMessageMenuClose();
          }}>
            <Box component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>↩️</Box>
            Reply
          </MenuItem>,

          /* Forward */
          <MenuItem key="forward" onClick={handleForwardMessage}>
            <Box component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>↪️</Box>
            Forward
          </MenuItem>,

          /* Edit */
          <MenuItem key="edit" onClick={handleEditClick}>
            <Box component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>✏️</Box>
            Edit
          </MenuItem>,

          /* Delete for Me */
          <MenuItem key="delete-me" onClick={handleDeleteForMe} sx={{ color: 'error.main' }}>
            <Box component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>🗑️</Box>
            Delete for Me
          </MenuItem>,

          /* Delete for Everyone */
          <MenuItem key="delete-everyone" onClick={handleDeleteForEveryone} sx={{ color: 'error.main' }}>
            <Box component="span" sx={{ fontSize: '1.1rem', lineHeight: 1 }}>❌</Box>
            Delete for Everyone
          </MenuItem>
      ]}
    </Menu>
  );
};

export default MessageMenu;
