import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const PickupCraneRental: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const [cranes, setCranes] = useState<Machinery[]>([]);
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  useEffect(() => {
    fetch('/api/machinery?category=cranes')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCranes(data);
      })
      .catch((err) => console.error(err));
  }, []);

  const faqs = isAr
    ? [
        {
          q: 'ما هي أوزان ونش وكرين البيك أب المتوفرة للإيجار في دبي؟',
          a: 'نوفر ونش وكرين بيك أب (هياب) بقدرات من 2 طن إلى 10 طن بما يشمل 3 طن و5 طن و7 طن و10 طن لأعمال التحميل والنقل في المواقع.'
        },
        {
          q: 'هل يشمل إيجار ونش البيك أب سائقاً ومشغلاً؟',
          a: 'نعم، تتوفر شاحنات الونش والكرين مع سائق ومشغل ذي خبرة للرفع والتحميل والنقل الآمن داخل دبي والإمارات.'
        },
        {
          q: 'هل يمكن استئجار الكرين بالساعة أو اليوم أو الشهر؟',
          a: 'نعم، نوفر خيارات إيجار مرنة بالساعة واليوم والأسبوع والشهر حسب طبيعة مشروعك وموقع العمل.'
        },
        {
          q: 'ما المناطق التي تخدمونها لخدمات ونش دبي وكرين بيك أب؟',
          a: 'نغطي القصيص والمحيصنة وجبل علي وجميع مناطق دبي إضافة إلى الشارقة وعجمان وأبوظبي على مدار 24 ساعة.'
        }
      ]
    : [
        {
          q: 'What lifting capacities do your pickup cranes cover?',
          a: 'We supply 2 to 10 ton pickup crane (Hiab crane truck) units, including popular 3 ton, 5 ton, 7 ton, and 10 ton configurations for urban and industrial sites.'
        },
        {
          q: 'Does pickup crane rental in Dubai include a crane operator?',
          a: 'Yes. Every crane truck for rent in Dubai is dispatched with an experienced driver and operator for loading, offloading, and controlled site lifting.'
        },
        {
          q: 'Can I book a truck mounted crane hourly, daily, or monthly?',
          a: 'Yes. We provide flexible hourly, daily, weekly, and monthly crane hire tailored to short deliveries or ongoing contractor schedules.'
        },
        {
          q: 'What cargo can a 2–10 ton Hiab crane truck lift?',
          a: 'Our truck mounted cranes handle machinery shifting, generators, steel beams, warehouse pallets, and construction materials across Dubai and the UAE.'
        }
      ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'نمرة يوسف · ونش وكرين بيك أب منذ عام 2000' : 'Nimra Yousif · 2–10 Ton Pickup Crane Specialists'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {isAr ? 'تأجير ونش وكرين بيك أب في دبي: 2 إلى 10 طن' : 'Pickup Crane Rental in Dubai: 2 to 10 Ton'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {isAr
                ? 'نقدم خدمة تأجير ونش دبي وكرين بيك أب (هياب) بسعات 2 إلى 10 طن لأعمال التحميل والتنزيل والرفع والنقل في دبي والشارقة وعجمان وأبوظبي بالساعة أو اليوم أو الشهر مع مشغلين ذوي خبرة على مدار 24 ساعة.'
                : 'Need reliable pickup crane rental in Dubai? Nimra Yousif supplies 2–10 ton Hiab crane rental and truck mounted crane units (including 3, 5, and 10 ton crane rental in Dubai) for site lifting, loading, unloading, and transport with operator 24/7 across Dubai, Sharjah, Ajman, and Abu Dhabi.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to={linkTo('/get-a-quote/')}
                state={{ category: 'cranes' }}
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2"
              >
                <span>{isAr ? 'اطلب عرض سعر ونش بيك أب' : 'Request Pickup Crane Quote'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={buildWaHref('Hello Nimra Yousif, I need a 2-10 ton pickup crane rental quote.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'pickup_crane_hero' })}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" /> <span dir="ltr">WhatsApp {settings.whatsapp}</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <FleetImage
              src="/images/fleet/3-ton-pickup-crane-rental-dubai.webp"
              alt={isAr ? 'ونش كرين بيك أب 3 طن يرفع حمولات في موقع صناعي بالشارقة ودبي' : '3 ton pickup crane lifting cargo at an industrial site in Sharjah & Dubai, UAE'}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* H2 Fleet List */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'أسطول ونش وكرين البيك أب (2 – 10 طن) في دبي' : '2 to 10 Ton Pickup Crane & Crane Truck Rental Fleet'}
            </h2>
            <p className="text-slate-600 text-sm">
              {isAr
                ? 'اختر السعة المناسبة لأعمال الرفع والتحميل من 2 إلى 10 طن مع مشغل في دبي والإمارات.'
                : 'Select the right truck mounted crane capacity (up to 10 ton max) for site lifting, machinery shifting, and freight transport.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {cranes.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <FleetImage
                      src={item.main_image}
                      alt={`${item.name_en} pickup crane truck rental in Dubai`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="text-[#A9212A] font-bold">{item.capacity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.model}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{isAr ? item.name_ar : item.name_en}</h3>
                    <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                      {isAr ? item.description_ar : item.description_en}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <Link
                    to={linkTo('/get-a-quote/')}
                    state={{ machinery_id: item.id, category: 'cranes', capacity: item.capacity }}
                    className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 rounded-xl text-xs text-center block shadow-xs transition-colors"
                  >
                    {isAr ? 'اطلب عرض سعر الونش' : 'Request Crane Quote'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Related Links Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">
              {isAr ? 'هل تحتاج مقطورة نقل أو ونش ريكفري مع الكرين؟' : 'Need Machinery Transport or Recovery Alongside Your Crane?'}
            </h2>
            <p className="text-sm text-slate-600">
              {isAr
                ? 'اطلع على خدمة الريكفري 3–10 طن والمقطورات أو تصفح الأسطول الكامل.'
                : 'Pair crane lifting with our 3–10 ton recovery trucks and trailers or request a tailored site quote.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={linkTo('/recovery-services/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-5 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
            >
              {isAr ? 'ونش ريكفري ومقطورات' : '24/7 Recovery & Trailers'}
            </Link>
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition-colors"
            >
              {isAr ? 'اطلب عرض سعر' : 'Get a Crane Quote'}
            </Link>
          </div>
        </div>

        {/* Visible FAQ Section (No FAQPage schema) */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 space-y-6" aria-labelledby="crane-faq-heading">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <HelpCircle className="w-5 h-5 text-[#A9212A]" />
            <h2 id="crane-faq-heading" className="text-2xl font-extrabold text-slate-900">
              {isAr ? 'الأسئلة الشائعة عن تأجير ونش وكرين البيك أب' : 'Pickup Crane Rental Dubai — Frequently Asked Questions'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                  <span>{faq.q}</span>
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
