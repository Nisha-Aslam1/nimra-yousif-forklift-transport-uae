import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldCheck, Clock, CheckCircle2, MessageCircle, Phone, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const RepairServices: React.FC = () => {
  const { lang } = useLanguage();

  const repairCapabilities = [
    {
      num: '01',
      title: lang === 'ar' ? 'إصلاح المحركات وناقل الحركة' : 'Engine & Transmission Overhaul',
      desc:
        lang === 'ar'
          ? 'تشخيص وإصلاح كامل لمحركات الديزل والغاز والأنظمة الكهربائية وناقل الحركة لجميع ماركات الرافعات الشوكية.'
          : 'Complete diagnostics, top-to-bottom rebuilds, and servicing for diesel, LPG, and electric forklift powertrains and automatic transmissions.'
    },
    {
      num: '02',
      title: lang === 'ar' ? 'صيانة الأنظمة الهيدروليكية والرفع' : 'Hydraulic Systems & Mast Repair',
      desc:
        lang === 'ar'
          ? 'إصلاح الأسطوانات الهيدروليكية والمضخات والخراطيم وسلاسل الرفع بدقة لضمان أقصى درجات الأمان في المواقع.'
          : 'Cylinder resealing, pump replacement, control valve calibration, mast chain tensioning, and fork alignment inspected to UAE safety standards.'
    },
    {
      num: '03',
      title: lang === 'ar' ? 'الفحص الوقائي والصيانة الميدانية' : 'Preventive Maintenance & On-Site Service',
      desc:
        lang === 'ar'
          ? 'عقود صيانة دورية وفحص شامل في موقع العمل لتقليل الأعطال المفاجئة وتخفيض تكاليف التشغيل.'
          : 'Scheduled preventive servicing and mobile field workshops dispatched directly to your warehouse or construction site to maximize uptime.'
    },
    {
      num: '04',
      title: lang === 'ar' ? 'استجابة طوارئ على مدار 24/7' : '24/7 Emergency Breakdown Support',
      desc:
        lang === 'ar'
          ? 'فنيون متخصصون جاهزون للتحرك الفوري في دبي وأبوظبي والشارقة وجميع الإمارات لإصلاح الأعطال في الموقع.'
          : 'Rapid roadside and job-site breakdown mechanics covering Al Qusais, JAFZA, Mussafah, Sharjah, and all 7 UAE Emirates around the clock.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {lang === 'ar' ? 'رافعات شوكية · نمرة يوسف — خبرة تتجاوز 30 عاماً' : 'FORKLIFT · Nimra Yousif — 30+ Years Expertise'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {lang === 'ar' ? 'خدمات صيانة وإصلاح الرافعات الشوكية في الإمارات' : 'Forklift & Machinery Repair Services UAE'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {lang === 'ar'
                ? 'نمتلك أكثر من 30 عاماً من الخبرة في صيانة وإصلاح جميع أنواع الرافعات الشوكية والمعدات الثقيلة في الإمارات لتقليل تكاليف الصيانة وضمان استمرارية عملك.'
                : 'With over 30 years of hands-on expertise in all kinds of forklift and material-handling repairs, our specialists reduce your maintenance costs and keep your fleet running at peak reliability across Dubai and the UAE.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/book?category=forklifts"
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2"
              >
                <Wrench className="w-4 h-4" />
                <span>{lang === 'ar' ? 'احجز فني صيانة الآن' : 'Schedule Repair Service'}</span>
              </Link>
              <a
                href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20need%20forklift%20repair%20service."
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>WhatsApp +971 55 174 4230</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <img
              src="/images/fleet/forklift-15-ton.jpg"
              alt="FORKLIFT Nimra Yousif Workshop and Repair Service Dubai UAE"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Capabilities Grid */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {lang === 'ar' ? 'حلول الصيانة المتخصصة' : 'Workshop & Field Engineering'}
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {lang === 'ar' ? 'نصلح جميع أنواع الرافعات الشوكية والمعدات' : 'Complete Forklift & Equipment Repair Capabilities'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {repairCapabilities.map((item) => (
              <div
                key={item.num}
                className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-3 hover:border-slate-300 transition-colors"
              >
                <div className="text-xs font-mono font-bold text-[#A9212A] tracking-widest">
                  SERVICE {item.num}
                </div>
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
              {lang === 'ar' ? 'ورشة القصيص الصناعية 4 — خدمة سريعة على مدار الساعة' : 'Al Qusais Industrial Area 4 Workshop & 24/7 Mobile Mechanics'}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {lang === 'ar'
                ? 'نخدم الرافعات الشوكية من 1 إلى 10 طن، البوبكات، التلي هاندلر، الرافعات الهيدروليكية والمعدات الإنشائية بقطع غيار أصلية وضمان جودة.'
                : 'We service forklifts from 1 to 10 tons along with Bobcats, telehandlers, boomlifts, compact cranes, and recovery trucks using quality parts and fast diagnostic turnaround.'}
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> 30+ Years Repair Experience
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-700" /> 24/7 On-Site Emergency Van
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" /> Genuine Spare Parts
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <a
              href="tel:+971551744230"
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3.5 rounded-xl text-sm text-center transition-colors flex items-center justify-center gap-2 tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span>Call +971 55 174 4230</span>
            </a>
            <Link
              to="/contact"
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-3.5 rounded-xl text-sm text-center border border-slate-200 transition-colors flex items-center justify-center gap-2"
            >
              <span>{lang === 'ar' ? 'اتصل بورشة الصيانة' : 'Request Workshop Visit'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
