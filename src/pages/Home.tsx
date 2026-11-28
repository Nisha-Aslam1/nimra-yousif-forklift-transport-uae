import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Clock, MapPin, MessageCircle, ArrowRight, CheckCircle2, ChevronRight, Wrench, Award } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ForkliftAnimation } from '../components/ForkliftAnimation';

export const Home: React.FC = () => {
  const { lang, t } = useLanguage();

  const emirates = [
    { name: 'Dubai', desc: 'Al Qusais Yard, JAFZA, DIP, Al Quoz & Dubai South' },
    { name: 'Abu Dhabi', desc: 'Mussafah, ICAD, KIZAD, Ruwais & Oil Zones' },
    { name: 'Al Ain', desc: 'Al Ain Industrial City & Surrounding Zones' },
    { name: 'Sharjah', desc: 'Industrial Areas 1–18, Sajaa & Hamriyah Port' },
    { name: 'Ajman', desc: 'Ajman Industrial Area & Free Zone' },
    { name: 'Ras Al Khaimah', desc: 'RAK Maritime City, Freeport & Al Ghail' },
    { name: 'Umm Al Quwain', desc: 'UAQ Industrial & Port Logistics Areas' },
    { name: 'Fujairah', desc: 'Port of Fujairah & East Coast Terminal' }
  ];

  const categories = [
    {
      title: lang === 'ar' ? 'تأجير الرافعات الشوكية' : 'Forklift Rental Fleet',
      meta: lang === 'ar' ? '1 – 10 طن · ديزل وكهرباء' : '1T – 10T · Diesel & Electric',
      desc:
        lang === 'ar'
          ? 'تأجير رافعات شوكية من 1 إلى 10 طن لجميع احتياجات المصانع والمستودعات والساحات على مدار الساعة.'
          : 'All-in-one rental fleet from 1T to 10 Ton forklifts (including 2.5T, 3T, 5T, 7T & 10T) for warehouses and yards.',
      image: '/images/fleet/forklift.jpg',
      alt: 'Forklift Rental UAE 1T to 10T – FORKLIFT Nimra Yousif',
      link: '/forklift-rental',
      exploreLabel: lang === 'ar' ? 'استكشف الرافعات الشوكية' : 'Explore Forklifts',
      bookLink: '/book?category=forklifts'
    },
    {
      title: lang === 'ar' ? 'خدمات الصيانة والإصلاح' : 'Forklift Repair Services',
      meta: lang === 'ar' ? 'خبرة +30 عاماً · ورشة القصيص' : '30+ Yrs Expertise · 24/7 Workshop',
      desc:
        lang === 'ar'
          ? 'أكثر من 30 عاماً من الخبرة في صيانة وإصلاح المحركات والهيدروليك والأنظمة الكهربائية لجميع ماركات الرافعات.'
          : 'Over 30 years of mechanical expertise in engine overhaul, hydraulics, electrical diagnostics, and rapid field repair from Al Qusais.',
      image: '/images/fleet/forklift-15-ton.jpg',
      alt: 'Forklift Repair Services Dubai – FORKLIFT Nimra Yousif',
      link: '/repair-services',
      exploreLabel: lang === 'ar' ? 'تفاصيل خدمات الصيانة' : 'Explore Repair Services',
      bookLink: '/contact'
    },
    {
      title: lang === 'ar' ? 'بيع وشراء الرافعات المستعملة' : 'Used Forklifts Buy & Sell',
      meta: lang === 'ar' ? 'فحص شامل · تجديد الملحقات' : '1T – 10T · Inspected & Restored',
      desc:
        lang === 'ar'
          ? 'شراء وبيع الرافعات الشوكية المستعملة المفحوصة بالكامل مع خدمة تجديد الملحقات وقطع الغيار.'
          : 'Fair market valuation when selling used machines and quality-inspected used forklifts and restored attachments ready to work.',
      image: '/images/fleet/forklift-25-ton.jpg',
      alt: 'Used Forklifts Buy & Sell UAE – FORKLIFT Nimra Yousif',
      link: '/used-buy-sell',
      exploreLabel: lang === 'ar' ? 'استكشف البيع والشراء' : 'Explore Buy & Sell',
      bookLink: '/contact'
    },
    {
      title: lang === 'ar' ? 'الكرينات والمعدات والريكفري' : 'Cranes, Access & Recovery',
      meta: lang === 'ar' ? 'كرينات حتى 10 طن · مقطورات · ريكفري' : 'Up to 10T Cranes · Bobcat · Transport',
      desc:
        lang === 'ar'
          ? 'كرينات متنقلة وبيك أب كرين حتى 10 طن، بوبكات، بوم ليفت، تلي هاندلر، مقطورات نقل وريكفري 3–10 طن.'
          : 'Complete fleet of cranes up to 10T, 2–10T pickup cranes, Bobcat, telehandler, boomlift, manlift, trailers & 3–10T recovery.',
      image: '/images/fleet/crane.jpg',
      alt: 'Mobile Crane, Access & Recovery UAE – FORKLIFT Nimra Yousif',
      link: '/mobile-crane-rental',
      exploreLabel: lang === 'ar' ? 'استكشف الكرينات والمعدات' : 'Explore Cranes & Fleet',
      bookLink: '/book?category=cranes'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="relative bg-white py-14 sm:py-20 lg:py-24 overflow-hidden border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Animated Machinery Design: Nimra Lifter Crane */}
            <div className="lg:col-span-5 flex justify-center items-center order-1 lg:order-2 w-full bg-transparent">
              <ForkliftAnimation />
            </div>

            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6 order-2 lg:order-1 text-center lg:text-left">
              <p className="text-amber-700 font-bold tracking-wider uppercase text-xs sm:text-sm">
                {lang === 'ar'
                  ? 'رافعات شوكية · نمرة يوسف — منذ عام 2000 في جميع الإمارات'
                  : 'FORKLIFT · Nimra Yousif — Serving UAE Since 2000 · 24/7 Dispatch'}
              </p>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 leading-[1.12] max-w-2xl mx-auto lg:mx-0">
                {lang === 'ar'
                  ? 'حلول متكاملة لتأجير وصيانة وبيع الرافعات الشوكية في الإمارات'
                  : 'All-in-One Forklift Rental, Repair & Machinery Solutions in UAE'}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-xl mx-auto lg:mx-0">
                {lang === 'ar'
                  ? 'منذ عام 2000 توفر رافعات شوكية – نمرة يوسف تأجير رافعات 1–10 طن، صيانة بخبرة 30+ عاماً، بيع وشراء المستعمل، كرينات حتى 10 طن وريكفري على مدار 24/7.'
                  : 'Since 2000, FORKLIFT — Nimra Yousif delivers 1T–10T forklift rental, 30+ years repair expertise, used equipment buy & sell, compact cranes up to 10T, Bobcats & recovery 24/7 across UAE.'}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/machinery"
                  className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{t('exploreMachinery')}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/book"
                  className="bg-slate-50 hover:bg-slate-100 text-slate-900 font-semibold px-6 py-3.5 rounded-xl text-sm transition-all border border-slate-300 flex items-center gap-2 whitespace-nowrap"
                >
                  <span>{t('requestQuote')}</span>
                </Link>

                <a
                  href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20need%20forklift%20rental,%20repair,%20or%20machinery%20assistance."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-3.5 rounded-xl text-sm shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                  <span>WhatsApp (+971 55 174 4230)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Trust & Capability Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-12 border-t border-slate-200 mt-14">
            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Since 2000</h4>
                <p className="text-xs text-slate-500 mt-0.5">25+ Years in UAE</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">24 / 7 Available</h4>
                <p className="text-xs text-slate-500 mt-0.5">Round-the-clock dispatch</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">30+ Yrs Repair</h4>
                <p className="text-xs text-slate-500 mt-0.5">Al Qusais expert workshop</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-50/80 p-4 sm:p-5 rounded-xl border border-slate-200/80">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-center text-amber-700 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">UAE & Al Ain</h4>
                <p className="text-xs text-slate-500 mt-0.5">All 7 Emirates covered</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Services & Fleet Categories Grid */}
      <section className="py-16 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="space-y-2">
              <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
                {lang === 'ar' ? 'الخدمات والأسطول الكامل' : 'Core Divisions & Fleet'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {lang === 'ar' ? 'تأجير، صيانة، وبيع وشراء الرافعات والمعدات' : 'Rental, Repair, Buy/Sell & Support Fleet'}
              </h2>
            </div>
            <Link
              to="/machinery"
              className="text-[#A9212A] hover:text-[#8E1B22] font-bold inline-flex items-center gap-1.5 text-sm whitespace-nowrap shrink-0"
            >
              <span>{lang === 'ar' ? 'عرض جميع المعدات (20+ وحدة)' : 'View Complete Fleet (20+ Units)'}</span>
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
                  <img
                    src={cat.image}
                    alt={cat.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-amber-700 tracking-wide">
                      {cat.meta}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {cat.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <Link
                      to={cat.link}
                      className="text-[#A9212A] font-bold text-xs sm:text-sm hover:text-[#8E1B22] flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span>{cat.exploreLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={cat.bookLink}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs px-3.5 py-2 rounded-lg font-semibold border border-slate-200 transition-colors whitespace-nowrap"
                    >
                      {lang === 'ar' ? 'طلب' : 'Quote'}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialization & UAE Coverage */}
      <section className="py-16 lg:py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
                  Our Specialization Since 2000
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {lang === 'ar' ? 'لماذا تختار رافعات شوكية — نمرة يوسف؟' : 'Why Choose FORKLIFT — Nimra Yousif?'}
                </h2>
                <p className="text-slate-600 text-base leading-relaxed">
                  {lang === 'ar'
                    ? 'من مقرنا في المنطقة الصناعية القصيص 4 بدبي، نقدم أسطولاً متكاملاً من الرافعات الشوكية 1–10 طن، خدمات الصيانة السريعة، شراء وبيع المستعمل، والكرينات ومعدات الرفع والريكفري في جميع الإمارات والعين.'
                    : 'Headquartered in Al Qusais Industrial Area 4, Dubai, we deliver all-in-one forklift rental (1T–10T), 30+ year repair solutions, used equipment buy & sell, and compact cranes up to 10T, access lifts, trailers, and 3–10T recovery across UAE and Al Ain.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {[
                  { title: 'Fast Service', desc: 'Rapid 24/7 dispatch & urgent mobilization to your site.' },
                  { title: 'Affordable Price', desc: 'Transparent daily, weekly & monthly rates with zero hidden fees.' },
                  { title: 'Latest Machinery', desc: 'Modern 1T–10T forklifts, cranes up to 10T & aerial lifts.' },
                  { title: 'Quick Repair', desc: '30+ years expertise solving breakdowns onsite or in workshop.' },
                  { title: 'Professional Staff', desc: 'Certified operators, riggers & trained diesel/electric mechanics.' },
                  { title: 'Used Buy & Sell', desc: 'Fair market valuations and restored attachments UAE-wide.' }
                ].map((spec, i) => (
                  <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{spec.title}</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{spec.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors shadow-xs"
                >
                  <span>{lang === 'ar' ? 'عن رافعات شوكية – نمرة يوسف' : 'About Our Company'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-3 rounded-xl text-sm border border-slate-200 transition-colors"
                >
                  <span>{lang === 'ar' ? 'جميع الخدمات' : 'Explore All Services'}</span>
                </Link>
              </div>
            </div>

            {/* Clean UAE Emirates + Al Ain Coverage Card */}
            <div className="lg:col-span-5 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
                <MapPin className="w-5 h-5 text-[#A9212A]" />
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  UAE & Al Ain Service Coverage
                </h3>
              </div>
              <p className="text-slate-600 text-xs sm:text-sm py-4">
                Dispatched 24/7 from Al Qusais Industrial Area 4, Dubai across all Emirates:
              </p>
              <div className="divide-y divide-slate-200 bg-white rounded-xl border border-slate-200 px-4">
                {emirates.map((em, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="font-semibold text-slate-900 text-sm whitespace-nowrap">{em.name}</span>
                    <span className="text-xs text-slate-500 text-right">{em.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-24 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              4-Step Operations Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {t('howItWorks')}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              {lang === 'ar'
                ? 'طلب التأجير أو الصيانة أو بيع وشراء الرافعات سريع وموثوق على مدار الساعة.'
                : 'Renting forklifts, scheduling mechanical repairs, or trading used machinery is fast and transparent.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { num: '01', title: t('step1Title'), desc: t('step1Desc') },
              { num: '02', title: t('step2Title'), desc: t('step2Desc') },
              { num: '03', title: t('step3Title'), desc: t('step3Desc') },
              { num: '04', title: t('step4Title'), desc: t('step4Desc') }
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 space-y-3 hover:border-slate-300 transition-colors"
              >
                <div className="text-xs font-mono font-bold text-[#A9212A] tracking-widest">
                  STEP {step.num}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 lg:py-24 bg-white border-t border-slate-200 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            Al Qusais Industrial Area 4 · Dubai 24/7
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {t('needHelp')}
          </h2>
          <p className="text-slate-600 text-base max-w-xl mx-auto leading-relaxed">
            {lang === 'ar'
              ? 'تواصل مع رافعات شوكية – نمرة يوسف اليوم للحصول على رافعات شوكية وخدمات صيانة وبيع وشراء في جميع الإمارات 24/7.'
              : 'Call +971 55 174 4230 or request a quote online for 1T–10T forklifts, repair services, used buy & sell, cranes, trailers & recovery.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/book"
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-8 py-4 rounded-xl text-sm tracking-wide shadow-sm transition-all"
            >
              {t('bookMachinery')}
            </Link>
            <a
              href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20would%20like%20to%20inquire%20about%20forklift%20rental%20or%20repair."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-7 py-4 rounded-xl text-sm tracking-wide shadow-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 fill-current shrink-0" />
              <span>WhatsApp (+971 55 174 4230)</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
