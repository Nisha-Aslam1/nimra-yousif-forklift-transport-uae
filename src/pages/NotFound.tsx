import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Truck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';

export const NotFound: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  return (
    <div className="min-h-[65vh] bg-slate-50 text-slate-900 flex items-center justify-center py-20 px-4">
      <div className="max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-xs">
        <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mx-auto">
          <Truck className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#A9212A]">HTTP 404</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'الصفحة غير موجودة' : 'Page Not Found'}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isAr
              ? 'الرابط الذي طلبته غير متاح أو تم نقله. يمكنك تصفح خدماتنا وأسطول 1–10 طن أو العودة للرئيسية.'
              : 'The page or equipment listing you requested could not be found. Browse our 1–10 ton services or return to the homepage.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            to={linkTo('/')}
            className="inline-flex items-center gap-2 bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAr ? 'الرئيسية' : 'Home'}</span>
          </Link>
          <Link
            to={linkTo('/forklift-rental/')}
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-4 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
          >
            <span>{isAr ? 'تأجير رافعات شوكية' : 'Forklift Rental'}</span>
          </Link>
          <Link
            to={linkTo('/pickup-crane-rental/')}
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-4 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
          >
            <span>{isAr ? 'ونش بيك أب' : 'Pickup Crane'}</span>
          </Link>
          <Link
            to={linkTo('/fleet/')}
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-4 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
          >
            <span>{isAr ? 'الأسطول' : 'Fleet'}</span>
          </Link>
          <Link
            to={linkTo('/get-a-quote/')}
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-4 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
          >
            <span>{isAr ? 'طلب عرض سعر' : 'Get a Quote'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
