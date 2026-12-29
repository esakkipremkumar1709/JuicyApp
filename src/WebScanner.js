import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    CircularProgress,
    useMediaQuery,
    Dialog,
    DialogContent,
    Fade
} from '@mui/material';
import {
    QrCodeScanner as QrCodeScannerIcon,
    Refresh as RefreshIcon,
    Smartphone as PhoneIcon,
    Lock as LockIcon,
    Link as LinkIcon,
    ErrorOutline as ErrorIcon,
    Menu as MenuIcon,
    Close as CloseIcon,
    AcUnit as SnowflakeIcon,
    Favorite as FavoriteIcon
} from '@mui/icons-material';
import '@fontsource/pacifico';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useSocket } from './context/socketContext';
import API_BASE_URL from './config/apiConfig';
import logojuicy2 from './logo/new juicy.png';
import xmasSnowFalling from './X-mas/1.gif';
import xmasMusic from './assets/xmass.mp3';
import {
    CornerHolidayDecor,
    Metallic2027Hero,
    JerryHolidayScene
} from './components/WebScannerHolidayArt';

const NAV_FEATURES = [
    { id: 'feature-1', icon: '💬', label: 'Message + Reaction', bg: '#fce7f3', color: '#db2777' },
    { id: 'feature-2', icon: '📞', label: 'Voice & Video Call', bg: '#ffe4e6', color: '#e11d48' },
    { id: 'feature-4', icon: '🌸', label: 'Daily Mood Share', bg: '#fae8ff', color: '#c026d3' },
    { id: 'feature-5', icon: '✨', label: 'Interactive Gestures', bg: '#f3e8ff', color: '#9333ea' },
    { id: 'feature-6', icon: '🧸', label: 'Stickers & Memes', bg: '#fce7f3', color: '#ec4899' },
    { id: 'feature-7', icon: '🎮', label: 'In-Call Party Games', bg: '#e0e7ff', color: '#4f46e5' },
    { id: 'feature-8', icon: '🤖', label: 'Jerry Bot AI', bg: '#ffe4e6', color: '#e11d48' },
    { id: 'feature-9', icon: '🌈', label: 'Themes & Wallpapers', bg: '#f3e8ff', color: '#9333ea' },
    { id: 'feature-10', icon: '🌍', label: 'Connect to People', bg: '#ffedd5', color: '#ea580c' },
];

// QR auto-refresh: new QR is generated this many ms after the previous one.
// Keep this a little LOWER than the backend QR expiry time.
const QR_REFRESH_MS = 25 * 1000;

const createSessionId = () =>
    `juicy-web-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

const qrImageUrl = (data) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=H&color=1d2c6b&bgcolor=ffffff&data=${encodeURIComponent(data)}`;

const postInitQR = async (sid) => {
    try {
        const res = await fetch(`${API_BASE_URL}/api/link-device/init-qr`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId: sid })
        });
        return res.ok;
    } catch (err) {
        console.error('Error initializing QR session:', err);
        return false;
    }
};

// Preload the next QR image so the swap is seamless (no flicker)
const preloadImage = (url, timeoutMs = 3000) =>
    new Promise((resolve) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve;
        img.src = url;
        setTimeout(resolve, timeoutMs);
    });

