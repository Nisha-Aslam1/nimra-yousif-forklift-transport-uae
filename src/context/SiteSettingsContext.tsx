import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { getTelemetrySessionId } from '../utils/analytics';

export interface SiteSettings {
  address_en: string;
  address_ar: string;
  phone: string;
  whatsapp: string;
  email: string;
  whatsapp_label_en: string;
  whatsapp_label_ar: string;
  hours_en: string;
  hours_ar: string;
  updated_at?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  address_en: '8C67+WH2 - Industrial Areas - Industrial Area - Sharjah - United Arab Emirates',
  address_ar: '8C67+WH2 - المنطقة الصناعية - الشارقة - الإمارات العربية المتحدة',
  phone: '+971 55 174 4230',
  whatsapp: '+971 55 174 4230',
  email: 'info@nimrayousaftransport.com',
  whatsapp_label_en: 'WhatsApp 24/7 Dispatch',
  whatsapp_label_ar: 'واتساب 24/7',
  hours_en: 'Open 24/7',
  hours_ar: 'متاح 24/7'
};

export function getLocationMapInfo(addressEn?: string) {
  const clean = (addressEn || DEFAULT_SITE_SETTINGS.address_en).trim();
  const isDefaultSharjah =
    !clean ||
    clean.toLowerCase().includes('8c67+wh2') ||
    (clean.toLowerCase().includes('industrial area') && clean.toLowerCase().includes('sharjah'));
  const query = isDefaultSharjah ? '25.312312,55.413938' : encodeURIComponent(clean);
  return {
    coordinatesLabel: isDefaultSharjah ? '25.312312, 55.413938' : clean,
    embedSrc: `https://maps.google.com/maps?q=${query}&z=16&output=embed`,
    externalHref: `https://maps.google.com/?q=${query}`
  };
}

interface SiteSettingsContextValue {
  settings: SiteSettings;
  telHref: string;
  waNumberDigits: string;
  buildWaHref: (text?: string) => string;
  mailtoHref: string;
  emitTelemetryRoute: (path: string, lang: 'en' | 'ar') => void;
}

function readInitialSettings(): SiteSettings {
  if (typeof document !== 'undefined') {
    try {
      const el = document.getElementById('ssr-site-settings');
      if (el?.textContent) {
        const parsed = JSON.parse(el.textContent);
        if (parsed && typeof parsed === 'object' && parsed.phone) {
          return { ...DEFAULT_SITE_SETTINGS, ...parsed };
        }
      }
    } catch {
      // Fallback safely to defaults
    }
  }
  return DEFAULT_SITE_SETTINGS;
}

function toPhoneDigits(val: string): string {
  const digits = String(val || '').replace(/[^\d]/g, '');
  return digits || '971551744230';
}

function toTelHref(val: string): string {
  const cleaned = String(val || '').replace(/[^\d+]/g, '');
  return `tel:${cleaned || '+971551744230'}`;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  telHref: 'tel:+971551744230',
  waNumberDigits: '971551744230',
  buildWaHref: (text) =>
    `https://wa.me/971551744230${text ? `?text=${encodeURIComponent(text)}` : ''}`,
  mailtoHref: 'mailto:info@nimrayousaftransport.com',
  emitTelemetryRoute: () => {}
});

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(readInitialSettings);
  const telemetrySocketRef = useRef<Socket | null>(null);

  useEffect(() => {
    let active = true;
    let idleTimer: number | null = null;
    let loadHandler: (() => void) | null = null;

    // Always sync latest database settings on client mount so direct DB updates reflect everywhere
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data === 'object' && data.phone) {
          setSettings({ ...DEFAULT_SITE_SETTINGS, ...data });
        }
      })
      .catch(() => {});

    const connectRealtimeTelemetry = () => {
      if (!active) return;

      import('socket.io-client')
        .then(({ io }) => {
          if (!active) return;
          const socket = io({
            path: '/socket.io',
            transports: ['websocket', 'polling'],
            auth: {
              role: 'telemetry',
              sessionId: getTelemetrySessionId(),
              path: typeof window !== 'undefined' ? window.location.pathname : '/',
              lang: typeof window !== 'undefined' && window.location.pathname.startsWith('/ar') ? 'ar' : 'en'
            }
          });
          telemetrySocketRef.current = socket;

          socket.on('settings:updated', (next: Partial<SiteSettings>) => {
            if (next && typeof next === 'object') {
              setSettings((prev) => ({ ...prev, ...next }));
            }
          });
        })
        .catch(() => {});
    };

    const scheduleConnect = () => {
      idleTimer = window.setTimeout(() => {
        if ('requestIdleCallback' in window) {
          (window as any).requestIdleCallback(connectRealtimeTelemetry, { timeout: 2000 });
        } else {
          connectRealtimeTelemetry();
        }
      }, 2200);
    };

    if (document.readyState === 'complete') {
      scheduleConnect();
    } else {
      loadHandler = () => scheduleConnect();
      window.addEventListener('load', loadHandler, { once: true });
    }

    return () => {
      active = false;
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      if (loadHandler) window.removeEventListener('load', loadHandler);
      telemetrySocketRef.current?.disconnect();
      telemetrySocketRef.current = null;
    };
  }, []);

  const emitTelemetryRoute = (path: string, lang: 'en' | 'ar') => {
    const sock = telemetrySocketRef.current;
    if (sock && sock.connected) {
      sock.emit('telemetry:navigate', { path, lang });
    }
  };

  const waNumberDigits = toPhoneDigits(settings.whatsapp || settings.phone);
  const telHref = toTelHref(settings.phone);
  const mailtoHref = `mailto:${settings.email || DEFAULT_SITE_SETTINGS.email}`;
  const buildWaHref = (text?: string) =>
    `https://wa.me/${waNumberDigits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

  return (
    <SiteSettingsContext.Provider
      value={{ settings, telHref, waNumberDigits, buildWaHref, mailtoHref, emitTelemetryRoute }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => useContext(SiteSettingsContext);
