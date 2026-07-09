import {
  Button,
  TextField,
  Link,
  Grid,
  Box,
  Typography,
  Container,
  Paper,
  IconButton,
  InputAdornment,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import React, { useState, useEffect, useRef } from "react";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useNavigate } from "react-router-dom";
import { Link as RouterLink } from "react-router-dom";
import { keyframes } from '@emotion/react';
import "@fontsource/pacifico";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import Slide from "@mui/material/Slide";
import DialogTitle from "@mui/material/DialogTitle";
import DialogActions from "@mui/material/DialogActions";
import useSwipeBack from './hooks/useSwipeBack';
import juiceeLogo from './logo/juicee2.png';
import API_BASE_URL from './config/apiConfig';

// --- WHATSAPP EXACT COLOR PALETTE ---
const WHATSAPP_GREEN = '#25D366';
const WHATSAPP_DARK_GREEN = '#128C7E';
const WHATSAPP_TEAL = '#075E54';
const WHITE = '#FFFFFF';
const LIGHT_GRAY = '#F0F2F5';
const TEXT_GRAY = '#5F6A6A';
const BORDER_GRAY = '#E9EDEF';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// --- LOGO POPUP ANIMATION KEYFRAMES ---
const logoPopup = keyframes`
  0% { 
    opacity: 0; 
    transform: scale(0.3) translateY(20px); 
  }
  50% { 
    transform: scale(1.1) translateY(-5px); 
  }
  70% { 
    transform: scale(0.95) translateY(0); 
  }
  100% { 
    opacity: 1; 
    transform: scale(1) translateY(0); 
  }
`;

const fadeInUp = keyframes`
  0% { 
    opacity: 0; 
    transform: translateY(30px); 
  }
  100% { 
    opacity: 1; 
    transform: translateY(0); 
  }
`;

const pulseRing = keyframes`
  0% { 
    transform: scale(0.8); 
    opacity: 0.5; 
  }
  100% { 
    transform: scale(1.4); 
    opacity: 0; 
  }
`;

const welcomeAnimation = {
  '@keyframes roseFade': {
    '0%': { color: '#128C7E' },
    '50%': { color: '#25D366' },
    '100%': { color: '#128C7E' },
  },
  animation: 'roseFade 2s infinite',
  fontFamily: '"Pacifico", cursive',
  fontWeight: 'bold',
  letterSpacing: 2,
};

