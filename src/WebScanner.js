import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Card,
    Typography,
    TextField,
    Button,
    CircularProgress,
    useMediaQuery,
    Avatar
} from '@mui/material';
import {
    QrCode as QrCodeIcon,
    Refresh as RefreshIcon,
    Smartphone as PhoneIcon,
    HelpOutline as HelpIcon,
    Devices as DevicesIcon,
    Key as KeyIcon,
    LockOutlined as LockIcon,
    FlashOn as FlashIcon,
    Sync as SyncIcon,
    LaptopMac as LaptopIcon,
    ArrowForward as ArrowIcon
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useSocket } from './context/socketContext';
import API_BASE_URL from './config/apiConfig';
import logo5Digit from './logo/5digit.png';
import logoJuicee2 from './logo/new juicy.png';

export default function WebScanner() {
    const navigate = useNavigate();
    const socket = useSocket();
    const isMobile = useMediaQuery('(max-width:768px)');

    // Generate session ID on load
    const [sessionId] = useState(() => `juicee-web-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

    const [qrCodeValid, setQrCodeValid] = useState(true);
    const [qrTimer, setQrTimer] = useState(30);
    const [isSimulatingScan, setIsSimulatingScan] = useState(false);

    // 5-digit code entry state (Typed on Desktop)
    const [digits, setDigits] = useState(['', '', '', '', '']);
    const [submittingCode, setSubmittingCode] = useState(false);
    const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

    const digitRefs = [
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null)
    ];

    // Initialize QR session in database on mount
    useEffect(() => {
        const initQR = async () => {
            try {
                await fetch(`${API_BASE_URL}/api/link-device/init-qr`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sessionId })
                });
            } catch (err) {
                console.error('Error initializing QR session:', err);
            }
        };
        initQR();
    }, [sessionId]);

    // Connect to socket and join room
    useEffect(() => {
        if (socket && sessionId) {
            socket.emit('join_qr_room', { sessionId });

            socket.on('qr_linked', (data) => {
                localStorage.setItem('userId', data.userId);
                localStorage.setItem('token', data.token);
                localStorage.setItem('username', data.username);
                localStorage.setItem('profileImage', data.profileImage || '');
                toast.success('Device linked successfully! 🎉');

                setTimeout(() => {
                    navigate('/chat');
                }, 800);
            });

            socket.on('link_rejected', (data) => {
                toast.error(data.message || 'Link request was rejected by phone.');
                setDigits(['', '', '', '', '']);
                setAwaitingConfirmation(false);
            });
        }

        return () => {
            if (socket) {
                socket.off('qr_linked');
                socket.off('link_rejected');
            }
        };
    }, [socket, sessionId, navigate]);

    // QR Code Expiry Timer (Silently refreshes behind the scenes, no visual text show)
    useEffect(() => {
        let interval = null;
        if (qrCodeValid) {
            interval = setInterval(() => {
                setQrTimer((prev) => {
                    if (prev <= 1) {
                        setQrCodeValid(false);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [qrCodeValid]);

    const handleReloadQR = async () => {
        try {
            await fetch(`${API_BASE_URL}/api/link-device/init-qr`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId })
            });
            setQrCodeValid(true);
            setQrTimer(30);
            toast.success('QR Code refreshed!');
        } catch (err) {
            console.error(err);
            toast.error('Failed to refresh QR Code');
        }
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
                toast.success('Code accepted! Awaiting confirmation on phone.', { id: 'code-toast' });
                setAwaitingConfirmation(true);
            } else {
                toast.error(result.message || 'Invalid or expired code', { id: 'code-toast' });
                setDigits(['', '', '', '', '']);
                digitRefs[0].current.focus();
            }
        } catch (err) {
            console.error(err);
            toast.error('Connection error. Failed to submit code.', { id: 'code-toast' });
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
                                username: 'JuiceeDesktopWeb',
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
            bgcolor: 'var(--background-color, #f0f2f5)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            fontFamily: "'Poppins', sans-serif",
            overflow: 'auto',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 220,
                bgcolor: 'var(--primary-color, #f06292)',
                zIndex: 0
            }
        }}>
            {/* Brand Header */}
            <Box sx={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                maxWidth: 1040,
                px: 3,
                pt: 5,
                pb: 3,
                display: 'flex',
                alignItems: 'center'
            }}>
                <img
                    src={logoJuicee2}
                    alt="Juicee Web"
                    style={{ height: 48, objectFit: 'contain' }}
                />
            </Box>

            {/* Main Container Card */}
            <Card sx={{
                position: 'relative',
                zIndex: 1,
                width: '92%',
                maxWidth: 1040,
                minHeight: 520,
                borderRadius: 4,
                boxShadow: '0 16px 48px rgba(0,0,0,0.12)',
                mb: 8,
                bgcolor: '#ffffff',
                overflow: 'hidden',
                border: '1px solid rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' }
            }}>
                {/* Left Side: QR Code + Instructions */}
                <Box sx={{
                    flex: 1.1,
                    p: { xs: 4, sm: 5 },
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-start',
                    borderRight: { md: '1px solid rgba(0,0,0,0.06)' }
                }}>
                    <Typography variant="h5" sx={{ fontWeight: 600, color: '#3b3b3b', mb: 3 }}>
                        Use Juicy on your computer
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Box sx={{
                                minWidth: 22,
                                height: 22,
                                borderRadius: '50%',
                                bgcolor: 'rgba(240, 98, 146, 0.1)',
                                color: 'var(--primary-color, #f06292)',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: '0.8rem',
                                fontWeight: 700
                            }}>1</Box>
                            <Typography variant="body2" sx={{ color: '#54656f' }}>
                                Open <strong>juicy</strong> on your phone.
                            </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Box sx={{
                                minWidth: 22,
                                height: 22,
                                borderRadius: '50%',
                                bgcolor: 'rgba(240, 98, 146, 0.1)',
                                color: 'var(--primary-color, #f06292)',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: '0.8rem',
                                fontWeight: 700
                            }}>2</Box>
                            <Typography variant="body2" sx={{ color: '#54656f' }}>
                                Tap your <strong>Profile Icon</strong> and select <strong>Linked Devices</strong>.
                            </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Box sx={{
                                minWidth: 22,
                                height: 22,
                                borderRadius: '50%',
                                bgcolor: 'rgba(240, 98, 146, 0.1)',
                                color: 'var(--primary-color, #f06292)',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                fontSize: '0.8rem',
                                fontWeight: 700
                            }}>3</Box>
                            <Typography variant="body2" sx={{ color: '#54656f' }}>
                                Point your phone camera at this screen to scan the QR code.
                            </Typography>
                        </Box>
                    </Box>

                    {/* QR Code Container */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 1 }}>
                        <Box sx={{
                            position: 'relative',
                            width: 200,
                            height: 200,
                            p: 1.5,
                            borderRadius: 3,
                            bgcolor: '#ffffff',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                            border: '1px solid rgba(0,0,0,0.06)',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            mb: 2,
                            opacity: qrCodeValid ? 1 : 0.25,
                            transition: 'all 0.3s ease'
                        }}>
                            {/* Outer corner marks */}
                            <Box sx={{
                                position: 'absolute',
                                top: 6,
                                left: 6,
                                right: 6,
                                bottom: 6,
                                border: '2px dashed rgba(240, 98, 146, 0.25)',
                                borderRadius: 2
                            }} />

                            {/* Dynamic premium scannable QR Code */}
                            <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=f06292&data=${encodeURIComponent(sessionId)}`}
                                alt="Scan to login"
                                style={{
                                    width: 150,
                                    height: 150,
                                    display: 'block'
                                }}
                            />

                            {/* Expired Overlay */}
                            {!qrCodeValid && (
                                <Box sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: '100%',
                                    bgcolor: 'rgba(255,255,255,0.92)',
                                    borderRadius: 3,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    p: 2,
                                    zIndex: 4
                                }}>
                                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#3b3b3b', mb: 1.5 }}>
                                        QR Code Expired
                                    </Typography>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        onClick={handleReloadQR}
                                        startIcon={<RefreshIcon />}
                                        sx={{
                                            bgcolor: 'var(--primary-color, #f06292)',
                                            color: '#fff',
                                            borderRadius: 2,
                                            textTransform: 'none',
                                            boxShadow: '0 4px 10px rgba(240, 98, 146, 0.25)',
                                            '&:hover': { bgcolor: 'var(--primary-color, #e91e63)' }
                                        }}
                                    >
                                        Refresh
                                    </Button>
                                </Box>
                            )}
                        </Box>

                        {/* Note: Expiry timer text under the QR code scanner has been removed to match WhatsApp Web style */}
                        <Box sx={{ height: 10 }} />

                        {/* <Button
                            variant="outlined"
                            size="small"
                            onClick={handleSimulateScan}
                            disabled={isSimulatingScan || !qrCodeValid}
                            startIcon={isSimulatingScan ? <CircularProgress size={14} color="inherit" /> : <QrCodeIcon />}
                            sx={{
                                color: 'var(--primary-color, #f06292)',
                                borderColor: 'var(--primary-color, #f06292)',
                                textTransform: 'none',
                                borderRadius: 2,
                                fontWeight: 600,
                                px: 2.5,
                                '&:hover': {
                                    borderColor: 'var(--primary-color, #e91e63)',
                                    bgcolor: 'rgba(240, 98, 146, 0.05)'
                                }
                            }}
                        >
                            {isSimulatingScan ? 'Scanning...' : 'Simulate Phone QR Scan'}
                        </Button> */}
                    </Box>
                </Box>

                {/* Right Side: 5-Digit Code Entry (Typed on Desktop) */}
                <Box sx={{
                    flex: 0.9,
                    p: { xs: 4, sm: 5 },
                    bgcolor: '#fafafa',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                }}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                        <img
                            src={logo5Digit}
                            alt="5 Digit Link Logo"
                            style={{ width: '100%', maxWidth: 360, height: 180, objectFit: 'contain' }}
                        />
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 600, color: '#3b3b3b', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <KeyIcon sx={{ color: 'var(--primary-color, #f06292)' }} />
                        Link with 5-digit code
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
                        Enter the 5-digit code generated by your Juicee mobile app.
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3.5 }}>
                        <Box sx={{ display: 'flex', gap: 1.2, justifyContent: 'center' }} onPaste={handlePaste}>
                            {digits.map((digit, index) => (
                                <TextField
                                    key={index}
                                    inputRef={digitRefs[index]}
                                    value={digit}
                                    disabled={awaitingConfirmation}
                                    onChange={(e) => handleDigitChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    variant="outlined"
                                    inputProps={{
                                        maxLength: 1,
                                        style: {
                                            textAlign: 'center',
                                            fontSize: '1.4rem',
                                            fontWeight: 'bold',
                                            padding: '12px 6px'
                                        }
                                    }}
                                    sx={{
                                        width: 50,
                                        bgcolor: 'var(--background-color, #ffecec)',
                                        borderRadius: 2,
                                        '& .MuiOutlinedInput-root': {
                                            '& fieldset': { borderColor: 'transparent' },
                                            '&:hover fieldset': { borderColor: 'var(--primary-color, #f06292)' },
                                            '&.Mui-focused fieldset': { borderColor: 'var(--primary-color, #f06292)', borderWidth: '2px' }
                                        }
                                    }}
                                />
                            ))}
                        </Box>

                        {awaitingConfirmation && (
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                <CircularProgress size={22} color="primary" />
                                <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                                    Awaiting link confirmation on your phone...
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Card>

            {/* Footer Info */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: 'text.secondary',
                zIndex: 1,
                mb: 4
            }}>
                <PhoneIcon sx={{ fontSize: 16 }} />
                <Typography variant="body2">
                    Juicee Web links securely to your mobile account.
                </Typography>
            </Box>
        </Box>
    );
}
