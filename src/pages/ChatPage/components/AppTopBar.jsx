import React from 'react';
import {
  AppBar, Toolbar, Box, IconButton, Avatar, Badge,
  Menu, MenuItem
} from '@mui/material';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import LogoutIcon from '@mui/icons-material/Logout';
import {
  Search as SearchIcon, AccountCircle as AccountCircleIcon,
  Notifications as NotificationsIcon, CameraAlt as CameraAltIcon
} from '@mui/icons-material';
import newJuicyLogo from '../../../logo/juicee2.png';
import festive2027LogoGif from '../../../logo/juicy-christmas-new-year-2027 (1).gif';
import { SidebarChatIcon, SidebarPhoneIcon, SidebarMoodIcon, SidebarSettingsIcon } from '../icons/SidebarIcons';
import { FestiveHollySprig, FestiveChatStarIcon } from '../festive/ChristmasDecor';
import NewYear2027Logo from '../festive/NewYear2027Logo';
import { NEW_YEAR_COLORS } from '../festive/NewYearDecor';

const AppTopBar = ({
  topBarRef,
  isMobile,
  isInChat,
  isChristmasTheme,
  isNewYearTheme,
  isDarkTheme,
  bottomNav,
  setBottomNav,
  setSelectedUser,
  anchorEl,
  setAnchorEl,
  handleCaptureClick,
  handleBackToList,
  setScannerOpen,
  setIsNotificationView,
  setGestureUnlockTarget,
  setShowGestureOverlay,
  setSignOutDialogOpen,
  totalUnreadCount,
  pendingIncomingRequests,
  user,
  getProfileSrc
}) => {
  return (
      <Box ref={topBarRef} sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1201,
        background: isChristmasTheme
          ? '#FAF3E6'
          : (isNewYearTheme
            ? NEW_YEAR_COLORS.railBg
            : (isDarkTheme ? '#120f17' : 'linear-gradient(180deg, var(--background-color, #fffafd) 0%, var(--surface-color, #fff4f8) 100%)')),
        pt: 'env(safe-area-inset-top, 24px)',
        display: isMobile && !isInChat ? 'block' : 'none',
        borderBottom: isChristmasTheme ? '1px solid rgba(0,0,0,0.06)' : (isNewYearTheme ? `1px solid ${NEW_YEAR_COLORS.railBorder}` : 'none')
      }}>
        <AppBar
          position="static"
          sx={{
            background: isChristmasTheme
              ? '#FAF3E6'
              : (isNewYearTheme
                ? NEW_YEAR_COLORS.railBg
                : (isDarkTheme ? 'rgba(26, 20, 36, 0.96)' : 'var(--surface-color, rgba(255, 255, 255, 0.96))')),
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: (isChristmasTheme || isNewYearTheme)
              ? 'none'
              : (isDarkTheme ? '0 6px 24px rgba(0, 0, 0, 0.3)' : '0 6px 24px rgba(0, 0, 0, 0.06)'),
            borderBottom: (isChristmasTheme || isNewYearTheme)
              ? 'none'
              : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(125, 125, 125, 0.15)'),
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {/* Top Toolbar with Logo and Actions */}
          <Toolbar
            sx={{
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: { xs: 56, sm: 60, md: 68 },
              px: { xs: 1.5, sm: 2, md: 3 },
              py: { xs: 0.5, sm: 1 },
              gap: { xs: 1, sm: 1.5, md: 2 }
            }}
          >
            {/* Logo - Tap opens Gesture Draw */}
            <Box
              onClick={() => {
                setGestureUnlockTarget(null);
                setShowGestureOverlay(true);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setGestureUnlockTarget(null);
                  setShowGestureOverlay(true);
                }
              }}
              aria-label="Open gesture drawing"
              title="Tap to draw gesture to open chat"
              sx={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                userSelect: 'none',
                ml: 0,
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                '&:hover': {
                  transform: 'scale(1.05)',
                  filter: 'drop-shadow(0 4px 12px rgba(255, 64, 129, 0.35))'
                },
                '&:active': {
                  transform: 'scale(0.95)'
                }
              }}
            >
              {isChristmasTheme ? (
                <NewYear2027Logo logoSrc={newJuicyLogo} />
              ) : isNewYearTheme ? (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1.1,
                    py: 0.25,
                    borderRadius: '999px',
                    background: 'linear-gradient(180deg, #fff6f9 0%, #f1f0fc 100%)',
                    border: '1.5px solid rgba(186, 190, 255, 0.55)',
                    boxShadow: '0 4px 12px rgba(10, 12, 34, 0.28)',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    component="img"
                    src={festive2027LogoGif}
                    alt="Juicy 2027"
                    sx={{
                      height: { xs: 34, sm: 38 },
                      width: 'auto',
                      display: 'block',
                      borderRadius: '999px',
                      objectFit: 'contain',
                      WebkitMaskImage: 'radial-gradient(ellipse 96% 92% at center, #000 78%, transparent 100%)',
                      maskImage: 'radial-gradient(ellipse 96% 92% at center, #000 78%, transparent 100%)',
                    }}
                  />
                </Box>
              ) : (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 1.5,
                    py: 0.4,
                    borderRadius: '999px',
                    background: isDarkTheme
                      ? 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.22) 55%, rgba(var(--primary-rgb, 240, 98, 146), 0.38) 100%), rgba(30, 24, 40, 0.92)'
                      : 'linear-gradient(135deg, rgba(var(--primary-rgb, 240, 98, 146), 0.08) 0%, rgba(var(--primary-rgb, 240, 98, 146), 0.18) 38%, rgba(var(--primary-rgb, 240, 98, 146), 0.26) 72%, rgba(var(--primary-rgb, 240, 98, 146), 0.36) 100%), #ffffff',
                    border: isDarkTheme
                      ? '1.5px solid rgba(var(--primary-rgb, 240, 98, 146), 0.5)'
                      : '1.5px solid rgba(var(--primary-rgb, 240, 98, 146), 0.38)',
                    boxShadow: isDarkTheme
                      ? '0 4px 14px rgba(0,0,0,0.35), 0 2px 10px rgba(var(--primary-rgb, 240, 98, 146), 0.2), inset 0 1px 2px rgba(255,255,255,0.18)'
                      : '0 4px 14px rgba(var(--primary-rgb, 240, 98, 146), 0.2), inset 0 1px 2px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(var(--primary-rgb, 240, 98, 146), 0.12)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: '-60%',
                      width: '40%',
                      height: '100%',
                      background: 'linear-gradient(120deg, transparent, rgba(255,255,255,0.5), transparent)',
                      transform: 'skewX(-20deg)',
                      animation: 'logoShine 4s ease-in-out infinite',
                      pointerEvents: 'none'
                    },
                    '@keyframes logoShine': {
                      '0%': { left: '-60%' },
                      '60%, 100%': { left: '130%' }
                    }
                  }}
                >
                  <Box
                    component="img"
                    src={newJuicyLogo}
                    alt="Juicy"
                    sx={{
                      height: { xs: 36, sm: 40, md: 44 },
                      width: 'auto',
                      objectFit: 'contain',
                      display: 'block',
                      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))',
                      position: 'relative',
                      zIndex: 1
                    }}
                  />
                </Box>
              )}
            </Box>

            {/* Right Actions - Perfect gaps */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0.75, sm: 1, md: 1.25 }
              }}
            >
              {/* Camera Icon */}
              <IconButton
                key="camera-btn"
                onClick={handleCaptureClick}
                sx={{
                  width: { xs: 38, sm: 42 },
                  height: { xs: 38, sm: 42 },
                  color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff4081)',
                  background: isChristmasTheme
                    ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                    : (isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface-color, rgba(255, 255, 255, 0.9))'),
                  border: isChristmasTheme ? '2px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.2)'),
                  boxShadow: isChristmasTheme ? '0 3px 8px rgba(139,30,30,0.25)' : '0 3px 10px rgba(0, 0, 0, 0.08)',
                  borderRadius: '50%',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-1px) scale(1.06)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.16)'
                  },
                  '&:active': { transform: 'scale(0.94)' }
                }}
                aria-label="camera"
                size="medium"
              >
                <CameraAltIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
              </IconButton>

              {/* Search Icon */}
              <IconButton
                key="search-btn"
                onClick={() => { setBottomNav(2); setSelectedUser(null); }}
                sx={{
                  width: { xs: 38, sm: 42 },
                  height: { xs: 38, sm: 42 },
                  color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff4081)',
                  background: isChristmasTheme
                    ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important'
                    : (isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface-color, rgba(255, 255, 255, 0.9))'),
                  border: isChristmasTheme ? '1.5px solid #a87915' : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.2)'),
                  boxShadow: isChristmasTheme ? '0 3px 8px rgba(0,0,0,0.15)' : '0 3px 10px rgba(0, 0, 0, 0.08)',
                  borderRadius: '50%',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-1px) scale(1.06)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.16)'
                  },
                  '&:active': { transform: 'scale(0.94)' }
                }}
                aria-label="search"
                size="medium"
              >
                <SearchIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
              </IconButton>

              {/* Notification Icon with Badge */}
              <IconButton
                key="notifications-btn"
                onClick={() => { setIsNotificationView(true); setBottomNav(4); setSelectedUser(null); }}
                sx={{
                  width: { xs: 38, sm: 42 },
                  height: { xs: 38, sm: 42 },
                  color: pendingIncomingRequests.length > 0 ? '#fff' : (isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff4081)'),
                  background: pendingIncomingRequests.length > 0
                    ? 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))'
                    : (isChristmasTheme ? 'radial-gradient(circle at 35% 35%, #fff2a3 0%, #dfb755 45%, #b8860b 100%) !important' : (isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface-color, rgba(255, 255, 255, 0.9))')),
                  border: isChristmasTheme ? '2px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.2)'),
                  boxShadow: isChristmasTheme ? '0 3px 8px rgba(139,30,30,0.25)' : '0 3px 10px rgba(0, 0, 0, 0.08)',
                  borderRadius: '50%',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'translateY(-1px) scale(1.06)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.16)'
                  },
                  '&:active': { transform: 'scale(0.94)' }
                }}
                aria-label="friend-requests"
                size="medium"
              >
                <Badge
                  variant={isChristmasTheme ? "dot" : "standard"}
                  badgeContent={pendingIncomingRequests.length || (isChristmasTheme ? 1 : 0)}
                  overlap="circular"
                  invisible={!isChristmasTheme && pendingIncomingRequests.length === 0}
                  sx={{
                    '& .MuiBadge-badge': {
                      backgroundColor: isChristmasTheme ? '#d32f2f' : 'var(--primary-color, #ff1744)',
                      color: '#fff',
                      fontWeight: 700,
                      minWidth: isChristmasTheme ? 11 : 18,
                      height: isChristmasTheme ? 11 : 18,
                      borderRadius: '50%',
                      border: isChristmasTheme ? '2px solid #FAF3E6' : 'none',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.25)'
                    }
                  }}
                >
                  <NotificationsIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
                </Badge>
              </IconButton>

              {/* Profile Menu */}
              <IconButton
                key="profile-menu-btn"
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{
                  p: 0.25,
                  borderRadius: '50%',
                  border: isDarkTheme ? '1.5px solid rgba(255, 255, 255, 0.15)' : '1.5px solid rgba(125, 125, 125, 0.2)',
                  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.08)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.06)',
                    borderColor: 'var(--primary-color, #ff4081)'
                  },
                  '&:active': { transform: 'scale(0.94)' }
                }}
                aria-label="profile-menu"
                size="medium"
              >
                {user && (user.profileImage || user.profilePic) ? (
                  <Avatar
                    src={getProfileSrc(user)}
                    sx={{
                      width: { xs: 34, sm: 38 },
                      height: { xs: 34, sm: 38 },
                      border: '1.5px solid var(--primary-color, #ff4081)',
                      transition: 'all 0.2s ease'
                    }}
                  />
                ) : (
                  <Avatar sx={{ width: { xs: 34, sm: 38 }, height: { xs: 34, sm: 38 }, bgcolor: 'var(--primary-color, #ff4081)', color: '#fff', fontWeight: 'bold' }}>
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </Avatar>
                )}
              </IconButton>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                PaperProps={{
                  sx: {
                    bgcolor: isDarkTheme ? 'rgba(26, 20, 36, 0.96)' : 'var(--surface-color, rgba(255, 255, 255, 0.96))',
                    backdropFilter: 'blur(20px)',
                    color: 'var(--text-color, #1e293b)',
                    mt: 1.5,
                    borderRadius: '20px',
                    border: isDarkTheme ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.2)',
                    boxShadow: isDarkTheme ? '0 12px 36px rgba(0, 0, 0, 0.5)' : '0 12px 36px rgba(0, 0, 0, 0.15)',
                    minWidth: 190,
                    p: 0.5,
                    overflow: 'hidden',
                    '& .MuiMenuItem-root': {
                      fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                      py: 1.25,
                      px: 2,
                      borderRadius: '12px',
                      gap: 1.5,
                      fontWeight: 600,
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        bgcolor: isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : 'rgba(125, 125, 125, 0.08)',
                        color: 'var(--primary-color, #ff4081)'
                      }
                    }
                  }
                }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                transitionDuration={200}
              >
                <MenuItem
                  key="account-menu"
                  onClick={() => { setAnchorEl(null); setIsNotificationView(false); setBottomNav(4); }}
                  sx={{ color: 'var(--text-color, #1e293b)' }}
                >
                  <AccountCircleIcon sx={{ fontSize: 20, color: 'var(--primary-color, #ff4081)' }} />
                  Account
                </MenuItem>
                <MenuItem
                  key="scanner-menu"
                  onClick={() => { setAnchorEl(null); setScannerOpen(true); }}
                  sx={{ color: 'var(--text-color, #1e293b)' }}
                >
                  <QrCodeScannerIcon sx={{ fontSize: 20, color: 'var(--primary-color, #ff4081)' }} />
                  Linked Devices
                </MenuItem>
                <MenuItem
                  key="signout-menu"
                  onClick={() => { setAnchorEl(null); setSignOutDialogOpen(true); }}
                  sx={{ color: 'var(--text-color, #1e293b)' }}
                >
                  <LogoutIcon sx={{ fontSize: 20, color: 'var(--primary-color, #ff4081)' }} />
                  Sign Out
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>

          {/* Tab Navigation - 3D Rounded Pill Buttons */}
          <Box sx={{ px: { xs: 0.75, sm: 1.5, md: 2 }, pb: { xs: 0.75, sm: 1.2 }, pt: 0.5, width: '100%', boxSizing: 'border-box' }}>
            <Tabs
              value={[0, 5, 1, 3].includes(bottomNav) ? bottomNav : false}
              onChange={(event, newValue) => { setBottomNav(newValue); }}
              textColor="primary"
              variant="fullWidth"
              sx={{
                minHeight: { xs: 36, sm: 40, md: 42 },
                '& .MuiTabs-scroller': {
                  overflow: 'visible !important'
                },
                '& .MuiTabs-flexContainer': {
                  gap: { xs: 0.5, sm: 0.85, md: 1.25 },
                  width: '100%'
                },
                '& .MuiTabs-indicator': {
                  display: 'none'
                },
                '& .MuiTab-root': {
                  minWidth: '0 !important',
                  maxWidth: 'none !important',
                  flex: '1 1 0 !important',
                  minHeight: { xs: 36, sm: 40, md: 42 },
                  textTransform: 'none',
                  fontSize: { xs: '0.78rem', sm: '0.86rem', md: '0.9rem' },
                  fontWeight: 600,
                  borderRadius: '20px',
                  px: { xs: 0.5, sm: 1.2, md: 2 },
                  py: 0.5,
                  letterSpacing: { xs: '-0.2px', sm: 'normal' },
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  bgcolor: isChristmasTheme ? '#ffffff' : (isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'var(--surface-color, rgba(255, 255, 255, 0.82))'),
                  color: isChristmasTheme ? '#8B1E1E' : (isDarkTheme ? '#94a3b8' : '#64748b'),
                  border: isChristmasTheme ? '1.5px solid #8B1E1E' : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(125, 125, 125, 0.2)'),
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
                  '&:hover': {
                    bgcolor: isChristmasTheme ? 'rgba(255,255,255,0.95)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.1)' : 'var(--background-color, rgba(255, 240, 246, 0.95))'),
                    color: isChristmasTheme ? '#8B1E1E' : 'var(--primary-color, #ff4081)'
                  },
                  '&.Mui-selected': {
                    background: isChristmasTheme
                      ? 'linear-gradient(135deg, #e8cb6e 0%, #d4af37 35%, #fbe99f 55%, #caa049 80%, #9e7314 100%) !important'
                      : 'var(--primary-gradient, linear-gradient(135deg, #ff5c8d 0%, #ff2d6c 100%))',
                    color: isChristmasTheme ? '#524300 !important' : '#ffffff !important',
                    fontWeight: 700,
                    boxShadow: isChristmasTheme
                      ? '0 3px 10px rgba(184, 134, 11, 0.35), inset 0 1px 2px rgba(255,255,255,0.8)'
                      : '0 4px 14px rgba(0, 0, 0, 0.25)',
                    border: isChristmasTheme ? '1.5px solid #d4af37' : '1px solid rgba(255, 255, 255, 0.25)'
                  }
                }
              }}
            >
              <Tab
                value={0}
                key="chats-tab"
                label={
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    minWidth: 0
                  }}>
                    {isChristmasTheme ? (
                      <>
                        <FestiveChatStarIcon size={20} color="#524300" />
                        <FestiveHollySprig size={18} style={{ position: 'absolute', bottom: -12, right: -14, zIndex: 3 }} />
                      </>
                    ) : (
                      <SidebarChatIcon sx={{ fontSize: { xs: 18, sm: 20 }, flexShrink: 0 }} />
                    )}
                    {totalUnreadCount > 0 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -6,
                          right: -12,
                          bgcolor: bottomNav === 0 ? '#ffffff' : 'var(--primary-color, #ff4081)',
                          color: bottomNav === 0 ? 'var(--primary-color, #ff2d6c)' : '#ffffff',
                          borderRadius: totalUnreadCount > 99 ? '10px' : '50%',
                          width: totalUnreadCount > 99 ? 'auto' : 16,
                          height: 16,
                          px: totalUnreadCount > 99 ? 0.5 : 0,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          minWidth: 16,
                          flexShrink: 0,
                          boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                          animation: 'pulse 2s infinite'
                        }}
                      >
                        {totalUnreadCount > 99 ? '99+' : totalUnreadCount}
                      </Box>
                    )}
                  </Box>
                }
                onClick={() => { setBottomNav(0); handleBackToList(); }}
              />

              <Tab
                value={5}
                key="moods-tab"
                sx={isChristmasTheme ? {
                  borderColor: '#165b33 !important',
                  color: '#165b33 !important',
                  '& .MuiSvgIcon-root': { color: '#165b33' }
                } : {}}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SidebarMoodIcon sx={{ fontSize: { xs: 18, sm: 20 }, flexShrink: 0, color: isChristmasTheme ? '#165b33' : 'inherit' }} />
                  </Box>
                }
                onClick={() => { setBottomNav(5); setSelectedUser(null); }}
              />

              <Tab
                value={1}
                key="calls-tab"
                sx={isChristmasTheme ? {
                  borderColor: '#8B1E1E !important',
                  color: '#8B1E1E !important',
                  '& .MuiSvgIcon-root': { color: '#8B1E1E' }
                } : {}}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SidebarPhoneIcon sx={{ fontSize: { xs: 18, sm: 20 }, flexShrink: 0, color: isChristmasTheme ? '#8B1E1E' : 'inherit' }} />
                  </Box>
                }
                onClick={() => { setBottomNav(1); setSelectedUser(null); }}
              />

              <Tab
                value={3}
                key="settings-tab"
                sx={isChristmasTheme ? {
                  borderColor: '#8B1E1E !important',
                  color: '#8B1E1E !important',
                  '& .MuiSvgIcon-root': { color: '#8B1E1E' }
                } : {}}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SidebarSettingsIcon sx={{ fontSize: { xs: 18, sm: 20 }, flexShrink: 0, color: isChristmasTheme ? '#8B1E1E' : 'inherit' }} />
                  </Box>
                }
                onClick={() => { setBottomNav(3); setSelectedUser(null); }}
              />
            </Tabs>
          </Box>

          {/* Add pulse animation */}
          <Box
            component="style"
            sx={{ display: 'none' }}
          >
            {`
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
        `}
          </Box>
        </AppBar>
      </Box>
  );
};

export default AppTopBar;
