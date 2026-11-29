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
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface LiveCallOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  socket: Socket | null;
  sessionId: string;
  visitorName: string;
}

export const LiveCallOverlay: React.FC<LiveCallOverlayProps> = ({
  isOpen,
  onClose,
  socket,
  sessionId,
  visitorName
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const [callStatus, setCallStatus] = useState<
    'initializing' | 'ringing' | 'connected' | 'ended' | 'error'
  >('initializing');
  const [errorMessage, setErrorMessage] = useState('');
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [audioLevel, setAudioLevel] = useState<number[]>([15, 25, 40, 20, 35, 18, 30]);

  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const ringOscillatorRef = useRef<OscillatorNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const simulatedAnswerTimerRef = useRef<number | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Call when modal opens
  useEffect(() => {
    if (!isOpen) {
      cleanupCall();
      return;
    }

    startCall();

    return () => {
      cleanupCall();
    };
  }, [isOpen]);

  // Handle Socket Events for WebRTC Call Signaling
  useEffect(() => {
    if (!socket || !isOpen) return;

    const handleCallAnswer = async (payload: { sdp?: any }) => {
      if (!payload?.sdp || !peerConnectionRef.current) return;
      try {
        await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
        transitionToConnected();
      } catch (err) {
        console.error('Error handling call:answer:', err);
      }
    };

    const handleIceCandidate = async (payload: { candidate?: any }) => {
      if (!payload?.candidate || !peerConnectionRef.current) return;
      try {
        await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
      } catch (err) {
        console.error('Error adding ICE candidate:', err);
      }
    };

    const handleCallEnded = () => {
      setCallStatus('ended');
      setTimeout(() => {
        onClose();
      }, 1500);
    };

    socket.on('call:answer', handleCallAnswer);
    socket.on('call:ice_candidate', handleIceCandidate);
    socket.on('call:ended', handleCallEnded);

    return () => {
      socket.off('call:answer', handleCallAnswer);
      socket.off('call:ice_candidate', handleIceCandidate);
      socket.off('call:ended', handleCallEnded);
    };
  }, [socket, isOpen]);

  // Start telephone ring tone via synthetic Web Audio oscillator
  const startRingtone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime); // 440 Hz standard ring frequency
      gain.gain.setValueAtTime(0.04, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      ringOscillatorRef.current = osc;

      // Pulse ringtone: 2s on, 3s off
      let on = true;
      const interval = setInterval(() => {
        if (!audioContextRef.current) {
          clearInterval(interval);
          return;
        }
        if (on) {
          gain.gain.setValueAtTime(0, ctx.currentTime);
          on = false;
        } else {
          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          on = true;
        }
      }, 1800);
    } catch {
      // AudioContext policy fallback
    }
  };

  const stopRingtone = () => {
    try {
      if (ringOscillatorRef.current) {
        ringOscillatorRef.current.stop();
        ringOscillatorRef.current.disconnect();
        ringOscillatorRef.current = null;
      }
    } catch {}
  };

  const startCall = async () => {
    setCallStatus('initializing');
    setErrorMessage('');
    setCallDuration(0);

    try {
      // 1. Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;

      // 2. Set up Web Audio Analyser for live frequency visualization
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = audioContextRef.current || new AudioCtx();
        audioContextRef.current = ctx;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);
        analyserRef.current = analyser;
        startVisualizerLoop();
      }

      // 3. Initiate WebRTC Peer Connection
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });
      peerConnectionRef.current = pc;

      stream.getAudioTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = (e) => {
        if (e.candidate && socket) {
          socket.emit('call:ice_candidate', { candidate: e.candidate });
        }
      };

      pc.ontrack = (e) => {
        if (remoteAudioRef.current && e.streams[0]) {
          remoteAudioRef.current.srcObject = e.streams[0];
          remoteAudioRef.current.play().catch(() => {});
        }
      };

      // 4. Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socket?.emit('call:initiate', { sessionId, callerName: visitorName });
      socket?.emit('call:offer', { sessionId, sdp: offer });

      setCallStatus('ringing');
      startRingtone();

      // If no admin answers within 6 seconds, automatically connect to the Nimra Yousif automated dispatch voice line
      simulatedAnswerTimerRef.current = window.setTimeout(() => {
        transitionToConnected(true);
      }, 6000);
    } catch (err: any) {
      console.error('Call initialization error:', err);
      setCallStatus('error');
      setErrorMessage(
        isAr
          ? 'تعذر الوصول إلى الميكروفون. يرجى السماح بصلاحية الصوت والمحاولة مجدداً.'
          : 'Could not access microphone. Please grant audio permissions and try again.'
      );
    }
  };

  const transitionToConnected = (isAutomatedLine = false) => {
    stopRingtone();
    if (simulatedAnswerTimerRef.current) {
      clearTimeout(simulatedAnswerTimerRef.current);
      simulatedAnswerTimerRef.current = null;
    }
    setCallStatus('connected');

    // Start Call Duration Timer
    timerIntervalRef.current = window.setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    // If connected to automated dispatch line, provide audible voice response
    if (isAutomatedLine && 'speechSynthesis' in window) {
      try {
        const welcomeSpeech = new SpeechSynthesisUtterance(
          isAr
            ? 'مرحباً بك في عمليات نمرة يوسف للرافعات الشوكية في دبي. المكالمة متصلة الآن مع مكتب العمليات، تفضل بطرح متطلباتك.'
            : 'Welcome to Nimra Yousif Forklift Operations Al Qusais Dubai. Your live audio line is connected. How can we assist you with equipment rental or repairs?'
        );
        welcomeSpeech.lang = isAr ? 'ar-SA' : 'en-US';
        welcomeSpeech.rate = 1.0;
        welcomeSpeech.volume = 0.8;
        window.speechSynthesis.speak(welcomeSpeech);
      } catch {}
    }
  };

  // Live real-time audio visualizer loop
  const startVisualizerLoop = () => {
    const dataArray = new Uint8Array(16);
    const update = () => {
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(dataArray);
        const levels = [
          Math.max(12, dataArray[1] / 3),
          Math.max(15, dataArray[3] / 2.5),
          Math.max(20, dataArray[5] / 2.2),
          Math.max(25, dataArray[7] / 2.0),
          Math.max(20, dataArray[9] / 2.2),
          Math.max(15, dataArray[11] / 2.5),
          Math.max(12, dataArray[13] / 3)
        ];
        setAudioLevel(levels);
      }
      animFrameRef.current = requestAnimationFrame(update);
    };
    animFrameRef.current = requestAnimationFrame(update);
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleSpeaker = () => {
    if (remoteAudioRef.current) {
      remoteAudioRef.current.muted = !remoteAudioRef.current.muted;
      setIsSpeakerMuted(remoteAudioRef.current.muted);
    }
  };

  const handleEndCall = () => {
    socket?.emit('call:end', {
      duration: callDuration,
      status: callDuration > 0 ? 'completed' : 'cancelled'
    });
    setCallStatus('ended');
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  const cleanupCall = () => {
    stopRingtone();

    if (simulatedAnswerTimerRef.current) {
      clearTimeout(simulatedAnswerTimerRef.current);
      simulatedAnswerTimerRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch {}
      audioContextRef.current = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!isOpen) return null;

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

      {/* Center Calling Card & Animated Waveform */}
      <div className="my-auto text-center space-y-4">
        {/* Pulsing Avatar */}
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

        {/* Status Text & Operator Label */}
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white tracking-tight">
            {isAr ? 'عمليات نمرة يوسف دبي' : 'Nimra Yousif Dispatch Desk'}
          </h2>
          <p className="text-xs text-amber-300/90 font-medium">
            {callStatus === 'initializing' && (isAr ? 'جاري تجهيز الميكروفون...' : 'Requesting Audio Permission...')}
            {callStatus === 'ringing' && (isAr ? 'جاري الاتصال بغرفة العمليات...' : 'Calling UAE Dispatch Operations...')}
            {callStatus === 'connected' && (isAr ? 'المكالمة متصلة مباشرة 🟢' : 'Live Call Connected 🟢')}
            {callStatus === 'ended' && (isAr ? 'تم إنهاء المكالمة' : 'Call Ended')}
            {callStatus === 'error' && (isAr ? 'خطأ في الاتصال' : 'Call Failed')}
          </p>
          <p className="text-[11px] text-white/60">
            {isAr ? 'القصيص الصناعية 4 · دبي · الإمارات' : 'Al Qusais Industrial 4 · Dubai · UAE'}
          </p>
        </div>

        {/* Live Audio Visualizer Bars */}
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
          <div className="bg-red-950/80 border border-red-700/60 text-red-200 text-xs px-3 py-2 rounded-xl flex items-center gap-2 max-w-xs mx-auto">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Bottom Call Control Buttons */}
      <div className="border-t border-white/10 pt-4 flex items-center justify-center gap-4">
        {callStatus === 'connected' && (
          <>
            {/* Mute Button */}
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

            {/* Speaker Toggle */}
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

        {/* End Call Button */}
        <button
          type="button"
          onClick={handleEndCall}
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
