import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  Chip,
  LinearProgress,
  useTheme,
  useMediaQuery
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import GestureIcon from '@mui/icons-material/Gesture';
import BrushIcon from '@mui/icons-material/Brush';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import PaletteIcon from '@mui/icons-material/Palette';
import WallpaperIcon from '@mui/icons-material/Wallpaper';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import TouchAppIcon from '@mui/icons-material/TouchApp';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import BlockIcon from '@mui/icons-material/Block';
import OpacityIcon from '@mui/icons-material/Opacity';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import PhoneInTalkIcon from '@mui/icons-material/PhoneInTalk';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import { ChristmasSnowfall } from './pages/ChatPage/festive/ChristmasDecor';
import {
  isNewYearThemeActive,
  NEW_YEAR_COLORS,
  NewYearGuideBackdrop,
  NewYearHangingOrnaments,
  NewYear2027Candles
} from './pages/ChatPage/festive/NewYearDecor';

// Import tutorial images from Tuto folder
import image1 from './Tuto/1.png';
import image2 from './Tuto/2.jpeg';
import image3 from './Tuto/3.jpeg';
import image4 from './Tuto/4.png';
import image5 from './Tuto/5.jpeg';
import image6 from './Tuto/6.png';
import image7 from './Tuto/7.png';
import image9 from './Tuto/9.jpeg';
import image10 from './Tuto/10.jpeg';
import image11 from './Tuto/11.png';
import image12 from './Tuto/12.png';
import image13 from './Tuto/13.png';
import image14 from './Tuto/14.png';
import image15 from './Tuto/15.png';
import image16 from './Tuto/16.png';
import image17 from './Tuto/17.png';
import image18 from './Tuto/18.png';
import image19 from './Tuto/19.png';
import image20 from './Tuto/20.png';
import image21 from './Tuto/21.png';
// ✨ New Year 2027 default theme detection (still respects Christmas & custom themes)
const getActiveGuideTheme = () => {
  try {
    const saved = localStorage.getItem('appTheme');
    if (saved) {
      const id = (JSON.parse(saved).id || '').toLowerCase();
      if (isNewYearThemeActive()) return 'newyear';
      if (id.includes('christmas') || id.includes('xmas')) return 'christmas';
      return 'default';
    }
  } catch (e) { }
  return 'newyear';
};
const useGuideTheme = () => {
  const [guideTheme, setGuideTheme] = useState(getActiveGuideTheme);
  useEffect(() => {
    const onChange = () => setGuideTheme(getActiveGuideTheme());
    window.addEventListener('themeChanged', onChange);
    return () => window.removeEventListener('themeChanged', onChange);
  }, []);
  return guideTheme;
};
// Default palette === the original light-theme colours, so non-festive themes look exactly as before.
const GUIDE_PALETTE_DEFAULT = {
  paper: '#fffafb', content: '#fffafb', bg: '#fffafb', bg2: '#fffafc', surface: '#ffffff',
  border: '#f1e5eb', tint: '#fff0f5', text: '#172033', muted: '#718096',
  acc: '#e52e71', accDark: '#d02061', accRgb: '229,46,113', shRgb: '30,41,59', bar: '#e52e71'
};
const GUIDE_PALETTE_XMAS = {
  paper: 'radial-gradient(circle at 20% 15%, #C41E1E 0%, #8C1010 60%, #6B0D0D 100%)', content: 'transparent',
  bg: '#FFF3D6', bg2: '#FFF3D6', surface: '#FFF9EE',
  border: 'rgba(212,175,55,0.6)', tint: '#FFEFC2', text: '#3a1a1a', muted: 'rgba(58,26,26,0.62)',
  acc: '#C8102E', accDark: '#8B1E1E', accRgb: '200,16,46', shRgb: '60,0,0', bar: '#D4AF37'
};
const GUIDE_PALETTE_NEWYEAR = {
  paper: NEW_YEAR_COLORS.paneGradient,
  content: 'transparent',
  bg: '#dce5f7',
  bg2: '#e8e7f9',
  surface: '#f5f6fc',
  headerBg: NEW_YEAR_COLORS.railBg,
  headerText: '#f4f2ff',
  headerMuted: 'rgba(212,207,255,0.74)',
  headerBorder: 'rgba(170,178,255,0.16)',
  headerBtnBg: 'rgba(212,207,255,0.14)',
  headerBtnBorder: 'rgba(170,178,255,0.28)',
  headerAcc: '#d4cfff',
  border: 'rgba(29,44,107,0.24)',
  tint: '#e8e7f9',
  text: '#191b35',
  muted: '#5d648b',
  acc: NEW_YEAR_COLORS.accent,
  accDark: '#36306e',
  accRgb: '77,69,147',
  shRgb: '17,21,48',
  bar: 'linear-gradient(90deg, #685ec2 0%, #9b92f0 55%, #fde08a 100%)',
  btnBorder: '1px solid rgba(212,207,255,0.52)',
  heroBg: 'linear-gradient(135deg, rgba(25,29,66,0.94) 0%, rgba(46,42,110,0.92) 55%, rgba(76,68,146,0.88) 100%)',
  heroBorder: 'rgba(212,207,255,0.34)',
  heroText: '#f4f2ff',
  heroMuted: 'rgba(220,224,255,0.82)'
};
const getGuidePalette = (guideTheme) => {
  if (guideTheme === 'newyear') return GUIDE_PALETTE_NEWYEAR;
  if (guideTheme === 'christmas') return GUIDE_PALETTE_XMAS;
  return GUIDE_PALETTE_DEFAULT;
};
// Falling snow behind the dialog content (Christmas only)
const XmasSnowLayer = () => (
  <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, zIndex: -1, pointerEvents: 'none', overflow: 'hidden' }}>
    <ChristmasSnowfall />
  </Box>
);
// Festive background layer helper
const GuideFestiveLayer = ({ guideTheme }) => {
  if (guideTheme === 'newyear') {
    return (
      <>
        <NewYearGuideBackdrop />
        <NewYearHangingOrnaments preset="guide" />
      </>
    );
  }
  if (guideTheme === 'christmas') return <XmasSnowLayer />;
  return null;
};

// Key for LocalStorage
export const USER_GUIDE_STORAGE_KEY = 'juicy_has_seen_user_guide';

// Shared data for tutorial steps 18-21 (used by both FeatureCatalogModal and UserGuideModal)
const EXTRA_TUTORIAL_STEPS = [
  {
    emoji: '🏆',
    catalogTitle: 'Global Leaderboard',
    catalogSubtitle: '7-day Arcade rankings & game scores',
    stepTitle: 'Global Leaderboard 🏆',
    stepSubtitle: 'Compete in Juicy Arcade, track 7-day scores & switch game rankings!',
    color: '#f59e0b',
    bg: 'linear-gradient(135deg,#f59e0b,#eab308)',
    image: image18,
    IconComponent: EmojiEventsIcon,
    getInstructions: (accColor) => [
      { num: '1', badgeBg: '#f59e0b', text: 'Open Leaderboard: Tap the Top-3 Champions banner on your chat list, or open Juicy Arcade 🎮 and tap the 🏆 Trophy icon (or ⋮ menu on mobile).' },
      { num: '2', badgeBg: accColor, text: 'Switch Games: Tap "Change game" (or the ⋮ menu) to switch between "Overall (All Games)" combined points and individual game boards.' },
      { num: '3', badgeBg: '#10b981', text: '7-Day Synced Ranks: Play solo Arcade games to earn points — rankings sync for 7 days and highlight your position with the YOU badge & PTS!' }
    ]
  },
  {
    emoji: '💡',
    catalogTitle: "Jerry's Reply Suggestions",
    catalogSubtitle: 'One-tap AI smart replies inside chat',
    stepTitle: "Jerry's Reply Suggestions 💡",
    stepSubtitle: 'Get instant AI smart reply suggestions right inside any friend chat!',
    color: '#ec4899',
    bg: 'linear-gradient(135deg,#ec4899,#8b5cf6)',
    image: image19,
    IconComponent: TipsAndUpdatesIcon,
    getInstructions: (accColor) => [
      { num: '1', badgeBg: accColor, text: 'Open Chat Input: In any friend chat, tap the "Type something" box — the floating Jerry Bot bubble ("✨ How can I assist?") pops up above the input bar.' },
      { num: '2', badgeBg: '#8b5cf6', text: 'View Smart Replies: Tap the Jerry bubble to open "Jerry\'s Reply Suggestions", where Jerry reads the latest message (or gives conversation starters).' },
      { num: '3', badgeBg: '#10b981', text: 'Send in One Tap: Tap any suggested reply card to send it instantly into the conversation!' }
    ]
  },
  {
    emoji: '📞',
    catalogTitle: 'Calls & Call History',
    catalogSubtitle: 'Filter missed calls, search & quick redial',
    stepTitle: 'Calls & Call History 📞',
    stepSubtitle: 'Browse incoming, outgoing & missed calls, search logs & redial fast!',
    color: '#10b981',
    bg: 'linear-gradient(135deg,#10b981,#059669)',
    image: image20,
    IconComponent: PhoneInTalkIcon,
    getInstructions: (accColor) => [
      { num: '1', badgeBg: '#10b981', text: 'Open Calls Tab: Tap the 📞 Calls tab in the navigation bar to view all incoming, outgoing, and missed voice & video calls.' },
      { num: '2', badgeBg: '#0284c7', text: 'Filter & Search: Switch between "All" and "Missed" filter pills, or use "Search call history..." to find any contact quickly.' },
      { num: '3', badgeBg: accColor, text: 'Redial & Manage: Tap the green 📞 Voice or pink 📹 Video icon to call back instantly, tap a row for details, or tap 🗑️ to delete logs.' }
    ]
  },
  {
    emoji: '⚡',
    catalogTitle: 'Contact Gestures',
    catalogSubtitle: 'Search friends, filter mapped & draw signs',
    stepTitle: 'Manage Contact Gestures ⚡',
    stepSubtitle: 'Search friends, filter mapped vs. unmapped contacts & manage shortcuts!',
    color: '#f06292',
    bg: 'linear-gradient(135deg,#f06292,#ab47bc)',
    image: image21,
    IconComponent: AutoFixHighIcon,
    getInstructions: () => [
      { num: '1', badgeBg: '#f06292', text: 'Open Contact Gestures: Go to Settings → Contact Gestures to view all friends, SQLite sync status, and your mapped gesture count (e.g., 0/14).' },
      { num: '2', badgeBg: '#ab47bc', text: 'Search & Filter: Use "Search friends to map gestures..." or switch between "All", "Mapped", and "Not Set" filter chips.' },
      { num: '3', badgeBg: '#16a34a', text: 'Draw, Redraw or Delete: Tap "Draw" next to any contact to map a shortcut, or use "Redraw" and 🗑️ to update or remove it anytime!' }
    ]
  }
];

