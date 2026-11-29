import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, FileText } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const StickyMobileBar: React.FC = () => {
  const { lang } = useLanguage();
  const { telHref, buildWaHref } = useSiteSettings();

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 grid grid-cols-3 gap-2 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]"
      role="region"
      aria-label={lang === 'ar' ? 'إجراءات التواصل السريع' : 'Quick Contact Actions'}
    >
      <a
        href={telHref}
        onClick={() => trackEvent('phone_click', { location: 'sticky_mobile_bar' })}
        className="flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-2 rounded-lg text-xs transition-colors"
      >
        <Phone className="w-3.5 h-3.5 shrink-0" />
        <span>{lang === 'ar' ? 'اتصل الآن' : 'Call'}</span>
      </a>

      <a
        href={buildWaHref('Hello Nimra Yousif Forklift, I would like a quote.')}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('whatsapp_click', { location: 'sticky_mobile_bar' })}
        className="flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 px-2 rounded-lg text-xs transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5 fill-current shrink-0" />
        <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
      </a>

      <Link
        to={toLocalizedPath('/get-a-quote/', lang)}
        className="flex items-center justify-center gap-1.5 bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 px-2 rounded-lg text-xs transition-colors"
      >
        <FileText className="w-3.5 h-3.5 shrink-0" />
        <span>{lang === 'ar' ? 'عرض سعر' : 'Get Quote'}</span>
      </Link>
    </div>
  );
};
