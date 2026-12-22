import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button
} from '@mui/material';

const SignOutDialog = ({
  signOutDialogOpen,
  setSignOutDialogOpen,
  user,
  socket,
  navigate
}) => {
  return (
    <Dialog
      open={signOutDialogOpen}
      onClose={() => setSignOutDialogOpen(false)}
      maxWidth="xs"
      fullWidth
      BackdropProps={{ style: { backgroundColor: 'rgba(0,0,0,0.5)' } }}
      PaperProps={{ sx: { backgroundColor: 'var(--surface-color, #ffffff)', color: 'var(--text-color, #000)', borderRadius: 2, boxShadow: '0 8px 24px rgba(0,0,0,0.16)' } }}
    >
      <DialogTitle sx={{ color: 'var(--primary-color)', fontWeight: 700 }}>Sign Out</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 1, color: 'var(--text-color, #000)' }}>Are you sure you want to sign out? You will be returned to the sign-in screen.</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button key="cancel-btn" onClick={() => setSignOutDialogOpen(false)} variant="outlined" sx={{ textTransform: 'none', borderRadius: 2, borderColor: 'var(--primary-color)', color: 'var(--primary-color)' }}>Cancel</Button>
        <Button key="signout-btn" onClick={async () => {
          setSignOutDialogOpen(false);
          const currentUserId = user?._id || localStorage.getItem('userId');

          // 1. Clear native AudioRoute session
          if (typeof window !== 'undefined' && window.Capacitor) {
            const { AudioRoute } = window.Capacitor.Plugins || {};
            if (AudioRoute && typeof AudioRoute.clearSession === 'function') {
              try {
                await AudioRoute.clearSession();
              } catch (err) {
                console.warn('Native clearSession error:', err);
              }
            }
          }

          // 2. Disconnect socket session immediately
          if (socket) {
            try {
              if (currentUserId) socket.emit('logout', { userId: currentUserId });
              socket.disconnect();
            } catch (e) {
              console.warn('Socket disconnect error:', e);
            }
          }

          // 3. Clear all user localstorage & localmemory (sessionStorage)
          try {
            const savedTheme = localStorage.getItem('appTheme');
            const xmasMigrated = localStorage.getItem('juicy_xmas_2026_default_applied');
            localStorage.clear();
            if (savedTheme) {
              localStorage.setItem('appTheme', savedTheme);
            }
            if (xmasMigrated) {
              localStorage.setItem('juicy_xmas_2026_default_applied', xmasMigrated);
            }
          } catch (e) {
            console.warn('LocalStorage clear error:', e);
          }

          try {
            sessionStorage.clear();
          } catch (e) { }

          // 4. Dispatch logout events
          try {
            window.dispatchEvent(new CustomEvent('juicy_user_logged_out', { detail: { userId: currentUserId } }));
            window.dispatchEvent(new Event('storage'));
          } catch (e) { }

          // 5. Instantly navigate to SignInPage
          navigate('/signin', { replace: true });
          setTimeout(() => {
            if (window.location.pathname !== '/signin') {
              window.location.replace('/signin');
            }
          }, 150);
        }} variant="contained" sx={{ bgcolor: '#d32f2f', color: '#ffffff', textTransform: 'none', borderRadius: 2, '&:hover': { bgcolor: '#b71c1c' } }}>Yes, Sign Out</Button>
      </DialogActions>
    </Dialog>
  );
};

export default SignOutDialog;
