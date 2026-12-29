import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Container,
  Paper,
  Checkbox,
  FormControlLabel,
  Link,
  Divider,
  Grid,
  Switch,
  Tooltip,
  useMediaQuery,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import CakeIcon from '@mui/icons-material/Cake';
import InfoIcon from '@mui/icons-material/Info';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PublicIcon from '@mui/icons-material/Public';
import SecurityIcon from '@mui/icons-material/Security';
import LocalPhoneIcon from '@mui/icons-material/LocalPhone';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import Slide from '@mui/material/Slide';
import { keyframes } from '@emotion/react';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';
import useSwipeBack from './hooks/useSwipeBack';
import juiceeLogo from './logo/juicee2.png';
import API_BASE_URL from './config/apiConfig';
import {
  DEFAULT_NEW_YEAR_THEME,
  NEW_YEAR_COLORS,
  NewYearStarfield,
  NewYearHangingOrnaments,
  NewYear2027Candles,
} from './pages/ChatPage/festive/NewYearDecor';

// ============================================================
// NEW YEAR 2027 MIDNIGHT INDIGO, VIOLET & GOLD PALETTE
// ============================================================

const C = {
  red: '#4d4593',
  deepRed: '#141733',
  brightRed: '#8579e0',
  green: '#5b52a8',
  emerald: '#685ec2',
  gold: '#fde08a',
  goldDeep: '#eab308',
  lavender: '#d4cfff',
  lavenderSoft: '#e8e7f9',
  white: '#f8f9ff',
  text: '#191b35',
  inputBg: '#ffffff',
  textGray: '#5d648b',
  border: 'rgba(29, 44, 107, 0.22)',
  pageGradient:
    'radial-gradient(ellipse at 50% 16%, #22295c 0%, #14183a 52%, #0b0e24 100%)',
};

const NEW_YEAR_THEME = DEFAULT_NEW_YEAR_THEME;

const ORB_COLORS = ['#8b7eff', '#60a5fa', '#fde08a'];

// ============================================================
// KEYFRAMES
// ============================================================

const logoTumbleIn = keyframes`
  0% {
    opacity: 0;
    transform: perspective(1000px) translate3d(0, -15px, -350px)
      rotateX(-60deg) rotateY(55deg) rotateZ(-6deg) scale(0.7);
  }
  40% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, -5px, 50px)
      rotateX(16deg) rotateY(-15deg) rotateZ(2deg) scale(1.05);
  }
  70% {
    transform: perspective(1000px) translate3d(0, 2px, 16px)
      rotateX(-5deg) rotateY(6deg) rotateZ(-1deg) scale(1.01);
  }
  85% {
    transform: perspective(1000px) translate3d(0, -1px, 5px)
      rotateX(2deg) rotateY(-2deg) rotateZ(0deg) scale(1);
  }
  100% {
    opacity: 1;
    transform: perspective(1000px) translate3d(0, 0, 0)
      rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1);
  }
`;

const logoFloat = keyframes`
  0%, 100% { transform: perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
  25%      { transform: perspective(1000px) translate3d(0, -4px, 8px) rotateX(2deg) rotateY(-3deg); }
  50%      { transform: perspective(1000px) translate3d(0, -7px, 14px) rotateX(-2deg) rotateY(4deg); }
  75%      { transform: perspective(1000px) translate3d(0, -3px, 6px) rotateX(1.5deg) rotateY(-2deg); }
`;

const shadowPulse = keyframes`
  0%, 100% { transform: translateX(-50%) scale(1);    opacity: 0.2; }
  50%      { transform: translateX(-50%) scale(0.85); opacity: 0.08; }
`;

const logoLightSweep = keyframes`
  0%   { transform: translateX(-160%) skewX(-18deg); opacity: 0; }
  20%  { opacity: 0.4; }
  55%  { opacity: 0.12; }
  100% { transform: translateX(220%) skewX(-18deg); opacity: 0; }
`;

const orbDriftOne = keyframes`
  0%, 100% { opacity: 0.2;  transform: translate(-50px, 30px) scale(0.75); }
  50%      { opacity: 0.55; transform: translate(40px, -35px) scale(1.05); }
`;

const orbDriftTwo = keyframes`
  0%, 100% { opacity: 0.18; transform: translate(45px, -35px) scale(0.7); }
  50%      { opacity: 0.5;  transform: translate(-40px, 40px) scale(1.05); }
`;

const orbDriftThree = keyframes`
  0%, 100% { opacity: 0.16; transform: translate(0, 45px) scale(0.6); }
  50%      { opacity: 0.45; transform: translate(50px, -25px) scale(0.95); }
`;

const snowfall = keyframes`
  0%   { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
  15%  { opacity: 0.9; }
  85%  { opacity: 0.85; }
  100% { transform: translate3d(25px, 108vh, 0) rotate(360deg); opacity: 0; }
`;

const sparkle = keyframes`
  0%, 100% { opacity: 0; transform: scale(0.3) rotate(0deg); }
  50%      { opacity: 1; transform: scale(1.1) rotate(45deg); }
`;

const badgePulse = keyframes`
  0%, 100% { box-shadow: 0 4px 14px rgba(30, 58, 138, 0.28); }
  50%      { box-shadow: 0 4px 22px rgba(96, 165, 250, 0.58); }
`;

const cardEntrance = keyframes`
  0%   { opacity: 0; transform: translateY(18px); }
  100% { opacity: 1; transform: none; }
`;

const subtleFadeIn = keyframes`
  0%   { opacity: 0; transform: translateY(10px); }
  100% { opacity: 1; transform: none; }
`;

// ============================================================
// STATIC DATA
// ============================================================

// ============================================================
// TYPOGRAPHY (visual-only) - one font stack applied to MUI text parts
// ============================================================
const FONT_STACK = "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FONT_SX = {
  fontFamily: FONT_STACK,
  '& .MuiTypography-root, & .MuiInputBase-root, & .MuiInputBase-input, & .MuiInputLabel-root, & .MuiFormHelperText-root, & .MuiButton-root, & .MuiDialogTitle-root, & .MuiDialogContentText-root, & .MuiFormControlLabel-label, & .MuiStepLabel-label': {
    fontFamily: FONT_STACK,
  },
  '& .MuiInputBase-input::placeholder': { fontFamily: FONT_STACK, fontWeight: 400, opacity: 0.55 },
};

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const passwordRules = [
  {
    label: '8-16 characters',
    test: (v) => v.length >= 8 && v.length <= 16,
  },
  {
    label: 'At least one special character (@, /, -, +, etc.)',
    test: (v) => /[@/+\-!#$%^&*(),.?":{}|<>]/.test(v),
  },
  {
    label: 'At least one number (0-9)',
    test: (v) => /\d/.test(v),
  },
];

const COUNTRIES = [
  { code: '+966', name: 'Saudi Arabia', flag: '🇸🇦', dialLength: 9 },
  { code: '+91', name: 'India', flag: '🇮🇳', dialLength: 10 },
  { code: '+1', name: 'USA', flag: '🇺🇸', dialLength: 10 },
  { code: '+1', name: 'Canada', flag: '🇨🇦', dialLength: 10 },
  { code: '+44', name: 'UK', flag: '🇬🇧', dialLength: 10 },
  { code: '+971', name: 'UAE', flag: '🇦🇪', dialLength: 9 },
  { code: '+974', name: 'Qatar', flag: '🇶🇦', dialLength: 8 },
  { code: '+965', name: 'Kuwait', flag: '🇰🇼', dialLength: 8 },
  { code: '+968', name: 'Oman', flag: '🇴🇲', dialLength: 8 },
  { code: '+973', name: 'Bahrain', flag: '🇧🇭', dialLength: 8 },
  { code: '+20', name: 'Egypt', flag: '🇪🇬', dialLength: 10 },
  { code: '+962', name: 'Jordan', flag: '🇯🇴', dialLength: 9 },
  { code: '+61', name: 'Australia', flag: '🇦🇺', dialLength: 9 },
  { code: '+64', name: 'New Zealand', flag: '🇳🇿', dialLength: 9 },
  { code: '+65', name: 'Singapore', flag: '🇸🇬', dialLength: 8 },
  { code: '+60', name: 'Malaysia', flag: '🇲🇾', dialLength: 9 },
  { code: '+66', name: 'Thailand', flag: '🇹🇭', dialLength: 9 },
  { code: '+86', name: 'China', flag: '🇨🇳', dialLength: 11 },
  { code: '+81', name: 'Japan', flag: '🇯🇵', dialLength: 10 },
  { code: '+82', name: 'South Korea', flag: '🇰🇷', dialLength: 10 },
  { code: '+33', name: 'France', flag: '🇫🇷', dialLength: 9 },
  { code: '+49', name: 'Germany', flag: '🇩🇪', dialLength: 10 },
  { code: '+39', name: 'Italy', flag: '🇮🇹', dialLength: 10 },
  { code: '+34', name: 'Spain', flag: '🇪🇸', dialLength: 9 },
  { code: '+92', name: 'Pakistan', flag: '🇵🇰', dialLength: 10 },
  { code: '+880', name: 'Bangladesh', flag: '🇧🇩', dialLength: 10 },
  { code: '+94', name: 'Sri Lanka', flag: '🇱🇰', dialLength: 9 },
  { code: '+977', name: 'Nepal', flag: '🇳🇵', dialLength: 10 },
  { code: '+63', name: 'Philippines', flag: '🇵🇭', dialLength: 10 },
  { code: '+62', name: 'Indonesia', flag: '🇮🇩', dialLength: 10 },
  { code: '+55', name: 'Brazil', flag: '🇧🇷', dialLength: 11 },
  { code: '+52', name: 'Mexico', flag: '🇲🇽', dialLength: 10 },
  { code: '+7', name: 'Russia', flag: '🇷🇺', dialLength: 10 },
  { code: '+90', name: 'Turkey', flag: '🇹🇷', dialLength: 10 },
  { code: '+27', name: 'South Africa', flag: '🇿🇦', dialLength: 9 },
  { code: '+234', name: 'Nigeria', flag: '🇳🇬', dialLength: 10 },
  { code: '+254', name: 'Kenya', flag: '🇰🇪', dialLength: 9 },
  { code: '+212', name: 'Morocco', flag: '🇲🇦', dialLength: 9 },
  { code: '+31', name: 'Netherlands', flag: '🇳🇱', dialLength: 9 },
  { code: '+32', name: 'Belgium', flag: '🇧🇪', dialLength: 9 },
  { code: '+41', name: 'Switzerland', flag: '🇨🇭', dialLength: 9 },
  { code: '+46', name: 'Sweden', flag: '🇸🇪', dialLength: 9 },
  { code: '+47', name: 'Norway', flag: '🇳🇴', dialLength: 8 },
  { code: '+45', name: 'Denmark', flag: '🇩🇰', dialLength: 8 },
  { code: '+358', name: 'Finland', flag: '🇫🇮', dialLength: 9 },
  { code: '+353', name: 'Ireland', flag: '🇮🇪', dialLength: 9 },
  { code: '+351', name: 'Portugal', flag: '🇵🇹', dialLength: 9 },
  { code: '+30', name: 'Greece', flag: '🇬🇷', dialLength: 10 },
];

const PHONE_COUNTRIES = [
  { code: '+966', name: 'Saudi Arabia', flag: '🇸🇦', dialLength: 9 },
  { code: '+91', name: 'India', flag: '🇮🇳', dialLength: 10 },
  { code: '+1', name: 'USA', flag: '🇺🇸', dialLength: 10 },
  { code: '+1', name: 'Canada', flag: '🇨🇦', dialLength: 10 },
  { code: '+44', name: 'UK', flag: '🇬🇧', dialLength: 10 },
  { code: '+971', name: 'UAE', flag: '🇦🇪', dialLength: 9 },
  { code: '+974', name: 'Qatar', flag: '🇶🇦', dialLength: 8 },
  { code: '+965', name: 'Kuwait', flag: '🇰🇼', dialLength: 8 },
  { code: '+968', name: 'Oman', flag: '🇴🇲', dialLength: 8 },
  { code: '+973', name: 'Bahrain', flag: '🇧🇭', dialLength: 8 },
  { code: '+20', name: 'Egypt', flag: '🇪🇬', dialLength: 10 },
  { code: '+92', name: 'Pakistan', flag: '🇵🇰', dialLength: 10 },
  { code: '+880', name: 'Bangladesh', flag: '🇧🇩', dialLength: 10 },
  { code: '+94', name: 'Sri Lanka', flag: '🇱🇰', dialLength: 9 },
  { code: '+977', name: 'Nepal', flag: '🇳🇵', dialLength: 10 },
  { code: '+61', name: 'Australia', flag: '🇦🇺', dialLength: 9 },
  { code: '+65', name: 'Singapore', flag: '🇸🇬', dialLength: 8 },
  { code: '+60', name: 'Malaysia', flag: '🇲🇾', dialLength: 9 },
  { code: '+86', name: 'China', flag: '🇨🇳', dialLength: 11 },
  { code: '+81', name: 'Japan', flag: '🇯🇵', dialLength: 10 },
  { code: '+82', name: 'South Korea', flag: '🇰🇷', dialLength: 10 },
  { code: '+55', name: 'Brazil', flag: '🇧🇷', dialLength: 11 },
  { code: '+7', name: 'Russia', flag: '🇷🇺', dialLength: 10 },
  { code: '+234', name: 'Nigeria', flag: '🇳🇬', dialLength: 10 },
  { code: '+254', name: 'Kenya', flag: '🇰🇪', dialLength: 9 },
];

const TERMS_CONTENT = `📘 Juicy Terms of Service

1. Welcome to Juicy
Welcome to Juicy, a platform that helps you connect with people through messages, audio calls, and video calls. By using Juicy, you agree to these Terms.

2. Using Juicy
You can use Juicy to:
• Send and receive messages
• Make audio and video calls
• Share media like images and files

You must use Juicy responsibly and follow all applicable laws.

3. Your Account
• You are responsible for your account and activity
• Keep your password secure
• Do not share your account with others
• Provide accurate information

We may disable accounts that violate our rules.

4. What You Can Share
You can share content like:
• Messages
• Photos
• Videos

But you must not share:
• Harmful or abusive content
• Fake or misleading information
• Illegal or copyrighted content without permission
• Nudity or inappropriate material

5. Safety and Respect
We want Juicy to be safe for everyone.
You agree not to:
• Harass or bully others
• Threaten or harm users
• Spam or misuse the platform

6. Permissions You Give Us
To operate Juicy, you give us permission to:
• Store and process your messages and data
• Use your content to improve our services
• Ensure safety and security

We do not sell your personal messages.

7. Service Availability
We are always improving Juicy, so:
• Features may change or be removed
• Service may be temporarily unavailable

We are not responsible for downtime or data loss.

8. Ending Your Use
• You can stop using Juicy anytime.
• We may suspend or delete accounts if:
  - You violate these Terms
  - Your activity harms other users

9. Limitation of Liability
Juicy is not responsible for:
• User-generated content
• Communication issues
• Loss of data
• Any damages from using the app

10. Updates to Terms
• We may update these Terms.
• If you continue using Juicy, you agree to the updated Terms.

11. Contact Us
For support or questions:
📧 support@juicyapp.com`;

// ============================================================
// HELPERS
// ============================================================

const getDaysUntilChristmas = () => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nextNewYear = new Date(2027, 0, 1);
  if (today >= nextNewYear) return 0;
  return Math.round((nextNewYear - today) / 86400000);
};

