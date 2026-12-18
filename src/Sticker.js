import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  Dialog, Box, Button, Typography, Tabs, Tab, TextField, Slider, Chip, IconButton, useTheme, useMediaQuery, Slide,
  CircularProgress, Tooltip
} from '@mui/material';
import {
  Close as CloseIcon, Send as SendIcon, RotateLeft as RotateLeftIcon, RotateRight as RotateRightIcon,
  Crop as CropIcon, Delete as DeleteIcon,
  FormatBold as FormatBoldIcon, FormatItalic as FormatItalicIcon, FormatUnderlined as FormatUnderlinedIcon,
  Add as AddIcon, Search as SearchIcon, AccessTime as AccessTimeIcon,
  FileUpload as FileUploadIcon
} from '@mui/icons-material';
import lottie from 'lottie-web';
import { Lottie } from 'lottie-react';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import LayersIcon from '@mui/icons-material/Layers';
import NearMeIcon from '@mui/icons-material/NearMe';
import TransformIcon from '@mui/icons-material/Transform';
import TuneIcon from '@mui/icons-material/Tune';
import Crop from './Crop';
import { generateUniqueId } from './utils/uniqueIdGenerator';

const stickerElements = [
  { id: 1, name: '😂 Face with Tears of Joy', emoji: '😂', type: 'emoji' },
  { id: 2, name: '❤️ Red Heart', emoji: '❤️', type: 'emoji' },
  { id: 3, name: '😭 Loudly Crying Face', emoji: '😭', type: 'emoji' },
  { id: 4, name: '🔥 Fire', emoji: '🔥', type: 'emoji' },
  { id: 5, name: '😊 Smiling Face', emoji: '😊', type: 'emoji' },
  { id: 6, name: '👍 Thumbs Up', emoji: '👍', type: 'emoji' },
  { id: 7, name: '🎉 Party Popper', emoji: '🎉', type: 'emoji' },
  { id: 8, name: '😍 Heart Eyes', emoji: '😍', type: 'emoji' },
  { id: 9, name: '🙏 Folded Hands', emoji: '🙏', type: 'emoji' },
  { id: 10, name: '💀 Skull', emoji: '💀', type: 'emoji' },
  { id: 11, name: '😘 Face Blowing a Kiss', emoji: '😘', type: 'emoji' },
  { id: 12, name: '🥰 Smiling Face with Hearts', emoji: '🥰', type: 'emoji' },
  { id: 13, name: '😅 Grinning Face with Sweat', emoji: '😅', type: 'emoji' },
  { id: 14, name: '🤣 Rolling on the Floor Laughing', emoji: '🤣', type: 'emoji' },
  { id: 15, name: '🤔 Thinking Face', emoji: '🤔', type: 'emoji' },
  { id: 16, name: '👏 Clapping Hands', emoji: '👏', type: 'emoji' },
  { id: 17, name: '😢 Crying Face', emoji: '😢', type: 'emoji' },
  { id: 18, name: '😎 Smiling Face with Sunglasses', emoji: '😎', type: 'emoji' },
  { id: 19, name: '✨ Sparkles', emoji: '✨', type: 'emoji' },
  { id: 20, name: '😩 Weary Face', emoji: '😩', type: 'emoji' },
  { id: 21, name: '🙌 Raising Hands', emoji: '🙌', type: 'emoji' },
  { id: 22, name: '🥺 Pleading Face', emoji: '🥺', type: 'emoji' },
  { id: 23, name: '💯 Hundred Points', emoji: '💯', type: 'emoji' },
  { id: 24, name: '😡 Pouting Face', emoji: '😡', type: 'emoji' },
  { id: 25, name: '😱 Face Screaming in Fear', emoji: '😱', type: 'emoji' },
  { id: 26, name: '🤦 Person Facepalming', emoji: '🤦', type: 'emoji' },
  { id: 27, name: '🤷 Person Shrugging', emoji: '🤷', type: 'emoji' },
  { id: 28, name: '🎂 Birthday Cake', emoji: '🎂', type: 'emoji' },
  { id: 29, name: '✅ Check Mark', emoji: '✅', type: 'emoji' },
  { id: 30, name: '🥳 Partying Face', emoji: '🥳', type: 'emoji' },
  { id: 31, name: '😴 Sleeping Face', emoji: '😴', type: 'emoji' },
  { id: 32, name: '🤩 Star-Struck', emoji: '🤩', type: 'emoji' },
  { id: 33, name: '🥶 Cold Face', emoji: '🥶', type: 'emoji' },
  { id: 34, name: '🤯 Exploding Head', emoji: '🤯', type: 'emoji' },
  { id: 35, name: '😳 Flushed Face', emoji: '😳', type: 'emoji' },
  { id: 36, name: '🥵 Hot Face', emoji: '🥵', type: 'emoji' },
  { id: 37, name: '🤪 Zany Face', emoji: '🤪', type: 'emoji' },
  { id: 38, name: '😏 Smirking Face', emoji: '😏', type: 'emoji' },
  { id: 39, name: '🤫 Shushing Face', emoji: '🤫', type: 'emoji' },
  { id: 40, name: '🤥 Lying Face', emoji: '🤥', type: 'emoji' },
  { id: 41, name: '😈 Smiling Face with Horns', emoji: '😈', type: 'emoji' },
  { id: 42, name: '👻 Ghost', emoji: '👻', type: 'emoji' },
  { id: 43, name: '👽 Alien', emoji: '👽', type: 'emoji' },
  { id: 44, name: '🤖 Robot', emoji: '🤖', type: 'emoji' },
  { id: 45, name: '💩 Pile of Poo', emoji: '💩', type: 'emoji' },
  { id: 46, name: '🎃 Jack-O-Lantern', emoji: '🎃', type: 'emoji' },
  { id: 47, name: '👑 Crown', emoji: '👑', type: 'emoji' },
  { id: 48, name: '💍 Ring', emoji: '💍', type: 'emoji' },
  { id: 49, name: '🌹 Rose', emoji: '🌹', type: 'emoji' },
  { id: 50, name: '🌻 Sunflower', emoji: '🌻', type: 'emoji' },
  { id: 51, name: '🍕 Pizza', emoji: '🍕', type: 'emoji' },
  { id: 52, name: '🍔 Hamburger', emoji: '🍔', type: 'emoji' },
  { id: 53, name: '🍦 Soft Ice Cream', emoji: '🍦', type: 'emoji' },
  { id: 54, name: '☕ Hot Beverage', emoji: '☕', type: 'emoji' },
  { id: 55, name: '🍻 Clinking Coffee Mugs', emoji: '🍻', type: 'emoji' },
  { id: 56, name: '🎮 Video Game', emoji: '🎮', type: 'emoji' },
  { id: 57, name: '⚽ Soccer Ball', emoji: '⚽', type: 'emoji' },
  { id: 58, name: '🏀 Basketball', emoji: '🏀', type: 'emoji' },
  { id: 59, name: '🎸 Guitar', emoji: '🎸', type: 'emoji' },
  { id: 60, name: '🎵 Musical Note', emoji: '🎵', type: 'emoji' },
  { id: 61, name: '📱 Mobile Phone', emoji: '📱', type: 'emoji' },
  { id: 62, name: '💻 Laptop', emoji: '💻', type: 'emoji' },
  { id: 63, name: '💰 Money Bag', emoji: '💰', type: 'emoji' },
  { id: 64, name: '✈️ Airplane', emoji: '✈️', type: 'emoji' },
  { id: 65, name: '🚗 Automobile', emoji: '🚗', type: 'emoji' },
  { id: 66, name: '⭐ Star', emoji: '⭐', type: 'emoji' },
  { id: 67, name: '🌈 Rainbow', emoji: '🌈', type: 'emoji' },
  { id: 68, name: '🌙 Crescent Moon', emoji: '🌙', type: 'emoji' },
  { id: 69, name: '☀️ Sun', emoji: '☀️', type: 'emoji' },
  { id: 70, name: '⛄ Snowman', emoji: '⛄', type: 'emoji' },
  { id: 71, name: '🎁 Wrapped Gift', emoji: '🎁', type: 'emoji' },
  { id: 72, name: '🎈 Balloon', emoji: '🎈', type: 'emoji' },
  { id: 73, name: '🎊 Confetti Ball', emoji: '🎊', type: 'emoji' },
  { id: 74, name: '🏆 Trophy', emoji: '🏆', type: 'emoji' },
  { id: 75, name: '⚡ High Voltage', emoji: '⚡', type: 'emoji' },
  { id: 76, name: '💥 Collision', emoji: '💥', type: 'emoji' },
  { id: 77, name: '💨 Dashing Away', emoji: '💨', type: 'emoji' },
  { id: 78, name: '💦 Sweat Droplets', emoji: '💦', type: 'emoji' },
  { id: 79, name: '👀 Eyes', emoji: '👀', type: 'emoji' },
  { id: 80, name: '👅 Tongue', emoji: '👅', type: 'emoji' },
  { id: 81, name: '👋 Waving Hand', emoji: '👋', type: 'emoji' },
  { id: 82, name: '🤝 Handshake', emoji: '🤝', type: 'emoji' },
  { id: 83, name: '✌️ Victory Hand', emoji: '✌️', type: 'emoji' },
  { id: 84, name: '🤞 Crossed Fingers', emoji: '🤞', type: 'emoji' },
  { id: 85, name: '🤟 Love-You Gesture', emoji: '🤟', type: 'emoji' },
  { id: 86, name: '👊 Oncoming Fist', emoji: '👊', type: 'emoji' },
  { id: 87, name: '🤲 Palms Up Together', emoji: '🤲', type: 'emoji' },
  { id: 88, name: '🙈 See-No-Evil Monkey', emoji: '🙈', type: 'emoji' },
  { id: 89, name: '🙉 Hear-No-Evil Monkey', emoji: '🙉', type: 'emoji' },
  { id: 90, name: '🙊 Speak-No-Evil Monkey', emoji: '🙊', type: 'emoji' },
  { id: 91, name: '💋 Kiss Mark', emoji: '💋', type: 'emoji' },
  { id: 92, name: '💌 Love Letter', emoji: '💌', type: 'emoji' },
  { id: 93, name: '💣 Bomb', emoji: '💣', type: 'emoji' },
  { id: 94, name: '🔫 Water Pistol', emoji: '🔫', type: 'emoji' },
  { id: 95, name: '🔪 Kitchen Knife', emoji: '🔪', type: 'emoji' },
  { id: 96, name: '🏠 House', emoji: '🏠', type: 'emoji' },
  { id: 97, name: '🏖️ Beach with Umbrella', emoji: '🏖️', type: 'emoji' },
  { id: 98, name: '🗽 Statue of Liberty', emoji: '🗽', type: 'emoji' },
  { id: 99, name: '🦄 Unicorn', emoji: '🦄', type: 'emoji' },
  { id: 100, name: '🐶 Dog Face', emoji: '🐶', type: 'emoji' },
  { id: 101, name: '🐱 Cat Face', emoji: '🐱', type: 'emoji' },
  { id: 102, name: '🐰 Rabbit Bunny', emoji: '🐰', type: 'emoji' },
  { id: 103, name: '🐻 Bear Face', emoji: '🐻', type: 'emoji' },
  { id: 104, name: '🐼 Panda', emoji: '🐼', type: 'emoji' },
  { id: 105, name: '🐧 Penguin', emoji: '🐧', type: 'emoji' },
  { id: 106, name: '🐸 Frog', emoji: '🐸', type: 'emoji' },
  { id: 107, name: '🦊 Fox', emoji: '🦊', type: 'emoji' },
  { id: 108, name: '💖 Sparkling Heart Love', emoji: '💖', type: 'emoji' },
  { id: 109, name: '💘 Heart Arrow Love', emoji: '💘', type: 'emoji' },
  { id: 110, name: '🤗 Hugging Face Hug', emoji: '🤗', type: 'emoji' },
  { id: 111, name: '🫶 Heart Hands Love', emoji: '🫶', type: 'emoji' },
  { id: 112, name: '💐 Bouquet Flowers', emoji: '💐', type: 'emoji' },
  { id: 113, name: '🌸 Cherry Blossom Flower', emoji: '🌸', type: 'emoji' },
  { id: 114, name: '🌺 Hibiscus Flower', emoji: '🌺', type: 'emoji' },
  { id: 115, name: '🦋 Butterfly', emoji: '🦋', type: 'emoji' },
  { id: 116, name: '🌊 Ocean Wave', emoji: '🌊', type: 'emoji' },
  { id: 117, name: '🚀 Rocket Space', emoji: '🚀', type: 'emoji' },
  { id: 118, name: '🛸 UFO Alien', emoji: '🛸', type: 'emoji' },
  { id: 119, name: '🌮 Taco', emoji: '🌮', type: 'emoji' },
  { id: 120, name: '🍩 Donut Doughnut', emoji: '🍩', type: 'emoji' },
  { id: 121, name: '🍓 Strawberry', emoji: '🍓', type: 'emoji' },
  { id: 122, name: '🥑 Avocado', emoji: '🥑', type: 'emoji' },
  { id: 123, name: '🧁 Cupcake', emoji: '🧁', type: 'emoji' },
  { id: 124, name: '💎 Diamond Gem', emoji: '💎', type: 'emoji' },
  { id: 125, name: '🕺 Man Dancing', emoji: '🕺', type: 'emoji' },
  { id: 126, name: '💃 Woman Dancing', emoji: '💃', type: 'emoji' },
  { id: 127, name: '💪 Flexed Biceps Strong', emoji: '💪', type: 'emoji' },
  { id: 128, name: '🫡 Saluting Face', emoji: '🫡', type: 'emoji' },
  { id: 129, name: '🫠 Melting Face', emoji: '🫠', type: 'emoji' },
  { id: 130, name: '🤭 Face with Hand Over Mouth', emoji: '🤭', type: 'emoji' }
];

// ─── Animated sticker & import helpers ────────────────────────────────────────
const IMPORTED_STICKERS_STORAGE_KEY = 'juicy_imported_stickers_v1';
const RECENT_STICKERS_STORAGE_KEY = 'juicy_recent_stickers_v1';

// ─── Online sticker library (https://stickerapi.sbs) ──────────────────────────
const STICKER_API_ORIGIN = 'https://stickerapi.sbs';
const STICKER_API_BASE = `${STICKER_API_ORIGIN}/api`;
const ONLINE_STICKER_TAGS = ['cute', 'cat', 'love', 'anime', 'meme', 'funny', 'dog', 'reaction', 'pepe', 'gaming', 'kpop-demon-hunters'];

const normalizeOnlineStickers = (data) => {
  const list = Array.isArray(data) ? data : (data?.items || data?.stickers || data?.results || []);
  return list
    .filter((s) => s && s.slug)
    .map((s) => ({
      id: `online_${s.slug}`,
      slug: s.slug,
      name: s.name || s.slug,
      type: s.type || '',
      previewUrl: s.preview
        ? (/^https?:/i.test(s.preview) ? s.preview : `${STICKER_API_ORIGIN}${s.preview}`)
        : `${STICKER_API_BASE}/sticker/${s.slug}/preview`
    }));
};

const blobToDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

const svgToDataUrl = (svg) => {
  const utf8Bytes = new TextEncoder().encode(svg.trim());
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return `data:image/svg+xml;base64,${btoa(binary)}`;
};

