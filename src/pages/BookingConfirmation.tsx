import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, FileText } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { QuotationPDFModal } from '../components/QuotationPDFModal';

export const BookingConfirmation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  const ref = searchParams.get('ref') || 'NIMRA-2026-000001';
  const name = searchParams.get('name') || 'Valued Customer';
  const machinery = searchParams.get('machinery') || 'Forklift & Equipment';

  const whatsappText = `Hello Nimra Yousif Forklift, I submitted a quote request. Reference: ${ref}. Name: ${name}. Please follow up regarding availability and rates.`;
  const whatsappUrl = buildWaHref(whatsappText);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20 flex items-center justify-center">
      <div className="max-w-2xl w-full mx-auto px-4 sm:px-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center shadow-sm space-y-7">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto text-emerald-700 animate-bounce shadow-md">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2.5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'تم الاستلام بنجاح' : 'Quote Request Received'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isAr ? 'تم استلام طلب عرض السعر بنجاح' : 'Quote Request Received'}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto">
              {isAr ? (
                <>
                  شكراً لك <strong className="text-slate-900">{name}</strong>. تم تسجيل طلبك بنجاح لدى فريق العمليات.
                </>
              ) : (
                <>
                  Thank you, <strong className="text-slate-900">{name}</strong>. Your quote request has been securely recorded.
                </>
              )}
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
            <span className="text-xs text-slate-600 uppercase tracking-widest font-semibold block">
              {isAr ? 'رقم المرجع' : 'Reference Number'}
            </span>
            <div className="text-2xl sm:text-3xl font-black text-[#A9212A] tracking-wider font-mono tabular-nums">{ref}</div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setIsPdfModalOpen(true)}
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-bold px-6 py-3 rounded-xl text-xs inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{isAr ? 'تحميل عرض السعر الرسمي (PDF)' : 'Download Official Quote PDF'}</span>
              </button>
            </div>
          </div>

          <div className="bg-amber-50/70 p-4 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed border border-amber-200">
            <strong className="text-slate-900">{isAr ? 'ملاحظة:' : 'Important Notice:'}</strong>{' '}
            {isAr
              ? `سيقوم فريق العمليات لدينا (${settings.address_ar}) بمراجعة التوافر والموقع قبل التواصل معك بعرض السعر النهائي.`
              : `Our operations desk (${settings.address_en}) reviews machine availability, dates, and site access before confirming your formal quote.`}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3.5 justify-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'booking_confirmation', ref })}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>{isAr ? 'المتابعة عبر واتساب' : 'Follow Up on WhatsApp'}</span>
            </a>

            <Link
              to={linkTo('/fleet/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 border border-slate-300 transition-colors"
            >
              <span>{isAr ? 'تصفح الأسطول' : 'Browse Fleet'}</span>
            </Link>

            <Link
              to={linkTo('/')}
              className="bg-white hover:bg-slate-100 text-slate-800 font-bold px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 border border-slate-300 transition-colors"
            >
              <span>{isAr ? 'الصفحة الرئيسية' : 'Return Home'}</span>
            </Link>
          </div>
        </div>
      </div>

      <QuotationPDFModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        bookingData={{
          booking_reference: ref,
          customer_name: name,
          machinery_category: machinery
        }}
      />
    </div>
  );
};
