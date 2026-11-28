import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const routeNameMap: Record<string, { en: string; ar: string }> = {
  'about': { en: 'About Us', ar: 'من نحن' },
  'machinery': { en: 'Our Fleet', ar: 'أسطولنا' },
  'forklift-rental': { en: 'Forklift Rental', ar: 'تأجير الرافعات الشوكية' },
  'mobile-crane-rental': { en: 'Mobile Crane Rental', ar: 'الرافعات المتنقلة' },
  'repair-services': { en: 'Repair Services', ar: 'خدمات الصيانة' },
  'used-buy-sell': { en: 'Used Buy & Sell', ar: 'بيع وشراء المستعمل' },
  'services': { en: 'Services', ar: 'خدماتنا' },
  'book': { en: 'Book Machinery', ar: 'حجز معدة' },
  'booking-confirmation': { en: 'Booking Confirmation', ar: 'تأكيد الحجز' },
  'contact': { en: 'Contact Us', ar: 'اتصل بنا' },
  'faq': { en: 'FAQ', ar: 'الأسئلة الشائعة' },
  'privacy': { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
  'terms': { en: 'Terms & Conditions', ar: 'الشروط والأحكام' },
  'admin': { en: 'Admin Portal', ar: 'بوابة الإدارة' }
};

export const Breadcrumbs: React.FC = () => {
  const { lang, dir } = useLanguage();
  const location = useLocation();

  if (location.pathname === '/') {
    return null;
  }

  const pathnames = location.pathname.split('/').filter(x => x);

  return (
    <nav aria-label="Breadcrumb" className="bg-slate-50 border-b border-slate-200/80 py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs sm:text-sm text-slate-500">
        <Link to="/" className="flex items-center gap-1.5 hover:text-[#A9212A] transition-colors font-medium">
          <Home className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'الرئيسية' : 'Home'}</span>
        </Link>

        {pathnames.map((name, index) => {
          const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const mappedName = routeNameMap[name] ? routeNameMap[name][lang] : decodeURIComponent(name.replace(/-/g, ' '));

          return (
            <React.Fragment key={routeTo}>
              <ChevronRight className={`w-3.5 h-3.5 text-slate-400 shrink-0 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              {isLast ? (
                <span className="font-semibold text-slate-900 capitalize truncate max-w-[200px] sm:max-w-xs" aria-current="page">
                  {mappedName}
                </span>
              ) : (
                <Link to={routeTo} className="hover:text-[#A9212A] transition-colors font-medium capitalize truncate max-w-[150px]">
                  {mappedName}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
};
