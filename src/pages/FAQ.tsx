import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const FAQ: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);

  const faqs = [
    {
      q: isAr ? 'ما أنواع المعدات والأوزان المتوفرة للإيجار في دبي؟' : 'What types of machinery and capacities are available for rent?',
      a: isAr
        ? 'نوفر رافعات شوكية ديزل وكهرباء من 1 طن حتى 10 طن (2.5، 3، 5، 7، 10 طن)، ونش وكرين بيك أب من 2 إلى 10 طن (هياب)، بوبكات، تلي هاندلر (بوم لودر)، بوم ليفت، وشاحنات ريكفري ومقطورات من 3 إلى 10 طن.'
        : 'We supply diesel and electric forklifts from 1 to 10 ton (2.5T, 3T, 5T, 7T, and 10T), 2–10 ton pickup cranes (Hiab crane trucks), Bobcat loaders, telehandlers (boom loaders), aerial boom lifts, trailers, and 3–10 ton recovery trucks.'
    },
    {
      q: isAr ? 'هل تقدمون خدمات صيانة وإصلاح الرافعات الشوكية؟' : 'Do you provide forklift repair and maintenance services?',
      a: isAr
        ? 'نعم، يقدم فريقنا من الفنيين ذوي الخبرة خدمات فحص وصيانة المحركات والهيدروليك والكهرباء وإصلاح الأعطال في ورشتنا بالقصيص الصناعية 4 بدبي وفي مواقع العمل على مدار 24/7.'
        : 'Yes, our experienced technicians handle engine repairs, hydraulic faults, electrical diagnostics, preventive maintenance, and field breakdown servicing from our Al Qusais Industrial Area 4 workshop 24/7.'
    },
    {
      q: isAr ? 'هل تقومون ببيع وشراء الرافعات الشوكية المستعملة؟' : 'Do you buy and sell used forklifts in Dubai?',
      a: isAr
        ? 'نعم، نقوم بشراء الرافعات الشوكية المستعملة بتقييم عادل ونوفر رافعات مستعملة مفحوصة من 1 إلى 10 طن بحالة واضحة في دبي والإمارات.'
        : 'Yes. Whether you want to sell your used forklift or buy an inspected used 1–10 ton unit in Dubai or across the UAE, we provide transparent condition checks and fair valuations.'
    },
    {
      q: isAr ? 'ما هي مناطق الإمارات التي تغطيها خدماتكم؟' : 'Which areas and Emirates do you serve?',
      a: isAr
        ? 'نعمل منذ عام 2000 على مدار 24/7 من منطقة القصيص الصناعية 4 بدبي ونغطي دبي، الشارقة، عجمان، أبوظبي وكافة الإمارات.'
        : 'Operating since 2000 from Al Qusais Industrial Area 4 in Dubai, we provide 24/7 service across Dubai, Sharjah, Ajman, Abu Dhabi, and the wider UAE.'
    },
    {
      q: isAr ? 'كيف يمكنني طلب عرض سعر أو ونش ريكفري 24 ساعة؟' : 'How do I request a quote or 24/7 vehicle recovery?',
      a: isAr
        ? `أرسل طلبك عبر صفحة طلب عرض السعر أو اتصل/راسلنا عبر واتساب على الرقم ${settings.phone} ليقوم فريق العمليات بالتنسيق الفوري.`
        : `Submit your machine, tonnage, dates, and site location on our Get a Quote page, or call/WhatsApp ${settings.phone} any time 24/7.`
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            Nimra Yousif · Since 2000 · 24/7
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'الأسئلة الشائعة حول خدماتنا' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
            {isAr
              ? 'إجابات حول تأجير الرافعات الشوكية 1–10 طن، ونش بيك أب 2–10 طن، الصيانة، بيع المستعمل وخدمات الريكفري.'
              : 'Answers to common questions about 1–10 ton forklift rental, 2–10 ton pickup cranes, forklift repair, used sales, and 24/7 recovery in Dubai & UAE.'}
          </p>
        </div>

        <div className="divide-y divide-slate-200 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-6 sm:p-8 space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-mono font-bold text-[#A9212A] shrink-0">
                  0{idx + 1}.
                </span>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">{faq.q}</h2>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed pl-7">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-7 text-center space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{isAr ? 'هل لديك استفسار إضافي؟' : 'Still have questions?'}</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to={linkTo('/contact/')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
            >
              {isAr ? 'اتصل بنا' : 'Contact Us'}
            </Link>
            <Link
              to={linkTo('/get-a-quote/')}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-6 py-2.5 rounded-xl text-xs transition-colors"
            >
              {isAr ? 'اطلب عرض سعر' : 'Request a Quote'}
            </Link>
            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'faq_cta' })}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-6 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-current" /> <span dir="ltr">WhatsApp {settings.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
