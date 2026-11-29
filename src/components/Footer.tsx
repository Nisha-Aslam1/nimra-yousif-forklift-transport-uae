import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, MapPin, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings, telHref, buildWaHref, mailtoHref } = useSiteSettings();
  const linkTo = (enPath: string) => toLocalizedPath(enPath, lang);

  return (
    <footer className="bg-white text-slate-700 pt-16 pb-24 md:pb-10 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          {/* Company NAP Bio */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-amber-500/80 shadow-xs bg-slate-950 shrink-0">
                <picture>
                  <source srcSet="/images/nimra-yousif-forklift-logo.webp" type="image/webp" />
                  <img
                    src="/images/nimra-yousif-forklift-logo.png"
                    alt="Nimra Yousif Forklift logo"
                    width={44}
                    height={44}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </picture>
              </div>
              <div>
                <p className="font-black text-slate-900 text-base tracking-tight">
                  {lang === 'ar' ? 'نمرة يوسف للرافعات الشوكية' : 'Nimra Yousif Forklift'}
                </p>
                <p className="text-xs text-amber-700 font-bold tracking-wider uppercase">
                  {lang === 'ar' ? 'رافعات شوكية · منذ 2000' : 'FORKLIFT – Nimra Yousif · Since 2000'}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'ar'
                ? 'منذ عام 2000 نقدم خدمات تأجير رافعات شوكية 1–10 طن، صيانة وإصلاح، بيع وشراء المستعمل، ونش بيك أب 2–10 طن وريكفري 24 ساعة من المنطقة الصناعية بالشارقة (8C67+WH2) لجميع إمارات الدولة.'
                : 'Since 2000, providing 1–10 ton forklift rental, repair & maintenance, used forklift buy & sell, 2–10 ton pickup cranes, and 24/7 recovery from Industrial Area, Sharjah (8C67+WH2) across the UAE.'}
            </p>
            <div className="pt-1 text-xs font-semibold text-slate-700">
              <span>24/7 Dispatch</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>Sharjah, Dubai, Ajman, Abu Dhabi & UAE</span>
            </div>
          </div>

          {/* Core Services (Target Pages) */}
          <div>
            <p className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-200 pb-2.5">
              {lang === 'ar' ? 'الخدمات الرئيسية' : 'Services'}
            </p>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to={linkTo('/forklift-rental/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'تأجير الرافعات الشوكية في الشارقة والإمارات (1–10 طن)' : 'Forklift Rental in Sharjah & UAE (1–10 Ton)'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/pickup-crane-rental/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'تأجير ونش وكرين بيك أب في الشارقة والإمارات (2–10 طن)' : 'Pickup Crane Rental Sharjah & UAE (2–10 Ton)'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/forklift-repair-maintenance/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'صيانة وإصلاح الرافعات الشوكية' : 'Forklift Repair & Maintenance UAE'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/used-forklifts/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'بيع وشراء الرافعات المستعملة' : 'Used Forklifts Buy & Sell UAE'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/recovery-services/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'ونش ريكفري ومقطورات 24/7 (3–10 طن)' : '24/7 Vehicle & Machinery Recovery (3–10T)'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Navigation & Information */}
          <div>
            <p className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-200 pb-2.5">
              {lang === 'ar' ? 'تصفح الموقع' : 'Site Links'}
            </p>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to={linkTo('/')} className="hover:text-[#A9212A] transition-colors">
                  {t('home')}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/fleet/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'أسطول الرافعات والمعدات في الإمارات' : 'Forklift, Crane & Machinery Fleet'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/get-a-quote/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'اطلب عرض سعر رافعة أو ونش' : 'Request a Forklift or Crane Quote'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/contact/')} className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'اتصل بنا — المنطقة الصناعية الشارقة' : 'Contact Nimra Yousif Sharjah'}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/about/')} className="hover:text-[#A9212A] transition-colors">
                  {t('aboutUs')}
                </Link>
              </li>
              <li>
                <Link to={linkTo('/faq/')} className="hover:text-[#A9212A] transition-colors">
                  {t('faq')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Yard NAP Address (matches Schema.org) */}
          <div className="space-y-4">
            <p className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-200 pb-2.5">
              {lang === 'ar' ? 'العنوان والاتصال' : 'Sharjah Address & Contact'}
            </p>
            <address className="not-italic space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                <span>{lang === 'ar' ? settings.address_ar : settings.address_en}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-700 shrink-0" />
                <a
                  href={telHref}
                  onClick={() => trackEvent('phone_click', { location: 'footer' })}
                  className="hover:text-[#A9212A] font-bold text-slate-900 tabular-nums"
                >
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-700 shrink-0" />
                <a href={mailtoHref} className="hover:text-[#A9212A] font-medium text-slate-700 truncate">
                  {settings.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                <a
                  href={buildWaHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { location: 'footer' })}
                  className="hover:text-emerald-700 font-semibold text-slate-800"
                >
                  {lang === 'ar' ? settings.whatsapp_label_ar : settings.whatsapp_label_en}
                </a>
              </div>
            </address>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <p>© {new Date().getFullYear()} Nimra Yousif Forklift (نمرة يوسف للرافعات الشوكية). All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link to={linkTo('/privacy/')} className="hover:text-slate-900 transition-colors">
              Privacy Policy
            </Link>
            <Link to={linkTo('/terms/')} className="hover:text-slate-900 transition-colors">
              Terms & Conditions
            </Link>
            <a
              href="https://www.ahsanali.bond/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#A9212A] hover:underline font-semibold"
            >
              Developed by Ahsan Ali Wadani
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
