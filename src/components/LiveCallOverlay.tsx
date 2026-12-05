import React, { useState, useEffect, useRef } from 'react';
import type { Socket } from 'socket.io-client';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  UserCheck,
  Radio,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

interface LiveCallOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  socket: Socket | null;
  sessionId: string;
  visitorName: string;
}

type CallStatus =
  | 'initializing'
  | 'ringing'
  | 'connecting'
  | 'connected'
  | 'ended'
  | 'rejected'
  | 'noanswer'
  | 'error';

const RING_TIMEOUT_MS = 45000; // admin app ko 45 second milte hain call uthane ke liye

export const LiveCallOverlay: React.FC<LiveCallOverlayProps> = ({
  isOpen,
  onClose,
  socket,
  sessionId,
  visitorName
}) => {
  const { lang } = useLanguage();
  const { settings, telHref } = useSiteSettings();
  const isAr = lang === 'ar';

  const [callStatus, setCallStatusState] = useState<CallStatus>('initializing');
  const [errorMessage, setErrorMessage] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState<number[]>([15, 25, 40, 20, 35, 18, 30]);

  // Latest values kept in refs so async callbacks never use stale data
  const socketRef = useRef<Socket | null>(socket);
  const sessionIdRef = useRef(sessionId);
  const visitorNameRef = useRef(visitorName);
  socketRef.current = socket;
  sessionIdRef.current = sessionId;
  visitorNameRef.current = visitorName;

  const statusRef = useRef<CallStatus>('initializing');
  const durationRef = useRef(0);
  const callStartedRef = useRef(false); // call:initiate server ko ja chuka hai
  const endedRef = useRef(false); // call:end pehle hi bheja ja chuka hai
  const remoteDescSetRef = useRef(false);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const ringOscillatorRef = useRef<OscillatorNode | null>(null);
  const ringIntervalRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const ringTimeoutRef = useRef<number | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

  const setCallStatus = (s: CallStatus) => {
    statusRef.current = s;
    setCallStatusState(s);
  };

  // ---------- Open / close lifecycle ----------
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    startCall(() => cancelled);

    return () => {
      cancelled = true;
      // Agar overlay band ho gaya aur call abhi chal rahi thi to dusri side ko batao
      if (callStartedRef.current && !endedRef.current) {
        endedRef.current = true;
        socketRef.current?.emit('call:end', {
          sessionId: sessionIdRef.current,
          duration: durationRef.current,
          status: durationRef.current > 0 ? 'completed' : 'cancelled'
        });
      }
      cleanupCall();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // ---------- Socket signaling listeners ----------
  useEffect(() => {
    if (!socket || !isOpen) return;

    const handleCallAnswer = async (payload: { sdp?: any }) => {
      const pc = peerConnectionRef.current;
      if (!payload?.sdp || !pc || remoteDescSetRef.current) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        remoteDescSetRef.current = true;

        // Jo ICE candidates answer se pehle aa gaye the unhe ab add karo
        for (const c of pendingCandidatesRef.current) {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(c));
          } catch (err) {
            console.error('Buffered ICE add error:', err);
          }
        }
        pendingCandidatesRef.current = [];

        stopRingtone();
        clearRingTimeout();
        if (statusRef.current !== 'connected') setCallStatus('connecting');
      } catch (err) {
        console.error('Error handling call:answer:', err);
      }
    };

    const handleIceCandidate = async (payload: { candidate?: any }) => {
      if (!payload?.candidate) return;
      const pc = peerConnectionRef.current;
      if (!pc || !remoteDescSetRef.current) {
        pendingCandidatesRef.current.push(payload.candidate);
        return;
      }
      try {
        await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
      } catch (err) {
        console.error('Error adding ICE candidate:', err);
      }
    };

    const handleCallEnded = (payload: { status?: string }) => {
      if (endedRef.current && statusRef.current === 'ended') return;
      endedRef.current = true;
      const st = payload?.status;
      if (st === 'rejected') setCallStatus('rejected');
      else if (st === 'missed') setCallStatus('noanswer');
      else setCallStatus('ended');
      cleanupCall();
      scheduleClose(1800);
    };

    socket.on('call:answer', handleCallAnswer);
    socket.on('call:ice_candidate', handleIceCandidate);
    socket.on('call:ended', handleCallEnded);

    return () => {
      socket.off('call:answer', handleCallAnswer);
      socket.off('call:ice_candidate', handleIceCandidate);
      socket.off('call:ended', handleCallEnded);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, isOpen]);

  // ---------- Helpers ----------
  const scheduleClose = (ms: number) => {
    if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = window.setTimeout(() => {
      closeTimeoutRef.current = null;
      onClose();
    }, ms);
  };

  const clearRingTimeout = () => {
    if (ringTimeoutRef.current) {
      window.clearTimeout(ringTimeoutRef.current);
      ringTimeoutRef.current = null;
    }
  };

  const getAudioCtx = (): AudioContext | null => {
    try {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        return audioContextRef.current;
      }
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      return ctx;
    } catch {
      return null;
    }
  };

  const startRingtone = () => {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      stopRingtone();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      ringOscillatorRef.current = osc;

      let on = true;
      ringIntervalRef.current = window.setInterval(() => {
        on = !on;
        gain.gain.setValueAtTime(on ? 0.04 : 0, ctx.currentTime);
      }, 1800);
    } catch {
      // autoplay policy
    }
  };

  const stopRingtone = () => {
    if (ringIntervalRef.current) {
      window.clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    try {
      if (ringOscillatorRef.current) {
        ringOscillatorRef.current.stop();
        ringOscillatorRef.current.disconnect();
        ringOscillatorRef.current = null;
      }
    } catch {
      // already stopped
    }
  };

  const fetchIceServers = async (): Promise<RTCIceServer[]> => {
    try {
      const res = await fetch('/api/rtc-config');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.iceServers) && data.iceServers.length) return data.iceServers;
      }
    } catch {
      // fallback below
    }
    return [{ urls: 'stun:stun.l.google.com:19302' }];
  };

  const startVisualizerLoop = () => {
    const dataArray = new Uint8Array(16);
    const update = () => {
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        setAudioLevel([
          Math.max(12, dataArray[1] / 3),
          Math.max(15, dataArray[3] / 2.5),
          Math.max(20, dataArray[5] / 2.2),
          Math.max(25, dataArray[7] / 2.0),
          Math.max(20, dataArray[9] / 2.2),
          Math.max(15, dataArray[11] / 2.5),
          Math.max(12, dataArray[13] / 3)
        ]);
      }
      animFrameRef.current = requestAnimationFrame(update);
    };
    animFrameRef.current = requestAnimationFrame(update);
  };

  const transitionToConnected = () => {
    if (statusRef.current === 'connected' || endedRef.current) return;
    stopRingtone();
    clearRingTimeout();
    setCallStatus('connected');
    if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = window.setInterval(() => {
      durationRef.current += 1;
      setCallDuration(durationRef.current);
    }, 1000);
  };

  // ---------- Start call (visitor -> admin app) ----------
  const startCall = async (isCancelled: () => boolean) => {
    setCallStatus('initializing');
    setErrorMessage('');
    setCallDuration(0);
    setIsMuted(false);
    durationRef.current = 0;
    endedRef.current = false;
    callStartedRef.current = false;
    remoteDescSetRef.current = false;
    pendingCandidatesRef.current = [];

    const sock = socketRef.current;
    if (!sock || !sock.connected) {
      setCallStatus('error');
      setErrorMessage(
        isAr
          ? 'لا يوجد اتصال بالخادم. يرجى بدء المحادثة أولاً والمحاولة مرة أخرى.'
          : 'Not connected to the dispatch server. Please start the chat first and try again.'
      );
      return;
    }

    try {
      // 1. Microphone
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      if (isCancelled()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      localStreamRef.current = stream;

      // 2. Visualizer
      const ctx = getAudioCtx();
      if (ctx) {
        if (ctx.state === 'suspended') await ctx.resume();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);
        analyserRef.current = analyser;
        startVisualizerLoop();
      }

      // 3. Peer connection (STUN + optional TURN from server)
      const iceServers = await fetchIceServers();
      if (isCancelled()) return;

      const pc = new RTCPeerConnection({ iceServers });
      peerConnectionRef.current = pc;
      stream.getAudioTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = (e) => {
        if (e.candidate) {
          socketRef.current?.emit('call:ice_candidate', {
            sessionId: sessionIdRef.current,
            candidate: e.candidate.toJSON()
          });
        }
      };

      pc.ontrack = (e) => {
        if (remoteAudioRef.current) {
          const remoteStream =
            e.streams && e.streams[0] ? e.streams[0] : new MediaStream([e.track]);
          remoteAudioRef.current.srcObject = remoteStream;
          remoteAudioRef.current.play().catch(() => {});
        }
      };

      pc.oniceconnectionstatechange = () => {
        const iceState = pc.iceConnectionState;
        if (iceState === 'connected' || iceState === 'completed') {
          transitionToConnected();
        } else if (iceState === 'failed') {
          setCallStatus('error');
          setErrorMessage(
            isAr
              ? 'فشل الاتصال الصوتي. تحقق من الشبكة وحاول مجدداً.'
              : 'Audio connection failed. Please check your network and try again.'
          );
        }
      };

      pc.onconnectionstatechange = () => {
        const st = pc.connectionState;
        if (st === 'connected') {
          transitionToConnected();
        } else if (st === 'failed') {
          setCallStatus('error');
          setErrorMessage(
            isAr
              ? 'فشل الاتصال الصوتي. تحقق من الشبكة وحاول مجدداً.'
              : 'Audio connection failed. Please check your network and try again.'
          );
        }
      };

      // 4. Offer -> signaling server -> admin Android app
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      if (isCancelled()) return;

      callStartedRef.current = true;
      sock.emit('call:initiate', {
        sessionId: sessionIdRef.current,
        callerName: visitorNameRef.current
      });
      sock.emit('call:offer', {
        sessionId: sessionIdRef.current,
        sdp: pc.localDescription ?? offer
      });

      setCallStatus('ringing');
      startRingtone();

      // Koi admin jawab na de to call khatam (koi fake auto-answer nahi)
      ringTimeoutRef.current = window.setTimeout(() => {
        if (statusRef.current === 'ringing' && !endedRef.current) {
          endedRef.current = true;
          socketRef.current?.emit('call:end', {
            sessionId: sessionIdRef.current,
            duration: 0,
            status: 'missed'
          });
          setCallStatus('noanswer');
          cleanupCall();
          scheduleClose(2200);
        }
      }, RING_TIMEOUT_MS);
    } catch (err: any) {
      console.error('Call initialization error:', err);
      setCallStatus('error');
      setErrorMessage(
        isAr
          ? 'تعذر الوصول إلى الميكروفون. يرجى السماح بصلاحية الصوت والمحاولة مجدداً.'
          : 'Could not access microphone. Please grant audio permissions and try again.'
      );
      cleanupCall();
    }
  };

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setIsMuted(!audioTrack.enabled);
    }
  };

  const toggleSpeaker = () => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.muted = !remoteAudioRef.current.muted;
      setIsSpeakerMuted(remoteAudioRef.current.muted);
    }
  };

  const handleEndCall = () => {
    if (callStartedRef.current && !endedRef.current) {
      endedRef.current = true;
      socketRef.current?.emit('call:end', {
        sessionId: sessionIdRef.current,
        duration: durationRef.current,
        status: durationRef.current > 0 ? 'completed' : 'cancelled'
      });
    }
    endedRef.current = true;
    setCallStatus('ended');
    cleanupCall();
    scheduleClose(900);
  };

  const cleanupCall = () => {
    stopRingtone();
    clearRingTimeout();

    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    analyserRef.current = null;

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.oniceconnectionstatechange = null;
      peerConnectionRef.current.onconnectionstatechange = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch {
        // ignore
      }
    }
    audioContextRef.current = null;
    remoteDescSetRef.current = false;
    pendingCandidatesRef.current = [];
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!isOpen) return null;

  const statusText = (() => {
    switch (callStatus) {
      case 'initializing':
        return isAr ? 'جاري تجهيز الميكروفون...' : 'Requesting Audio Permission...';
      case 'ringing':
        return isAr ? 'جاري الاتصال بغرفة العمليات...' : 'Calling UAE Dispatch Operations...';
      case 'connecting':
        return isAr ? 'تم الرد، جاري توصيل الصوت...' : 'Answered — connecting audio...';
      case 'connected':
        return isAr ? 'المكالمة متصلة مباشرة 🟢' : 'Live Call Connected 🟢';
      case 'rejected':
        return isAr ? 'تم رفض المكالمة' : 'Call Declined';
      case 'noanswer':
        return isAr ? 'لا يوجد رد. حاول مرة أخرى أو راسلنا.' : 'No answer. Please try again or send a message.';
      case 'ended':
        return isAr ? 'تم إنهاء المكالمة' : 'Call Ended';
      case 'error':
        return isAr ? 'خطأ في الاتصال' : 'Call Failed';
    }
  })();

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-5 text-white animate-in fade-in zoom-in-95 duration-200 rounded-2xl"
    >
      <audio ref={remoteAudioRef} autoPlay playsInline />

      {/* Top Header */}
      <div className="flex items-center justify-between text-xs text-white/80 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="font-semibold uppercase tracking-wider text-[11px]">
            {isAr ? 'اتصال صوتي مباشر مشفر' : 'Live Voice Call · Encrypted'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-xs bg-white/10 px-2 py-0.5 rounded-md">
          <Clock className="w-3.5 h-3.5 text-amber-300" />
          <span>{callStatus === 'connected' ? formatTimer(callDuration) : '00:00'}</span>
        </div>
      </div>

      {/* Center */}
      <div className="my-auto text-center space-y-4">
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
          {callStatus === 'ringing' && (
            <>
              <div className="absolute inset-0 rounded-full bg-[#A9212A]/40 animate-ping" />
              <div className="absolute -inset-3 rounded-full border border-red-500/30 animate-pulse" />
            </>
          )}
          {callStatus === 'connected' && (
            <div className="absolute -inset-2 rounded-full border-2 border-emerald-500/60 animate-pulse" />
          )}
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#8E1B22] to-[#A9212A] border-2 border-amber-400/80 flex items-center justify-center shadow-lg relative z-10">
            <UserCheck className="w-10 h-10 text-white" />
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white tracking-tight">
            {isAr ? 'عمليات نمرة يوسف · الإمارات' : 'Nimra Yousif Dispatch Desk'}
          </h2>
          <p className="text-xs text-amber-300/90 font-medium">{statusText}</p>
          <p className="text-[11px] text-white/60 px-2">
            {isAr ? settings.address_ar : settings.address_en}
          </p>
        </div>

        {callStatus === 'connected' && (
          <div className="flex items-center justify-center gap-1.5 h-10 pt-2">
            {audioLevel.map((lvl, idx) => (
              <span
                key={idx}
                style={{ height: `${Math.min(36, Math.max(6, lvl))}px` }}
                className="w-1.5 rounded-full bg-emerald-400 transition-all duration-75"
              />
            ))}
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-950/80 border border-red-700/60 text-red-200 text-xs px-3 py-2.5 rounded-xl space-y-2 max-w-xs mx-auto">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-amber-300 font-semibold px-3 py-1.5 rounded-lg text-[11px] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{isAr ? `اتصال مباشر: ${settings.phone}` : `Direct Call: ${settings.phone}`}</span>
            </a>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="border-t border-white/10 pt-4 flex items-center justify-center gap-4">
        {(callStatus === 'connected' || callStatus === 'connecting') && (
          <>
            <button
              type="button"
              onClick={toggleMute}
              className={`p-3.5 rounded-full border transition-all ${
                isMuted
                  ? 'bg-amber-600 border-amber-400 text-white'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              }`}
              title={isMuted ? 'Unmute' : 'Mute'}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={toggleSpeaker}
              className={`p-3.5 rounded-full border transition-all ${
                isSpeakerMuted
                  ? 'bg-amber-600 border-amber-400 text-white'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
              }`}
              title={isSpeakerMuted ? 'Unmute Speaker' : 'Mute Speaker'}
              aria-label={isSpeakerMuted ? 'Unmute Speaker' : 'Mute Speaker'}
            >
              {isSpeakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={callStatus === 'error' ? () => { cleanupCall(); onClose(); } : handleEndCall}
          className="p-3.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-transform active:scale-95 flex items-center justify-center"
          title={isAr ? 'إنهاء المكالمة' : 'End Call'}
          aria-label="End Call"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
