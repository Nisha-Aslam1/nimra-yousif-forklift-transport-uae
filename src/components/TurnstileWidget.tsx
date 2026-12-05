import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const TURNSTILE_SITE_KEY =
  (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim() || '0x4AAAAAAGg7M7StnbeA7Icf';

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  language?: string;
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'timeout-callback'?: () => void;
  'error-callback'?: (errorCode?: string | number) => boolean | void;
}

interface TurnstileApi {
  render: (container: HTMLElement | string, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    __nimraTurnstileScriptPromise?: Promise<TurnstileApi>;
  }
}

const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'));
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (window.__nimraTurnstileScriptPromise) {
    return window.__nimraTurnstileScriptPromise;
  }

  window.__nimraTurnstileScriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    const waitForGlobal = () => {
      let attempts = 0;
      const poll = () => {
        if (window.turnstile) {
          resolve(window.turnstile);
          return;
        }
        attempts += 1;
        if (attempts > 100) {
          window.__nimraTurnstileScriptPromise = undefined;
          reject(new Error('Cloudflare Turnstile timed out while initializing.'));
          return;
        }
        window.setTimeout(poll, 50);
      };
      poll();
    };

    if (existing) {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        existing.addEventListener('load', waitForGlobal, { once: true });
        existing.addEventListener(
          'error',
          () => {
            window.__nimraTurnstileScriptPromise = undefined;
            reject(new Error('Failed to load Cloudflare Turnstile script.'));
          },
          { once: true }
        );
        waitForGlobal();
      }
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = waitForGlobal;
    script.onerror = () => {
      window.__nimraTurnstileScriptPromise = undefined;
      reject(new Error('Failed to load Cloudflare Turnstile script.'));
    };
    document.head.appendChild(script);
  });

  return window.__nimraTurnstileScriptPromise;
}

interface TurnstileWidgetProps {
  action: 'contact' | 'quote' | 'live_chat';
  onTokenChange: (token: string | null) => void;
  resetKey?: number;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  className?: string;
}

export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  action,
  onTokenChange,
  resetKey = 0,
  theme = 'light',
  size = 'flexible',
  className = ''
}) => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  onTokenChangeRef.current = onTokenChange;

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [widgetError, setWidgetError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoadState('loading');
    setWidgetError('');
    onTokenChangeRef.current(null);

    loadTurnstileScript()
      .then((api) => {
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = '';
        const id = api.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action,
          theme,
          size,
          language: isAr ? 'ar' : 'en',
          callback: (token: string) => {
            if (!cancelled) {
              setWidgetError('');
              setLoadState('ready');
              onTokenChangeRef.current(token);
            }
          },
          'expired-callback': () => {
            if (!cancelled) {
              onTokenChangeRef.current(null);
            }
          },
          'timeout-callback': () => {
            if (!cancelled) {
              onTokenChangeRef.current(null);
            }
          },
          'error-callback': (code) => {
            if (!cancelled) {
              onTokenChangeRef.current(null);
              const codeStr = code ? ` (${String(code)})` : '';
              setWidgetError(
                isAr
                  ? `تعذر إكمال التحقق الأمني${codeStr}. تأكد من نطاق الموقع وحاول مجدداً.`
                  : `Security check could not load on this host${codeStr}. Please verify domain settings or reload.`
              );
              setLoadState('error');
            }
            return true;
          }
        });

        widgetIdRef.current = id;
        setLoadState('ready');
      })
      .catch(() => {
        if (!cancelled) {
          onTokenChangeRef.current(null);
          setWidgetError(
            isAr
              ? 'تعذر تحميل التحقق الأمني من Cloudflare.'
              : 'Unable to load Cloudflare security verification.'
          );
          setLoadState('error');
        }
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup failures
        }
      }
      widgetIdRef.current = null;
      onTokenChangeRef.current(null);
    };
  }, [action, theme, size, isAr]);

  useEffect(() => {
    if (!resetKey) return;
    onTokenChangeRef.current(null);
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setWidgetError('');
      } catch {
        // ignore reset failures
      }
    }
  }, [resetKey]);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        <span>{isAr ? 'التحقق الأمني التلقائي' : 'Human Verification'}</span>
      </div>

      <div
        ref={containerRef}
        className="min-h-[65px] flex items-center"
        aria-live="polite"
      />

      {loadState === 'loading' && (
        <p className="text-[11px] text-slate-500">
          {isAr ? 'جاري تحميل التحقق...' : 'Loading security verification...'}
        </p>
      )}

      {widgetError && (
        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-700" />
          <span>{widgetError}</span>
        </p>
      )}
    </div>
  );
};
