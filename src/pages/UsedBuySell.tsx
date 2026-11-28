import React from 'react';
import { Link } from 'react-router-dom';
import { Repeat, ShieldCheck, CheckCircle2, MessageCircle, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const UsedBuySell: React.FC = () => {
  const { lang } = useLanguage();

  const inventoryHighlights = [
    {
      title: lang === 'ar' ? 'رافعات شوكية مستعملة مفحوصة (1–10 طن)' : 'Inspected Used Forklifts (1T – 10T)',
      image: '/images/fleet/forklift-10-ton.jpg',
      meta: lang === 'ar' ? 'جاهزة للعمل الفوري' : 'Tested & Ready for Delivery',
      desc:
        lang === 'ar'
          ? 'رافعات شوكية ديزل وكهربائية مجددة ومفحوصة بالكامل بأسعار تنافسية في دبي والإمارات.'
          : 'Pre-owned diesel and electric forklifts thoroughly inspected, serviced, and certified for immediate warehouse and port deployment.'
    },
    {
      title: lang === 'ar' ? 'تجديد الملحقات وقطع الغيار' : 'Restored Attachments & Accessories',
      image: '/images/fleet/forklift-20-ton.jpg',
      meta: lang === 'ar' ? 'جودة مضمونة' : 'Side Shifters, Clamps & Forks',
      desc:
        lang === 'ar'
          ? 'نختص بإعادة تأهيل وتجديد الملحقات والشوكات والمشابك الهيدروليكية ومعدات المناولة.'
          : 'We restore heavy attachments, fork positioners, paper roll clamps, and material handling accessories to factory performance.'
    },
    {
      title: lang === 'ar' ? 'بيع واستبدال معداتك بأفضل سعر' : 'Sell or Trade-In Your Machinery',
      image: '/images/fleet/forklift-15-ton.jpg',
      meta: lang === 'ar' ? 'تقييم فوري وشراء نقدي' : 'Instant UAE Valuation',
      desc:
        lang === 'ar'
          ? 'هل ترغب في بيع رافعة شوكية أو معدة ثقيلة؟ نقدم تقييماً عادلاً وشراءً فورياً في جميع الإمارات.'
          : 'Looking to sell surplus forklifts, Bobcats, telehandlers, or cranes in the UAE? Get a fast inspection and competitive offer.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              {lang === 'ar' ? 'رافعات شوكية · نمرة يوسف — بيع وشراء المستعمل' : 'FORKLIFT · Nimra Yousif — Pre-Owned Fleet'}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {lang === 'ar' ? 'بيع وشراء الرافعات الشوكية والمعدات المستعملة' : 'Used Forklift & Machinery Buy & Sell UAE'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {lang === 'ar'
                ? 'الخبير الأول في دولة الإمارات لبيع وشراء الرافعات الشوكية المستعملة منذ عام 2000. نعيد تأهيل الملحقات والرافعات بفحص فني شامل وأسعار مناسبة.'
                : 'The foremost specialist in the UAE for buying and selling used forklifts and material handling machinery since 2000. We inspect, restore attachments and accessories, and offer fair market pricing across Dubai and all Emirates.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/contact"
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors flex items-center gap-2"
              >
                <Repeat className="w-4 h-4" />
                <span>{lang === 'ar' ? 'اطلب تقييم أو شراء الآن' : 'Inquire to Buy or Sell'}</span>
              </Link>
              <a
                href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20want%20to%20buy%20or%20sell%20a%20used%20forklift."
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
              src="/images/fleet/forklift-25-ton.jpg"
              alt="Used Forklifts Buy and Sell UAE Nimra Yousif"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Offerings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {inventoryHighlights.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 hover:shadow-md transition-all"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <div className="text-xs font-semibold text-amber-700">{item.meta}</div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                <Link
                  to="/contact"
                  className="text-[#A9212A] font-bold text-sm hover:text-[#8E1B22] inline-flex items-center gap-1.5"
                >
                  <span>{lang === 'ar' ? 'تواصل مع قسم المبيعات' : 'Contact Sales Team'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Guarantee Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {lang === 'ar' ? 'جودة مفحوصة في مستودعنا بالقصيص دبي' : 'Inspected Quality at Our Al Qusais Yard, Dubai'}
            </h2>
            <p className="text-slate-600 text-sm">
              Every pre-owned unit undergoes hydraulic pressure testing, load verification, and full mechanical inspection before handover.
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-700" /> Full Mechanical Inspection
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" /> Trade-In Options Available
              </span>
            </div>
          </div>
          <Link
            to="/machinery"
            className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm whitespace-nowrap shrink-0 transition-colors"
          >
            {lang === 'ar' ? 'تصفح الأسطول الكامل' : 'Browse Full Fleet'}
          </Link>
        </div>
      </div>
    </div>
  );
};
