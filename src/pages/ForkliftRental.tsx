import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const ForkliftRental: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const [forklifts, setForklifts] = useState<Machinery[]>([]);
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  useEffect(() => {
    fetch('/api/machinery?category=forklifts')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setForklifts(data);
      })
      .catch((err) => console.error(err));
  }, []);

  const faqs = isAr
    ? [
        {
          q: 'ما هي أحجام الرافعات الشوكية المتوفرة للإيجار في دبي؟',
          a: 'نوفر رافعات شوكية ديزل وكهرباء بسعات 1 طن، 2.5 طن، 3 طن، 5 طن، 7 طن وحتى 10 طن للإيجار في دبي والشارقة وعجمان وأبوظبي.'
        },
        {
          q: 'هل تتوفر عقود إيجار شهرية أو أسبوعية مع مشغل؟',
          a: 'نعم، تتاح خدمات تأجير رافعات شوكية بعقود يومية وأسبوعية وشهرية مع خيار توفير مشغل مدرب أو تأجير المعدة فقط.'
        },
        {
          q: 'هل تقومون بتوصيل الرافعات إلى مواقع العمل في الشارقة ودبي والمحيصنة؟',
          a: `نعم، تنطلق شاحنات النقل من ساحتنا (${settings.address_ar}) لتوصيل الرافعات إلى الشارقة والقصيص والمحيصنة وجبل علي وعجمان وأبوظبي.`
        },
        {
          q: 'هل يمكنني استئجار بوبكات أو تلي هاندلر أو بوم ليفت مع الرافعة؟',
          a: 'نعم، يضم أسطولنا أيضاً معدات تلي هاندلر (بوم لودر)، بوبكات، ومان ليفت / بوم ليفت لأعمال المقاولات والمستودعات.'
        }
      ]
    : [
        {
          q: 'What forklift capacities are available for rent in UAE?',
          a: 'We offer diesel and electric forklift rental from 1 ton to 10 ton, including popular 3 ton, 5 ton, 7 ton, and 10 ton models for warehouses and open yards.'
        },
        {
          q: 'Can I book a monthly forklift rental with an operator?',
          a: 'Yes. We offer daily, weekly, and monthly forklift rental in Sharjah, Dubai, Ajman, and Abu Dhabi with an operator or as machine-only hire.'
        },
        {
          q: 'Which areas in Sharjah, Dubai and the UAE do you deliver to?',
          a: `From our base at ${settings.address_en}, we deliver forklifts across Sharjah Industrial Areas, Al Qusais, Muhaisnah, JAFZA, Al Quoz, DIP, Ajman, and Abu Dhabi 24/7.`
        },
        {
          q: 'Do you also rent Bobcat, telehandler, or boom lift units?',
          a: 'Yes. Along with 1–10 ton forklifts, you can request a Bobcat skid steer, telehandler (boom loader), or aerial boom lift on the same project quote.'
        }
      ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'نمرة يوسف · تأجير رافعات شوكية منذ عام 2000' : 'Nimra Yousif · Since 2000'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {isAr ? 'رافعات شوكية للإيجار: من 1 إلى 10 طن' : 'Forklift for Rent: 1 to 10 Ton'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {isAr
                ? `نقدم خدمة تأجير رافعات شوكية وفوركلفت للايجار بسعات 3 و5 و7 و10 طن بعقود يومية وشهرية، مع خيار المشغل وتوصيل سريع من مقرنا (${settings.address_ar}) إلى الشارقة ودبي وعجمان وأبوظبي، بالإضافة إلى تلي هاندلر وبوم لودر وبوبكات وبوم ليفت.`
                : `Looking for dependable forklift rental? Since 2000, Nimra Yousif supplies diesel forklift and electric forklift for rent from our base (${settings.address_en}) across Sharjah, Dubai, Ajman, and Abu Dhabi—from compact 3 ton warehouse lifters to 5, 7, and 10 ton heavy forklifts on daily, weekly, or monthly terms.`}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to={linkTo('/get-a-quote/')}
                state={{ category: 'forklifts' }}
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2"
              >
                <span>{isAr ? 'اطلب عرض سعر تأجير رافعة' : 'Request a Forklift Quote'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={buildWaHref('Hello Nimra Yousif Forklift, I need a forklift rental quote in Dubai.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'forklift_rental_hero' })}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" /> <span dir="ltr">WhatsApp {settings.whatsapp}</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <FleetImage
              src="/images/fleet/5-ton-forklift-for-rent-dubai.webp"
              alt={isAr ? 'رافعة شوكية ديزل 5 طن للإيجار في دبي' : '5 ton diesel forklift for rent in Dubai delivered by Nimra Yousif'}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* H2 Capacity & Support Equipment Overview */}
        <div className="space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'تأجير رافعات شوكية 3 و5 و7 و10 طن ومعدات المواقع في دبي' : 'Forklift Rental Dubai Capacities & Site Equipment (1–10 Ton)'}
            </h2>
            <p className="text-slate-600 text-sm">
              {isAr
                ? 'تشمل خدماتنا الرافعات الديزل والكهربائية إضافة إلى تلي هاندلر، بوبكات وبوم ليفت للمشاريع في الإمارات.'
                : 'Choose diesel or electric forklifts (1T–10T), telehandler / boom loader, Bobcat skid steer, or boom lift rental delivered across UAE sites.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {forklifts.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <FleetImage
                      src={item.main_image}
                      alt={`${item.name_en} forklift rental in Dubai`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="text-[#A9212A] font-bold">{item.capacity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.model}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{isAr ? item.name_ar : item.name_en}</h3>
                    <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                      {isAr ? item.description_ar : item.description_en}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 space-y-2">
                  <Link
                    to={linkTo('/get-a-quote/')}
                    state={{ machinery_id: item.id, category: 'forklifts', capacity: item.capacity }}
                    className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 rounded-xl text-xs text-center block shadow-xs transition-colors"
                  >
                    {isAr ? 'اطلب عرض سعر' : 'Get Rental Quote'}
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
              {isAr ? 'تصفح الأسطول الكامل أو اطلب عرض سعر لمشروعك' : 'Explore Related Equipment & Request Pricing'}
            </h2>
            <p className="text-sm text-slate-600">
              {isAr ? 'يمكنك تصفح بقية المعدات بما في ذلك بوبكات وتلي هاندلر أو طلب تسعير مباشر.' : 'View full capacity specs across our 1–10 ton fleet or send site dates for a fast quote.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={linkTo('/fleet/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-5 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
            >
              {isAr ? 'أسطول الرافعات والمعدات' : 'Full Forklift & Crane Fleet'}
            </Link>
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition-colors"
            >
              {isAr ? 'اطلب عرض سعر الآن' : 'Get a Forklift Quote'}
            </Link>
          </div>
        </div>

        {/* Visible FAQ Section (No FAQPage schema) */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 space-y-6" aria-labelledby="forklift-faq-heading">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <HelpCircle className="w-5 h-5 text-[#A9212A]" />
            <h2 id="forklift-faq-heading" className="text-2xl font-extrabold text-slate-900">
              {isAr ? 'أسئلة شائعة حول تأجير الرافعات الشوكية في دبي' : 'Forklift Rental Dubai — Frequently Asked Questions'}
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
