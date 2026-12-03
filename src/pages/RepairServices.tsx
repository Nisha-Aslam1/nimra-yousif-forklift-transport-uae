import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldCheck, Clock, CheckCircle2, MessageCircle, Phone, ArrowRight, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const RepairServices: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, telHref, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  const repairCapabilities = [
    {
      num: '01',
      title: isAr ? 'صيانة المحركات ونواقل الحركة' : 'Engine & Transmission Servicing',
      desc: isAr
        ? 'تشخيص وإصلاح أعطال محركات الديزل والغاز والأنظمة الكهربائية ونواقل الحركة لجميع الرافعات الشوكية.'
        : 'Diagnostics, troubleshooting, and overhauls for diesel, LPG, and electric forklift powertrains and transmissions.'
    },
    {
      num: '02',
      title: isAr ? 'إصلاح الأنظمة الهيدروليكية للرافعات' : 'Forklift Hydraulic Repair & Mast Alignment',
      desc: isAr
        ? 'إصلاح الأسطوانات والمضخات والخراطيم الهيدروليكية وضبط سلاسل الرفع لضمان التشغيل الآمن.'
        : 'Hydraulic cylinder resealing, pump and control-valve servicing, hose replacement, mast chain adjustment, and fork inspection.'
    },
    {
      num: '03',
      title: isAr ? 'عقود الصيانة السنوية والوقائية' : 'Annual Maintenance Contracts (AMC)',
      desc: isAr
        ? 'عقود صيانة دورية ووقائية للشركات والمستودعات لتقليل التوقفات المفاجئة وإطالة عمر الأسطول.'
        : 'Forklift annual maintenance contracts in the UAE covering scheduled inspections, oil & filter changes, and preventive servicing.'
    },
    {
      num: '04',
      title: isAr ? 'إصلاح الأعطال الميدانية وتوفير قطع الغيار' : 'On-Site Breakdown Repair & Spare Parts',
      desc: isAr
        ? `فحص وإصلاح الأعطال في موقع العمل وتوفير قطع غيار الرافعات الشوكية انطلاقاً من ورشتنا (${settings.address_ar}) على مدار 24/7.`
        : `On-site forklift repair across Sharjah, Dubai, Ajman, and Abu Dhabi plus spare parts supply from our workshop (${settings.address_en}).`
    }
  ];

  const faqs = isAr
    ? [
        {
          q: 'هل تقومون بصيانة الرافعات الشوكية في موقع العمل أم في الورشة؟',
          a: `نوفر الخدمتين: ورشة متكاملة في مقرنا (${settings.address_ar}) بالإضافة إلى فنيين متحركين لإصلاح الأعطال في موقع عملك.`
        },
        {
          q: 'ما أنواع الأعطال التي يصلحها فنيو الصيانة لديكم؟',
          a: 'نغطي أعطال المحركات، الأنظمة الهيدروليكية، الصاري والسلاسل، الفرامل، التوجيه، والأنظمة الكهربائية لرافعات 1 إلى 10 طن.'
        },
        {
          q: 'هل تتوفر عقود صيانة سنوية لأساطيل الشركات والمستودعات؟',
          a: 'نعم، نقدم عقود صيانة دورية وسنوية مخصصة لعدد الرافعات وساعات التشغيل في دبي والإمارات.'
        },
        {
          q: 'هل تتوفر قطع غيار للرافعات الشوكية في دبي؟',
          a: 'نعم، تتوفر لدينا قطع الغيار الأساسية والاستهلاكية وأجزاء الصيانة لتقليل وقت توقف المعدة.'
        }
      ]
    : [
        {
          q: 'Do you provide on-site forklift repair across Sharjah, Dubai and the UAE?',
          a: `Yes. We run mobile repair technicians for on-site forklift breakdown repair as well as a dedicated workshop at ${settings.address_en}.`
        },
        {
          q: 'Which forklift faults do your technicians fix?',
          a: 'Our experienced technicians handle engine faults, forklift hydraulic repair, transmission issues, steering, brakes, electrical diagnostics, and mast servicing on 1–10 ton machines.'
        },
        {
          q: 'Can businesses sign a forklift annual maintenance contract in the UAE?',
          a: 'Yes. Warehouse operators and contractors can book scheduled preventive servicing under customized forklift annual maintenance contracts.'
        },
        {
          q: 'Do you supply forklift spare parts in Dubai?',
          a: 'Yes. We supply replacement hoses, seals, filters, electrical components, and mechanical wear parts to keep your forklifts running safely.'
        }
      ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'نمرة يوسف · صيانة الرافعات الشوكية منذ عام 2000' : 'Nimra Yousif · UAE Workshop Since 2000'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {isAr ? 'صيانة وإصلاح الرافعات الشوكية في الشارقة ودبي والإمارات' : 'Forklift Repair & Maintenance in Sharjah, Dubai & UAE'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {isAr
                ? `نقدم خدمات صيانة رافعات شوكية في الإمارات تشمل إصلاح الأعطال الميدانية، الهيدروليك، المحركات، الكهرباء، توفير قطع غيار الرافعات وعقود الصيانة السنوية في ورشتنا (${settings.address_ar}) ومواقع العمل على مدار 24 ساعة.`
                : `Dependable forklift repair and ongoing forklift maintenance across Sharjah, Dubai and the UAE since 2000. Our experienced technicians handle on-site forklift repair, breakdown recovery, hydraulic and engine faults, electrical diagnostics, and annual maintenance contracts from ${settings.address_en} 24/7.`}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to={linkTo('/get-a-quote/')}
                state={{ category: 'repair' }}
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2"
              >
                <Wrench className="w-4 h-4" />
                <span>{isAr ? 'احجز فني صيانة الآن' : 'Book a Forklift Technician'}</span>
              </Link>
              <a
                href={buildWaHref('Hello Nimra Yousif, I need forklift repair or maintenance service.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'repair_hero' })}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span dir="ltr">WhatsApp {settings.whatsapp}</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <FleetImage
              src="/images/fleet/forklift-repair-maintenance-dubai.webp"
              alt={isAr ? 'فني صيانة يقوم بإصلاح النظام الهيدروليكي لرافعة شوكية في دبي' : 'Technician repairing a forklift hydraulic system in Dubai'}
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Capabilities Grid */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {isAr ? 'خدمات الورشة والصيانة الميدانية' : 'Workshop & Mobile Technicians'}
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'خدمات صيانة وإصلاح الرافعات الشوكية المتكاملة' : 'On-Site Forklift Breakdown Repair & Workshop Services'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {repairCapabilities.map((item) => (
              <div
                key={item.num}
                className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-3 hover:border-slate-300 transition-colors"
              >
                <div className="text-xs font-mono font-bold text-[#A9212A] tracking-widest">SERVICE {item.num}</div>
                <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Highlights & Direct Workshop Dispatch */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? `${settings.address_ar} — صيانة على مدار الساعة` : `${settings.address_en} · Workshop & 24/7 Support`}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {isAr
                ? 'نخدم الرافعات الشوكية من 1 إلى 10 طن وونش البيك أب وبوبكات وتلي هاندلر، كما يمكنك الاطلاع على الرافعات المستعملة للبيع أو طلب عرض سعر للصيانة.'
                : 'We maintain 1–10 ton forklifts, pickup cranes, Bobcats, and telehandlers. Looking to upgrade an aging machine instead of repairing it? Browse our inspected used forklifts or schedule an inspection today.'}
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> Operating Since 2000
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-700" /> 24/7 On-Site Support
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" /> Hydraulic, Engine & Electrical
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <a
              href={telHref}
              onClick={() => trackEvent('phone_click', { location: 'repair_page_cta' })}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3.5 rounded-xl text-sm text-center transition-colors flex items-center justify-center gap-2 tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span dir="ltr">Call {settings.phone}</span>
            </a>
            <Link
              to={linkTo('/used-forklifts/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-3.5 rounded-xl text-sm text-center border border-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <span>{isAr ? 'تصفح الرافعات المستعملة للبيع' : 'Browse Used Forklifts for Sale'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Visible FAQ Section */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 space-y-6" aria-labelledby="repair-faq-heading">
          <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
            <HelpCircle className="w-5 h-5 text-[#A9212A]" />
            <h2 id="repair-faq-heading" className="text-2xl font-extrabold text-slate-900">
              {isAr ? 'الأسئلة الشائعة حول صيانة الرافعات الشوكية' : 'Forklift Repair & Maintenance — Frequently Asked Questions'}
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
