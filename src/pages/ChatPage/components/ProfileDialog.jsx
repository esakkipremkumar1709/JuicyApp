import React from 'react';
import { Dialog, Box, Avatar, Typography, Button } from '@mui/material';

const ProfileDialog = ({
  profileDialogOpen,
  setProfileDialogOpen,
  profileDialogUser,
  getProfileSrc
}) => {
  return (
      <Dialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        sx={{
          bgcolor: 'var(--surface-color, #fff)',
          color: 'var(--text-color, #000)',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
          <Avatar
            src={getProfileSrc(profileDialogUser)}
            sx={{
              width: 100, height: 100, mb: 2, bgcolor: 'var(--primary-color, #f8bbd0)',
              border: '3px solid var(--primary-color, #ec407a)', fontSize: 40,
              '& .MuiAvatar-img': (profileDialogUser?.isBot || profileDialogUser?._id === 'lovebot') ? {
                objectPosition: 'center 35%',
                transform: 'scale(1.25)'
              } : {}
            }}
          />
          {profileDialogUser?.about && (
            <Box sx={{
              bgcolor: 'var(--background-color, #fff0f4)',
              borderRadius: 2, p: 2, width: '100%', mb: 2
            }}>
              <Typography fontWeight={500} sx={{ mb: 1, color: 'var(--text-color, #000)' }}>About</Typography>
              <Typography fontSize={14} sx={{ color: 'var(--text-color, #000)' }}>{profileDialogUser.about}</Typography>
            </Box>
          )}
          <Button
            onClick={() => setProfileDialogOpen(false)}
            sx={{
              mt: 2,
              color: 'var(--primary-color, #ec407a)',
              background: 'var(--surface-color, #fff)',
              borderRadius: 2,
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: 1,
              border: '1px solid var(--primary-color, #ec407a)',
              '&:hover': {
                background: 'var(--background-color, #ffe4ec)',
                borderColor: 'var(--primary-color, #d81b60)'
              }
            }}
            fullWidth
          >
            Close
          </Button>
        </Box>
      </Dialog>
  );
};

export default ProfileDialog;
