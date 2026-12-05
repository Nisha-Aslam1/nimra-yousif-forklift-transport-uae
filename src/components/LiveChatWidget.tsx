import React, { useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import {
  MessageSquareText,
  X,
  Send,
  Minimize2,
  CheckCheck,
  Phone,
  PhoneCall,
  RotateCcw,
  Headphones,
  Mic,
  Trash2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { VoiceMessagePlayer } from './VoiceMessagePlayer';
import { LiveCallOverlay } from './LiveCallOverlay';
import { TurnstileWidget } from './TurnstileWidget';

interface ChatMessage {
  id: string;
  session_id: string;
  sender_role: 'visitor' | 'admin';
  sender_name: string;
  text: string;
  type?: 'text' | 'voice' | 'call_event';
  audio_data?: string;
  audio_duration?: number;
  call_duration?: number;
  call_status?: string;
  created_at: string;
  pending?: boolean;
}

interface StoredChatCreds {
  sessionId: string;
  sessionToken: string;
}

const CHAT_STORAGE_KEY = 'nimra_live_chat_session';

const EMIRATES = [
  'Dubai',
  'Abu Dhabi',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
  'Al Ain'
];

const QUICK_TOPICS_EN = [
  'Forklift Rental (1–10 Ton)',
  'Pickup Crane Rental (2–10 Ton)',
  'Forklift Repair & Maintenance',
  'Buy / Sell Used Forklift',
  '24/7 Recovery & Trailers (3–10T)'
];

const QUICK_TOPICS_AR = [
  'تأجير رافعة شوكية (1–10 طن)',
  'تأجير ونش وكرين بيك أب (2–10 طن)',
  'صيانة وإصلاح الرافعات الشوكية',
  'بيع / شراء رافعة شوكية مستعملة',
  'ونش ريكفري ومقطورات 24/7 (3–10 طن)'
];

export const LiveChatWidget: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, telHref } = useSiteSettings();
  const isAr = lang === 'ar';

  const [isOpen, setIsOpen] = useState(false);
  const [creds, setCreds] = useState<StoredChatCreds | null>(() => {
    try {
      const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Pre-chat form state
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [emirate, setEmirate] = useState('Dubai');
  const [equipmentInterest, setEquipmentInterest] = useState(QUICK_TOPICS_EN[0]);
  const [initialMessage, setInitialMessage] = useState('');
  const [starting, setStarting] = useState(false);
  const [formError, setFormError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [preferCallHint, setPreferCallHint] = useState(false);

  // Active live chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionStatus, setSessionStatus] = useState<'open' | 'resolved'>('open');
  const [draft, setDraft] = useState('');
  const [connected, setConnected] = useState(false);
  const [adminTyping, setAdminTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Live Calling & Voice Notes state
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [pendingCall, setPendingCall] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const socketRef = useRef<Socket | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const isOpenRef = useRef(isOpen);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordIntervalRef = useRef<number | null>(null);
  const recordingSecondsRef = useRef(0);

  useEffect(() => {
    return () => {
      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
        ? 'audio/ogg;codecs=opus'
        : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingSecondsRef.current = 0;
      recordIntervalRef.current = window.setInterval(() => {
        recordingSecondsRef.current += 1;
        if (recordingSecondsRef.current >= 60) {
          recordingSecondsRef.current = 60;
          setRecordingSeconds(60);
          handleStopRecording(true);
          return;
        }
        setRecordingSeconds(recordingSecondsRef.current);
      }, 1000);
    } catch (err) {
      console.error('Error starting audio recording:', err);
    }
  };

  const handleStopRecording = (send: boolean) => {
    if (recordIntervalRef.current) {
      clearInterval(recordIntervalRef.current);
      recordIntervalRef.current = null;
    }
    const rec = mediaRecorderRef.current;
    if (!rec) {
      setIsRecording(false);
      return;
    }

    const finalSeconds = recordingSecondsRef.current;

    rec.onstop = async () => {
      rec.stream.getTracks().forEach((t) => t.stop());

      if (send && audioChunksRef.current.length > 0 && creds) {
        const audioBlob = new Blob(audioChunksRef.current, { type: rec.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          const duration = Math.max(1, finalSeconds);
          const clientTempId = `temp-${Date.now()}`;
          const optimisticMsg: ChatMessage = {
            id: clientTempId,
            session_id: creds.sessionId,
            sender_role: 'visitor',
            sender_name: visitorName || 'You',
            text: `🎙️ Voice message (${duration}s)`,
            type: 'voice',
            audio_data: base64Audio,
            audio_duration: duration,
            created_at: new Date().toISOString(),
            pending: true
          };

          setMessages((prev) => [...prev, optimisticMsg]);

          if (socketRef.current && socketRef.current.connected) {
            socketRef.current.emit('chat:voice', {
              audioData: base64Audio,
              duration,
              clientTempId
            });
          } else {
            fetch('/api/chat/voice', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                sessionId: creds.sessionId,
                sessionToken: creds.sessionToken,
                audioData: base64Audio,
                duration,
                clientTempId
              })
            }).catch(() => {});
          }
        };
        reader.readAsDataURL(audioBlob);
      }
      setIsRecording(false);
      setRecordingSeconds(0);
      recordingSecondsRef.current = 0;
      mediaRecorderRef.current = null;
    };

    if (rec.state !== 'inactive') {
      rec.stop();
    }
  };

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen) {
      setUnreadCount(0);
    } else {
      setPreferCallHint(false);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleExternalOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ mode?: 'chat' | 'call' }>).detail;
      setIsOpen(true);
      if (detail?.mode === 'call') {
        if (creds) {
          setPreferCallHint(false);
          if (socketRef.current?.connected) {
            setIsCallOpen(true);
          } else {
            setPendingCall(true);
          }
        } else {
          setPreferCallHint(true);
        }
      }
    };
    window.addEventListener('nimra:open-live-chat', handleExternalOpen);
    return () => window.removeEventListener('nimra:open-live-chat', handleExternalOpen);
  }, [creds]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, adminTyping, isOpen]);

  // Connect Socket.IO and fetch initial history whenever creds exist
  useEffect(() => {
    if (!creds?.sessionId || !creds?.sessionToken) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnected(false);
      return;
    }

    let cancelled = false;

    fetch('/api/chat/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: creds.sessionId,
        sessionToken: creds.sessionToken
      })
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 404) {
          sessionStorage.removeItem(CHAT_STORAGE_KEY);
          if (!cancelled) setCreds(null);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.messages)) {
          setMessages(data.messages);
          if (data.session?.status) setSessionStatus(data.session.status);
        }
      })
      .catch(() => {
        // Socket history handler will reconcile on connect
      });

    import('socket.io-client')
      .then(({ io }) => {
        if (cancelled) return;
        const socket = io({
          path: '/socket.io',
          transports: ['websocket', 'polling'],
          auth: {
            role: 'visitor',
            sessionId: creds.sessionId,
            sessionToken: creds.sessionToken
          }
        });

        socketRef.current = socket;

        socket.on('connect', () => {
          setConnected(true);
        });

        socket.on('disconnect', () => {
          setConnected(false);
        });

        socket.on('connect_error', () => {
          setConnected(false);
        });

        socket.on('chat:history', (payload: { messages?: ChatMessage[] }) => {
          if (!Array.isArray(payload?.messages)) return;
          setMessages((prev) => {
            const map = new Map<string, ChatMessage>();
            for (const m of payload.messages!) map.set(m.id, m);
            for (const m of prev) {
              if (m.pending && !map.has(m.id)) map.set(m.id, m);
            }
            return Array.from(map.values()).sort((a, b) => a.created_at.localeCompare(b.created_at));
          });
        });

        socket.on('chat:message', (payload: { sessionId?: string; message?: ChatMessage; clientTempId?: string }) => {
          const msg = payload?.message;
          if (!msg) return;

          setMessages((prev) => {
            const withoutTemp = payload.clientTempId
              ? prev.filter((m) => m.id !== payload.clientTempId)
              : prev;
            if (withoutTemp.some((m) => m.id === msg.id)) {
              return withoutTemp;
            }
            return [...withoutTemp, msg];
          });

          if (msg.sender_role === 'admin' && !isOpenRef.current) {
            setUnreadCount((c) => c + 1);
          }
          setAdminTyping(false);
        });

        socket.on('chat:typing', (payload: { senderRole?: string; isTyping?: boolean }) => {
          if (payload?.senderRole === 'admin') {
            setAdminTyping(Boolean(payload.isTyping));
          }
        });

        socket.on('chat:status', (payload: { status?: 'open' | 'resolved' }) => {
          if (payload?.status) {
            setSessionStatus(payload.status);
          }
        });

        socket.on('chat:deleted', () => {
          sessionStorage.removeItem(CHAT_STORAGE_KEY);
          setCreds(null);
          setMessages([]);
          setSessionStatus('open');
          setAdminTyping(false);
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [creds?.sessionId, creds?.sessionToken]);

  // Call ko tab kholo jab socket sach mein connected ho (warna admin app ko request nahi jati)
  useEffect(() => {
    if (pendingCall && connected && socketRef.current?.connected) {
      setPendingCall(false);
      setIsCallOpen(true);
    }
  }, [pendingCall, connected]);

  // Agar 12 second tak socket connect na ho to pending call cancel
  useEffect(() => {
    if (!pendingCall) return;
    const t = window.setTimeout(() => {
      setPendingCall(false);
      setFormError(
        isAr
          ? 'تعذر الاتصال بخادم العمليات. حاول مرة أخرى.'
          : 'Could not reach the dispatch server. Please try again.'
      );
    }, 12000);
    return () => window.clearTimeout(t);
  }, [pendingCall, isAr]);

  // Chat session create karta hai. true = session ban gaya
  const startSession = async (): Promise<boolean> => {
    setFormError('');

    if (!visitorName.trim() || !visitorPhone.trim()) {
      setFormError(
        isAr
          ? 'يرجى إدخال الاسم ورقم الهاتف لبدء المحادثة المباشرة.'
          : 'Please enter your name and phone / WhatsApp number.'
      );
      return false;
    }

    if (!turnstileToken) {
      setFormError(
        isAr
          ? 'يرجى إكمال التحقق الأمني أدناه قبل بدء المحادثة أو المكالمة.'
          : 'Please complete the quick security check below before starting live chat or voice call.'
      );
      return false;
    }

    setStarting(true);
    try {
      const res = await fetch('/api/chat/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_name: visitorName.trim(),
          visitor_phone: visitorPhone.trim(),
          emirate,
          equipment_interest: equipmentInterest,
          initial_message: initialMessage.trim(),
          'cf-turnstile-response': turnstileToken
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not start live chat');
      }

      const nextCreds: StoredChatCreds = {
        sessionId: data.sessionId,
        sessionToken: data.sessionToken
      };
      sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(nextCreds));
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setSessionStatus('open');
      setInitialMessage('');
      setPreferCallHint(false);
      setTurnstileToken(null);
      setCreds(nextCreds);
      return true;
    } catch (err: any) {
      setFormError(err.message || 'Connection error. Please try again.');
      setTurnstileToken(null);
      setTurnstileResetKey((k) => k + 1);
      return false;
    } finally {
      setStarting(false);
    }
  };

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    await startSession();
  };

  // Voice call button: pehle real chat session + connected socket zaroori hai
  const openCall = async () => {
    setFormError('');
    if (!creds) {
      const ok = await startSession();
      if (!ok) return;
      setPendingCall(true);
      return;
    }
    if (socketRef.current?.connected) {
      setIsCallOpen(true);
    } else {
      setPendingCall(true);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !creds) return;

    const clientTempId = `temp-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: clientTempId,
      session_id: creds.sessionId,
      sender_role: 'visitor',
      sender_name: visitorName || 'You',
      text,
      created_at: new Date().toISOString(),
      pending: true
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    setDraft('');
    socketRef.current?.emit('chat:typing', { isTyping: false });

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('chat:send', { text, clientTempId });
    } else {
      try {
        const res = await fetch('/api/chat/message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: creds.sessionId,
            sessionToken: creds.sessionToken,
            text
          })
        });
        const data = await res.json();
        if (res.ok && data?.message) {
          setMessages((prev) => {
            const filtered = prev.filter((m) => m.id !== clientTempId);
            if (filtered.some((m) => m.id === data.message.id)) return filtered;
            return [...filtered, data.message];
          });
        }
      } catch {
        // Keep optimistic message or handle failure quietly
      }
    }
  };

  const handleDraftChange = (val: string) => {
    setDraft(val);
    if (!socketRef.current?.connected) return;
    socketRef.current.emit('chat:typing', { isTyping: val.trim().length > 0 });
    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = window.setTimeout(() => {
      socketRef.current?.emit('chat:typing', { isTyping: false });
    }, 1800);
  };

  const handleResetChat = () => {
    sessionStorage.removeItem(CHAT_STORAGE_KEY);
    socketRef.current?.disconnect();
    setCreds(null);
    setMessages([]);
    setSessionStatus('open');
    setAdminTyping(false);
    setIsCallOpen(false);
    setPendingCall(false);
    setPreferCallHint(false);
    setTurnstileToken(null);
    setTurnstileResetKey((k) => k + 1);
  };

  const topics = isAr ? QUICK_TOPICS_AR : QUICK_TOPICS_EN;

  return (
    <div>
      {/* Floating Chat Window */}
      {isOpen && (
        <section
          aria-label="Live Dispatch Chat"
          dir={isAr ? 'rtl' : 'ltr'}
          className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[390px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]"
        >
          {/* Header */}
          <div className="bg-[#A9212A] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5 text-amber-300" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">
                  {isAr ? 'المحادثة المباشرة – نمرة يوسف' : 'FORKLIFT — Live Dispatch'}
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-white/90">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      !creds || connected ? 'bg-emerald-400' : 'bg-amber-300 animate-pulse'
                    }`}
                  />
                  <span>
                    {creds
                      ? connected
                        ? isAr
                          ? 'متصل مباشرة مع الإدارة'
                          : 'Connected live to dispatch team'
                        : isAr
                        ? 'جاري إعادة الاتصال...'
                        : 'Reconnecting...'
                      : isAr
                      ? 'رد فوري من فريقنا على مدار 24/7'
                      : 'Instant UAE dispatch support 24/7'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openCall}
                disabled={starting || pendingCall}
                title={isAr ? 'بدء اتصال صوتي مباشر' : 'Start Live Voice Call'}
                aria-label="Start Live Voice Call"
                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white transition-colors flex items-center gap-1.5 text-xs font-bold shadow-xs cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
                <span className="hidden sm:inline text-[11px]">{isAr ? 'اتصال مباشر' : 'Voice Call'}</span>
              </button>

              {creds && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  title={isAr ? 'محادثة جديدة' : 'Start New Chat'}
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white/90 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize chat"
                className="p-1.5 rounded-lg hover:bg-white/15 text-white transition-colors"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body: Start Inquiry Form OR Active Live Chat */}
          {!creds ? (
            <form onSubmit={handleStartChat} className="p-4 space-y-3.5 overflow-y-auto bg-slate-50/70">
              <div className="bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
                {preferCallHint
                  ? isAr
                    ? 'أدخل اسمك ورقمك وأكمل التحقق الأمني، ثم اضغط على «اتصال صوتي فوري مع العمليات» للتحدث مباشرة.'
                    : 'Enter your name & phone, complete the quick check below, then tap Start Instant Voice Call to talk live with dispatch.'
                  : isAr
                  ? 'أدخل بياناتك للتواصل المباشر مع فريق العمليات لدينا بشأن تأجير الرافعات الشوكية أو الكرينات أو الصيانة.'
                  : 'Chat or call live with our Sharjah & Dubai dispatch team for instant forklift, crane, or repair quotes.'}
              </div>

              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2 rounded-xl">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="chat-visitor-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isAr ? 'الاسم الكامل *' : 'Your Name *'}
                </label>
                <input
                  id="chat-visitor-name"
                  type="text"
                  required
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder={isAr ? 'أحمد المنصوري' : 'e.g. Tariq Al Maktoum'}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#A9212A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="chat-visitor-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? 'الهاتف / واتساب *' : 'Phone / WhatsApp *'}
                  </label>
                  <input
                    id="chat-visitor-phone"
                    type="tel"
                    required
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="+971 50 ..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#A9212A]"
                  />
                </div>
                <div>
                  <label htmlFor="chat-emirate" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? 'الإمارة' : 'Emirate'}
                  </label>
                  <select
                    id="chat-emirate"
                    value={emirate}
                    onChange={(e) => setEmirate(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#A9212A]"
                  >
                    {EMIRATES.map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="chat-topic" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'الخدمة المطلوبة' : 'Inquiry Topic'}
                </label>
                <select
                  id="chat-topic"
                  value={equipmentInterest}
                  onChange={(e) => setEquipmentInterest(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#A9212A]"
                >
                  {topics.map((tp) => (
                    <option key={tp} value={tp}>
                      {tp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="chat-initial-msg" className="block text-xs font-semibold text-slate-700 mb-1">
                  {isAr ? 'رسالتك الأولى (اختياري)' : 'How can we help? (Optional)'}
                </label>
                <textarea
                  id="chat-initial-msg"
                  rows={2}
                  value={initialMessage}
                  onChange={(e) => setInitialMessage(e.target.value)}
                  placeholder={
                    isAr
                      ? 'مثال: نحتاج رافعة شوكية 7 طن لمدة شهر في المنطقة الصناعية الشارقة...'
                      : 'e.g. Need a 7 Ton forklift in Sharjah Industrial Area for 1 month...'
                  }
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#A9212A] resize-none"
                />
              </div>

              <TurnstileWidget
                action="live_chat"
                onTokenChange={setTurnstileToken}
                resetKey={turnstileResetKey}
                size="flexible"
              />

              <button
                type="submit"
                disabled={starting}
                className="w-full bg-[#A9212A] hover:bg-[#8E1B22] disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4" />
                <span>
                  {starting
                    ? isAr
                      ? 'جاري بدء المحادثة...'
                      : 'Connecting...'
                    : isAr
                    ? 'بدء المحادثة المباشرة'
                    : 'Start Live Chat'}
                </span>
              </button>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={openCall}
                  disabled={starting || pendingCall}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
                  <span>{isAr ? 'اتصال صوتي فوري مع العمليات' : 'Start Instant Voice Call 24/7'}</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{settings.phone} ({settings.hours_en} Urgent Dispatch)</span>
                </a>
              </div>
            </form>
          ) : (
            <>
              {/* Messages Feed */}
              <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-slate-50 min-h-[260px]">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2 rounded-xl">
                    {formError}
                  </div>
                )}

                {messages.map((msg) => {
                  const isVisitor = msg.sender_role === 'visitor';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isVisitor ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] font-semibold text-slate-500 mb-0.5 px-1">
                        {msg.sender_name}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs ${
                          isVisitor
                            ? 'bg-[#A9212A] text-white rounded-br-sm'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                        }`}
                      >
                        {msg.type === 'voice' ? (
                          <VoiceMessagePlayer
                            audioData={msg.audio_data}
                            duration={msg.audio_duration}
                            isVisitor={isVisitor}
                          />
                        ) : msg.type === 'call_event' ? (
                          <div className="flex items-center gap-2.5 py-1">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                isVisitor ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </div>
                            <div className="text-xs">
                              <p className="font-bold">{msg.text}</p>
                              <span className="text-[10px] opacity-75">
                                {msg.call_duration ? `${msg.call_duration}s · Dispatch line` : 'Encrypted VoIP call'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        )}

                        <div
                          className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                            isVisitor ? 'text-white/75' : 'text-slate-400'
                          }`}
                        >
                          <span>
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {isVisitor && (
                            <CheckCheck
                              className={`w-3 h-3 ${msg.pending ? 'opacity-50' : 'text-amber-200'}`}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {adminTyping && (
                  <div className="flex items-start">
                    <div className="bg-white border border-slate-200 text-slate-500 text-xs px-3.5 py-2 rounded-2xl rounded-bl-sm shadow-xs italic">
                      {isAr ? 'فريق العمليات يكتب الآن...' : 'Dispatch team is typing...'}
                    </div>
                  </div>
                )}

                {sessionStatus === 'resolved' && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3 text-xs text-center space-y-2">
                    <p className="font-semibold">
                      {isAr ? 'تم إغلاق هذا الطلب بنجاح.' : 'This inquiry has been marked as resolved.'}
                    </p>
                    <button
                      type="button"
                      onClick={handleResetChat}
                      className="text-[#A9212A] font-bold hover:underline"
                    >
                      {isAr ? 'ابدأ محادثة جديدة' : 'Start a new conversation'}
                    </button>
                  </div>
                )}

                <div ref={endRef} />
              </div>

              {/* Message Input Bar & Live Voice Note Recorder */}
              {isRecording ? (
                <div className="p-2.5 bg-red-50 border-t border-red-200 flex items-center justify-between gap-2 text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                    <span className="text-xs font-bold text-red-700">
                      {isAr ? 'جاري التسجيل...' : 'Recording voice note...'}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-red-200">
                      0:{recordingSeconds < 10 ? '0' : ''}{recordingSeconds} / 1:00
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStopRecording(false)}
                      className="p-2 text-slate-500 hover:text-red-700 hover:bg-white rounded-lg transition-colors cursor-pointer"
                      title={isAr ? 'إلغاء' : 'Cancel'}
                      aria-label="Cancel recording"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStopRecording(true)}
                      className="px-3 py-1.5 bg-[#A9212A] hover:bg-[#8E1B22] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                      title={isAr ? 'إرسال الرسالة الصوتية' : 'Send voice message'}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إرسال' : 'Send'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSend}
                  className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    placeholder={isAr ? 'اكتب رسالتك أو سجل صوتاً...' : 'Type message or record voice...'}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white"
                  />

                  <button
                    type="button"
                    onClick={handleStartRecording}
                    title={isAr ? 'تسجيل رسالة صوتية' : 'Record voice note'}
                    aria-label="Record voice note"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-[#A9212A] p-2.5 rounded-xl transition-colors shrink-0 border border-slate-200 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                  </button>

                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    aria-label="Send message"
                    className="bg-[#A9212A] hover:bg-[#8E1B22] disabled:opacity-40 text-white p-2.5 rounded-xl transition-colors shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </>
          )}

          {/* Realtime Live Call Modal (sirf real session + connected socket ke saath) */}
          {creds && (
            <LiveCallOverlay
              isOpen={isCallOpen}
              onClose={() => setIsCallOpen(false)}
              socket={socketRef.current}
              sessionId={creds.sessionId}
              visitorName={visitorName || 'Valued Client'}
            />
          )}
        </section>
      )}

    {/* Floating Launcher Button (Top: Live Chat) */}
      <aside
        aria-label="Live Chat Support"
        dir="ltr"
        className="fixed bottom-[9rem] md:bottom-24 right-4 sm:right-5 z-50 group"
      >
        {!isOpen && (
          <div
            dir={isAr ? 'rtl' : 'ltr'}
            className="hidden md:block absolute bottom-full right-0 mb-2 bg-slate-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none"
          >
            {isAr ? 'محادثة مباشرة 24/7' : 'Live Dispatch Chat'}
          </div>
        )}
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? 'Close Live Chat' : 'Open Live Chat'}
          title={isOpen ? (isAr ? 'إغلاق' : 'Close') : isAr ? 'محادثة فورية' : 'Live Chat'}
          className="relative w-[52px] h-[52px] md:w-14 md:h-14 bg-[#A9212A] hover:bg-[#8E1B22] text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-red-200 cursor-pointer"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageSquareText className="w-6 h-6" />}
          {!isOpen && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-slate-900 text-amber-300 text-[11px] font-bold flex items-center justify-center border-2 border-white">
              {unreadCount}
            </span>
          )}
        </button>
      </aside>
    </div>
  );
};
