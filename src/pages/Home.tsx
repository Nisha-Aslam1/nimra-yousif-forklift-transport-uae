import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Clock, MapPin, MessageCircle, ArrowRight, CheckCircle2, ChevronRight, Award, Wrench } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ForkliftAnimation } from '../components/ForkliftAnimation';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { LazyGoogleMap } from '../components/LazyGoogleMap';

export const Home: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);
  const addressDisplay = isAr ? settings.address_ar : settings.address_en;

  const emirates = [
    {
      name: isAr ? 'الشارقة' : 'Sharjah',
      desc: isAr
        ? 'المنطقة الصناعية (8C67+WH2)، المناطق الصناعية 1–18، الصجعة والحمرية'
        : 'Industrial Area (8C67+WH2), Industrial Areas 1–18, Sajaa & Hamriyah Port'
    },
    {
      name: isAr ? 'دبي' : 'Dubai',
      desc: isAr ? 'القصيص، جافزا، القوز، دبي للاستثمار والمحيصنة' : 'Al Qusais, JAFZA, Al Quoz, DIP & Muhaisnah'
    },
    {
      name: isAr ? 'عجمان' : 'Ajman',
      desc: isAr ? 'المنطقة الصناعية والمنطقة الحرة' : 'Ajman Industrial Area & Free Zone'
    },
    {
      name: isAr ? 'أبوظبي والعين' : 'Abu Dhabi & Al Ain',
      desc: isAr ? 'مصفح، كيزاد، إيكاد والعين الصناعية' : 'Mussafah, ICAD, KIZAD & Al Ain Industrial City'
    },
    {
      name: isAr ? 'الإمارات الشمالية والشرقية' : 'RAK, UAQ & Fujairah',
      desc: isAr ? 'جميع المناطق اللوجستية والموانئ' : 'Port of Fujairah, RAK Maritime & UAQ Zones' }
  ];

  const categories = [
    {
      title: isAr ? 'تأجير رافعات شوكية في الشارقة والإمارات (1–10 طن)' : 'Forklift Rental in Sharjah & UAE (1–10 Ton)',
      meta: isAr ? '1 – 10 طن · ديزل وكهرباء' : '1–10 Ton · Daily, Weekly & Monthly',
      desc: isAr
        ? 'تأجير رافعة شوكية من 1 إلى 10 طن (3 و5 و7 و10 طن) للمستودعات والمصانع والمواقع في الشارقة ودبي وجميع الإمارات مع مشغل أو بدون.'
        : 'Forklift for rent across Sharjah, Dubai, and the UAE spanning 1 to 10 ton capacities (3T, 5T, 7T & 10T) for warehouses, factories, and construction sites.',
      image: '/images/fleet/5-ton-forklift-for-rent-dubai.webp',
      alt: isAr ? 'رافعة شوكية ديزل للإيجار من 1 إلى 10 طن' : '5 ton diesel forklift for rent from Nimra Yousif',
      link: linkTo('/forklift-rental/'),
      exploreLabel: isAr ? 'استكشف تأجير الرافعات الشوكية' : 'Explore Forklift Rental',
      quoteLink: linkTo('/get-a-quote/?category=forklifts')
    },
    {
      title: isAr ? 'تأجير ونش وكرين بيك أب في الشارقة والإمارات (2–10 طن)' : 'Pickup Crane Rental Sharjah & UAE (2–10 Ton)',
      meta: isAr ? 'ونش بيك أب 2–10 طن · هياب' : 'Hiab & Crane Truck · 2–10 Ton',
      desc: isAr
        ? 'خدمة ونش وكرين بيك أب من 2 إلى 10 طن لتحميل وتنزيل البضائع والمعدات في الشارقة ودبي وجميع إمارات الدولة.'
        : 'Hire a 2–10 ton pickup crane (Hiab crane truck) across Sharjah, Dubai, and the UAE with experienced operators for loading, unloading, and site lifting.',
      image: '/images/fleet/3-ton-pickup-crane-rental-dubai.webp',
      alt: isAr ? 'ونش كرين بيك أب 3 طن لرفع وتحميل المعدات في المنطقة الصناعية بالشارقة' : '3 ton pickup crane lifting cargo in Industrial Area, Sharjah',
      link: linkTo('/pickup-crane-rental/'),
      exploreLabel: isAr ? 'استكشف تأجير ونش بيك أب' : 'Explore Pickup Crane Rental',
      quoteLink: linkTo('/get-a-quote/?category=cranes')
    },
    {
      title: isAr ? 'صيانة وإصلاح الرافعات الشوكية' : 'Forklift Repair & Maintenance UAE',
      meta: isAr ? 'ورشة الشارقة وخدمة ميدانية' : 'Sharjah Workshop & On-Site Service',
      desc: isAr
        ? 'فحص وصيانة المحركات والأنظمة الهيدروليكية والكهربائية وعقود الصيانة السنوية لجميع الرافعات الشوكية.'
        : 'Experienced forklift technicians for engine, hydraulic, and electrical faults, breakdown repair, and annual maintenance contracts.',
      image: '/images/fleet/forklift-repair-maintenance-dubai.webp',
      alt: isAr ? 'فني صيانة يقوم بإصلاح النظام الهيدروليكي لرافعة شوكية' : 'Technician repairing a forklift hydraulic system',
      link: linkTo('/forklift-repair-maintenance/'),
      exploreLabel: isAr ? 'خدمات صيانة الرافعات الشوكية' : 'Explore Forklift Repair',
      quoteLink: linkTo('/get-a-quote/?category=repair')
    },
    {
      title: isAr ? 'رافعات شوكية مستعملة للبيع والشراء' : 'Used Forklift Buy & Sell UAE',
      meta: isAr ? 'موديلات 1–10 طن مفحوصة' : 'Inspected 1–10 Ton Models',
      desc: isAr
        ? 'بيع وشراء الرافعات الشوكية المستعملة المفحوصة من 1 إلى 10 طن في الشارقة وجميع الإمارات بحالة واضحة وأسعار عادلة.'
        : 'Buy inspected used forklifts or sell your surplus 1–10 ton forklift in Sharjah and across the UAE with transparent valuation.',
      image: '/images/fleet/used-forklift-for-sale-dubai.webp',
      alt: isAr ? 'رافعة شوكية مستعملة للبيع في ساحة نمرة يوسف بالشارقة' : 'Used forklift for sale at Nimra Yousif Sharjah yard',
      link: linkTo('/used-forklifts/'),
      exploreLabel: isAr ? 'بيع وشراء الرافعات المستعملة' : 'Explore Used Forklifts for Sale',
      quoteLink: linkTo('/get-a-quote/?category=buy-sell')
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="relative bg-white py-12 sm:py-18 lg:py-22 overflow-hidden border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 flex justify-center items-center order-1 lg:order-2 w-full bg-transparent">
              <ForkliftAnimation />
            </div>

            <div className="lg:col-span-7 space-y-6 order-2 lg:order-1 text-center lg:text-left">
              <p className="text-amber-700 font-bold tracking-wider uppercase text-xs sm:text-sm">
                {isAr
                  ? 'نمرة يوسف للرافعات الشوكية — المنطقة الصناعية الشارقة (8C67+WH2) · منذ عام 2000 · 24/7'
                  : 'Nimra Yousif Forklift — Industrial Area, Sharjah (8C67+WH2) · Since 2000'}
              </p>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-900 leading-[1.12] max-w-2xl mx-auto lg:mx-0 text-balance">
                {isAr
                  ? 'تأجير وصيانة وبيع الرافعات الشوكية في الشارقة والإمارات'
                  : 'Forklift Rental, Repair & Used Sales in Sharjah & UAE'}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-xl mx-auto lg:mx-0">
                {isAr
                  ? 'نقدم خدمة تأجير رافعات شوكية من 1 إلى 10 طن، صيانة رافعات شوكية، رافعات شوكية مستعملة للبيع، ونش كرين بيك أب 2–10 طن، بوبكات، تلي هاندلر، بوم ليفت وونش ريكفري 24 ساعة من المنطقة الصناعية بالشارقة (8C67+WH2) في جميع الإمارات منذ عام 2000.'
                  : 'Operating from Industrial Area, Sharjah (8C67+WH2) since 2000, Nimra Yousif provides dependable forklift rental (1–10 ton), forklift services across the UAE, forklift repair, used forklift for sale inventory, 2–10 ton pickup crane rental, Bobcat, telehandler, boom lift and 24/7 vehicle recovery.'}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to={linkTo('/get-a-quote/')}
                  className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{t('requestQuote')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to={linkTo('/fleet/')}
                  className="bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold px-6 py-3.5 rounded-xl text-sm transition-all border border-slate-300 flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{t('exploreMachinery')}</span>
                </Link>

                <a
                  href={buildWaHref('Hello Nimra Yousif Forklift, I would like a quote.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', { location: 'hero' })}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-5 py-3.5 rounded-xl text-sm shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                  <span dir="ltr">WhatsApp ({settings.whatsapp})</span>
                </a>
              </div>
            </div>
          </div>

          {/* Trust & Capability Strip (verified facts only) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-12 border-t border-slate-200 mt-14">
            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900">Since 2000</p>
                <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{addressDisplay}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900">1–10 Ton Range</p>
                <p className="text-xs text-slate-600 mt-0.5">Forklifts, Cranes &amp; Recovery</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900">Available 24/7</p>
                <p className="text-xs text-slate-600 mt-0.5">Day &amp; night site support</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900">Sharjah &amp; UAE</p>
                <p className="text-xs text-slate-600 mt-0.5">Dubai, Ajman &amp; Abu Dhabi</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Services & Fleet Categories */}
      <section className="py-16 lg:py-22 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="space-y-2">
              <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
                {isAr ? 'الخدمات المتخصصة' : 'Core B2B Divisions'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
                {isAr
                  ? 'تأجير رافعات شوكية، ونش بيك أب، صيانة وبيع مستعمل في الشارقة والإمارات'
                  : 'Forklift Rental Sharjah & UAE, Pickup Cranes, Repair & Used Sales'}
              </h2>
            </div>
            <Link
              to={linkTo('/fleet/')}
              className="text-[#A9212A] hover:text-[#8E1B22] font-bold inline-flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0"
            >
              <span>{isAr ? 'عرض أسطول الرافعات والمعدات بالكامل' : 'Browse Forklift & Crane Fleet'}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden group hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <FleetImage
                    src={cat.image}
                    alt={cat.alt}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-amber-700 tracking-wide">{cat.meta}</div>
                    <h3 className="text-lg font-bold text-slate-900">{cat.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">{cat.desc}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <Link
                      to={cat.link}
                      className="text-[#A9212A] font-bold text-xs sm:text-sm hover:text-[#8E1B22] flex items-center gap-1.5"
                    >
                      <span>{cat.exploreLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Support Equipment, Recovery & Sharjah Yard Map */}
      <section className="py-16 lg:py-22 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
                  {isAr ? 'المنطقة الصناعية · الشارقة (8C67+WH2)' : 'Industrial Area · Sharjah (8C67+WH2)'}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  {isAr ? 'معدات المواقع والريكفري على مدار 24 ساعة في الإمارات' : 'Site Support Equipment & 24/7 Vehicle Recovery UAE'}
                </h2>
                <p className="text-slate-600 text-base leading-relaxed">
                  {isAr
                    ? 'بالإضافة إلى تأجير وصيانة الرافعات الشوكية من المنطقة الصناعية بالشارقة (8C67+WH2)، نوفر بوبكات، تلي هاندلر (بوم لودر)، بوم ليفت، ومقطورات نقل وريكفري بقدرة 3 إلى 10 طن للمستودعات وشركات المقاولات والمصانع.'
                    : 'Alongside our core Sharjah Industrial Area (8C67+WH2) forklift yard and workshop, we supply Bobcat skid steers, telehandlers (boom loaders), aerial boom lifts, and 3–10 ton heavy vehicle and machinery recovery trailers across Sharjah, Dubai, Ajman, and Abu Dhabi.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    title: isAr ? '1–10 طن رافعات شوكية' : '1–10 Ton Forklift Fleet',
                    desc: isAr ? 'تأجير يومي وأسبوعي وشهري مع مشغل أو بدون.' : 'Diesel & electric units delivered directly to your job site.'
                  },
                  {
                    title: isAr ? 'ونش بيك أب 2–10 طن' : '2–10 Ton Pickup Crane Rental',
                    desc: isAr ? 'تحميل وتنزيل ونقل البضائع بأعلى درجات الأمان.' : 'Hiab crane trucks for loading, offloading & site lifting.'
                  },
                  {
                    title: isAr ? 'بوبكات وتلي هاندلر وبوم ليفت' : 'Bobcat, Telehandler & Boom Lift',
                    desc: isAr ? 'معدات مناولة والوصول للارتفاعات للمقاولين.' : 'Job-site earthmoving, boom loading & elevated access lifts.'
                  },
                  {
                    title: isAr ? 'ونش ريكفري ومقطورات 24/7' : '3–10T 24/7 Recovery & Trailers',
                    desc: isAr ? 'نقل وسحب المعدات والمركبات على مدار الساعة.' : 'Round-the-clock machinery transport & recovery across UAE.'
                  }
                ].map((spec, i) => (
                  <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{spec.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{spec.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                <Link
                  to={linkTo('/recovery-services/')}
                  className="inline-flex items-center gap-2 bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors shadow-xs"
                >
                  <span>{isAr ? 'خدمات الونش والريكفري 24/7' : '24/7 Vehicle Recovery Services'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={linkTo('/contact/')}
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-3 rounded-xl text-sm border border-slate-200 transition-colors"
                >
                  <span>{isAr ? 'زيارة موقعنا في المنطقة الصناعية الشارقة' : 'Visit Sharjah Industrial Yard'}</span>
                </Link>
              </div>
            </div>

            {/* Service Area & Sharjah Location Map */}
            <div className="lg:col-span-5 bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
                <MapPin className="w-5 h-5 text-[#A9212A]" />
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  {isAr ? 'المنطقة الصناعية الشارقة (8C67+WH2) — تغطية الإمارات' : 'Sharjah Industrial Yard (8C67+WH2) & UAE Coverage'}
                </h3>
              </div>

              <div className="divide-y divide-slate-200 bg-white rounded-xl border border-slate-200 px-4">
                {emirates.map((em, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="font-semibold text-slate-900 text-sm whitespace-nowrap">{em.name}</span>
                    <span className="text-xs text-slate-600 text-right">{em.desc}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <LazyGoogleMap
                  title="Nimra Yousif Forklift Industrial Area Sharjah (8C67+WH2) Map"
                  embedSrc="https://www.google.com/maps?q=25.312312,55.413938&z=16&output=embed"
                  externalHref="https://maps.google.com/?q=25.312312,55.413938"
                  heightClass="h-44"
                  isAr={isAr}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Dispatch */}
      <section className="py-16 lg:py-22 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'آلية الطلب والتنفيذ' : 'Simple 4-Step Booking'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">{t('howItWorks')}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { num: '01', title: t('step1Title'), desc: t('step1Desc') },
              {
                num: '02',
                title: t('step2Title'),
                desc: isAr
                  ? `حدد السعة المطلوبة والمدة وموقع العمل في الإمارات عبر النموذج أو الهاتف أو الواتساب (${settings.phone}).`
                  : `Share tonnage, rental period and UAE site location via form, phone or WhatsApp (${settings.phone}).`
              },
              { num: '03', title: t('step3Title'), desc: t('step3Desc') },
              { num: '04', title: t('step4Title'), desc: t('step4Desc') }
            ].map((step) => (
              <div key={step.num} className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 space-y-3 hover:border-slate-300 transition-colors">
                <div className="text-xs font-mono font-bold text-[#A9212A] tracking-widest">STEP {step.num}</div>
                <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 lg:py-22 bg-white border-t border-slate-200 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {addressDisplay} · {isAr ? settings.hours_ar : settings.hours_en}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">{t('needHelp')}</h2>
          <p className="text-slate-600 text-base max-w-xl mx-auto leading-relaxed">
            {isAr
              ? `اتصل على ${settings.phone} أو اطلب عرض سعر لرافعات شوكية 1–10 طن، ونش بيك أب، صيانة أو ريكفري في الشارقة وجميع الإمارات.`
              : `Call ${settings.phone} or request a quote online for 1–10 ton forklifts, 2–10 ton pickup cranes, repairs, used sales, or 24/7 recovery.`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-8 py-4 rounded-xl text-sm tracking-wide shadow-sm transition-all flex items-center gap-2"
            >
              <Wrench className="w-4 h-4" />
              <span>{t('requestQuote')}</span>
            </Link>
            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'home_bottom_cta' })}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-4 rounded-xl text-sm tracking-wide shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 fill-current shrink-0" />
              <span dir="ltr">WhatsApp ({settings.whatsapp})</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
