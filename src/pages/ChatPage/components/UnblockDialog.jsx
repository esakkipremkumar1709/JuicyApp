import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { removeBlockedUserLocally } from '../../../db/offlineDb';

const UnblockDialog = ({
  unblockConfirmOpen,
  setUnblockConfirmOpen,
  userToUnblock,
  user,
  setBlockedUsers,
  API_BASE_URL,
  toast
}) => {
  return (
    <Dialog
      open={unblockConfirmOpen}
      onClose={() => setUnblockConfirmOpen(false)}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          bgcolor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
        },
      }}
    >
      <DialogTitle sx={{ pt: 3, px: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '12px',
              bgcolor: 'rgba(76, 175, 80, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckIcon sx={{ color: '#4caf50' }} />
          </Box>
          <Typography fontWeight={700} sx={{ color: '#1a1a2e', fontSize: '1.1rem' }}>
            Unblock Contact
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ px: 3 }}>
        <Typography sx={{ color: '#666', fontSize: '0.9rem', lineHeight: 1.6 }}>
          Are you sure you want to unblock <Box component="span" sx={{ fontWeight: 700, color: '#ec407a' }}>{userToUnblock?.username || userToUnblock?.name}</Box>?
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button
          onClick={() => setUnblockConfirmOpen(false)}
          sx={{
            color: '#888',
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
          }}
        >
          Cancel
        </Button>
        <Button
          onClick={async () => {
            if (userToUnblock) {
              try {
                await fetch(`${API_BASE_URL}/api/user/${user._id}/unblock`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ unblockUserId: userToUnblock._id }),
                });
                setBlockedUsers(prev => prev.filter(id => String(id) !== String(userToUnblock._id)));
                removeBlockedUserLocally(user._id, userToUnblock._id).catch(() => {});
                try {
                  window.dispatchEvent(new CustomEvent('juicy_blocked_updated'));
                } catch (err) { }
                setUnblockConfirmOpen(false);
                toast.success("User unblocked successfully");
              } catch (e) {
                toast.error("Failed to unblock user");
              }
            }
          }}
          variant="contained"
          color="success"
          sx={{
            borderRadius: '12px',
            textTransform: 'none',
            fontWeight: 600,
            px: 3,
            bgcolor: '#4caf50',
            color: '#fff',
            boxShadow: '0 4px 16px rgba(76, 175, 80, 0.3)',
            '&:hover': {
              bgcolor: '#45a049',
            },
          }}
        >
          Unblock
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UnblockDialog;