const buildSnowflakes = (count = 20) =>
  Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: `${(i * 4.9) % 100}%`,
    size: i % 4 === 0 ? 11 : i % 2 === 0 ? 7 : 5,
    duration: `${5.5 + (i % 5) * 1.2}s`,
    delay: `${(i % 7) * 0.55}s`,
    isGold: i % 3 === 0,
    symbol: i % 3 === 0 ? '✦' : '•',
  }));

const buildSparkles = (count = 12) =>
  Array.from({ length: count }).map((_, i) => ({
    id: i,
    top: `${(i * 15 + 5) % 88}%`,
    left: `${(i * 21 + 6) % 94}%`,
    size: 8 + (i % 3) * 4,
    delay: `${(i % 5) * 0.6}s`,
    duration: `${2.2 + (i % 4) * 0.5}s`,
    color: i % 2 === 0 ? C.gold : C.lavender,
  }));

// Sleek New Year 2027 indigo → lavender → champagne gold shimmer strip across top of each card
const newYearCardStrip = {
  content: '""',
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  height: 4,
  background: 'linear-gradient(90deg, #4d4593 0%, #9b92f0 52%, #fde08a 100%)',
  pointerEvents: 'none',
};

// ============================================================
// SMALL VISUAL COMPONENTS
// ============================================================

const StringLights = () => <NewYearHangingOrnaments preset="settings" />;

const SnowLayer = ({ flakes }) => (
  <Box aria-hidden="true" sx={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1, overflow: 'hidden' }}>
    <NewYearStarfield dense />
    {flakes.map((f) => (
      <Box
        key={f.id}
        sx={{
          position: 'absolute',
          top: '-30px',
          left: f.left,
          color: f.isGold ? C.gold : C.lavender,
          fontSize: `${f.size}px`,
          lineHeight: 1,
          textShadow: f.isGold
            ? '0 0 10px rgba(253, 224, 71, 0.65)'
            : '0 0 8px rgba(212, 207, 255, 0.65)',
          animation: `${snowfall} ${f.duration} linear infinite ${f.delay}`,
          userSelect: 'none',
        }}
      >
        {f.symbol}
      </Box>
    ))}
  </Box>
);

const SparkleLayer = ({ sparkles }) => (
  <Box sx={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
    {sparkles.map((s) => (
      <Box
        key={s.id}
        sx={{
          position: 'absolute',
          top: s.top,
          left: s.left,
          fontSize: `${s.size}px`,
          color: s.color,
          textShadow: `0 0 10px ${s.color}`,
          animation: `${sparkle} ${s.duration} ease-in-out infinite ${s.delay}`,
          userSelect: 'none',
        }}
      >
        ✦
      </Box>
    ))}
  </Box>
);

const OrnamentOrbs = ({ isLoaded, solid }) => {
  const common = { position: 'absolute', borderRadius: '50%' };
  return (
    <Box sx={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      <Box
        sx={{
          ...common,
          top: { xs: '6%', sm: '10%' },
          left: { xs: '-4%', sm: '12%' },
          width: { xs: 90, sm: 140 },
          height: { xs: 90, sm: 140 },
          background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95), ${ORB_COLORS[0]}99 42%, ${ORB_COLORS[0]}15 100%)`,
          boxShadow: `0 0 35px ${ORB_COLORS[0]}40`,
          animation: isLoaded ? `${orbDriftOne} 6s ease-in-out infinite` : 'none',
        }}
      />
      <Box
        sx={{
          ...common,
          top: { xs: '15%', sm: '18%' },
          right: { xs: '-5%', sm: '10%' },
          width: { xs: 70, sm: 110 },
          height: { xs: 70, sm: 110 },
          background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95), ${ORB_COLORS[1]}88 45%, ${ORB_COLORS[1]}12 100%)`,
          boxShadow: `0 0 30px ${ORB_COLORS[1]}35`,
          animation: isLoaded ? `${orbDriftTwo} 6.8s ease-in-out infinite 0.5s` : 'none',
        }}
      />
      <Box
        sx={{
          ...common,
          bottom: { xs: '8%', sm: '12%' },
          left: { xs: '4%', sm: '16%' },
          width: { xs: 50, sm: 80 },
          height: { xs: 50, sm: 80 },
          background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.9), ${ORB_COLORS[2]}cc 45%, ${ORB_COLORS[2]}10 100%)`,
          boxShadow: `0 0 25px ${ORB_COLORS[2]}55`,
          animation: isLoaded ? `${orbDriftThree} 7.2s ease-in-out infinite 1s` : 'none',
        }}
      />
      <Box
        sx={{
          ...common,
          bottom: { xs: '18%', sm: '22%' },
          right: { xs: '8%', sm: '18%' },
          width: { xs: 20, sm: 30 },
          height: { xs: 20, sm: 30 },
          backgroundColor: solid,
          boxShadow: `0 0 18px ${solid}60`,
          animation: isLoaded ? `${orbDriftTwo} 5s ease-in-out infinite 0.8s` : 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: '45%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '380px', sm: '550px' },
          height: { xs: '380px', sm: '550px' },
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.red}15 0%, transparent 68%)`,
        }}
      />
    </Box>
  );
};

