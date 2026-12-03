import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, Clock, MapPin, MessageCircle, Phone, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const RecoveryServices: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, telHref, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const addressDisplay = isAr ? settings.address_ar : settings.address_en;
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  const features = [
    {
      num: '01',
      title: isAr ? 'ونش ريكفري 3 إلى 10 طن على مدار 24 ساعة' : '24/7 Heavy Vehicle Recovery (3–10 Ton)',
      desc: isAr
        ? 'سحب وإنقاذ الشاحنات والمركبات المتوسطة والمعدات المتعطلة في طرق ومناطق دبي والشارقة وعجمان وأبوظبي على مدار 24 ساعة.'
        : 'Round-the-clock heavy recovery truck dispatch in Dubai and across the UAE for commercial vehicles, pickups, and plant breakdowns (3–10 ton capacity).'
    },
    {
      num: '02',
      title: isAr ? 'مقطورات نقل الرافعات الشوكية والمعدات' : 'Forklift & Machinery Transport Trailers',
      desc: isAr
        ? 'نقل آمن ومنتظم للرافعات الشوكية 1–10 طن، البوبكات، تلي هاندلر وبوم ليفت بين المستودعات والموانئ ومواقع البناء.'
        : 'Dedicated machinery transport trailers for safe relocation of 1–10 ton forklifts, Bobcats, telehandlers, and boom lifts across all Emirates.'
    },
    {
      num: '03',
      title: isAr ? 'نقل المعدات من ورشتنا وإليها' : 'Workshop Transfers & Site Mobilization',
      desc: isAr
        ? `تحميل ونقل المعدات بين موقع العمل وورشتنا (${addressDisplay}) لإجراء الصيانة أو الاستبدال.`
        : `Seamless equipment pickup and return between job sites and our workshop (${addressDisplay}) or industrial free zones.`
    },
    {
      num: '04',
      title: isAr ? 'تغطية شاملة لدبي والشارقة وعجمان وأبوظبي' : 'UAE-Wide Dispatch Coverage 24/7',
      desc: isAr
        ? 'خدمة ونش ريكفري دبي متاحة في جافزا، القوز، المحيصنة، القصيص، الشارقة الصناعية، عجمان ومصفح أبوظبي.'
        : 'Active 24/7 across Al Qusais, Muhaisnah, JAFZA, Al Quoz, DIP, Sharjah, Ajman, and Abu Dhabi.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'نمرة يوسف · ونش ريكفري ومقطورات 24/7' : 'Nimra Yousif · 3–10 Ton Recovery & Trailers'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {isAr ? 'ونش ريكفري ونقل المعدات 24 ساعة في دبي' : '24/7 Vehicle & Machinery Recovery in Dubai'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {isAr
                ? 'نقدم خدمة ونش ريكفري دبي على مدار 24 ساعة بقدرة من 3 إلى 10 طن ومقطورات نقل الرافعات الشوكية والمعدات الثقيلة في دبي والشارقة وعجمان وأبوظبي وجميع الإمارات منذ عام 2000.'
                : 'Dependable 24/7 vehicle recovery in Dubai and UAE-wide machinery transport since 2000. Our 3–10 ton heavy recovery trucks and machinery transport trailers handle emergency breakdowns and safe forklift transport across Dubai, Sharjah, Ajman, and Abu Dhabi.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <a
                href={telHref}
                onClick={() => trackEvent('phone_click', { location: 'recovery_hero' })}
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>{isAr ? 'اتصل لطلب ريكفري 24/7' : 'Call 24/7 Recovery Dispatch'}</span>
              </a>
              <a
                href={buildWaHref('Hello Nimra Yousif, I need 24/7 vehicle or machinery recovery (3-10 ton).')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'recovery_hero' })}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span dir="ltr">WhatsApp {settings.whatsapp}</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <FleetImage
              src="/images/fleet/24-7-vehicle-recovery-dubai.webp"
              alt={isAr ? 'ونش ريكفري دبي 3 إلى 10 طن لنقل وسحب المعدات والمركبات' : '3 to 10 ton heavy recovery truck for vehicle and forklift transport in Dubai'}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Recovery Capabilities */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'شاحنات ريكفري ومقطورات نقل الرافعات في الإمارات' : 'Heavy Recovery Trucks & Machinery Transport Trailers in UAE'}
            </h2>
            <p className="text-slate-600 text-sm">
              {isAr
                ? 'مجهزة لسحب المركبات والمعدات حتى 10 طن بأمان على مدار الساعة.'
                : 'Available 24/7 for roadside vehicle breakdowns, container-yard transfers, and scheduled machinery transport up to 10 ton.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {features.map((item) => (
              <div key={item.num} className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-3 hover:border-slate-300 transition-colors">
                <div className="text-xs font-mono font-bold text-[#A9212A] tracking-widest">RECOVERY {item.num}</div>
                <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Related Links Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'نقل وتحميل متكامل مع ونش البيك أب والأسطول' : 'Complete Forklift Transport & Pickup Crane Support'}
            </h2>
            <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-amber-700" /> 3–10 Ton Capacity
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-700" /> Open 24/7
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-700 shrink-0" /> {addressDisplay}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> Since 2000
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={linkTo('/pickup-crane-rental/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-5 py-3 rounded-xl text-xs border border-slate-200 transition-colors"
            >
              {isAr ? 'تأجير ونش بيك أب' : 'Pickup Crane Rental Dubai'}
            </Link>
            <Link
              to={linkTo('/get-a-quote/')}
              state={{ category: 'transport' }}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3 rounded-xl text-xs transition-colors flex items-center gap-1.5"
            >
              <span>{isAr ? 'اطلب عرض سعر النقل أو الريكفري' : 'Request Recovery Quote'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
