import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, Clock, MessageCircle, Wrench } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const About: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings, telHref, mailtoHref, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);
  const addressDisplay = isAr ? settings.address_ar : settings.address_en;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {isAr ? 'من نحن · منذ عام 2000' : 'About Our Company · Since 2000'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'عن شركة نمرة يوسف للرافعات الشوكية في الإمارات' : 'About Nimra Yousif Forklift in UAE'}
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            {isAr
              ? 'منذ عام 2000 نقدم خدمات متكاملة لتأجير وصيانة وبيع وشراء الرافعات الشوكية، تأجير ونش وكرين بيك أب 2–10 طن، وخدمات الريكفري على مدار 24 ساعة في الشارقة ودبي والإمارات.'
              : 'Your all-in-one forklift rental, repair, used forklift buy/sell, pickup crane and 24/7 recovery partner operating across Sharjah, Dubai and the UAE since 2000.'}
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'حلول مناولة المواد والمعدات في الإمارات منذ عام 2000' : 'Reliable Material Handling Solutions Since 2000'}
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              {isAr ? (
                <>
                  يقع مقرنا في <strong className="text-slate-900">{addressDisplay}</strong>، وتقدم شركة{' '}
                  <strong className="text-slate-900">نمرة يوسف للرافعات الشوكية</strong> خدماتها منذ عام 2000 للمقاولين والمستودعات والمصانع وشركات اللوجستيات.
                </>
              ) : (
                <>
                  Headquartered at <strong className="text-slate-900">{addressDisplay}</strong>,{' '}
                  <strong className="text-slate-900">FORKLIFT — Nimra Yousif</strong> (رافعات شوكية – نمرة يوسف) has operated since 2000 as a forklift rental, repair, and equipment trading enterprise serving warehouses, factories, and construction sites.
                </>
              )}
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAr
                ? 'نوفر تأجير رافعات شوكية 1–10 طن (ديزل وكهرباء)، تأجير ونش بيك أب 2–10 طن (هياب)، بوبكات، تلي هاندلر، بوم ليفت، صيانة وإصلاح الرافعات الشوكية، بيع وشراء الرافعات المستعملة، وونش ريكفري 3–10 طن على مدار 24 ساعة في دبي والشارقة وعجمان وأبوظبي والإمارات.'
                : 'Whether you need 1–10 ton diesel and electric forklifts, 2–10 ton pickup cranes (Hiab), Bobcat loaders, telehandlers (boom loaders), boom lifts, experienced workshop repairs, inspected used forklift buy & sell, or 3–10 ton 24/7 recovery trucks and trailers, we dispatch across Dubai, Sharjah, Ajman, Abu Dhabi, and the UAE.'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3">
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200">
                <span className="text-[#A9212A] font-extrabold text-2xl tabular-nums block">2000</span>
                <p className="text-xs text-slate-600 mt-1 font-medium">{isAr ? 'نعمل منذ عام' : 'Operating Since'}</p>
              </div>
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200">
                <span className="text-amber-700 font-extrabold text-2xl tabular-nums block">1–10T</span>
                <p className="text-xs text-slate-600 mt-1 font-medium">{isAr ? 'نطاق الأوزان' : 'Fleet Capacity'}</p>
              </div>
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                <span className="text-emerald-700 font-extrabold text-2xl tabular-nums block">24 / 7</span>
                <p className="text-xs text-slate-600 mt-1 font-medium">{isAr ? 'تغطية الإمارات' : 'UAE Dispatch'}</p>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
              <FleetImage
                src="/images/fleet/forklift-fleet-al-qusais-dubai.webp"
                alt={isAr ? `ساحة معدات نمرة يوسف للرافعات الشوكية في ${addressDisplay}` : `Nimra Yousif Forklift equipment yard at ${addressDisplay}`}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-1.5">
              <h3 className="font-bold text-slate-900 text-sm">
                {isAr ? 'المقر الرئيسي والتواصل المباشر' : 'Main Yard & Direct Operations Contact'}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Location: <strong className="text-slate-900">{addressDisplay}</strong>
                <br />
                Phone / WhatsApp:{' '}
                <a
                  href={telHref}
                  onClick={() => trackEvent('phone_click', { location: 'about_card' })}
                  className="font-bold text-emerald-700 hover:underline tabular-nums"
                  dir="ltr"
                >
                  {settings.phone}
                </a>
                <br />
                Email:{' '}
                <a href={mailtoHref} className="text-[#A9212A] font-semibold hover:underline">
                  {settings.email}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Mission & Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{isAr ? 'أسطول 1 إلى 10 طن متكامل' : 'Complete 1–10 Ton Fleet'}</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAr
                ? 'من الرافعات الشوكية 1–10 طن وونش بيك أب 2–10 طن حتى بوبكات وتلي هاندلر وبوم ليفت وريكفري 3–10 طن.'
                : 'From warehouse electric forklifts and 10-ton diesel lifters to 2–10 ton pickup cranes, Bobcat, telehandler, boom lift, and 3–10 ton recovery trucks.'}
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700">
              <Wrench className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{isAr ? 'ورشة صيانة وفنيون مختصون' : 'Experienced Forklift Technicians'}</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAr
                ? 'فحص شامل وإصلاح المحركات والهيدروليك والأنظمة الكهربائية في ورشتنا أو مباشرة في موقع العمل.'
                : 'Workshop and on-site diagnostics covering engine repairs, hydraulic cylinders, transmission servicing, electrical faults, and used equipment refurbishment.'}
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">{isAr ? 'خدمة 24/7 في الشارقة ودبي والإمارات' : '24/7 Sharjah, Dubai & UAE Operations'}</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAr
                ? 'متاحون على مدار الساعة لتوصيل المعدات أو التدخل السريع في الشارقة، دبي، عجمان وأبوظبي.'
                : 'Round-the-clock dispatch for rentals, crane lifting, workshop recovery, and site breakdowns across Sharjah, Dubai, Ajman, Abu Dhabi, and UAE.'}
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 text-center space-y-5 shadow-xs">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            24/7 Operations Desk · {addressDisplay}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'هل تحتاج لتأجير أو صيانة أو شراء رافعة شوكية؟' : 'Need Forklift Rental, Repair, Pickup Crane or Recovery in UAE?'}
          </h2>
          <p className="text-slate-600 text-sm max-w-xl mx-auto leading-relaxed">
            {isAr
              ? `اتصل بشركة نمرة يوسف على الرقم ${settings.phone} أو اطلب عرض سعر مباشر.`
              : `Contact Nimra Yousif today at ${settings.phone} or request a quote online.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors"
            >
              {t('bookMachinery')}
            </Link>
            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'about_cta' })}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span dir="ltr">WhatsApp {settings.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