export default function WebScanner() {
    const navigate = useNavigate();
    const socket = useSocket();
    const isMobile = useMediaQuery('(max-width: 1024px)');
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [showXmasDecor, setShowXmasDecor] = useState(true);
    const audioRef = useRef(null);

    // Auto-play background Christmas music on mount (loops forever)
    useEffect(() => {
        const audio = new Audio(xmasMusic);
        audio.loop = true;
        audio.volume = 0.35;
        audioRef.current = audio;

        const playAudio = () => {
            audio.play().catch(() => {
                // Browser blocked autoplay — play on first user interaction
                const resume = () => {
                    audio.play().catch(() => { });
                    window.removeEventListener('click', resume);
                    window.removeEventListener('keydown', resume);
                    window.removeEventListener('touchstart', resume);
                };
                window.addEventListener('click', resume, { once: true });
                window.addEventListener('keydown', resume, { once: true });
                window.addEventListener('touchstart', resume, { once: true });
            });
        };

        playAudio();

        return () => {
            audio.pause();
            audio.src = '';
        };
    }, []);

    // SPA Route & Anchor State
    const [activeTab, setActiveTab] = useState(() => {
        const hash = (typeof window !== 'undefined' ? window.location.hash : '') || '';
        if (hash.includes('features')) return 'features';
        if (hash.includes('help')) return 'help';
        if (hash.includes('home')) return 'home';
        return 'scanner';
    });
    const [currentAnchor, setCurrentAnchor] = useState(() => {
        const hash = (typeof window !== 'undefined' ? window.location.hash : '') || '';
        if (hash.includes('#feature-')) return 'feature-' + hash.split('#feature-')[1];
        return '';
    });

    useEffect(() => {
        const handleRouteSync = () => {
            const hash = (window.location.hash || '').toLowerCase();
            let anchor = '';
            if (hash.includes('#feature-')) {
                anchor = 'feature-' + hash.split('#feature-')[1];
            }
            if (hash.includes('features')) {
                setActiveTab('features');
                setCurrentAnchor(anchor);
            } else if (hash.includes('help')) {
                setActiveTab('help');
                setCurrentAnchor('');
            } else if (hash.includes('home')) {
                setActiveTab('home');
                setCurrentAnchor('');
            } else if (hash.includes('scanner') || hash.includes('signin')) {
                setActiveTab('scanner');
                setCurrentAnchor('');
            }
        };

        const handlePostMessage = (e) => {
            if (e.data && e.data.type === 'JUICY_NAVIGATE') {
                if (e.data.route) {
                    setActiveTab(e.data.route);
                    const anchor = e.data.anchor || '';
                    setCurrentAnchor(anchor);
                    const newHash = anchor ? `#/${e.data.route}#${anchor}` : `#/${e.data.route}`;
                    try {
                        window.history.pushState(null, '', newHash);
                    } catch (err) {
                        window.location.hash = newHash;
                    }
                }
            }
        };

        window.addEventListener('hashchange', handleRouteSync);
        window.addEventListener('popstate', handleRouteSync);
        window.addEventListener('message', handlePostMessage);

        return () => {
            window.removeEventListener('hashchange', handleRouteSync);
            window.removeEventListener('popstate', handleRouteSync);
            window.removeEventListener('message', handlePostMessage);
        };
    }, []);

    const handleNavClick = (tab, e, anchor = '') => {
        if (e) e.preventDefault();
        setMobileNavOpen(false);

        // scanner tab stays in-page (QR login)
        if (tab === 'scanner') {
            setActiveTab('scanner');
            return;
        }

        // Navigate in the same tab (replace current URL)
        window.location.href = getPageSrc(tab, anchor);
    };

    const WEB_BASE = 'https://web.juicyapp.in';

    const getPageSrc = (tab, anchor = '') => {
        const fileMap = {
            home: 'index.html',
            features: 'Features.html',
            help: 'Help.html'
        };
        const fname = fileMap[tab] || 'index.html';
        const anchorPart = anchor ? `#${anchor}` : '';
        return `${WEB_BASE}/${fname}${anchorPart}`;
    };

    // QR session (a NEW sessionId is generated on every auto-refresh)
    const [sessionId, setSessionId] = useState(createSessionId);
    const sessionIdRef = useRef(sessionId);
    sessionIdRef.current = sessionId;

    const [qrCodeValid, setQrCodeValid] = useState(true);
    const qrCreatedAtRef = useRef(Date.now());
    const qrRefreshingRef = useRef(false);
    const qrRetryRef = useRef(0);
    const mountedRef = useRef(true);
    const linkedRef = useRef(false);
    const pauseRefreshRef = useRef(false);
    const [isSimulatingScan, setIsSimulatingScan] = useState(false);

    // 5-digit code entry state (Typed on Desktop)
    const [digits, setDigits] = useState(['', '', '', '', '']);
    const [submittingCode, setSubmittingCode] = useState(false);
    const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
    const [invalidCodeOpen, setInvalidCodeOpen] = useState(false);

    // Don't swap the session while a 5-digit link is being confirmed on the phone
    pauseRefreshRef.current = submittingCode || awaitingConfirmation;

    const digitRefs = [
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null)
    ];

    const handleCloseInvalidDialog = () => {
        setInvalidCodeOpen(false);
        setDigits(['', '', '', '', '']);
        setTimeout(() => {
            if (digitRefs[0]?.current) {
                digitRefs[0].current.focus();
            }
        }, 100);
    };

    // Register the first QR session on mount
    useEffect(() => {
        mountedRef.current = true;
        (async () => {
            const ok = await postInitQR(sessionIdRef.current);
            if (!ok && mountedRef.current) setQrCodeValid(false);
        })();
        return () => {
            mountedRef.current = false;
        };
    }, []);

    // Connect to socket and join room
    useEffect(() => {
        if (socket && sessionId) {
            socket.emit('join_qr_room', { sessionId });

            // Handler for both QR scan and 5-digit code linking
            const handleLinked = (data) => {
                linkedRef.current = true;
                localStorage.setItem('userId', data.userId);
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                localStorage.setItem('profileImage', data.profileImage || '');
                toast.success('Device linked successfully! 🎉');
                setAwaitingConfirmation(false);
                setTimeout(() => {
                    navigate('/chat');
                }, 800);
            };

            // qr_linked: fires after QR scan OR after mobile confirms 5-digit code
            socket.on('qr_linked', handleLinked);
            // code_linked: some backends emit this separately for code-based flow
            socket.on('code_linked', handleLinked);

            socket.on('link_rejected', (data) => {
                toast.error(data.message || 'Link request was rejected by phone.');
                setDigits(['', '', '', '', '']);
                setAwaitingConfirmation(false);
            });
        }

        return () => {
            if (socket) {
                socket.off('qr_linked');
                socket.off('code_linked');
                socket.off('link_rejected');
            }
        };
    }, [socket, sessionId, navigate]);

    // Creates a fresh QR session. Old QR stays visible until the new one is ready.
    const refreshQR = useCallback(async ({ manual = false } = {}) => {
        if (qrRefreshingRef.current) return false;
        qrRefreshingRef.current = true;
        if (manual) qrRetryRef.current = 0;

        const newId = createSessionId();
        try {
            const ok = await postInitQR(newId);
            if (!ok) throw new Error('init-qr failed');
            await preloadImage(qrImageUrl(newId));
            if (!mountedRef.current) return false;

            qrCreatedAtRef.current = Date.now();
            qrRetryRef.current = 0;
            setSessionId(newId);
            setQrCodeValid(true);
            return true;
        } catch (err) {
            console.error('QR refresh failed:', err);
            if (!mountedRef.current) return false;
            if (manual) toast.error('Failed to refresh QR Code');
            qrRetryRef.current += 1;
            if (qrRetryRef.current >= 3) {
                // give up auto-retrying -> show the manual "Refresh Code" overlay
                setQrCodeValid(false);
            } else {
                // retry again in ~4s
                qrCreatedAtRef.current = Date.now() - QR_REFRESH_MS + 4000;
            }
            return false;
        } finally {
            qrRefreshingRef.current = false;
        }
    }, []);

    // Auto-refresh ticker (silent). Pauses while tab is hidden / link in progress.
    useEffect(() => {
        if (!qrCodeValid) return undefined;

        const tick = () => {
            if (document.hidden || linkedRef.current || pauseRefreshRef.current) return;
            if (Date.now() - qrCreatedAtRef.current >= QR_REFRESH_MS) {
                refreshQR();
            }
        };

        const interval = setInterval(tick, 1000);
        document.addEventListener('visibilitychange', tick); // refresh instantly when user comes back
        return () => {
            clearInterval(interval);
            document.removeEventListener('visibilitychange', tick);
        };
    }, [qrCodeValid, refreshQR]);

    // Manual refresh (only shown if auto-refresh keeps failing)
    const handleReloadQR = async () => {
        const ok = await refreshQR({ manual: true });
        if (ok) toast.success('QR Code refreshed!');
    };

    // Submit the typed 5 digits to backend
    const handleSubmitCode = async (digitsArray) => {
        const fullCode = digitsArray.join('');
        if (fullCode.length < 5) return;

        setSubmittingCode(true);
        toast.loading('Submitting code...', { id: 'code-toast' });

        try {
            const userAgent = window.navigator.userAgent;
            const isMac = userAgent.includes('Mac');
            const isWin = userAgent.includes('Win');
            const browser = userAgent.includes('Chrome') ? 'Chrome' : userAgent.includes('Safari') ? 'Safari' : 'Web App';

            const response = await fetch(`${API_BASE_URL}/api/link-device/submit-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code: fullCode,
                    sessionId,
                    browserName: browser,
                    deviceName: isWin ? 'Windows PC' : isMac ? 'MacBook' : 'PC',
                    osName: isWin ? 'Windows' : isMac ? 'macOS' : 'Linux',
                    ipAddress: '127.0.0.1'
                })
            });

            const result = await response.json();
            if (response.ok) {
                // If the backend directly returns auth tokens (no phone confirmation needed)
                if (result.token && result.userId) {
                    linkedRef.current = true;
                    localStorage.setItem('userId', result.userId);
                    localStorage.setItem('token', result.token);
                    localStorage.setItem('username', result.username || '');
                    localStorage.setItem('profileImage', result.profileImage || '');
                    toast.success('Device linked successfully! 🎉', { id: 'code-toast' });
                    setTimeout(() => {
                        navigate('/chat');
                    }, 800);
                } else {
                    // Backend will emit socket event (qr_linked / code_linked) after mobile confirms
                    toast.success('Code accepted! Awaiting confirmation on your phone...', { id: 'code-toast' });
                    setAwaitingConfirmation(true);
                }
            } else {
                toast.dismiss('code-toast');
                setInvalidCodeOpen(true);
                setDigits(['', '', '', '', '']);
            }
        } catch (err) {
            console.error(err);
            toast.error('Connection error. Failed to submit code.', { id: 'code-toast' });
            setDigits(['', '', '', '', '']);
        } finally {
            setSubmittingCode(false);
        }
    };

    const handleDigitChange = (index, value) => {
        if (value && !/^\d$/.test(value)) return;

        const newDigits = [...digits];
        newDigits[index] = value;
        setDigits(newDigits);

        if (value && index < 4) {
            digitRefs[index + 1].current.focus();
        }

        // When 5th digit is filled, auto-submit
        if (value && index === 4) {
            handleSubmitCode(newDigits);
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !digits[index] && index > 0) {
            digitRefs[index - 1].current.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').trim();
        if (/^\d{5}$/.test(pasteData)) {
            const codeDigits = pasteData.split('');
            setDigits(codeDigits);
            handleSubmitCode(codeDigits);
        }
    };

    // Simulate mobile device scanning the QR code for testing
    const handleSimulateScan = async () => {
        if (!qrCodeValid) {
            toast.error('QR code has expired. Please refresh first.');
            return;
        }

        setIsSimulatingScan(true);
        toast.loading('Simulating scan from phone...', { id: 'sim-scan-toast' });

        try {
            // Direct confirm emulation for scanning QR
            const response = await fetch(`${API_BASE_URL}/api/link-device/confirm`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token') || 'demo-token'}`
                },
                body: JSON.stringify({
                    sessionId,
                    confirm: true,
                    browserName: 'Chrome (Simulated)',
                    deviceName: 'Windows PC',
                    osName: 'Windows 11',
                    ipAddress: '127.0.0.1'
                })
            });

            await response.json();
            if (!response.ok) {
                // Fallback: If not logged in, trigger mock login
                console.warn('Confirm API failed. Emulating intern socket room login.');
                setTimeout(() => {
                    if (socket) {
                        socket.emit('join_qr_room', { sessionId });
                        setTimeout(() => {
                            const mockUser = {
                                userId: 'demo-web-user',
                                token: 'demo-web-token-12345',
                                username: 'juicyDesktopWeb',
                                profileImage: ''
                            };
                            localStorage.setItem('userId', mockUser.userId);
                            localStorage.setItem('token', mockUser.token);
                            localStorage.setItem('username', mockUser.username);
                            localStorage.setItem('profileImage', mockUser.profileImage);
                            toast.success('Logged in successfully! 🎉', { id: 'sim-scan-toast' });
                            navigate('/chat');
                        }, 1000);
                    }
                }, 500);
            } else {
                toast.dismiss('sim-scan-toast');
            }
        } catch (err) {
            console.error(err);
            toast.error('Simulation error', { id: 'sim-scan-toast' });
        } finally {
            setIsSimulatingScan(false);
        }
    };

    return (
        <Box sx={{
            minHeight: '100dvh',
            width: '100%',
            position: 'relative',
            fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
            overflowX: 'hidden',
            overflowY: 'auto',
            WebkitOverflowScrolling: 'touch',
            background: 'radial-gradient(ellipse 65% 58% at 50% 48%, rgba(244, 248, 255, 0.94) 0%, rgba(216, 228, 252, 0.85) 48%, rgba(186, 206, 246, 0.95) 100%), linear-gradient(135deg, #c7d8fa 0%, #eef3ff 35%, #bdd0f6 72%, #b0c6f4 100%)',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: { xs: 2.5, md: 2 },
        }}>
            {/* ── FIGMA HOLIDAY THEME STYLES ── */}
            <style>{`
                @keyframes mobileNavFadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .juicy-figma-navbar {
                    backdrop-filter: blur(22px);
                    -webkit-backdrop-filter: blur(22px);
                    background: rgba(255, 255, 255, 0.94);
                    border: 1.5px solid rgba(255, 255, 255, 0.98);
                    border-radius: 9999px;
                    box-shadow: 0 12px 34px rgba(30, 58, 138, 0.14), 0 3px 10px rgba(0, 0, 0, 0.04);
                    transition: all 0.25s ease;
                }
                .juicy-logo-img {
                    height: 30px;
                    width: auto;
                    object-fit: contain;
                    display: block;
                }
                @media (min-width: 640px) {
                    .juicy-logo-img { height: 34px; }
                }
                .juicy-nav-link {
                    position: relative;
                    color: #172554;
                    font-weight: 700;
                    font-size: 0.88rem;
                    text-decoration: none;
                    padding: 6px 4px;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    cursor: pointer;
                    transition: color 0.2s ease;
                    white-space: nowrap;
                }
                .juicy-nav-link:hover {
                    color: #1d4ed8;
                }
                .juicy-nav-link-active {
                    color: #172554;
                }
                .juicy-nav-link-active::after {
                    content: '';
                    position: absolute;
                    left: 2px;
                    right: 2px;
                    bottom: 0;
                    height: 2.5px;
                    border-radius: 9999px;
                    background: linear-gradient(90deg, #1e3a8a, #3b82f6);
                }
                .juicy-features-group {
                    position: relative;
                }
                .juicy-features-dropdown {
                    position: absolute;
                    left: 50%;
                    transform: translateX(-50%) translateY(8px);
                    top: 100%;
                    padding-top: 12px;
                    width: 265px;
                    opacity: 0;
                    visibility: hidden;
                    pointer-events: none;
                    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                    z-index: 120;
                }
                .juicy-features-group:hover .juicy-features-dropdown,
                .juicy-features-dropdown:hover {
                    opacity: 1;
                    visibility: visible;
                    pointer-events: auto;
                    transform: translateX(-50%) translateY(0);
                }
                .juicy-dropdown-item:hover {
                    background-color: #eef3fe !important;
                    color: #1e3a8a !important;
                    transform: translateX(4px);
                }
                .juicy-gplay-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    padding: 7px 14px;
                    border-radius: 9999px;
                    background: linear-gradient(180deg, #f4f8ff 0%, #dce8fd 100%);
                    border: 1px solid rgba(59, 130, 246, 0.35);
                    color: #172554;
                    font-size: 0.78rem;
                    font-weight: 700;
                    text-decoration: none;
                    white-space: nowrap;
                    transition: all 0.2s ease;
                }
                .juicy-gplay-pill:hover {
                    background: #ffffff;
                    border-color: rgba(30, 58, 138, 0.45);
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(30, 58, 138, 0.16);
                }
                .juicy-signin-pill {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 8px 20px;
                    border-radius: 9999px;
                    background: linear-gradient(135deg, #1e3a8a 0%, #0f1b4c 100%);
                    color: #ffffff;
                    font-size: 0.82rem;
                    font-weight: 700;
                    text-decoration: none;
                    white-space: nowrap;
                    cursor: pointer;
                    box-shadow: 0 6px 16px rgba(23, 37, 84, 0.3);
                    transition: all 0.2s ease;
                }
                .juicy-signin-pill:hover {
                    transform: translateY(-1px);
                    box-shadow: 0 8px 22px rgba(23, 37, 84, 0.42);
                }
            `}</style>

            {/* ── SOFT CENTER LUMINOUS BACKLIGHT ── */}
            <Box
                aria-hidden="true"
                sx={{
                    position: 'fixed',
                    top: '48%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: { xs: 340, sm: 560, lg: 740 },
                    height: { xs: 340, sm: 520, lg: 640 },
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.72) 0%, rgba(191,219,254,0.38) 55%, transparent 75%)',
                    filter: 'blur(36px)',
                    pointerEvents: 'none',
                    zIndex: 0,
                }}
            />

            {/* ── HOLIDAY CORNER CLUSTERS & SUBTLE SNOWFALL ── */}
            {showXmasDecor && (
                <>
                    <Box
                        aria-hidden="true"
                        sx={{
                            position: 'fixed',
                            inset: 0,
                            width: '100vw',
                            height: '100vh',
                            pointerEvents: 'none',
                            zIndex: 1,
                            overflow: 'hidden',
                            opacity: 0.24,
                            mixBlendMode: 'screen',
                        }}
                    >
                        <img
                            src={xmasSnowFalling}
                            alt=""
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                    </Box>
                    <CornerHolidayDecor />
                </>
            )}

            {/* ── TOP FLOATING WHITE CAPSULE NAVBAR ── */}
            <Box
                component="header"
                sx={{
                    position: 'sticky',
                    top: { xs: 10, sm: 16 },
                    zIndex: 50,
                    width: '100%',
                    maxWidth: 1120,
                    px: { xs: 1.5, sm: 3 },
                    mt: { xs: 1.5, sm: 2.2 },
                    mb: { xs: 1.5, md: 1 },
                    boxSizing: 'border-box',
                    flexShrink: 0,
                }}
            >
                <nav
                    className="juicy-figma-navbar"
                    style={{
                        width: '100%',
                        padding: isMobile ? '8px 14px' : '9px 14px 9px 24px',
                        boxSizing: 'border-box',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                        {/* Left: Juicy Logo (unchanged) + Nav Links + Holiday Edition Pill */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, md: 3 } }}>
                            <a
                                href="#/home"
                                onClick={(e) => handleNavClick('home', e)}
                                style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}
                            >
                                <img src={logojuicy2} alt="Juicy Logo" className="juicy-logo-img" />
                            </a>

                            {/* Desktop Links */}
                            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2.8 }}>
                                <a
                                    href="#/home"
                                    id="nav-home"
                                    onClick={(e) => handleNavClick('home', e)}
                                    className={`juicy-nav-link ${activeTab === 'home' || activeTab === 'scanner' ? 'juicy-nav-link-active' : ''}`}
                                >
                                    Home
                                </a>

                                <div className="juicy-features-group">
                                    <a
                                        href="#/features"
                                        id="nav-features"
                                        onClick={(e) => handleNavClick('features', e)}
                                        className={`juicy-nav-link ${activeTab === 'features' ? 'juicy-nav-link-active' : ''}`}
                                    >
                                        <span>Features</span>
                                    </a>

                                    {/* Features Dropdown */}
                                    <div className="juicy-features-dropdown">
                                        <div style={{
                                            background: '#ffffff',
                                            border: '1.5px solid rgba(191, 219, 254, 0.95)',
                                            borderRadius: '20px',
                                            padding: '8px',
                                            boxShadow: '0 20px 50px rgba(30, 58, 138, 0.2), 0 8px 20px rgba(0,0,0,0.08)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: '2px',
                                        }}>
                                            {NAV_FEATURES.map((feat) => (
                                                <a
                                                    key={feat.id}
                                                    href={`#/${feat.id}`}
                                                    onClick={(e) => handleNavClick('features', e, feat.id)}
                                                    className="juicy-dropdown-item"
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        padding: '7px 12px',
                                                        borderRadius: '12px',
                                                        fontSize: '0.8rem',
                                                        fontWeight: 700,
                                                        color: '#172554',
                                                        textDecoration: 'none',
                                                        transition: 'all 0.2s ease',
                                                    }}
                                                >
                                                    <span style={{
                                                        width: 26, height: 26, borderRadius: '8px',
                                                        backgroundColor: feat.bg,
                                                        color: feat.color,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '0.75rem', flexShrink: 0
                                                    }}>
                                                        {feat.icon}
                                                    </span>
                                                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                        {feat.label}
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <a
                                    href="#/help"
                                    id="nav-help"
                                    onClick={(e) => handleNavClick('help', e)}
                                    className={`juicy-nav-link ${activeTab === 'help' ? 'juicy-nav-link-active' : ''}`}
                                >
                                    Help
                                </a>

                                {showXmasDecor && (
                                    <Box
                                        sx={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 0.7,
                                            px: 1.7,
                                            py: 0.6,
                                            borderRadius: '9999px',
                                            background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 100%)',
                                            boxShadow: '0 4px 14px rgba(30, 58, 138, 0.32)',
                                            color: '#ffffff',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        <SnowflakeIcon sx={{ fontSize: 15, color: '#ffffff' }} />
                                    </Box>
                                )}
                            </Box>
                        </Box>

                        {/* Right: Encrypted label, Google Play, Sign in */}
                        <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: { sm: 1.2, lg: 2 } }}>
                            <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.6, color: '#172554' }}>
                                <LockIcon sx={{ fontSize: 14, color: '#172554' }} />
                                <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: '#172554', whiteSpace: 'nowrap' }}>
                                    End-to-end encrypted
                                </Typography>
                            </Box>

                            <a
                                href="https://play.google.com/store/apps/details?id=com.juicychat.app"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="juicy-gplay-pill"
                            >
                                <svg viewBox="0 0 466 512" style={{ width: 14, height: 14, flexShrink: 0 }}>
                                    <path fill="#EA4335" d="M199.9 237.8 1.4 470.17c7.22 24.57 30.16 41.81 55.8 41.81 11.16 0 20.93-2.79 29.3-8.37l244.16-139.46L199.9 237.8z" />
                                    <path fill="#FBBC04" d="m433.91 205.1-104.65-60-111.61 110.22 113.01 108.83 104.64-58.6c18.14-9.77 30.7-29.3 30.7-50.23-1.4-20.93-13.95-40.46-32.09-50.22z" />
                                    <path fill="#34A853" d="M199.42 273.45 329.27 145.1 87.9 8.37C79.53 2.79 68.36 0 57.2 0 30.7 0 6.98 18.14 1.4 41.86l198.02 231.59z" />
                                    <path fill="#4285F4" d="M1.39 41.86C0 46.04 0 51.63 0 57.2v397.64c0 5.57 0 9.76 1.4 15.34l216.27-214.86L1.39 41.86z" />
                                </svg>
                                <span>Google Play</span>
                            </a>

                            <a
                                href="#/scanner"
                                onClick={(e) => handleNavClick('scanner', e)}
                                className="juicy-signin-pill"
                            >
                                Sign in
                            </a>
                        </Box>

                        {/* Mobile Hamburger */}
                        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center' }}>
                            <button
                                type="button"
                                onClick={() => setMobileNavOpen((prev) => !prev)}
                                aria-label="Toggle navigation menu"
                                style={{
                                    padding: '7px',
                                    borderRadius: '9999px',
                                    background: '#eef3fe',
                                    color: '#1e3a8a',
                                    border: '1px solid #bfdbfe',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    outline: 'none',
                                }}
                            >
                                {mobileNavOpen ? <CloseIcon sx={{ fontSize: 22 }} /> : <MenuIcon sx={{ fontSize: 22 }} />}
                            </button>
                        </Box>
                    </div>
                </nav>

                {/* Mobile Dropdown Menu */}
                {mobileNavOpen && (
                    <Box sx={{
                        mt: 1.2,
                        width: '100%',
                        background: 'rgba(255, 255, 255, 0.96)',
                        backdropFilter: 'blur(20px)',
                        border: '1.5px solid #bfdbfe',
                        borderRadius: '22px',
                        p: 1.8,
                        boxShadow: '0 14px 34px rgba(30, 58, 138, 0.18)',
                        display: { xs: 'flex', md: 'none' },
                        flexDirection: 'column',
                        gap: 0.8,
                        animation: 'mobileNavFadeIn 0.22s ease-out',
                    }}>
                        {[
                            { id: 'home', label: 'Home' },
                            { id: 'features', label: 'Features' },
                            { id: 'help', label: 'Help' },
                        ].map((item) => (
                            <a
                                key={item.id}
                                href={`#/${item.id}`}
                                onClick={(e) => handleNavClick(item.id, e)}
                                style={{
                                    padding: '10px 16px',
                                    borderRadius: '14px',
                                    fontSize: '0.88rem',
                                    fontWeight: 700,
                                    color: activeTab === item.id ? '#ffffff' : '#172554',
                                    background: activeTab === item.id ? 'linear-gradient(135deg, #2563eb, #1e3a8a)' : '#eef3fe',
                                    textDecoration: 'none',
                                }}
                            >
                                {item.label}
                            </a>
                        ))}
                        <a
                            href="#/scanner"
                            onClick={(e) => handleNavClick('scanner', e)}
                            style={{
                                padding: '10px 16px',
                                borderRadius: '14px',
                                fontSize: '0.88rem',
                                fontWeight: 700,
                                color: '#ffffff',
                                background: 'linear-gradient(135deg, #1e3a8a, #0f1b4c)',
                                textDecoration: 'none',
                                textAlign: 'center',
                            }}
                        >
                            Sign in
                        </a>
                        <a
                            href="https://play.google.com/store/apps/details?id=com.juicychat.app"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="juicy-gplay-pill"
                            style={{ justifyContent: 'center', padding: '10px 16px' }}
                        >
                            <svg viewBox="0 0 466 512" style={{ width: 14, height: 14, flexShrink: 0 }}>
                                <path fill="#EA4335" d="M199.9 237.8 1.4 470.17c7.22 24.57 30.16 41.81 55.8 41.81 11.16 0 20.93-2.79 29.3-8.37l244.16-139.46L199.9 237.8z" />
                                <path fill="#FBBC04" d="m433.91 205.1-104.65-60-111.61 110.22 113.01 108.83 104.64-58.6c18.14-9.77 30.7-29.3 30.7-50.23-1.4-20.93-13.95-40.46-32.09-50.22z" />
                                <path fill="#34A853" d="M199.42 273.45 329.27 145.1 87.9 8.37C79.53 2.79 68.36 0 57.2 0 30.7 0 6.98 18.14 1.4 41.86l198.02 231.59z" />
                                <path fill="#4285F4" d="M1.39 41.86C0 46.04 0 51.63 0 57.2v397.64c0 5.57 0 9.76 1.4 15.34l216.27-214.86L1.39 41.86z" />
                            </svg>
                            <span>Google Play</span>
                        </a>
                    </Box>
                )}
            </Box>

            {/* ── MAIN 3-COLUMN FIGMA LAYOUT ── */}
            {activeTab === 'scanner' && (
                <Box sx={{
                    position: 'relative',
                    zIndex: 5,
                    width: '100%',
                    maxWidth: 1240,
                    flex: '1 0 auto',
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        md: 'repeat(2, minmax(0, 1fr))',
                        lg: 'minmax(280px, 325px) minmax(0, 1fr) minmax(280px, 325px)',
                    },
                    alignItems: 'center',
                    gap: { xs: 2.5, md: 3, lg: 3 },
                    px: { xs: 2, sm: 3.5, lg: 4 },
                    py: { xs: 1, lg: 1.5 },
                    boxSizing: 'border-box',
                }}>

                    {/* ══ LEFT: SCAN TO CONNECT CARD ══ */}
                    <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', height: { lg: '100%' }, maxHeight: { lg: 540 } }}>
                        <Box sx={{
                            background: 'linear-gradient(180deg, rgba(244, 248, 255, 0.9) 0%, rgba(220, 232, 253, 0.84) 100%)',
                            backdropFilter: 'blur(24px)',
                            WebkitBackdropFilter: 'blur(24px)',
                            border: '1.5px solid rgba(255, 255, 255, 0.92)',
                            borderRadius: '26px',
                            boxShadow: '0 22px 54px rgba(30, 58, 138, 0.14), 0 6px 18px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.95)',
                            p: { xs: 2.5, sm: 3.2 },
                            boxSizing: 'border-box',
                            width: '100%',
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                            '&:hover': {
                                transform: 'translateY(-3px)',
                                boxShadow: '0 26px 60px rgba(30, 58, 138, 0.18), 0 8px 22px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.95)',
                            },
                        }}>
                            {/* Card Header */}
                            <Box sx={{ textAlign: 'center', mb: 2 }}>
                                <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 1.2, mb: 0.7 }}>
                                    <Box sx={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: '50%',
                                        background: 'rgba(59, 130, 246, 0.16)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        <QrCodeScannerIcon sx={{ fontSize: 19, color: '#1e3a8a' }} />
                                    </Box>
                                    <Typography sx={{ fontWeight: 800, fontSize: '1.22rem', color: '#0f1b4c', letterSpacing: '-0.02em' }}>
                                        Scan to connect
                                    </Typography>
                                </Box>
                                <Typography sx={{ fontSize: '0.84rem', color: '#33417a', fontWeight: 500 }}>
                                    Point your phone at this code.
                                </Typography>
                            </Box>

                            {/* White QR Container with Centered Heart Badge */}
                            <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
                                <Box sx={{
                                    position: 'relative',
                                    width: { xs: 196, sm: 210 },
                                    height: { xs: 196, sm: 210 },
                                    borderRadius: '22px',
                                    background: '#ffffff',
                                    p: 1.8,
                                    boxSizing: 'border-box',
                                    boxShadow: '0 10px 30px rgba(30, 58, 138, 0.1), 0 2px 8px rgba(0,0,0,0.04)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <img
                                        src={qrImageUrl(sessionId)}
                                        alt="Scan to login"
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'contain',
                                            display: 'block',
                                            opacity: qrCodeValid ? 1 : 0.2,
                                            transition: 'opacity 0.3s ease',
                                            borderRadius: 6,
                                        }}
                                    />

                                    {/* Center Glossy Pink Heart Badge */}
                                    {qrCodeValid && (
                                        <Box sx={{
                                            position: 'absolute',
                                            width: 36,
                                            height: 36,
                                            borderRadius: '50%',
                                            background: '#ffffff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 8px rgba(30, 58, 138, 0.25)',
                                            pointerEvents: 'none',
                                        }}>
                                            <Box sx={{
                                                width: 28,
                                                height: 28,
                                                borderRadius: '50%',
                                                background: 'linear-gradient(145deg, #60a5fa 0%, #1e3a8a 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}>
                                                <FavoriteIcon sx={{ fontSize: 16, color: '#ffffff' }} />
                                            </Box>
                                        </Box>
                                    )}

                                    {/* Expired Overlay */}
                                    {!qrCodeValid && (
                                        <Box sx={{
                                            position: 'absolute',
                                            inset: 0,
                                            borderRadius: '22px',
                                            background: 'rgba(255,255,255,0.96)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 1.5,
                                            zIndex: 5,
                                            p: 2,
                                        }}>
                                            <Box sx={{
                                                width: 48,
                                                height: 48,
                                                borderRadius: '50%',
                                                background: 'rgba(59, 130, 246, 0.14)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}>
                                                <RefreshIcon sx={{ fontSize: 26, color: '#1e3a8a' }} />
                                            </Box>
                                            <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f1b4c', textAlign: 'center' }}>
                                                QR Code Expired
                                            </Typography>
                                            <Button
                                                variant="contained"
                                                size="small"
                                                onClick={handleReloadQR}
                                                startIcon={<RefreshIcon sx={{ fontSize: 15 }} />}
                                                sx={{
                                                    background: 'linear-gradient(135deg, #2563eb, #1e3a8a)',
                                                    color: '#fff',
                                                    fontWeight: 700,
                                                    borderRadius: '9999px',
                                                    px: 2.5,
                                                    py: 0.7,
                                                    textTransform: 'none',
                                                    fontSize: '0.8rem',
                                                    boxShadow: '0 4px 16px rgba(30, 58, 138, 0.34)',
                                                    '&:hover': { background: 'linear-gradient(135deg, #1d4ed8, #172554)' },
                                                }}
                                            >
                                                Refresh Code
                                            </Button>
                                        </Box>
                                    )}
                                </Box>
                            </Box>

                            {/* 3-Step Instructions */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.4, mt: 2, px: 0.5 }}>
                                {[
                                    { num: 1, text: 'Open Juicy on your phone' },
                                    { num: 2, text: 'Go to Profile → Linked Devices' },
                                    { num: 3, text: 'Scan this code' },
                                ].map((step, idx) => (
                                    <Fade in key={idx} timeout={400 + idx * 150}>
                                        <Box sx={{ display: 'flex', gap: 1.4, alignItems: 'center' }}>
                                            <Box sx={{
                                                width: 24,
                                                height: 24,
                                                borderRadius: '50%',
                                                background: 'linear-gradient(135deg, #3b82f6 0%, #1e3a8a 100%)',
                                                color: '#ffffff',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                fontSize: '0.72rem',
                                                fontWeight: 700,
                                                flexShrink: 0,
                                                boxShadow: '0 3px 10px rgba(30, 58, 138, 0.3)',
                                            }}>
                                                {step.num}
                                            </Box>
                                            <Typography sx={{ color: '#172554', fontSize: '0.83rem', fontWeight: 500, lineHeight: 1.4 }}>
                                                {step.text}
                                            </Typography>
                                        </Box>
                                    </Fade>
                                ))}
                            </Box>

                            {/* Subtle Register Link */}
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.6, mt: 2, pt: 1, borderTop: '1px solid rgba(30, 58, 138, 0.14)' }}>
                                <Typography sx={{ color: '#47558e', fontSize: '0.76rem' }}>
                                    Don't have an account?
                                </Typography>
                                <Typography
                                    onClick={() => navigate('/signup')}
                                    sx={{
                                        color: '#1e3a8a',
                                        fontWeight: 700,
                                        fontSize: '0.76rem',
                                        cursor: 'pointer',
                                        '&:hover': { textDecoration: 'underline' },
                                    }}
                                >
                                    Register here
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    {/* ══ CENTER: HERO AREA (2027 + JERRY SCENE + MERRY CHRISTMAS) ══ */}
                    <Box sx={{
                        minWidth: 0,
                        gridColumn: { xs: 'auto', md: '1 / -1', lg: 'auto' },
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        py: { xs: 1, lg: 0 },
                        order: { xs: -1, lg: 0 },
                    }}>
                        {/* HAPPY NEW YEAR + Metallic 2027 + Fireworks */}
                        <Metallic2027Hero />

                        {/* Hero Heading & Subtitle */}
                        <Typography sx={{
                            fontWeight: 800,
                            fontSize: { xs: '1.4rem', sm: '1.65rem', lg: 'clamp(1.45rem, 2.2vw, 1.85rem)' },
                            lineHeight: 1.2,
                            letterSpacing: '-0.02em',
                            color: '#0f1b4c',
                            mt: 0.5,
                            mb: 0.6,
                        }}>
                            Use Juicy on your computer
                        </Typography>
                        <Typography sx={{
                            fontSize: { xs: '0.84rem', sm: '0.9rem' },
                            color: '#33417a',
                            fontWeight: 500,
                            lineHeight: 1.45,
                            mb: 1,
                        }}>
                            Link your phone to keep your chats going.
                        </Typography>

                        {/* Center Character Scene: Jerry with Santa hat behind Pink Laptop & Phone */}
                        <JerryHolidayScene />

                        {/* Bottom Cursive Festive Sign-off */}
                        {showXmasDecor && (
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.2, mt: 1 }}>
                                <SnowflakeIcon sx={{ fontSize: 18, color: '#2563eb', opacity: 0.85 }} />
                                <Typography sx={{
                                    fontFamily: "'Pacifico', cursive",
                                    fontSize: { xs: '1.15rem', sm: '1.3rem' },
                                    color: '#1e3a8a',
                                    letterSpacing: '0.01em',
                                    lineHeight: 1.3,
                                }}>
                                    - Merry Christmas! -
                                </Typography>
                                <SnowflakeIcon sx={{ fontSize: 18, color: '#2563eb', opacity: 0.85 }} />
                            </Box>
                        )}
                    </Box>

                    {/* ══ RIGHT: 5-DIGIT CODE CARD ══ */}
                    <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', height: { lg: '100%' }, maxHeight: { lg: 540 } }}>
                        <Box sx={{
                            background: 'linear-gradient(180deg, rgba(244, 248, 255, 0.9) 0%, rgba(220, 232, 253, 0.84) 100%)',
                            backdropFilter: 'blur(24px)',
                            WebkitBackdropFilter: 'blur(24px)',
                            border: '1.5px solid rgba(255, 255, 255, 0.92)',
                            borderRadius: '26px',
                            boxShadow: '0 22px 54px rgba(30, 58, 138, 0.14), 0 6px 18px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.95)',
                            p: { xs: 2.5, sm: 3.2 },
                            boxSizing: 'border-box',
                            width: '100%',
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                            '&:hover': {
                                transform: 'translateY(-3px)',
                                boxShadow: '0 26px 60px rgba(30, 58, 138, 0.18), 0 8px 22px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.95)',
                            },
                        }}>
                            <Box>
                                {/* Top Link Icon Circle */}
                                <Box sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    background: 'rgba(59, 130, 246, 0.16)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    mb: 2,
                                }}>
                                    <LinkIcon sx={{ fontSize: 20, color: '#1e3a8a', transform: 'rotate(-45deg)' }} />
                                </Box>

                                {/* Heading & Subtitle */}
                                <Typography sx={{ fontWeight: 800, fontSize: '1.22rem', color: '#0f1b4c', letterSpacing: '-0.02em', mb: 0.7 }}>
                                    Link with a 5-digit code
                                </Typography>
                                <Typography sx={{ color: '#33417a', fontSize: '0.84rem', fontWeight: 500, lineHeight: 1.5, mb: 3 }}>
                                    Enter the code from the Juicy mobile app.
                                </Typography>

                                {/* 5 Digit Input Boxes */}
                                <Box
                                    sx={{ display: 'flex', gap: { xs: 1, sm: 1.2 }, justifyContent: 'space-between', mb: 3, width: '100%' }}
                                    onPaste={handlePaste}
                                >
                                    {digits.map((digit, index) => (
                                        <TextField
                                            key={index}
                                            inputRef={digitRefs[index]}
                                            value={digit}
                                            disabled={awaitingConfirmation || submittingCode}
                                            onChange={(e) => handleDigitChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            variant="outlined"
                                            inputProps={{
                                                maxLength: 1,
                                                inputMode: 'numeric',
                                                style: {
                                                    textAlign: 'center',
                                                    fontSize: '1.45rem',
                                                    fontWeight: 800,
                                                    padding: '13px 0',
                                                    color: '#0f1b4c',
                                                    fontFamily: "'Poppins', sans-serif",
                                                },
                                            }}
                                            sx={{
                                                flex: '1 1 0',
                                                minWidth: 0,
                                                '& .MuiOutlinedInput-root': {
                                                    borderRadius: '14px',
                                                    bgcolor: '#ffffff',
                                                    boxShadow: '0 4px 12px rgba(30, 58, 138, 0.08)',
                                                    transition: 'all 0.2s ease',
                                                    '& fieldset': {
                                                        borderColor: digit ? '#1e3a8a' : 'rgba(30, 58, 138, 0.28)',
                                                        borderWidth: digit ? '2px' : '1.5px',
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: '#1e3a8a',
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: '#1d4ed8',
                                                        borderWidth: '2px',
                                                        boxShadow: '0 0 0 4px rgba(37, 99, 235, 0.16)',
                                                    },
                                                },
                                            }}
                                        />
                                    ))}
                                </Box>

                                {/* Link Device Pill Button */}
                                <Button
                                    fullWidth
                                    variant="contained"
                                    disabled={submittingCode || awaitingConfirmation}
                                    onClick={() => {
                                        const code = digits.join('');
                                        if (code.length === 5) {
                                            handleSubmitCode(digits);
                                        } else {
                                            const firstEmpty = digits.findIndex((d) => !d);
                                            const targetIdx = firstEmpty >= 0 ? firstEmpty : 0;
                                            digitRefs[targetIdx]?.current?.focus();
                                            toast.error('Please enter the full 5-digit code.');
                                        }
                                    }}
                                    sx={{
                                        borderRadius: '9999px',
                                        py: 1.45,
                                        background: 'linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)',
                                        color: '#ffffff',
                                        fontWeight: 700,
                                        fontSize: '0.92rem',
                                        textTransform: 'none',
                                        boxShadow: '0 10px 24px rgba(30, 58, 138, 0.36)',
                                        transition: 'all 0.22s ease',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #1d4ed8 0%, #172554 100%)',
                                            boxShadow: '0 14px 28px rgba(30, 58, 138, 0.46)',
                                            transform: 'translateY(-1px)',
                                        },
                                        '&.Mui-disabled': {
                                            background: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
                                            color: '#ffffff',
                                            opacity: 0.75,
                                        },
                                    }}
                                >
                                    {submittingCode ? 'Linking...' : awaitingConfirmation ? 'Confirm on phone...' : 'Link device'}
                                </Button>

                                {/* Awaiting Confirmation */}
                                {awaitingConfirmation && (
                                    <Fade in>
                                        <Box sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: 1,
                                            p: 1.8,
                                            mt: 2,
                                            borderRadius: '16px',
                                            background: 'rgba(255, 255, 255, 0.75)',
                                            border: '1px solid rgba(30, 58, 138, 0.24)',
                                        }}>
                                            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                                                <CircularProgress size={26} thickness={3.5} sx={{ color: '#1e3a8a' }} />
                                                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <PhoneIcon sx={{ fontSize: 13, color: '#1e3a8a' }} />
                                                </Box>
                                            </Box>
                                            <Typography sx={{ color: '#172554', textAlign: 'center', fontWeight: 600, fontSize: '0.8rem' }}>
                                                Awaiting confirmation on your phone...
                                            </Typography>
                                        </Box>
                                    </Fade>
                                )}
                            </Box>

                            {/* Bottom Security Row */}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.6, mt: 3, pt: 1 }}>
                                <Box sx={{
                                    width: 42,
                                    height: 42,
                                    borderRadius: '50%',
                                    background: 'rgba(59, 130, 246, 0.16)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}>
                                    <svg viewBox="0 0 28 32" width="22" height="24">
                                        <path
                                            d="M14 1.5L25 6V15C25 22.2 20.3 28.1 14 30.5C7.7 28.1 3 22.2 3 15V6L14 1.5Z"
                                            fill="#1e3a8a"
                                        />
                                        <rect x="9.5" y="14" width="9" height="7" rx="1.8" fill="#ffffff" />
                                        <path
                                            d="M11.3 14V11.8C11.3 10.3 12.5 9.1 14 9.1C15.5 9.1 16.7 10.3 16.7 11.8V14"
                                            fill="none"
                                            stroke="#ffffff"
                                            strokeWidth="1.8"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </Box>
                                <Typography sx={{ fontSize: '0.84rem', fontWeight: 500, color: '#172554', lineHeight: 1.45 }}>
                                    Your connection is secure and encrypted.
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            )}

            {/* ── INVALID CODE DIALOG ── */}
            <Dialog
                open={invalidCodeOpen}
                onClose={handleCloseInvalidDialog}
                PaperProps={{
                    sx: {
                        borderRadius: '26px',
                        padding: 4,
                        maxWidth: 400,
                        width: '90%',
                        textAlign: 'center',
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(24px)',
                        WebkitBackdropFilter: 'blur(24px)',
                        boxShadow: '0 32px 80px rgba(23, 37, 84, 0.24)',
                        border: '1.5px solid rgba(255,255,255,0.9)',
                        overflow: 'hidden',
                    },
                }}
            >
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 0, pt: 1 }}>
                    <Box sx={{
                        width: 76,
                        height: 76,
                        borderRadius: '50%',
                        background: 'rgba(59, 130, 246, 0.14)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        mb: 2.5,
                    }}>
                        <ErrorIcon sx={{ fontSize: 38, color: '#1e3a8a' }} />
                    </Box>

                    <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f1b4c', mb: 1.2, fontSize: '1.25rem' }}>
                        Invalid Code
                    </Typography>

                    <Typography variant="body2" sx={{ color: '#33417a', mb: 3.5, lineHeight: 1.65, fontSize: '0.88rem', maxWidth: 290 }}>
                        The 5-digit code you entered is incorrect or has expired. Please check the code on your mobile device and try again.
                    </Typography>

                    <Button
                        onClick={handleCloseInvalidDialog}
                        variant="contained"
                        fullWidth
                        sx={{
                            background: 'linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)',
                            color: '#fff',
                            py: 1.4,
                            borderRadius: '9999px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.92rem',
                            boxShadow: '0 8px 24px rgba(30, 58, 138, 0.32)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #1d4ed8 0%, #172554 100%)',
                            },
                        }}
                    >
                        Try Again
                    </Button>
                </DialogContent>
            </Dialog>
        </Box>
    );
}