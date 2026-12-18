import React from 'react';
import { Box, IconButton, Badge, Avatar } from '@mui/material';
import { SidebarChatIcon, SidebarPhoneIcon, SidebarMoodIcon, SidebarSearchIcon, SidebarSettingsIcon } from '../icons/SidebarIcons';

const DesktopSidebarNav = ({
  isMobile,
  isDarkTheme,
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