// Illustrated character sticker pack ("Cute Pals")
const cutePalsStickers = [
  {
    id: 'pal-husky-hi',
    name: 'Husky Wave',
    keywords: 'husky dog puppy hi wave cute animal',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="28,44 22,14 48,32" fill="#475569" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="92,44 98,14 72,32" fill="#475569" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="31,38 27,21 43,32" fill="#fda4af"/>
      <polygon points="89,38 93,21 77,32" fill="#fda4af"/>
      <circle cx="60" cy="64" r="36" fill="#64748b" stroke="#1e293b" stroke-width="2.5"/>
      <path d="M60 36 C44 36 32 48 32 68 C32 86 45 98 60 98 C75 98 88 86 88 68 C88 48 76 36 60 36 Z" fill="#f8fafc"/>
      <path d="M40 42 Q50 52 60 44 Q70 52 80 42 Q70 32 60 36 Q50 32 40 42 Z" fill="#475569"/>
      <circle cx="46" cy="58" r="5" fill="#0f172a"/><circle cx="44" cy="56" r="1.8" fill="#ffffff"/>
      <circle cx="74" cy="58" r="5" fill="#0f172a"/><circle cx="72" cy="56" r="1.8" fill="#ffffff"/>
      <ellipse cx="60" cy="69" rx="6" ry="4.5" fill="#1e293b"/>
      <path d="M51 77 Q56 82 60 77 Q64 82 69 77" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M55 79 Q60 91 65 79 Z" fill="#fb7185"/>
      <circle cx="38" cy="69" r="5" fill="#fda4af" opacity="0.7"/>
      <circle cx="82" cy="69" r="5" fill="#fda4af" opacity="0.7"/>
      <ellipse cx="98" cy="78" rx="9" ry="12" transform="rotate(20 98 78)" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
    </svg>`)
  },
  {
    id: 'pal-raccoon-heart',
    name: 'Raccoon Heart',
    keywords: 'raccoon love heart hug cute animal',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="26,42 20,16 46,30" fill="#78716c" stroke="#292524" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="94,42 100,16 74,30" fill="#78716c" stroke="#292524" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="60" cy="58" rx="36" ry="30" fill="#a8a29e" stroke="#292524" stroke-width="2.5"/>
      <ellipse cx="44" cy="54" rx="13" ry="10" fill="#292524"/>
      <ellipse cx="76" cy="54" rx="13" ry="10" fill="#292524"/>
      <circle cx="44" cy="54" r="4.5" fill="#ffffff"/><circle cx="44" cy="54" r="2.5" fill="#0f172a"/>
      <circle cx="76" cy="54" r="4.5" fill="#ffffff"/><circle cx="76" cy="54" r="2.5" fill="#0f172a"/>
      <ellipse cx="60" cy="64" rx="13" ry="10" fill="#f5f5f4"/>
      <ellipse cx="60" cy="62" rx="5" ry="3.5" fill="#1c1917"/>
      <path d="M60 104 C56 100 36 86 36 74 C36 65 44 60 51 60 C56 60 60 64 60 68 C60 64 64 60 69 60 C76 60 84 65 84 74 C84 86 64 100 60 104 Z" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
    </svg>`)
  },
  {
    id: 'pal-bear-cozy',
    name: 'Cozy Bear',
    keywords: 'bear sleep blanket cozy warm cute',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="34" cy="34" r="12" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
      <circle cx="86" cy="34" r="12" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>
      <circle cx="34" cy="34" r="6" fill="#fde68a"/>
      <circle cx="86" cy="34" r="6" fill="#fde68a"/>
      <circle cx="60" cy="54" r="32" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/>
      <ellipse cx="60" cy="62" rx="13" ry="10" fill="#fef3c7"/>
      <ellipse cx="60" cy="58" rx="5" ry="3.5" fill="#451a03"/>
      <path d="M42 48 Q47 52 52 48" fill="none" stroke="#451a03" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M68 48 Q73 52 78 48" fill="none" stroke="#451a03" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M22 76 Q60 66 98 76 L102 104 Q60 110 18 104 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M30 88 Q60 80 90 88" fill="none" stroke="#bae6fd" stroke-width="3" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'pal-bunny-party',
    name: 'Party Bunny',
    keywords: 'bunny rabbit party birthday celebrate',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <ellipse cx="44" cy="32" rx="10" ry="26" transform="rotate(-10 44 32)" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
      <ellipse cx="76" cy="32" rx="10" ry="26" transform="rotate(10 76 32)" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
      <ellipse cx="44" cy="34" rx="5" ry="17" transform="rotate(-10 44 34)" fill="#fda4af"/>
      <ellipse cx="76" cy="34" rx="5" ry="17" transform="rotate(10 76 34)" fill="#fda4af"/>
      <polygon points="60,10 48,40 72,40" fill="#ec4899" stroke="#9d174d" stroke-width="2"/>
      <circle cx="60" cy="10" r="4" fill="#fde047"/>
      <circle cx="60" cy="70" r="32" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
      <circle cx="48" cy="64" r="4" fill="#0f172a"/>
      <circle cx="72" cy="64" r="4" fill="#0f172a"/>
      <polygon points="60,71 56,76 64,76" fill="#fb7185"/>
      <path d="M52 81 Q60 88 68 81" fill="none" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="39" cy="73" r="5" fill="#fecdd3"/>
      <circle cx="81" cy="73" r="5" fill="#fecdd3"/>
    </svg>`)
  },
  {
    id: 'pal-penguin-love',
    name: 'Penguin Shy',
    keywords: 'penguin bird cute shy blush',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <ellipse cx="60" cy="66" rx="36" ry="38" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
      <ellipse cx="60" cy="74" rx="26" ry="28" fill="#f8fafc"/>
      <circle cx="46" cy="54" r="5" fill="#0f172a"/><circle cx="44" cy="52" r="1.8" fill="#ffffff"/>
      <circle cx="74" cy="54" r="5" fill="#0f172a"/><circle cx="72" cy="52" r="1.8" fill="#ffffff"/>
      <polygon points="60,60 52,66 68,66" fill="#f59e0b" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="38" cy="62" r="5.5" fill="#fda4af" opacity="0.8"/>
      <circle cx="82" cy="62" r="5.5" fill="#fda4af" opacity="0.8"/>
      <ellipse cx="22" cy="70" rx="8" ry="16" transform="rotate(20 22 70)" fill="#334155" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="98" cy="70" rx="8" ry="16" transform="rotate(-20 98 70)" fill="#334155" stroke="#0f172a" stroke-width="2"/>
    </svg>`)
  },
  {
    id: 'pal-cat-cool',
    name: 'Cool Cat',
    keywords: 'cat sunglasses cool chill pet',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="28,44 22,14 48,30" fill="#fb923c" stroke="#9a3412" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="92,44 98,14 72,30" fill="#fb923c" stroke="#9a3412" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="60" cy="64" rx="36" ry="32" fill="#fdba74" stroke="#9a3412" stroke-width="2.5"/>
      <rect x="30" y="50" width="26" height="16" rx="4" fill="#0f172a"/>
      <rect x="64" y="50" width="26" height="16" rx="4" fill="#0f172a"/>
      <line x1="56" y1="56" x2="64" y2="56" stroke="#0f172a" stroke-width="4"/>
      <line x1="35" y1="53" x2="43" y2="62" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="69" y1="53" x2="77" y2="62" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="60,71 56,76 64,76" fill="#fb7185"/>
      <path d="M51 82 Q60 88 71 79" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'pal-fox-wink',
    name: 'Foxy Wink',
    keywords: 'fox wink cute sly clever animal',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="26,44 18,12 48,28" fill="#ea580c" stroke="#7c2d12" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="94,44 102,12 72,28" fill="#ea580c" stroke="#7c2d12" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M22 60 C22 36 42 26 60 26 C78 26 98 36 98 60 C98 84 78 96 60 96 C42 96 22 84 22 60 Z" fill="#f97316" stroke="#7c2d12" stroke-width="2.5"/>
      <path d="M25 66 Q42 58 60 76 Q78 58 95 66 Q88 94 60 96 Q32 94 25 66 Z" fill="#fff7ed"/>
      <circle cx="44" cy="54" r="4.5" fill="#1e293b"/>
      <path d="M68 54 Q76 48 84 54" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="60" cy="74" rx="6" ry="4" fill="#1e293b"/>
      <path d="M52 82 Q60 88 68 82" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'pal-frog-tea',
    name: 'Frog Sipping Tea',
    keywords: 'frog tea meme chill sip coffee',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="38" cy="36" r="14" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
      <circle cx="82" cy="36" r="14" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
      <circle cx="38" cy="36" r="7" fill="#ffffff"/><circle cx="40" cy="36" r="3.5" fill="#0f172a"/>
      <circle cx="82" cy="36" r="7" fill="#ffffff"/><circle cx="80" cy="36" r="3.5" fill="#0f172a"/>
      <ellipse cx="60" cy="64" rx="38" ry="28" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
      <ellipse cx="60" cy="72" rx="28" ry="17" fill="#bbf7d0"/>
      <path d="M44 60 Q60 66 76 60" fill="none" stroke="#14532d" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="46" y="76" width="28" height="24" rx="5" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
      <path d="M74 82 C84 82 84 94 74 94" fill="none" stroke="#ca8a04" stroke-width="3"/>
      <path d="M54 72 Q52 66 56 62" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
      <path d="M64 72 Q62 66 66 62" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'pal-panda-bamboo',
    name: 'Chill Panda',
    keywords: 'panda bear chill cute snack',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="32" cy="34" r="13" fill="#1e293b"/>
      <circle cx="88" cy="34" r="13" fill="#1e293b"/>
      <circle cx="60" cy="64" r="36" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
      <ellipse cx="44" cy="58" rx="11" ry="13" transform="rotate(20 44 58)" fill="#1e293b"/>
      <ellipse cx="76" cy="58" rx="11" ry="13" transform="rotate(-20 76 58)" fill="#1e293b"/>
      <circle cx="45" cy="57" r="3.5" fill="#ffffff"/>
      <circle cx="75" cy="57" r="3.5" fill="#ffffff"/>
      <ellipse cx="60" cy="70" rx="6" ry="4" fill="#1e293b"/>
      <path d="M50 78 Q55 83 60 78 Q65 83 70 78" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="36" cy="72" r="5" fill="#fda4af" opacity="0.7"/>
      <circle cx="84" cy="72" r="5" fill="#fda4af" opacity="0.7"/>
      <rect x="64" y="76" width="32" height="7" rx="3" transform="rotate(-15 64 76)" fill="#22c55e" stroke="#15803d" stroke-width="1.5"/>
    </svg>`)
  },
  {
    id: 'pal-duck-lol',
    name: 'Duck Laugh',
    keywords: 'duck bird lol laugh funny cute',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="64" r="36" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/>
      <path d="M55 28 Q60 16 68 24 Q64 28 66 30" fill="#fde047" stroke="#ca8a04" stroke-width="2" stroke-linecap="round"/>
      <path d="M38 52 Q45 45 52 52" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M68 52 Q75 45 82 52" fill="none" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="60" cy="72" rx="18" ry="12" fill="#fb923c" stroke="#c2410c" stroke-width="2"/>
      <ellipse cx="60" cy="74" rx="11" ry="6" fill="#9a3412"/>
      <circle cx="34" cy="64" r="5" fill="#fda4af" opacity="0.75"/>
      <circle cx="86" cy="64" r="5" fill="#fda4af" opacity="0.75"/>
    </svg>`)
  },
  {
    id: 'pal-shiba-wow',
    name: 'Shiba Wow',
    keywords: 'shiba doge dog cute wow',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="28,44 24,14 48,30" fill="#f59e0b" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/>
      <polygon points="92,44 96,14 72,30" fill="#f59e0b" stroke="#92400e" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="60" cy="64" r="36" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/>
      <path d="M28 66 C28 54 44 52 60 60 C76 52 92 54 92 66 C92 88 76 98 60 98 C44 98 28 88 28 66 Z" fill="#fffbeb"/>
      <ellipse cx="45" cy="48" rx="4" ry="2.5" fill="#fffbeb"/>
      <ellipse cx="75" cy="48" rx="4" ry="2.5" fill="#fffbeb"/>
      <circle cx="45" cy="57" r="4.5" fill="#1e293b"/>
      <circle cx="75" cy="57" r="4.5" fill="#1e293b"/>
      <ellipse cx="60" cy="68" rx="5.5" ry="4" fill="#1e293b"/>
      <path d="M52 78 Q60 85 68 78" fill="none" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="37" cy="69" r="5" fill="#fda4af" opacity="0.7"/>
      <circle cx="83" cy="69" r="5" fill="#fda4af" opacity="0.7"/>
    </svg>`)
  },
  {
    id: 'pal-unicorn-magic',
    name: 'Magic Unicorn',
    keywords: 'unicorn magic sparkle cute rainbow',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="60,8 51,38 69,38" fill="#fde047" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round"/>
      <path d="M32 34 C24 28 32 16 42 26" fill="#f472b6" stroke="#be185d" stroke-width="2"/>
      <path d="M88 34 C96 28 88 16 78 26" fill="#f472b6" stroke="#be185d" stroke-width="2"/>
      <circle cx="60" cy="66" r="34" fill="#ffffff" stroke="#94a3b8" stroke-width="2.5"/>
      <path d="M36 42 Q60 28 84 42" fill="#a855f7" stroke="#7e22ce" stroke-width="2"/>
      <circle cx="46" cy="62" r="4.5" fill="#1e293b"/>
      <circle cx="74" cy="62" r="4.5" fill="#1e293b"/>
      <ellipse cx="60" cy="78" rx="16" ry="11" fill="#fbcfe8"/>
      <circle cx="54" cy="76" r="2" fill="#be185d"/>
      <circle cx="66" cy="76" r="2" fill="#be185d"/>
      <path d="M54 84 Q60 89 66 84" fill="none" stroke="#be185d" stroke-width="2" stroke-linecap="round"/>
    </svg>`)
  }
];

// Bold comic text & chat reaction stickers ("Reactions")
const reactionBadgeStickers = [
  {
    id: 'react-omg',
    name: 'OMG!',
    keywords: 'omg shock wow surprise text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="60,8 73,26 96,18 92,42 114,54 96,70 106,92 82,92 74,112 56,96 36,108 34,86 12,84 24,64 10,44 32,38 30,16 50,26" fill="#facc15" stroke="#dc2626" stroke-width="3.5" stroke-linejoin="round"/>
      <text x="60" y="68" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="27" text-anchor="middle" fill="#dc2626" stroke="#ffffff" stroke-width="1.5">OMG!</text>
    </svg>`)
  },
  {
    id: 'react-lol',
    name: 'LOL',
    keywords: 'lol haha laugh funny text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="10" y="28" width="100" height="64" rx="22" transform="rotate(-6 60 60)" fill="#ec4899" stroke="#831843" stroke-width="3.5"/>
      <text x="60" y="71" transform="rotate(-6 60 60)" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="34" text-anchor="middle" fill="#ffffff">LOL</text>
    </svg>`)
  },
  {
    id: 'react-yes',
    name: 'YES!',
    keywords: 'yes agree ok deal text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="10" y="28" width="100" height="64" rx="20" transform="rotate(5 60 60)" fill="#22c55e" stroke="#14532d" stroke-width="3.5"/>
      <text x="60" y="71" transform="rotate(5 60 60)" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="32" text-anchor="middle" fill="#ffffff">YES!</text>
    </svg>`)
  },
  {
    id: 'react-nope',
    name: 'NOPE',
    keywords: 'no nope reject nah text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="10" y="28" width="100" height="64" rx="20" transform="rotate(-5 60 60)" fill="#ef4444" stroke="#7f1d1d" stroke-width="3.5"/>
      <text x="60" y="70" transform="rotate(-5 60 60)" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="27" text-anchor="middle" fill="#ffffff">NOPE</text>
    </svg>`)
  },
  {
    id: 'react-love-u',
    name: 'LOVE U',
    keywords: 'love you heart crush text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <path d="M60 104 C54 98 12 68 12 40 C12 22 26 12 40 12 C50 12 56 18 60 25 C64 18 70 12 80 12 C94 12 108 22 108 40 C108 68 66 98 60 104 Z" fill="#ff2e63" stroke="#881337" stroke-width="3.5"/>
      <text x="60" y="54" font-family="Arial Black, sans-serif" font-weight="900" font-size="20" text-anchor="middle" fill="#ffffff">LOVE</text>
      <text x="60" y="76" font-family="Arial Black, sans-serif" font-weight="900" font-size="20" text-anchor="middle" fill="#fde047">YOU!</text>
    </svg>`)
  },
  {
    id: 'react-yay',
    name: 'YAY!',
    keywords: 'yay happy party celebrate text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="46" fill="#8b5cf6" stroke="#4c1d95" stroke-width="3.5"/>
      <text x="60" y="70" font-family="Arial Black, sans-serif" font-weight="900" font-size="31" text-anchor="middle" fill="#fde047">YAY!</text>
      <circle cx="28" cy="28" r="4" fill="#38bdf8"/><circle cx="94" cy="30" r="4" fill="#f472b6"/><circle cx="92" cy="92" r="4" fill="#4ade80"/>
    </svg>`)
  },
  {
    id: 'react-brb',
    name: 'BRB',
    keywords: 'brb be right back wait text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="12" y="28" width="96" height="62" rx="18" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3.5"/>
      <polygon points="34,90 26,108 52,90" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round"/>
      <text x="60" y="70" font-family="Arial Black, sans-serif" font-weight="900" font-size="32" text-anchor="middle" fill="#ffffff">BRB</text>
    </svg>`)
  },
  {
    id: 'react-gg',
    name: 'GG!',
    keywords: 'gg good game win gaming text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="60,12 106,36 106,84 60,108 14,84 14,36" fill="#0f172a" stroke="#38bdf8" stroke-width="4" stroke-linejoin="round"/>
      <text x="60" y="72" font-family="Arial Black, sans-serif" font-weight="900" font-size="36" text-anchor="middle" fill="#38bdf8">GG!</text>
    </svg>`)
  },
  {
    id: 'react-thanku',
    name: 'THANK U',
    keywords: 'thanks thank you grateful text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="8" y="30" width="104" height="60" rx="28" fill="#f97316" stroke="#7c2d12" stroke-width="3.5"/>
      <text x="60" y="57" font-family="Arial Black, sans-serif" font-weight="900" font-size="18" text-anchor="middle" fill="#ffffff">THANK</text>
      <text x="60" y="78" font-family="Arial Black, sans-serif" font-weight="900" font-size="20" text-anchor="middle" fill="#fef08a">YOU!</text>
    </svg>`)
  },
  {
    id: 'react-sorry',
    name: 'SORRY',
    keywords: 'sorry apologize oops sad text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="10" y="30" width="100" height="60" rx="20" fill="#6366f1" stroke="#312e81" stroke-width="3.5"/>
      <text x="60" y="68" font-family="Arial Black, sans-serif" font-weight="900" font-size="23" text-anchor="middle" fill="#ffffff">SORRY</text>
    </svg>`)
  },
  {
    id: 'react-missu',
    name: 'MISS U',
    keywords: 'miss you heart cute text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="10" y="30" width="100" height="60" rx="24" transform="rotate(4 60 60)" fill="#f43f5e" stroke="#881337" stroke-width="3.5"/>
      <text x="60" y="68" transform="rotate(4 60 60)" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" text-anchor="middle" fill="#ffffff">MISS U</text>
    </svg>`)
  },
  {
    id: 'react-100',
    name: '100% REAL',
    keywords: '100 percent real fire fax text',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="46" fill="#dc2626" stroke="#7f1d1d" stroke-width="3.5"/>
      <circle cx="60" cy="60" r="38" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="60" y="66" font-family="Arial Black, sans-serif" font-weight="900" font-size="31" text-anchor="middle" fill="#ffffff">100%</text>
      <text x="60" y="84" font-family="Arial Black, sans-serif" font-weight="900" font-size="13" text-anchor="middle" fill="#fde047">LEGIT</text>
    </svg>`)
  }
];

// ─── Sticker sets (displayed in picker) ────────────────────────────────────────
const stickerSets = [
  {
    id: 'cute-pals',
    label: 'Cute Pals',
    icon: '🐶',
    iconDataUrl: cutePalsStickers[0].dataUrl,
    stickers: cutePalsStickers
  },
  {
    id: 'reactions',
    label: 'Reactions',
    icon: '💬',
    iconDataUrl: reactionBadgeStickers[0].dataUrl,
    stickers: reactionBadgeStickers
  },
  {
    id: 'smileys',
    label: 'Smileys',
    icon: '😊',
    stickers: ['😂','❤️','😭','🔥','😊','👍','🎉','😍','🙏','💀','😘','🥰','😅','🤣','🤔','👏','😢','😎','✨','😩','🙌','🥺','💯','😡','😱','🤦','🤷','🎂','✅','🥳','😴','🤩','🥶','🤯','😳','🥵','🤪','😏','🤫','🤥','🫠','🫡','🤭','🥹','😈','👻','👽','🤖','💩','🤡','😇','🤠','🤑','🤓','🧐']
  },
  {
    id: 'love',
    label: 'Love & Hearts',
    icon: '❤️',
    stickers: ['❤️','🩷','🧡','💛','💚','💙','🩵','💜','🖤','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','💕','💞','💓','💗','💖','💘','💝','💟','💋','💌','💐','🌹','🌷','💍','💎','🫶','🫂','🤗','😍','🥰','😘','💑','👩‍❤️‍👨','💏','🥂','🎁']
  },
  {
    id: 'gestures',
    label: 'Gestures',
    icon: '👋',
    stickers: ['👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞','🫰','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','🫶','👐','🤲','🤝','🙏','💪','💅','🤳','💃','🕺','🙋','💁','🙇']
  },
  {
    id: 'animals',
    label: 'Animals',
    icon: '🐾',
    stickers: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐻‍❄️','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐔','🐧','🐦','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🐢','🐍','🦖','🦕','🐙','🦑','🐬','🐳','🦈']
  },
  {
    id: 'food',
    label: 'Food & Drinks',
    icon: '🍕',
    stickers: ['🍕','🍔','🍟','🌭','🌮','🌯','🥙','🥪','🥗','🍿','🥚','🍳','🧇','🥞','🧈','🍗','🥩','🥓','🍝','🍜','🍛','🍣','🍤','🥟','🍱','🍙','🍦','🍧','🍨','🍩','🍪','🎂','🍰','🧁','🥧','🍫','🍬','🍭','🍓','🍒','🍑','🥭','🍍','🥑','☕','🧋','🍵','🍻','🥂','🍷']
  },
  {
    id: 'nature',
    label: 'Nature',
    icon: '🌸',
    stickers: ['🌸','🌺','🌻','🌹','🌷','🌼','💐','🪷','🌱','🌿','🍀','🍁','🍂','🌵','🌴','🌳','🌈','☀️','🌤️','⛅','🌦️','🌧️','⛈️','⚡','❄️','☃️','⛄','🔥','💧','🌊','🌙','⭐','🌟','✨','💫','☄️','🪐','🌍','🌋','🏔️']
  },
  {
    id: 'activities',
    label: 'Fun & Sports',
    icon: '🎮',
    stickers: ['🎮','🕹️','🎲','🧩','♟️','🎯','🎳','⚽','🏀','🏈','⚾','🎾','🏐','🎱','🏓','🏸','🥊','🏆','🥇','🥈','🥉','🎖️','🎪','🎭','🎨','🎬','🎤','🎧','🎼','🎹','🥁','🎷','🎸','🎺','🎻','🎉','🎊','🎈','🎆','🎇']
  },
  {
    id: 'travel',
    label: 'Travel',
    icon: '🚀',
    stickers: ['🚀','🛸','✈️','🛫','🚁','🚗','🚕','🚙','🏎️','🚓','🚑','🚒','🚌','🚂','🚆','🚇','🚲','🛵','🏍️','⛵','🚤','🛳️','🏖️','🏝️','🏜️','🏕️','🎡','🎢','🎠','🗽','🗼','🏰','🏯','🏟️','🏠','🏡','🌃','🌆','🌉','🗺️']
  },
  {
    id: 'objects',
    label: 'Objects',
    icon: '💡',
    stickers: ['📱','💻','🖥️','⌨️','📷','📸','🎥','📺','📻','⏰','⏳','💡','🔦','🕯️','💰','💵','💳','💎','👑','💍','🔑','🗝️','🔒','🔓','🔔','📢','📣','📚','📖','✏️','🖊️','📌','📎','✂️','🎁','🎀','🧸','🪅','🔮','🧿']
  },
  {
    id: 'emotions',
    label: 'More Faces',
    icon: '🥹',
    stickers: ['🥹','😌','😔','😞','😤','😠','🥱','😪','🤤','😋','😜','😝','😛','🧐','🤨','😐','😑','😶','🙄','😬','🤐','😮','😯','😲','🥴','😵','🤒','🤕','😷','🤧','🥸','🫣','🫥','😇','🥳','😈','👿','🤡','💀','☠️','👹','👺','🤓','😺','😸','😹','😻','😼','😽','🙀','😿','😾']
  },
  {
    id: 'celebrate',
    label: 'Celebrate',
    icon: '🎉',
    stickers: ['🎉','🎊','🥳','🎈','🎂','🎁','🎆','🎇','🧨','✨','🎀','🪩','🍾','🥂','🍰','🎤','🎶','🏅','🥇','👑','💫','🌟','🎯','🏁','🎃','🎄','🎅','🤶','🦃','🐣','💝','🎗️','🪄','🎷','🎺','🎸','🥁','🎻','🎹']
  },
  {
    id: 'symbols',
    label: 'Symbols',
    icon: '💯',
    stickers: ['💯','✅','❌','⭕','❗','❓','‼️','⁉️','💢','💤','🔔','🔕','💬','💭','🗯️','♻️','⚠️','🚫','🔞','🆗','🆒','🆕','🆙','🆓','🆘','🔝','💥','➡️','⬅️','⬆️','⬇️','🔁','🔂','ℹ️','🔴','🟢','🟡','🔵','⚪','⚫','🟣','🟠']
  },
  {
    id: 'fashion',
    label: 'Style',
    icon: '💅',
    stickers: ['💅','👗','👠','👜','🕶️','👓','💄','💋','👙','🧢','👒','🎩','👔','👕','👖','🧣','🧤','🧦','👟','💍','💎','👑','🪞','🛍️','🧴','🧼','🪮','🪒','🧸','🪆','🎒','👛']
  }
];

