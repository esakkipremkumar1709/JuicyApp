import React from 'react';
import { Slide, Card, Avatar, Box, Typography, IconButton } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

const NotifBanner = ({
  showNotifBanner,
  handleNotifBannerClick,
  isDarkTheme,
  notifBannerData,
  setShowNotifBanner
}) => {
  return (
    <Slide direction="down" in={showNotifBanner} mountOnEnter unmountOnExit>
      <Card
        onClick={handleNotifBannerClick}
        sx={{
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%) !important',
          width: 'min(92vw, 420px)',
          zIndex: 9999,
          bgcolor: isDarkTheme ? '#1f2c34' : '#ffffff',
          color: isDarkTheme ? '#e9edef' : '#111b21',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
          p: 1.5,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.05)',
          transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          '&:hover': {
            transform: 'translateX(-50%) scale(1.02) !important',
            boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
          }
        }}
      >
        {/* Left Side: Avatar */}
        <Avatar
          src={notifBannerData?.avatar}
          sx={{
            width: 44,
            height: 44,
            border: '1.5px solid var(--primary-color, #25D366)'
          }}
        />

        {/* Center: Message Details */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.25 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 700,
                fontSize: '0.92rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {notifBannerData?.senderName}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: isDarkTheme ? '#8696a0' : '#667781',
                fontSize: '0.72rem',
                whiteSpace: 'nowrap',
                ml: 1
              }}
            >
              now
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: isDarkTheme ? '#d1d7db' : '#3b4a54',
              fontSize: '0.85rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              lineHeight: 1.3
            }}
          >
            {notifBannerData?.text}
          </Typography>
        </Box>

        {/* Right: Close Button & Green Dot */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,
            flexShrink: 0
          }}
        >
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: '#25D366',
            }}
          />
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setShowNotifBanner(false);
            }}
            sx={{
              color: isDarkTheme ? '#8696a0' : '#667781',
              p: 0.25,
              '&:hover': { bgcolor: 'rgba(0,0,0,0.05)' }
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Card>
    </Slide>
  );
};

export default NotifBanner;
