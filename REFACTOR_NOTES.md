# Refactor Notes: ChatPage.js Modularization

> **Note**: In accordance with the refactoring guidelines, no behavior, logic, or bug fixes were applied during the extraction. All code was moved with 1:1 fidelity. This document catalogs code duplications, possible bugs, and unused variables identified during the refactoring process.

---

## 1. Duplicated Code Found

1. **Social Link Filter Patterns (`domainPattern` & `platformPattern`)**:
   - The regular expressions checking for social media URLs (`domainPattern` and `platformPattern`) were duplicated across multiple components and message validators in `ChatPage.js` and other files.
   - Identified in `src/pages/ChatPage/utils/socialFilter.js`.

2. **Reply Marker Extraction & Formatting**:
   - `REPLY_MARKER_START` (`«««REPLY::`) and `REPLY_MARKER_END` (`»»»`) parsing logic was repeated in message formatting and preview generation.
   - Centralized into `constants/replyMarkers.js` and `utils/replyMarkers.js`.

3. **Game Type Constants & Game Titles**:
   - `CHALLENGE_GAME_TYPES` and `GAME_TITLES` map existed as ad-hoc string comparisons in message renderers and handlers.
   - Centralized into `constants/challengeGames.js` and `constants/gameTitles.js`.

4. **Storage Operations**:
   - `localStorage` message loading and saving (`loadMessagesFromStorage`, `saveMessagesToStorage`) with fallback parsing logic was scattered in multiple lifecycle handlers.
   - Centralized into `utils/storage.js`.

5. **Date and Time Formatting**:
   - Functions like `formatDate`, `formatTime`, `formatLastSeen`, `formatDuration`, and expiry calculations (`isMessageExpired`, `getTimeUntilExpiry`) were implemented repeatedly across message bubbles and list headers.
   - Centralized into `utils/timeFormat.js`.

---

## 2. Possible Bugs Noticed (Left As-Is)

1. **Typo in Domain Filter Regex**:
   - In `socialFilter.js`:
     - Pattern matches `facbook` instead of `facebook`.
     - Pattern matches `threat` instead of `threads`.
     - Left exactly as original per refactoring rules.

2. **Regex Escapes in `jerryFallback.js`**:
   - `Line 16`: Unnecessary escape characters `\+`, `\*`, `\/` in math expression regexes inside `getFallbackReplies()`.

3. **Missing React Hook Dependencies (`react-hooks/exhaustive-deps`)**:
   - In `src/pages/ChatPage/index.js`:
     - Multiple `useEffect` hooks have missing dependencies (e.g. `openChatNormally`, `handleSendMessage`, `socket`, `messagesContainerRef`, etc.).

4. **Misspelled Project Filenames**:
   - `src/MessgeFormat.js`: Spelled `MessgeFormat` instead of `MessageFormat` (imported as `./MessgeFormat`).
   - `src/assets/reciver.mp3`: Spelled `reciver` instead of `receiver`.

5. **Missing Webpack Polyfill for `crypto`**:
   - `jeep-sqlite` requires the Node.js core module `crypto`. Webpack 5 fails to resolve it automatically for browser builds (`resolve.fallback: { "crypto": false }` or polyfill is recommended).

6. **Long Press Conflict**:
   - In `MessageBubble.jsx`, touch swipe and long press timers run simultaneously; if swipe distance is small, context menu triggers while moving.

---

## 3. Unused Variables & Handlers in `src/pages/ChatPage/index.js`

During the build analysis, the following variables and handlers were found declared/assigned in `ChatPage` but never utilized:

- `handleSaveImage` (line ~4346)
- `handleDeleteImage` (line ~4363)
- `handleImageClick` (line ~4381)
- `compressImage` (line ~4419)
- `handleFileSelected` (line ~4586)
- `inputBarHeight` (line ~5431)
- `topAppBarHeight` (line ~5432)
- `bottomNavHeight` (line ~5433)
- MUI Icon/Component imports in `index.js` that are now encapsulated within child modules (e.g., `List`, `ListItem`, `ListItemButton`, `ListItemAvatar`, `ListItemText`, `BottomNavigation`, `BottomNavigationAction`, `InputAdornment`, `Grid`).

---

## 4. Final Directory Structure

```
src/
├── ChatPage.js                                  ← Re-export of ./pages/ChatPage
└── pages/
    └── ChatPage/
        ├── index.js                             ← ChatPage main orchestrator
        ├── constants/
        │   ├── challengeGames.js
        │   ├── gameTitles.js
        │   └── replyMarkers.js
        ├── utils/
        │   ├── fileHelpers.js
        │   ├── replyMarkers.js
        │   ├── socialFilter.js
        │   ├── storage.js
        │   └── timeFormat.js
        ├── icons/
        │   └── SidebarIcons.jsx
        ├── festive/
        │   └── ChristmasDecor.jsx
        ├── services/
        │   ├── jerryBotApi.js
        │   └── jerryFallback.js
        ├── components/
        │   ├── AttachMenu.jsx
        │   ├── CameraDialog.jsx
        │   ├── DocumentOpenDialog.jsx
        │   ├── DocumentPreviewDialog.jsx
        │   ├── EditMessageDialog.jsx
        │   ├── FullScreenImageViewer.jsx
        │   ├── GameBall.jsx
        │   ├── GestureOverlay.jsx
        │   ├── ImagePreviewDialog.jsx
        │   ├── JerryBubble.jsx
        │   ├── JerryPanel.jsx
        │   ├── MessageBubble.jsx
        │   ├── MessageInputBar.jsx
        │   ├── MessageMenu.jsx
        │   ├── NotifBanner.jsx
        │   ├── QuickProfileDialog.jsx
        │   ├── SignOutDialog.jsx
        │   ├── SlideToAnswer.jsx
        │   └── UnblockDialog.jsx
        └── calls/
            ├── ActiveCallDialog.jsx
            ├── BusyCallDialog.jsx
            ├── CallControls.jsx
            ├── IncomingCallDialog.jsx
            ├── MinimizedCallBanner.jsx
            └── OutgoingCallDialog.jsx
```
