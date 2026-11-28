import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Services: React.FC = () => {
  const { lang } = useLanguage();

  const services = [
    {
      num: '01',
      title: lang === 'ar' ? 'تأجير الرافعات الشوكية (2 – 52 طن)' : 'Forklift Rental (2T – 52T)',
      meta: '1T, 7T, 10T, 15T, 20T, 25T – 52T · 24/7',
      desc:
        lang === 'ar'
          ? 'رافعات شوكية ديزل وكهربائية بسعات من 2 إلى 52 طن للمستودعات والموانئ والساحات الصناعية بعقود يومية وشهرية.'
          : 'Diesel and electric forklifts spanning 1T, 7T, 10T, 15T, 20T, 25T up to 52 Ton capacity for warehouses, ports, and heavy industry.',
      image: '/images/fleet/forklift.jpg',
      link: '/forklift-rental',
      cta: lang === 'ar' ? 'استكشف الرافعات الشوكية' : 'Explore Forklift Rental'
    },
    {
      num: '02',
      title: lang === 'ar' ? 'خدمات الصيانة والإصلاح' : 'Forklift Repair & Maintenance',
      meta: '30+ Yrs Expertise · Al Qusais Workshop',
      desc:
        lang === 'ar'
          ? 'صيانة المحركات والهيدروليك والأنظمة الكهربائية وإصلاح الأعطال في الموقع بأكثر من 30 عاماً من الخبرة.'
          : 'Over 30 years expertise in engine overhauls, hydraulic cylinders, transmission rebuilds, electrical diagnostics, and 24/7 onsite breakdown repair.',
      image: '/images/fleet/forklift-15-ton.jpg',
      link: '/repair-services',
      cta: lang === 'ar' ? 'استكشف خدمات الصيانة' : 'Explore Repair Services'
    },
    {
      num: '03',
      title: lang === 'ar' ? 'بيع وشراء الرافعات المستعملة' : 'Used Forklifts Buy & Sell',
      meta: 'Inspected Units · Attachment Restoration',
      desc:
        lang === 'ar'
          ? 'شراء وبيع الرافعات الشوكية المستعملة المفحوصة وإعادة تأهيل الملحقات والمكونات بأفضل الأسعار.'
          : 'Sell your used forklift for instant market valuation or purchase fully inspected pre-owned machines and restored handling attachments.',
      image: '/images/fleet/forklift-25-ton.jpg',
      link: '/used-buy-sell',
      cta: lang === 'ar' ? 'استكشف البيع والشراء' : 'Explore Buy & Sell'
    },
    {
      num: '04',
      title: lang === 'ar' ? 'الكرينات ومعدات الرفع والريكفري' : 'Cranes, Access Lifts & Recovery',
      meta: '20T–250T Cranes · Bobcat · Lowbed · Recovery',
      desc:
        lang === 'ar'
          ? 'كرينات متنقلة 20–250 طن، بيك أب كرين 2–10 طن، بوبكات، تلي هاندلر، بوم ليفت، لوبيد 50–100 طن وريكفري 3–15 طن.'
          : 'Mobile cranes (20T–250T), pickup cranes (2T–10T), Bobcats, telehandlers, boomlifts, manlifts, lowbeds (50T–100T) & recovery trucks.',
      image: '/images/fleet/crane.jpg',
      link: '/machinery',
      cta: lang === 'ar' ? 'تصفح الأسطول الكامل' : 'Browse Complete Fleet'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            FORKLIFT · Nimra Yousif · Since 2000
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'ar' ? 'خدماتنا الشاملة في الإمارات' : 'Rental, Repair, Buy/Sell & Fleet Services'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {lang === 'ar'
              ? 'من القصيص الصناعية 4 بدبي، نقدم تأجير الرافعات الشوكية والصيانة والبيع والشراء والمعدات على مدار 24 ساعة في جميع الإمارات والعين.'
              : 'Operating from Al Qusais Industrial Area 4, Dubai, we deliver 24/7 forklift rental, expert repairs, used equipment trading, mobile cranes, and transport across UAE & Al Ain.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {services.map((svc) => (
            <div
              key={svc.num}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all"
            >
              <div>
                <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={svc.image}
                    alt={svc.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-7 sm:p-8 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-amber-700 font-bold">
                    <span>{svc.num}</span>
                    <span>{svc.meta}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{svc.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{svc.desc}</p>
                </div>
              </div>
              <div className="px-7 sm:px-8 pb-7 pt-4 border-t border-slate-100">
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
              24/7 Dispatch, 30+ Yrs Repair Mastery & Nationwide Coverage
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Every machine deployed by FORKLIFT – Nimra Yousif undergoes thorough mechanical inspection and is backed by our Al Qusais workshop, genuine spare parts, certified operators, and 24/7 dispatch across Dubai, Abu Dhabi, Sharjah, Ajman, RAK, UAQ, Fujairah & Al Ain.
            </p>
            <div className="flex flex-wrap gap-6 pt-2 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> Fast 24/7 Mobilization
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> Affordable Transparent Pricing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> All 7 Emirates & Al Ain
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <Link
              to="/book"
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-3.5 rounded-xl text-sm text-center transition-colors shadow-xs"
            >
              Book An Appointment
            </Link>
            <a
              href="https://wa.me/971551744230"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3.5 rounded-xl text-sm text-center transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>WhatsApp +971 55 174 4230</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