// ─── Catalog data (mirrors STEPS_DATA titles/icons) ────────────────────────
const CATALOG_ITEMS = [
  { stepIndex: 0, emoji: '🌟', title: 'Daily Moods', subtitle: 'Status notes & 15s music clips', color: '#9c27b0', bg: 'linear-gradient(135deg,#9c27b0,#e52e71)' },
  { stepIndex: 1, emoji: '😀', title: 'Stickers', subtitle: 'Animated packs & trending emojis', color: '#ff8a00', bg: 'linear-gradient(135deg,#ff8a00,#ffb347)' },
  { stepIndex: 2, emoji: '🎨', title: 'Doodle Canvas', subtitle: 'Draw & send sketches in chat', color: '#e52e71', bg: 'linear-gradient(135deg,#e52e71,#ff8a00)' },
  { stepIndex: 3, emoji: '🎮', title: 'Play Games', subtitle: 'Tic Tac Toe, Truth or Dare & more', color: '#00b4d8', bg: 'linear-gradient(135deg,#00b4d8,#0077b6)' },
  { stepIndex: 4, emoji: '💬', title: 'Message Reactions', subtitle: 'Long-press for reactions & options', color: '#38a169', bg: 'linear-gradient(135deg,#38a169,#2f855a)' },
  { stepIndex: 5, emoji: '🤖', title: 'Jerry Bot AI', subtitle: '24/7 AI assistant for anything', color: '#6366f1', bg: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  { stepIndex: 6, emoji: '☀️', title: 'App Theme', subtitle: 'Light, dark & vibrant palettes', color: '#8b5cf6', bg: 'linear-gradient(135deg,#8b5cf6,#d946ef)' },
  { stepIndex: 7, emoji: '✍️', title: 'Gestures', subtitle: 'Tap logo → draw to open chats', color: '#f06292', bg: 'linear-gradient(135deg,#f06292,#ab47bc)' },
  { stepIndex: 8, emoji: '👤', title: 'Edit Profile', subtitle: 'Avatar, bio & privacy settings', color: '#d97706', bg: 'linear-gradient(135deg,#d97706,#f59e0b)' },
  { stepIndex: 9, emoji: '📱', title: 'Linked Devices & QR', subtitle: 'Linked devices & stranger QR scan chat', color: '#10b981', bg: 'linear-gradient(135deg,#10b981,#059669)' },
  { stepIndex: 10, emoji: '❓', title: 'Help & Support', subtitle: 'Submit queries, report bugs & track status', color: '#ec4899', bg: 'linear-gradient(135deg,#ec4899,#f43f5e)' },
  { stepIndex: 11, emoji: '🗑️', title: 'Delete Account', subtitle: 'Permanently remove your Juicy account', color: '#ef4444', bg: 'linear-gradient(135deg,#ef4444,#dc2626)' },
  { stepIndex: 12, emoji: '🚫', title: 'Block User', subtitle: 'Block contacts & manage blocked list', color: '#64748b', bg: 'linear-gradient(135deg,#64748b,#475569)' },
  { stepIndex: 13, emoji: '🖼️', title: 'Chat Background', subtitle: 'Change wallpaper & chat background style', color: '#0ea5e9', bg: 'linear-gradient(135deg,#0ea5e9,#0284c7)' },
  { stepIndex: 14, emoji: '✨', title: 'Opacity & Transparency', subtitle: 'Increase or decrease background transparency', color: '#a855f7', bg: 'linear-gradient(135deg,#a855f7,#7c3aed)' },
  { stepIndex: 15, emoji: '🤝', title: 'Connect with New People', subtitle: 'Search suggestions, send requests & approve friends', color: '#e52e71', bg: 'linear-gradient(135deg,#e52e71,#ff8a00)' },
  ...EXTRA_TUTORIAL_STEPS.map((item, idx) => ({
    stepIndex: 16 + idx,
    emoji: item.emoji,
    title: item.catalogTitle,
    subtitle: item.catalogSubtitle,
    color: item.color,
    bg: item.bg
  }))
];

// Step detail data used by CatalogStepContent
const STEP_DETAIL_DATA = [
  {
    image: image1,
    instructions: [
      { num: '1', badgeBg: '#9c27b0', text: 'Tap "Your note" (+): Located at the top of your chat list, tap your profile avatar note to post an update.' },
      { num: '2', badgeBg: '#e52e71', text: 'Add Music & Emojis: Write your thoughts and search for your favorite song preview 🎵 (15s audio clip).' },
      { num: '3', badgeBg: '#0284c7', text: 'React to Friends: Tap any friend\'s status bubble to listen to their music clip and send instant reactions!' }
    ]
  },
  {
    image: image2,
    instructions: [
      { num: '1', badgeBg: '#ff8a00', text: 'Open Sticker Bar: Tap the 😀 emoji icon in the chat input bar to open the sticker drawer.' },
      { num: '2', badgeBg: '#e52e71', text: 'Select Packs: Browse through animated sticker categories, meme packs, and emojis.' },
      { num: '3', badgeBg: '#16a34a', text: 'Instant Send: Tap any sticker to send it instantly in full animated detail to your chat partner!' }
    ]
  },
  {
    image: image3,
    instructions: [
      { num: '1', badgeBg: '#e52e71', text: 'Open Canvas: Click the 🎨 paintbrush icon in the chat input controls.' },
      { num: '2', badgeBg: '#9c27b0', text: 'Customize Colors & Brushes: Choose brush sizes and colors.' },
      { num: '3', badgeBg: '#16a34a', text: 'Send Sketch: Click Send to share your custom drawing directly inside the conversation.' }
    ]
  },
  {
    image: image4,
    instructions: [
      { num: '1', badgeBg: '#00b4d8', text: 'Tic Tac Toe: Tap 🎮 Game button → Pick Tic Tac Toe. Take turns marking X & O. First to match 3 in a row wins! 🏆' },
      { num: '2', badgeBg: '#0284c7', text: 'Truth or Dare: Pick 📜 Truth question or ⚡ Dare challenge. Complete prompt and pass turn!' },
      { num: '3', badgeBg: '#8b5cf6', text: 'Rock Paper Scissors: Pick ✊, ✋, or ✌️ secretly. Moves reveal simultaneously! ✊ beats ✌️, ✋ beats ✊.' }
    ]
  },
  {
    image: image5,
    instructions: [
      { num: '1', badgeBg: '#38a169', text: 'Long Press Message: Tap and hold any message bubble on mobile or click options on desktop.' },
      { num: '2', badgeBg: '#0284c7', text: 'Emoji Reactions: Tap ❤️, 👍, 😂, 😮, or 🔥 to attach instant reactions to messages.' },
      { num: '3', badgeBg: '#9c27b0', text: 'Reply & Copy: Use quick action buttons to reply directly to messages or copy text.' },
      { num: '4', badgeBg: '#e52e71', text: 'Delete Chat / User: Long press on a specific user in your chat list to delete or remove that chat conversation.' }
    ]
  },
  {
    image: image6,
    instructions: [
      { num: '1', badgeBg: '#6366f1', text: 'Open AI ChatBot: Tap Jerry Bot 🤖 at the top of your chat list to start an instant AI conversation.' },
      { num: '2', badgeBg: '#e52e71', text: 'Ask Anything: Type any question, ask for recipes, coding help, advice, jokes, or writing assistance.' },
      { num: '3', badgeBg: '#16a34a', text: 'Instant 24/7 Smart Answers: Get instant, intelligent AI answers anytime, day or night!' }
    ]
  },
  {
    image: image7,
    instructions: [
      { num: '1', badgeBg: '#8b5cf6', text: 'Go to Settings → Appearance in the app menu.' },
      { num: '2', badgeBg: '#e52e71', text: 'Select ☀️ Light Mode or 🌙 Dark Mode toggle.' },
      { num: '3', badgeBg: '#0284c7', text: 'Choose vibrant accent colors (Juicy Pink, Ocean Blue, Emerald Green, Royal Purple).' }
    ]
  },
  {
    image: image9,
    instructions: [
      { num: '1', badgeBg: '#f06292', text: '⚙️ Setup First: Go to Settings → Contact Gestures. Tap "Map Gesture" next to any contact.' },
      { num: '2', badgeBg: '#ab47bc', text: '✏️ Draw & Save: Draw a unique symbol (⭐ star, ❤️ heart, ⚡ lightning bolt) then tap "Save Gesture".' },
      { num: '3', badgeBg: '#e91e63', text: '👆 Tap the App Logo: Go back to the chat list. Tap the Juicy 🍊 logo — this opens the Gesture Canvas!' },
      { num: '4', badgeBg: '#16a34a', text: '🚀 Draw to Open Chat: Draw the same shape you saved to instantly open that contact\'s chat room!' }
    ]
  },
  {
    image: image10,
    instructions: [
      { num: '1', badgeBg: '#d97706', text: 'Go to Settings → Edit Profile.' },
      { num: '2', badgeBg: '#e52e71', text: 'Upload a new profile picture and crop to perfection.' },
      { num: '3', badgeBg: '#0284c7', text: 'Update display name, personal bio status, and privacy settings.' }
    ]
  },
  {
    image: image11,
    instructions: [
      { num: '1', badgeBg: '#10b981', text: '📱 Linked Devices: Open top menu → Linked Devices to scan QR code on web/desktop and sync chats across devices.' },
      { num: '2', badgeBg: '#0284c7', text: '🔲 My QR Code: Tap "My QR" tab to display your personal QR code for instant sharing.' },
      { num: '3', badgeBg: '#e52e71', text: '🤝 Stranger QR Scan: Strangers can scan your QR code with their camera to start chatting immediately without using mobile numbers!' }
    ]
  },
  {
    image: image12,
    instructions: [
      { num: '1', badgeBg: '#ec4899', text: 'Go to Settings → Help & Support to report app issues, bugs, or submit questions.' },
      { num: '2', badgeBg: '#8b5cf6', text: 'Submit Ticket: Select your query topic, enter details, attach screenshots, and submit your request.' },
      { num: '3', badgeBg: '#10b981', text: 'Live Status Tracker: Track resolution progress and admin responses live with your Ticket ID!' }
    ]
  },
  {
    image: image13,
    instructions: [
      { num: '1', badgeBg: '#ef4444', text: 'Go to Settings → Account → Delete Account.' },
      { num: '2', badgeBg: '#dc2626', text: 'Confirm Identity: Enter your password or verify via OTP to proceed with account deletion.' },
      { num: '3', badgeBg: '#991b1b', text: 'Permanent Deletion: Once confirmed, all your data, chats, and profile will be permanently erased and cannot be recovered.' }
    ]
  },
  {
    image: image14,
    instructions: [
      { num: '1', badgeBg: '#64748b', text: 'Open Chat or Profile: Go to the user\'s chat or tap their profile avatar to open their profile page.' },
      { num: '2', badgeBg: '#475569', text: 'Tap Block: Tap the ⋮ menu → Block User. The contact will no longer be able to message or call you.' },
      { num: '3', badgeBg: '#334155', text: 'Manage Blocked List: Go to Settings → Privacy → Blocked Users to view or unblock any contact at any time.' }
    ]
  },
  {
    image: image15,
    instructions: [
      { num: '1', badgeBg: '#0ea5e9', text: 'Open any chat → Tap the ⋮ menu at the top right → Select "Change Background".' },
      { num: '2', badgeBg: '#0284c7', text: 'Choose Style: Pick from curated wallpapers, solid colors, gradients, or upload your own photo from gallery.' },
      { num: '3', badgeBg: '#0369a1', text: 'Apply & Save: Tap "Apply" to set the background for that chat only, or choose "Set for All Chats" to apply globally.' }
    ]
  },
  {
    image: image16,
    instructions: [
      { num: '1', badgeBg: '#a855f7', text: 'After selecting a wallpaper, find the Opacity slider just below the background preview screen.' },
      { num: '2', badgeBg: '#7c3aed', text: 'Slide to Adjust: Drag the slider left to make the background more transparent, or right to make it fully opaque.' },
      { num: '3', badgeBg: '#6d28d9', text: 'Live Preview: See the transparency change in real-time on the chat preview before saving your preference.' }
    ]
  },
  {
    image: image17,
    instructions: [
      { num: '1', badgeBg: '#e52e71', text: 'Search & Suggestions: Tap the "Search" tab at the top. Scroll down to the "Suggested Users" section to discover recommended people, or search directly by name or @username.' },
      { num: '2', badgeBg: '#ff8a00', text: 'Send Friend Request: In the Suggested Users list, tap the "+ Add" button next to any person. The request is sent instantly and status changes to "Requested".' },
      { num: '3', badgeBg: '#0284c7', text: 'Go to Profile → Friend Requests: Open your Profile and tap the "Friend Requests" tab (or check "Incoming Friend Requests" at the top of the Search page).' },
      { num: '4', badgeBg: '#10b981', text: 'Approve to Become Friends: Tap "Accept" / "Approve" on any incoming friend request. Once approved, you become friends and can start chatting and calling right away! 🎉' }
    ]
  },
  ...EXTRA_TUTORIAL_STEPS.map((item) => ({
    image: item.image,
    instructions: item.getInstructions('#e52e71')
  }))
];

/** Renders the image + instruction list for a given step index inline */
const CatalogStepContent = ({ stepIndex, isMobile, isDarkTheme }) => {
  const guideTheme = useGuideTheme();
  const P = getGuidePalette(guideTheme);
  const step = CATALOG_ITEMS[stepIndex];
  const detail = STEP_DETAIL_DATA[stepIndex];
  if (!step || !detail) return null;
  return (
    <Box
      sx={{
        bgcolor: isDarkTheme ? '#1e1e2d' : P.surface,
        borderRadius: isMobile ? '20px' : '22px',
        border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.border}`,
        p: isMobile ? 1.4 : 2,
        boxShadow: isDarkTheme ? '0 4px 20px rgba(0,0,0,0.3)' : `0 4px 20px rgba(${P.shRgb},0.05)`
      }}
    >
      {/* Phone frame with screenshot */}
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          py: isMobile ? 1.5 : 2,
          mb: isMobile ? 1.5 : 2,
          borderRadius: isMobile ? '16px' : '18px',
          bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.06)` : P.bg,
          border: isDarkTheme ? `1px solid rgba(${P.accRgb},0.15)` : `1px solid ${P.border}`
        }}
      >
        <Box
          sx={{
            width: { xs: 195, sm: 225, md: 245 },
            height: { xs: 320, sm: 360, md: 390 },
            borderRadius: '24px',
            border: '3px solid #1e293b',
            boxShadow: `0 12px 30px rgba(${P.shRgb},0.14)`,
            bgcolor: '#000000',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {/* Speaker notch */}
          <Box
            sx={{
              width: 40,
              height: 3.5,
              bgcolor: 'rgba(255,255,255,0.35)',
              borderRadius: 2,
              position: 'absolute',
              top: 5,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 2
            }}
          />
          <Box
            component="img"
            src={detail.image}
            alt={step.title}
            sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        </Box>
      </Box>

      {/* Instructions */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: isMobile ? 1 : 1.2 }}>
        {detail.instructions.map((inst, idx) => (
          <Box
            key={idx}
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: isMobile ? 1.2 : 1.5,
              bgcolor: isDarkTheme ? 'rgba(255,255,255,0.04)' : P.surface,
              p: isMobile ? '10px 12px' : '12px 14px',
              borderRadius: '16px',
              border: isDarkTheme ? '1px solid rgba(255,255,255,0.07)' : `1px solid ${P.border}`,
              boxShadow: isDarkTheme ? 'none' : `0 2px 8px rgba(${P.shRgb},0.03)`
            }}
          >
            <Box
              sx={{
                bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.18)` : P.tint,
                color: P.acc,
                fontWeight: 800,
                mt: 0.2,
                minWidth: isMobile ? 22 : 24,
                width: isMobile ? 22 : 24,
                height: isMobile ? 22 : 24,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: isMobile ? '0.72rem' : '0.78rem',
                border: isDarkTheme ? 'none' : `1px solid rgba(${P.accRgb},0.15)`,
                flexShrink: 0
              }}
            >
              {inst.num}
            </Box>
            <Typography
              variant="body2"
              sx={{
                color: isDarkTheme ? '#f8fafc' : P.text,
                fontSize: isMobile ? '0.8rem' : '0.88rem',
                lineHeight: 1.45,
                fontWeight: 500
              }}
            >
              {inst.text}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

/**
 * Feature Catalog Modal — accessible from Settings -> App Tutorial & User Guide.
 * Lists all app features as tap-able cards. Selecting a card
 * opens the matching step detail with prev/next arrows.
 */
export const FeatureCatalogModal = ({ open, onClose, isDarkTheme: isDarkProp = false }) => {
  const guideTheme = useGuideTheme();
  const isNewYear = guideTheme === 'newyear';
  const xmas = guideTheme === 'christmas';
  const isFestive = isNewYear || xmas;
  const isDarkTheme = isDarkProp && !isFestive;
  const P = getGuidePalette(guideTheme);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // null = catalog view; number = detail view for that stepIndex
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    if (!open) {
      setActiveIndex(null);
    }
  }, [open]);

  const handleCardClick = (stepIndex) => setActiveIndex(stepIndex);
  const handleDetailClose = () => setActiveIndex(null);

  const handlePrev = () =>
    setActiveIndex(prev => (prev > 0 ? prev - 1 : CATALOG_ITEMS.length - 1));
  const handleNext = () =>
    setActiveIndex(prev => (prev < CATALOG_ITEMS.length - 1 ? prev + 1 : 0));

  const handleFinish = () => {
    const loggedInUserId = localStorage.getItem('userId');
    if (loggedInUserId) {
      localStorage.setItem(`juicy_has_seen_user_guide_${loggedInUserId}`, 'true');
    }
    localStorage.setItem(USER_GUIDE_STORAGE_KEY, 'true');
    setActiveIndex(null);
    onClose();
  };

  return (
    <>
      {/* ── CATALOG GRID DIALOG ── */}
      <Dialog
        open={open && activeIndex === null}
        onClose={handleFinish}
        fullScreen={isMobile}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: isDarkTheme ? '#181824' : P.paper,
            ...(isFestive ? { isolation: 'isolate' } : {}),

            color: isDarkTheme ? '#ffffff' : P.text,
            borderRadius: isMobile ? 0 : '24px',
            maxHeight: isMobile ? '100dvh' : '92vh',
            height: isMobile ? '100dvh' : 'auto',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: isMobile ? 'none' : (isDarkTheme ? '0 24px 64px rgba(0,0,0,0.45)' : `0 24px 64px rgba(${P.shRgb},0.12)`),
            border: isMobile ? 'none' : (isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : (isNewYear ? '1px solid rgba(170,178,255,0.22)' : `1px solid ${P.border}`)),
            overflow: 'hidden'
          }
        }}
      >
        <GuideFestiveLayer guideTheme={guideTheme} />
        {/* Header */}
        <Box
          sx={{
            pt: isMobile ? 'calc(env(safe-area-inset-top) + 12px)' : '18px',
            pb: isMobile ? '12px' : '16px',
            px: isMobile ? 2 : 2.5,
            bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
            borderBottom: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.headerBorder || P.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            position: 'relative',
            zIndex: 4
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Box>
              <Typography
                variant={isMobile ? 'subtitle1' : 'h6'}
                fontWeight={800}
                sx={{
                  color: isDarkTheme ? '#ffffff' : (P.headerText || P.text),
                  lineHeight: 1.2,
                  letterSpacing: '-0.3px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.6
                }}
              >
                Juicy <Box component="span" sx={{ color: P.headerAcc || P.acc }}>Guide</Box>
                {isNewYear && (
                  <Chip
                    label="2027 ✨"
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      bgcolor: 'rgba(212,207,255,0.16)',
                      color: '#fde08a',
                      border: '1px solid rgba(253,224,71,0.42)',
                      ml: 0.3
                    }}
                  />
                )}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: isDarkTheme ? 'rgba(255,255,255,0.6)' : (P.headerMuted || P.muted),
                  display: 'block',
                  fontSize: isMobile ? '0.7rem' : '0.75rem',
                  lineHeight: 1.2
                }}
              >
                {isNewYear ? 'New Year 2027 Feature Catalog & Walkthrough' : 'Feature Catalog & Walkthrough'}
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={handleFinish}
            size="small"
            sx={{
              color: isDarkTheme ? 'rgba(255,255,255,0.7)' : (isNewYear ? P.headerAcc : P.muted),
              bgcolor: isDarkTheme ? 'rgba(255,255,255,0.06)' : (P.headerBtnBg || P.tint),
              borderRadius: '50%',
              p: 0.8,
              border: isDarkTheme ? 'none' : `1px solid ${P.headerBtnBorder || P.border}`,
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: isNewYear ? 'rgba(212,207,255,0.26)' : `rgba(${P.accRgb},0.12)`,
                color: isNewYear ? '#ffffff' : P.acc,
                transform: 'scale(1.05)'
              }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Catalog Grid */}
        <DialogContent
          sx={{
            p: isMobile ? 1.4 : 2,
            flex: '1 1 auto',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            bgcolor: isDarkTheme ? '#181824' : P.content
          }}
        >
          {/* Hero Welcome Section */}
          <Box
            sx={{
              p: isMobile ? '14px 14px' : '18px 20px',
              mb: isMobile ? 1.5 : 2,
              mt: isNewYear ? 1.2 : 0,
              borderRadius: isMobile ? '20px' : '22px',
              background: isNewYear ? P.heroBg : undefined,
              bgcolor: isNewYear ? undefined : (isDarkTheme ? `rgba(${P.accRgb},0.08)` : P.tint),
              border: isNewYear
                ? `1px solid ${P.heroBorder}`
                : (isDarkTheme ? `1px solid rgba(${P.accRgb},0.2)` : `1px solid ${P.border}`),
              boxShadow: isNewYear ? '0 10px 28px rgba(10, 12, 34, 0.35), inset 0 1px 0 rgba(255,255,255,0.12)' : 'none',
              position: 'relative',
              overflow: isNewYear ? 'visible' : 'hidden',
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? 1.5 : 2
            }}
          >
            {isNewYear && (
              <NewYear2027Candles
                width={isMobile ? 64 : 74}
                style={{ top: isMobile ? -19 : -22, right: isMobile ? 14 : 20 }}
              />
            )}
            <Box
              sx={{
                width: isMobile ? 48 : 54,
                height: isMobile ? 48 : 54,
                borderRadius: '16px',
                bgcolor: isNewYear
                  ? 'rgba(212,207,255,0.16)'
                  : (isDarkTheme ? `rgba(${P.accRgb},0.25)` : P.surface),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: isMobile ? '1.8rem' : '2rem',
                flexShrink: 0,
                boxShadow: isNewYear
                  ? '0 4px 16px rgba(155,146,240,0.32)'
                  : `0 4px 12px rgba(${P.accRgb},0.12)`,
                border: isNewYear
                  ? '1px solid rgba(253,224,71,0.4)'
                  : `1px solid rgba(${P.accRgb},0.15)`
              }}
            >
              {isNewYear ? '🎆' : '✨'}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mb: 0.3 }}>
                <Typography
                  variant={isMobile ? 'subtitle1' : 'h6'}
                  fontWeight={800}
                  sx={{
                    color: isNewYear ? P.heroText : (isDarkTheme ? '#ffffff' : P.text),
                    lineHeight: 1.2,
                    letterSpacing: '-0.2px'
                  }}
                >
                  Welcome to Juicy!
                </Typography>
                <Box component="span" sx={{ fontSize: '0.85rem' }}>{isNewYear ? '✨' : '💕'}</Box>
              </Box>
              <Typography
                variant="body2"
                sx={{
                  color: isNewYear ? P.heroMuted : (isDarkTheme ? 'rgba(255,255,255,0.7)' : P.muted),
                  fontSize: isMobile ? '0.74rem' : '0.82rem',
                  lineHeight: 1.35
                }}
              >
                {isNewYear
                  ? 'Celebrate New Year 2027 — explore all Juicy features & tips!'
                  : 'Explore Juicy features and learn how everything works.'}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: isMobile ? 1.1 : 1.3
            }}
          >
            {CATALOG_ITEMS.map((item) => (
              <Box
                key={item.stepIndex}
                onClick={() => handleCardClick(item.stepIndex)}
                sx={{
                  borderRadius: '18px',
                  bgcolor: isDarkTheme ? '#1e1e2d' : P.surface,
                  border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid rgba(${P.accRgb},0.10)`,
                  boxShadow: isDarkTheme ? '0 4px 18px rgba(0,0,0,0.25)' : `0 4px 18px rgba(${P.shRgb},0.06)`,
                  p: isMobile ? '11px 14px' : '14px 16px',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  gap: isMobile ? 1.4 : 1.6,
                  transition: 'transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease, border-color 0.18s ease',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: isDarkTheme ? '0 8px 24px rgba(0,0,0,0.35)' : `0 8px 22px rgba(${P.shRgb},0.1)`,
                    borderColor: isDarkTheme ? `rgba(${P.accRgb},0.3)` : `rgba(${P.accRgb},0.22)`
                  },
                  '&:active': { transform: 'scale(0.99)' }
                }}
              >
                {/* Emoji Avatar */}
                <Box
                  sx={{
                    width: isMobile ? 42 : 46,
                    height: isMobile ? 42 : 46,
                    borderRadius: '14px',
                    bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.15)` : P.tint,
                    color: P.acc,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: isMobile ? '1.4rem' : '1.55rem',
                    flexShrink: 0,
                    border: isDarkTheme ? `1px solid rgba(${P.accRgb},0.25)` : `1px solid rgba(${P.accRgb},0.12)`
                  }}
                >
                  {item.emoji}
                </Box>

                {/* Content */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    fontWeight={700}
                    sx={{
                      color: isDarkTheme ? '#ffffff' : P.text,
                      fontSize: isMobile ? '0.9rem' : '0.96rem',
                      lineHeight: 1.25,
                      mb: 0.25
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    sx={{
                      color: isDarkTheme ? 'rgba(255,255,255,0.6)' : P.muted,
                      fontSize: isMobile ? '0.74rem' : '0.78rem',
                      lineHeight: 1.35
                    }}
                  >
                    {item.subtitle}
                  </Typography>
                </Box>

                {/* Right-side pink chevron button */}
                <Box
                  sx={{
                    width: isMobile ? 28 : 32,
                    height: isMobile ? 28 : 32,
                    borderRadius: '50%',
                    bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.15)` : P.tint,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    border: isDarkTheme ? 'none' : `1px solid rgba(${P.accRgb},0.15)`,
                    transition: 'transform 0.18s ease',
                    '&:hover': { transform: 'translateX(2px)' }
                  }}
                >
                  <ArrowForwardIosIcon sx={{ color: P.acc, fontSize: isMobile ? '0.72rem' : '0.8rem', ml: '2px' }} />
                </Box>
              </Box>
            ))}
          </Box>
        </DialogContent>

        {/* Footer */}
        <Box
          sx={{
            px: isMobile ? 2 : 2.5,
            py: isMobile ? 1.2 : 1.4,
            pb: isMobile ? 'calc(env(safe-area-inset-bottom) + 10px)' : undefined,
            bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
            borderTop: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.headerBorder || P.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
            position: 'relative',
            zIndex: 4
          }}
        >
          <Typography variant="caption" sx={{ color: isDarkTheme ? 'rgba(255,255,255,0.5)' : (P.headerMuted || P.muted), fontSize: isMobile ? '0.72rem' : '0.78rem', fontWeight: 600 }}>
            {CATALOG_ITEMS.length} features available
          </Typography>
          <Button
            size="small"
            variant="contained"
            startIcon={<CheckCircleIcon fontSize="small" />}
            onClick={handleFinish}
            sx={{
              bgcolor: P.acc,
              ...(P.btnBorder ? { border: P.btnBorder } : {}),
              color: '#ffffff',
              fontWeight: 700,
              borderRadius: '14px',
              textTransform: 'none',
              px: isMobile ? 2 : 2.5,
              py: 0.7,
              fontSize: isMobile ? '0.78rem' : '0.84rem',
              boxShadow: `0 4px 14px rgba(${P.accRgb},0.25)`,
              '&:hover': {
                bgcolor: P.accDark,
                boxShadow: `0 6px 18px rgba(${P.accRgb},0.35)`
              }
            }}
          >
            Got it! 🎉
          </Button>
        </Box>
      </Dialog>

      {/* ── DETAIL DIALOG (UserGuideModal) with prev/next arrows ── */}
      {activeIndex !== null && (
        <Dialog
          open={open && activeIndex !== null}
          onClose={handleDetailClose}
          fullScreen={isMobile}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              background: isDarkTheme ? '#181824' : P.paper,
              ...(isFestive ? { isolation: 'isolate' } : {}),

              color: isDarkTheme ? '#ffffff' : P.text,
              borderRadius: isMobile ? 0 : '24px',
              maxHeight: isMobile ? '100dvh' : '94vh',
              height: isMobile ? '100dvh' : 'auto',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: isMobile ? 'none' : (isDarkTheme ? '0 24px 64px rgba(0,0,0,0.45)' : `0 20px 60px rgba(${P.shRgb},0.12)`),
              border: isMobile ? 'none' : (isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : (isNewYear ? '1px solid rgba(170,178,255,0.22)' : `1px solid ${P.border}`)),
              overflow: 'hidden'
            }
          }}
        >
          <GuideFestiveLayer guideTheme={guideTheme} />
          {/* Detail Header */}
          <Box
            sx={{
              pt: isMobile ? 'calc(env(safe-area-inset-top) + 10px)' : '16px',
              pb: isMobile ? '10px' : '14px',
              px: isMobile ? 1.5 : 2.5,
              bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
              borderBottom: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.headerBorder || P.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
              position: 'relative',
              zIndex: 4
            }}
          >
            {/* Back to catalog */}
            <IconButton
              onClick={handleDetailClose}
              size="small"
              sx={{
                color: isDarkTheme ? 'rgba(255,255,255,0.7)' : (isNewYear ? P.headerAcc : P.muted),
                bgcolor: isDarkTheme ? 'rgba(255,255,255,0.06)' : (P.headerBtnBg || P.tint),
                borderRadius: '50%',
                p: 0.8,
                border: isDarkTheme ? 'none' : `1px solid ${P.headerBtnBorder || P.border}`,
                '&:hover': {
                  bgcolor: isNewYear ? 'rgba(212,207,255,0.26)' : `rgba(${P.accRgb},0.12)`,
                  color: isNewYear ? '#ffffff' : P.acc
                }
              }}
            >
              <ArrowBackIosNewIcon fontSize="small" sx={{ ml: '4px' }} />
            </IconButton>

            <Box sx={{ flex: 1, mx: 1.5, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1.2 }}>
              <Box
                sx={{
                  width: isMobile ? 34 : 38,
                  height: isMobile ? 34 : 38,
                  borderRadius: '12px',
                  bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.18)` : (isNewYear ? 'rgba(212,207,255,0.16)' : P.tint),
                  color: isNewYear ? P.headerAcc : P.acc,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: isMobile ? '1.15rem' : '1.3rem',
                  flexShrink: 0,
                  border: isDarkTheme ? 'none' : `1px solid ${isNewYear ? 'rgba(212,207,255,0.28)' : `rgba(${P.accRgb},0.15)`}`
                }}
              >
                {CATALOG_ITEMS[activeIndex].emoji}
              </Box>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  fontWeight={750}
                  sx={{
                    fontSize: isMobile ? '0.92rem' : '1.05rem',
                    color: isDarkTheme ? '#ffffff' : (P.headerText || P.text),
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    lineHeight: 1.2
                  }}
                >
                  {CATALOG_ITEMS[activeIndex].title}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: isDarkTheme ? 'rgba(255,255,255,0.55)' : (P.headerMuted || P.muted),
                    fontSize: isMobile ? '0.68rem' : '0.74rem',
                    display: 'block'
                  }}
                >
                  Feature {activeIndex + 1} of {CATALOG_ITEMS.length}
                </Typography>
              </Box>
            </Box>

            <Chip
              label={`${activeIndex + 1}/${CATALOG_ITEMS.length}`}
              size="small"
              sx={{
                bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.2)` : (isNewYear ? 'rgba(212,207,255,0.16)' : P.tint),
                color: isNewYear ? '#fde08a' : P.acc,
                fontWeight: 800,
                fontSize: '0.72rem',
                border: isDarkTheme ? 'none' : `1px solid ${isNewYear ? 'rgba(253,224,71,0.4)' : `rgba(${P.accRgb},0.2)`}`,
                mr: 0.5
              }}
            />
            <IconButton
              onClick={handleDetailClose}
              size="small"
              sx={{
                color: isDarkTheme ? 'rgba(255,255,255,0.7)' : (isNewYear ? P.headerAcc : P.muted),
                bgcolor: isDarkTheme ? 'rgba(255,255,255,0.06)' : (P.headerBtnBg || P.tint),
                borderRadius: '50%',
                p: 0.8,
                border: isDarkTheme ? 'none' : `1px solid ${P.headerBtnBorder || P.border}`,
                '&:hover': {
                  bgcolor: isNewYear ? 'rgba(212,207,255,0.26)' : `rgba(${P.accRgb},0.12)`,
                  color: isNewYear ? '#ffffff' : P.acc
                }
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Progress bar */}
          <Box sx={{ width: '100%', bgcolor: isDarkTheme ? 'rgba(255,255,255,0.06)' : (isNewYear ? 'rgba(212,207,255,0.16)' : P.border), flexShrink: 0, height: 3.5 }}>
            <Box
              sx={{
                height: '100%',
                width: `${((activeIndex + 1) / CATALOG_ITEMS.length) * 100}%`,
                background: P.bar,
                transition: 'width 0.35s ease'
              }}
            />
          </Box>

          {/* Inline step content */}
          <Box sx={{ flex: '1 1 auto', overflowY: 'auto', WebkitOverflowScrolling: 'touch', p: isMobile ? 1.4 : 2, bgcolor: isDarkTheme ? '#181824' : P.content }}>
            <CatalogStepContent stepIndex={activeIndex} isMobile={isMobile} isDarkTheme={isDarkTheme} />
          </Box>

          {/* Prev / Next arrow footer */}
          <Box
            sx={{
              px: isMobile ? 1.5 : 2.5,
              py: isMobile ? 1.2 : 1.4,
              pb: isMobile ? 'calc(env(safe-area-inset-bottom) + 8px)' : undefined,
              bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
              borderTop: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.headerBorder || P.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
              position: 'relative',
              zIndex: 4
            }}
          >
            {/* Prev arrow */}
            <Button
              size="small"
              startIcon={<ArrowBackIosNewIcon fontSize="small" />}
              onClick={handlePrev}
              sx={{
                borderRadius: '14px',
                fontWeight: 700,
                textTransform: 'none',
                border: `1px solid ${isNewYear ? 'rgba(212,207,255,0.38)' : `rgba(${P.accRgb},0.3)`}`,
                color: isNewYear ? P.headerAcc : P.acc,
                bgcolor: isDarkTheme ? 'rgba(255,255,255,0.05)' : (P.headerBtnBg || P.surface),
                fontSize: isMobile ? '0.78rem' : '0.84rem',
                px: isMobile ? 1.6 : 2,
                py: 0.7,
                '&:hover': {
                  bgcolor: isNewYear ? 'rgba(212,207,255,0.22)' : P.tint,
                  borderColor: isNewYear ? '#d4cfff' : P.acc
                }
              }}
            >
              Prev
            </Button>

            {/* Dot indicators */}
            <Box sx={{ display: 'flex', gap: isMobile ? '3px' : '4px', alignItems: 'center' }}>
              {CATALOG_ITEMS.map((_, i) => (
                <Box
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  sx={{
                    width: activeIndex === i ? (isMobile ? 12 : 16) : (isMobile ? 4 : 6),
                    height: isMobile ? 4 : 6,
                    borderRadius: 3,
                    bgcolor: activeIndex === i
                      ? (isNewYear ? '#fde08a' : P.acc)
                      : (isDarkTheme || isNewYear ? 'rgba(255,255,255,0.24)' : P.border),
                    transition: 'all 0.25s ease',
                    cursor: 'pointer'
                  }}
                />
              ))}
            </Box>

            {/* Next / Done arrow */}
            {activeIndex < CATALOG_ITEMS.length - 1 ? (
              <Button
                size="small"
                variant="contained"
                endIcon={<ArrowForwardIosIcon fontSize="small" />}
                onClick={handleNext}
                sx={{
                  borderRadius: '14px',
                  fontWeight: 700,
                  textTransform: 'none',
                  bgcolor: P.acc,
                  ...(P.btnBorder ? { border: P.btnBorder } : {}),
                  color: '#ffffff',
                  fontSize: isMobile ? '0.78rem' : '0.84rem',
                  px: isMobile ? 1.8 : 2.2,
                  py: 0.7,
                  boxShadow: `0 4px 14px rgba(${P.accRgb},0.25)`,
                  '&:hover': {
                    bgcolor: P.accDark,
                    boxShadow: `0 6px 18px rgba(${P.accRgb},0.35)`
                  }
                }}
              >
                Next
              </Button>
            ) : (
              <Button
                size="small"
                variant="contained"
                startIcon={<CheckCircleIcon fontSize="small" />}
                onClick={handleFinish}
                sx={{
                  borderRadius: '14px',
                  fontWeight: 700,
                  textTransform: 'none',
                  bgcolor: P.acc,
                  ...(P.btnBorder ? { border: P.btnBorder } : {}),
                  color: '#ffffff',
                  fontSize: isMobile ? '0.78rem' : '0.84rem',
                  px: isMobile ? 1.8 : 2.2,
                  py: 0.7,
                  boxShadow: `0 4px 14px rgba(${P.accRgb},0.25)`,
                  '&:hover': {
                    bgcolor: P.accDark,
                    boxShadow: `0 6px 18px rgba(${P.accRgb},0.35)`
                  }
                }}
              >
                Done 🎉
              </Button>
            )}
          </Box>
        </Dialog>
      )}
    </>
  );
};


