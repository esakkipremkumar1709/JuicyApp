import React from 'react';
import { Box, IconButton, Badge, Avatar } from '@mui/material';
import { SidebarChatIcon, SidebarPhoneIcon, SidebarMoodIcon, SidebarSearchIcon, SidebarSettingsIcon } from '../icons/SidebarIcons';
import { NEW_YEAR_COLORS } from '../festive/NewYearDecor';

const DesktopSidebarNav = ({
  isMobile,
  isDarkTheme,
  isNewYearTheme,
  bottomNav,
  setBottomNav,
  setSelectedUser,
  handleBackToList,
  setIsNotificationView,
  totalUnreadCount,
  user,
  getProfileSrc
}) => {
  if (isMobile) return null;

  if (isNewYearTheme) {
    const nyBtnSx = (active) => ({
      width: 44,
      height: 44,
      color: active ? NEW_YEAR_COLORS.railActiveIcon : NEW_YEAR_COLORS.railIcon,
      background: active ? NEW_YEAR_COLORS.railActiveBg : 'transparent',
      boxShadow: active ? '0 4px 14px rgba(10, 12, 34, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.16)' : 'none',
      borderRadius: '14px',
      p: 1.15,
      transition: 'all 0.2s ease',
      '&:hover': {
        background: active ? NEW_YEAR_COLORS.railActiveBg : 'rgba(170, 178, 255, 0.12)',
        color: active ? '#ffffff' : '#d8dbff',
        transform: 'translateY(-1px)',
      },
    });

    return (
      <Box
        sx={{
          width: 68,
          background: NEW_YEAR_COLORS.railBg,
          borderRight: `1px solid ${NEW_YEAR_COLORS.railBorder}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 2.25,
          gap: 1.6,
          height: '100%',
          boxSizing: 'border-box',
          flexShrink: 0,
        }}
      >
        <IconButton
          key="ny-nav-chats"
          onClick={() => { setBottomNav(0); handleBackToList(); }}
          sx={nyBtnSx(bottomNav === 0)}
        >
          <Badge
            badgeContent={totalUnreadCount}
            max={99}
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.62rem',
                minWidth: 16,
                height: 16,
                bgcolor: '#8b82e6',
                color: '#fff',
              },
            }}
          >
            <SidebarChatIcon sx={{ fontSize: 21 }} />
          </Badge>
        </IconButton>

        <IconButton
          key="ny-nav-moods"
          onClick={() => { setBottomNav(5); setSelectedUser(null); }}
          sx={nyBtnSx(bottomNav === 5)}
        >
          <SidebarMoodIcon sx={{ fontSize: 21 }} />
        </IconButton>

        <IconButton
          key="ny-nav-phone"
          onClick={() => { setBottomNav(1); setSelectedUser(null); }}
          sx={nyBtnSx(bottomNav === 1)}
        >
          <SidebarPhoneIcon sx={{ fontSize: 21 }} />
        </IconButton>

        <IconButton
          key="ny-nav-search"
          aria-label="Search"
          onClick={() => { setBottomNav(2); setSelectedUser(null); }}
          sx={nyBtnSx(bottomNav === 2)}
        >
          <SidebarSearchIcon sx={{ fontSize: 21 }} />
        </IconButton>

        <Box sx={{ flexGrow: 1 }} />

        <IconButton
          key="ny-nav-settings"
          onClick={() => { setBottomNav(3); setSelectedUser(null); }}
          sx={nyBtnSx(bottomNav === 3)}
        >
          <SidebarSettingsIcon sx={{ fontSize: 21 }} />
        </IconButton>

        <IconButton
          key="ny-nav-profile"
          onClick={() => { setIsNotificationView(false); setBottomNav(4); setSelectedUser(null); }}
          sx={{
            p: 0.4,
            border: bottomNav === 4 ? '2px solid #a8a2f7' : '2px solid rgba(186, 192, 255, 0.25)',
            borderRadius: '50%',
            transition: 'all 0.2s ease',
            '&:hover': { transform: 'scale(1.06)', borderColor: '#d4cfff' },
          }}
        >
          {user && (user.profileImage || user.profilePic) ? (
            <Avatar
              src={getProfileSrc(user)}
              sx={{ width: 34, height: 34 }}
            />
          ) : (
            <Avatar sx={{ width: 34, height: 34, bgcolor: '#4c4492', color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
          )}
        </IconButton>
      </Box>
    );
  }

  return (
    <Box sx={{
      width: 68,
      background: isDarkTheme ? 'rgba(20, 16, 25, 0.95)' : 'var(--surface-color, #fff)',
      borderRight: isDarkTheme ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)',
      boxShadow: isDarkTheme ? 'none' : '2px 0 12px rgba(0, 0, 0, 0.04)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      py: 2.5,
      gap: 2,
      height: '100%',
      boxSizing: 'border-box'
    }}>
      {/* TOP ICONS */}
      <IconButton
        key="nav-chats"
        onClick={() => { setBottomNav(0); handleBackToList(); }}
        sx={{
          color: bottomNav === 0 ? '#ffffff' : (isDarkTheme ? '#94a3b8' : '#64748b'),
          background: bottomNav === 0 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
          boxShadow: bottomNav === 0 ? '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)' : 'none',
          borderRadius: '16px',
          p: 1.25,
          transition: 'all 0.2s ease',
          '&:hover': {
            background: bottomNav === 0 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)'),
            color: bottomNav === 0 ? '#ffffff' : 'var(--primary-color, #ff4081)',
            transform: 'translateY(-1px)'
          }
        }}
      >
        <Badge
          badgeContent={totalUnreadCount}
          max={99}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.65rem',
              minWidth: 16,
              height: 16,
              bgcolor: 'var(--primary-color, #ff2d6c)',
              color: '#fff'
            }
          }}
        >
          <SidebarChatIcon />
        </Badge>
      </IconButton>

      <IconButton
        key="nav-moods"
        onClick={() => { setBottomNav(5); setSelectedUser(null); }}
        sx={{
          color: bottomNav === 5 ? '#ffffff' : (isDarkTheme ? '#94a3b8' : '#64748b'),
          background: bottomNav === 5 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
          boxShadow: bottomNav === 5 ? '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)' : 'none',
          borderRadius: '16px',
          p: 1.25,
          transition: 'all 0.2s ease',
          '&:hover': {
            background: bottomNav === 5 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)'),
            color: bottomNav === 5 ? '#ffffff' : 'var(--primary-color, #ff4081)',
            transform: 'translateY(-1px)'
          }
        }}
      >
        <SidebarMoodIcon />
      </IconButton>

      <IconButton
        key="nav-phone"
        onClick={() => { setBottomNav(1); setSelectedUser(null); }}
        sx={{
          color: bottomNav === 1 ? '#ffffff' : (isDarkTheme ? '#94a3b8' : '#64748b'),
          background: bottomNav === 1 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
          boxShadow: bottomNav === 1 ? '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)' : 'none',
          borderRadius: '16px',
          p: 1.25,
          transition: 'all 0.2s ease',
          '&:hover': {
            background: bottomNav === 1 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)'),
            color: bottomNav === 1 ? '#ffffff' : 'var(--primary-color, #ff4081)',
            transform: 'translateY(-1px)'
          }
        }}
      >
        <SidebarPhoneIcon />
      </IconButton>

      <IconButton
        key="nav-settings"
        onClick={() => { setBottomNav(3); setSelectedUser(null); }}
        sx={{
          color: bottomNav === 3 ? '#ffffff' : (isDarkTheme ? '#94a3b8' : '#64748b'),
          background: bottomNav === 3 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
          boxShadow: bottomNav === 3 ? '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)' : 'none',
          borderRadius: '16px',
          p: 1.25,
          transition: 'all 0.2s ease',
          '&:hover': {
            background: bottomNav === 3 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)'),
            color: bottomNav === 3 ? '#ffffff' : 'var(--primary-color, #ff4081)',
            transform: 'translateY(-1px)'
          }
        }}
      >
        <SidebarSettingsIcon />
      </IconButton>

      <IconButton
        key="nav-search"
        aria-label="Search"
        onClick={() => { setBottomNav(2); setSelectedUser(null); }}
        sx={{
          color: bottomNav === 2 ? '#ffffff' : (isDarkTheme ? '#94a3b8' : '#64748b'),
          background: bottomNav === 2 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : 'transparent',
          boxShadow: bottomNav === 2 ? '0 4px 14px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)' : 'none',
          borderRadius: '16px',
          p: 1.25,
          transition: 'all 0.2s ease',
          '&:hover': {
            background: bottomNav === 2 ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)'),
            color: bottomNav === 2 ? '#ffffff' : 'var(--primary-color, #ff4081)',
            transform: 'translateY(-1px)'
          }
        }}
      >
        <SidebarSearchIcon />
      </IconButton>

      {/* Spacer */}
      <Box sx={{ flexGrow: 1 }} />

      {/* BOTTOM PROFILE ICON */}
      <IconButton
        key="nav-profile"
        onClick={() => { setIsNotificationView(false); setBottomNav(4); setSelectedUser(null); }}
        sx={{
          p: 0.5,
          border: bottomNav === 4 ? '2.5px solid var(--primary-color, #ff4081)' : '2.5px solid transparent',
          borderRadius: '50%',
          transition: 'all 0.2s ease',
          '&:hover': {
            transform: 'scale(1.08)'
          }
        }}
      >
        {user && (user.profileImage || user.profilePic) ? (
          <Avatar
            src={getProfileSrc(user)}
            sx={{ width: 36, height: 36, border: '1.5px solid #fff' }}
          />
        ) : (
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'var(--primary-color, #ff4081)', color: '#fff', fontWeight: 'bold' }}>
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
        )}
      </IconButton>
    </Box>
  );
};

export default DesktopSidebarNav;