const emojiToStickerDataUrl = (emoji) => {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 160, 160);
    ctx.font = '118px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 80, 86);
    return canvas.toDataURL('image/png');
  } catch (e) {
    return svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><text x="60" y="70" font-size="88" text-anchor="middle" dominant-baseline="central">${emoji}</text></svg>`);
  }
};

// Pure-JS GIF89a LZW encoder (6x6x6 RGB cube + transparent index 216) for Lottie -> GIF export
const encodeFramesToGifDataUrl = (frames, width, height, delayCs = 5) => {
  const out = [];
  const wb = (b) => out.push(b & 0xff);
  const w16 = (v) => { wb(v & 0xff); wb((v >> 8) & 0xff); };
  const wstr = (s) => { for (let i = 0; i < s.length; i++) wb(s.charCodeAt(i)); };

  wstr('GIF89a');
  w16(width); w16(height);
  wb(0xf7); wb(216); wb(0);
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        wb(r * 51); wb(g * 51); wb(b * 51);
      }
    }
  }
  for (let i = 216; i < 256; i++) { wb(0); wb(0); wb(0); }

  // Netscape 2.0 infinite loop block
  wb(0x21); wb(0xff); wb(11); wstr('NETSCAPE2.0'); wb(3); wb(1); w16(0); wb(0);

  for (const rgba of frames) {
    wb(0x21); wb(0xf9); wb(4); wb(0x09); w16(delayCs); wb(216); wb(0);
    wb(0x2c); w16(0); w16(0); w16(width); w16(height); wb(0);
    wb(8);

    const lzw = [];
    let bitBuf = 0;
    let bitCnt = 0;
    const emit = (code, bits) => {
      bitBuf |= (code << bitCnt);
      bitCnt += bits;
      while (bitCnt >= 8) {
        lzw.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitCnt -= 8;
      }
    };

    let codeSize = 9;
    let nextCode = 258;
    let dict = new Map();
    emit(256, codeSize);

    const px = (idx) => {
      const p = idx * 4;
      if (rgba[p + 3] < 128) return 216;
      return Math.round(rgba[p] / 51) * 36 + Math.round(rgba[p + 1] / 51) * 6 + Math.round(rgba[p + 2] / 51);
    };

    let cur = px(0);
    const totalPixels = width * height;
    for (let i = 1; i < totalPixels; i++) {
      const k = px(i);
      const key = (cur << 9) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        cur = found;
      } else {
        emit(cur, codeSize);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
        } else {
          emit(256, codeSize);
          dict = new Map();
          codeSize = 9;
          nextCode = 258;
        }
        cur = k;
      }
    }
    emit(cur, codeSize);
    emit(257, codeSize);
    if (bitCnt > 0) lzw.push(bitBuf & 0xff);

    for (let i = 0; i < lzw.length; i += 255) {
      const chunk = lzw.slice(i, i + 255);
      wb(chunk.length);
      for (let j = 0; j < chunk.length; j++) wb(chunk[j]);
    }
    wb(0);
  }
  wb(0x3b);

  const bytes = new Uint8Array(out);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return `data:image/gif;base64,${btoa(binary)}`;
};

const lottieJsonToGifDataUrl = (animationData, size = 128, maxFrames = 20) => {
  return new Promise((resolve, reject) => {
    const container = document.createElement('div');
    container.style.cssText = `position:fixed;left:-9999px;top:-9999px;width:${size}px;height:${size}px;pointer-events:none;opacity:0;`;
    document.body.appendChild(container);

    let anim = null;
    try {
      anim = lottie.loadAnimation({
        container,
        renderer: 'canvas',
        loop: false,
        autoplay: false,
        animationData: JSON.parse(JSON.stringify(animationData)),
        rendererSettings: { clearCanvas: true }
      });

      const extract = () => {
        try {
          const canvas = container.querySelector('canvas');
          if (!canvas) throw new Error('Lottie canvas missing');
          const startFrame = anim.firstFrame || 0;
          const totalFrames = Math.max(1, anim.totalFrames || 30);
          const step = Math.max(1, Math.ceil(totalFrames / maxFrames));
          const frameRate = anim.frameRate || 30;
          const delayCs = Math.max(2, Math.round((step / frameRate) * 100));

          const off = document.createElement('canvas');
          off.width = size;
          off.height = size;
          const offCtx = off.getContext('2d', { willReadFrequently: true });

          const frames = [];
          for (let f = 0; f < totalFrames; f += step) {
            anim.goToAndStop(startFrame + f, true);
            offCtx.clearRect(0, 0, size, size);
            offCtx.drawImage(canvas, 0, 0, size, size);
            frames.push(new Uint8Array(offCtx.getImageData(0, 0, size, size).data));
          }
          const gifUrl = encodeFramesToGifDataUrl(frames, size, size, delayCs);
          anim.destroy();
          container.remove();
          resolve(gifUrl);
        } catch (err) {
          try { anim?.destroy(); } catch {}
          container.remove();
          reject(err);
        }
      };

      if (anim.isLoaded) {
        setTimeout(extract, 0);
      } else {
        anim.addEventListener('DOMLoaded', extract);
      }
    } catch (err) {
      try { anim?.destroy(); } catch {}
      container.remove();
      reject(err);
    }
  });
};

// Built-in pure-vector animated SVG stickers (render & animate natively inside <img>)
const animatedStickers = [
  {
    id: 'anim-heart-pulse',
    name: 'Heart Pulse',
    keywords: 'heart love red pulse beat',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="hg" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#ff85a2"/><stop offset="60%" stop-color="#ff2e63"/><stop offset="100%" stop-color="#c9184a"/></radialGradient></defs>
      <g transform="translate(60 62)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.16 1.16;0.96 0.96;1.12 1.12;1 1" keyTimes="0;0.2;0.4;0.6;1" dur="1.1s" repeatCount="indefinite"/>
        <path d="M0 32 C-4 28 -38 4 -38 -18 C-38 -33 -25 -42 -13 -42 C-5 -42 0 -36 0 -30 C0 -36 5 -42 13 -42 C25 -42 38 -33 38 -18 C38 4 4 28 0 32 Z" fill="url(#hg)"/>
        <ellipse cx="-14" cy="-22" rx="7" ry="4" transform="rotate(-30 -14 -22)" fill="rgba(255,255,255,0.45)"/>
      </g>
      <text x="22" y="30" font-size="14" fill="#ff4d86">❤<animate attributeName="opacity" values="0;1;0" dur="1.4s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="1.4s" repeatCount="indefinite"/></text>
      <text x="90" y="28" font-size="12" fill="#ff7aa3">❤<animate attributeName="opacity" values="0;1;0" begin="0.5s" dur="1.4s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 6;0 -10" begin="0.5s" dur="1.4s" repeatCount="indefinite"/></text>
    </svg>`)
  },
  {
    id: 'anim-laugh',
    name: 'Laughing',
    keywords: 'laugh joy lol happy face',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fg1" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-7;7;-7" dur="0.5s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 -2;0 3;0 -2" dur="0.5s" repeatCount="indefinite"/>
        <circle r="40" fill="url(#fg1)" stroke="#e68a00" stroke-width="2.5"/>
        <path d="M-24 -10 Q-16 -18 -8 -10" fill="none" stroke="#4a2c00" stroke-width="4" stroke-linecap="round"/>
        <path d="M8 -10 Q16 -18 24 -10" fill="none" stroke="#4a2c00" stroke-width="4" stroke-linecap="round"/>
        <path d="M-22 4 Q0 34 22 4 Z" fill="#6b1d1d" stroke="#4a2c00" stroke-width="2"/>
        <path d="M-12 20 Q0 12 12 20 Q0 28 -12 20 Z" fill="#ff6b8b"/>
        <ellipse cx="-29" cy="4" rx="5" ry="9" transform="rotate(30 -29 4)" fill="#4fc3f7"><animate attributeName="opacity" values="1;0.4;1" dur="0.6s" repeatCount="indefinite"/></ellipse>
        <ellipse cx="29" cy="4" rx="5" ry="9" transform="rotate(-30 29 4)" fill="#4fc3f7"><animate attributeName="opacity" values="0.4;1;0.4" dur="0.6s" repeatCount="indefinite"/></ellipse>
      </g>
    </svg>`)
  },
  {
    id: 'anim-love-eyes',
    name: 'Love Eyes',
    keywords: 'love heart eyes crush smile',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fg2" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.06 0.95;1 1" dur="1.2s" repeatCount="indefinite"/>
        <circle r="40" fill="url(#fg2)" stroke="#e68a00" stroke-width="2.5"/>
        <g transform="translate(-15 -6)">
          <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.25 1.25;1 1" dur="0.9s" repeatCount="indefinite"/>
          <path d="M0 9 C-2 7 -11 1 -11 -5 C-11 -9 -7 -12 -3 -12 C-1 -12 0 -10 0 -8 C0 -10 1 -12 3 -12 C7 -12 11 -9 11 -5 C11 1 2 7 0 9 Z" fill="#ff1744"/>
        </g>
        <g transform="translate(15 -6)">
          <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.25 1.25;1 1" dur="0.9s" repeatCount="indefinite"/>
          <path d="M0 9 C-2 7 -11 1 -11 -5 C-11 -9 -7 -12 -3 -12 C-1 -12 0 -10 0 -8 C0 -10 1 -12 3 -12 C7 -12 11 -9 11 -5 C11 1 2 7 0 9 Z" fill="#ff1744"/>
        </g>
        <path d="M-18 12 Q0 28 18 12" fill="none" stroke="#4a2c00" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-fire',
    name: 'Fire Lit',
    keywords: 'fire flame hot lit burn',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="frg" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#ff3d00"/><stop offset="60%" stop-color="#ff9100"/><stop offset="100%" stop-color="#ffee58"/></linearGradient></defs>
      <g transform="translate(60 100)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.06 0.94;0.96 1.07;1 1" dur="0.7s" repeatCount="indefinite"/>
        <path d="M0 0 C-26 0 -36 -20 -30 -40 C-26 -54 -14 -60 -16 -76 C-4 -66 2 -52 0 -42 C8 -56 16 -64 12 -82 C28 -68 36 -44 30 -24 C26 -8 14 0 0 0 Z" fill="url(#frg)"/>
        <path d="M0 -4 C-14 -4 -18 -16 -14 -28 C-10 -38 0 -46 2 -54 C8 -44 16 -32 14 -18 C12 -8 6 -4 0 -4 Z" fill="#fff176">
          <animateTransform attributeName="transform" type="skewX" values="-4;4;-4" dur="0.5s" repeatCount="indefinite"/>
        </path>
      </g>
    </svg>`)
  },
  {
    id: 'anim-star',
    name: 'Star Sparkle',
    keywords: 'star gold sparkle magic shine',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="stg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff176"/><stop offset="100%" stop-color="#ffa000"/></linearGradient></defs>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-12;12;-12" dur="1.6s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="scale" additive="sum" values="0.95 0.95;1.1 1.1;0.95 0.95" dur="1.2s" repeatCount="indefinite"/>
        <polygon points="0,-38 11,-13 38,-11 17,7 24,34 0,19 -24,34 -17,7 -38,-11 -11,-13" fill="url(#stg)" stroke="#ef6c00" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <circle cx="22" cy="24" r="4" fill="#ffd54f"><animate attributeName="r" values="1;5;1" dur="1.1s" repeatCount="indefinite"/></circle>
      <circle cx="96" cy="30" r="3" fill="#fff176"><animate attributeName="r" values="4;1;4" dur="1.3s" repeatCount="indefinite"/></circle>
      <circle cx="92" cy="94" r="4" fill="#ffd54f"><animate attributeName="r" values="1;5;1" begin="0.4s" dur="1.1s" repeatCount="indefinite"/></circle>
    </svg>`)
  },
  {
    id: 'anim-ghost',
    name: 'Spooky Ghost',
    keywords: 'ghost boo halloween cute float',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 62)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 -7;0 7;0 -7" dur="1.8s" repeatCount="indefinite"/>
        <path d="M-32 30 L-32 -8 C-32 -30 -18 -42 0 -42 C18 -42 32 -30 32 -8 L32 30 L21 20 L11 32 L0 20 L-11 32 L-21 20 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="-11" cy="-12" rx="5" ry="6" fill="#1e293b"><animate attributeName="ry" values="6;6;1;6" keyTimes="0;0.85;0.92;1" dur="2.6s" repeatCount="indefinite"/></ellipse>
        <ellipse cx="11" cy="-12" rx="5" ry="6" fill="#1e293b"><animate attributeName="ry" values="6;6;1;6" keyTimes="0;0.85;0.92;1" dur="2.6s" repeatCount="indefinite"/></ellipse>
        <ellipse cx="0" cy="4" rx="6" ry="7" fill="#334155"/>
        <circle cx="-18" cy="-2" r="4" fill="#fda4af" opacity="0.6"/>
        <circle cx="18" cy="-2" r="4" fill="#fda4af" opacity="0.6"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-rocket',
    name: 'Rocket Launch',
    keywords: 'rocket space launch fast moon',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 60) rotate(35)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="-2 2;2 -2;-1 1;0 0" dur="0.25s" repeatCount="indefinite"/>
        <path d="M-9 26 L0 48 L9 26 Z" fill="#ff6d00"><animateTransform attributeName="transform" type="scale" values="1 0.8;1 1.25;1 0.8" dur="0.25s" repeatCount="indefinite"/></path>
        <path d="M-5 26 L0 39 L5 26 Z" fill="#ffee58"/>
        <path d="M-14 14 L-26 26 L-12 24 Z" fill="#ef4444"/>
        <path d="M14 14 L26 26 L12 24 Z" fill="#ef4444"/>
        <path d="M0 -38 C14 -20 16 6 12 26 L-12 26 C-16 6 -14 -20 0 -38 Z" fill="#f1f5f9" stroke="#475569" stroke-width="2"/>
        <path d="M0 -38 C7 -28 10 -20 11 -14 L-11 -14 C-10 -20 -7 -28 0 -38 Z" fill="#ef4444"/>
        <circle cx="0" cy="2" r="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/>
      </g>
      <circle cx="22" cy="24" r="2.5" fill="#fde047"><animate attributeName="opacity" values="0.2;1;0.2" dur="0.9s" repeatCount="indefinite"/></circle>
      <circle cx="96" cy="84" r="2.5" fill="#fde047"><animate attributeName="opacity" values="1;0.2;1" dur="0.9s" repeatCount="indefinite"/></circle>
    </svg>`)
  },
  {
    id: 'anim-party',
    name: 'Party Popper',
    keywords: 'party celebrate confetti birthday yay',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(42 78)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-6;6;-6" dur="0.7s" repeatCount="indefinite"/>
        <polygon points="-18,18 14,-18 -4,-30" fill="#ff7043" stroke="#d84315" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-10" y1="8" x2="4" y2="-16" stroke="#ffd54f" stroke-width="3"/>
      </g>
      <circle cx="62" cy="36" r="5" fill="#ec4899"><animateTransform attributeName="transform" type="translate" values="0 10;12 -14;16 -18" dur="1.1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.1s" repeatCount="indefinite"/></circle>
      <rect x="74" y="42" width="7" height="7" rx="1" fill="#3b82f6"><animateTransform attributeName="transform" type="translate" values="-8 12;16 -6;22 -10" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1s" repeatCount="indefinite"/></rect>
      <circle cx="52" cy="24" r="4.5" fill="#22c55e"><animateTransform attributeName="transform" type="translate" values="0 16;-4 -10;-6 -14" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.2s" repeatCount="indefinite"/></circle>
      <polygon points="84,24 88,30 80,30" fill="#f59e0b"><animateTransform attributeName="transform" type="translate" values="-10 14;12 -8;14 -12" dur="0.95s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="0.95s" repeatCount="indefinite"/></polygon>
    </svg>`)
  },
  {
    id: 'anim-cool',
    name: 'Cool Vibes',
    keywords: 'cool sunglasses swag chill emoji',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fg3" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -4;0 0" dur="1.4s" repeatCount="indefinite"/>
        <circle r="40" fill="url(#fg3)" stroke="#e68a00" stroke-width="2.5"/>
        <rect x="-32" y="-14" width="28" height="18" rx="5" fill="#111827"/>
        <rect x="4" y="-14" width="28" height="18" rx="5" fill="#111827"/>
        <line x1="-4" y1="-8" x2="4" y2="-8" stroke="#111827" stroke-width="4"/>
        <line x1="-26" y1="-10" x2="-14" y2="0" stroke="rgba(255,255,255,0.6)" stroke-width="3" stroke-linecap="round"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="1.4s" repeatCount="indefinite"/></line>
        <line x1="10" y1="-10" x2="22" y2="0" stroke="rgba(255,255,255,0.6)" stroke-width="3" stroke-linecap="round"><animate attributeName="opacity" values="0.2;0.9;0.2" dur="1.4s" repeatCount="indefinite"/></line>
        <path d="M-14 14 Q2 24 18 12" fill="none" stroke="#4a2c00" stroke-width="4" stroke-linecap="round"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-sleepy',
    name: 'Sleepy Zzz',
    keywords: 'sleep tired zzz night goodnight',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fg4" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(56 66)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.04 0.96;1 1" dur="2.2s" repeatCount="indefinite"/>
        <circle r="36" fill="url(#fg4)" stroke="#e68a00" stroke-width="2.5"/>
        <path d="M-20 -4 Q-12 2 -4 -4" fill="none" stroke="#4a2c00" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M4 -4 Q12 2 20 -4" fill="none" stroke="#4a2c00" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="0" cy="14" r="6" fill="#6b1d1d"><animate attributeName="r" values="5;7;5" dur="2.2s" repeatCount="indefinite"/></circle>
      </g>
      <text x="82" y="42" font-size="16" font-weight="bold" fill="#3b82f6">Z<animateTransform attributeName="transform" type="translate" values="0 8;8 -14" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="1.8s" repeatCount="indefinite"/></text>
      <text x="92" y="28" font-size="20" font-weight="bold" fill="#6366f1">Z<animateTransform attributeName="transform" type="translate" values="0 10;8 -14" begin="0.6s" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" begin="0.6s" dur="1.8s" repeatCount="indefinite"/></text>
    </svg>`)
  },
  {
    id: 'anim-cat',
    name: 'Happy Cat',
    keywords: 'cat kitty meow cute animal pet',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 66)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-5;5;-5" dur="1.3s" repeatCount="indefinite"/>
        <polygon points="-32,-10 -36,-42 -8,-26" fill="#fb923c" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="32,-10 36,-42 8,-26" fill="#fb923c" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="-28,-14 -31,-34 -13,-23" fill="#fda4af"/>
        <polygon points="28,-14 31,-34 13,-23" fill="#fda4af"/>
        <ellipse cx="0" cy="0" rx="36" ry="30" fill="#fdba74" stroke="#c2410c" stroke-width="2.5"/>
        <circle cx="-13" cy="-5" r="4.5" fill="#1e293b"/>
        <circle cx="13" cy="-5" r="4.5" fill="#1e293b"/>
        <polygon points="0,3 -4,8 4,8" fill="#fb7185"/>
        <path d="M-8 12 Q-4 17 0 12 Q4 17 8 12" fill="none" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="-22" y1="4" x2="-40" y2="1" stroke="#9a3412" stroke-width="2"/>
        <line x1="-22" y1="10" x2="-40" y2="12" stroke="#9a3412" stroke-width="2"/>
        <line x1="22" y1="4" x2="40" y2="1" stroke="#9a3412" stroke-width="2"/>
        <line x1="22" y1="10" x2="40" y2="12" stroke="#9a3412" stroke-width="2"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-rainbow',
    name: 'Rainbow',
    keywords: 'rainbow cloud color happy sky',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 2;0 -4;0 2" dur="2s" repeatCount="indefinite"/>
        <path d="M20 76 A40 40 0 0 1 100 76" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
        <path d="M26 76 A34 34 0 0 1 94 76" fill="none" stroke="#f97316" stroke-width="6" stroke-linecap="round"/>
        <path d="M32 76 A28 28 0 0 1 88 76" fill="none" stroke="#eab308" stroke-width="6" stroke-linecap="round"/>
        <path d="M38 76 A22 22 0 0 1 82 76" fill="none" stroke="#22c55e" stroke-width="6" stroke-linecap="round"/>
        <path d="M44 76 A16 16 0 0 1 76 76" fill="none" stroke="#3b82f6" stroke-width="6" stroke-linecap="round"/>
        <circle cx="24" cy="78" r="11" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="34" cy="74" r="9" fill="#ffffff"/>
        <circle cx="96" cy="78" r="11" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="86" cy="74" r="9" fill="#ffffff"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-zap',
    name: 'Electric Zap',
    keywords: 'lightning bolt energy zap power',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="38" fill="none" stroke="#fde047" stroke-width="3" opacity="0.5"><animate attributeName="r" values="28;48;28" dur="1s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0;0.8" dur="1s" repeatCount="indefinite"/></circle>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.15 1.15;0.95 0.95;1 1" dur="0.7s" repeatCount="indefinite"/>
        <polygon points="6,-42 -22,6 -2,6 -8,42 22,-6 2,-6" fill="#facc15" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-gift',
    name: 'Gift Box',
    keywords: 'gift present surprise birthday box',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 72)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-6;6;-6" dur="0.6s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -6;0 0" dur="0.6s" repeatCount="indefinite"/>
        <rect x="-28" y="-12" width="56" height="40" rx="5" fill="#ec4899" stroke="#be185d" stroke-width="2"/>
        <rect x="-32" y="-24" width="64" height="14" rx="4" fill="#f472b6" stroke="#be185d" stroke-width="2"/>
        <rect x="-6" y="-24" width="12" height="52" fill="#fde047"/>
        <path d="M0 -24 C-18 -40 -26 -24 -6 -24 Z" fill="#fde047" stroke="#eab308" stroke-width="1.5"/>
        <path d="M0 -24 C18 -40 26 -24 6 -24 Z" fill="#fde047" stroke="#eab308" stroke-width="1.5"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-music',
    name: 'Music Beats',
    keywords: 'music note song dance vibe',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(36 62)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 4;0 -8;0 4" dur="0.8s" repeatCount="indefinite"/>
        <path d="M0 16 L0 -26 L36 -34 L36 8" fill="none" stroke="#8b5cf6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="-6" cy="18" rx="10" ry="8" transform="rotate(-20 -6 18)" fill="#a855f7"/>
        <ellipse cx="30" cy="10" rx="10" ry="8" transform="rotate(-20 30 10)" fill="#ec4899"/>
      </g>
      <text x="84" y="34" font-size="22" fill="#3b82f6">♪<animateTransform attributeName="transform" type="translate" values="0 6;0 -6;0 6" dur="0.9s" repeatCount="indefinite"/></text>
    </svg>`)
  },
  {
    id: 'anim-wink',
    name: 'Playful Wink',
    keywords: 'wink smile flirt cute emoji',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fg5" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-4;4;-4" dur="1.5s" repeatCount="indefinite"/>
        <circle r="40" fill="url(#fg5)" stroke="#e68a00" stroke-width="2.5"/>
        <ellipse cx="-14" cy="-8" rx="5" ry="7" fill="#4a2c00"/>
        <path d="M6 -8 Q15 -14 23 -8" fill="none" stroke="#4a2c00" stroke-width="4" stroke-linecap="round"><animate attributeName="d" values="M6 -8 Q15 -14 23 -8;M6 -6 Q15 -6 23 -6;M6 -8 Q15 -14 23 -8" dur="1.5s" repeatCount="indefinite"/></path>
        <path d="M-16 12 Q0 28 18 10" fill="none" stroke="#4a2c00" stroke-width="4" stroke-linecap="round"/>
        <circle cx="-24" cy="6" r="5" fill="#fb7185" opacity="0.5"/>
        <circle cx="24" cy="6" r="5" fill="#fb7185" opacity="0.5"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-husky',
    name: 'Happy Husky',
    keywords: 'husky dog puppy woof cute animal',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 66)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-4;4;-4" dur="1.1s" repeatCount="indefinite"/>
        <polygon points="-30,-18 -36,-46 -12,-30" fill="#475569" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="30,-18 36,-46 12,-30" fill="#475569" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="-27,-22 -31,-39 -16,-29" fill="#fda4af"/>
        <polygon points="27,-22 31,-39 16,-29" fill="#fda4af"/>
        <circle cx="0" cy="0" r="34" fill="#64748b" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M0 -24 C-16 -24 -28 -12 -28 6 C-28 24 -14 34 0 34 C14 34 28 24 28 6 C28 -12 16 -24 0 -24 Z" fill="#f8fafc"/>
        <circle cx="-13" cy="-4" r="4.5" fill="#0f172a"/>
        <circle cx="13" cy="-4" r="4.5" fill="#0f172a"/>
        <ellipse cx="0" cy="6" rx="5.5" ry="4" fill="#1e293b"/>
        <path d="M-8 14 Q0 20 8 14" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M-5 16 Q0 28 5 16 Z" fill="#fb7185"><animateTransform attributeName="transform" type="scale" values="1 0.85;1 1.15;1 0.85" dur="0.5s" repeatCount="indefinite"/></path>
      </g>
    </svg>`)
  },
  {
    id: 'anim-bunny',
    name: 'Bouncing Bunny',
    keywords: 'bunny rabbit hop cute easter pet',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 72)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 4;0 -8;0 4" dur="0.9s" repeatCount="indefinite"/>
        <ellipse cx="-14" cy="-36" rx="9" ry="24" transform="rotate(-10 -14 -36)" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
        <ellipse cx="14" cy="-36" rx="9" ry="24" transform="rotate(10 14 -36)" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
        <ellipse cx="-14" cy="-35" rx="4.5" ry="15" transform="rotate(-10 -14 -35)" fill="#fda4af"/>
        <ellipse cx="14" cy="-35" rx="4.5" ry="15" transform="rotate(10 14 -35)" fill="#fda4af"/>
        <circle cx="0" cy="0" r="30" fill="#ffffff" stroke="#64748b" stroke-width="2.5"/>
        <circle cx="-11" cy="-5" r="4" fill="#0f172a"/>
        <circle cx="11" cy="-5" r="4" fill="#0f172a"/>
        <polygon points="0,2 -4,7 4,7" fill="#fb7185"/>
        <path d="M-7 11 Q0 17 7 11" fill="none" stroke="#334155" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="-19" cy="4" r="4.5" fill="#fecdd3"/>
        <circle cx="19" cy="4" r="4.5" fill="#fecdd3"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-penguin',
    name: 'Waving Penguin',
    keywords: 'penguin wave hi hello bird cute',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 66)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-5;5;-5" dur="1s" repeatCount="indefinite"/>
        <ellipse cx="-34" cy="2" rx="9" ry="17" transform="rotate(28 -34 2)" fill="#334155" stroke="#0f172a" stroke-width="2"/>
        <ellipse cx="34" cy="-6" rx="9" ry="17" transform="rotate(-40 34 -6)" fill="#334155" stroke="#0f172a" stroke-width="2">
          <animateTransform attributeName="transform" type="rotate" additive="sum" values="0 34 -6;-22 34 -6;0 34 -6" dur="0.55s" repeatCount="indefinite"/>
        </ellipse>
        <ellipse cx="0" cy="0" rx="34" ry="36" fill="#334155" stroke="#0f172a" stroke-width="2.5"/>
        <ellipse cx="0" cy="8" rx="24" ry="26" fill="#f8fafc"/>
        <circle cx="-12" cy="-10" r="4.5" fill="#0f172a"/>
        <circle cx="12" cy="-10" r="4.5" fill="#0f172a"/>
        <polygon points="0,-4 -7,2 7,2" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
        <circle cx="-20" cy="-2" r="4.5" fill="#fda4af" opacity="0.75"/>
        <circle cx="20" cy="-2" r="4.5" fill="#fda4af" opacity="0.75"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-frog',
    name: 'Hopping Frog',
    keywords: 'frog ribbit green happy jump cute',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 68)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 4;0 -10;0 4" dur="1.1s" repeatCount="indefinite"/>
        <circle cx="-20" cy="-26" r="13" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
        <circle cx="20" cy="-26" r="13" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
        <circle cx="-20" cy="-26" r="6.5" fill="#ffffff"/>
        <circle cx="20" cy="-26" r="6.5" fill="#ffffff"/>
        <circle cx="-20" cy="-26" r="3.5" fill="#0f172a"/>
        <circle cx="20" cy="-26" r="3.5" fill="#0f172a"/>
        <ellipse cx="0" cy="2" rx="36" ry="26" fill="#4ade80" stroke="#15803d" stroke-width="2.5"/>
        <ellipse cx="0" cy="10" rx="26" ry="15" fill="#bbf7d0"/>
        <path d="M-16 0 Q0 14 16 0" fill="none" stroke="#14532d" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-thumbs-up',
    name: 'Thumbs Up',
    keywords: 'thumbs up like ok yes good agree',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 64)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-8;8;-8" dur="0.9s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="scale" additive="sum" values="0.95 0.95;1.08 1.08;0.95 0.95" dur="0.9s" repeatCount="indefinite"/>
        <rect x="-34" y="-8" width="16" height="40" rx="5" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2"/>
        <path d="M-18 -6 L-6 -34 C-3 -40 5 -38 5 -30 L3 -12 L24 -12 C31 -12 34 -6 32 0 L28 24 C26 30 21 32 14 32 L-18 32 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <circle cx="26" cy="24" r="3.5" fill="#f59e0b"><animate attributeName="r" values="1;4.5;1" dur="1s" repeatCount="indefinite"/></circle>
      <circle cx="96" cy="28" r="3.5" fill="#ec4899"><animate attributeName="r" values="4.5;1;4.5" dur="1s" repeatCount="indefinite"/></circle>
    </svg>`)
  },
  {
    id: 'anim-clap',
    name: 'Clapping Hands',
    keywords: 'clap applause bravo congrats yay',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 64)">
        <g transform="translate(-14 0) rotate(-18)">
          <animateTransform attributeName="transform" type="rotate" additive="sum" values="0;16;0" dur="0.45s" repeatCount="indefinite"/>
          <rect x="-12" y="-28" width="24" height="50" rx="12" fill="#fcd34d" stroke="#b45309" stroke-width="2.5"/>
        </g>
        <g transform="translate(14 0) rotate(18)">
          <animateTransform attributeName="transform" type="rotate" additive="sum" values="0;-16;0" dur="0.45s" repeatCount="indefinite"/>
          <rect x="-12" y="-28" width="24" height="50" rx="12" fill="#fde047" stroke="#b45309" stroke-width="2.5"/>
        </g>
      </g>
      <line x1="60" y1="12" x2="60" y2="24" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="0.45s" repeatCount="indefinite"/></line>
      <line x1="36" y1="18" x2="44" y2="28" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="0.45s" repeatCount="indefinite"/></line>
      <line x1="84" y1="18" x2="76" y2="28" stroke="#3b82f6" stroke-width="3.5" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="0.45s" repeatCount="indefinite"/></line>
    </svg>`)
  },
  {
    id: 'anim-cry',
    name: 'Waterfall Tears',
    keywords: 'cry sad tears sobbing upset emoji',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fgCry" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 56)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="-1 0;1 0;-1 0" dur="0.25s" repeatCount="indefinite"/>
        <circle r="38" fill="url(#fgCry)" stroke="#e68a00" stroke-width="2.5"/>
        <rect x="-24" y="-4" width="12" height="46" rx="4" fill="#38bdf8"><animate attributeName="opacity" values="0.7;1;0.7" dur="0.5s" repeatCount="indefinite"/></rect>
        <rect x="12" y="-4" width="12" height="46" rx="4" fill="#38bdf8"><animate attributeName="opacity" values="1;0.7;1" dur="0.5s" repeatCount="indefinite"/></rect>
        <path d="M-24 -8 Q-17 -2 -10 -8" fill="none" stroke="#4a2c00" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M10 -8 Q17 -2 24 -8" fill="none" stroke="#4a2c00" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="0" cy="18" rx="10" ry="11" fill="#6b1d1d"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-mind-blown',
    name: 'Mind Blown',
    keywords: 'mind blown shock wow omg boom emoji',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fgMb" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 72)">
        <circle r="34" fill="url(#fgMb)" stroke="#e68a00" stroke-width="2.5"/>
        <circle cx="-12" cy="-4" r="4.5" fill="#4a2c00"/>
        <circle cx="12" cy="-4" r="4.5" fill="#4a2c00"/>
        <ellipse cx="0" cy="14" rx="8" ry="10" fill="#6b1d1d"/>
      </g>
      <g transform="translate(60 32)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="0.85 0.85;1.18 1.18;0.85 0.85" dur="0.8s" repeatCount="indefinite"/>
        <path d="M-26 10 C-32 -8 -16 -22 0 -18 C16 -22 32 -8 26 10 C18 22 -18 22 -26 10 Z" fill="#f97316" stroke="#c2410c" stroke-width="2"/>
        <circle cx="-12" cy="-4" r="8" fill="#fde047"/>
        <circle cx="10" cy="-6" r="9" fill="#facc15"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-kiss',
    name: 'Blowing Kiss',
    keywords: 'kiss muah love heart flirt emoji',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fgKiss" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(54 62)">
        <circle r="38" fill="url(#fgKiss)" stroke="#e68a00" stroke-width="2.5"/>
        <circle cx="-14" cy="-8" r="5" fill="#4a2c00"/>
        <path d="M6 -8 Q14 -14 22 -8" fill="none" stroke="#4a2c00" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M-2 10 Q8 12 2 16 Q8 20 -2 22" fill="none" stroke="#4a2c00" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="-20" cy="6" r="5" fill="#fb7185" opacity="0.5"/>
      </g>
      <path d="M90 66 C88 64 78 57 78 51 C78 47 81 44 85 44 C88 44 90 46 90 48 C90 46 92 44 95 44 C99 44 102 47 102 51 C102 57 92 64 90 66 Z" fill="#ff1744">
        <animateTransform attributeName="transform" type="translate" values="-8 6;10 -12;-8 6" dur="1.3s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="scale" additive="sum" values="0.8 0.8;1.2 1.2;0.8 0.8" dur="1.3s" repeatCount="indefinite"/>
      </path>
    </svg>`)
  },
  {
    id: 'anim-angry',
    name: 'Angry Steam',
    keywords: 'angry mad rage grr steam emoji',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 66)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="-2 0;2 0;-2 0" dur="0.2s" repeatCount="indefinite"/>
        <circle r="36" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>
        <line x1="-22" y1="-16" x2="-6" y2="-8" stroke="#450a0a" stroke-width="4" stroke-linecap="round"/>
        <line x1="22" y1="-16" x2="6" y2="-8" stroke="#450a0a" stroke-width="4" stroke-linecap="round"/>
        <circle cx="-13" cy="-4" r="4.5" fill="#450a0a"/>
        <circle cx="13" cy="-4" r="4.5" fill="#450a0a"/>
        <path d="M-16 18 Q0 8 16 18" fill="none" stroke="#450a0a" stroke-width="4" stroke-linecap="round"/>
      </g>
      <circle cx="24" cy="28" r="7" fill="#e2e8f0"><animate attributeName="cy" values="36;16" dur="0.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" dur="0.8s" repeatCount="indefinite"/></circle>
      <circle cx="96" cy="28" r="7" fill="#e2e8f0"><animate attributeName="cy" values="36;16" begin="0.3s" dur="0.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" begin="0.3s" dur="0.8s" repeatCount="indefinite"/></circle>
    </svg>`)
  },
  {
    id: 'anim-shy',
    name: 'Blushing Shy',
    keywords: 'shy blush uwu cute pleading sweet',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><radialGradient id="fgShy" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#ffe57f"/><stop offset="100%" stop-color="#ffb300"/></radialGradient></defs>
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-3;3;-3" dur="1.8s" repeatCount="indefinite"/>
        <circle r="40" fill="url(#fgShy)" stroke="#e68a00" stroke-width="2.5"/>
        <circle cx="-15" cy="-6" r="7" fill="#1e293b"/>
        <circle cx="15" cy="-6" r="7" fill="#1e293b"/>
        <circle cx="-17" cy="-8" r="2.8" fill="#ffffff"/>
        <circle cx="13" cy="-8" r="2.8" fill="#ffffff"/>
        <circle cx="-24" cy="6" r="8" fill="#fb7185"><animate attributeName="opacity" values="0.45;0.85;0.45" dur="1.2s" repeatCount="indefinite"/></circle>
        <circle cx="24" cy="6" r="8" fill="#fb7185"><animate attributeName="opacity" values="0.45;0.85;0.45" dur="1.2s" repeatCount="indefinite"/></circle>
        <path d="M-8 14 Q-4 19 0 14 Q4 19 8 14" fill="none" stroke="#4a2c00" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-wave',
    name: 'Hello Wave',
    keywords: 'hi hello hey bye wave hand',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 72)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-14;14;-14" dur="0.7s" repeatCount="indefinite"/>
        <path d="M-22 18 L-28 -18 C-28 -24 -20 -24 -18 -18 L-14 0 L-14 -34 C-14 -40 -5 -40 -5 -34 L-4 -4 L0 -38 C0 -44 9 -44 9 -38 L9 -4 L15 -30 C16 -36 24 -34 23 -28 L18 6 L26 -6 C30 -11 37 -6 33 0 L20 22 C14 32 -14 32 -22 18 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <path d="M18 30 Q26 22 32 30" fill="none" stroke="#ff4d86" stroke-width="3" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="0.7s" repeatCount="indefinite"/></path>
      <path d="M88 30 Q94 22 102 30" fill="none" stroke="#ff4d86" stroke-width="3" stroke-linecap="round"><animate attributeName="opacity" values="1;0;1" dur="0.7s" repeatCount="indefinite"/></path>
    </svg>`)
  },
  {
    id: 'anim-coffee',
    name: 'Hot Coffee',
    keywords: 'coffee tea mug morning hot drink',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <path d="M40 34 Q35 24 42 16" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 4;0 -6;0 4" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.3;0.9;0.3" dur="1.4s" repeatCount="indefinite"/></path>
      <path d="M56 32 Q51 22 58 14" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 4;0 -6;0 4" begin="0.4s" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.3;0.9;0.3" begin="0.4s" dur="1.4s" repeatCount="indefinite"/></path>
      <path d="M72 34 Q67 24 74 16" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 4;0 -6;0 4" begin="0.8s" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.3;0.9;0.3" begin="0.8s" dur="1.4s" repeatCount="indefinite"/></path>
      <rect x="28" y="42" width="54" height="54" rx="10" fill="#ffffff" stroke="#475569" stroke-width="3"/>
      <path d="M82 52 C98 52 98 82 82 82" fill="none" stroke="#475569" stroke-width="5"/>
      <ellipse cx="55" cy="46" rx="22" ry="6" fill="#78350f"/>
      <path d="M49 69 C47 67 42 63 42 59 C42 56 45 54 47 54 C48 54 49 55 49 56 C49 55 50 54 51 54 C53 54 56 56 56 59 C56 63 51 67 49 69 Z" fill="#ef4444" transform="translate(6 4)"/>
    </svg>`)
  },
  {
    id: 'anim-cake',
    name: 'Birthday Cake',
    keywords: 'cake birthday party candle sweet celebrate',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="24" y="64" width="72" height="36" rx="8" fill="#f9a8d4" stroke="#be185d" stroke-width="2.5"/>
      <path d="M24 70 Q36 80 48 70 Q60 80 72 70 Q84 80 96 70 L96 64 L24 64 Z" fill="#ffffff"/>
      <rect x="34" y="44" width="52" height="22" rx="6" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>
      <rect x="57" y="24" width="6" height="20" rx="2" fill="#38bdf8"/>
      <path d="M60 10 C55 16 55 24 60 24 C65 24 65 16 60 10 Z" fill="#ff6d00">
        <animateTransform attributeName="transform" type="scale" values="1 0.9;1.15 1.15;1 0.9" dur="0.45s" repeatCount="indefinite"/>
      </path>
    </svg>`)
  },
  {
    id: 'anim-pizza',
    name: 'Pizza Slice',
    keywords: 'pizza food yum slice cheese hungry',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-7;7;-7" dur="1.1s" repeatCount="indefinite"/>
        <path d="M-34 -24 Q0 -40 34 -24 L0 44 Z" fill="#fde047" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M-36 -24 Q0 -42 36 -24" fill="none" stroke="#d97706" stroke-width="11" stroke-linecap="round"/>
        <circle cx="-10" cy="-8" r="6" fill="#ef4444"/>
        <circle cx="12" cy="-12" r="5.5" fill="#ef4444"/>
        <circle cx="0" cy="12" r="6" fill="#ef4444"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-diamond',
    name: 'Sparkling Gem',
    keywords: 'diamond gem jewel rich sparkle shine',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 62)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="0.95 0.95;1.08 1.08;0.95 0.95" dur="1.3s" repeatCount="indefinite"/>
        <polygon points="-28,-24 28,-24 44,-2 0,42 -44,-2" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="-16,-24 16,-24 22,-2 0,42 -22,-2" fill="#7dd3fc" opacity="0.7"/>
        <line x1="-44" y1="-2" x2="44" y2="-2" stroke="#e0f2fe" stroke-width="2"/>
      </g>
      <circle cx="22" cy="24" r="3.5" fill="#bae6fd"><animate attributeName="r" values="1;5;1" dur="1s" repeatCount="indefinite"/></circle>
      <circle cx="98" cy="28" r="3.5" fill="#ffffff"><animate attributeName="r" values="5;1;5" dur="1s" repeatCount="indefinite"/></circle>
    </svg>`)
  },
  {
    id: 'anim-ufo',
    name: 'UFO Beam',
    keywords: 'ufo alien space beam sci-fi',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="44,58 76,58 94,106 26,106" fill="#4ade80" opacity="0.35"><animate attributeName="opacity" values="0.2;0.55;0.2" dur="1.1s" repeatCount="indefinite"/></polygon>
      <g transform="translate(60 44)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 -4;0 4;0 -4" dur="1.4s" repeatCount="indefinite"/>
        <path d="M-20 0 C-20 -18 20 -18 20 0 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
        <ellipse cx="0" cy="4" rx="38" ry="12" fill="#94a3b8" stroke="#334155" stroke-width="2.5"/>
        <circle cx="-20" cy="4" r="3" fill="#fde047"/>
        <circle cx="0" cy="6" r="3" fill="#f43f5e"/>
        <circle cx="20" cy="4" r="3" fill="#4ade80"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-trophy',
    name: 'Gold Trophy',
    keywords: 'trophy win champion gold first award',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 60)">
        <animateTransform attributeName="transform" type="translate" additive="sum" values="0 2;0 -5;0 2" dur="1.2s" repeatCount="indefinite"/>
        <path d="M-24 -26 C-42 -26 -42 -2 -24 2" fill="none" stroke="#eab308" stroke-width="5"/>
        <path d="M24 -26 C42 -26 42 -2 24 2" fill="none" stroke="#eab308" stroke-width="5"/>
        <path d="M-24 -32 L24 -32 L20 2 C18 18 -18 18 -20 2 Z" fill="#facc15" stroke="#ca8a04" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="-6" y="14" width="12" height="16" fill="#eab308"/>
        <rect x="-20" y="28" width="40" height="10" rx="3" fill="#ca8a04"/>
        <polygon points="0,-20 4,-12 12,-11 6,-5 8,3 0,-1 -8,3 -6,-5 -12,-11 -4,-12" fill="#fef9c3"/>
      </g>
      <circle cx="22" cy="24" r="3.5" fill="#fde047"><animate attributeName="opacity" values="0;1;0" dur="1s" repeatCount="indefinite"/></circle>
      <circle cx="98" cy="24" r="3.5" fill="#fde047"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></circle>
    </svg>`)
  },
  {
    id: 'anim-bear-hug',
    name: 'Bear Hug',
    keywords: 'bear hug love cute heart animal',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 64)">
        <animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.07 0.96;1 1" dur="1.2s" repeatCount="indefinite"/>
        <circle cx="-24" cy="-26" r="11" fill="#d97706" stroke="#78350f" stroke-width="2"/>
        <circle cx="24" cy="-26" r="11" fill="#d97706" stroke="#78350f" stroke-width="2"/>
        <circle cx="0" cy="-4" r="32" fill="#f59e0b" stroke="#78350f" stroke-width="2.5"/>
        <ellipse cx="0" cy="4" rx="12" ry="9" fill="#fef3c7"/>
        <ellipse cx="0" cy="0" rx="5" ry="3.5" fill="#451a03"/>
        <circle cx="-12" cy="-8" r="4" fill="#451a03"/>
        <circle cx="12" cy="-8" r="4" fill="#451a03"/>
        <path d="M0 34 C-3 31 -18 20 -18 11 C-18 5 -13 1 -7 1 C-3 1 0 4 0 7 C0 4 3 1 7 1 C13 1 18 5 18 11 C18 20 3 31 0 34 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.8"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-panda-hi',
    name: 'Happy Panda',
    keywords: 'panda cute wave bear animal',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 64)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-6;6;-6" dur="1.3s" repeatCount="indefinite"/>
        <circle cx="-26" cy="-26" r="12" fill="#1e293b"/>
        <circle cx="26" cy="-26" r="12" fill="#1e293b"/>
        <circle cx="0" cy="0" r="34" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
        <ellipse cx="-14" cy="-5" rx="10" ry="12" transform="rotate(18 -14 -5)" fill="#1e293b"/>
        <ellipse cx="14" cy="-5" rx="10" ry="12" transform="rotate(-18 14 -5)" fill="#1e293b"/>
        <circle cx="-13" cy="-6" r="3.5" fill="#ffffff"/>
        <circle cx="13" cy="-6" r="3.5" fill="#ffffff"/>
        <ellipse cx="0" cy="6" rx="5.5" ry="3.8" fill="#1e293b"/>
        <path d="M-8 14 Q0 20 8 14" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="-22" cy="8" r="5" fill="#fda4af" opacity="0.75"/>
        <circle cx="22" cy="8" r="5" fill="#fda4af" opacity="0.75"/>
      </g>
    </svg>`)
  },
  {
    id: 'anim-moon',
    name: 'Goodnight Moon',
    keywords: 'moon night sleep stars goodnight',
    dataUrl: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <g transform="translate(60 62)">
        <animateTransform attributeName="transform" type="rotate" additive="sum" values="-6;6;-6" dur="2.4s" repeatCount="indefinite"/>
        <path d="M12 -36 C-18 -36 -38 -12 -34 16 C-30 36 -8 44 16 38 C-4 34 -16 14 -12 -8 C-8 -24 2 -32 12 -36 Z" fill="#fde047" stroke="#eab308" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <circle cx="82" cy="30" r="3.5" fill="#fef08a"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" repeatCount="indefinite"/></circle>
      <circle cx="94" cy="54" r="2.8" fill="#fef08a"><animate attributeName="opacity" values="1;0.2;1" dur="1.4s" repeatCount="indefinite"/></circle>
      <circle cx="70" cy="76" r="3" fill="#fef08a"><animate attributeName="opacity" values="0.3;1;0.3" begin="0.5s" dur="1.4s" repeatCount="indefinite"/></circle>
    </svg>`)
  }
];

const fonts = ['Arial', 'Times New Roman', 'Courier New', 'Verdana', 'Comic Sans MS'];

const filters = {
  none: 'none',
  vintage: 'sepia(0.5) contrast(1.2)',
  grayscale: 'grayscale(1)',
  invert: 'invert(1)',
  blur: 'blur(2px)',
  saturate: 'saturate(2)',
};

const formatDate = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid Date';
    return d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  } catch (e) {
    return 'Invalid Date';
  }
};

const formatTime = (date) => {
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '--:--';
  }
};

const drawHeart = (ctx, x, y, size) => {
  ctx.beginPath();
  ctx.moveTo(x, y + size / 3);
  ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size / 3);
  ctx.bezierCurveTo(x - size / 2, y + size / 2, x, y + size, x, y + size);
  ctx.bezierCurveTo(x, y + size, x + size / 2, y + size / 2, x + size / 2, y + size / 3);
  ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + size / 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
};

const drawThoughtBubble = (ctx, x, y, size) => {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, 2 * Math.PI);
  ctx.moveTo(x + size * 0.8, y + size * 0.6);
  ctx.arc(x + size * 0.8, y + size * 0.6, size * 0.2, 0, 2 * Math.PI);
  ctx.moveTo(x + size * 1.1, y + size * 0.8);
  ctx.arc(x + size * 1.1, y + size * 0.8, size * 0.15, 0, 2 * Math.PI);
  ctx.moveTo(x + size * 1.3, y + size * 1.0);
  ctx.arc(x + size * 1.3, y + size * 1.0, size * 0.1, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
};

const drawSpeechBubble = (ctx, x, y, size) => {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, 2 * Math.PI);
  ctx.moveTo(x + size * 0.7, y);
  ctx.lineTo(x + size * 1.2, y - size * 0.3);
  ctx.lineTo(x + size * 1.2, y + size * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
};

const resizeCanvasImage = (canvas, targetWidth = 200, targetHeight = 200) => {
  const resizeCanvas = document.createElement('canvas');
  resizeCanvas.width = targetWidth;
  resizeCanvas.height = targetHeight;
  const ctx = resizeCanvas.getContext('2d');
  ctx.drawImage(canvas, 0, 0, targetWidth, targetHeight);
  return resizeCanvas.toDataURL('image/png', 0.8);
};

const StickerDialog = forwardRef(({ open, setOpen, selectedUser, user, socket, setMessages }, ref) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [stickerImage, setStickerImage] = useState(null);
  const [originalStickerImage, setOriginalStickerImage] = useState(null);
  const [showCropDialog, setShowCropDialog] = useState(false);
  const [stickerLayers, setStickerLayers] = useState([]);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const [canvasScale, setCanvasScale] = useState(1);
  const [canvasRotation, setCanvasRotation] = useState(0);
  const [canvasFlip, setCanvasFlip] = useState({ horizontal: false, vertical: false });
  const [currentFilter, setCurrentFilter] = useState('none');
  const [layerOpacity, setLayerOpacity] = useState(100);
  const [editingText, setEditingText] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textSize, setTextSize] = useState(32);
  const [mobileActiveTab, setMobileActiveTab] = useState(0);
  const [activeTool, setActiveTool] = useState('select');
  const [showElements, setShowElements] = useState(false);

  // ── Sticker Picker state ───────────────────────────────────────────────────
  const [showCreate, setShowCreate] = useState(false);         // controls Create-Sticker dialog
  const [pickerSearch, setPickerSearch] = useState('');        // search query in picker
  const [pickerSetIdx, setPickerSetIdx] = useState(-1);        // active tab (-4=imported, -2=recent, -1=GIF, 0..n=sets)
  const [recentStickers, setRecentStickers] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_STICKERS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [importedStickers, setImportedStickers] = useState(() => {
    try {
      const saved = localStorage.getItem(IMPORTED_STICKERS_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [isImportingStickers, setIsImportingStickers] = useState(false);
  const [importError, setImportError] = useState('');
  const importStickerInputRef = useRef(null);

  // ── Online stickers (stickerapi.sbs) ───────────────────────────────────────
  const [onlineTag, setOnlineTag] = useState('cute');
  const [onlineStickers, setOnlineStickers] = useState([]);
  const [onlinePage, setOnlinePage] = useState(1);
  const [onlineHasMore, setOnlineHasMore] = useState(true);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineError, setOnlineError] = useState('');
  const [onlineSearchResults, setOnlineSearchResults] = useState([]);
  const [sendingOnlineId, setSendingOnlineId] = useState(null);
  const onlineReqRef = useRef(0);

  // Persist imported & recent stickers safely (without breaking if localStorage quota is full)
  useEffect(() => {
    try {
      const compact = importedStickers.map(({ lottieData, ...rest }) => rest);
      localStorage.setItem(IMPORTED_STICKERS_STORAGE_KEY, JSON.stringify(compact));
    } catch (err) {
      console.warn('Could not persist imported stickers to localStorage:', err);
    }
  }, [importedStickers]);

  useEffect(() => {
    try {
      const compact = recentStickers.map((item) => {
        if (typeof item === 'string') return item;
        const { lottieData, ...rest } = item || {};
        return rest;
      });
      localStorage.setItem(RECENT_STICKERS_STORAGE_KEY, JSON.stringify(compact));
    } catch (err) {
      console.warn('Could not persist recent stickers to localStorage:', err);
    }
  }, [recentStickers]);

  const recordRecentSticker = useCallback((entry) => {
    setRecentStickers(prev => {
      const entryKey = typeof entry === 'string' ? entry : entry.id;
      const filtered = prev.filter(item => (typeof item === 'string' ? item : item?.id) !== entryKey);
      return [entry, ...filtered].slice(0, 20);
    });
  }, []);

  /** Emit any sticker data URL using the existing `type: 'sticker'` + `image` chat pipeline */
  const emitStickerDataUrl = useCallback((dataUrl) => {
    if (!dataUrl || !selectedUser || !socket || !user) return;
    const msgId = generateUniqueId();
    const newMessage = {
      id: msgId,
      senderId: user._id,
      senderUsername: user.username,
      receiverId: selectedUser._id,
      receiverUsername: selectedUser.username,
      roomId: [user._id, selectedUser._id].sort().join('-'),
      image: dataUrl,
      type: 'sticker',
      timestamp: Date.now()
    };
    socket.emit('send_message', newMessage);
    setMessages(prev => {
      const updated = { ...prev };
      if (!updated[selectedUser._id]) updated[selectedUser._id] = [];
      updated[selectedUser._id].push({
        id: msgId,
        localId: msgId,
        sender: 'You',
        senderId: user._id,
        receiverId: selectedUser._id,
        image: dataUrl,
        type: 'sticker',
        timestamp: formatTime(new Date()),
        date: formatDate(new Date()),
        createdAt: new Date().toISOString()
      });
      return updated;
    });
    setOpen(false);
  }, [selectedUser, socket, user, setMessages, setOpen]);

  /** Send a plain emoji sticker directly from the picker */
  const handleSendEmojiSticker = useCallback((emoji) => {
    if (!selectedUser || !socket || !user) return;
    recordRecentSticker(emoji);
    const pngDataUrl = emojiToStickerDataUrl(emoji);
    emitStickerDataUrl(pngDataUrl);
  }, [selectedUser, socket, user, recordRecentSticker, emitStickerDataUrl]);

  /** Send a built-in animated SVG sticker or an imported animated/Lottie sticker */
  const handleSendAnimatedSticker = useCallback(async (item) => {
    if (!item || !selectedUser || !socket || !user) return;
    let dataUrl = item.dataUrl;
    if (!dataUrl && item.lottieData) {
      try {
        setIsImportingStickers(true);
        dataUrl = await lottieJsonToGifDataUrl(item.lottieData);
        setImportedStickers(prev => prev.map(s => s.id === item.id ? { ...s, dataUrl } : s));
      } catch (err) {
        console.error('Failed to convert Lottie sticker:', err);
        setImportError('Could not render Lottie animation.');
        return;
      } finally {
        setIsImportingStickers(false);
      }
    }
    if (!dataUrl) return;
    recordRecentSticker({ id: item.id, name: item.name, dataUrl, isAnimated: true });
    emitStickerDataUrl(dataUrl);
  }, [selectedUser, socket, user, recordRecentSticker, emitStickerDataUrl]);

  /** Import animated stickers (.gif, .webp, .png/.apng, .svg, Lottie .json, or sticker pack .json) */
  const handleImportAnimatedStickers = useCallback(async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setIsImportingStickers(true);
    setImportError('');
    const newlyImported = [];

    const readAsDataUrl = (f) => new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsDataURL(f);
    });

    const readAsText = (f) => new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsText(f);
    });

    try {
      for (const file of files) {
        const lowerName = (file.name || '').toLowerCase();
        const baseName = file.name.replace(/\.[^/.]+$/, '') || 'Sticker';

        if (lowerName.endsWith('.json') || file.type === 'application/json') {
          try {
            const text = await readAsText(file);
            const parsed = JSON.parse(text);

            // Case 1: Single Lottie animation JSON
            if (parsed && Array.isArray(parsed.layers) && (parsed.fr || parsed.op !== undefined)) {
              const gifUrl = await lottieJsonToGifDataUrl(parsed, 128, 20);
              newlyImported.push({
                id: `imp_${generateUniqueId()}`,
                name: baseName,
                dataUrl: gifUrl,
                lottieData: parsed,
                isAnimated: true,
                format: 'lottie'
              });
            } else {
              // Case 2: Sticker pack JSON (array or { stickers: [...] })
              const items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.stickers) ? parsed.stickers : []);
              for (let idx = 0; idx < items.length; idx++) {
                const entry = items[idx];
                if (!entry) continue;
                if (typeof entry === 'string' && entry.startsWith('data:image/')) {
                  newlyImported.push({
                    id: `imp_${generateUniqueId()}_${idx}`,
                    name: `${baseName} ${idx + 1}`,
                    dataUrl: entry,
                    isAnimated: true,
                    format: 'pack'
                  });
                } else if (typeof entry === 'object') {
                  const rawUrl = entry.dataUrl || entry.image || entry.url || '';
                  const lottieObj = entry.lottieData || entry.lottie || (Array.isArray(entry.layers) ? entry : null);
                  if (lottieObj) {
                    const gifUrl = await lottieJsonToGifDataUrl(lottieObj, 128, 20);
                    newlyImported.push({
                      id: `imp_${generateUniqueId()}_${idx}`,
                      name: entry.name || `${baseName} ${idx + 1}`,
                      dataUrl: gifUrl,
                      lottieData: lottieObj,
                      isAnimated: true,
                      format: 'lottie'
                    });
                  } else if (rawUrl.startsWith('data:image/')) {
                    newlyImported.push({
                      id: `imp_${generateUniqueId()}_${idx}`,
                      name: entry.name || `${baseName} ${idx + 1}`,
                      dataUrl: rawUrl,
                      isAnimated: true,
                      format: 'pack'
                    });
                  }
                }
              }
              if (items.length === 0) {
                setImportError('JSON file is not a valid Lottie animation or sticker pack.');
              }
            }
          } catch (err) {
            console.error('Failed to parse JSON sticker:', err);
            setImportError(`Failed to import "${file.name}". Invalid JSON format.`);
          }
        } else if (
          file.type.startsWith('image/') ||
          /\.(gif|webp|png|svg|apng)$/i.test(lowerName)
        ) {
          try {
            const dataUrl = await readAsDataUrl(file);
            newlyImported.push({
              id: `imp_${generateUniqueId()}`,
              name: baseName,
              dataUrl,
              isAnimated: /\.(gif|webp|svg|apng)$/i.test(lowerName) || file.type === 'image/gif' || file.type === 'image/webp' || file.type === 'image/svg+xml',
              format: lowerName.split('.').pop() || 'img'
            });
          } catch (err) {
            console.error('Failed to read image sticker:', err);
          }
        }
      }

      if (newlyImported.length > 0) {
        setImportedStickers(prev => [...newlyImported, ...prev]);
        setPickerSetIdx(-4); // Switch straight to Imported Stickers tab
      }
    } finally {
      setIsImportingStickers(false);
    }
  }, []);

  const handleDeleteImportedSticker = useCallback((id) => {
    setImportedStickers(prev => prev.filter(s => s.id !== id));
  }, []);

  /** Load a page of online stickers for a tag */
  const loadOnlineStickers = useCallback(async (tag, page, reset = false) => {
    const reqId = ++onlineReqRef.current;
    setOnlineLoading(true);
    setOnlineError('');
    try {
      const res = await fetch(`${STICKER_API_BASE}/stickers?tag=${encodeURIComponent(tag)}&sort=downloads&page=${page}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const items = normalizeOnlineStickers(await res.json());
      if (reqId !== onlineReqRef.current) return;
      setOnlineStickers(prev => {
        const base = reset ? [] : prev;
        const seen = new Set(base.map(s => s.id));
        return [...base, ...items.filter(s => !seen.has(s.id))];
      });
      setOnlinePage(page);
      setOnlineHasMore(items.length > 0);
    } catch (err) {
      if (reqId !== onlineReqRef.current) return;
      console.warn('Online stickers failed:', err);
      setOnlineError('Could not load online stickers. Check your connection.');
    } finally {
      if (reqId === onlineReqRef.current) setOnlineLoading(false);
    }
  }, []);

  /** Download an online sticker and send it through the existing sticker pipeline */
  const handleSendOnlineSticker = useCallback(async (item) => {
    if (!item || !selectedUser || !socket || !user || sendingOnlineId) return;
    setSendingOnlineId(item.id);
    setOnlineError('');
    try {
      const res = await fetch(item.previewUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const dataUrl = await blobToDataUrl(await res.blob());
      recordRecentSticker({ id: item.id, name: item.name, dataUrl, isAnimated: item.type === 'gif' });
      emitStickerDataUrl(dataUrl);
    } catch (err) {
      console.error('Failed to send online sticker:', err);
      setOnlineError('Could not send this sticker. Try another one.');
    } finally {
      setSendingOnlineId(null);
    }
  }, [selectedUser, socket, user, sendingOnlineId, recordRecentSticker, emitStickerDataUrl]);

  // Load first page when the Imported/Online tab opens or the tag changes
  useEffect(() => {
    if (!open || pickerSetIdx !== -4 || pickerSearch) return;
    setOnlineStickers([]);
    setOnlineHasMore(true);
    loadOnlineStickers(onlineTag, 1, true);
  }, [open, pickerSetIdx, onlineTag, pickerSearch, loadOnlineStickers]);

  // Debounced online search while typing in the search bar
  useEffect(() => {
    const q = pickerSearch.trim();
    if (!open || q.length < 2) {
      setOnlineSearchResults([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      const reqId = ++onlineReqRef.current;
      try {
        const res = await fetch(`${STICKER_API_BASE}/search?q=${encodeURIComponent(q)}&limit=40`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const items = normalizeOnlineStickers(await res.json());
        if (reqId === onlineReqRef.current) setOnlineSearchResults(items);
      } catch (err) {
        if (reqId === onlineReqRef.current) setOnlineSearchResults([]);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [open, pickerSearch]);

  const [textStyles, setTextStyles] = useState({
    bold: false,
    italic: false,
    underline: false,
    fontFamily: 'Arial'
  });

  const stickerCanvasRef = useRef(null);
  const stickerInputRef = useRef(null);
  const selectedLayerRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);



  useImperativeHandle(ref, () => ({
    triggerFileSelect: () => {
      stickerInputRef.current?.click();
    }
  }));

  const updateStickerCanvas = useCallback(() => {
    const canvas = stickerCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseSize = 400;
    canvas.width = baseSize;
    canvas.height = baseSize;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(canvasFlip.horizontal ? -canvasScale : canvasScale, canvasFlip.vertical ? -canvasScale : canvasScale);
    ctx.rotate((canvasRotation * Math.PI) / 180);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);

    ctx.filter = filters[currentFilter] || 'none';

    if (stickerImage) {
      ctx.drawImage(stickerImage, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    stickerLayers.forEach(layer => {
      if (!layer) return;
      ctx.save();
      ctx.globalAlpha = (layer.opacity || layerOpacity) / 100;

      if (layer.type === 'text') {
        ctx.font = `${textStyles.bold ? 'bold ' : ''}${textStyles.italic ? 'italic ' : ''}${layer.size || textSize}px ${layer.fontFamily || textStyles.fontFamily}`;
        ctx.fillStyle = layer.color || textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (textStyles.underline) {
          ctx.strokeStyle = layer.color || textColor;
          ctx.lineWidth = 1;
        }

        const x = (layer.x || 50) / 100 * canvas.width;
        const y = (layer.y || 50) / 100 * canvas.height;

        ctx.fillText(layer.text || 'Text', x, y);

        if (textStyles.underline) {
          const textWidth = ctx.measureText(layer.text || 'Text').width;
          ctx.beginPath();
          ctx.moveTo(x - textWidth / 2, y + (layer.size || textSize) / 2);
          ctx.lineTo(x + textWidth / 2, y + (layer.size || textSize) / 2);
          ctx.stroke();
        }

        if (selectedLayerId === layer.id) {
          const textWidth = ctx.measureText(layer.text || 'Text').width;
          const textHeight = (layer.size || textSize);
          ctx.strokeStyle = '#007bff';
          ctx.lineWidth = 2;
          ctx.strokeRect(
            x - textWidth / 2 - 5,
            y - textHeight / 2 - 5,
            textWidth + 10,
            textHeight + 10
          );
        }
      } else if (layer.type === 'emoji') {
        ctx.font = `${layer.size || 40}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.emoji, layer.x / 100 * canvas.width, layer.y / 100 * canvas.height);
      } else if (layer.type === 'shape') {
        ctx.fillStyle = layer.fill || 'rgba(255,255,255,0.8)';
        ctx.strokeStyle = layer.stroke || '#000';
        ctx.lineWidth = layer.strokeWidth || 2;

        const x = layer.x / 100 * canvas.width;
        const y = layer.y / 100 * canvas.height;
        const size = layer.size || 50;

        switch (layer.shape) {
          case 'circle':
            ctx.beginPath();
            ctx.arc(x, y, size, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
            break;
          case 'square':
            ctx.fillRect(x - size, y - size, size * 2, size * 2);
            ctx.strokeRect(x - size, y - size, size * 2, size * 2);
            break;
          case 'heart':
            drawHeart(ctx, x, y, size);
            break;
          case 'thought':
            drawThoughtBubble(ctx, x, y, size);
            break;
          case 'speech':
            drawSpeechBubble(ctx, x, y, size);
            break;
          default:
            break;
        }
      }
      ctx.restore();
    });

    ctx.restore();
  }, [stickerImage, stickerLayers, textSize, textColor, selectedLayerId, canvasScale, canvasRotation, canvasFlip, currentFilter, textStyles, layerOpacity]);

  const handleCropComplete = (croppedDataUrl) => {
    const img = new Image();
    img.onload = () => {
      setStickerImage(img);
      setShowCropDialog(false);
      setStickerLayers([]);
      setSelectedLayerId(null);
      setTimeout(updateStickerCanvas, 100);
    };
    img.onerror = (err) => {
      console.error('Failed to load cropped image:', err);
    };
    img.src = croppedDataUrl;
  };

  useEffect(() => {
    if (stickerImage) {
      updateStickerCanvas();
    }
  }, [stickerImage, updateStickerCanvas]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        updateStickerCanvas();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open, showCropDialog, stickerImage, stickerLayers, updateStickerCanvas]);

  const addTextLayer = (text = '') => {
    const layer = {
      id: `text_${generateUniqueId()}`,
      type: 'text',
      text: text || '',
      x: 50,
      y: 50,
      size: textSize,
      color: textColor,
      fontFamily: textStyles.fontFamily,
      opacity: layerOpacity
    };
    setStickerLayers(prev => [...prev, layer]);
    setSelectedLayerId(layer.id);
    updateStickerCanvas();
  };

  const addEmojiLayer = (emoji) => {
    const layer = {
      id: `emoji_${generateUniqueId()}`,
      type: 'emoji',
      emoji: emoji,
      x: 30,
      y: 30,
      size: 40
    };
    setStickerLayers(prev => [...prev, layer]);
    setSelectedLayerId(layer.id);
    updateStickerCanvas();
  };

  // eslint-disable-next-line no-unused-vars
  const addShapeLayer = (shape) => {
    const layer = {
      id: `shape_${generateUniqueId()}`,
      type: 'shape',
      shape: shape,
      x: 50,
      y: 50,
      size: 30,
      fill: 'rgba(255,255,255,0.8)',
      stroke: '#000',
      strokeWidth: 2
    };
    setStickerLayers(prev => [...prev, layer]);
    setSelectedLayerId(layer.id);
    setTimeout(updateStickerCanvas);
  };

  const handleCanvasMouseDown = (e) => {
    const canvas = stickerCanvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    for (let i = stickerLayers.length - 1; i >= 0; i--) {
      const layer = stickerLayers[i];
      if (!layer) continue;
      const layerX = layer.x;
      const layerY = layer.y;

      const distance = Math.sqrt(Math.pow(x - layerX, 2) + Math.pow(y - layerY, 2));
      if (distance < 10) {
        setSelectedLayerId(layer.id);
        selectedLayerRef.current = layer;
        isDraggingRef.current = true;
        dragStartRef.current = { x, y, layerX: layer.x, layerY: layer.y };
        return;
      }
    }

    setSelectedLayerId(null);
    selectedLayerRef.current = null;
  };

  const handleCanvasMouseMove = (e) => {
    const canvas = stickerCanvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (isDraggingRef.current && selectedLayerRef.current) {
      const targetLayerId = selectedLayerRef.current.id;
      const startLayerX = dragStartRef.current?.layerX ?? 0;
      const startLayerY = dragStartRef.current?.layerY ?? 0;
      const startX = dragStartRef.current?.x ?? 0;
      const startY = dragStartRef.current?.y ?? 0;
      const deltaX = x - startX;
      const deltaY = y - startY;

      setStickerLayers(prev => (prev || []).map(layer =>
        layer && layer.id === targetLayerId
          ? { ...layer, x: startLayerX + deltaX, y: startLayerY + deltaY }
          : layer
      ));
    }
  };

  const handleCanvasMouseUp = () => {
    isDraggingRef.current = false;
    setTimeout(updateStickerCanvas, 0);
  };

  const handleCanvasTouchStart = (e) => {
    // Stop the browser from scrolling the sheet / firing emulated mouse events while editing
    if (e.cancelable) e.preventDefault();
    if (e.touches && e.touches[0]) {
      handleCanvasMouseDown(e.touches[0]);
    }
  };

  const handleCanvasTouchMove = (e) => {
    if (e.cancelable) e.preventDefault();
    if (e.touches && e.touches[0]) {
      handleCanvasMouseMove(e.touches[0]);
    }
  };

  const handleCanvasTouchEnd = () => {
    handleCanvasMouseUp();
  };

  const handleSendSticker = () => {
    if (!stickerImage || !stickerCanvasRef.current || !selectedUser || !socket || !user) return;

    try {
      const resizedDataUrl = resizeCanvasImage(stickerCanvasRef.current, 200, 200);
      const msgId = generateUniqueId();

      const newMessage = {
        id: msgId,
        senderId: user._id,
        senderUsername: user.username,
        receiverId: selectedUser._id,
        receiverUsername: selectedUser.username,
        roomId: [user._id, selectedUser._id].sort().join('-'),
        image: resizedDataUrl,
        type: 'sticker',
        timestamp: Date.now()
      };

      socket.emit('send_message', newMessage);

      setMessages(prev => {
        const updated = { ...prev };
        if (!updated[selectedUser._id]) updated[selectedUser._id] = [];
        updated[selectedUser._id].push({
          id: msgId,
          localId: msgId,             // ✅ needed so handleReceiveMessage can match the server echo
          sender: 'You',
          senderId: user._id,         // ✅ needed for duplicate detection
          receiverId: selectedUser._id, // ✅ needed for fallback match
          image: resizedDataUrl,
          type: 'sticker',
          timestamp: formatTime(new Date()),
          date: formatDate(new Date()),
          createdAt: new Date().toISOString() // ✅ needed for time-window duplicate check
        });
        return updated;
      });

      handleCancelSticker();
    } catch (err) {
      console.error('Failed to send sticker:', err);
    }
  };

  const handleCancelSticker = () => {
    setOpen(false);
    setShowCreate(false);
    setShowCropDialog(false);
    setPickerSearch('');
    setStickerImage(null);
    setOriginalStickerImage(null);
    setStickerLayers([]);
    setSelectedLayerId(null);
    setCanvasScale(1);
    setCanvasRotation(0);
    setCanvasFlip({ horizontal: false, vertical: false });
    setCurrentFilter('none');
    setLayerOpacity(100);

    if (stickerInputRef.current) {
      stickerInputRef.current.value = '';
    }
  };

  const handleStickerImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const imageUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          setStickerImage(img);
          setOriginalStickerImage(imageUrl);
          setOpen(true);
          setShowCreate(true);
          setShowCropDialog(true);
        };
        img.src = imageUrl;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  useEffect(() => {
    const canvas = stickerCanvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('mousedown', handleCanvasMouseDown);
    canvas.addEventListener('mousemove', handleCanvasMouseMove);
    canvas.addEventListener('mouseup', handleCanvasMouseUp);
    canvas.addEventListener('mouseleave', handleCanvasMouseUp);

    canvas.addEventListener('touchstart', handleCanvasTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleCanvasTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleCanvasTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', handleCanvasMouseDown);
      canvas.removeEventListener('mousemove', handleCanvasMouseMove);
      canvas.removeEventListener('mouseup', handleCanvasMouseUp);
      canvas.removeEventListener('mouseleave', handleCanvasMouseUp);

      canvas.removeEventListener('touchstart', handleCanvasTouchStart);
      canvas.removeEventListener('touchmove', handleCanvasTouchMove);
      canvas.removeEventListener('touchend', handleCanvasTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stickerLayers, selectedLayerId]);

  useEffect(() => {
    updateStickerCanvas();
  }, [updateStickerCanvas]);



  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════════
          STICKER PICKER — shown by default when `open` is true
      ══════════════════════════════════════════════════════════════════════ */}
      <Dialog
        open={open && !showCreate}
        onClose={() => { setOpen(false); setPickerSearch(''); setImportError(''); }}
        fullWidth
        maxWidth="xs"
        TransitionComponent={isMobile ? Slide : undefined}
        TransitionProps={isMobile ? { direction: 'up' } : undefined}
        PaperProps={{
          sx: isMobile ? {
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            mx: 'auto',
            my: 0,
            borderRadius: '20px 20px 0 0',
            width: '100%',
            maxWidth: '100%',
            height: '70vh',
            overflow: 'hidden',
            bgcolor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            paddingBottom: 'env(safe-area-inset-bottom)'
          } : {
            borderRadius: '20px',
            width: '480px',
            maxWidth: '95vw',
            height: '65vh',
            overflow: 'hidden',
            bgcolor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 12px 40px rgba(0,0,0,0.18)'
          }
        }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.3)' } }}
      >
        {/* Pull bar (mobile bottom-sheet only) */}
        {isMobile && (
          <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1, flexShrink: 0 }}>
            <Box sx={{ width: 40, height: 4, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.15)' }} />
          </Box>
        )}

        {/* Top icon bar: scrollable [GIF | Recent | Animated | Imported | sticker sets] + pinned [+] */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          px: 1,
          py: 0.75,
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          flexShrink: 0
        }}>
          <Box
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              overflowX: 'auto',
              overflowY: 'hidden',
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
              '& .MuiIconButton-root': {
                flexShrink: 0,
                width: 40,
                height: 40
              }
            }}
          >
            {/* GIF button */}
            <Tooltip title="GIF & Animated">
              <IconButton
                size="small"
                sx={{
                  borderRadius: 2,
                  bgcolor: pickerSetIdx === -1 ? 'rgba(255,77,134,0.12)' : 'transparent',
                  border: pickerSetIdx === -1 ? '2px solid #ff4d86' : '2px solid transparent',
                  color: pickerSetIdx === -1 ? '#ff4d86' : 'text.secondary',
                  fontWeight: 800,
                  fontSize: '0.68rem',
                  '&:hover': { bgcolor: 'rgba(255,77,134,0.08)' }
                }}
                onClick={(e) => {
                  setPickerSetIdx(-1);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }}
              >
                GIF
              </IconButton>
            </Tooltip>

            {/* Recent */}
            <Tooltip title="Recently Used">
              <IconButton
                size="small"
                sx={{
                  borderRadius: 2,
                  bgcolor: pickerSetIdx === -2 ? 'rgba(255,77,134,0.12)' : 'transparent',
                  border: pickerSetIdx === -2 ? '2px solid #ff4d86' : '2px solid transparent',
                  color: pickerSetIdx === -2 ? '#ff4d86' : 'text.secondary',
                  '&:hover': { bgcolor: 'rgba(255,77,134,0.08)' }
                }}
                onClick={(e) => {
                  setPickerSetIdx(-2);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }}
              >
                <AccessTimeIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Imported Animated Stickers */}
            <Tooltip title="Imported Stickers">
              <IconButton
                size="small"
                sx={{
                  position: 'relative',
                  borderRadius: 2,
                  bgcolor: pickerSetIdx === -4 ? 'rgba(255,77,134,0.12)' : 'transparent',
                  border: pickerSetIdx === -4 ? '2px solid #ff4d86' : '2px solid transparent',
                  color: pickerSetIdx === -4 ? '#ff4d86' : 'text.secondary',
                  '&:hover': { bgcolor: 'rgba(255,77,134,0.08)' }
                }}
                onClick={(e) => {
                  setPickerSetIdx(-4);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }}
              >
                <FileUploadIcon fontSize="small" />
                {importedStickers.length > 0 && (
                  <Box sx={{
                    position: 'absolute',
                    top: 2,
                    right: 2,
                    minWidth: 12,
                    height: 12,
                    px: 0.3,
                    borderRadius: '999px',
                    bgcolor: '#ff4d86',
                    color: '#fff',
                    fontSize: '8px',
                    fontWeight: 700,
                    lineHeight: '12px',
                    textAlign: 'center'
                  }}>
                    {importedStickers.length > 99 ? '99+' : importedStickers.length}
                  </Box>
                )}
              </IconButton>
            </Tooltip>

            {/* Sticker set tabs */}
            {stickerSets.map((set, idx) => (
              <Tooltip key={set.id} title={set.label}>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    setPickerSetIdx(idx);
                    e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                  }}
                  sx={{
                    borderRadius: 2,
                    fontSize: '1.25rem',
                    p: set.iconDataUrl ? 0.5 : 0,
                    bgcolor: pickerSetIdx === idx ? 'rgba(255,77,134,0.12)' : 'transparent',
                    border: pickerSetIdx === idx ? '2px solid #ff4d86' : '2px solid transparent',
                    '&:hover': { bgcolor: 'rgba(255,77,134,0.08)' }
                  }}
                >
                  {set.iconDataUrl ? (
                    <img src={set.iconDataUrl} alt={set.label} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : set.icon}
                </IconButton>
              </Tooltip>
            ))}
          </Box>

          {/* Pinned + Create Sticker button */}
          <Box sx={{ flexShrink: 0, pl: 0.75, ml: 0.5, borderLeft: '1px solid rgba(0,0,0,0.08)' }}>
            <Tooltip title="Create Custom Sticker">
              <IconButton
                size="small"
                onClick={() => { setShowCreate(true); setTimeout(() => stickerInputRef.current?.click(), 100); }}
                sx={{
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                  bgcolor: 'rgba(255,77,134,0.1)',
                  color: '#ff4d86',
                  border: '2px solid rgba(255,77,134,0.3)',
                  transition: 'all 0.2s ease',
                  '&:hover': { bgcolor: 'rgba(255,77,134,0.2)', transform: 'scale(1.08)' }
                }}
              >
                <AddIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {/* Search bar */}
        <Box sx={{ px: 1.5, py: 1, flexShrink: 0 }}>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: 'rgba(0,0,0,0.06)',
            borderRadius: 3,
            px: 1.5,
            py: 0.75
          }}>
            <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
            <input
              value={pickerSearch}
              onChange={e => { setPickerSearch(e.target.value); }}
              placeholder="Search Stickers"
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                width: '100%',
                fontSize: '14px',
                color: '#333',
              }}
            />
            {pickerSearch && (
              <IconButton size="small" sx={{ p: 0 }} onClick={() => setPickerSearch('')}>
                <CloseIcon sx={{ fontSize: 14 }} />
              </IconButton>
            )}
          </Box>
        </Box>

        {/* Section label + quick Import button when in Animated / Imported / GIF */}
        {!pickerSearch && (
          <Box sx={{ px: 2, pb: 0.5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.68rem' }}>
              {pickerSetIdx === -4
                ? `Imported & Online Stickers`
                : pickerSetIdx === -3
                  ? 'Animated Stickers'
                  : pickerSetIdx === -2
                    ? 'Recently Used'
                    : pickerSetIdx === -1
                      ? 'Animated GIFs'
                      : stickerSets[pickerSetIdx]?.label}
            </Typography>

            {(pickerSetIdx === -4 || pickerSetIdx === -3 || pickerSetIdx === -1) && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                {pickerSetIdx === -4 && importedStickers.length > 0 && (
                  <Button
                    size="small"
                    onClick={() => setImportedStickers([])}
                    sx={{ fontSize: '0.68rem', minWidth: 0, px: 1, py: 0.25, color: 'text.secondary', textTransform: 'none' }}
                  >
                    Clear
                  </Button>
                )}
                <Button
                  size="small"
                  startIcon={isImportingStickers ? <CircularProgress size={12} color="inherit" /> : <FileUploadIcon sx={{ fontSize: 14 }} />}
                  disabled={isImportingStickers}
                  onClick={() => importStickerInputRef.current?.click()}
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: 2,
                    px: 1.25,
                    py: 0.3,
                    bgcolor: 'rgba(255,77,134,0.1)',
                    color: '#ff4d86',
                    '&:hover': { bgcolor: 'rgba(255,77,134,0.18)' }
                  }}
                >
                  {isImportingStickers ? 'Importing...' : 'Import Set'}
                </Button>
              </Box>
            )}
          </Box>
        )}

        {importError && (
          <Box sx={{ px: 2, pb: 0.5, flexShrink: 0 }}>
            <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 600 }}>
              {importError}
            </Typography>
          </Box>
        )}

        {/* Hidden multi-file input for importing animated stickers (.gif, .webp, .png, .svg, Lottie .json) */}
        <input
          type="file"
          ref={importStickerInputRef}
          multiple
          accept=".gif,.webp,.png,.svg,.json,image/gif,image/webp,image/png,image/svg+xml,application/json"
          style={{ display: 'none' }}
          onChange={(e) => {
            handleImportAnimatedStickers(e.target.files);
            e.target.value = '';
          }}
        />

        {/* Sticker grid — the only part that scrolls */}
        <Box
          onDragOver={(e) => {
            if (pickerSetIdx === -4) e.preventDefault();
          }}
          onDrop={(e) => {
            if (pickerSetIdx === -4) {
              e.preventDefault();
              handleImportAnimatedStickers(e.dataTransfer.files);
            }
          }}
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch',
            px: 1,
            pb: 2,
            '&::-webkit-scrollbar': { width: 4 },
            '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0,0,0,0.15)', borderRadius: 2 }
          }}
        >
          {/* Search across all sets (animated + packs + imported + emojis) */}
          {pickerSearch ? (() => {
            const q = pickerSearch.trim().toLowerCase();
            const packObjectStickers = stickerSets.flatMap(s => s.stickers.filter(x => typeof x === 'object'));
            const matchedAnim = [
              ...animatedStickers,
              ...packObjectStickers
            ].filter((s, idx, arr) =>
              arr.findIndex(a => a.id === s.id) === idx &&
              ((s.name || '').toLowerCase().includes(q) || (s.keywords || '').toLowerCase().includes(q))
            );
            const matchedImp = importedStickers.filter(s =>
              (s.name || '').toLowerCase().includes(q)
            );
            const matchedEmojiNames = new Set(
              stickerElements
                .filter(el => el.name.toLowerCase().includes(q) || el.emoji.includes(q))
                .map(el => el.emoji)
            );
            const matchedEmojis = Array.from(new Set([
              ...stickerSets.flatMap(s => s.stickers.filter(e => typeof e === 'string')).filter(e => e.includes(q) || matchedEmojiNames.has(e)),
              ...Array.from(matchedEmojiNames)
            ]));
            const nothingFound = matchedAnim.length === 0 && matchedImp.length === 0 && matchedEmojis.length === 0 && onlineSearchResults.length === 0;
            if (nothingFound) {
              return (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 1, opacity: 0.55 }}>
                  <SearchIcon sx={{ fontSize: 36 }} />
                  <Typography variant="body2" color="textSecondary">No stickers match "{pickerSearch}"</Typography>
                </Box>
              );
            }
            return (
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, pt: 0.5 }}>
                {matchedAnim.map((item) => (
                  <Box
                    key={item.id}
                    onClick={() => handleSendAnimatedSticker(item)}
                    sx={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      height: 76, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                      transition: 'all 0.15s ease',
                      '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                      '&:active': { transform: 'scale(0.92)' }
                    }}
                  >
                    <img src={item.dataUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Box>
                ))}
                {matchedImp.map((item) => (
                  <Box
                    key={item.id}
                    onClick={() => handleSendAnimatedSticker(item)}
                    sx={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      height: 76, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                      transition: 'all 0.15s ease',
                      '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                      '&:active': { transform: 'scale(0.92)' }
                    }}
                  >
                    {item.lottieData ? (
                      <Lottie animationData={item.lottieData} loop autoplay style={{ width: 62, height: 62 }} />
                    ) : (
                      <img src={item.dataUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    )}
                  </Box>
                ))}
                {onlineSearchResults.map((item) => (
                  <Box
                    key={item.id}
                    onClick={() => handleSendOnlineSticker(item)}
                    sx={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      height: 76, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                      opacity: sendingOnlineId === item.id ? 0.4 : 1,
                      transition: 'all 0.15s ease',
                      '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                      '&:active': { transform: 'scale(0.92)' }
                    }}
                  >
                    <img src={item.previewUrl} alt={item.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </Box>
                ))}
                {matchedEmojis.map((emoji, i) => (
                  <Box
                    key={`se_${i}`}
                    onClick={() => handleSendEmojiSticker(emoji)}
                    sx={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      height: 76, fontSize: '2.1rem', cursor: 'pointer', borderRadius: 2.5,
                      transition: 'all 0.15s ease',
                      '&:hover': { bgcolor: 'rgba(0,0,0,0.06)', transform: 'scale(1.15)' },
                      '&:active': { transform: 'scale(0.92)' }
                    }}
                  >
                    {emoji}
                  </Box>
                ))}
              </Box>
            );
          })() : (
            <>
              {/* GIF tab: shows imported GIFs + built-in animated stickers */}
              {pickerSetIdx === -1 && (() => {
                const gifItems = importedStickers.filter(s => s.format === 'gif' || (s.dataUrl && s.dataUrl.startsWith('data:image/gif')));
                const combined = [...gifItems, ...animatedStickers];
                return (
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, pt: 0.5 }}>
                    {combined.map((item) => (
                      <Box
                        key={item.id}
                        onClick={() => handleSendAnimatedSticker(item)}
                        sx={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          height: 76, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                          transition: 'all 0.15s ease',
                          '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                          '&:active': { transform: 'scale(0.92)' }
                        }}
                      >
                        <img src={item.dataUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </Box>
                    ))}
                  </Box>
                );
              })()}

              {/* Recent tab */}
              {pickerSetIdx === -2 && (
                recentStickers.length === 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 1, opacity: 0.5 }}>
                    <AccessTimeIcon sx={{ fontSize: 40 }} />
                    <Typography variant="body2" color="textSecondary">No recently used stickers</Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.5, pt: 0.5 }}>
                    {recentStickers.map((entry, i) => {
                      const isObj = entry && typeof entry === 'object';
                      return isObj ? (
                        <Box
                          key={entry.id || i}
                          onClick={() => handleSendAnimatedSticker(entry)}
                          sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            height: 64, p: 0.5, cursor: 'pointer', borderRadius: 2,
                            transition: 'all 0.15s ease',
                            '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.12)' },
                            '&:active': { transform: 'scale(0.92)' }
                          }}
                        >
                          <img src={entry.dataUrl} alt={entry.name || 'sticker'} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </Box>
                      ) : (
                        <Box
                          key={i}
                          onClick={() => handleSendEmojiSticker(entry)}
                          sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            height: 64, fontSize: '2rem', cursor: 'pointer', borderRadius: 2,
                            transition: 'all 0.15s ease',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.06)', transform: 'scale(1.15)' },
                            '&:active': { transform: 'scale(0.92)' }
                          }}
                        >
                          {entry}
                        </Box>
                      );
                    })}
                  </Box>
                )
              )}

              {/* Built-in Animated Stickers tab */}
              {pickerSetIdx === -3 && (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, pt: 0.5 }}>
                  {animatedStickers.map((item) => (
                    <Box
                      key={item.id}
                      onClick={() => handleSendAnimatedSticker(item)}
                      title={item.name}
                      sx={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        height: 82, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                        transition: 'all 0.15s ease',
                        '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                        '&:active': { transform: 'scale(0.92)' }
                      }}
                    >
                      <img src={item.dataUrl} alt={item.name} style={{ width: 64, height: 64, objectFit: 'contain' }} />
                    </Box>
                  ))}
                </Box>
              )}

              {/* Imported + Online (stickerapi.sbs) Stickers tab */}
              {pickerSetIdx === -4 && (
                <>
                  {/* Your imported stickers */}
                  {importedStickers.length === 0 ? (
                    <Box
                      onClick={() => !isImportingStickers && importStickerInputRef.current?.click()}
                      sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        mx: 1, mt: 0.5, mb: 1, py: 1.25, px: 1.5, gap: 1.25, cursor: 'pointer',
                        border: '2px dashed rgba(255,77,134,0.35)', borderRadius: 3,
                        bgcolor: 'rgba(255,77,134,0.03)',
                        transition: 'all 0.2s ease',
                        '&:hover': { bgcolor: 'rgba(255,77,134,0.07)', borderColor: '#ff4d86' }
                      }}
                    >
                      {isImportingStickers ? (
                        <CircularProgress size={22} sx={{ color: '#ff4d86' }} />
                      ) : (
                        <FileUploadIcon sx={{ fontSize: 26, color: '#ff4d86', opacity: 0.85 }} />
                      )}
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.8rem' }}>
                          {isImportingStickers ? 'Converting & Importing...' : 'Import your own stickers'}
                        </Typography>
                        <Typography variant="caption" color="textSecondary" sx={{ fontSize: '0.68rem' }}>
                          .gif, .webp, .apng, .svg or Lottie .json
                        </Typography>
                      </Box>
                    </Box>
                  ) : (
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, pt: 0.5 }}>
                      {importedStickers.map((item) => (
                        <Box
                          key={item.id}
                          onClick={() => handleSendAnimatedSticker(item)}
                          sx={{
                            position: 'relative',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            height: 82, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                            bgcolor: 'rgba(0,0,0,0.02)',
                            transition: 'all 0.15s ease',
                            '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.06)' },
                            '&:hover .imp-del-btn': { opacity: 1 },
                            '&:active': { transform: 'scale(0.93)' }
                          }}
                        >
                          {item.lottieData ? (
                            <Lottie animationData={item.lottieData} loop autoplay style={{ width: 64, height: 64 }} />
                          ) : (
                            <img src={item.dataUrl} alt={item.name} style={{ width: 64, height: 64, objectFit: 'contain' }} />
                          )}
                          <IconButton
                            className="imp-del-btn"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteImportedSticker(item.id);
                            }}
                            sx={{
                              position: 'absolute',
                              top: 2,
                              right: 2,
                              width: 18,
                              height: 18,
                              p: 0,
                              opacity: { xs: 0.85, sm: 0 },
                              bgcolor: 'rgba(0,0,0,0.55)',
                              color: '#fff',
                              transition: 'opacity 0.15s ease',
                              '&:hover': { bgcolor: '#ef4444' }
                            }}
                          >
                            <CloseIcon sx={{ fontSize: 12 }} />
                          </IconButton>
                        </Box>
                      ))}
                    </Box>
                  )}

                  {/* Online stickers (stickerapi.sbs) */}
                  <Typography variant="caption" sx={{ px: 1, pt: 1.5, pb: 0.5, fontWeight: 700, color: 'text.secondary', letterSpacing: 1, textTransform: 'uppercase', fontSize: '0.68rem' }}>
                    Online Stickers
                  </Typography>
                  <Box sx={{
                    display: 'flex', gap: 0.75, overflowX: 'auto', pb: 0.75, px: 0.5, flexShrink: 0,
                    scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }
                  }}>
                    {ONLINE_STICKER_TAGS.map((tag) => (
                      <Chip
                        key={tag}
                        label={tag.replace(/-/g, ' ')}
                        size="small"
                        onClick={() => setOnlineTag(tag)}
                        sx={{
                          flexShrink: 0,
                          fontWeight: 600,
                          textTransform: 'capitalize',
                          bgcolor: onlineTag === tag ? '#ff4d86' : 'rgba(0,0,0,0.06)',
                          color: onlineTag === tag ? '#fff' : 'text.primary',
                          '&:hover': { bgcolor: onlineTag === tag ? '#ff4d86' : 'rgba(255,77,134,0.15)' }
                        }}
                      />
                    ))}
                  </Box>

                  {onlineError && (
                    <Typography variant="caption" sx={{ px: 1, pb: 0.5, color: 'error.main', fontWeight: 600 }}>
                      {onlineError}
                    </Typography>
                  )}

                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, pt: 0.5 }}>
                    {onlineStickers.map((item) => (
                      <Box
                        key={item.id}
                        onClick={() => handleSendOnlineSticker(item)}
                        title={item.name}
                        sx={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          height: 82, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                          opacity: sendingOnlineId === item.id ? 0.4 : 1,
                          transition: 'all 0.15s ease',
                          '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                          '&:active': { transform: 'scale(0.92)' }
                        }}
                      >
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          loading="lazy"
                          onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                          style={{ width: 64, height: 64, objectFit: 'contain' }}
                        />
                      </Box>
                    ))}
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 1.5, flexShrink: 0 }}>
                    {onlineLoading ? (
                      <CircularProgress size={24} sx={{ color: '#ff4d86' }} />
                    ) : (onlineHasMore && onlineStickers.length > 0 && (
                      <Button
                        size="small"
                        onClick={() => loadOnlineStickers(onlineTag, onlinePage + 1)}
                        sx={{
                          textTransform: 'none', fontWeight: 700, borderRadius: 2, px: 2,
                          bgcolor: 'rgba(255,77,134,0.1)', color: '#ff4d86',
                          '&:hover': { bgcolor: 'rgba(255,77,134,0.18)' }
                        }}
                      >
                        Load more
                      </Button>
                    ))}
                  </Box>
                </>
              )}

              {/* Standard & illustrated sticker sets */}
              {pickerSetIdx >= 0 && (() => {
                const currentSet = stickerSets[pickerSetIdx];
                const isRichPack = currentSet?.stickers?.some(s => typeof s === 'object');
                return (
                  <Box sx={{ display: 'grid', gridTemplateColumns: isRichPack ? 'repeat(4, 1fr)' : 'repeat(5, 1fr)', gap: isRichPack ? 1 : 0.5, pt: 0.5 }}>
                    {currentSet.stickers.map((item, i) => (
                      typeof item === 'object' ? (
                        <Box
                          key={item.id || i}
                          onClick={() => handleSendAnimatedSticker(item)}
                          title={item.name}
                          sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            height: 82, p: 0.75, cursor: 'pointer', borderRadius: 2.5,
                            transition: 'all 0.15s ease',
                            '&:hover': { bgcolor: 'rgba(255,77,134,0.08)', transform: 'scale(1.1)' },
                            '&:active': { transform: 'scale(0.92)' }
                          }}
                        >
                          <img src={item.dataUrl} alt={item.name} style={{ width: 64, height: 64, objectFit: 'contain' }} />
                        </Box>
                      ) : (
                        <Box
                          key={i}
                          onClick={() => handleSendEmojiSticker(item)}
                          sx={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            height: 60, fontSize: '2rem', cursor: 'pointer', borderRadius: 2,
                            transition: 'all 0.15s ease',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.06)', transform: 'scale(1.15)' },
                            '&:active': { transform: 'scale(0.92)' }
                          }}
                        >
                          {item}
                        </Box>
                      )
                    ))}
                  </Box>
                );
              })()}
            </>
          )}
        </Box>
      </Dialog>

      {/* ══════════════════════════════════════════════════════════════════════
          CREATE STICKER DIALOG — shown only when + is clicked
      ══════════════════════════════════════════════════════════════════════ */}
      <Dialog
        open={showCreate}
        onClose={() => { setShowCreate(false); }}
        fullWidth
        maxWidth={isMobile ? "sm" : "lg"}
        TransitionComponent={isMobile ? Slide : undefined}
        TransitionProps={isMobile ? { direction: "up" } : undefined}
        PaperProps={{
          sx: isMobile ? {
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            m: 0,
            borderRadius: '20px 20px 0 0',
            width: '100%',
            height: '85vh',
            '@supports (height: 100dvh)': { height: '85dvh' },
            overflow: 'hidden',
            bgcolor: 'var(--surface-color, background.paper)',
            display: 'flex',
            flexDirection: 'column',
            paddingBottom: 'env(safe-area-inset-bottom)'
          } : {
            borderRadius: '24px',
            width: '960px',
            maxWidth: '95vw',
            height: '85vh',
            maxHeight: '900px',
            overflow: 'hidden',
            bgcolor: 'var(--surface-color, background.paper)',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 12px 40px rgba(0,0,0,0.15)'
          }
        }}
        BackdropProps={{ sx: { backgroundColor: 'rgba(0,0,0,0.35)' } }}
      >
        <Box sx={{
          px: 3,
          pt: isMobile ? 1 : 2.5,
          pb: isMobile ? 1.5 : 2.5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'linear-gradient(90deg, var(--primary-color, #ff7aa3), var(--primary-color, #ff4d86))',
          color: '#fff',
          zIndex: 1300,
          flexShrink: 0
        }}>
          {/* Top pull indicator pill bar */}
          {isMobile && (
            <Box sx={{
              width: 42,
              height: 6,
              borderRadius: 3,
              bgcolor: 'rgba(255,255,255,0.6)',
              mb: 1
            }} />
          )}
          <Box sx={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: isMobile ? 1 : 2 }}>
              <Box sx={{
                width: isMobile ? 32 : 40,
                height: isMobile ? 32 : 40,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
              }}>
                <AutoAwesomeIcon sx={{ fontSize: isMobile ? 16 : 20, color: 'white' }} />
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: 'white',
                  fontSize: { md: '1.25rem', xs: '14px' }
                }}
              >
                Create Sticker
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: isMobile ? 1 : 1.5, alignItems: 'center' }}>
              <Button
                key="cancel-sticker-btn"
                onClick={() => {
                  // Go back to picker instead of closing everything
                  setShowCreate(false);
                  setStickerImage(null);
                  setOriginalStickerImage(null);
                  setStickerLayers([]);
                  setSelectedLayerId(null);
                  setCanvasScale(1);
                  setCanvasRotation(0);
                  setCanvasFlip({ horizontal: false, vertical: false });
                  setCurrentFilter('none');
                  setLayerOpacity(100);
                  if (stickerInputRef.current) stickerInputRef.current.value = '';
                }}
                size={isMobile ? "small" : "medium"}
                color="inherit"
                startIcon={isMobile ? null : <CloseIcon />}
                sx={{
                  borderRadius: 2.5,
                  px: isMobile ? 1.5 : 3,
                  py: isMobile ? 0.75 : 1,
                  minWidth: isMobile ? '40px' : 'auto',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  background: 'rgba(255, 255, 255, 0.15)',
                  color: '#fff',
                  fontWeight: 600,
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.25)',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                  },
                  transition: 'all 0.2s ease'
                }}
              >
                {isMobile ? <CloseIcon fontSize="small" /> : "Cancel"}
              </Button>
              <Button
                key="send-sticker-btn"
                variant="contained"
                onClick={handleSendSticker}
                disabled={!stickerImage}
                size={isMobile ? "small" : "medium"}
                startIcon={isMobile ? null : <SendIcon />}
                sx={{
                  borderRadius: 2.5,
                  px: isMobile ? 1.5 : 3,
                  py: isMobile ? 0.75 : 1,
                  minWidth: isMobile ? '40px' : 'auto',
                  bgcolor: '#fff',
                  color: 'var(--primary-color, #ff4d86)',
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: isMobile ? '0.75rem' : '0.875rem',
                  '&.Mui-disabled': {
                    bgcolor: 'rgba(255, 255, 255, 0.5)',
                    color: 'rgba(255, 77, 134, 0.5)',
                    cursor: 'not-allowed'
                  },
                  '&:hover': {
                    bgcolor: '#fff',
                    opacity: 0.95,
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                {isMobile ? <SendIcon fontSize="small" /> : "Send"}
              </Button>
            </Box>
          </Box>
        </Box>

        <Box sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          overflowY: isMobile ? 'auto' : 'hidden',
          overscrollBehavior: 'contain',
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
        }}>
          <Box sx={{
            p: isMobile ? 1.5 : 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
            flexShrink: 0,
            width: isMobile ? '100%' : '450px',
            height: isMobile ? 'auto' : '100%',
            minHeight: 'auto'
          }}>
            <Box sx={{
              position: 'relative',
              width: isMobile ? 'min(72vw, 260px)' : { sm: 300, md: 350 },
              height: isMobile ? 'min(72vw, 260px)' : { sm: 300, md: 350 },
              flexShrink: 0,
              background: 'white',
              borderRadius: 3,
              overflow: 'hidden',
              border: '3px solid rgba(255, 255, 255, 0.9)',
              boxShadow: `
                0 20px 40px rgba(0,0,0,0.1),
                0 0 0 1px rgba(255, 255, 255, 0.5),
                inset 0 1px 0 rgba(255, 255, 255, 0.8)
              `,
              touchAction: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <canvas
                ref={stickerCanvasRef}
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'block'
                }}
              />
            </Box>

            {!stickerImage && (
              <Box sx={{
                textAlign: 'center',
                mt: { xs: 1.25, md: 3 },
                p: { xs: 1.5, md: 4 },
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                borderRadius: 3,
                border: '2px dashed rgba(102, 126, 234, 0.3)',
                maxWidth: { xs: 280, sm: 400 },
                width: '100%',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
              }}>
                <Box sx={{
                  width: { xs: 50, md: 80 },
                  height: { xs: 50, md: 80 },
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: { xs: 1, md: 2 },
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)'
                }}>
                  <CloudUploadIcon sx={{ fontSize: { xs: 24, md: 32 }, color: 'white' }} />
                </Box>
                <Typography variant={isMobile ? "subtitle1" : "h6"} sx={{ mb: 1, fontWeight: 700, color: 'text.primary' }}>
                  No Image Selected
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: { xs: 1.5, md: 3 } }}>
                  Choose an image to start creating your sticker
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => stickerInputRef.current?.click()}
                  size={isMobile ? "small" : "large"}
                  startIcon={<CloudUploadIcon />}
                  sx={{
                    borderRadius: 2.5,
                    px: { xs: 2.5, md: 4 },
                    py: { xs: 1, md: 1.5 },
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                    fontWeight: 600,
                    '&:hover': {
                      boxShadow: '0 8px 25px rgba(102, 126, 234, 0.6)',
                      transform: 'translateY(-2px)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Upload Image
                </Button>
              </Box>
            )}
          </Box>

          <Box sx={{
            flex: isMobile ? '0 0 auto' : 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: isMobile ? 'visible' : 'hidden',
            borderTop: { xs: '1px solid rgba(0, 0, 0, 0.08)', md: 'none' },
            borderLeft: { xs: 'none', md: '1px solid rgba(0, 0, 0, 0.08)' },
            background: 'white'
          }}>
            <Box sx={{
              borderBottom: 1,
              borderColor: 'divider',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              position: isMobile ? 'sticky' : 'static',
              top: 0,
              zIndex: 2,
              flexShrink: 0
            }}>
              <Tabs
                value={mobileActiveTab}
                onChange={(e, newValue) => setMobileActiveTab(newValue)}
                variant={isMobile ? "scrollable" : "fullWidth"}
                scrollButtons={isMobile ? "auto" : undefined}
                allowScrollButtonsMobile={isMobile ? true : undefined}
                sx={{
                  '& .MuiTabs-indicator': {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    height: 3,
                    borderRadius: 2
                  },
                  '& .MuiTab-root': {
                    minHeight: 52,
                    fontSize: isMobile ? '0.7rem' : '0.75rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    color: 'text.secondary',
                    px: isMobile ? 1.5 : 2,
                    '&.Mui-selected': {
                      color: '#667eea',
                    },
                    transition: 'all 0.2s ease'
                  }
                }}
              >
                <Tab
                  icon={<TuneIcon />}
                  label="TOOLS"
                  iconPosition="start"
                  sx={{ minWidth: 0 }}
                />
                <Tab
                  icon={<TextFieldsIcon />}
                  label="TEXT"
                  iconPosition="start"
                  sx={{ minWidth: 0 }}
                />
                <Tab
                  icon={<LayersIcon />}
                  label={`LAYERS (${stickerLayers.length})`}
                  iconPosition="start"
                  sx={{ minWidth: 0 }}
                />
                <Tab
                  icon={<CropIcon fontSize="small" />}
                  label="CROP"
                  iconPosition="start"
                  sx={{ minWidth: 0 }}
                />
              </Tabs>
            </Box>

            <Box sx={{
              flex: isMobile ? '0 0 auto' : 1,
              minHeight: 0,
              overflowY: isMobile ? 'visible' : 'auto',
              background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
            }}>
              {mobileActiveTab === 0 && (
                <Box sx={{ p: isMobile ? 1.5 : 2.5 }}>
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <Box sx={{
                        width: 24,
                        height: 24,
                        borderRadius: 1,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <TuneIcon sx={{ fontSize: 14, color: 'white' }} />
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        Quick Actions
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {[
                        { icon: <NearMeIcon />, label: 'Select', value: 'select' },
                        { icon: <TextFieldsIcon />, label: 'Add Text', value: 'text' },
                        { icon: <AutoAwesomeIcon />, label: 'Elements', value: 'elements' },
                        { icon: <CropIcon fontSize="small" />, label: 'Crop', value: 'crop' },
                      ].map((tool) => (
                        <Button
                          key={tool.value}
                          variant={activeTool === tool.value || (tool.value === 'elements' && showElements) ? "contained" : "outlined"}
                          onClick={() => {
                            if (tool.value === 'text') addTextLayer();
                            else if (tool.value === 'elements') setShowElements(!showElements);
                            else if (tool.value === 'crop') setShowCropDialog(true);
                            else setActiveTool(tool.value);
                          }}
                          size="small"
                          startIcon={tool.icon}
                          sx={{
                            borderRadius: 2.5,
                            px: 2,
                            flex: 1,
                            minWidth: '120px',
                            background: activeTool === tool.value || (tool.value === 'elements' && showElements)
                              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                              : 'rgba(255, 255, 255, 0.8)',
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            '&:hover': {
                              transform: 'translateY(-1px)',
                              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                            },
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {tool.label}
                        </Button>
                      ))}
                    </Box>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <Box sx={{
                        width: 24,
                        height: 24,
                        borderRadius: 1,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <TransformIcon sx={{ fontSize: 14, color: 'white' }} />
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        Transform
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2, p: isMobile ? 1.5 : 2.5, background: 'rgba(255, 255, 255, 0.8)', borderRadius: 2.5, border: '1px solid rgba(0, 0, 0, 0.05)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Rotation
                        </Typography>
                        <Chip
                          label={`${canvasRotation}°`}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600, background: 'rgba(102, 126, 234, 0.1)' }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                        <IconButton
                          key="rotate-left-btn"
                          size="small"
                          onClick={() => setCanvasRotation(prev => prev - 90)}
                          sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            borderRadius: 2,
                            flex: 1,
                            py: 1,
                            '&:hover': {
                              transform: 'translateY(-1px)',
                              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
                            }
                          }}
                        >
                          <RotateLeftIcon />
                        </IconButton>
                        <IconButton
                          key="rotate-right-btn"
                          size="small"
                          onClick={() => setCanvasRotation(prev => prev + 90)}
                          sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            borderRadius: 2,
                            flex: 1,
                            py: 1,
                            '&:hover': {
                              transform: 'translateY(-1px)',
                              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
                            }
                          }}
                        >
                          <RotateRightIcon />
                        </IconButton>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2, p: isMobile ? 1.5 : 2.5, background: 'rgba(255, 255, 255, 0.8)', borderRadius: 2.5, border: '1px solid rgba(0, 0, 0, 0.05)' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Scale
                        </Typography>
                        <Chip
                          label={`${Math.round(canvasScale * 100)}%`}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600, background: 'rgba(102, 126, 234, 0.1)' }}
                        />
                      </Box>
                      <Slider
                        value={canvasScale}
                        onChange={(e, val) => setCanvasScale(val)}
                        min={0.5}
                        max={2.0}
                        step={0.1}
                        size="small"
                        sx={{ color: '#667eea' }}
                      />
                    </Box>
                  </Box>
                </Box>
              )}

              {mobileActiveTab === 1 && (
                <Box sx={{ p: isMobile ? 1.5 : 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Box sx={{
                      width: 24,
                      height: 24,
                      borderRadius: 1,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <TextFieldsIcon sx={{ fontSize: 14, color: 'white' }} />
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                      Text Editor
                    </Typography>
                  </Box>

                  <TextField
                    fullWidth
                    size="small"
                    label="Text Content"
                    value={editingText}
                    onChange={(e) => {
                      const newText = e.target.value;
                      setEditingText(newText);
                      setStickerLayers(prev =>
                        prev.map(l =>
                          l?.id === selectedLayerId ? { ...l, text: newText } : l
                        )
                      );
                      updateStickerCanvas();
                    }}
                    sx={{
                      mb: 2,
                      '& .MuiInputLabel-root': {
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        color: 'rgba(15, 23, 42, 0.7)',
                        backdropFilter: 'blur(4px)',
                      },
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2.5,
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.10))',
                        border: '1px solid rgba(255, 255, 255, 0.5)',
                        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.18)',
                        backdropFilter: 'blur(12px)',
                        transition: 'all 0.22s ease',
                        '& fieldset': {
                          borderColor: 'rgba(148, 163, 184, 0.5)',
                        },
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: '0 10px 26px rgba(37, 99, 235, 0.35)',
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.38), rgba(255,255,255,0.18))',
                          '& fieldset': {
                            borderColor: 'rgba(102, 126, 234, 0.9)',
                          },
                        },
                        '&.Mui-focused': {
                          boxShadow: '0 0 0 1px rgba(129, 140, 248, 0.8)',
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,255,255,0.22))',
                          '& fieldset': {
                            borderWidth: '1px',
                            borderColor: 'rgba(129, 140, 248, 1)',
                          },
                        },
                        '& input': {
                          color: '#0f172a',
                        },
                      },
                    }}
                    inputProps={{
                      style: { fontSize: '14px', fontWeight: 500 },
                    }}
                  />

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, mb: 2, display: 'block', color: 'text.primary' }}>
                      Text Style
                    </Typography>

                    <Box
                      sx={{
                        display: 'flex',
                        gap: 1.5,
                        mb: 2,
                        justifyContent: 'center',
                      }}
                    >
                      {[
                        { icon: <FormatBoldIcon fontSize="small" />, label: 'Bold', style: 'bold' },
                        { icon: <FormatItalicIcon fontSize="small" />, label: 'Italic', style: 'italic' },
                        { icon: <FormatUnderlinedIcon fontSize="small" />, label: 'Underline', style: 'underline' },
                      ].map((format) => {
                        const isActive = !!textStyles[format.style];

                        return (
                          <Button
                            key={format.style}
                            onClick={() => {
                              const newValue = !textStyles[format.style];
                              setTextStyles((prev) => ({ ...prev, [format.style]: newValue }));
                              setStickerLayers((prev) =>
                                prev.map((l) =>
                                  l?.id === selectedLayerId ? { ...l, [format.style]: newValue } : l
                                )
                              );
                              updateStickerCanvas();
                            }}
                            variant="text"
                            sx={{
                              minWidth: 0,
                              width: 38,
                              height: 38,
                              borderRadius: '50%',
                              p: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: isActive
                                ? 'linear-gradient(135deg, rgba(102,126,234,0.35), rgba(118,75,162,0.5))'
                                : 'linear-gradient(135deg, rgba(255,255,255,0.20), rgba(255,255,255,0.06))',
                              border: '1px solid rgba(255, 255, 255, 0.4)',
                              boxShadow: isActive
                                ? '0 8px 20px rgba(118, 75, 162, 0.45)'
                                : '0 4px 12px rgba(15, 23, 42, 0.18)',
                              backdropFilter: 'blur(10px)',
                              color: isActive ? '#ffffff' : '#1f2933',
                              transition: 'all 0.22s ease',
                              '&:hover': {
                                transform: 'translateY(-2px) scale(1.06)',
                                boxShadow: '0 10px 24px rgba(88, 28, 135, 0.55)',
                                background: isActive
                                  ? 'linear-gradient(135deg, rgba(102,126,234,0.6), rgba(118,75,162,0.8))'
                                  : 'linear-gradient(135deg, rgba(255,255,255,0.35), rgba(255,255,255,0.12))',
                              },
                              '& .MuiButton-startIcon': {
                                m: 0,
                              },
                            }}
                          >
                            {format.icon}
                          </Button>
                        );
                      })}
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 2,
                        alignItems: 'stretch',
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{
                          flex: 1,
                          p: 1.4,
                          borderRadius: 3,
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.26), rgba(255,255,255,0.10))',
                          border: '1px solid rgba(255,255,255,0.55)',
                          boxShadow: '0 8px 22px rgba(15,23,42,0.20)',
                          backdropFilter: 'blur(14px)',
                          transition: 'all 0.22s ease',
                          '&:hover': {
                            transform: 'translateY(-1px)',
                            boxShadow: '0 10px 26px rgba(37, 99, 235, 0.32)',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.34), rgba(255,255,255,0.16))',
                          },
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            mb: 1.2,
                            display: 'block',
                            color: 'rgba(15,23,42,0.85)',
                            fontSize: '11px',
                          }}
                        >
                          Size: {textSize}px
                        </Typography>
                        <Slider
                          value={textSize}
                          onChange={(e, newValue) => {
                            setTextSize(newValue);
                            setStickerLayers(prev =>
                              prev.map(l =>
                                l?.id === selectedLayerId ? { ...l, size: newValue } : l
                              )
                            );
                            updateStickerCanvas();
                          }}
                          min={12}
                          max={72}
                          size="small"
                          sx={{
                            width: '100%',
                            color: '#667eea',
                            '& .MuiSlider-track': {
                              border: 'none',
                            },
                            '& .MuiSlider-rail': {
                              opacity: 0.3,
                            },
                            '& .MuiSlider-thumb': {
                              width: 16,
                              height: 16,
                              background: 'linear-gradient(135deg, rgba(102,126,234,1), rgba(118,75,162,1))',
                              boxShadow: '0 3px 10px rgba(102, 126, 234, 0.55)',
                              border: '2px solid rgba(255,255,255,0.8)',
                            },
                          }}
                        />
                      </Box>

                      <Box
                        sx={{
                          flex: 1,
                          p: 1.4,
                          borderRadius: 3,
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.26), rgba(255,255,255,0.10))',
                          border: '1px solid rgba(255,255,255,0.55)',
                          boxShadow: '0 8px 22px rgba(15,23,42,0.20)',
                          backdropFilter: 'blur(14px)',
                          transition: 'all 0.22s ease',
                          '&:hover': {
                            transform: 'translateY(-1px)',
                            boxShadow: '0 10px 26px rgba(37, 99, 235, 0.32)',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.34), rgba(255,255,255,0.16))',
                          },
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            mb: 1.2,
                            display: 'block',
                            color: 'rgba(15,23,42,0.85)',
                            fontSize: '11px',
                          }}
                        >
                          Color
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                          <Box
                            sx={{
                              position: 'relative',
                              width: 44,
                              height: 44,
                              borderRadius: 2.5,
                              overflow: 'hidden',
                              border: '1px solid rgba(255,255,255,0.7)',
                              boxShadow: '0 4px 14px rgba(15,23,42,0.25)',
                              background: 'linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,255,255,0.20))',
                              backdropFilter: 'blur(10px)',
                            }}
                          >
                            <input
                              type="color"
                              value={textColor}
                              onChange={e => {
                                const newColor = e.target.value;
                                setTextColor(newColor);
                                setStickerLayers(prev =>
                                  prev.map(l =>
                                    l?.id === selectedLayerId ? { ...l, color: newColor } : l
                                  )
                                );
                                updateStickerCanvas();
                              }}
                              style={{
                                width: '100%',
                                height: '100%',
                                border: 'none',
                                borderRadius: 0,
                                cursor: 'pointer',
                                background: 'transparent',
                              }}
                            />
                          </Box>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              fontSize: '12px',
                              letterSpacing: 0.4,
                              color: 'rgba(15,23,42,0.9)',
                            }}
                          >
                            {textColor.toUpperCase()}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        mt: 1,
                        p: 1.4,
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.26), rgba(255,255,255,0.10))',
                        border: '1px solid rgba(255,255,255,0.55)',
                        boxShadow: '0 8px 22px rgba(15,23,42,0.20)',
                        backdropFilter: 'blur(14px)',
                        transition: 'all 0.22s ease',
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: '0 10px 26px rgba(37, 99, 235, 0.32)',
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.34), rgba(255,255,255,0.16))',
                        },
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          mb: 1.2,
                          display: 'block',
                          color: 'rgba(15,23,42,0.85)',
                          fontSize: '11px',
                        }}
                      >
                        Font Family
                      </Typography>

                      <Box
                        sx={{
                          position: 'relative',
                          '&::after': {
                            content: '"▼"',
                            position: 'absolute',
                            right: 14,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#667eea',
                            fontSize: '11px',
                            pointerEvents: 'none',
                            opacity: 0.9,
                          },
                        }}
                      >
                        <select
                          value={textStyles.fontFamily}
                          onChange={e => {
                            const newFont = e.target.value;
                            setTextStyles(prev => ({ ...prev, fontFamily: newFont }));
                            setStickerLayers(prev =>
                              prev.map(l =>
                                l?.id === selectedLayerId ? { ...l, fontFamily: newFont } : l
                              )
                            );
                            updateStickerCanvas();
                          }}
                          style={{
                            width: '100%',
                            padding: '10px 40px 10px 14px',
                            borderRadius: '14px',
                            border: '1px solid rgba(255,255,255,0.7)',
                            fontSize: '14px',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.55), rgba(255,255,255,0.26))',
                            fontWeight: 600,
                            color: '#0f172a',
                            appearance: 'none',
                            outline: 'none',
                            cursor: 'pointer',
                            boxShadow: '0 5px 16px rgba(15,23,42,0.25)',
                            backdropFilter: 'blur(10px)',
                          }}
                        >
                          {fonts.map(font => (
                            <option
                              key={font}
                              value={font}
                              style={{
                                fontWeight: 500,
                              }}
                            >
                              {font}
                            </option>
                          ))}
                        </select>
                      </Box>
                    </Box>
                  </Box>

                  {!selectedLayerId && (
                    <Box sx={{
                      textAlign: 'center',
                      py: 4,
                      background: 'rgba(255, 255, 255, 0.5)',
                      borderRadius: 2.5,
                      border: '2px dashed rgba(102, 126, 234, 0.3)',
                      backdropFilter: 'blur(10px)'
                    }}>
                      <TextFieldsIcon sx={{ fontSize: 40, color: 'grey.400', mb: 1 }} />
                      <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 500 }}>
                        No text layer selected
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Select a text layer or add new text to edit
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}

              {mobileActiveTab === 2 && (
                <Box sx={{ p: isMobile ? 1.5 : 2.5 }}>
                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{
                        width: 24,
                        height: 24,
                        borderRadius: 1,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <LayersIcon sx={{ fontSize: 14, color: 'white' }} />
                      </Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        Layers
                      </Typography>
                    </Box>
                    <Chip
                      label={stickerLayers.length}
                      size="small"
                      sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        fontWeight: 700
                      }}
                    />
                  </Box>

                  <Box sx={{
                    maxHeight: isMobile ? 250 : 400,
                    overflowY: 'auto',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    borderRadius: 2.5,
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)'
                  }}>
                    {stickerLayers.filter(Boolean).map((layer, index) => (
                      <Box
                        key={layer.id}
                        sx={{
                          p: 2,
                          mb: 1,
                          borderRadius: 2,
                          background: selectedLayerId === layer.id
                            ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)'
                            : 'white',
                          border: '2px solid',
                          borderColor: selectedLayerId === layer.id ? '#667eea' : 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'all 0.3s ease',
                          boxShadow: selectedLayerId === layer.id
                            ? '0 4px 20px rgba(102, 126, 234, 0.2)'
                            : '0 2px 8px rgba(0,0,0,0.05)',
                          '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
                          }
                        }}
                        onClick={() => setSelectedLayerId(layer.id)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                          <Box sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: selectedLayerId === layer.id
                              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                              : 'rgba(0, 0, 0, 0.05)',
                            color: selectedLayerId === layer.id ? 'white' : 'grey.700',
                            boxShadow: selectedLayerId === layer.id ? '0 4px 12px rgba(102, 126, 234, 0.4)' : 'none'
                          }}>
                            {layer.type === 'text' && <TextFieldsIcon fontSize="small" />}
                            {layer.type === 'emoji' && <EmojiEmotionsIcon fontSize="small" />}
                            {layer.type === 'shape' && <CropSquareIcon fontSize="small" />}
                          </Box>

                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" sx={{
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              color: selectedLayerId === layer.id ? '#667eea' : 'text.primary'
                            }}>
                              {layer.type === 'text' ? `"${layer.text}"` :
                                layer.type === 'emoji' ? `Emoji: ${layer.emoji}` :
                                  `Shape: ${layer.shape}`}
                            </Typography>
                            <Typography variant="caption" sx={{
                              fontSize: '0.7rem',
                              color: selectedLayerId === layer.id ? '#667eea' : 'text.secondary',
                              fontWeight: 500
                            }}>
                              {layer.type.charAt(0).toUpperCase() + layer.type.slice(1)} Layer
                            </Typography>
                          </Box>
                        </Box>

                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setStickerLayers(prev => (prev || []).filter(l => l && l.id !== layer.id));
                            if (selectedLayerId === layer.id) {
                              setSelectedLayerId(null);
                            }
                            updateStickerCanvas();
                          }}
                          sx={{
                            color: 'error.main',
                            background: 'rgba(244, 67, 54, 0.1)',
                            '&:hover': {
                              background: 'error.main',
                              color: 'white',
                              transform: 'scale(1.1)'
                            },
                            ml: 1,
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}
                  </Box>

                  {stickerLayers.length === 0 && (
                    <Box sx={{
                      textAlign: 'center',
                      py: 4,
                      background: 'rgba(255, 255, 255, 0.5)',
                      borderRadius: 2.5,
                      border: '2px dashed rgba(102, 126, 234, 0.3)',
                      backdropFilter: 'blur(10px)'
                    }}>
                      <LayersIcon sx={{ fontSize: 40, color: 'grey.400', mb: 1 }} />
                      <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 500 }}>
                        No layers added yet
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        Add text or elements to see them here
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}

              {mobileActiveTab === 3 && (
                <Box sx={{ p: isMobile ? 2 : 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                  <Typography variant="body2" color="textSecondary" align="center">
                    Want to crop or rotate the original image again?
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<CropIcon />}
                    onClick={() => setShowCropDialog(true)}
                    sx={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                      fontWeight: 600,
                      borderRadius: 2,
                      px: 4,
                      py: 1.2
                    }}
                  >
                    Open Crop Editor
                  </Button>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        {showElements && (
          <Box sx={{
            p: isMobile ? 1.5 : 2.5,
            borderTop: '1px solid rgba(0, 0, 0, 0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            maxHeight: { xs: '36vh', md: 200 },
            overflowY: 'auto',
            boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.05)',
            flexShrink: 0
          }}>
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{
                  width: 20,
                  height: 20,
                  borderRadius: 1,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <AutoAwesomeIcon sx={{ fontSize: 12, color: 'white' }} />
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Elements
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => setShowElements(false)}
                sx={{
                  border: '1px solid rgba(0, 0, 0, 0.1)',
                  borderRadius: 2,
                  background: 'white',
                  '&:hover': {
                    background: 'grey.50',
                    transform: 'rotate(90deg)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>

            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(auto-fill, minmax(44px, 1fr))', md: 'repeat(auto-fill, minmax(56px, 1fr))' },
              gap: { xs: 0.75, md: 1 }
            }}>
              {stickerElements.map(element => (
                <Button
                  key={element.id}
                  variant="outlined"
                  size="small"
                  onClick={() => addEmojiLayer(element.emoji)}
                  sx={{
                    borderRadius: 2.5,
                    fontSize: { xs: '1.25rem', md: '1.4rem' },
                    lineHeight: 1,
                    minWidth: 0,
                    width: '100%',
                    height: { xs: 44, md: 52 },
                    p: 0,
                    touchAction: 'manipulation',
                    WebkitTapHighlightColor: 'transparent',
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    background: 'rgba(255, 255, 255, 0.8)',
                    '&:hover': {
                      background: 'white',
                      transform: 'scale(1.1)',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                    },
                    transition: 'all 0.2s ease'
                  }}
                >
                  {element.emoji}
                </Button>
              ))}
            </Box>
          </Box>
        )}

        <input
          type="file"
          ref={stickerInputRef}
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleStickerImageSelect}
        />
      </Dialog>

      <Crop
        open={showCropDialog}
        onClose={() => setShowCropDialog(false)}
        imageSrc={originalStickerImage}
        onCropComplete={handleCropComplete}
      />
    </>
  );
});

export default StickerDialog;