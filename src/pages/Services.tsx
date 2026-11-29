import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const Services: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  const services = [
    {
      num: '01',
      title: isAr ? 'تأجير الرافعات الشوكية (1 – 10 طن)' : 'Forklift Rental (1–10 Ton)',
      meta: '1T, 2.5T, 3T, 5T, 7T, 10T · 24/7',
      desc: isAr
        ? 'رافعات شوكية ديزل وكهربائية بسعات من 1 إلى 10 طن للمستودعات والمصانع والساحات بعقود يومية وأسبوعية وشهرية.'
        : 'Diesel and electric forklifts spanning 1T, 2.5T, 3T, 5T, 7T up to 10 Ton capacity for warehouses, logistics, and industry.',
      image: '/images/fleet/5-ton-forklift-for-rent-dubai.webp',
      alt: isAr ? 'تأجير رافعة شوكية 5 طن في دبي' : '5 ton diesel forklift for rent in Dubai',
      link: linkTo('/forklift-rental/'),
      cta: isAr ? 'استكشف تأجير الرافعات الشوكية' : 'Explore Forklift Rental'
    },
    {
      num: '02',
      title: isAr ? 'تأجير ونش وكرين بيك أب (2 – 10 طن)' : 'Pickup Crane Rental (2–10 Ton Hiab)',
      meta: '2T – 10T Pickup Crane · Hourly / Daily / Monthly',
      desc: isAr
        ? 'تأجير ونش وكرين بيك أب 2 إلى 10 طن لأعمال التحميل والتنزيل ورفع المعدات والمواد في دبي والشارقة وعجمان وأبوظبي.'
        : 'Hire a 2–10 ton pickup crane (Hiab crane truck) in Dubai and across the UAE for loading, unloading, and site lifting.',
      image: '/images/fleet/3-ton-pickup-crane-rental-dubai.webp',
      alt: isAr ? 'ونش كرين بيك أب في دبي' : '3 ton pickup crane rental lifting cargo in Al Qusais, Dubai',
      link: linkTo('/pickup-crane-rental/'),
      cta: isAr ? 'استكشف تأجير ونش بيك أب' : 'Explore Pickup Crane Rental'
    },
    {
      num: '03',
      title: isAr ? 'صيانة وإصلاح الرافعات الشوكية' : 'Forklift Repair & Maintenance',
      meta: 'Engine · Hydraulics · Electrical · Al Qusais Workshop',
      desc: isAr
        ? 'فحص وصيانة المحركات والأنظمة الهيدروليكية والكهربائية وإصلاح الأعطال الميدانية على مدار 24 ساعة بأيدي فنيين ذوي خبرة.'
        : 'Experienced technicians for engine overhauls, hydraulic cylinders, transmission service, electrical diagnostics, and 24/7 breakdown repair.',
      image: '/images/fleet/forklift-repair-maintenance-dubai.webp',
      alt: isAr ? 'فني صيانة رافعات شوكية في دبي' : 'Technician repairing forklift hydraulic system in Dubai workshop',
      link: linkTo('/forklift-repair-maintenance/'),
      cta: isAr ? 'استكشف خدمات الصيانة' : 'Explore Repair & Maintenance'
    },
    {
      num: '04',
      title: isAr ? 'بيع وشراء الرافعات الشوكية المستعملة' : 'Used Forklift Buy & Sell',
      meta: 'Inspected 1–10T Units · Fair Valuation',
      desc: isAr
        ? 'شراء وبيع الرافعات الشوكية المستعملة المفحوصة من 1 إلى 10 طن بحالة واضحة وأسعار عادلة في دبي والإمارات.'
        : 'Buy inspected used forklifts (1–10 ton) or sell your old forklift in Dubai and across the UAE with clear condition checks.',
      image: '/images/fleet/used-forklift-for-sale-dubai.webp',
      alt: isAr ? 'رافعة شوكية مستعملة للبيع في دبي' : 'Used forklift for sale in Al Qusais, Dubai',
      link: linkTo('/used-forklifts/'),
      cta: isAr ? 'استكشف البيع والشراء' : 'Explore Used Forklifts'
    },
    {
      num: '05',
      title: isAr ? 'ونش ريكفري ومقطورات نقل (3 – 10 طن)' : '24/7 Recovery & Machinery Trailers (3–10 Ton)',
      meta: '3T – 10T Recovery · Available 24/7',
      desc: isAr
        ? 'خدمة ونش ريكفري 24 ساعة في دبي والإمارات لنقل وسحب المركبات والمعدات بقدرة 3 إلى 10 طن ومقطورات النقل.'
        : '24/7 vehicle and machinery recovery in Dubai and across the UAE with 3–10 ton recovery trucks and trailers.',
      image: '/images/fleet/24-7-vehicle-recovery-dubai.webp',
      alt: isAr ? 'ونش ريكفري 3 إلى 10 طن في دبي' : '3 to 10 ton recovery truck transporting machinery in Dubai',
      link: linkTo('/recovery-services/'),
      cta: isAr ? 'استكشف خدمات الريكفري' : 'Explore Recovery Services'
    },
    {
      num: '06',
      title: isAr ? 'بوبكات وتلي هاندلر وبوم ليفت' : 'Bobcat, Telehandler & Boom Lift Fleet',
      meta: 'Full Site Equipment Fleet · Dubai & UAE',
      desc: isAr
        ? 'تأجير معدات بوبكات، تلي هاندلر (بوم لودر)، وبوم ليفت للأعمال الإنشائية والصناعية في دبي والشارقة وأبوظبي.'
        : 'Complete heavy equipment catalogue including Bobcat skid steers, telehandler (boom loader), aerial boom lifts, and trailers.',
      image: '/images/fleet/forklift-fleet-al-qusais-dubai.webp',
      alt: isAr ? 'أسطول معدات نمرة يوسف في القصيص دبي' : 'Nimra Yousif forklift and construction equipment fleet in Dubai',
      link: linkTo('/fleet/'),
      cta: isAr ? 'تصفح الأسطول الكامل' : 'Browse Complete Fleet'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            Nimra Yousif · Since 2000 · 24/7
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'خدمات تأجير الرافعات الشوكية والونش والريكفري' : 'Our Forklift, Pickup Crane & Recovery Services'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {isAr
              ? 'من القصيص الصناعية 4 بدبي، نقدم تأجير الرافعات الشوكية 1–10 طن، صيانة وإصلاح، بيع وشراء المستعمل، ونش بيك أب 2–10 طن وريكفري 24 ساعة في الإمارات.'
              : 'Operating from Al Qusais Industrial Area 4, Dubai since 2000, we deliver 24/7 forklift rental (1–10 ton), forklift repair, used forklift buy & sell, 2–10 ton pickup cranes, Bobcat, telehandler, boom lift, and 3–10 ton recovery across the UAE.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {services.map((svc) => (
            <div
              key={svc.num}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                  <FleetImage
                    src={svc.image}
                    alt={svc.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono text-amber-700 font-bold">
                    <span>{svc.num}</span>
                    <span>{svc.meta}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{svc.title}</h2>
                  <p className="text-slate-600 text-sm leading-relaxed">{svc.desc}</p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-4 border-t border-slate-100">
                <Link
                  to={svc.link}
                  className="inline-flex items-center gap-2 text-[#A9212A] font-bold text-sm hover:text-[#8E1B22] transition-colors"
                >
                  <span>{svc.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Operational Standards Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'خدمة 24/7 في القصيص ودبي والشارقة وعجمان وأبوظبي' : '24/7 Al Qusais Yard, Experienced Technicians & UAE Coverage'}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAr
                ? 'كل معدة يتم تجهيزها وفحصها في ورشتنا بالقصيص الصناعية 4 بدبي مع خدمة طوارئ على مدار 24 ساعة في دبي، الشارقة، عجمان وأبوظبي.'
                : 'Every machine supplied by Nimra Yousif is prepared at our Al Qusais Industrial Area 4 workshop in Dubai and supported by experienced technicians 24/7 across Dubai, Sharjah, Ajman, Abu Dhabi, and the UAE.'}
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> {isAr ? 'تشغيل 24 ساعة طوال الأسبوع' : '24/7 Dispatch Desk'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> {isAr ? 'سعات 1 إلى 10 طن' : '1–10 Ton Capacities'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> {isAr ? 'دبي، الشارقة، عجمان وأبوظبي' : 'Dubai, Sharjah, Ajman & Abu Dhabi'}
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3.5 rounded-xl text-sm text-center transition-colors shadow-xs"
            >
              {isAr ? 'اطلب عرض سعر' : 'Get a Quote'}
            </Link>
            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'services_cta' })}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6 py-3.5 rounded-xl text-sm text-center transition-colors flex items-center justify-center gap-2"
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
