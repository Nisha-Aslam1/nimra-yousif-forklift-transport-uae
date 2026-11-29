import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { stripArPrefix, toLocalizedPath } from '../seo/routeMeta';

const routeNameMap: Record<string, { en: string; ar: string }> = {
  'forklift-rental': { en: 'Forklift Rental Dubai', ar: 'تأجير رافعات شوكية' },
  'pickup-crane-rental': { en: 'Pickup Crane Rental', ar: 'تأجير ونش بيك أب' },
  'forklift-repair-maintenance': { en: 'Repair & Maintenance', ar: 'صيانة وإصلاح الرافعات' },
  'used-forklifts': { en: 'Used Forklifts Buy & Sell', ar: 'رافعات شوكية مستعملة' },
  fleet: { en: 'Machinery Fleet', ar: 'الأسطول' },
  'recovery-services': { en: '24/7 Recovery & Trailers', ar: 'ونش ريكفري ومقطورات' },
  'get-a-quote': { en: 'Get a Quote', ar: 'طلب عرض سعر' },
  contact: { en: 'Contact Us', ar: 'اتصل بنا' },
  about: { en: 'About Us', ar: 'من نحن' },
  services: { en: 'Services', ar: 'الخدمات' },
  faq: { en: 'FAQ', ar: 'الأسئلة الشائعة' },
  privacy: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
  terms: { en: 'Terms & Conditions', ar: 'الشروط والأحكام' },
  'booking-confirmation': { en: 'Quote Received', ar: 'تأكيد الطلب' },
  admin: { en: 'Admin Portal', ar: 'بوابة الإدارة' }
};

export const Breadcrumbs: React.FC = () => {
  const { lang, dir } = useLanguage();
  const location = useLocation();
  const { basePath } = stripArPrefix(location.pathname);

  if (basePath === '/') {
    return null;
  }

  const segments = basePath.split('/').filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="bg-slate-50 border-b border-slate-200/80 py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs sm:text-sm text-slate-600">
        <Link to={toLocalizedPath('/', lang)} className="flex items-center gap-1.5 hover:text-[#A9212A] transition-colors font-medium">
          <Home className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'الرئيسية' : 'Home'}</span>
        </Link>

        {segments.map((name, index) => {
          const enSubPath = `/${segments.slice(0, index + 1).join('/')}/`;
          const routeTo = toLocalizedPath(enSubPath, lang);
          const isLast = index === segments.length - 1;
          const mappedName = routeNameMap[name] ? routeNameMap[name][lang] : decodeURIComponent(name.replace(/-/g, ' '));

          return (
            <React.Fragment key={routeTo}>
              <ChevronRight className={`w-3.5 h-3.5 text-slate-400 shrink-0 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              {isLast ? (
                <span className="font-semibold text-slate-900 capitalize truncate max-w-[220px] sm:max-w-sm" aria-current="page">
                  {mappedName}
                </span>
              ) : (
                <Link to={routeTo} className="hover:text-[#A9212A] transition-colors font-medium capitalize truncate max-w-[160px]">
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
