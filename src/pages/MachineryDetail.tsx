import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, MessageCircle, ArrowLeft, Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';
import { dispatchMachinerySEO } from '../components/SEO';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const MachineryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);
  const [machinery, setMachinery] = useState<Machinery | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/machinery/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => {
        setMachinery(data);
        if (data.main_image) setSelectedImage(data.main_image);
        dispatchMachinerySEO(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        dispatchMachinerySEO(null);
        setLoading(false);
      });
    return () => dispatchMachinerySEO(null);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">
        <div className="inline-block w-9 h-9 border-4 border-[#A9212A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!machinery) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">{isAr ? 'المعدة غير موجودة' : 'Machinery Not Found'}</h1>
        <p className="text-slate-600 text-sm">
          {isAr ? 'المعدة المطلوبة غير متوفرة حالياً في الأسطول.' : 'The requested equipment does not exist or is currently unavailable.'}
        </p>
        <Link to={linkTo('/fleet/')} className="inline-block bg-[#A9212A] text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-xs">
          {isAr ? 'العودة إلى أسطول المعدات' : 'Return to Fleet Catalogue'}
        </Link>
      </div>
    );
  }

  const whatsappText = `Hello Nimra Yousif Forklift, I would like to inquire about renting ${machinery.name_en} (${machinery.capacity}, Model: ${machinery.model}). Please share availability and a quote.`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <button
            type="button"
            onClick={() => navigate(linkTo('/fleet/'))}
            className="inline-flex items-center gap-2 text-slate-600 hover:text-[#A9212A] text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isAr ? 'العودة إلى أسطول المعدات' : 'Back to Fleet Catalogue'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {/* Images Section */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden aspect-[4/3] shadow-xs">
              <FleetImage
                src={selectedImage || machinery.main_image}
                alt={
                  isAr
                    ? `${machinery.name_ar || machinery.name_en} (${machinery.capacity}) للإيجار في الشارقة ودبي والإمارات - نمرة يوسف`
                    : `${machinery.name_en} (${machinery.capacity}) for rent in Sharjah, Dubai & UAE - Nimra Yousif`
                }
                title={`${machinery.name_en} (${machinery.capacity})`}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
            {machinery.gallery && machinery.gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {machinery.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`View ${machinery.name_en} photo ${idx + 1}`}
                    onClick={() => setSelectedImage(img)}
                    className={`h-24 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImage === img ? 'border-[#A9212A]' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <FleetImage
                      src={img}
                      alt={
                        isAr
                          ? `${machinery.name_ar || machinery.name_en} صورة ${idx + 1} - نمرة يوسف`
                          : `${machinery.name_en} (${machinery.capacity}) photo ${idx + 1} - Nimra Yousif UAE`
                      }
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Quote Actions */}
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold uppercase tracking-wider">
                <span className="text-amber-700">{machinery.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700">{machinery.availability_status}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {isAr ? machinery.name_ar : machinery.name_en}
              </h1>
            </div>

            <p className="text-slate-600 text-base leading-relaxed">
              {isAr ? machinery.description_ar : machinery.description_en}
            </p>

            <div className="grid grid-cols-2 gap-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <span className="text-xs text-slate-600 font-medium">{isAr ? 'السعة' : 'Capacity'}</span>
                <p className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">{machinery.capacity}</p>
              </div>
              <div>
                <span className="text-xs text-slate-600 font-medium">{isAr ? 'الموديل' : 'Model / Series'}</span>
                <p className="text-base font-bold text-slate-900 mt-0.5">{machinery.model}</p>
              </div>
              <div>
                <span className="text-xs text-slate-600 font-medium">{isAr ? 'الحالة' : 'Availability'}</span>
                <p className="text-base font-bold text-emerald-700 mt-0.5">{machinery.availability_status}</p>
              </div>
              <div>
                <span className="text-xs text-slate-600 font-medium">{isAr ? 'نطاق التغطية' : 'Service Coverage'}</span>
                <p className="text-base font-bold text-slate-900 mt-0.5">
                  {isAr ? 'دبي، الشارقة، عجمان، أبوظبي والإمارات' : 'Dubai, Sharjah, Ajman, Abu Dhabi & UAE'}
                </p>
              </div>
            </div>

            {/* Specifications */}
            {machinery.specifications && Object.keys(machinery.specifications).length > 0 && (
              <div className="space-y-3">
                <h2 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">
                  {isAr ? 'المواصفات الفنية' : 'Technical Specifications'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {Object.entries(machinery.specifications).map(([key, val]) => (
                    <div key={key} className="bg-white p-3.5 rounded-xl border border-slate-200 flex justify-between gap-3">
                      <span className="text-slate-600 capitalize">{key}:</span>
                      <strong className="text-slate-900 text-right">{val}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
              <Link
                to={linkTo(
                  `/get-a-quote/?machinery_id=${machinery.id}&category=${machinery.category}&capacity=${encodeURIComponent(machinery.capacity)}`
                )}
                className="flex-1 bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-3.5 px-6 rounded-xl text-center text-sm shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>{isAr ? 'اطلب عرض سعر لهذه المعدة' : 'Request Quote for This Machine'}</span>
              </Link>

              <a
                href={buildWaHref(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'machinery_detail', machinery_id: machinery.id })}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3.5 px-6 rounded-xl text-center text-sm shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span dir="ltr">WhatsApp {settings.whatsapp}</span>
              </a>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                {isAr
                  ? `متوفرة للإيجار اليومي والأسبوعي والشهري من ساحتنا (${settings.address_ar}) على مدار 24 ساعة.`
                  : `Available for daily, weekly, or monthly hire from our yard (${settings.address_en}) 24/7, with or without operator.`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
