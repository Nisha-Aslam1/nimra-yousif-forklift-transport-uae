import React from 'react';
import { Link } from 'react-router-dom';
import { Repeat, ShieldCheck, CheckCircle2, MessageCircle, ArrowRight, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const UsedBuySell: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const addressDisplay = isAr ? settings.address_ar : settings.address_en;
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  const inventoryHighlights = [
    {
      title: isAr ? 'رافعات شوكية مستعملة مفحوصة (1–10 طن)' : 'Inspected Used Forklifts for Sale (1–10 Ton)',
      image: '/images/fleet/10-ton-forklift-for-rent-dubai.webp',
      alt: isAr ? 'رافعة شوكية مستعملة للبيع من 1 إلى 10 طن في دبي' : 'Used 10 ton diesel forklift for sale in Dubai',
      meta: isAr ? 'حالة واضحة · فحص فني' : 'Clear Condition Details · 1–10T',
      desc: isAr
        ? 'اختر من موديلات 3 طن و5 طن و7 طن و10 طن الديزل والكهربائية المفحوصة وجاهزة للعمل في المستودعات والمواقع.'
        : 'Browse pre-owned 3 ton, 5 ton, 7 ton, and 10 ton diesel and electric forklifts checked thoroughly before sale.'
    },
    {
      title: isAr ? 'شراء رافعتك المستعملة بأفضل سعر' : 'Sell Your Used Forklift in Dubai & UAE',
      image: '/images/fleet/5-ton-forklift-for-rent-dubai.webp',
      alt: isAr ? 'شراء رافعة شوكية مستعملة 3 طن و5 طن في دبي' : 'Used 3 ton and 5 ton forklift valuation in Dubai',
      meta: isAr ? 'معاينة وتقييم عادل' : 'Fair Market Valuation',
      desc: isAr
        ? 'هل ترغب في بيع رافعتك الشوكية القديمة؟ نعاين جميع الموديلات من 1 إلى 10 طن ونقدم تقييماً واضحاً وسريعاً.'
        : 'Looking to sell your old 1–10 ton forklift, Bobcat, or crane pickup? Get an inspection and competitive offer across the UAE.'
    },
    {
      title: isAr ? 'فحص وتجهيز الملحقات والأنظمة' : 'Workshop Inspection & Attachment Servicing',
      image: '/images/fleet/forklift-repair-maintenance-dubai.webp',
      alt: isAr ? `فحص وصيانة الرافعات الشوكية المستعملة في ورشتنا (${addressDisplay})` : `Used forklift inspection at Nimra Yousif workshop (${addressDisplay})`,
      meta: addressDisplay,
      desc: isAr
        ? `نقوم بفحص الأنظمة الهيدروليكية والمحركات والملحقات في ورشتنا (${addressDisplay}).`
        : `Every unit goes through hydraulic, powertrain, and mast servicing at our workshop (${addressDisplay}) prior to handover.`
    }
  ];

  const faqs = isAr
    ? [
        {
          q: 'ما أحجام الرافعات الشوكية المستعملة المتوفرة للبيع في دبي؟',
          a: 'نوفر عادةً رافعات شوكية مستعملة من 1 إلى 10 طن تشمل موديلات 3 طن و5 طن و7 طن و10 طن ديزل وكهرباء.'
        },
        {
          q: 'هل يمكنني بيع رافعتي الشوكية القديمة لنمرة يوسف؟',
          a: 'نعم، نقوم بمعاينة الرافعات المستعملة في دبي والشارقة وعجمان وأبوظبي وتقديم عرض سعر عادل للشراء الفوري أو الاستبدال.'
        },
        {
          q: 'هل يتم فحص الرافعات المستعملة قبل البيع؟',
          a: `نعم، تخضع كل رافعة مستعملة لفحص فني للمحرك والهيدروليك والصاري في ورشتنا (${settings.address_ar}) مع توضيح حالة المعدة للعميل.`
        },
        {
          q: 'هل توفرون صيانة أو قطع غيار بعد الشراء؟',
          a: `نعم، تدعم ورشتنا (${settings.address_ar}) صيانة الرافعات وتوفير قطع الغيار لجميع المعدات التي نبيعها.`
        }
      ]
    : [
        {
          q: 'What tonnage range of used forklifts do you buy and sell?',
          a: 'We buy and sell 1 to 10 ton second hand forklifts across the UAE, including popular used 3 ton, 5 ton, 7 ton, and 10 ton diesel and electric units.'
        },
        {
          q: 'How can I sell my forklift in Dubai or Sharjah?',
          a: 'Send your forklift model, capacity, and photos via WhatsApp or our quote form. Our team arranges an inspection and gives you a fair offer.'
        },
        {
          q: 'Are used forklifts inspected before delivery?',
          a: `Yes. Every pre-owned unit is checked at our workshop (${settings.address_en}) with clear condition details provided before purchase.`
        },
        {
          q: 'Do you support servicing and spare parts after purchase?',
          a: 'Yes. Our workshop provides ongoing forklift maintenance, hydraulic servicing, and spare parts support in Dubai and across the UAE.'
        }
      ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'نمرة يوسف · بيع وشراء المستعمل منذ عام 2000' : 'Nimra Yousif · Pre-Owned Fleet Since 2000'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {isAr ? 'رافعات شوكية مستعملة: بيع وشراء في دبي' : 'Used Forklifts: Buy & Sell in Dubai'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {isAr
                ? 'هل تبحث عن رافعات شوكية مستعملة للبيع في دبي أو ترغب في بيع رافعتك؟ نقدم منذ عام 2000 رافعات شوكية مستعملة مفحوصة من 1 إلى 10 طن (تشمل 3 و5 و7 و10 طن) في دبي والإمارات مع توضيح الحالة الفنية وأسعار عادلة.'
                : 'Looking for a inspected used forklift for sale in Dubai or planning to sell a surplus machine? Since 2000, Nimra Yousif helps UAE businesses buy used forklifts and sell second hand forklifts (1–10 ton, including used 3 ton forklift models) with clear condition details and fair market prices.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to={linkTo('/get-a-quote/')}
                state={{ category: 'buy-sell' }}
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2"
              >
                <Repeat className="w-4 h-4" />
                <span>{isAr ? 'اطلب تقييم بيع أو شراء' : 'Inquire to Buy or Sell'}</span>
              </Link>
              <a
                href={buildWaHref('Hello Nimra Yousif, I want to buy or sell a used forklift in Dubai.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'used_forklifts_hero' })}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span dir="ltr">WhatsApp {settings.whatsapp}</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <FleetImage
              src="/images/fleet/used-forklift-for-sale-dubai.webp"
              alt={isAr ? 'رافعة شوكية مستعملة للبيع في دبي مفحوصة' : 'Used forklift for sale in Dubai inspected by Nimra Yousif'}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Offerings Grid */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'شراء وبيع الرافعات المستعملة في دبي والإمارات' : 'Buy Used Forklifts or Sell Your Old Machine in UAE'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {inventoryHighlights.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <FleetImage src={item.image} alt={item.alt} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="text-xs font-semibold text-amber-700">{item.meta}</div>
                    <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                  <Link
                    to={linkTo('/get-a-quote/')}
                    state={{ category: 'buy-sell' }}
                    className="text-[#A9212A] font-bold text-sm hover:text-[#8E1B22] inline-flex items-center gap-1.5"
                  >
                    <span>{isAr ? 'تواصل مع قسم المبيعات' : 'Request Used Stock & Valuation'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Guarantee Bar + Related Repair Link */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? `فحص وتجديد في ورشتنا (${addressDisplay})` : `Workshop Inspection & Yard Support (${addressDisplay})`}
            </h2>
            <p className="text-slate-600 text-sm">
              {isAr
                ? `تخضع الرافعات المستعملة لفحص الهيدروليك والمحرك في ورشتنا (${addressDisplay})، كما نقدم خدمات الصيانة المستمرة بعد الشراء.`
                : `Every second hand forklift undergoes mechanical checks at our workshop (${addressDisplay}), backed by ongoing repair & maintenance services.`}
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> Clear Condition Details
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" /> 1–10 Ton Models
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={linkTo('/forklift-repair-maintenance/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-3.5 rounded-xl text-sm border border-slate-200 transition-colors"
            >
              {isAr ? 'خدمات صيانة الرافعات' : 'Forklift Repair & Maintenance'}
            </Link>
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3.5 rounded-xl text-sm transition-colors"
            >
              {isAr ? 'احصل على عرض سعر' : 'Get a Quote'}
            </Link>
          </div>
        </div>

        {/* Visible FAQ Section */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 space-y-6" aria-labelledby="used-faq-heading">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <HelpCircle className="w-5 h-5 text-[#A9212A]" />
            <h2 id="used-faq-heading" className="text-2xl font-extrabold text-slate-900">
              {isAr ? 'الأسئلة الشائعة عن بيع وشراء الرافعات المستعملة' : 'Used Forklifts Dubai — Frequently Asked Questions'}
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
