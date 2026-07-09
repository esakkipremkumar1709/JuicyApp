import { useRef, useState, useCallback, useEffect } from 'react';
import Peer from 'simple-peer';

/**
 * Custom hook for WebRTC video call management
 * Handles video/audio call initiation, answering, and stream management
 */
const useVideoCall = (socket, user, selectedUser, dbFriends, iceServers) => {
  const userVideo = useRef();
  const selfVideoRef = useRef(); // Self-view (own camera feed like WhatsApp)
  const remoteAudioRef = useRef(null);
  const callerAudioRef = useRef(null);
  const receiverAudioRef = useRef(null);
  const peerRef = useRef(null);

  const [callAccepted, setCallAccepted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [stream, setStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null); // ✅ NEW: Track remote WebRTC stream state
  const [call, setCall] = useState({});
  // separate Peer instance state so `call` can remain metadata used by the UI
  const [peerInstance, setPeerInstance] = useState(null);
  const [receivingCall, setReceivingCall] = useState(false);
  const [callerSignal, setCallerSignal] = useState(null);
  const [callerId, setCallerId] = useState(null);
  const [calling, setCalling] = useState(false);
  const [callRejected, setCallRejected] = useState(false);
  const [callBusy, setCallBusy] = useState(false); // ✅ NEW: Track busy signal
  const [busyAutoEndTimer, setBusyAutoEndTimer] = useState(null); // ✅ NEW: Timer ref for 5sec auto-end
  const [callingTimeout, setCallingTimeout] = useState(false); // ✅ NEW: 30-sec calling timeout
  const callingTimeoutTimerRef = useRef(null); // ✅ NEW: Timeout timer ref
  const [callStarted, setCallStarted] = useState(false);
  const [callStartTime, setCallStartTime] = useState(null);
  const [callDuration, setCallDuration] = useState('00:00');
  const [callType, setCallType] = useState('audio'); // 'audio' or 'video'
  const [isFrontCamera, setIsFrontCamera] = useState(true);
  const cameraFacing = isFrontCamera ? 'user' : 'environment';
  const [switchingCamera, setSwitchingCamera] = useState(false);
  const switchingCameraRef = useRef(false);
  const [isMicrophoneMuted, setIsMicrophoneMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [audioContext, setAudioContext] = useState(null);
  const [remoteGainNode, setRemoteGainNode] = useState(null);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true); // ✅ NEW: Speaker phone state for Android
  const [remoteAudioMuted, setRemoteAudioMuted] = useState(false); // ✅ NEW: Track remote audio mute state
  const [audioRoutingMode, setAudioRoutingMode] = useState('speaker'); // 'speaker' or 'earpiece' for Android
  const [userAcceptedCall, setUserAcceptedCall] = useState(false); // Track deferred accept state
  const ringtoneShouldPlayRef = useRef(false);

  /**
   * ✅ ENHANCED: Initialize Web Audio API with retries and better error handling
   */
  const initAudioContext = useCallback(async (retries = 3) => {
    if (audioContext && audioContext.state !== 'closed') {
      console.log('✅ Audio context already initialized');
      return audioContext;
    }

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`🔊 Attempt ${attempt}/${retries} to initialize audio context`);
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const gainNode = ctx.createGain();
        gainNode.connect(ctx.destination);
        gainNode.gain.value = 1.0;

        // Resume if suspended (critical for mobile after long delays)
        if (ctx.state === 'suspended') {
          console.log('🔄 Audio context suspended, resuming...');
          await ctx.resume();
          console.log('✅ Audio context resumed');
        } else {
          console.log('✅ Audio context initialized (state: ' + ctx.state + ')');
        }

        setAudioContext(ctx);
        setRemoteGainNode(gainNode);
        return ctx;
      } catch (err) {
        console.warn(`⚠️ Audio context init attempt ${attempt} failed:`, err.message);
        if (attempt < retries) {
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, 500 * attempt));
        }
      }
    }

    console.warn('❌ Failed to initialize audio context after ' + retries + ' attempts');
    return null;
  }, [audioContext]);

  /**
   * ✅ ENHANCED: Apply audio routing via Capacitor AudioSession and browser setSinkId
   * For video calls: route to speaker (loudspeaker), volume keys = media volume
   * For audio calls: route to earpiece by default, volume keys = call volume
   */
  const applyAudioRouting = useCallback((mode, forCallType) => {
    console.log(`🔊 applyAudioRouting: mode=${mode}, callType=${forCallType}`);

    // 1. Capacitor Native Android routing (Custom AudioRoutePlugin and legacy fallbacks)
    try {
      if (typeof window !== 'undefined' && window.Capacitor) {
        // Custom plugin created for direct AudioManager speaker/earpiece control
        const { AudioRoute } = window.Capacitor.Plugins || {};
        if (AudioRoute && typeof AudioRoute.setSpeakerphoneOn === 'function') {
          AudioRoute.setSpeakerphoneOn({ playOnSpeaker: mode === 'speaker' })
            .then(res => console.log(`📱 Capacitor AudioRoute: successfully routed to ${res.mode}`))
            .catch(err => console.warn('📱 Capacitor AudioRoute error:', err));
        }

        const { AudioSession } = window.Capacitor.Plugins || {};
        if (AudioSession && typeof AudioSession.setCategory === 'function') {
          if (mode === 'speaker') {
            AudioSession.setCategory({
              usage: forCallType === 'video' ? 'media' : 'voice_communication',
              options: ['default_to_speaker']
            });
            console.log('📱 Capacitor AudioSession: routed to SPEAKER');
          } else {
            AudioSession.setCategory({
              usage: 'voice_communication',
              options: [] // earpiece
            });
            console.log('📱 Capacitor AudioSession: routed to EARPIECE');
          }
        }

        // Set volume stream: media for video/speaker, voice_call for audio earpiece
        const { VolumeControl } = window.Capacitor.Plugins || {};
        if (VolumeControl && typeof VolumeControl.setVolumeStream === 'function') {
          const stream = (mode === 'speaker') ? 'music' : 'voice_call';
          VolumeControl.setVolumeStream({ stream });
          console.log(`📱 Volume stream set to: ${stream}`);
        }
      }
    } catch (err) {
      console.warn('⚠️ Capacitor audio routing failed:', err.message);
    }

    // 2. Web Browser Fallback: Route via HTML5 setSinkId if supported
    if (remoteAudioRef.current && typeof remoteAudioRef.current.setSinkId === 'function' && navigator.mediaDevices && typeof navigator.mediaDevices.enumerateDevices === 'function') {
      navigator.mediaDevices.enumerateDevices()
        .then(devices => {
          const outputs = devices.filter(d => d.kind === 'audiooutput');
          const targetDevice = outputs.find(d => {
            const label = d.label.toLowerCase();
            if (mode === 'speaker') {
              return label.includes('speaker') || label.includes('loud') || label.includes('external');
            } else {
              return label.includes('earpiece') || label.includes('handset') || label.includes('receiver') || label.includes('phone');
            }
          });

          if (targetDevice) {
            remoteAudioRef.current.setSinkId(targetDevice.deviceId)
              .then(() => console.log(`✅ Browser: routed audio to ${targetDevice.label}`))
              .catch(err => console.warn('setSinkId failed:', err));
          }
        })
        .catch(err => console.warn('enumerateDevices failed:', err));
    }
  }, []);

  /**
   * ✅ ENHANCED: Play remote stream directly through HTML5 audio element
   */
  const playRemoteAudio = useCallback(async (remoteStream) => {
    if (!remoteStream) {
      console.warn('⚠️ No remote stream to play');
      return;
    }

    try {
      // Verify stream has audio tracks
      const audioTracks = remoteStream.getAudioTracks();
      if (audioTracks.length === 0) {
        console.warn('⚠️ Remote stream has no audio tracks');
        return;
      }

      // CRITICAL: Enable ALL audio tracks explicitly (long-distance fix)
      audioTracks.forEach((track, idx) => {
        track.enabled = true;
        console.log(`✅ Audio track ${idx} enabled (id: ${track.id}, state: ${track.readyState})`);
      });

      // Play through HTML audio element directly (ensures native volume key mapping and earpiece routing)
      if (remoteAudioRef.current) {
        console.log('🔊 Playing remote audio stream via HTML element');
        remoteAudioRef.current.srcObject = remoteStream;
        remoteAudioRef.current.muted = remoteAudioMuted;
        remoteAudioRef.current.volume = 1.0;
        remoteAudioRef.current.autoplay = true;

        const playPromise = remoteAudioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => console.log('✅ Remote audio playing successfully'))
            .catch(err => console.warn('⚠️ Remote audio autoplay failed:', err));
        }
      }
    } catch (err) {
      console.error('❌ Error playing remote audio:', err);
    }
  }, [remoteAudioMuted]);

  /**
   * Initiate a call (audio or video)
   * @param {string} friendId - ID of friend to call
   * @param {string} type - Call type: 'audio' or 'video'
   */
  const initiateCall = useCallback(
    async (friendId, type = 'audio') => {
      if (!socket || !user) return;
      setIsFrontCamera(true); // Ensure front camera opens by default when starting a call!
      setCalling(true);
      setCallRejected(false);
      setCallType(type || 'audio');

      // ✅ Set default audio routing: speaker for video calls, earpiece for audio calls
      const isVideo = (type === 'video');
      setIsSpeakerOn(isVideo);
      setAudioRoutingMode(isVideo ? 'speaker' : 'earpiece');

      // Apply audio routing immediately for both call types
      applyAudioRouting(isVideo ? 'speaker' : 'earpiece', type);

      // Initialize audio context early for better audio playback
      initAudioContext();

      try {
        // Request media based on call type with retry logic
        let currentStream = null;
        let retries = 3;

        while (retries > 0 && !currentStream) {
          try {
            // ✅ ENHANCED: Android-optimized media constraints
            const constraints = {
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
                // For long-distance calls, prefer higher sample rates
                sampleRate: { ideal: 48000, min: 16000 },
              },
              video: type === 'video' ? {
                width: { ideal: 640, max: 1280 },
                height: { ideal: 480, max: 720 },
                facingMode: cameraFacing,
                frameRate: { ideal: 30, max: 60 } // Android optimized
              } : false,
            };
            console.log('🎤 Requesting media for', type, 'call with constraints:', constraints);
            currentStream = await navigator.mediaDevices.getUserMedia(constraints);
            console.log('✅ Got media stream successfully');
            console.log('   Audio tracks:', currentStream.getAudioTracks().length);
            console.log('   Video tracks:', currentStream.getVideoTracks().length);

            // Verify audio is enabled
            currentStream.getAudioTracks().forEach((track, idx) => {
              track.enabled = true;
              console.log(`   ✅ Audio track ${idx} enabled (${track.label})`);
            });
            break;
          } catch (err) {
            retries--;
            if (retries > 0) {
              console.warn(`⚠️ Media request failed, retrying... (${retries} attempts left):`, err.message);
              // Wait 500ms before retry
              await new Promise(resolve => setTimeout(resolve, 500));
            } else {
              throw err;
            }
          }
        }

        setStream(currentStream);

        // Play caller ringtone
        if (callerAudioRef.current) {
          callerAudioRef.current.currentTime = 0;
          callerAudioRef.current.play().catch(err => console.warn('Ringtone play failed:', err));
        }

        // Create peer connection as initiator
        const peer = new Peer({
          initiator: true,
          trickle: false,
          stream: currentStream,
          config: { iceServers }
        });
        peerRef.current = peer;

        // Handle signal generation (send offer to peer)
        peer.on('signal', data => {
          console.log('📤 Sending call signal to:', friendId, 'from:', String(user._id));
          socket.emit('callUser', {
            to: String(friendId), // ✅ CRITICAL: Ensure friendId is String
            from: String(user._id), // ✅ CRITICAL: Ensure userId is String
            callerName: user.username,
            signal: data,
            callType: type
          });
        });

        // Handle peer connection established
        peer.on('connect', () => {
          console.log('✅ Peer connection established (initiator side)');
        });

        // Handle peer errors
        peer.on('error', err => {
          console.error('❌ Peer connection error (initiator):', err);
        });

        // Handle remote stream reception
        peer.on('stream', remoteStream => {
          console.log('🎙️ Received remote stream in initiateCall');
          setRemoteStream(remoteStream); // ✅ Set remote stream state
          console.log('   Video tracks:', remoteStream.getVideoTracks().length);
          console.log('   Audio tracks:', remoteStream.getAudioTracks().length);

          // CRITICAL: Ensure all remote audio tracks are enabled
          remoteStream.getAudioTracks().forEach(track => {
            console.log('   ✅ Enabling audio track:', track.label);
            track.enabled = true;
          });

          // Initialize audio context early
          initAudioContext();

          if (type === 'video') {
            // VIDEO CALL - Audio plays through <video> element (loudspeaker, mobile volume buttons = media volume)
            console.log('📹 Video call: attaching remote video stream (speaker mode)');
            if (userVideo.current) {
              try {
                console.log('Setting video stream to userVideo ref');
                userVideo.current.srcObject = remoteStream;
                userVideo.current.autoplay = true;
                userVideo.current.playsinline = true;
                userVideo.current.muted = false; // CRITICAL: unmuted so audio plays through speaker
                userVideo.current.volume = 1.0;
                userVideo.current.controls = false;

                // Force play
                const playPromise = userVideo.current.play();
                if (playPromise !== undefined) {
                  playPromise
                    .then(() => console.log('✅ Video playback started (audio via speaker)'))
                    .catch(err => console.warn('⚠️ Video autoplay failed:', err));
                }
              } catch (err) {
                console.error('❌ Error attaching video stream:', err);
              }
            } else {
              console.warn('⚠️ userVideo.current ref not available!');
            }

            // Also set to remoteAudioRef as backup (muted to avoid double audio)
            if (remoteAudioRef.current) {
              remoteAudioRef.current.srcObject = remoteStream;
              remoteAudioRef.current.muted = true; // muted because video element handles audio
            }

            // Force speaker routing for video calls
            applyAudioRouting('speaker', 'video');
          } else {
            // AUDIO CALL - Audio plays through <audio> element (earpiece default, mobile volume buttons = call volume)
            console.log('📱 Audio call: routing to earpiece via HTML audio element');

            // Primary: HTML audio element (ensures native volume key mapping)
            playRemoteAudio(remoteStream);

            // Set up HTML audio element for earpiece routing
            if (remoteAudioRef.current) {
              try {
                console.log('Setting audio stream to remoteAudioRef (earpiece mode)');
                remoteAudioRef.current.srcObject = remoteStream;
                remoteAudioRef.current.muted = false;
                remoteAudioRef.current.volume = 1.0;
                remoteAudioRef.current.autoplay = true;
                remoteAudioRef.current.controls = false;

                // Delay to ensure element is ready
                setTimeout(() => {
                  if (remoteAudioRef.current) {
                    const playPromise = remoteAudioRef.current.play();
                    if (playPromise !== undefined) {
                      playPromise
                        .then(() => console.log('✅ Audio playback started via HTML element (earpiece)'))
                        .catch(err => console.warn('⚠️ HTML audio playback failed:', err));
                    }
                  }
                }, 150);
              } catch (err) {
                console.error('❌ Error attaching audio stream:', err);
              }
            }

            // Force earpiece routing for audio calls
            applyAudioRouting('earpiece', 'audio');
          }
        });

        // Handle call acceptance (receive answer) - listen once to avoid duplicate handlers
        socket.once('callAccepted', signal => {
          console.log('✅ Call accepted!');

          // Clear calling timeout since call was answered
          if (callingTimeoutTimerRef.current) {
            clearTimeout(callingTimeoutTimerRef.current);
            callingTimeoutTimerRef.current = null;
          }

          setCallAccepted(true);
          setCallStarted(true);
          setCallStartTime(Date.now());
          setCallingTimeout(false);
          peer.signal(signal);
          setCalling(false);
          if (callerAudioRef.current) callerAudioRef.current.pause();
        });

        // Handle call rejection
        socket.once('callRejected', () => {
          console.log('❌ Call rejected');

          // Clear calling timeout
          if (callingTimeoutTimerRef.current) {
            clearTimeout(callingTimeoutTimerRef.current);
            callingTimeoutTimerRef.current = null;
          }

          setCalling(false);
          setCallRejected(true);
          setCallingTimeout(false);
          setTimeout(() => setCallRejected(false), 2000);
          if (callerAudioRef.current) callerAudioRef.current.pause();
          currentStream.getTracks().forEach(track => track.stop());
          setStream(null);
          setRemoteStream(null); // ✅ Clear remote stream state
        });

        // ✅ NEW: Set 30-second calling timeout - auto-end if no answer
        const timeoutTimer = setTimeout(() => {
          console.log('⏰ 30 seconds elapsed - call not answered, auto-ending');
          setCallingTimeout(true);
          setCalling(false);

          if (callerAudioRef.current) callerAudioRef.current.pause();
          if (currentStream) {
            currentStream.getTracks().forEach(track => track.stop());
            setStream(null);
          }
          setRemoteStream(null); // ✅ Clear remote stream state

          // Show timeout message for 2 seconds then clear
          setTimeout(() => {
            setCallingTimeout(false);
            setCall({});
          }, 2000);
        }, 30000); // 30 seconds

        callingTimeoutTimerRef.current = timeoutTimer;

        // store Peer instance separately (preserve `call` metadata)
        setPeerInstance(peer);
        peerRef.current = peer;
      } catch (err) {
        console.error('❌ Call initiation error:', err);
        setCalling(false);
        // User-friendly error messages
        if (err.name === 'NotAllowedError') {
          alert('Camera/microphone permission denied. Please allow access in browser settings and try again.');
        } else if (err.name === 'NotFoundError') {
          alert('Camera/microphone not found on your device.');
        } else if (err.name === 'NotReadableError') {
          alert('Cannot access camera. It may be in use by another app or browser tab. Close other browser tabs using the camera and try again.');
        } else if (err.name === 'OverconstrainedError') {
          alert('Camera does not support requested resolution. Trying with basic settings...');
          // Fallback to basic constraints without specific resolution
          try {
            const basicStream = await navigator.mediaDevices.getUserMedia({
              audio: true,
              video: type === 'video' ? true : false,
            });
            setStream(basicStream);
            setCalling(true);
            // Continue call setup with fallback stream (will be retried on next call)
            console.log('Using fallback camera settings (no specific resolution)');
          } catch (fallbackErr) {
            console.error('Fallback also failed:', fallbackErr);
            alert('Could not access media. Please check device settings.');
          }
        } else {
          alert('Error accessing camera/microphone: ' + err.message);
        }
      }
    },
    [socket, user, iceServers, cameraFacing]
  );

  /**
   * Dismiss active call notifications (Capacitor custom and standard fallback)
   */
  const dismissCallNotification = useCallback((cId) => {
    const activeId = cId || callerId || call?.from || selectedUser?._id;
    if (!activeId) {
      console.log('⚠️ dismissCallNotification: no active ID found');
      return;
    }

    if (typeof window !== 'undefined' && window.Capacitor) {
      const { AudioRoute, PushNotifications } = window.Capacitor.Plugins || {};
      const javaHashCode = (str) => {
        if (!str) return 0;
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          hash = (31 * hash + str.charCodeAt(i)) | 0;
        }
        return hash;
      };
      const notificationId = Math.abs(javaHashCode(String(activeId)));
      console.log('📱 Calculated notificationId to dismiss:', notificationId, 'for activeId:', activeId);

      if (AudioRoute && typeof AudioRoute.dismissNotification === 'function') {
        AudioRoute.dismissNotification({ id: String(notificationId) })
          .then(() => console.log('📱 Capacitor AudioRoute: successfully dismissed call notification:', notificationId))
          .catch(err => console.warn('📱 Capacitor AudioRoute dismissNotification error:', err));
      }

      if (PushNotifications && typeof PushNotifications.removeDeliveredNotifications === 'function') {
        PushNotifications.removeDeliveredNotifications({
          notifications: [{ id: String(notificationId) }]
        })
          .then(() => console.log('📱 Capacitor PushNotifications: removed call notification:', notificationId))
          .catch(err => console.warn('📱 Capacitor PushNotifications removeDeliveredNotifications error:', err));
      }
    }
  }, [callerId, call, selectedUser]);

  const answerCall = useCallback(async () => {
    if (!socket) return;
    ringtoneShouldPlayRef.current = false;

    // Clear notification immediately when answering call
    dismissCallNotification(callerId || call?.from);

    if (!callerSignal) {
      console.log('⏳ Accept clicked, but WebRTC offer signal not loaded yet. Waiting for signal...');
      setUserAcceptedCall(true);
      return;
    }

    // Initialize audio context early for better audio playback
    initAudioContext();

    try {
      // Determine if answering with video
      const wantVideo = callType === 'video' || call?.callType === 'video';

      // ✅ Set default audio routing based on answered call type
      setIsSpeakerOn(wantVideo);
      setAudioRoutingMode(wantVideo ? 'speaker' : 'earpiece');

      // Apply audio routing for answered call type
      applyAudioRouting(wantVideo ? 'speaker' : 'earpiece', wantVideo ? 'video' : 'audio');

      // Request media stream (audio + optional video) with retry logic
      let currentStream = null;
      let retries = 3;

      while (retries > 0 && !currentStream) {
        try {
          // ✅ ENHANCED: Android-optimized media constraints for answer
          const constraints = {
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
              sampleRate: { ideal: 48000, min: 16000 },
            },
            video: wantVideo ? {
              width: { ideal: 640, max: 1280 },
              height: { ideal: 480, max: 720 },
              facingMode: cameraFacing,
              frameRate: { ideal: 30, max: 60 }
            } : false,
          };
          console.log('📹 Requesting media with constraints:', constraints);
          currentStream = await navigator.mediaDevices.getUserMedia(constraints);
          console.log('✅ Got media stream successfully');
          break;
        } catch (err) {
          retries--;
          if (retries > 0) {
            console.warn(`⚠️ Media request failed, retrying... (${retries} attempts left):`, err.message);
            // Wait 500ms before retry
            await new Promise(resolve => setTimeout(resolve, 500));
          } else {
            throw err;
          }
        }
      }

      setStream(currentStream);

      // Create peer connection as non-initiator
      const peer = new Peer({
        initiator: false,
        trickle: false,
        stream: currentStream,
        config: { iceServers }
      });
      peerRef.current = peer;

      // Send answer signal back to caller
      peer.on('signal', signal => {
        console.log('📤 Sending answer signal to caller:', String(callerId));
        socket.emit('answerCall', {
          to: String(callerId), // ✅ CRITICAL: Ensure callerId is String
          signal
        });
      });

      // Handle peer connection established
      peer.on('connect', () => {
        console.log('✅ Peer connection established (answerer side)');
      });

      // Handle peer errors
      peer.on('error', err => {
        console.error('❌ Peer connection error (answerer):', err);
      });

      // Receive remote stream
      peer.on('stream', remoteStream => {
        console.log('🎙️ Received remote stream in answerCall');
        setRemoteStream(remoteStream); // ✅ Set remote stream state
        console.log('   Video tracks:', remoteStream.getVideoTracks().length);
        console.log('   Audio tracks:', remoteStream.getAudioTracks().length);

        // CRITICAL: Ensure all remote audio tracks are enabled
        remoteStream.getAudioTracks().forEach(track => {
          console.log('   ✅ Enabling audio track:', track.label);
          track.enabled = true;
        });

        // Initialize audio context early
        initAudioContext();

        if (wantVideo) {
          // VIDEO CALL - Audio plays through <video> element (loudspeaker, mobile volume buttons = media volume)
          console.log('📹 Video call: attaching remote video stream (speaker mode)');
          if (userVideo.current) {
            try {
              console.log('Setting video stream to userVideo ref');
              userVideo.current.srcObject = remoteStream;
              userVideo.current.autoplay = true;
              userVideo.current.playsinline = true;
              userVideo.current.muted = false; // CRITICAL: unmuted so audio plays through speaker
              userVideo.current.volume = 1.0;
              userVideo.current.controls = false;

              // Force play
              const playPromise = userVideo.current.play();
              if (playPromise !== undefined) {
                playPromise
                  .then(() => console.log('✅ Video playback started (audio via speaker)'))
                  .catch(err => console.warn('⚠️ Video autoplay failed:', err));
              }
            } catch (err) {
              console.error('❌ Error attaching video stream:', err);
            }
          } else {
            console.warn('⚠️ userVideo.current ref not available!');
          }

          // Also set to remoteAudioRef as backup (muted to avoid double audio)
          if (remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = remoteStream;
            remoteAudioRef.current.muted = true; // muted because video element handles audio
          }

          // Force speaker routing for video calls
          applyAudioRouting('speaker', 'video');
        } else {
          // AUDIO CALL - Audio plays through <audio> element (earpiece default, mobile volume buttons = call volume)
          console.log('📱 Audio call: routing to earpiece via HTML audio element');

          // Primary: HTML audio element
          playRemoteAudio(remoteStream);

          // Set up HTML audio element for earpiece routing
          if (remoteAudioRef.current) {
            try {
              console.log('Setting audio stream to remoteAudioRef (earpiece mode)');
              remoteAudioRef.current.srcObject = remoteStream;
              remoteAudioRef.current.muted = false;
              remoteAudioRef.current.volume = 1.0;
              remoteAudioRef.current.autoplay = true;
              remoteAudioRef.current.controls = false;

              // Delay to ensure element is ready
              setTimeout(() => {
                if (remoteAudioRef.current) {
                  const playPromise = remoteAudioRef.current.play();
                  if (playPromise !== undefined) {
                    playPromise
                      .then(() => console.log('✅ Audio playback started via HTML element (earpiece)'))
                      .catch(err => console.warn('⚠️ HTML audio playback failed:', err));
                  }
                }
              }, 150);
            } catch (err) {
              console.error('❌ Error attaching audio stream:', err);
            }
          }

          // Force earpiece routing for audio calls
          applyAudioRouting('earpiece', 'audio');
        }
      });

      // Connect to caller's signal
      peer.signal(callerSignal);

      // Update states
      setCallAccepted(true);
      setReceivingCall(false);
      setCallStarted(true);
      setCallStartTime(Date.now());
      // store Peer instance separately (do not overwrite `call` metadata)
      setPeerInstance(peer);

      if (receiverAudioRef.current) {
        receiverAudioRef.current.pause();
        receiverAudioRef.current.currentTime = 0;
      }

      console.log('✅ Call answered successfully');
    } catch (err) {
      console.error('❌ Error answering call:', err);
      setReceivingCall(false);
      setCall({});
      if (err.name === 'NotAllowedError') {
        alert('Camera/microphone permission denied. Please allow access in browser settings.');
      } else if (err.name === 'NotFoundError') {
        alert('Camera/microphone not found on your device.');
      } else if (err.name === 'NotReadableError') {
        alert('Cannot access camera. It may be in use by another app or browser tab.');
      } else {
        alert('Error accessing media: ' + err.message);
      }
    }
  }, [socket, callerSignal, callerId, callType, call, iceServers, cameraFacing]);

  /**
   * Reject an incoming call
   */
  const rejectCall = useCallback(() => {
    // Clear notification immediately when rejecting call
    dismissCallNotification(call?.from);

    socket.emit('rejectCall', { to: call.from });
    setReceivingCall(false);
    setCall({});
    setCallerSignal(null);
    setCallerId(null);
    ringtoneShouldPlayRef.current = false;
    if (receiverAudioRef.current) receiverAudioRef.current.pause();
  }, [socket, call, dismissCallNotification]);

  /**
   * End the current call
   */
  const endCall = useCallback(() => {
    console.log('🛑 endCall triggered - stopping all tracks and notifying peer');

    // Clear call notification immediately when ending call
    dismissCallNotification();

    setCallStarted(false);
    setCallAccepted(false);
    setCalling(false);
    setReceivingCall(false);
    setIsFrontCamera(true); // Reset to front camera by default for the next call!
    ringtoneShouldPlayRef.current = false;

    if (stream) {
      stream.getTracks().forEach(track => {
        console.log('🎤 Stopping track:', track.kind);
        track.stop();
      });
      setStream(null);
    }
    if (callerAudioRef.current) callerAudioRef.current.pause();
    if (receiverAudioRef.current) receiverAudioRef.current.pause();
    if (remoteAudioRef.current) remoteAudioRef.current.pause();

    // Close audio context
    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close().then(() => {
        console.log('Audio context closed');
        setAudioContext(null);
        setRemoteGainNode(null);
      }).catch(err => console.warn('Error closing audio context:', err));
    }

    // Determine who to notify based on call state
    let recipientId = null;

    // If we have selectedUser, use that (we're the initiator)
    if (selectedUser?._id) {
      recipientId = selectedUser._id;
    }
    // If we received the call, notify the caller
    else if (call?.from) {
      recipientId = call.from;
    }

    // Notify peer about call end
    if (socket && recipientId) {
      console.log('📴 Emitting endCall to:', String(recipientId));
      try {
        socket.emit('endCall', { to: String(recipientId) }); // ✅ CRITICAL: Ensure recipientId is String
      } catch (error) {
        console.error('❌ Error emitting endCall:', error);
      }
    } else {
      console.warn('⚠️ Could not emit endCall - socket or recipientId missing', {
        hasSocket: !!socket,
        recipientId,
        hasSelectedUser: !!selectedUser?._id,
        hasCallFrom: !!call?.from
      });
    }

    // Clear call metadata
    setCall({});
    setRemoteStream(null); // ✅ Clear remote stream state
    setCallStartTime(null);
    setCallDuration('00:00');
    setIsMicrophoneMuted(false);
    setIsCameraOff(false);
  }, [socket, stream, selectedUser, call, dismissCallNotification]);

  /**
   * Handle incoming call notification
   */
  const handleIncomingCall = useCallback(
    ({ from, signal, callerName, callType: incomingType }) => {
      console.log('📲 Incoming call from:', callerName, 'ID:', from, 'type:', incomingType);
      setIsFrontCamera(true); // Ensure front camera opens by default when answering!
      setReceivingCall(true);
      setCall({ from, callerName, callType: incomingType || 'audio' });
      setCallType(incomingType || 'audio');
      if (signal) {
        setCallerSignal(signal);
      }
      setCallerId(from);
    },
    []
  );

  /**
   * ✅ Handle busy signal (simultaneous calls detected)
   */
  const handleBusyCall = useCallback(
    ({ from, reason, message }) => {
      console.log('🚫 BUSY SIGNAL RECEIVED:', { from, reason, message });

      // Stop current streams
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      setRemoteStream(null); // ✅ Clear remote stream state

      // Show busy indicator
      setCallBusy(true);
      setCalling(false);

      // Play busy tone if available
      try {
        const busyAudio = new Audio('/busy.mp3');
        busyAudio.loop = true;
        busyAudio.play().catch(err => console.warn('Could not play busy tone:', err));
      } catch (err) {
        console.warn('Error initializing busy audio:', err);
      }

      // Set 5-second auto-end timer (both audio & video calls)
      const timer = setTimeout(() => {
        console.log('⏰ 5 seconds elapsed - auto-ending busy call');
        setCallBusy(false);
        setCalling(false);
        setCall({});
        setCallStarted(false);
        setCallAccepted(false);
      }, 5000);

      setBusyAutoEndTimer(timer);
    },
    [stream]
  );

  /**
   * Toggle microphone (mute/unmute)
   */
  const toggleMicrophone = useCallback(() => {
    if (stream) {
      const newMutedState = !isMicrophoneMuted;

      // Mute local stream tracks (this cleanly mutes sending stream without dropping connection)
      stream.getAudioTracks().forEach(track => {
        track.enabled = !newMutedState;
      });

      setIsMicrophoneMuted(newMutedState);
    }
  }, [stream, isMicrophoneMuted]);

  /**
   * Toggle camera on/off
   */
  const toggleCamera = useCallback(() => {
    if (stream) {
      const newCameraState = !isCameraOff;
      stream.getVideoTracks().forEach(track => {
        track.enabled = !newCameraState;
      });
      setIsCameraOff(newCameraState);
    }
  }, [stream, isCameraOff]);

  /**
   * ✅ NEW: Toggle remote speaker volume (clean, non-interrupting method)
   */
  const toggleRemoteSpeaker = useCallback(() => {
    const wasMuted = remoteAudioMuted;
    const newMuted = !wasMuted;
    setRemoteAudioMuted(newMuted);

    if (remoteAudioRef.current) {
      remoteAudioRef.current.muted = newMuted;
      console.log('🔊 Remote audio element muted state set to:', newMuted);
    } else {
      console.warn('⚠️ No remote audio element available to toggle');
    }
  }, [remoteAudioMuted]);

  /**
   * ✅ NEW: Toggle speaker phone mode (earpiece vs speaker)
   * This controls physical audio routing for native Android and mobile web
   */
  const toggleSpeakerPhone = useCallback(() => {
    const newMode = audioRoutingMode === 'speaker' ? 'earpiece' : 'speaker';
    setAudioRoutingMode(newMode);
    setIsSpeakerOn(newMode === 'speaker');

    console.log(`🔊 Toggled speaker phone: ${audioRoutingMode} → ${newMode}`);

    // For audio calls: when switching to speaker, unmute the audio element
    // When switching to earpiece, keep unmuted but route to earpiece device
    if (remoteAudioRef.current) {
      remoteAudioRef.current.muted = false;
      remoteAudioRef.current.volume = 1.0;
    }

    // Apply unified audio routing (handles Capacitor + browser fallback)
    applyAudioRouting(newMode, callType);
  }, [audioRoutingMode, callType, applyAudioRouting]);

  /**
   * Attach local stream to self-view (like WhatsApp - small PiP in corner)
   */
  useEffect(() => {
    if (stream && selfVideoRef.current && callType === 'video') {
      selfVideoRef.current.srcObject = stream;
      selfVideoRef.current.muted = true; // Mute self-audio to avoid echo
      selfVideoRef.current.autoplay = true;
      selfVideoRef.current.playsinline = true;
      selfVideoRef.current.play().catch(err => console.warn('Self-view autoplay failed:', err));
    }
  }, [stream, callType]);

  // 🔔 Reactive receiver ringtone lifecycle management (WhatsApp style)
  useEffect(() => {
    if (receivingCall && !callAccepted && !callEnded) {
      if (receiverAudioRef.current) {
        ringtoneShouldPlayRef.current = true;
        receiverAudioRef.current.currentTime = 0;
        const playPromise = receiverAudioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            if (!ringtoneShouldPlayRef.current) {
              console.log('🔔 Stopping late-triggered ringtone play promise');
              if (receiverAudioRef.current) {
                receiverAudioRef.current.pause();
                receiverAudioRef.current.currentTime = 0;
              }
            }
          }).catch(err => {
            console.warn('🔔 Ringtone playback failed or was interrupted:', err.message);
          });
        }
      }
    } else {
      ringtoneShouldPlayRef.current = false;
      if (receiverAudioRef.current) {
        receiverAudioRef.current.pause();
        receiverAudioRef.current.currentTime = 0;
      }
    }
  }, [receivingCall, callAccepted, callEnded]);

  /**
   * Switch camera facing mode (front <-> back)
   */
  const switchCamera = useCallback(async () => {
    // 1. Check switching lock and reject additional taps
    if (switchingCameraRef.current) {
      console.log('🔄 [SwitchCamera] Switch already in progress. Ignoring tap.');
      return;
    }

    // Lock and set state
    switchingCameraRef.current = true;
    setSwitchingCamera(true);

    const targetIsFront = !isFrontCamera;
    const targetFacingMode = targetIsFront ? "user" : { exact: "environment" };

    console.log(`🔄 [SwitchCamera] Switching from ${isFrontCamera ? 'Front' : 'Rear'} to ${targetIsFront ? 'Front' : 'Rear'}`);

    let newStream = null;

    try {
      // 2. Properly stop previous video tracks before requesting the new camera
      if (stream) {
        const videoTracks = stream.getVideoTracks();
        for (const track of videoTracks) {
          track.stop();
          await Promise.resolve(track.stop()); // Await as requested
        }
        // If stream has a stop method, call and await it
        if (typeof stream.stop === 'function') {
          await stream.stop();
        }
      }

      // 3. Request the new camera stream using correct constraints and fallbacks
      try {
        const constraints = {
          video: {
            facingMode: targetFacingMode,
            width: { ideal: 640 },
            height: { ideal: 480 }
          }
        };
        console.log('🔄 [SwitchCamera] Attempting main constraints:', constraints);
        newStream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        console.warn('⚠️ [SwitchCamera] Main constraints failed, attempting fallback constraints:', err);
        try {
          const fallbackConstraints = {
            video: {
              facingMode: targetIsFront ? "user" : "environment"
            }
          };
          console.log('🔄 [SwitchCamera] Attempting fallback constraints (environment fallback):', fallbackConstraints);
          newStream = await navigator.mediaDevices.getUserMedia(fallbackConstraints);
        } catch (fallbackErr) {
          console.warn('⚠️ [SwitchCamera] Fallback constraints failed, attempting final fallback (any video):', fallbackErr);
          try {
            const finalConstraints = { video: true };
            newStream = await navigator.mediaDevices.getUserMedia(finalConstraints);
          } catch (finalErr) {
            console.error('❌ [SwitchCamera] All camera switch attempts failed:', finalErr);
            throw finalErr;
          }
        }
      }

      if (newStream) {
        const newVideoTrack = newStream.getVideoTracks()[0];
        if (!newVideoTrack) {
          throw new Error("No video tracks found in new stream.");
        }

        // Preserve existing audio tracks from the active stream
        const audioTracks = stream ? stream.getAudioTracks() : [];
        audioTracks.forEach(track => {
          track.enabled = !isMicrophoneMuted;
        });

        // 4. Replace the outgoing RTCRtpSender video track instead of recreating PeerConnection
        if (peerRef.current && peerRef.current._pc && typeof peerRef.current._pc.getSenders === 'function') {
          const senders = peerRef.current._pc.getSenders();
          const videoSender = senders.find(s => s.track && s.track.kind === 'video');
          if (videoSender) {
            console.log('🔄 [SwitchCamera] Replacing RTCRtpSender video track...');
            await videoSender.replaceTrack(newVideoTrack);
            console.log('✅ [SwitchCamera] Successfully replaced sender video track');
          } else {
            console.warn('⚠️ [SwitchCamera] No RTCRtpSender video track found to replace');
          }
        }

        // Construct new MediaStream with same audio tracks and new video track
        const merged = new MediaStream([...audioTracks, newVideoTrack].filter(Boolean));
        setStream(merged);

        // 5. Toggle camera state ONLY after successful switch
        setIsFrontCamera(targetIsFront);
        console.log('✅ [SwitchCamera] Camera switch completed successfully!');
      }
    } catch (error) {
      console.error('❌ [SwitchCamera] Camera switch failed:', error);
    } finally {
      // Release lock and update state
      switchingCameraRef.current = false;
      setSwitchingCamera(false);
    }
  }, [isFrontCamera, stream, isMicrophoneMuted]);

  // ✅ Cleanup busy call timer on unmount or when busy state changes
  useEffect(() => {
    return () => {
      if (busyAutoEndTimer) {
        console.log('Clearing busy auto-end timer');
        clearTimeout(busyAutoEndTimer);
      }
    };
  }, [busyAutoEndTimer]);

  // ✅ Cleanup calling timeout timer on unmount or when calling ends
  useEffect(() => {
    return () => {
      if (callingTimeoutTimerRef.current) {
        console.log('Clearing calling timeout timer');
        clearTimeout(callingTimeoutTimerRef.current);
      }
    };
  }, []);

  // ✅ Deferred Call Accept: Trigger answerCall once WebRTC offer signal is delivered
  useEffect(() => {
    if (userAcceptedCall && callerSignal && socket) {
      console.log('🔄 Offer signal received after user tapped Accept. Connecting WebRTC call...');
      setUserAcceptedCall(false);
      answerCall();
    }
  }, [userAcceptedCall, callerSignal, socket, answerCall]);

  // Return all call state and functions
  return {
    // Refs (myVideo removed)
    userVideo,
    selfVideoRef, // Self-view reference for own camera feed
    remoteAudioRef,
    callerAudioRef,
    receiverAudioRef,

    // State
    callAccepted,
    callEnded,
    stream,
    remoteStream, // ✅ NEW: Track remote WebRTC stream state
    call,
    receivingCall,
    callerSignal,
    callerId,
    calling,
    callRejected,
    callBusy, // ✅ NEW: Busy signal state
    callingTimeout, // ✅ NEW: 30-sec calling timeout state
    callStarted,
    callStartTime,
    callDuration,
    callType,
    isMicrophoneMuted,
    isCameraOff,
    isSpeakerOn, // ✅ NEW: Speaker phone state
    remoteAudioMuted, // ✅ NEW: Remote audio mute state
    audioRoutingMode, // ✅ NEW: Audio routing mode (speaker/earpiece)
    cameraFacing,
    isFrontCamera,
    switchingCamera,

    // State setters
    setCallDuration,
    setCallAccepted,
    setCallEnded,
    setStream,
    setRemoteStream, // ✅ NEW: Track remote WebRTC stream state setter
    setCall,
    setReceivingCall,
    setCallerSignal,
    setCallerId,
    setCalling,
    setCallRejected,
    setCallBusy, // ✅ NEW: Busy signal setter
    setCallingTimeout, // ✅ NEW: Calling timeout setter
    setCallStarted,
    setCallStartTime,
    setCallType,
    setIsSpeakerOn, // ✅ NEW: Speaker phone setter
    setRemoteAudioMuted, // ✅ NEW: Remote audio mute setter
    setAudioRoutingMode, // ✅ NEW: Audio routing mode setter

    // Functions
    initiateCall,
    answerCall,
    rejectCall,
    endCall,
    handleIncomingCall,
    handleBusyCall, // ✅ NEW: Busy signal handler
    toggleMicrophone,
    toggleCamera,
    switchCamera,
    toggleRemoteSpeaker,
    toggleSpeakerPhone, // ✅ Speaker phone toggle (earpiece/speaker routing)
    applyAudioRouting, // ✅ Audio routing helper for external use
    dismissCallNotification, // ✅ Clear call notification helper
  };
};

export default useVideoCall;