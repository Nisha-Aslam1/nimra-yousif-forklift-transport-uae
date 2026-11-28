import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone, MessageCircle, Menu, X, Globe, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Navbar: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [machineryDropdown, setMachineryDropdown] = useState(false);
  const location = useLocation();

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md text-slate-900 border-b border-slate-200/90 shadow-xs">
      {/* Top Corporate Bar */}
      <div className="bg-[#8E1B22] text-white text-xs font-medium py-2 px-4 tracking-wide">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="truncate mx-auto md:mx-0">{t('announcement')}</span>
          <a
            href="tel:+971551744230"
            className="hidden md:inline-flex items-center gap-1.5 text-white/95 hover:text-amber-200 font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>+971 55 174 4230</span>
          </a>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20 gap-4">
          {/* Brand Identity */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-amber-500/70 shadow-xs bg-white shrink-0">
              <img
                src="/assets/aistudio/Nimra_Yousuf_Heavy_Equipment_Seal_8791a614.png"
                alt="FORKLIFT – Nimra Yousif Seal Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-[#A9212A] transition-colors whitespace-nowrap">
                {lang === 'ar' ? 'رافعات شوكية' : 'FORKLIFT'}
              </span>
              <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-amber-700 mt-0.5 whitespace-nowrap">
                {lang === 'ar' ? 'نمرة يوسف · الإمارات' : 'Nimra Yousif'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] xl:text-sm font-semibold">
            <Link
              to="/"
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('home')}
            </Link>

            <Link
              to="/about"
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/about')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('aboutUs')}
            </Link>

            <Link
              to="/services"
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/services')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('services')}
            </Link>

            {/* Fleet Dropdown */}
            <div className="relative" onMouseLeave={() => setMachineryDropdown(false)}>
              <button
                onMouseEnter={() => setMachineryDropdown(true)}
                onClick={() => setMachineryDropdown(!machineryDropdown)}
                className={`flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive('/machinery') ||
                  isActive('/forklift-rental') ||
                  isActive('/mobile-crane-rental')
                    ? 'text-[#A9212A] border-[#A9212A]'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                <span>{t('machinery')}</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {machineryDropdown && (
                <div className="absolute top-full left-0 pt-2 w-68 z-50">
                  <div className="bg-white border border-slate-200 shadow-lg rounded-xl py-2 overflow-hidden">
                    <Link
                      to="/machinery"
                      onClick={() => setMachineryDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-900 hover:text-[#A9212A] text-sm font-semibold border-b border-slate-100"
                    >
                      {lang === 'ar' ? 'جميع المعدات (20+ وحدة)' : 'Complete Fleet Catalogue (20+)'}
                    </Link>
                    <Link
                      to="/forklift-rental"
                      onClick={() => setMachineryDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-[#A9212A] text-sm"
                    >
                      {lang === 'ar' ? 'تأجير الرافعات الشوكية (1–52 طن)' : 'Forklift Rental (1T – 52T)'}
                    </Link>
                    <Link
                      to="/mobile-crane-rental"
                      onClick={() => setMachineryDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-[#A9212A] text-sm"
                    >
                      {lang === 'ar' ? 'الكرينات ومعدات الرفع (2–250 طن)' : 'Cranes & Aerial Lifts (2T – 250T)'}
                    </Link>
                    <Link
                      to="/machinery?category=transport"
                      onClick={() => setMachineryDropdown(false)}
                      className="block px-4 py-2.5 hover:bg-slate-50 text-slate-700 hover:text-[#A9212A] text-sm"
                    >
                      {lang === 'ar' ? 'اللوبيد والبيك أب والريكفري' : 'Lowbed, Pickup & Recovery'}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/repair-services"
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/repair-services')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('repairServices')}
            </Link>

            <Link
              to="/used-buy-sell"
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/used-buy-sell')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('usedBuySell')}
            </Link>

            <Link
              to="/contact"
              className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                isActive('/contact')
                  ? 'text-[#A9212A] border-[#A9212A]'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {t('contactUs')}
            </Link>
          </nav>

          {/* Desktop Action Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold transition-colors border border-slate-200 whitespace-nowrap shrink-0"
              title="Switch Language (English / Arabic)"
            >
              <Globe className="w-3.5 h-3.5 text-amber-700" />
              <span>{lang === 'en' ? 'العربية' : 'English'}</span>
            </button>

            <Link
              to="/book"
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white px-4 xl:px-5 py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all shadow-xs whitespace-nowrap shrink-0"
            >
              {t('bookMachinery')}
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden shrink-0">
            <button
              onClick={toggleLanguage}
              className="bg-slate-100 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold border border-slate-200 min-h-[40px]"
            >
              {lang === 'en' ? 'AR' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-700 hover:text-slate-900 p-2 rounded-lg bg-slate-100 border border-slate-200 min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 pt-3 pb-6 space-y-1 shadow-xl text-slate-900">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('home')}
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('aboutUs')}
          </Link>
          <Link
            to="/services"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('services')}
          </Link>
          <Link
            to="/machinery"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('machinery')}
          </Link>
          <Link
            to="/forklift-rental"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 pl-4 text-slate-600 hover:text-[#A9212A] text-xs font-medium border-b border-slate-100"
          >
            {lang === 'ar' ? 'تأجير الرافعات الشوكية (1–52 طن)' : 'Forklift Rental (1T – 52T)'}
          </Link>
          <Link
            to="/mobile-crane-rental"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 pl-4 text-slate-600 hover:text-[#A9212A] text-xs font-medium border-b border-slate-100"
          >
            {lang === 'ar' ? 'تأجير الرافعات المتنقلة (20–250 طن)' : 'Mobile Crane Rental (20T – 250T)'}
          </Link>
          <Link
            to="/repair-services"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('repairServices')}
          </Link>
          <Link
            to="/used-buy-sell"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('usedBuySell')}
          </Link>
          <Link
            to="/faq"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('faq')}
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 text-slate-800 hover:text-[#A9212A] font-semibold border-b border-slate-100 text-sm"
          >
            {t('contactUs')}
          </Link>
          <div className="pt-4 flex flex-col gap-2.5">
            <Link
              to="/book"
              onClick={() => setMobileMenuOpen(false)}
              className="bg-[#A9212A] text-center text-white py-3 rounded-lg font-bold text-xs shadow-xs"
            >
              {t('bookMachinery')}
            </Link>
            <a
              href="https://wa.me/971551744230"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 text-center text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 text-xs shadow-xs"
            >
              <MessageCircle className="w-4 h-4 fill-current" /> WhatsApp +971 55 174 4230
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
