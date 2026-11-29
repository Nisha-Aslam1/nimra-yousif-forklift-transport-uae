import React from 'react';
import { MessageCircle } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useLanguage } from '../context/LanguageContext';

export const WhatsAppButton: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const whatsappUrl = buildWaHref(
    'Hello Nimra Yousif Forklift, I would like to inquire about forklift rental, pickup cranes, repair, or recovery.'
  );

  return (
    <aside
      aria-label="WhatsApp Assistance"
      dir="ltr"
      className="fixed bottom-[4.75rem] md:bottom-5 right-4 sm:right-5 z-50 group"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="hidden md:block absolute bottom-full right-0 mb-2 bg-slate-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none"
      >
        {isAr ? settings.whatsapp_label_ar : settings.whatsapp_label_en}{' '}
        <span dir="ltr">({settings.whatsapp})</span>
      </div>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        onClick={() => trackEvent('whatsapp_click', { location: 'floating_button' })}
        className="w-13 h-13 md:w-14 md:h-14 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-emerald-300"
      >
        <MessageCircle className="w-6 h-6 fill-current" />
      </a>
    </aside>
  );
};