/**
 * 12-Step Onboarding Walkthrough User Guide Modal (with AI ChatBot, Linked Devices & Help & Support)
 */
export const UserGuideModal = ({
  open,
  onClose,
  initialStep = 0,
  isDarkTheme: isDarkProp = false,
  hideSkipButton = false,
  includeDeleteAndBlock = false
}) => {
  const guideTheme = useGuideTheme();
  const isNewYear = guideTheme === 'newyear';
  const xmas = guideTheme === 'christmas';
  const isFestive = isNewYear || xmas;
  const isDarkTheme = isDarkProp && !isFestive;
  const P = getGuidePalette(guideTheme);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [currentStep, setCurrentStep] = useState(initialStep);
  const [selectedGameTab, setSelectedGameTab] = useState('tictactoe');

  useEffect(() => {
    if (open) {
      setCurrentStep(initialStep);
    }
  }, [open, initialStep]);

  const handleClose = () => {
    const loggedInUserId = localStorage.getItem('userId');
    if (loggedInUserId) {
      localStorage.setItem(`juicy_has_seen_user_guide_${loggedInUserId}`, 'true');
    }
    localStorage.setItem(USER_GUIDE_STORAGE_KEY, 'true');
    onClose();
  };

  const handleSkip = () => {
    handleClose();
  };

  const handleNext = () => {
    if (currentStep < STEPS_DATA.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const STEPS_DATA = [
    {
      title: "1. How to Add Daily Moods 🌟",
      subtitle: "Share status notes, daily thoughts & 15s music song clips!",
      icon: <AutoAwesomeIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#9c27b0',
      image: image1,
      instructions: [
        { num: '1', badgeBg: '#9c27b0', text: 'Tap "Your note" (+): Located at the top of your chat list, tap your profile avatar note to post an update.' },
        { num: '2', badgeBg: P.acc, text: 'Add Music & Emojis: Write your thoughts and search for your favorite song preview 🎵 (15s audio clip).' },
        { num: '3', badgeBg: '#0284c7', text: 'React to Friends: Tap any friend\'s status bubble to listen to their music clip and send instant reactions!' }
      ]
    },
    {
      title: "2. How to Create & Send Stickers 😀",
      subtitle: "Express feelings with animated sticker packs and trending emojis!",
      icon: <EmojiEmotionsIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#ff8a00',
      image: image2,
      instructions: [
        { num: '1', badgeBg: '#ff8a00', text: 'Open Sticker Bar: Tap the 😀 emoji icon in the chat input bar to open the sticker drawer.' },
        { num: '2', badgeBg: P.acc, text: 'Select Packs: Browse through animated sticker categories, meme packs, and emojis.' },
        { num: '3', badgeBg: '#16a34a', text: 'Instant Send: Tap any sticker to send it instantly in full animated detail to your chat partner!' }
      ]
    },
    {
      title: "3. How to Draw & Doodle Canvas 🎨",
      subtitle: "Sketch handwritten notes, doodles & artwork directly in chat!",
      icon: <BrushIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: P.acc,
      image: image3,
      instructions: [
        { num: '1', badgeBg: P.acc, text: 'Open Canvas: Click the 🎨 paintbrush icon in the chat input controls.' },
        { num: '2', badgeBg: '#9c27b0', text: 'Customize Colors & Brushes: Choose brush sizes and choose colors.' },
        { num: '3', badgeBg: '#16a34a', text: 'Send Sketch: Click Send to share your custom drawing directly inside the conversation.' }
      ]
    },
    {
      title: "4. How to Play 3 Games 🎮",
      subtitle: "Tic Tac Toe ❌⭕, Truth or Dare 📜⚡ & Rock Paper Scissors ✊✌️!",
      icon: <SportsEsportsIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#00b4d8',
      image: image4,
      customGameTab: true
    },
    {
      title: "5. Long Press Message Reactions & Options 💬",
      subtitle: "Long press messages for reactions, or long press a user in chat list to delete!",
      icon: <TouchAppIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#38a169',
      image: image5,
      instructions: [
        { num: '1', badgeBg: '#38a169', text: 'Long Press Message: Tap and hold any message bubble on mobile or click options on desktop.' },
        { num: '2', badgeBg: '#0284c7', text: 'Emoji Reactions: Tap ❤️, 👍, 😂, 😮, or 🔥 to attach instant reactions to messages.' },
        { num: '3', badgeBg: '#9c27b0', text: 'Reply & Copy: Use quick action buttons to reply directly to messages or copy text.' },
        { num: '4', badgeBg: P.acc, text: 'Delete Chat / User: Long press on a specific user in your chat list to delete or remove that chat conversation.' }
      ]
    },
    {
      title: "6. How to Chat with Jerry Bot AI 🤖",
      subtitle: "Your 24/7 personal AI assistant for answers, advice, recipes & smart chats!",
      icon: <SmartToyIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#6366f1',
      image: image6,
      instructions: [
        { num: '1', badgeBg: '#6366f1', text: 'Open AI ChatBot: Tap Jerry Bot 🤖 at the top of your chat list to start an instant AI conversation.' },
        { num: '2', badgeBg: P.acc, text: 'Ask Anything: Type any question, ask for recipes, coding help, advice, jokes, or writing assistance.' },
        { num: '3', badgeBg: '#16a34a', text: 'Instant 24/7 Smart Answers: Get instant, intelligent AI answers anytime, day or night!' }
      ]
    },
    {
      title: "7. How to Set App Theme ☀️🌙",
      subtitle: "Switch light mode, dark mode & vibrant color palettes!",
      icon: <PaletteIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#8b5cf6',
      image: image7,
      instructions: [
        { num: '1', badgeBg: '#8b5cf6', text: 'Go to Settings → Appearance in the app menu.' },
        { num: '2', badgeBg: P.acc, text: 'Select ☀️ Light Mode or 🌙 Dark Mode toggle.' },
        { num: '3', badgeBg: '#0284c7', text: 'Choose vibrant accent colors (Juicy Pink, Ocean Blue, Emerald Green, Royal Purple).' }
      ]
    },
    {
      title: "8. How to Set Contact Gestures ✍️",
      subtitle: "Tap the Juicy logo → Draw your gesture → Open chat instantly!",
      icon: <GestureIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#f06292',
      image: image9,
      instructions: [
        { num: '1', badgeBg: '#f06292', text: '⚙️ Setup First: Go to Settings → Contact Gestures. Tap "Map Gesture" next to any contact you want to assign a shortcut to.' },
        { num: '2', badgeBg: '#ab47bc', text: '✏️ Draw & Save: Draw a unique symbol on the canvas — try a ⭐ star, ❤️ heart, or ⚡ lightning bolt — then tap "Save Gesture" to store it.' },
        { num: '3', badgeBg: '#e91e63', text: '👆 Tap the App Logo: Go back to the main chat list screen. Tap the Juicy 🍊 logo at the top of the screen — this opens the Gesture Canvas!' },
        { num: '4', badgeBg: '#16a34a', text: '🚀 Draw to Open Chat: On the Gesture Canvas, draw the same shape you saved. The app will instantly recognize it and open that contact\'s chat room — no searching needed!' }
      ]
    },
    {
      title: "9. How to Edit Profile & Bio 👤",
      subtitle: "Update profile avatar, display name, bio description & privacy!",
      icon: <AccountCircleIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#d97706',
      image: image10,
      instructions: [
        { num: '1', badgeBg: '#d97706', text: 'Go to Settings → Edit Profile.' },
        { num: '2', badgeBg: P.acc, text: 'Upload a new profile picture and crop to perfection.' },
        { num: '3', badgeBg: '#0284c7', text: 'Update display name, personal bio status, and privacy settings.' }
      ]
    },
    {
      title: "10. Linked Devices & My QR Code 📱⚡",
      subtitle: "Link web/desktop devices & let strangers scan your QR to chat without mobile numbers!",
      icon: <QrCodeScannerIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#10b981',
      image: image11,
      instructions: [
        { num: '1', badgeBg: '#10b981', text: '📱 Linked Devices: Tap menu → Linked Devices to scan the QR code on web/desktop and link your account seamlessly.' },
        { num: '2', badgeBg: '#0284c7', text: '🔲 My QR Code: Share your personal QR code from the "My QR" tab with friends or strangers.' },
        { num: '3', badgeBg: P.acc, text: '🤝 Stranger QR Chat: Anyone can scan your QR code to initiate a direct chat instantly — zero mobile number required!' }
      ]
    },
    {
      title: "11. Help & Support Desk ❓💬",
      subtitle: "Submit support tickets, report bugs, ask queries & track live resolution status!",
      icon: <HelpOutlineIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#ec4899',
      image: image12,
      instructions: [
        { num: '1', badgeBg: '#ec4899', text: 'Go to Settings → Help & Support to open the Juicy Help & Support desk.' },
        { num: '2', badgeBg: '#8b5cf6', text: 'Submit Ticket: Choose query type, enter details, attach images if needed, and submit your support query.' },
        { num: '3', badgeBg: '#10b981', text: 'Track Progress: Check ticket response status, admin updates, and resolution progress live with your Ticket ID.' }
      ]
    },
    ...(includeDeleteAndBlock ? [
      {
        title: "12. How to Delete Account 🗑️",
        subtitle: "Permanently remove your Juicy account and erase data",
        icon: <DeleteOutlineIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
        color: '#ef4444',
        image: image13,
        instructions: [
          { num: '1', badgeBg: '#ef4444', text: 'Go to Settings → Account → Delete Account.' },
          { num: '2', badgeBg: '#dc2626', text: 'Confirm Identity: Enter your password or verify via OTP to proceed with account deletion.' },
          { num: '3', badgeBg: '#991b1b', text: 'Permanent Deletion: Once confirmed, all your data, chats, and profile will be permanently erased and cannot be recovered.' }
        ]
      },
      {
        title: "13. How to Block User 🚫",
        subtitle: "Block contacts & manage your blocked contacts list",
        icon: <BlockIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
        color: '#64748b',
        image: image14,
        instructions: [
          { num: '1', badgeBg: '#64748b', text: 'Open Chat or Profile: Go to the user\'s chat or tap their profile avatar to open their profile page.' },
          { num: '2', badgeBg: '#475569', text: 'Tap Block: Tap the ⋮ menu → Block User. The contact will no longer be able to message or call you.' },
          { num: '3', badgeBg: '#334155', text: 'Manage Blocked List: Go to Settings → Privacy → Blocked Users to view or unblock any contact at any time.' }
        ]
      }
    ] : []),
    {
      title: includeDeleteAndBlock ? "14. How to Change Chat Background 🖼️" : "12. How to Change Chat Background 🖼️",
      subtitle: "Personalize chat wallpaper with photos, gradients & solids",
      icon: <WallpaperIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#0ea5e9',
      image: image15,
      instructions: [
        { num: '1', badgeBg: '#0ea5e9', text: 'Open any chat → Tap the ⋮ menu at the top right → Select "Change Background".' },
        { num: '2', badgeBg: '#0284c7', text: 'Choose Style: Pick from curated wallpapers, solid colors, gradients, or upload your own photo from gallery.' },
        { num: '3', badgeBg: '#0369a1', text: 'Apply & Save: Tap "Apply" to set the background for that chat only, or choose "Set for All Chats" to apply globally.' }
      ]
    },
    {
      title: includeDeleteAndBlock ? "15. Opacity & Transparency ✨" : "13. Opacity & Transparency ✨",
      subtitle: "Increase or decrease chat wallpaper transparency in real time",
      icon: <OpacityIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: '#a855f7',
      image: image16,
      instructions: [
        { num: '1', badgeBg: '#a855f7', text: 'After selecting a wallpaper, find the Opacity slider just below the background preview screen.' },
        { num: '2', badgeBg: '#7c3aed', text: 'Slide to Adjust: Drag the slider left to make the background more transparent, or right to make it fully opaque.' },
        { num: '3', badgeBg: '#6d28d9', text: 'Live Preview: See the transparency change in real-time on the chat preview before saving your preference.' }
      ]
    },
    {
      title: includeDeleteAndBlock ? "16. How to Connect with New People 🤝" : "14. How to Connect with New People 🤝",
      subtitle: "Search suggestions, send requests & approve incoming requests in Profile!",
      icon: <PersonAddIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
      color: P.acc,
      image: image17,
      instructions: [
        { num: '1', badgeBg: P.acc, text: 'Search & Suggestions: Tap the "Search" tab at the top. Scroll down to the "Suggested Users" section to discover recommended people, or search directly by name or @username.' },
        { num: '2', badgeBg: '#ff8a00', text: 'Send Friend Request: In the Suggested Users list, tap the "+ Add" button next to any person. The request is sent instantly and status changes to "Requested".' },
        { num: '3', badgeBg: '#0284c7', text: 'Go to Profile → Friend Requests: Open your Profile and tap the "Friend Requests" tab (or check "Incoming Friend Requests" at the top of the Search page).' },
        { num: '4', badgeBg: '#10b981', text: 'Approve to Become Friends: Tap "Accept" / "Approve" on any incoming friend request. Once approved, you become friends and can start chatting and calling right away! 🎉' }
      ]
    },
    ...EXTRA_TUTORIAL_STEPS.map((item, idx) => {
      const StepIcon = item.IconComponent;
      const stepNum = (includeDeleteAndBlock ? 17 : 15) + idx;
      return {
        title: `${stepNum}. ${item.stepTitle}`,
        subtitle: item.stepSubtitle,
        icon: <StepIcon sx={{ color: '#fff', fontSize: isMobile ? 22 : 26 }} />,
        color: item.color,
        image: item.image,
        instructions: item.getInstructions(P.acc)
      };
    })
  ];

  const activeStepObj = STEPS_DATA[currentStep] || STEPS_DATA[0];

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullScreen={isMobile}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          background: isDarkTheme ? '#181824' : P.paper,
          ...(isFestive ? { isolation: 'isolate' } : {}),

          color: isDarkTheme ? '#ffffff' : P.text,
          borderRadius: isMobile ? 0 : '24px',
          maxHeight: isMobile ? '100dvh' : '94vh',
          height: isMobile ? '100dvh' : 'auto',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: isMobile ? 'none' : (isDarkTheme ? '0 24px 64px rgba(0,0,0,0.45)' : `0 20px 60px rgba(${P.shRgb},0.12)`),
          border: isMobile ? 'none' : (isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : (isNewYear ? '1px solid rgba(170,178,255,0.22)' : `1px solid ${P.border}`)),
          overflow: 'hidden'
        }
      }}
    >
      <GuideFestiveLayer guideTheme={guideTheme} />
      {/* Header */}
      <DialogTitle
        component="div"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pb: isMobile ? 1.2 : 1.5,
          pt: isMobile ? 'calc(env(safe-area-inset-top) + 10px)' : 2,
          px: isMobile ? 2 : 2.5,
          flexShrink: 0,
          bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
          borderBottom: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.headerBorder || P.border}`,
          position: 'relative',
          zIndex: 4
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: isMobile ? 1.2 : 1.5, minWidth: 0, flex: 1 }}>
          <Box
            sx={{
              width: isMobile ? 36 : 42,
              height: isMobile ? 36 : 42,
              minWidth: isMobile ? 36 : 42,
              borderRadius: isMobile ? '12px' : '14px',
              bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.18)` : (isNewYear ? 'rgba(212,207,255,0.16)' : P.tint),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: isDarkTheme ? 'none' : `1px solid ${isNewYear ? 'rgba(212,207,255,0.28)' : `rgba(${P.accRgb},0.15)`}`,
              '& .MuiSvgIcon-root': {
                color: `${isNewYear ? P.headerAcc : P.acc} !important`,
                fontSize: isMobile ? 20 : 24
              }
            }}
          >
            {activeStepObj.icon}
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant={isMobile ? "subtitle1" : "h6"}
              fontWeight={750}
              sx={{
                lineHeight: 1.2,
                color: isDarkTheme ? '#ffffff' : (P.headerText || P.text),
                fontSize: isMobile ? '0.94rem' : '1.15rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {activeStepObj.title}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: isDarkTheme ? 'rgba(255,255,255,0.6)' : (P.headerMuted || P.muted),
                display: 'block',
                fontSize: isMobile ? '0.7rem' : '0.78rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {activeStepObj.subtitle}
            </Typography>
          </Box>
        </Box>

        <IconButton
          onClick={handleClose}
          size="small"
          sx={{
            color: isDarkTheme ? 'rgba(255,255,255,0.7)' : (isNewYear ? P.headerAcc : P.muted),
            bgcolor: isDarkTheme ? 'rgba(255,255,255,0.06)' : (P.headerBtnBg || P.tint),
            borderRadius: '50%',
            p: 0.8,
            ml: 1,
            border: isDarkTheme ? 'none' : `1px solid ${P.headerBtnBorder || P.border}`,
            '&:hover': {
              bgcolor: isNewYear ? 'rgba(212,207,255,0.26)' : `rgba(${P.accRgb},0.12)`,
              color: isNewYear ? '#ffffff' : P.acc
            }
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      {/* Progress Bar & Dots Indicator */}
      <Box sx={{ width: '100%', bgcolor: isDarkTheme ? 'rgba(255,255,255,0.06)' : (isNewYear ? 'rgba(212,207,255,0.16)' : P.border), flexShrink: 0, position: 'relative', zIndex: 4 }}>
        <LinearProgress
          variant="determinate"
          value={((currentStep + 1) / STEPS_DATA.length) * 100}
          sx={{
            height: 3.5,
            bgcolor: 'transparent',
            '& .MuiLinearProgress-bar': {
              background: P.bar
            }
          }}
        />
        <Box
          sx={{
            px: isMobile ? 1.5 : 2.5,
            py: 0.8,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
            borderBottom: isDarkTheme ? '1px solid rgba(255,255,255,0.06)' : `1px solid ${P.headerBorder || P.border}`
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={`Step ${currentStep + 1}/${STEPS_DATA.length}`}
              size="small"
              sx={{
                height: 22,
                bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.2)` : (isNewYear ? 'rgba(212,207,255,0.16)' : P.tint),
                color: isNewYear ? '#fde08a' : P.acc,
                fontWeight: 750,
                fontSize: isMobile ? '0.68rem' : '0.74rem',
                border: isDarkTheme ? 'none' : `1px solid ${isNewYear ? 'rgba(253,224,71,0.4)' : `rgba(${P.accRgb},0.2)`}`
              }}
            />
            {/* Dots Indicator */}
            <Box sx={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
              {STEPS_DATA.map((_, index) => (
                <Box
                  key={index}
                  onClick={() => setCurrentStep(index)}
                  sx={{
                    width: currentStep === index ? (isMobile ? 10 : 14) : (isMobile ? 4 : 5),
                    height: isMobile ? 4 : 5,
                    borderRadius: 3,
                    bgcolor: currentStep === index
                      ? (isNewYear ? '#fde08a' : P.acc)
                      : (isDarkTheme || isNewYear ? 'rgba(255,255,255,0.24)' : P.border),
                    transition: 'all 0.25s ease',
                    cursor: 'pointer'
                  }}
                />
              ))}
            </Box>
          </Box>
          <Typography variant="caption" fontWeight={600} sx={{ color: isDarkTheme ? 'rgba(255,255,255,0.6)' : (P.headerMuted || P.muted), fontSize: isMobile ? '0.7rem' : '0.75rem' }}>
            {Math.round(((currentStep + 1) / STEPS_DATA.length) * 100)}% Completed
          </Typography>
        </Box>
      </Box>

      {/* Content Area */}
      <DialogContent
        sx={{
          p: isMobile ? 1.4 : 2,
          flex: '1 1 auto',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          bgcolor: isDarkTheme ? '#181824' : P.content
        }}
      >
        <Card
          sx={{
            bgcolor: isDarkTheme ? '#1e1e2d' : P.surface,
            border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.border}`,
            borderRadius: isMobile ? '20px' : '22px',
            p: isMobile ? 1.4 : 2,
            boxShadow: isDarkTheme ? '0 4px 20px rgba(0,0,0,0.3)' : `0 4px 20px rgba(${P.shRgb},0.05)`,
            overflow: 'hidden'
          }}
        >
          {/* PORTRAIT MOBILE PHONE HERO IMAGE FRAME */}
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: isMobile ? 1.5 : 2,
              px: 1,
              mb: isMobile ? 1.5 : 2,
              borderRadius: isMobile ? '16px' : '18px',
              bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.06)` : P.bg,
              border: isDarkTheme ? `1px solid rgba(${P.accRgb},0.15)` : `1px solid ${P.border}`
            }}
          >
            {/* Phone Bezel Frame */}
            <Box
              sx={{
                width: { xs: 195, sm: 225, md: 245 },
                height: { xs: 320, sm: 360, md: 390 },
                borderRadius: '24px',
                border: '3px solid #1e293b',
                boxShadow: `0 12px 30px rgba(${P.shRgb},0.14)`,
                bgcolor: '#000000',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {/* Phone Speaker Notch */}
              <Box
                sx={{
                  width: 40,
                  height: 3.5,
                  bgcolor: 'rgba(255,255,255,0.35)',
                  borderRadius: 2,
                  position: 'absolute',
                  top: 5,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 2
                }}
              />

              {/* Portrait Screenshot Image */}
              <Box
                component="img"
                src={activeStepObj.image}
                alt={activeStepObj.title}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block'
                }}
              />
            </Box>
          </Box>

          {/* GAME TAB SELECTOR (STEP 4) */}
          {activeStepObj.customGameTab && (
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  overflowX: isMobile ? 'auto' : 'visible',
                  pb: isMobile ? 0.5 : 0,
                  justifyContent: isMobile ? 'flex-start' : 'center',
                  mb: 1.5,
                  WebkitOverflowScrolling: 'touch',
                  '&::-webkit-scrollbar': { display: 'none' }
                }}
              >
                <Button
                  size="small"
                  onClick={() => setSelectedGameTab('tictactoe')}
                  sx={{
                    borderRadius: '20px',
                    fontWeight: 700,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    bgcolor: selectedGameTab === 'tictactoe' ? P.acc : (isDarkTheme ? 'rgba(255,255,255,0.05)' : P.surface),
                    color: selectedGameTab === 'tictactoe' ? '#ffffff' : (isDarkTheme ? 'rgba(255,255,255,0.8)' : P.muted),
                    border: selectedGameTab === 'tictactoe' ? `1px solid ${P.acc}` : (isDarkTheme ? '1px solid rgba(255,255,255,0.1)' : `1px solid ${P.border}`),
                    boxShadow: selectedGameTab === 'tictactoe' ? `0 4px 12px rgba(${P.accRgb},0.25)` : 'none',
                    fontSize: isMobile ? '0.75rem' : '0.8125rem',
                    px: 1.8,
                    py: 0.6,
                    '&:hover': {
                      bgcolor: selectedGameTab === 'tictactoe' ? P.accDark : P.tint,
                      color: selectedGameTab === 'tictactoe' ? '#ffffff' : P.acc
                    }
                  }}
                >
                  ❌⭕ Tic Tac Toe
                </Button>
                <Button
                  size="small"
                  onClick={() => setSelectedGameTab('truthordare')}
                  sx={{
                    borderRadius: '20px',
                    fontWeight: 700,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    bgcolor: selectedGameTab === 'truthordare' ? P.acc : (isDarkTheme ? 'rgba(255,255,255,0.05)' : P.surface),
                    color: selectedGameTab === 'truthordare' ? '#ffffff' : (isDarkTheme ? 'rgba(255,255,255,0.8)' : P.muted),
                    border: selectedGameTab === 'truthordare' ? `1px solid ${P.acc}` : (isDarkTheme ? '1px solid rgba(255,255,255,0.1)' : `1px solid ${P.border}`),
                    boxShadow: selectedGameTab === 'truthordare' ? `0 4px 12px rgba(${P.accRgb},0.25)` : 'none',
                    fontSize: isMobile ? '0.75rem' : '0.8125rem',
                    px: 1.8,
                    py: 0.6,
                    '&:hover': {
                      bgcolor: selectedGameTab === 'truthordare' ? P.accDark : P.tint,
                      color: selectedGameTab === 'truthordare' ? '#ffffff' : P.acc
                    }
                  }}
                >
                  📜⚡ Truth or Dare
                </Button>
                <Button
                  size="small"
                  onClick={() => setSelectedGameTab('rps')}
                  sx={{
                    borderRadius: '20px',
                    fontWeight: 700,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    bgcolor: selectedGameTab === 'rps' ? P.acc : (isDarkTheme ? 'rgba(255,255,255,0.05)' : P.surface),
                    color: selectedGameTab === 'rps' ? '#ffffff' : (isDarkTheme ? 'rgba(255,255,255,0.8)' : P.muted),
                    border: selectedGameTab === 'rps' ? `1px solid ${P.acc}` : (isDarkTheme ? '1px solid rgba(255,255,255,0.1)' : `1px solid ${P.border}`),
                    boxShadow: selectedGameTab === 'rps' ? `0 4px 12px rgba(${P.accRgb},0.25)` : 'none',
                    fontSize: isMobile ? '0.75rem' : '0.8125rem',
                    px: 1.8,
                    py: 0.6,
                    '&:hover': {
                      bgcolor: selectedGameTab === 'rps' ? P.accDark : P.tint,
                      color: selectedGameTab === 'rps' ? '#ffffff' : P.acc
                    }
                  }}
                >
                  ✊✋✌️ Rock Paper Scissors
                </Button>
              </Box>
              {selectedGameTab === 'tictactoe' && (
                <Typography
                  variant="body2"
                  sx={{
                    color: isDarkTheme ? '#f8fafc' : P.text,
                    p: 1.4,
                    bgcolor: isDarkTheme ? 'rgba(255,255,255,0.04)' : P.bg2,
                    borderRadius: '16px',
                    border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.border}`,
                    fontSize: isMobile ? '0.78rem' : '0.875rem',
                    lineHeight: 1.45
                  }}
                >
                  <strong>Tic Tac Toe:</strong> Tap 🎮 Game button → Pick Tic Tac Toe. Take turns marking X & O. Be the first to match 3 in a row to win! 🏆
                </Typography>
              )}
              {selectedGameTab === 'truthordare' && (
                <Typography
                  variant="body2"
                  sx={{
                    color: isDarkTheme ? '#f8fafc' : P.text,
                    p: 1.4,
                    bgcolor: isDarkTheme ? 'rgba(255,255,255,0.04)' : P.bg2,
                    borderRadius: '16px',
                    border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.border}`,
                    fontSize: isMobile ? '0.78rem' : '0.875rem',
                    lineHeight: 1.45
                  }}
                >
                  <strong>Truth or Dare:</strong> Pick 📜 Truth question or ⚡ Dare challenge. Complete prompt with photo/voice and pass turn for continuous fun!
                </Typography>
              )}
              {selectedGameTab === 'rps' && (
                <Typography
                  variant="body2"
                  sx={{
                    color: isDarkTheme ? '#f8fafc' : P.text,
                    p: 1.4,
                    bgcolor: isDarkTheme ? 'rgba(255,255,255,0.04)' : P.bg2,
                    borderRadius: '16px',
                    border: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.border}`,
                    fontSize: isMobile ? '0.78rem' : '0.875rem',
                    lineHeight: 1.45
                  }}
                >
                  <strong>Rock Paper Scissors:</strong> Pick ✊, ✋, or ✌️ secretly. Moves reveal simultaneously! ✊ beats ✌️, ✌️ beats ✋, ✋ beats ✊.
                </Typography>
              )}
            </Box>
          )}

          {/* INSTRUCTIONS LIST */}
          {activeStepObj.instructions && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: isMobile ? 1 : 1.2 }}>
              {activeStepObj.instructions.map((inst, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: isMobile ? 1.2 : 1.5,
                    bgcolor: isDarkTheme ? 'rgba(255,255,255,0.04)' : P.surface,
                    p: isMobile ? '10px 12px' : '12px 14px',
                    borderRadius: '16px',
                    border: isDarkTheme ? '1px solid rgba(255,255,255,0.07)' : `1px solid ${P.border}`,
                    boxShadow: isDarkTheme ? 'none' : `0 2px 8px rgba(${P.shRgb},0.03)`
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: isDarkTheme ? `rgba(${P.accRgb},0.18)` : P.tint,
                      color: P.acc,
                      fontWeight: 800,
                      mt: 0.2,
                      minWidth: isMobile ? 22 : 24,
                      width: isMobile ? 22 : 24,
                      height: isMobile ? 22 : 24,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isMobile ? '0.72rem' : '0.78rem',
                      border: isDarkTheme ? 'none' : `1px solid rgba(${P.accRgb},0.15)`,
                      flexShrink: 0
                    }}
                  >
                    {inst.num}
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDarkTheme ? '#f8fafc' : P.text,
                      fontSize: isMobile ? '0.8rem' : '0.88rem',
                      lineHeight: 1.45,
                      fontWeight: 500
                    }}
                  >
                    {inst.text}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Card>
      </DialogContent>

      {/* Footer Actions */}
      <DialogActions
        sx={{
          p: isMobile ? 1.2 : 2,
          pb: isMobile ? 'calc(env(safe-area-inset-bottom) + 10px)' : 2,
          flexShrink: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1,
          bgcolor: isDarkTheme ? '#1e1e2d' : (P.headerBg || P.surface),
          borderTop: isDarkTheme ? '1px solid rgba(255,255,255,0.08)' : `1px solid ${P.headerBorder || P.border}`,
          position: 'relative',
          zIndex: 4
        }}
      >
        {/* Skip Button */}
        {!hideSkipButton && (
          <Button
            size="small"
            onClick={handleSkip}
            sx={{
              color: isDarkTheme ? 'rgba(255,255,255,0.5)' : (P.headerMuted || P.muted),
              fontWeight: 600,
              fontSize: isMobile ? '0.75rem' : '0.85rem',
              textTransform: 'none',
              px: isMobile ? 1 : 1.5,
              '&:hover': { color: isNewYear ? '#ffffff' : P.acc, bgcolor: 'transparent' }
            }}
          >
            Skip
          </Button>
        )}

        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          {currentStep > 0 && (
            <Button
              size="small"
              startIcon={<NavigateBeforeIcon fontSize={isMobile ? "small" : "medium"} />}
              onClick={handleBack}
              sx={{
                borderRadius: '14px',
                fontWeight: 700,
                textTransform: 'none',
                border: `1px solid ${isNewYear ? 'rgba(212,207,255,0.38)' : `rgba(${P.accRgb},0.3)`}`,
                color: isNewYear ? P.headerAcc : P.acc,
                bgcolor: isDarkTheme ? 'rgba(255,255,255,0.05)' : (P.headerBtnBg || P.surface),
                fontSize: isMobile ? '0.78rem' : '0.85rem',
                px: isMobile ? 1.5 : 2,
                py: 0.7,
                '&:hover': {
                  bgcolor: isNewYear ? 'rgba(212,207,255,0.22)' : P.tint,
                  borderColor: isNewYear ? '#d4cfff' : P.acc
                }
              }}
            >
              Back
            </Button>
          )}

          {currentStep < STEPS_DATA.length - 1 ? (
            <Button
              size="small"
              variant="contained"
              endIcon={<NavigateNextIcon fontSize={isMobile ? "small" : "medium"} />}
              onClick={handleNext}
              sx={{
                bgcolor: P.acc,
                ...(P.btnBorder ? { border: P.btnBorder } : (xmas ? { border: '1px solid #D4AF37' } : {})),
                color: '#ffffff',
                fontWeight: 700,
                borderRadius: '14px',
                px: isMobile ? 2 : 2.5,
                py: 0.7,
                fontSize: isMobile ? '0.8rem' : '0.875rem',
                textTransform: 'none',
                boxShadow: `0 4px 14px rgba(${P.accRgb},0.25)`,
                '&:hover': {
                  bgcolor: P.accDark,
                  boxShadow: `0 6px 18px rgba(${P.accRgb},0.35)`
                }
              }}
            >
              Next Step
            </Button>
          ) : (
            <Button
              size="small"
              variant="contained"
              startIcon={<CheckCircleIcon fontSize="small" />}
              onClick={handleClose}
              sx={{
                bgcolor: P.acc,
                ...(P.btnBorder ? { border: P.btnBorder } : (xmas ? { border: '1px solid #D4AF37' } : {})),
                color: '#ffffff',
                fontWeight: 700,
                borderRadius: '14px',
                px: isMobile ? 2.2 : 2.8,
                py: 0.7,
                fontSize: isMobile ? '0.8rem' : '0.875rem',
                textTransform: 'none',
                boxShadow: `0 4px 14px rgba(${P.accRgb},0.25)`,
                '&:hover': {
                  bgcolor: P.accDark,
                  boxShadow: `0 6px 18px rgba(${P.accRgb},0.35)`
                }
              }}
            >
              Finish 🎉
            </Button>
          )}
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default UserGuideModal;