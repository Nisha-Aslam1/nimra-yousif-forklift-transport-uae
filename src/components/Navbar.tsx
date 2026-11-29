import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Phone, MessageCircle, Menu, X, Globe, ChevronDown, Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { stripArPrefix, toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { GlobalSearch } from './GlobalSearch';

export const Navbar: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const { settings, telHref, buildWaHref } = useSiteSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdown, setServicesDropdown] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'ar' : 'en';
    const { basePath } = stripArPrefix(location.pathname);
    const targetUrl = `${toLocalizedPath(basePath, nextLang)}${location.search || ''}`;
    setLang(nextLang);
    navigate(targetUrl);
  };

  const { basePath } = stripArPrefix(location.pathname);
  const isActive = (path: string) => basePath === path;
  const linkTo = (enPath: string) => toLocalizedPath(enPath, lang);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-slate-900 border-b border-slate-200/90 shadow-xs">
      {/* Top Corporate Bar */}
      <div className="bg-[#8E1B22] text-white text-xs font-medium py-2 px-4 tracking-wide">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="truncate mx-auto md:mx-0">
            {lang === 'ar'
              ? `رافعات شوكية · نمرة يوسف (منذ 2000) — تأجير وصيانة وبيع وشراء الرافعات والونش والريكفري 24/7 في دبي والإمارات · ${settings.phone}`
              : `FORKLIFT · NIMRA YOUSIF (SINCE 2000) — 24/7 FORKLIFT RENTAL, REPAIR & BUY/SELL IN DUBAI & UAE · ${settings.phone}`}
          </span>
          <a
            href={telHref}
            onClick={() => trackEvent('phone_click', { location: 'top_bar' })}
            className="hidden md:inline-flex items-center gap-1.5 text-white/95 hover:text-amber-200 font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{settings.phone}</span>
          </a>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[4.5rem] sm:h-20 gap-3">
          {/* Brand Identity */}
          <Link to={linkTo('/')} className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-amber-500/80 shadow-xs bg-slate-950 shrink-0">
              <picture>
                <source srcSet="/images/nimra-yousif-forklift-logo.webp" type="image/webp" />
                <img
                  src="/images/nimra-yousif-forklift-logo.png"
                  alt="Nimra Yousif Forklift logo"
                  width={44}
                  height={44}
                  loading="eager"
                  decoding="sync"
                  className="w-full h-full object-cover"
                />
              </picture>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-[#A9212A] transition-colors whitespace-nowrap">
                {lang === 'ar' ? 'رافعات شوكية' : 'FORKLIFT'}
              </span>
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-700 mt-0.5 whitespace-nowrap">
                {lang === 'ar' ? 'نمرة يوسف · دبي' : 'Nimra Yousif'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation (all core pages accessible cleanly) */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-semibold" aria-label="Main Navigation">
            <Link
              to={linkTo('/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/') ? 'text-[#A9212A] border-[#A9212A]' : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('home')}
            </Link>

            <Link
              to={linkTo('/forklift-rental/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/forklift-rental/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('forkliftRental')}
            </Link>

            <Link
              to={linkTo('/pickup-crane-rental/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/pickup-crane-rental/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('pickupCrane')}
            </Link>

            <Link
              to={linkTo('/forklift-repair-maintenance/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/forklift-repair-maintenance/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('repairServices')}
            </Link>

            <Link
              to={linkTo('/used-forklifts/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/used-forklifts/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('usedBuySell')}
            </Link>

            {/* Fleet & Recovery Dropdown */}
            <div className="relative" onMouseLeave={() => setServicesDropdown(false)}>
              <button
                type="button"
                aria-expanded={servicesDropdown}
                aria-haspopup="true"
                onMouseEnter={() => setServicesDropdown(true)}
                onClick={() => setServicesDropdown(!servicesDropdown)}
                className={`flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive('/fleet/') || isActive('/recovery-services/') || isActive('/services/')
                    ? 'text-[#A9212A] border-[#A9212A]'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                <span>{t('machinery')}</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {servicesDropdown && (
                <div className="absolute top-full start-0 pt-2 w-68 z-50">
                  <div className="bg-white border border-slate-200 shadow-lg rounded-xl py-2 overflow-hidden">
                    <Link
                      to={linkTo('/fleet/')}
                      onClick={() => setServicesDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-900 hover:text-[#A9212A] text-sm font-semibold border-b border-slate-100"
                    >
                      {lang === 'ar' ? 'أسطول الرافعات والمعدات (1–10 طن)' : 'Full Equipment Fleet (1–10 Ton)'}
                    </Link>
                    <Link
                      to={linkTo('/recovery-services/')}
                      onClick={() => setServicesDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-[#A9212A] text-sm"
                    >
                      {lang === 'ar' ? 'ونش ريكفري ومقطورات (3–10 طن)' : '24/7 Recovery & Trailers (3–10T)'}
                    </Link>
                    <Link
                      to={linkTo('/services/')}
                      onClick={() => setServicesDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-[#A9212A] text-sm"
                    >
                      {lang === 'ar' ? 'جميع الخدمات في الإمارات' : 'All Services Overview'}
                    </Link>
                    <Link
                      to={linkTo('/about/')}
                      onClick={() => setServicesDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-[#A9212A] text-sm"
                    >
                      {t('aboutUs')}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to={linkTo('/recovery-services/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 hidden xl:inline-block ${
                isActive('/recovery-services/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('recoveryServices')}
            </Link>

            <Link
              to={linkTo('/contact/')}
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/contact/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('contactUs')}
            </Link>
          </nav>

          {/* Desktop Action Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {/* Global Search Button */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border border-slate-200 whitespace-nowrap shrink-0 group cursor-pointer"
              title={lang === 'ar' ? 'بحث المعدات والخدمات (Ctrl+K)' : 'Search machinery & services (Ctrl+K)'}
              aria-label="Search machinery and services"
            >
              <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#A9212A] transition-colors" />
              <span className="hidden xl:inline">{lang === 'ar' ? 'بحث المعدات...' : 'Search Fleet...'}</span>
              <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.2 text-[10px] font-mono text-slate-400 bg-white border border-slate-200 rounded">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border border-slate-200 whitespace-nowrap shrink-0"
              title="Switch Language (English / Arabic)"
            >
              <Globe className="w-3.5 h-3.5 text-amber-700" />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>

            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white px-4 xl:px-5 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all shadow-xs whitespace-nowrap shrink-0"
            >
              {t('bookMachinery')}
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-slate-700 hover:text-slate-900 bg-slate-100 border border-slate-200 rounded-lg min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
              aria-label="Search Fleet and Services"
              title="Search"
            >
              <Search className="w-4 h-4 text-slate-600" />
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="bg-slate-100 text-slate-800 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-bold border border-slate-200 min-h-[40px]"
            >
              {lang === 'en' ? 'AR' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-700 hover:text-slate-900 p-2 rounded-lg bg-slate-100 border border-slate-200 min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-8 space-y-1 shadow-xl text-slate-900">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsSearchOpen(true);
            }}
            className="w-full flex items-center justify-between p-3 mb-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#A9212A] text-xs font-bold"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[#A9212A]" />
              <span>{lang === 'ar' ? 'البحث عن رافعة أو خدمة...' : 'Search machinery or service...'}</span>
            </div>
            <span className="text-[10px] text-slate-400 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
              Search
            </span>
          </button>

          {[
            { to: linkTo('/'), label: t('home') },
            { to: linkTo('/forklift-rental/'), label: lang === 'ar' ? 'تأجير رافعات شوكية (1–10 طن)' : 'Forklift Rental (1–10 Ton)' },
            { to: linkTo('/pickup-crane-rental/'), label: lang === 'ar' ? 'تأجير ونش بيك أب (2–10 طن)' : 'Pickup Crane Rental (2–10 Ton)' },
            { to: linkTo('/forklift-repair-maintenance/'), label: t('repairServices') },
            { to: linkTo('/used-forklifts/'), label: t('usedBuySell') },
            { to: linkTo('/fleet/'), label: lang === 'ar' ? 'أسطول الرافعات والمعدات' : 'Full Equipment Fleet' },
            { to: linkTo('/recovery-services/'), label: lang === 'ar' ? 'ونش ريكفري ومقطورات 24/7' : '24/7 Recovery & Trailers' },
            { to: linkTo('/about/'), label: t('aboutUs') },
            { to: linkTo('/faq/'), label: t('faq') },
            { to: linkTo('/contact/'), label: t('contactUs') }
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-4 flex flex-col gap-2.5">
            <Link
              to={linkTo('/get-a-quote/')}
              onClick={() => setMobileMenuOpen(false)}
              className="bg-[#A9212A] text-center text-white py-3 rounded-lg font-bold text-xs shadow-xs"
            >
              {t('bookMachinery')}
            </Link>
            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'mobile_drawer' })}
              className="bg-emerald-700 hover:bg-emerald-800 text-center text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 text-xs shadow-xs"
            >
              <MessageCircle className="w-4 h-4 fill-current" /> WhatsApp {settings.whatsapp}
            </a>
          </div>
        </div>
      )}

      {/* Global Quick Search Modal */}
      <GlobalSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </header>
  );
};