const CountdownPill = ({ days }) => (
  <Box
    sx={{
      mt: 1,
      mb: 0.5,
      px: 2,
      py: 0.5,
      borderRadius: '999px',
      background: 'rgba(212, 207, 255, 0.14)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: '1px solid rgba(253, 224, 71, 0.48)',
      boxShadow: '0 4px 16px rgba(10, 12, 34, 0.34)',
    }}
  >
    <Typography
      sx={{
        fontSize: { xs: '0.68rem', sm: '0.76rem' },
        fontWeight: 700,
        color: C.gold,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}
    >
      {days === 0
        ? '✨ Happy New Year 2027! ✨'
        : `✨ ${days} ${days === 1 ? 'day' : 'days'} to New Year 2027 ✨`}
    </Typography>
  </Box>
);

const StepBadge = ({ number, complete, title, subtitle }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${C.red}, ${C.deepRed})`,
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: '0.9rem',
          boxShadow: `0 3px 10px ${C.red}40`,
          border: `2px solid ${C.gold}`,
        }}
      >
        {number}
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: '1.02rem', color: C.text, lineHeight: 1.2 }}>
          {title}
        </Typography>
        <Typography sx={{ fontSize: '0.74rem', color: C.textGray, mt: 0.2 }}>{subtitle}</Typography>
      </Box>
    </Box>
    <Box
      sx={{
        px: 1.2,
        py: 0.35,
        borderRadius: '12px',
        fontSize: '0.72rem',
        fontWeight: 600,
        backgroundColor: complete ? 'rgba(77, 69, 147, 0.14)' : 'rgba(29, 44, 107, 0.06)',
        color: complete ? C.red : C.textGray,
        border: `1px solid ${complete ? 'rgba(77, 69, 147, 0.35)' : C.border}`,
        transition: 'all 0.25s ease',
      }}
    >
      {complete ? '✓ Complete' : `Step ${number} of 3`}
    </Box>
  </Box>
);

// ============================================================
// SIGN UP PAGE
// ============================================================

export default function SignUpPage() {
  useSwipeBack();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 960px)');

  // 📱 Mobile field-focus / keyboard-open detection — drives layout ONLY (no logic touched)
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [mobileFieldFocused, setMobileFieldFocused] = useState(false);
  const blurTimerRef = useRef(null);
  const cardRef = useRef(null);

  const handleMobileFieldFocus = () => {
    // Keep page position steady on mobile input focus (no jump-to-top)
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
  };

  const handleMobileFieldBlur = () => {
    if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    blurTimerRef.current = setTimeout(() => {
      const active = document.activeElement;
      const insideForm =
        active &&
        cardRef.current &&
        cardRef.current.contains(active) &&
        (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
      if (!insideForm) setMobileFieldFocused(false);
    }, 160);
  };

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) clearTimeout(blurTimerRef.current);
    };
  }, []);

  const isCompactTopMode = false;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const vv = window.visualViewport;
    let maxH = Math.max(window.innerHeight, vv ? vv.height : 0);
    let timer = null;

    const isTouchDevice = () =>
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

    const evaluate = () => {
      const h = vv ? vv.height : window.innerHeight;
      const scale = vv && vv.scale ? vv.scale : 1;
      if (h > maxH) maxH = h;
      const el = document.activeElement;
      const editing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      setKeyboardOpen(isTouchDevice() && editing && scale < 1.1 && maxH - h > 120);
    };

    const onFocusChange = () => {
      clearTimeout(timer);
      timer = setTimeout(evaluate, 320);
    };
    const onOrientation = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        maxH = vv ? vv.height : window.innerHeight;
        evaluate();
      }, 450);
    };

    if (vv) vv.addEventListener('resize', evaluate);
    window.addEventListener('resize', evaluate);
    window.addEventListener('orientationchange', onOrientation);
    document.addEventListener('focusin', onFocusChange);
    document.addEventListener('focusout', onFocusChange);
    return () => {
      clearTimeout(timer);
      if (vv) vv.removeEventListener('resize', evaluate);
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', onOrientation);
      document.removeEventListener('focusin', onFocusChange);
      document.removeEventListener('focusout', onFocusChange);
    };
  }, []);

  // Keep focused fields from hiding under the sticky logo bar
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.scrollPaddingTop;
    if (isCompactTopMode) root.style.scrollPaddingTop = 'calc(env(safe-area-inset-top, 0px) + 76px)';
    return () => {
      root.style.scrollPaddingTop = prev;
    };
  }, [isCompactTopMode]);

  // New Year 2027 theme is mirrored to storage consistently across auth pages.
  const activeTheme = NEW_YEAR_THEME;
  useEffect(() => {
    try {
      localStorage.setItem('appTheme', JSON.stringify(NEW_YEAR_THEME));
    } catch (e) {
      // Ignore storage write issues
    }
    const root = document.documentElement;
    root.style.setProperty('--primary-color', NEW_YEAR_THEME.colors.primary);
    root.style.setProperty('--background-color', NEW_YEAR_THEME.colors.background);
    root.style.setProperty('--surface-color', NEW_YEAR_THEME.colors.surface);
    root.style.setProperty('--text-color', NEW_YEAR_THEME.colors.text);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', NEW_YEAR_THEME.colors.primary);
  }, []);

  const solidPrimary = C.red;
  const INPUT_TEXT_COLOR = C.text;
  const TEXT_GRAY = C.textGray;
  const BORDER_GRAY = C.border;
  const WHITE = C.white;

  const daysToXmas = useMemo(() => getDaysUntilChristmas(), []);
  const snowflakes = useMemo(() => buildSnowflakes(20), []);
  const sparkles = useMemo(() => buildSparkles(12), []);

  // ----- Shared New Year 2027 styles -----
  const textFieldSx = {
    '& .MuiInputBase-root': {
      borderRadius: '14px',
      backgroundColor: C.inputBg,
      transition: 'all 0.25s ease',
      height: { xs: 50, sm: 54 },
    },
    '& .MuiInputBase-input': {
      color: INPUT_TEXT_COLOR,
      fontWeight: 500,
      fontSize: { xs: '0.92rem', sm: '0.96rem' },
    },
    '& .MuiInputLabel-root': {
      color: TEXT_GRAY,
      fontSize: '0.9rem',
      '&.Mui-focused': { color: C.red, fontWeight: 600 },
    },
    '& .MuiOutlinedInput-root': {
      '& fieldset': { borderColor: BORDER_GRAY, borderWidth: '1.4px', transition: 'all 0.25s ease' },
      '&:hover fieldset': { borderColor: C.red },
      '&.Mui-focused fieldset': {
        borderColor: C.red,
        borderWidth: '1.7px',
        boxShadow: '0 0 0 3px rgba(77, 69, 147, 0.14)',
      },
    },
  };

  const primaryButtonSx = {
    background: 'linear-gradient(135deg, #4f4699 0%, #685ec2 58%, #8579e0 100%)',
    color: '#fff',
    borderRadius: '9999px',
    textTransform: 'none',
    fontWeight: 700,
    height: { xs: 48, sm: 50 },
    fontSize: { xs: '0.94rem', sm: '0.98rem' },
    letterSpacing: '0.02em',
    border: '1px solid rgba(253, 224, 71, 0.52)',
    boxShadow: '0 8px 22px rgba(77, 69, 147, 0.34)',
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
    '&:hover': {
      background: 'linear-gradient(135deg, #433a88 0%, #5b52a8 60%, #7569d4 100%)',
      transform: 'translateY(-1px)',
      boxShadow: '0 10px 26px rgba(77, 69, 147, 0.44)',
      cursor: 'pointer',
    },
    '&:active': {
      transform: 'translateY(0) scale(0.99)',
    },
    '&:disabled': {
      background: '#d5d8e8',
      color: '#7c82a6',
      border: '1px solid transparent',
      boxShadow: 'none',
      cursor: 'not-allowed',
      transform: 'none',
    },
  };

  const outlinedButtonSx = {
    height: { xs: 48, sm: 50 },
    borderRadius: '9999px',
    textTransform: 'none',
    fontWeight: 600,
    fontSize: '0.94rem',
    color: C.red,
    borderColor: 'rgba(77, 69, 147, 0.38)',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 6px rgba(17, 21, 48, 0.06)',
    transition: 'all 0.25s ease',
    '&:hover': {
      backgroundColor: C.lavenderSoft,
      borderColor: C.red,
      transform: 'translateY(-1px)',
      boxShadow: '0 6px 16px rgba(77, 69, 147, 0.16)',
    },
  };

  const cardSx = (delay) => ({
    position: 'relative',
    overflow: 'hidden',
    borderRadius: { xs: '24px', sm: '26px' },
    p: { xs: 2.5, sm: 3.75, md: 2.75, lg: 3.25 },
    bgcolor: WHITE,
    color: INPUT_TEXT_COLOR,
    border: '1.5px solid rgba(212, 207, 255, 0.65)',
    boxShadow: '0 22px 52px rgba(6, 9, 28, 0.48), 0 0 28px rgba(139, 126, 255, 0.16)',
    display: 'flex',
    flexDirection: 'column',
    animation: isLoaded ? `${cardEntrance} 0.55s ease-out ${delay} forwards` : 'none',
    opacity: isLoaded ? 1 : 0,
    transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
    '&::before': newYearCardStrip,
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 26px 56px rgba(6, 9, 28, 0.56), 0 0 34px rgba(139, 126, 255, 0.24)',
    },
  });

  // ----- Form state -----
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: '',
    dob: '',
    about: '',
    city: '',
    country: 'India',
    profileVisible: true,
  });

  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[1]);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoaded, setIsLoaded] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState({ loading: false, exists: false, checked: false });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileImage, setProfileImage] = useState('');
  const [profilePreview, setProfilePreview] = useState('');
  const [popup, setPopup] = useState({ open: false, success: false, message: '' });
  const [registerSuccessOpen, setRegisterSuccessOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [countrySelectOpen, setCountrySelectOpen] = useState(false);

  const [termsDialogOpen, setTermsDialogOpen] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [termsScrolled, setTermsScrolled] = useState(false);

  // Google sign-in state
  const [googleClientId, setGoogleClientId] = useState(() => {
    const isNative = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform();
    if (isNative && process.env.REACT_APP_GOOGLE_ANDROID_CLIENT_ID) {
      return process.env.REACT_APP_GOOGLE_ANDROID_CLIENT_ID;
    }
    return (
      process.env.REACT_APP_GOOGLE_CLIENT_ID ||
      localStorage.getItem('google_client_id') ||
      '821005945428-7qbipus2rfd5r10d0uoblo6pi23sd9l5.apps.googleusercontent.com'
    );
  });
  const [googleTokenInput, setGoogleTokenInput] = useState('');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const googleBtnRef = useRef(null);

  // Google phone prompt state
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [googlePhoneInput, setGooglePhoneInput] = useState('');
  const [phoneSaving, setPhoneSaving] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [isNewGoogleUser, setIsNewGoogleUser] = useState(false);
  const [phoneCountryPickerOpen, setPhoneCountryPickerOpen] = useState(false);
  const [selectedPhoneCountry, setSelectedPhoneCountry] = useState(PHONE_COUNTRIES[1]);

  const isSubmittingRef = useRef(false);

  // Splash-in animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Username availability (debounced)
  useEffect(() => {
    let active = true;
    const username = form.username.trim();
    if (!username || !/^[a-zA-Z0-9_.-]{3,20}$/.test(username)) {
      setUsernameStatus({ loading: false, exists: false, checked: false });
      return undefined;
    }
    setUsernameStatus((prev) => ({ ...prev, loading: true }));
    const timer = setTimeout(async () => {
      const q = `/api/check-username?username=${encodeURIComponent(username)}`;
      try {
        let res;
        try {
          res = await fetch(`${API_BASE_URL}${q}`);
        } catch {
          try {
            res = await fetch(q);
          } catch {
            res = await fetch(`https://juicyapp.in${q}`);
          }
        }
        const data = await res.json();
        if (!active) return;
        setUsernameStatus({ loading: false, exists: data.exists, checked: true });
      } catch {
        if (!active) return;
        setUsernameStatus({ loading: false, exists: false, checked: false });
      }
    }, 500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.username]);

  // ----- Popup -----
  const showPopup = (success, message, duration = 2500) => {
    setPopup({ open: true, success, message });
    setTimeout(() => setPopup((p) => ({ ...p, open: false })), duration);
  };

  // ----- Permissions -----
  const requestAllAppPermissions = () => {
    if (typeof window !== 'undefined' && window.PermissionsBridge?.requestPermissions) {
      try {
        window.PermissionsBridge.requestPermissions();
        return;
      } catch (e) {
        console.warn('PermissionsBridge.requestPermissions error:', e);
      }
    }
    try {
      if (typeof window !== 'undefined' && window.Capacitor) {
        const { PushNotifications, Camera } = window.Capacitor.Plugins || {};
        PushNotifications?.requestPermissions?.().catch(() => { });
        Camera?.requestPermissions?.({ permissions: ['camera', 'photos'] }).catch(() => { });
      }
    } catch (e) { }
    try {
      if (typeof Notification !== 'undefined' && Notification.requestPermission) {
        Notification.requestPermission().catch(() => { });
      }
    } catch (e) { }
    try {
      navigator.mediaDevices
        ?.getUserMedia({ audio: true, video: true })
        .then((stream) => stream && stream.getTracks().forEach((t) => t.stop()))
        .catch(() => { });
    } catch (e) { }
  };

  // ----- Google sign-in -----
  const handleGoogleResponse = async (response) => {
    if (!response || !response.credential) {
      showPopup(false, 'Google Sign-In was cancelled.');
      return;
    }
    try {
      showPopup(true, 'Signing in with Google...');
      const res = await fetch(`${API_BASE_URL}/api/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });
      const result = await res.json();
      if (res.ok && result.token && result.user) {
        localStorage.setItem('userId', result.user._id);
        localStorage.setItem('token', result.token);
        if (result.user.username) localStorage.setItem('username', result.user.username);
        if (result.user.profileImage) localStorage.setItem('profileImage', result.user.profileImage);

        if (typeof window !== 'undefined' && window.Capacitor) {
          const { AudioRoute } = window.Capacitor.Plugins || {};
          if (AudioRoute?.saveSession) {
            AudioRoute.saveSession({
              userId: result.user._id,
              token: result.token,
              username: result.user.username || '',
              profileImage: result.user.profileImage || '',
              backendUrl: 'https://juicyapp.in',
            }).catch((err) => console.warn('Native saveSession error:', err));
          }
        }

        if (result.requirePhone) {
          setPendingGoogleUser({ token: result.token, user: result.user });
          setIsNewGoogleUser(result.isNewUser === true);
          setPhoneModalOpen(true);
        } else {
          showPopup(true, result.message || 'Google Sign-In successful!');
          requestAllAppPermissions();
          setTimeout(() => navigate('/chat'), 1200);
        }
      } else {
        showPopup(false, result.message || 'Google Sign-In failed.');
      }
    } catch (err) {
      console.error('Google login error:', err);
      showPopup(false, 'Network error during Google Sign-In.');
    }
  };

  const handleSaveGooglePhone = async () => {
    const digitsOnly = googlePhoneInput.replace(/\D/g, '');
    if (!digitsOnly || digitsOnly.length < 5) {
      setPhoneError('Please enter a valid mobile number.');
      return;
    }
    const fullPhone = `${selectedPhoneCountry.code}${digitsOnly}`;
    setPhoneSaving(true);
    setPhoneError('');
    try {
      const uId = pendingGoogleUser?.user?._id || localStorage.getItem('userId');
      const res = await fetch(`${API_BASE_URL}/api/save-google-phone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: uId, phone: fullPhone }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.user?.phone) localStorage.setItem('phone', data.user.phone);
        setPhoneModalOpen(false);
        showPopup(true, 'Mobile number saved successfully!');
        requestAllAppPermissions();
        setTimeout(() => navigate('/chat'), 1200);
      } else {
        setPhoneError(data.message || 'Failed to save mobile number.');
      }
    } catch (err) {
      setPhoneError('Server error. Please try again.');
    } finally {
      setPhoneSaving(false);
    }
  };

  useEffect(() => {
    const isNative = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform();
    if (isNative) return undefined;

    const initializeGoogleGsi = () => {
      if (window.google?.accounts?.id && googleClientId) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: handleGoogleResponse,
            auto_select: false,
            ux_mode: 'popup',
            context: 'signup',
          });
          if (googleBtnRef.current) {
            googleBtnRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: '100%',
              text: 'continue_with',
              shape: 'rectangular',
            });
          }
        } catch (e) {
          console.warn('GSI init error:', e);
        }
      }
    };

    if (window.google?.accounts) {
      initializeGoogleGsi();
    } else {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleGsi;
      document.body.appendChild(script);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleClientId, isDesktop]);

  const GOOGLE_WEB_CLIENT_ID =
    process.env.REACT_APP_GOOGLE_CLIENT_ID || '821005945428-7qbipus2rfd5r10d0uoblo6pi23sd9l5.apps.googleusercontent.com';

  const handleGoogleSignInClick = async () => {
    const isNative = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform();

    if (isNative) {
      try {
        await GoogleAuth.initialize({
          clientId: GOOGLE_WEB_CLIENT_ID,
          scopes: ['profile', 'email'],
          grantOfflineAccess: false,
        });
        const googleUser = await GoogleAuth.signIn();
        console.log('[GoogleAuth SignUp] signIn result:', JSON.stringify(googleUser));
        const idToken = googleUser?.authentication?.idToken || googleUser?.idToken;
        if (idToken) {
          handleGoogleResponse({ credential: idToken });
        } else {
          console.error('[GoogleAuth SignUp] No idToken in response:', JSON.stringify(googleUser));
          showPopup(false, 'Google Sign-In failed: no token received.');
        }
      } catch (err) {
        console.error(
          '[GoogleAuth SignUp] error — code:', err?.code,
          '| error:', err?.error,
          '| message:', err?.message,
          '| full:', JSON.stringify(err)
        );
        const errCode = String(err?.code ?? err?.error ?? '');
        const errMsg = err?.message || String(err) || '';

        const isCancelled =
          errCode === '12501' ||
          errMsg.includes('12501') ||
          errMsg.toLowerCase().includes('cancel') ||
          errCode === 'popup_closed_by_user';
        if (isCancelled) return;

        if (errCode === '10' || errCode === '12500' || errMsg.includes('10') || errMsg.includes('12500')) {
          showPopup(false, `Google Sign-In config error (Code ${errCode || '10'}). Check SHA-1 in Firebase Console.`);
          return;
        }
        if (errCode === '7') {
          showPopup(false, 'Google Sign-In failed: Network error. Check internet connection.');
          return;
        }
        const displayMsg =
          errMsg && errMsg !== 'Something went wrong' ? errMsg : `Config/SHA-1 error (Code ${errCode || 'Unknown'})`;
        showPopup(false, `Google Sign-In failed: ${displayMsg}`);
      }
      return;
    }

    if (!googleClientId) {
      setGoogleModalOpen(true);
    } else if (window.google?.accounts?.id) {
      try {
        const btn = googleBtnRef.current
          ? googleBtnRef.current.querySelector('div[role="button"], iframe, button')
          : null;
        if (btn) {
          btn.click();
        } else {
          window.google.accounts.id.prompt((notification) => {
            if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
              setGoogleModalOpen(true);
            }
          });
        }
      } catch (e) {
        setGoogleModalOpen(true);
      }
    } else {
      setGoogleModalOpen(true);
    }
  };

  const handleManualGoogleSubmit = async () => {
    if (!googleTokenInput.trim()) return;
    setGoogleModalOpen(false);
    let val = googleTokenInput.trim();
    if (val.includes('.apps.googleusercontent.com') || /^\d+$/.test(val)) {
      if (/^\d+$/.test(val)) val = `${val}.apps.googleusercontent.com`;
      localStorage.setItem('google_client_id', val);
      setGoogleClientId(val);
      showPopup(true, 'Google Client ID saved! Click Sign in with Google again.');
    } else {
      await handleGoogleResponse({ credential: val });
    }
    setGoogleTokenInput('');
  };

  // ----- Terms -----
  const handleTermsScroll = (e) => {
    const el = e.target;
    if (el.scrollHeight - el.scrollTop <= el.clientHeight + 10) setTermsScrolled(true);
  };

  const handleAgreeTerms = () => {
    setTermsAgreed(true);
    setTermsDialogOpen(false);
  };

  // ----- Navigation & form handlers -----
  const handleBack = () => {
    if (!isDesktop && currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/signin');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, selectedCountry.dialLength);
      setForm((prev) => ({ ...prev, phone: digitsOnly }));
      setFieldErrors((prev) => ({ ...prev, phone: '' }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result);
      setProfilePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // ----- Validation -----
  const isStep1Valid = useMemo(
    () =>
      form.name.trim() !== '' &&
      form.username.trim() !== '' &&
      !usernameStatus.loading &&
      !(usernameStatus.checked && usernameStatus.exists) &&
      form.gender !== '',
    [form.name, form.username, usernameStatus, form.gender]
  );

  const isStep2Valid = useMemo(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return (
      form.email.trim() !== '' &&
      emailRegex.test(form.email) &&
      form.phone.trim() !== '' &&
      form.phone.length === selectedCountry.dialLength
    );
  }, [form.email, form.phone, selectedCountry.dialLength]);

  const isStep3Valid = useMemo(
    () =>
      form.password !== '' &&
      form.confirmPassword !== '' &&
      form.password === form.confirmPassword &&
      passwordRules.every((rule) => rule.test(form.password)) &&
      termsAgreed,
    [form.password, form.confirmPassword, termsAgreed]
  );

  // ----- Submit -----
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setFieldErrors({});

    const requiredFields = [
      { key: 'name', label: 'Full Name' },
      { key: 'username', label: 'Username' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone Number' },
      { key: 'password', label: 'Password' },
      { key: 'confirmPassword', label: 'Confirm Password' },
      { key: 'gender', label: 'Gender' },
    ];

    const errors = {};
    requiredFields.forEach((field) => {
      if (!form[field.key]) errors[field.key] = `Please fill ${field.label}`;
    });

    // Phone length validation
    if (form.phone && form.phone.length !== selectedCountry.dialLength) {
      errors.phone = `Phone number must be exactly ${selectedCountry.dialLength} digits`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      showPopup(false, errors.phone || 'Please fill all required fields');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' });
      showPopup(false, 'Passwords do not match');
      return;
    }

    if (!passwordRules.every((rule) => rule.test(form.password))) {
      setFieldErrors({ password: 'Password does not meet all requirements' });
      showPopup(false, 'Password does not meet all requirements');
      return;
    }

    if (usernameStatus.checked && usernameStatus.exists) {
      setFieldErrors({ username: 'Username already exists' });
      showPopup(false, 'Username already exists');
      return;
    }

    try {
      isSubmittingRef.current = true;

      const formData = new FormData();
      Object.keys(form).forEach((key) => {
        if (key === 'phone') {
          formData.append(key, `${selectedCountry.code} ${form[key]}`);
        } else {
          formData.append(key, form[key]);
        }
      });
      formData.append('countryCode', selectedCountry.code);
      formData.append('profileImage', profileImage);

      let response;
      let lastError;

      // 1. Primary attempt
      try {
        response = await fetch(`${API_BASE_URL}/api/signup`, { method: 'POST', body: formData });
      } catch (err) {
        lastError = err;
        console.warn('⚠️ Primary signup fetch failed or blocked by client:', err);
      }

      const isLocal =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

      // 2. Relative proxy fallback (localhost only)
      if (!response && isLocal) {
        try {
          const fallbackRes = await fetch('/api/signup', { method: 'POST', body: formData });
          const ct = fallbackRes.headers.get('content-type') || '';
          if (ct.includes('application/json')) response = fallbackRes;
        } catch (err) {
          console.warn('⚠️ Relative proxy fallback failed:', err);
        }
      }

      // 3. Production backend fallback (localhost only)
      if (!response && isLocal && !API_BASE_URL.includes('5000')) {
        try {
          response = await fetch('https://juicyapp.in/api/signup', { method: 'POST', body: formData });
        } catch (err) {
          console.warn('⚠️ Local backend fallback failed:', err);
        }
      }

      if (!response) throw lastError || new Error('Signup request failed');

      const data = await response.json();
      console.log('📋 Signup Response:', { status: response.status, data, field: data.field, message: data.message });

      if (response.ok) {
        setRegisterSuccessOpen(true);
        setTimeout(() => {
          setRegisterSuccessOpen(false);
          navigate('/signin', { replace: true });
        }, 2000);
      } else {
        isSubmittingRef.current = false;
        if (response.status === 409) {
          const message = data.message || 'Registration failed';
          if (data.field) {
            setFieldErrors({ [data.field]: message });
          }
          showPopup(false, message);
        } else {
          console.log('❌ Registration error:', data.message);
          showPopup(false, data.message || 'Registration failed');
        }
      }
    } catch (error) {
      isSubmittingRef.current = false;
      console.error('❌ Error:', error);
      const isBlocked = error?.message?.includes('Failed to fetch') || error?.name === 'TypeError';
      const errorMessage = isBlocked
        ? 'Request blocked by browser extension (AdBlock / Brave Shields). Please turn off ad blocker for this site.'
        : error.message || 'Something went wrong. Please try again.';
      showPopup(false, errorMessage, 4500);
    }
  };

  // ----- Shared input style helpers -----
  const genderOptions = [
    { value: 'Male', icon: '♂', label: 'Male' },
    { value: 'Female', icon: '♀', label: 'Female' },
    { value: 'Other', icon: '⚧', label: 'Other' },
  ];

  const GoogleButton = ({ withRef = false }) => (
    <>
      <Button
        fullWidth
        variant="outlined"
        onClick={handleGoogleSignInClick}
        startIcon={
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
        }
        sx={{
          height: 48,
          borderRadius: '9999px',
          textTransform: 'none',
          fontWeight: 700,
          fontSize: '0.93rem',
          color: C.text,
          borderColor: 'rgba(77, 69, 147, 0.36)',
          borderWidth: '1.5px',
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 8px rgba(17, 21, 48, 0.06)',
          transition: 'all 0.25s ease',
          '&:hover': {
            backgroundColor: C.lavenderSoft,
            borderColor: C.red,
            transform: 'translateY(-1px)',
            boxShadow: '0 6px 16px rgba(77, 69, 147, 0.18)',
          },
        }}
      >
        Sign in with Google
      </Button>
      <Box
        ref={withRef ? googleBtnRef : undefined}
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0.01,
          zIndex: 2,
          overflow: 'hidden',
          display: googleClientId && !window.Capacitor?.isNativePlatform?.() ? 'block' : 'none',
          pointerEvents: window.Capacitor?.isNativePlatform?.() ? 'none' : 'auto',
          '& iframe': {
            width: '100% !important',
            height: '100% !important',
            transform: 'scale(1.2)',
            transformOrigin: 'top left',
            cursor: 'pointer',
          },
        }}
      />
    </>
  );

  const OrDivider = ({ my = 2 }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', my, width: '100%' }}>
      <Divider sx={{ flexGrow: 1, borderColor: BORDER_GRAY }} />
      <Typography
        variant="body2"
        sx={{ px: 1.5, color: C.red, fontSize: '0.78rem', fontWeight: 700, letterSpacing: 0.5 }}
      >
        ✨ OR ✨
      </Typography>
      <Divider sx={{ flexGrow: 1, borderColor: BORDER_GRAY }} />
    </Box>
  );

  const SignInLink = ({ mt = 2 }) => (
    <Grid container justifyContent="center" sx={{ mt }}>
      <Grid item>
        <Typography variant="body2" sx={{ color: TEXT_GRAY, fontSize: '0.88rem' }}>
          Already have an account?{' '}
          <Link
            component={RouterLink}
            to="/signin"
            variant="body2"
            sx={{
              color: C.green,
              fontWeight: 700,
              textDecoration: 'none',
              ml: 0.5,
              '&:hover': { textDecoration: 'underline', opacity: 0.85 },
            }}
          >
            Sign In
          </Link>
        </Typography>
      </Grid>
    </Grid>
  );

  // ----- Step contents -----
  const renderStep1Content = (isDesktopView = false) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, flex: 1 }}>
      <Box sx={{ textAlign: 'center', mb: 1 }}>
        {profilePreview && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
            <Box
              component="img"
              src={profilePreview}
              alt="Profile Preview"
              sx={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                objectFit: 'cover',
                border: `3px solid ${C.gold}`,
                boxShadow: `0 6px 20px ${C.red}40`,
              }}
            />
          </Box>
        )}
        <Button
          variant="outlined"
          onClick={() => setProfileOpen(true)}
          sx={{
            borderColor: C.red,
            color: C.red,
            borderRadius: '20px',
            textTransform: 'none',
            fontWeight: 600,
            px: 2.5,
            py: 0.7,
            fontSize: '0.86rem',
            backgroundColor: `${C.red}08`,
            transition: 'all 0.2s ease',
            '&:hover': {
              backgroundColor: `${C.red}15`,
              borderColor: C.deepRed,
              transform: 'translateY(-1px)',
            },
          }}
        >
          {profilePreview ? '✨ Change Profile Photo' : '📸 Add Profile Photo'}
        </Button>
      </Box>

      <TextField fullWidth label="Full Name" name="name" value={form.name} onChange={handleChange} sx={textFieldSx} />

      <TextField
        fullWidth
        label="Username"
        name="username"
        value={form.username}
        onChange={handleChange}
        error={!!fieldErrors.username || (usernameStatus.checked && usernameStatus.exists)}
        helperText={
          fieldErrors.username ||
          (usernameStatus.checked && usernameStatus.exists
            ? 'Username is already taken'
            : usernameStatus.checked && !usernameStatus.exists && form.username
              ? 'Username is available'
              : '')
        }
        InputProps={{
          endAdornment:
            form.username && usernameStatus.checked ? (
              <InputAdornment position="end">
                {usernameStatus.exists ? (
                  <CancelRoundedIcon sx={{ color: C.brightRed }} />
                ) : (
                  <CheckCircleRoundedIcon sx={{ color: C.emerald }} />
                )}
              </InputAdornment>
            ) : null,
        }}
        sx={textFieldSx}
      />

      {/* Gender */}
      <Box sx={{ textAlign: 'left', mt: 0.5 }}>
        <Typography sx={{ fontSize: '0.84rem', color: TEXT_GRAY, mb: 0.8, ml: 0.5, fontWeight: 600 }}>
          Gender
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {genderOptions.map((option) => {
            const isSelected = form.gender === option.value;
            return (
              <Box
                key={option.value}
                onClick={() => handleChange({ target: { name: 'gender', value: option.value } })}
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.4,
                  py: 1.2,
                  px: 1,
                  borderRadius: '16px',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? `${C.red}12` : C.inputBg,
                  border: `1.5px solid ${isSelected ? C.red : BORDER_GRAY}`,
                  boxShadow: isSelected ? `0 4px 16px ${C.red}30` : 'none',
                  transition: 'all 0.25s ease',
                  '&:hover': { borderColor: C.red, transform: 'translateY(-2px)' },
                  '&:active': { transform: 'scale(0.98)' },
                }}
              >
                <Typography
                  sx={{
                    fontSize: '1.4rem',
                    lineHeight: 1,
                    color: isSelected ? C.red : TEXT_GRAY,
                    transition: 'transform 0.25s ease',
                    transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                  }}
                >
                  {option.icon}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.8rem',
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? C.red : TEXT_GRAY,
                    transition: 'all 0.25s ease',
                  }}
                >
                  {option.label}
                </Typography>
                <Box
                  sx={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    border: `2px solid ${isSelected ? C.red : 'rgba(30, 58, 138, 0.3)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mt: 0.2,
                    transition: 'all 0.25s ease',
                  }}
                >
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      backgroundColor: isSelected ? C.red : 'transparent',
                      transition: 'all 0.25s ease',
                      transform: isSelected ? 'scale(1)' : 'scale(0)',
                    }}
                  />
                </Box>
              </Box>
            );
          })}
        </Box>
        {fieldErrors.gender && (
          <Typography sx={{ fontSize: '0.75rem', color: C.deepRed, mt: 0.5, ml: 0.5 }}>
            {fieldErrors.gender}
          </Typography>
        )}
      </Box>

      <TextField
        fullWidth
        type="date"
        label="Date of Birth"
        name="dob"
        value={form.dob}
        onChange={handleChange}
        InputLabelProps={{ shrink: true }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <CakeIcon sx={{ color: C.red, fontSize: '1.15rem' }} />
            </InputAdornment>
          ),
        }}
        sx={textFieldSx}
      />

      <TextField
        fullWidth
        multiline
        rows={2}
        label="About Me / Bio"
        name="about"
        placeholder="Tell friends a little about yourself or your vibe..."
        value={form.about}
        onChange={handleChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
              <InfoIcon sx={{ color: C.red, fontSize: '1.15rem' }} />
            </InputAdornment>
          ),
        }}
        sx={{
          ...textFieldSx,
          '& .MuiInputBase-root': {
            ...textFieldSx['& .MuiInputBase-root'],
            height: 'auto',
            minHeight: 74,
            py: 1,
          },
        }}
      />

      {!isDesktopView && (
        <Button
          variant="contained"
          fullWidth
          onClick={() => setCurrentStep(2)}
          disabled={!isStep1Valid}
          sx={{ ...primaryButtonSx, mt: 1.5 }}
        >
          Next ✨
        </Button>
      )}
    </Box>
  );

  const renderStep2Content = (isDesktopView = false) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, flex: 1, justifyContent: 'space-between' }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
        <TextField
          fullWidth
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={!!fieldErrors.email}
          helperText={fieldErrors.email}
          sx={textFieldSx}
        />

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
          <Box
            onClick={() => setCountrySelectOpen(true)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1.5,
              borderRadius: '16px',
              backgroundColor: C.inputBg,
              border: `1.5px solid ${BORDER_GRAY}`,
              cursor: 'pointer',
              minWidth: 85,
              height: 54,
              userSelect: 'none',
              transition: 'all 0.2s',
              '&:hover': { borderColor: C.red, boxShadow: `0 0 0 3px ${C.red}15` },
            }}
          >
            <Typography sx={{ fontSize: '1.25rem', lineHeight: 1 }}>{selectedCountry.flag}</Typography>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: INPUT_TEXT_COLOR, whiteSpace: 'nowrap' }}>
              {selectedCountry.code}
            </Typography>
            <Typography sx={{ fontSize: '0.65rem', color: TEXT_GRAY }}>▼</Typography>
          </Box>

          <TextField
            fullWidth
            required
            label="Phone Number"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            inputProps={{ maxLength: selectedCountry.dialLength, inputMode: 'numeric', pattern: '[0-9]*' }}
            placeholder={`${selectedCountry.dialLength} digits`}
            error={!!fieldErrors.phone}
            helperText={
              fieldErrors.phone
                ? fieldErrors.phone
                : form.phone && form.phone.length === selectedCountry.dialLength
                  ? '✓ Valid phone number'
                  : `Enter ${selectedCountry.dialLength} digits (required)`
            }
            FormHelperTextProps={{
              sx: {
                color: fieldErrors.phone
                  ? C.brightRed
                  : form.phone && form.phone.length === selectedCountry.dialLength
                    ? C.emerald
                    : C.textGray,
                fontWeight: fieldErrors.phone ? 600 : 400,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocalPhoneIcon sx={{ color: C.red, fontSize: '1.1rem' }} />
                </InputAdornment>
              ),
            }}
            sx={textFieldSx}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <TextField
            fullWidth
            label="City"
            name="city"
            placeholder="e.g. Chennai"
            value={form.city}
            onChange={handleChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocationOnIcon sx={{ color: C.red, fontSize: '1.15rem' }} />
                </InputAdornment>
              ),
            }}
            sx={textFieldSx}
          />
          <TextField
            fullWidth
            label="Country"
            name="country"
            placeholder="e.g. India"
            value={form.country}
            onChange={handleChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PublicIcon sx={{ color: C.red, fontSize: '1.15rem' }} />
                </InputAdornment>
              ),
            }}
            sx={textFieldSx}
          />
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1.5,
            borderRadius: '16px',
            backgroundColor: C.inputBg,
            border: `1.5px solid ${BORDER_GRAY}`,
            transition: 'all 0.25s ease',
            '&:hover': { borderColor: C.red },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <SecurityIcon sx={{ color: form.profileVisible ? C.emerald : C.goldDeep, fontSize: '1.35rem' }} />
            <Box>
              <Typography sx={{ fontSize: '0.86rem', fontWeight: 600, color: INPUT_TEXT_COLOR, lineHeight: 1.2 }}>
                Profile Visibility
              </Typography>
              <Typography sx={{ fontSize: '0.72rem', color: TEXT_GRAY, mt: 0.3 }}>
                {form.profileVisible ? 'Visible to nearby discovery & friends' : 'Hidden from discovery search'}
              </Typography>
            </Box>
          </Box>
          <Switch
            checked={form.profileVisible}
            onChange={(e) => setForm((prev) => ({ ...prev, profileVisible: e.target.checked }))}
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': { color: C.red },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: C.red },
            }}
          />
        </Box>
      </Box>

      {!isDesktopView && (
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5 }}>
          <Button variant="outlined" onClick={() => setCurrentStep(1)} sx={{ ...outlinedButtonSx, flex: 1 }}>
            Back
          </Button>
          <Button
            variant="contained"
            onClick={() => setCurrentStep(3)}
            disabled={!isStep2Valid}
            sx={{ ...primaryButtonSx, flex: 1 }}
          >
            Next ✨
          </Button>
        </Box>
      )}

      {isDesktopView && (
        <Box
          sx={{
            mt: 'auto',
            pt: 2,
            p: 1.5,
            borderRadius: '16px',
            backgroundColor: 'rgba(77, 69, 147, 0.06)',
            border: '1px dashed rgba(77, 69, 147, 0.32)',
            display: 'flex',
            alignItems: 'center',
            gap: 1.2,
          }}
        >
          <SecurityIcon sx={{ color: C.green, fontSize: '1.3rem', flexShrink: 0 }} />
          <Typography sx={{ fontSize: '0.78rem', color: TEXT_GRAY, lineHeight: 1.4 }}>
            Your privacy is our priority. Your mobile & email are encrypted and never publicly exposed.
          </Typography>
        </Box>
      )}
    </Box>
  );

  const renderStep3Content = (isDesktopView = false) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, flex: 1 }}>
      <TextField
        fullWidth
        type={showPassword ? 'text' : 'password'}
        label="Password"
        name="password"
        value={form.password}
        onChange={handleChange}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword((s) => !s)}
                edge="end"
                sx={{ color: TEXT_GRAY, '&:hover': { color: C.red } }}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={textFieldSx}
      />

      <TextField
        fullWidth
        type={showConfirmPassword ? 'text' : 'password'}
        label="Confirm Password"
        name="confirmPassword"
        value={form.confirmPassword}
        onChange={handleChange}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowConfirmPassword((s) => !s)}
                edge="end"
                sx={{ color: TEXT_GRAY, '&:hover': { color: C.red } }}
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={textFieldSx}
      />

      <Box sx={{ mt: 0.5, mb: 0.5, px: 0.5 }}>
        {passwordRules.map((rule, idx) => {
          const passed = rule.test(form.password);
          return (
            <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              {passed ? (
                <CheckCircleRoundedIcon sx={{ color: C.emerald, fontSize: 18 }} />
              ) : (
                <CancelRoundedIcon sx={{ color: C.brightRed, fontSize: 18 }} />
              )}
              <Typography
                variant="caption"
                sx={{
                  color: passed ? C.emerald : C.brightRed,
                  fontWeight: passed ? 'bold' : 'normal',
                  fontSize: { xs: '0.75rem', sm: '0.82rem' },
                }}
              >
                {rule.label}
              </Typography>
            </Box>
          );
        })}
      </Box>

      <Box sx={{ mt: 0.5 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={termsAgreed}
              onChange={(e) => setTermsAgreed(e.target.checked)}
              sx={{ color: TEXT_GRAY, '&.Mui-checked': { color: C.red } }}
            />
          }
          label={
            <Typography sx={{ fontSize: '0.88rem', color: TEXT_GRAY }}>
              I agree to the{' '}
              <Link
                component="button"
                type="button"
                variant="body2"
                sx={{
                  color: C.red,
                  textDecoration: 'none',
                  fontWeight: 600,
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline' },
                }}
                onClick={(e) => {
                  e.preventDefault();
                  setTermsDialogOpen(true);
                }}
              >
                Terms & Conditions
              </Link>
            </Typography>
          }
        />
      </Box>

      {!isDesktopView ? (
        <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5 }}>
          <Button variant="outlined" onClick={() => setCurrentStep(2)} sx={{ ...outlinedButtonSx, flex: 1 }}>
            Back
          </Button>
          <Button type="submit" variant="contained" disabled={!isStep3Valid} sx={{ ...primaryButtonSx, flex: 1 }}>
            Register 🎉
          </Button>
        </Box>
      ) : (
        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={!isStep3Valid}
          sx={{ ...primaryButtonSx, mt: 1 }}
        >
          Register 🎉
        </Button>
      )}

      {isDesktopView && (
        <>
          <OrDivider my={1.8} />
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: 48,
            }}
          >
            <GoogleButton withRef />
          </Box>
          <SignInLink mt={2} />
        </>
      )}
    </Box>
  );

  // ----- Render -----
  return (
    <>
      {/* PAGE VIEWPORT */}
      <Box
        sx={{
          minHeight: '100dvh',
          width: '100%',
          background: C.pageGradient,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          position: 'relative',
          overflowX: isCompactTopMode ? 'clip' : 'hidden',
          overflowY: isCompactTopMode ? 'visible' : 'auto',
          ...(isCompactTopMode
            ? { pt: 0, pb: 2 }
            : { py: { xs: 2.5, sm: 3.5, md: 4.5 } }),
          px: { xs: 2, sm: 3, md: 4 },
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
          ...FONT_SX,
        }}
      >
        <StringLights />

        {/* Desktop back button */}
        <Tooltip title={isDesktop ? 'Back to Sign In' : currentStep > 1 ? 'Previous Step' : 'Back'}>
          <IconButton
            onClick={handleBack}
            aria-label="Back"
            sx={{
              display: { xs: 'none', md: 'flex' },
              position: 'fixed',
              top: { md: 24, lg: 32 },
              left: { md: 24, lg: 32 },
              zIndex: 100,
              width: 44,
              height: 44,
              borderRadius: '50%',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              color: C.lavender,
              border: '1px solid rgba(253, 224, 71, 0.45)',
              backgroundColor: 'rgba(20, 23, 51, 0.72)',
              boxShadow: '0 8px 24px rgba(6, 9, 28, 0.45)',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              '&:hover': {
                backgroundColor: 'rgba(77, 69, 147, 0.85)',
                color: '#ffffff',
                transform: 'translateY(-2px) scale(1.05)',
                boxShadow: '0 10px 28px rgba(77, 69, 147, 0.45)',
              },
              '&:active': { transform: 'scale(0.96)' },
            }}
          >
            <ArrowBackIcon sx={{ fontSize: 24 }} />
          </IconButton>
        </Tooltip>

        <SnowLayer flakes={snowflakes} />
        <SparkleLayer sparkles={sparkles} />
        <OrnamentOrbs isLoaded={isLoaded} solid={C.red} />

        <Container
          component="main"
          maxWidth={false}
          sx={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 0,
            width: '100%',
            maxWidth: isDesktop ? { md: 1050, lg: 1220, xl: 1300 } : { xs: 440, sm: 560 },
            mx: 'auto',
            transition: 'max-width 0.3s ease',
          }}
        >
          {/* Compact sticky logo bar (mobile, while typing) */}
          <Box
            sx={{
              position: 'sticky',
              top: 'env(safe-area-inset-top, 0px)',
              zIndex: 10,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              maxHeight: isCompactTopMode ? 64 : 0,
              opacity: isCompactTopMode ? 1 : 0,
              py: isCompactTopMode ? 1 : 0,
              backgroundColor: 'rgba(20, 23, 51, 0.94)',
              backdropFilter: 'blur(12px)',
              borderBottom: isCompactTopMode ? '1px solid rgba(212, 207, 255, 0.18)' : 'none',
              borderRadius: '0 0 18px 18px',
              pointerEvents: 'none',
              transition: 'max-height 0.3s ease, opacity 0.25s ease, padding 0.3s ease',
            }}
          >
            <Box
              component="img"
              src={juiceeLogo}
              alt="Juicy"
              sx={{
                height: 40,
                maxWidth: 140,
                objectFit: 'contain',
                userSelect: 'none',
                WebkitUserDrag: 'none',
              }}
            />
          </Box>

          {/* Hero block (collapses smoothly on mobile when a field is focused) */}
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              overflow: isCompactTopMode ? 'hidden' : 'visible',
              maxHeight: isCompactTopMode ? 0 : 700,
              opacity: isCompactTopMode ? 0 : 1,
              transform: isCompactTopMode ? 'translateY(-16px) scale(0.96)' : 'none',
              pointerEvents: isCompactTopMode ? 'none' : 'auto',
              transition: 'max-height 0.35s ease, opacity 0.25s ease, transform 0.3s ease',
            }}
          >
            {/* Holiday badge */}
            <Box
              sx={{
                mb: 1.4,
                px: 2,
                py: 0.45,
                borderRadius: '999px',
                background: 'rgba(212, 207, 255, 0.14)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(253, 224, 71, 0.52)',
                animation: `${badgePulse} 2.4s ease-in-out infinite`,
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: '0.7rem', sm: '0.78rem' },
                  fontWeight: 700,
                  color: C.gold,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}
              >
                ✨ Happy New Year 2027 ✨
              </Typography>
            </Box>

            {/* Logo inside glowing lavender pill for sharp contrast on midnight sky */}
            <Box
              sx={{
                position: 'relative',
                width: { xs: 196, sm: 230, md: 250 },
                height: { xs: 70, sm: 80, md: 88 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 1.4,
                perspective: '1200px',
                transformStyle: 'preserve-3d',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  width: { xs: 130, sm: 165 },
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: '#8b7eff',
                  filter: 'blur(12px)',
                  animation: isLoaded ? `${shadowPulse} 4.2s ease-in-out infinite` : 'none',
                }}
              />
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  px: 2.5,
                  py: 1,
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, rgba(244, 242, 255, 0.96) 0%, rgba(212, 207, 255, 0.92) 100%)',
                  border: '1.5px solid rgba(253, 224, 71, 0.55)',
                  boxShadow: '0 10px 30px rgba(8, 10, 28, 0.45), 0 0 22px rgba(155, 146, 240, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transformStyle: 'preserve-3d',
                  overflow: 'hidden',
                  animation: isLoaded
                    ? `${logoTumbleIn} 1.1s cubic-bezier(0.18, 0.75, 0.2, 1) forwards, ${logoFloat} 4.2s ease-in-out 1.1s infinite`
                    : 'none',
                  opacity: isLoaded ? 1 : 0,
                }}
              >
                <Box
                  component="img"
                  src={juiceeLogo}
                  alt="Juicy New Year 2027 Logo"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    zIndex: 2,
                    userSelect: 'none',
                    WebkitUserDrag: 'none',
                    imageRendering: '-webkit-optimize-contrast',
                    backfaceVisibility: 'hidden',
                  }}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: '-10%',
                    left: '-20%',
                    width: '24%',
                    height: '120%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)',
                    filter: 'blur(4px)',
                    transform: 'translateX(-160%) skewX(-18deg)',
                    pointerEvents: 'none',
                    zIndex: 3,
                    animation: isLoaded ? `${logoLightSweep} 3s ease-in-out 1.2s infinite` : 'none',
                  }}
                />
              </Box>
            </Box>

            {/* Title */}
            <Typography
              component="h1"
              variant="h4"
              sx={{
                mt: 0.4,
                fontFamily: NEW_YEAR_COLORS.serifFont,
                fontWeight: 700,
                letterSpacing: '0.01em',
                background: 'linear-gradient(180deg, #f4f2ff 0%, #c4c0ff 55%, #9b92f0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 16px rgba(132, 128, 240, 0.35))',
                fontSize: { xs: '1.95rem', sm: '2.35rem', md: '2.5rem' },
                textAlign: 'center',
                animation: isLoaded ? `${subtleFadeIn} 0.7s ease-out 0.2s forwards` : 'none',
                opacity: isLoaded ? 1 : 0,
              }}
            >
              Create Account
            </Typography>

            <Typography
              sx={{
                mt: 0.5,
                color: 'rgba(220, 224, 255, 0.84)',
                fontSize: { xs: '0.84rem', sm: '0.94rem' },
                fontWeight: 500,
                textAlign: 'center',
                letterSpacing: 0.2,
                maxWidth: 460,
                animation: isLoaded ? `${subtleFadeIn} 0.7s ease-out 0.35s forwards` : 'none',
                opacity: isLoaded ? 1 : 0,
              }}
            >
              ✨ Celebrate New Year 2027 — create your account &amp; connect with friends! ✨
            </Typography>

            <CountdownPill days={daysToXmas} />
          </Box>

          {/* FORMS */}
          {isDesktop ? (
            <form onSubmit={handleSubmit} style={{ width: '100%', marginTop: 16 }}>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { md: 'repeat(3, 1fr)' },
                  gap: { md: 2.5, lg: 3 },
                  width: '100%',
                  alignItems: 'stretch',
                }}
              >
                <Paper elevation={0} sx={cardSx('0.1s')}>
                  <StepBadge
                    number={1}
                    complete={isStep1Valid}
                    title="Personal Details"
                    subtitle="Profile & basic info"
                  />
                  <Divider sx={{ mb: 2, borderColor: BORDER_GRAY }} />
                  {renderStep1Content(true)}
                </Paper>

                <Paper elevation={0} sx={cardSx('0.2s')}>
                  <StepBadge
                    number={2}
                    complete={isStep2Valid}
                    title="Contact & Location"
                    subtitle="Phone, email & discovery"
                  />
                  <Divider sx={{ mb: 2, borderColor: BORDER_GRAY }} />
                  {renderStep2Content(true)}
                </Paper>

                <Paper elevation={0} sx={cardSx('0.3s')}>
                  <StepBadge
                    number={3}
                    complete={isStep3Valid}
                    title="Security & Access"
                    subtitle="Password & registration"
                  />
                  <Divider sx={{ mb: 2, borderColor: BORDER_GRAY }} />
                  {renderStep3Content(true)}
                </Paper>
              </Box>
            </form>
          ) : (
            <Paper
              ref={cardRef}
              onFocus={handleMobileFieldFocus}
              onBlur={handleMobileFieldBlur}
              elevation={0}
              sx={{ ...cardSx('0.1s'), width: '100%', overflow: 'visible', mt: isCompactTopMode ? 1.5 : 3 }}
            >
              <NewYear2027Candles
                width={72}
                style={{ top: -21, right: 20 }}
              />
              {/* Step indicator */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2.5 }}>
                <Typography
                  sx={{
                    fontSize: { xs: '0.84rem', sm: '0.92rem' },
                    fontWeight: 700,
                    color: C.red,
                    mb: 1.2,
                    letterSpacing: 0.3,
                    textAlign: 'center',
                  }}
                >
                  ✨ Step {currentStep} of 3 —{' '}
                  {currentStep === 1
                    ? 'Name & Profile'
                    : currentStep === 2
                      ? 'Contact & Verification'
                      : 'Password & Security'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, width: '100%', maxWidth: { xs: 260, sm: 340 }, justifyContent: 'center' }}>
                  {[1, 2, 3].map((s) => (
                    <Box
                      key={s}
                      sx={{
                        flex: 1,
                        height: 6,
                        borderRadius: 3,
                        background:
                          s === currentStep
                            ? 'linear-gradient(90deg, #4d4593 0%, #9b92f0 55%, #fde08a 100%)'
                            : s < currentStep
                              ? C.emerald
                              : 'rgba(29, 44, 107, 0.14)',
                        boxShadow: s === currentStep ? '0 0 10px rgba(155, 146, 240, 0.5)' : 'none',
                        transition: 'all 0.35s ease',
                      }}
                    />
                  ))}
                </Box>
              </Box>

              <form
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}
              >
                {currentStep === 1 && renderStep1Content(false)}
                {currentStep === 2 && renderStep2Content(false)}
                {currentStep === 3 && renderStep3Content(false)}
              </form>

              <OrDivider />

              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: 48,
                }}
              >
                <GoogleButton />
              </Box>

              <SignInLink mt={3} />
            </Paper>
          )}
        </Container>
      </Box>

      {/* COUNTRY CODE MODAL */}
      <Dialog
        open={countrySelectOpen}
        onClose={() => setCountrySelectOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '24px',
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.14), 0 0 24px ${C.red}20`,
            p: 1,
          },
        }}
      >
        <DialogTitle
          sx={{ color: C.red, fontFamily: FONT_STACK, fontWeight: 700, textAlign: 'center', fontSize: '1.4rem' }}
        >
          ✨ Select Country ✨
        </DialogTitle>
        <DialogContent sx={{ p: 1.5, maxHeight: '60vh', overflowY: 'auto' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {COUNTRIES.map((country, idx) => {
              const selected = selectedCountry.name === country.name;
              return (
                <Box
                  key={idx}
                  onClick={() => {
                    setSelectedCountry(country);
                    setCountrySelectOpen(false);
                    setForm((prev) => ({ ...prev, phone: '', country: country.name }));
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 1.5,
                    borderRadius: '16px',
                    cursor: 'pointer',
                    backgroundColor: selected ? `${C.red}15` : 'transparent',
                    border: `1.5px solid ${selected ? C.red : 'transparent'}`,
                    transition: 'all 0.2s ease',
                    '&:hover': { backgroundColor: `${C.red}10`, borderColor: C.red },
                  }}
                >
                  <Typography sx={{ fontSize: '1.4rem' }}>{country.flag}</Typography>
                  <Box sx={{ flex: 1 }}>
                    <Typography sx={{ fontWeight: 'bold', color: INPUT_TEXT_COLOR, fontSize: '0.92rem' }}>
                      {country.name}
                    </Typography>
                    <Typography sx={{ fontSize: '0.82rem', color: TEXT_GRAY }}>
                      {country.code} • {country.dialLength} digits
                    </Typography>
                  </Box>
                  {selected && <CheckCircleRoundedIcon sx={{ color: C.red }} />}
                </Box>
              );
            })}
          </Box>
        </DialogContent>
      </Dialog>

      {/* PROFILE PHOTO MODAL */}
      <Dialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '24px',
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.14), 0 0 24px ${C.red}20`,
            p: 1.5,
          },
        }}
      >
        <DialogTitle
          sx={{ color: C.red, fontFamily: FONT_STACK, fontWeight: 700, textAlign: 'center', fontSize: '1.4rem' }}
        >
          🎅 Add Profile Photo
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2.5, py: 1 }}>
            <Box
              component="img"
              src={profilePreview || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}
              alt="Profile"
              sx={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                objectFit: 'cover',
                border: `4px solid ${C.gold}`,
                boxShadow: `0 8px 24px ${C.red}30`,
              }}
            />
            <Button component="label" variant="outlined" sx={{ ...outlinedButtonSx, height: 46, px: 3, fontSize: '0.9rem' }}>
              Upload Profile Photo
              <input type="file" accept="image/*" hidden onChange={handleProfileImageChange} />
            </Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Button onClick={() => setProfileOpen(false)} sx={{ ...primaryButtonSx, height: 44, px: 4 }}>
            Done
          </Button>
        </DialogActions>
      </Dialog>

      {/* POPUP (bottom toast) */}
      <Dialog
        open={popup.open}
        TransitionComponent={Transition}
        keepMounted
        PaperProps={{
          sx: {
            ...FONT_SX,
            position: 'fixed',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%) !important',
            bgcolor: WHITE,
            borderRadius: '20px',
            minWidth: 300,
            maxWidth: '90vw',
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 16px 36px rgba(0,0,0,0.12), 0 0 20px ${C.red}20`,
            display: 'flex',
            alignItems: 'center',
            px: 2.5,
            py: 1.75,
            zIndex: 1500,
          },
        }}
        hideBackdrop
      >
        <DialogContent sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 0 }}>
          {popup.success ? (
            <CheckCircleRoundedIcon sx={{ color: C.emerald, fontSize: 34 }} />
          ) : (
            <CancelRoundedIcon sx={{ color: C.brightRed, fontSize: 34 }} />
          )}
          <Typography
            variant="subtitle1"
            sx={{
              color: popup.success ? C.red : C.brightRed,
              fontWeight: 600,
              fontFamily: FONT_STACK,
              letterSpacing: '0.01em',
              fontSize: '1rem',
            }}
          >
            {popup.message}
          </Typography>
        </DialogContent>
      </Dialog>

      {/* REGISTRATION COMPLETE */}
      <Dialog
        open={registerSuccessOpen}
        TransitionComponent={Transition}
        keepMounted
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(27, 94, 32, 0.35)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          },
        }}
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '28px',
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `2px solid ${C.gold}`,
            boxShadow: `0 24px 60px rgba(0, 0, 0, 0.18), 0 0 35px ${C.red}40`,
            px: { xs: 3.5, sm: 4.5 },
            py: { xs: 3.5, sm: 4 },
            minWidth: { xs: 290, sm: 350 },
            maxWidth: '90vw',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            zIndex: 1600,
          },
        }}
      >
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 0 }}>
          <Box
            sx={{
              width: 76,
              height: 76,
              borderRadius: '50%',
              backgroundColor: `${C.red}15`,
              border: `3px solid ${C.red}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 28px ${C.gold}80`,
              mb: 2,
              animation: 'popScale 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              '@keyframes popScale': {
                '0%': { transform: 'scale(0.4)', opacity: 0 },
                '100%': { transform: 'scale(1)', opacity: 1 },
              },
            }}
          >
            <CheckRoundedIcon
              sx={{
                color: C.red,
                fontSize: 50,
                filter: `drop-shadow(0 2px 6px ${C.red}60)`,
              }}
            />
          </Box>
          <Typography
            sx={{
              color: C.red,
              fontWeight: 700,
              fontFamily: FONT_STACK,
              fontSize: { xs: '1.15rem', sm: '1.3rem' },
              letterSpacing: '0.01em',
              lineHeight: 1.4,
              textAlign: 'center',
            }}
          >
            ✨ Kindly login to vibe with Juicy 2027 ✨
          </Typography>
        </DialogContent>
      </Dialog>

      {/* TERMS & CONDITIONS */}
      <Dialog
        open={termsDialogOpen}
        onClose={() => {
          if (!termsAgreed) {
            setTermsDialogOpen(false);
            setTermsScrolled(false);
          }
        }}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '24px',
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.14), 0 0 24px ${C.red}20`,
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 'bold',
            fontSize: '1.3rem',
            fontFamily: FONT_STACK,
            background: `linear-gradient(135deg, ${C.red}, ${C.deepRed})`,
            color: '#fff',
            borderRadius: '24px 24px 0 0',
            textAlign: 'center',
            py: 2,
          }}
        >
          ✨ Terms & Conditions ✨
        </DialogTitle>
        <DialogContent
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 3,
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-track': { background: C.inputBg, borderRadius: '10px' },
            '&::-webkit-scrollbar-thumb': { background: C.red, borderRadius: '10px' },
          }}
          onScroll={handleTermsScroll}
        >
          <Typography
            component="pre"
            sx={{
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              fontFamily: 'inherit',
              fontSize: '0.88rem',
              lineHeight: 1.8,
              color: TEXT_GRAY,
              fontWeight: 400,
            }}
          >
            {TERMS_CONTENT}
          </Typography>
        </DialogContent>

        {!termsScrolled && (
          <Box sx={{ p: 1.5, bgcolor: `${C.gold}40`, textAlign: 'center', borderTop: `1px solid ${BORDER_GRAY}` }}>
            <Typography sx={{ fontSize: '0.85rem', color: C.deepRed, fontWeight: 600 }}>
              ⬇️ Scroll to the bottom to agree
            </Typography>
          </Box>
        )}

        <DialogActions sx={{ p: 2.5, borderTop: `1px solid ${BORDER_GRAY}`, gap: 1.5 }}>
          <Button
            variant="outlined"
            sx={{ ...outlinedButtonSx, height: 44, px: 3 }}
            onClick={() => {
              setTermsDialogOpen(false);
              setTermsScrolled(false);
            }}
          >
            Decline
          </Button>
          <Button
            variant="contained"
            disabled={!termsScrolled}
            sx={{ ...primaryButtonSx, height: 44, px: 3 }}
            onClick={handleAgreeTerms}
          >
            I Agree
          </Button>
        </DialogActions>
      </Dialog>

      {/* GOOGLE CONFIG */}
      <Dialog
        open={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '24px',
            p: 1,
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.14), 0 0 24px ${C.red}20`,
          },
        }}
      >
        <DialogTitle
          sx={{ color: C.red, fontFamily: FONT_STACK, fontWeight: 700, textAlign: 'center', fontSize: '1.3rem' }}
        >
          Google Sign-In Configuration
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: TEXT_GRAY, mb: 2, textAlign: 'center' }}>
            {googleClientId
              ? 'Paste a Google ID Token or enter a new Google Client ID below:'
              : 'Enter your Google OAuth Client ID (.apps.googleusercontent.com) or Google ID Token to enable Google Sign-In:'}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label={googleClientId ? 'Google ID Token / Client ID' : 'Google Client ID or ID Token'}
            placeholder={googleClientId ? 'Paste Google ID Token...' : 'your-client-id.apps.googleusercontent.com'}
            value={googleTokenInput}
            onChange={(e) => setGoogleTokenInput(e.target.value)}
            sx={textFieldSx}
          />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 2, gap: 1.5 }}>
          <Button onClick={() => setGoogleModalOpen(false)} sx={{ ...outlinedButtonSx, height: 42, px: 3 }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleManualGoogleSubmit} sx={{ ...primaryButtonSx, height: 42, px: 3 }}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* GOOGLE PHONE PROMPT */}
      <Dialog
        open={phoneModalOpen}
        TransitionComponent={Transition}
        keepMounted
        disableEscapeKeyDown={isNewGoogleUser}
        onClose={
          isNewGoogleUser
            ? undefined
            : () => {
              setPhoneModalOpen(false);
              showPopup(true, 'Signed in successfully!');
              requestAllAppPermissions();
              setTimeout(() => navigate('/chat'), 1000);
            }
        }
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '24px',
            minWidth: 340,
            px: 3,
            py: 2.5,
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.14), 0 0 24px ${C.red}20`,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: FONT_STACK,
            fontWeight: 'bold',
            textAlign: 'center',
            color: C.red,
            fontSize: '1.4rem',
          }}
        >
          ✨ Enter Mobile Number
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <Typography variant="body2" sx={{ color: TEXT_GRAY }}>
            Please enter your mobile number to complete your{isNewGoogleUser ? ' registration' : ' profile'}:
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
            <Box
              onClick={() => setPhoneCountryPickerOpen(true)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1.5,
                borderRadius: '16px',
                backgroundColor: C.inputBg,
                border: `1.5px solid ${BORDER_GRAY}`,
                cursor: 'pointer',
                minWidth: 80,
                height: 54,
                userSelect: 'none',
                transition: 'all 0.2s',
                '&:hover': { borderColor: C.red, boxShadow: `0 0 0 3px ${C.red}15` },
              }}
            >
              <Typography sx={{ fontSize: '1.25rem', lineHeight: 1 }}>{selectedPhoneCountry.flag}</Typography>
              <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: INPUT_TEXT_COLOR, whiteSpace: 'nowrap' }}>
                {selectedPhoneCountry.code}
              </Typography>
              <Typography sx={{ fontSize: '0.65rem', color: TEXT_GRAY }}>▼</Typography>
            </Box>
            <TextField
              label="Phone Number"
              placeholder={`${selectedPhoneCountry.dialLength} digits`}
              type="tel"
              value={googlePhoneInput}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, selectedPhoneCountry.dialLength);
                setGooglePhoneInput(digits);
                setPhoneError('');
              }}
              fullWidth
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocalPhoneIcon sx={{ color: C.red, fontSize: '1.1rem' }} />
                  </InputAdornment>
                ),
              }}
              sx={textFieldSx}
            />
          </Box>
          {googlePhoneInput && (
            <Typography variant="caption" sx={{ color: C.green, fontWeight: 600, ml: 0.5 }}>
              Will be saved as: {selectedPhoneCountry.code}
              {googlePhoneInput.replace(/\D/g, '')}
            </Typography>
          )}
          {phoneError && (
            <Typography variant="caption" sx={{ color: C.brightRed, fontWeight: 'bold' }}>
              {phoneError}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1.5 }}>
          {!isNewGoogleUser && (
            <Button
              variant="text"
              sx={{ color: TEXT_GRAY, textTransform: 'none', fontSize: '0.88rem' }}
              onClick={() => {
                setPhoneModalOpen(false);
                showPopup(true, 'Signed in successfully!');
                requestAllAppPermissions();
                setTimeout(() => navigate('/chat'), 1000);
              }}
              disabled={phoneSaving}
            >
              Skip
            </Button>
          )}
          <Button
            variant="contained"
            sx={{ ...primaryButtonSx, height: 44, px: 3 }}
            onClick={handleSaveGooglePhone}
            disabled={phoneSaving}
          >
            {phoneSaving ? 'Saving...' : 'Save & Continue'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* PHONE COUNTRY PICKER */}
      <Dialog
        open={phoneCountryPickerOpen}
        onClose={() => setPhoneCountryPickerOpen(false)}
        PaperProps={{
          sx: {
            ...FONT_SX,
            borderRadius: '24px',
            minWidth: 300,
            maxHeight: '70vh',
            bgcolor: WHITE,
            color: INPUT_TEXT_COLOR,
            border: `1.5px solid ${C.gold}`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.14), 0 0 24px ${C.red}20`,
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            color: C.red,
            fontFamily: FONT_STACK,
            pb: 1,
            fontSize: '1.2rem',
            textAlign: 'center',
          }}
        >
          Select Country Code
        </DialogTitle>
        <DialogContent sx={{ p: 0, overflowY: 'auto' }}>
          {PHONE_COUNTRIES.map((country, idx) => {
            const selected =
              selectedPhoneCountry.code === country.code && selectedPhoneCountry.name === country.name;
            return (
              <Box
                key={`${country.code}-${idx}`}
                onClick={() => {
                  setSelectedPhoneCountry(country);
                  setGooglePhoneInput('');
                  setPhoneCountryPickerOpen(false);
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 2.5,
                  py: 1.2,
                  cursor: 'pointer',
                  backgroundColor: selected ? `${C.red}15` : 'transparent',
                  '&:hover': { backgroundColor: `${C.red}10` },
                  borderBottom: `1px solid ${BORDER_GRAY}`,
                  transition: 'background 0.15s',
                }}
              >
                <Typography sx={{ fontSize: '1.4rem' }}>{country.flag}</Typography>
                <Typography sx={{ flex: 1, fontSize: '0.9rem', color: INPUT_TEXT_COLOR, fontWeight: 500 }}>
                  {country.name}
                </Typography>
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: C.green }}>{country.code}</Typography>
              </Box>
            );
          })}
        </DialogContent>
      </Dialog>
    </>
  );
}