function SignInPage() {
  useSwipeBack(); // Default threshold is 80px
  const navigate = useNavigate();

  // --- THEME SYNC ---
  const [activeTheme, setActiveTheme] = useState(() => {
    const DEFAULT_THEME = {
      id: 'light',
      name: 'Light',
      description: 'Bright and clear with soft pastels',
      colors: { primary: '#f06292', background: '#fff6f8', surface: '#ffffff', text: '#000000' },
      icon: '☀️'
    };
    try {
      const savedTheme = localStorage.getItem('appTheme');
      return savedTheme ? JSON.parse(savedTheme) : DEFAULT_THEME;
    } catch (e) {
      return DEFAULT_THEME;
    }
  });

  useEffect(() => {
    if (activeTheme && activeTheme.colors) {
      const root = document.documentElement;
      root.style.setProperty('--primary-color', activeTheme.colors.primary);
      root.style.setProperty('--background-color', activeTheme.colors.background);
      root.style.setProperty('--surface-color', activeTheme.colors.surface);
      root.style.setProperty('--text-color', activeTheme.colors.text);
    }
  }, [activeTheme]);

  const getSolidPrimary = (primary) => {
    if (primary && primary.startsWith('linear-gradient')) {
      const match = primary.match(/#(?:[0-9a-fA-F]{3}){1,2}/);
      return match ? match[0] : '#f06292';
    }
    return primary || '#f06292';
  };

  const hexToRgb = (hex) => {
    if (!hex) return '0, 0, 0';
    let c = hex.substring(1);
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    const num = parseInt(c, 16);
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  };

  const solidPrimary = getSolidPrimary(activeTheme.colors.primary);
  const rgbText = hexToRgb(activeTheme.colors.text);

  // Dynamic Theme Colors overriding WhatsApp Palette locally in this scope
  const WHATSAPP_GREEN = activeTheme.colors.primary;
  const WHATSAPP_DARK_GREEN = solidPrimary;
  const WHATSAPP_TEAL = solidPrimary;
  const WHITE = activeTheme.colors.surface;
  const LIGHT_GRAY = activeTheme.colors.background;
  const TEXT_GRAY = `rgba(${rgbText}, 0.65)`;
  const BORDER_GRAY = `rgba(${rgbText}, 0.12)`;

  const localWelcomeAnimation = {
    '@keyframes themeFade': {
      '0%': { color: solidPrimary },
      '50%': { color: `rgba(${rgbText}, 0.4)` },
      '100%': { color: solidPrimary },
    },
    animation: 'themeFade 2s infinite',
    fontFamily: '"Pacifico", cursive',
    fontWeight: 'bold',
    letterSpacing: 2,
  };

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // refs for focusing inputs when toggling visibility
  const hiddenPwdRef = useRef(null);   // actual hidden password input
  const visiblePwdRef = useRef(null);  // visible text field when showing password
  const [hiddenFocused, setHiddenFocused] = useState(false);

  const [popup, setPopup] = useState({
    open: false,
    success: false,
    message: "",
  });

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotStatus, setForgotStatus] = useState(""); // '', 'checking', 'processing', 'done', 'error'
  const [forgotError, setForgotError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetStatus, setResetStatus] = useState(""); // '', 'processing', 'done', 'error'


  // Logo animation state
  const [isLoaded, setIsLoaded] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);

  useEffect(() => {
    // Trigger entrance animations
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleLogoLoad = () => {
    setLogoLoaded(true);
  };

  const handleClickShowPassword = () => {
    setShowPassword((prev) => {
      const next = !prev;
      // focus appropriate input after toggle
      setTimeout(() => {
        try {
          if (next) {
            visiblePwdRef.current?.focus();
            const el = visiblePwdRef.current;
            if (el && el.setSelectionRange) {
              const len = el.value?.length || 0;
              el.setSelectionRange(len, len);
            }
          } else {
            hiddenPwdRef.current?.focus();
          }
        } catch (e) {
          /* ignore */
        }
      }, 0);
      return next;
    });
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  const focusHidden = () => {
    try {
      const el = hiddenPwdRef.current;
      if (el) {
        el.focus();
        if (el.setSelectionRange) {
          const len = el.value?.length || 0;
          el.setSelectionRange(len, len);
        }
      }
    } catch (e) { /* ignore */ }
  };
  const focusVisible = () => {
    try {
      const el = visiblePwdRef.current;
      if (el) {
        el.focus();
        if (el.setSelectionRange) {
          const len = el.value?.length || 0;
          el.setSelectionRange(len, len);
        }
      }
    } catch (e) { /* ignore */ }
  };

  const showPopup = (success, message) => {
    setPopup({ open: true, success, message });
    setTimeout(() => setPopup((p) => ({ ...p, open: false })), 2000);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = data.get("email");

    const MAX_RETRIES = 3;
    let lastError = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const result = await response.json();

        if (response.ok) {
          localStorage.setItem('userId', result.user._id);
          localStorage.setItem('token', result.token);
          if (result.user.username) {
            localStorage.setItem('username', result.user.username);
          }
          if (result.user.profileImage) {
            localStorage.setItem('profileImage', result.user.profileImage);
          }
          showPopup(true, result.message || "Login successful!");
          setTimeout(() => navigate("/chat"), 2000);
        } else {
          showPopup(false, result.message || "Invalid credentials.");
        }
        return; // Success or server-side error — no need to retry
      } catch (err) {
        lastError = err;
        console.warn(`Login attempt ${attempt + 1}/${MAX_RETRIES} failed:`, err.message);
        if (attempt < MAX_RETRIES - 1) {
          // Wait before retrying (1s, 2s, 4s)
          await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
        }
      }
    }

    // All retries exhausted
    console.error("Login error after retries:", lastError);
    showPopup(false, "Network error. Check your connection and try again.");
  };

  // Open forgot dialog
  const handleForgotOpen = () => {
    setForgotOpen(true);
    setForgotStatus("");
    setForgotMobile("");
    setForgotError("");
  };

  // Handle verify button in forgot dialog
  const handleForgotVerify = async () => {
    setForgotStatus("checking");
    setForgotError("");
    const usernameOrEmail = document.getElementById("email")?.value || "";

    setTimeout(async () => {
      setForgotStatus("processing");
      try {
        // Send both username/email and mobile to backend
        const response = await fetch(`${API_BASE_URL}/api/forgot-password/request`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: usernameOrEmail,
            phone: forgotMobile
          }),
        });
        const result = await response.json();
        if (response.ok) {
          setForgotStatus("done");
          setTimeout(() => {
            setForgotOpen(false);
            setResetOpen(true);
          }, 1000);
        } else {
          setForgotStatus("error");
          setForgotError(result.message || "Verification failed.");
        }
      } catch (err) {
        setForgotStatus("error");
        setForgotError("Server error. Try again.");
      }
    }, 1200);
  };

  // Handle password reset
  const handleResetPassword = async () => {
    setResetStatus("processing");
    setTimeout(async () => {
      if (newPassword !== confirmPassword) {
        setResetStatus("error");
        return;
      }
      const usernameOrEmail = document.getElementById("email")?.value || "";
      try {
        // Send username/email, mobile, and new password to backend
        const response = await fetch(`${API_BASE_URL}/api/forgot-password/reset`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: usernameOrEmail,
            phone: forgotMobile,
            newPassword,
          }),
        });
        if (response.ok) {
          setResetStatus("done");
          setTimeout(() => {
            setResetOpen(false);
            showPopup(true, "Password reset successful!");
          }, 1200);
        } else {
          setResetStatus("error");
        }
      } catch (err) {
        setResetStatus("error");
      }
    }, 1200);
  };

  // Auto-redirect if already logged in
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');
    if (token && userId) {
      fetch(`${API_BASE_URL}/api/verify-token`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => {
        if (!res.ok) throw new Error('Token verification failed');
        return res.json();
      })
      .then(data => {
        if (data.valid) {
          navigate('/chat');
        } else {
          localStorage.removeItem('userId');
          localStorage.removeItem('token');
        }
      })
      .catch(err => {
        console.warn('Startup token validation failed/offline:', err);
        // If offline, allow navigating to chat for cached/offline usage
        navigate('/chat');
      });
    } else {
      localStorage.removeItem('userId');
      localStorage.removeItem('token');
    }
  }, [navigate]);

  return (
    <>
      <Box
        sx={{
          minHeight: "100dvh",
          backgroundColor: activeTheme.colors.background,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
          overflowY: "auto",
        }}
      >
        <Container component="main" maxWidth="xs">
          <Paper
            elevation={0}
            sx={{
              padding: { xs: 2, sm: 3 },
              borderRadius: 3,
              bgcolor: WHITE,
              boxShadow: 'none',
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>

              {/* --- LOGO SECTION WITH POPUP ANIMATION --- */}
              <Box
                sx={{
                  position: 'relative',
                  width: { xs: 220, sm: 260, md: 285 },
                  height: { xs: 85, sm: 90, md: 100 },
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1,
                  animation: isLoaded ? `${logoPopup} 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards` : 'none',
                  opacity: isLoaded ? 1 : 0,
                }}
              >
                <Box
                  component="img"
                  src={juiceeLogo}
                  alt="Juicy Logo"
                  onLoad={handleLogoLoad}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    zIndex: 2,
                  }}
                />
              </Box>

              <Typography
                component="h1"
                variant="h4"
                sx={{
                  mt: 0.5,
                  ...localWelcomeAnimation,
                  color: WHATSAPP_TEAL,
                  fontSize: { xs: '2rem', sm: '2.5rem' },
                }}
              >
                Welcome
              </Typography>

              <Typography
                sx={{
                  mt: 1,
                  mb: 3,
                  color: TEXT_GRAY,
                  fontSize: '0.9rem',
                  textAlign: 'center',
                  animation: isLoaded ? `${fadeInUp} 0.6s ease-out 0.4s forwards` : 'none',
                  opacity: isLoaded ? 1 : 0,
                }}
              >
                Sign in to continue to Juicy
              </Typography>

              <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1, width: '100%' }}>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  name="email"
                  label="Username or Email"
                  autoComplete="email"
                  autoFocus
                  sx={{
                    backgroundColor: LIGHT_GRAY,
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '& fieldset': {
                        borderColor: 'transparent',
                      },
                      '&:hover fieldset': {
                        borderColor: WHATSAPP_GREEN,
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: WHATSAPP_GREEN,
                      },
                    },
                  }}
                />

                {/* Password field: hearts mask when hidden; eye shows original */}
                <Box sx={{ position: "relative", mt: 2 }}>
                  {showPassword ? (
                    <TextField
                      margin="normal"
                      required
                      fullWidth
                      id="password"
                      name="password"
                      label="Password"
                      type="text"
                      value={password}
                      onChange={handlePasswordChange}
                      inputRef={visiblePwdRef}
                      onFocus={() => setHiddenFocused(true)}
                      onBlur={() => setHiddenFocused(false)}
                      sx={{
                        backgroundColor: LIGHT_GRAY,
                        borderRadius: 2,
                        "& .MuiInputBase-root": {
                          height: 56,
                          boxSizing: "border-box",
                          borderRadius: 2,
                          '& fieldset': {
                            borderColor: 'transparent',
                          },
                          '&:hover fieldset': {
                            borderColor: WHATSAPP_GREEN,
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: WHATSAPP_GREEN,
                          },
                        },
                        "& .MuiInputBase-input": {
                          padding: "16px 14px",
                        },
                      }}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={handleClickShowPassword}
                              edge="end"
                              aria-label="Hide password"
                              sx={{ color: TEXT_GRAY }}
                            >
                              <VisibilityOff />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  ) : (
                    <>
                      {/* Visible mask TextField (hearts) */}
                      <TextField
                        margin="normal"
                        required
                        fullWidth
                        name="password-mask"
                        label="Password"
                        value={"❤".repeat(Math.max(0, password.length))}
                        InputProps={{
                          readOnly: true,
                          endAdornment: (
                            <InputAdornment position="end" sx={{ pointerEvents: "auto" }}>
                              <IconButton
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => { e.stopPropagation(); handleClickShowPassword(); }}
                                edge="end"
                                aria-label="Show password"
                                sx={{ color: TEXT_GRAY }}
                              >
                                <Visibility />
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          backgroundColor: LIGHT_GRAY,
                          borderRadius: 2,
                          pointerEvents: "none",
                          boxShadow: hiddenFocused ? `0 0 0 3px ${WHATSAPP_GREEN}30` : "none",
                          "& .MuiInputBase-root": {
                            height: 56,
                            boxSizing: "border-box",
                            borderRadius: 2,
                            '& fieldset': {
                              borderColor: 'transparent',
                            },
                          },
                          "& .MuiInputBase-input": {
                            padding: "16px 14px",
                          },
                        }}
                      />

                      {/* Invisible native input */}
                      <input
                        ref={hiddenPwdRef}
                        type="password"
                        name="password"
                        value={password}
                        onChange={handlePasswordChange}
                        onFocus={() => setHiddenFocused(true)}
                        onBlur={() => setHiddenFocused(false)}
                        tabIndex={0}
                        style={{
                          position: "absolute",
                          top: 16,
                          left: 14,
                          width: "calc(100% - 72px)",
                          height: 24,
                          opacity: 0,
                          zIndex: 3,
                          border: "none",
                          padding: "0",
                          margin: 0,
                          fontSize: "1rem",
                          boxSizing: "border-box",
                        }}
                      />
                    </>
                  )}
                </Box>

                <Grid container justifyContent="flex-end" sx={{ mt: 1 }}>
                  <Grid item>
                    <Link
                      component="button"
                      type="button"
                      variant="body2"
                      sx={{
                        color: WHATSAPP_DARK_GREEN,
                        textDecoration: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          textDecoration: 'underline',
                        }
                      }}
                      onClick={handleForgotOpen}
                    >
                      Forgot password?
                    </Link>
                  </Grid>
                </Grid>

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  sx={{
                    mt: 3,
                    mb: 2,
                    bgcolor: WHATSAPP_GREEN,
                    color: '#fff',
                    "&:hover": {
                      bgcolor: WHATSAPP_DARK_GREEN,
                      cursor: 'pointer',
                    },
                    borderRadius: 3,
                    textTransform: "none",
                    fontWeight: "bold",
                    height: 48,
                    boxShadow: `0 4px 12px ${WHATSAPP_GREEN}40`,
                    fontSize: '1rem',
                    transition: 'all 0.3s ease',
                  }}
                >
                  Sign In
                </Button>
              </Box>

              <Grid container justifyContent="center" sx={{ mt: 2 }}>
                <Grid item>
                  <Typography variant="body2" sx={{ color: TEXT_GRAY }}>
                    Don't have an account?{" "}
                    <Link
                      component={RouterLink}
                      to="/signup"
                      variant="body2"
                      sx={{
                        color: WHATSAPP_DARK_GREEN,
                        fontWeight: 600,
                        textDecoration: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                        }
                      }}
                    >
                      Sign Up
                    </Link>
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Container>
      </Box>

      {/* Success/Error Popup Dialog */}
      <Dialog
        open={popup.open}
        TransitionComponent={Transition}
        keepMounted
        PaperProps={{
          sx: {
            position: "fixed",
            bottom: 32,
            left: "44%",
            transform: "translateX(-50%)",
            bgcolor: "#fff",
            borderRadius: 3,
            minWidth: 320,
            boxShadow: 6,
            display: "flex",
            alignItems: "center",
            px: 3,
            py: 2,
          },
        }}
        hideBackdrop
      >
        <DialogContent sx={{ display: "flex", alignItems: "center", gap: 2, p: 0 }}>
          {popup.success ? (
            <CheckCircleRoundedIcon sx={{ color: WHATSAPP_GREEN, fontSize: 40 }} />
          ) : (
            <CancelRoundedIcon sx={{ color: "#ef1c1c", fontSize: 40 }} />
          )}
          <Typography
            variant="subtitle1"
            sx={{
              color: popup.success ? WHATSAPP_GREEN : "#ef1c1c",
              fontWeight: "bold",
              fontFamily: "Pacifico, cursive",
              letterSpacing: 1,
            }}
          >
            {popup.message}
          </Typography>
        </DialogContent>
      </Dialog>

      {/* Forgot Password Dialog */}
      <Dialog
        open={forgotOpen}
        TransitionComponent={Transition}
        keepMounted
        onClose={() => setForgotOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            minWidth: 350,
            px: 3,
            py: 2,
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: "Pacifico, cursive", fontWeight: "bold", ml: 8 }}>
          Forgot Password
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography sx={{ fontWeight: "bold" }}>
            Username/Email: <span style={{ color: WHATSAPP_GREEN }}>{document.getElementById("email")?.value || ""}</span>
          </Typography>
          <TextField
            label="Registered Mobile Number"
            value={forgotMobile}
            onChange={e => setForgotMobile(e.target.value)}
            fullWidth
            sx={{
              backgroundColor: LIGHT_GRAY,
              borderRadius: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />
          {forgotStatus === "checking" && (
            <Typography sx={{ color: "orange", fontWeight: "bold" }}>Checking...</Typography>
          )}
          {forgotStatus === "processing" && (
            <Typography sx={{ color: "blue", fontWeight: "bold" }}>Processing...</Typography>
          )}
          {forgotStatus === "done" && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircleRoundedIcon sx={{ color: WHATSAPP_GREEN }} />
              <Typography sx={{ color: WHATSAPP_GREEN, fontWeight: "bold" }}>Done!</Typography>
            </Box>
          )}
          {forgotStatus === "error" && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CancelRoundedIcon sx={{ color: "#ef1c1c" }} />
              <Typography sx={{ color: "#ef1c1c", fontWeight: "bold" }}>{forgotError}</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            sx={{ bgcolor: "#ef1c1c", "&:hover": { bgcolor: "#cc1818" }, borderRadius: 5 }}
            onClick={() => setForgotOpen(false)}
            disabled={forgotStatus === "processing" || forgotStatus === "done"}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            sx={{ bgcolor: WHATSAPP_GREEN, "&:hover": { bgcolor: WHATSAPP_DARK_GREEN }, borderRadius: 5 }}
            onClick={handleForgotVerify}
            disabled={forgotStatus === "processing" || forgotStatus === "done"}
          >
            Verify
          </Button>
        </DialogActions>
      </Dialog>

      {/* Password Reset Dialog */}
      <Dialog
        open={resetOpen}
        TransitionComponent={Transition}
        keepMounted
        onClose={() => setResetOpen(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            minWidth: 350,
            px: 3,
            py: 2,
          },
        }}
      >
        <DialogTitle sx={{ fontFamily: "Pacifico, cursive", fontWeight: "bold", ml: 8 }}>
          Reset Password
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography sx={{ fontWeight: "bold" }}>
            Username/Email: <span style={{ color: WHATSAPP_GREEN }}>{document.getElementById("email")?.value || ""}</span>
          </Typography>
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            fullWidth
            sx={{
              backgroundColor: LIGHT_GRAY,
              borderRadius: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />
          <TextField
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            fullWidth
            sx={{
              backgroundColor: LIGHT_GRAY,
              borderRadius: 1,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />
          {resetStatus === "processing" && (
            <Typography sx={{ color: "blue", fontWeight: "bold" }}>Processing...</Typography>
          )}
          {resetStatus === "done" && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircleRoundedIcon sx={{ color: WHATSAPP_GREEN }} />
              <Typography sx={{ color: WHATSAPP_GREEN, fontWeight: "bold" }}>Password Reset Successful!</Typography>
            </Box>
          )}
          {resetStatus === "error" && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CancelRoundedIcon sx={{ color: "#ef1c1c" }} />
              <Typography sx={{ color: "#ef1c1c", fontWeight: "bold" }}>
                {newPassword !== confirmPassword ? "Passwords do not match." : "Reset failed."}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            sx={{ bgcolor: "#ef1c1c", "&:hover": { bgcolor: "#cc1818" }, borderRadius: 5 }}
            onClick={() => setResetOpen(false)}
            disabled={resetStatus === "processing" || resetStatus === "done"}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            sx={{ bgcolor: WHATSAPP_GREEN, "&:hover": { bgcolor: WHATSAPP_DARK_GREEN }, borderRadius: 5 }}
            onClick={handleResetPassword}
            disabled={resetStatus === "processing" || resetStatus === "done"}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>


    </>
  );
}

export default SignInPage;