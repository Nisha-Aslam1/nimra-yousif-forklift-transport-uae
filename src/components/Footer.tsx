import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, MapPin, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();

  return (
    <footer className="bg-white text-slate-700 pt-16 pb-10 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          
          {/* Company Bio */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-amber-500/70 shadow-xs bg-white shrink-0">
                <img 
                  src="/assets/aistudio/Nimra_Yousuf_Heavy_Equipment_Seal_8791a614.png" 
                  alt="FORKLIFT – Nimra Yousif Seal Logo" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base tracking-tight">
                  {lang === 'ar' ? 'رافعات شوكية' : 'FORKLIFT'}
                </h3>
                <p className="text-xs text-amber-700 font-bold tracking-wider uppercase">
                  {lang === 'ar' ? 'نمرة يوسف · منذ 2000' : 'Nimra Yousif · Since 2000'}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lang === 'ar' 
                ? 'منذ عام 2000 نقدم خدمات تأجير وصيانة وبيع وشراء الرافعات الشوكية (2–52 طن) والكرينات والمعدات على مدار الساعة في جميع الإمارات.'
                : 'Since 2000, delivering 24/7 forklift rental (2T–52T), 30+ yrs repair expertise, used forklift buy & sell, mobile cranes & recovery across UAE.'}
            </p>
            <div className="pt-1 text-xs font-semibold text-slate-700">
              <span>24/7 Operations</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
              <span>All 7 Emirates & Al Ain</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-200 pb-2.5">
              {lang === 'ar' ? 'روابط سريعة' : 'Quick Navigation'}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-[#A9212A] transition-colors">
                  {t('home')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#A9212A] transition-colors">
                  {t('aboutUs')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#A9212A] transition-colors">
                  {t('services')}
                </Link>
              </li>
              <li>
                <Link to="/machinery" className="hover:text-[#A9212A] transition-colors">
                  {t('machinery')}
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#A9212A] transition-colors">
                  {t('bookMachinery')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#A9212A] transition-colors">
                  {t('contactUs')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Services & Divisions */}
          <div>
            <h4 className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-200 pb-2.5">
              {lang === 'ar' ? 'الخدمات المتخصصة' : 'Core Fleet & Services'}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/forklift-rental" className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'تأجير الرافعات الشوكية (1–52 طن)' : 'Forklift Rental (1T – 52T)'}
                </Link>
              </li>
              <li>
                <Link to="/mobile-crane-rental" className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'تأجير الكرينات والرافعات (20–250 طن)' : 'Mobile Cranes & Lifts (20T – 250T)'}
                </Link>
              </li>
              <li>
                <Link to="/repair-services" className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'صيانة وإصلاح الرافعات (+30 عاماً)' : 'Repair Services (30+ Yrs Expertise)'}
                </Link>
              </li>
              <li>
                <Link to="/used-buy-sell" className="hover:text-[#A9212A] transition-colors">
                  {lang === 'ar' ? 'بيع وشراء الرافعات المستعملة' : 'Used Forklifts Buy & Sell'}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#A9212A] transition-colors">
                  {t('faq')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Yard Address */}
          <div className="space-y-4">
            <h4 className="text-slate-900 font-bold text-sm uppercase tracking-wider mb-4 border-b border-slate-200 pb-2.5">
              {lang === 'ar' ? 'معلومات الاتصال' : 'Al Qusais Yard & Contact'}
            </h4>
            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                <span>Al Qusais Industrial Area 4, Dubai, UAE (Serving All Emirates & Al Ain)</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-700 shrink-0" />
                <a href="tel:+971551744230" className="hover:text-[#A9212A] font-bold text-slate-900 tabular-nums">
                  +971 55 174 4230
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-700 shrink-0" />
                <a href="mailto:info@nimrayousaftransport.com" className="hover:text-[#A9212A] font-medium text-slate-700 truncate">
                  info@nimrayousaftransport.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                <a href="https://wa.me/971551744230" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-700 font-semibold text-slate-800">
                  WhatsApp 24/7 Dispatch
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FORKLIFT – Nimra Yousif (رافعات شوكية – نمرة يوسف). All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-slate-900 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-slate-900 transition-colors">Terms & Conditions</Link>
            <a href="https://nimrayousaftransport.com" target="_blank" rel="noopener noreferrer" className="text-amber-700 font-semibold hover:underline">
              nimrayousaftransport.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
