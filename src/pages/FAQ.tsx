import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const FAQ: React.FC = () => {
  const { lang } = useLanguage();

  const faqs = [
    {
      q: lang === 'ar' ? 'ما أنواع المعدات المتوفرة للإيجار؟' : 'What types of machinery and capacities are available for rent?',
      a: lang === 'ar'
        ? 'نوفر رافعات شوكية ديزل وكهرباء من 1 طن حتى 52 طن (7، 10، 15، 20، 25 طن)، كرينات متنقلة 20–250 طن، بيك أب كرين 2–10 طن، بوبكات، تلي هاندلر، بوم ليفت، مان ليفت، لوبيد 50–100 طن وريكفري 3–15 طن.'
        : 'We supply forklifts from 1 Ton to 52 Tons (including 7T, 10T, 15T, 20T, and 25T units), mobile cranes (20T–250T), pickup cranes (2T–10T), Bobcats, telehandlers, boomlifts, JCB manlifts, shovels, lowbeds (50T–100T), trailers, pickups, and recovery trucks (3T–15T).'
    },
    {
      q: lang === 'ar' ? 'هل تقدمون خدمات صيانة وإصلاح الرافعات الشوكية؟' : 'Do you provide forklift repair and maintenance services?',
      a: lang === 'ar'
        ? 'نعم، لدينا خبرة تتجاوز 30 عاماً في صيانة المحركات والهيدروليك والأنظمة الكهربائية في ورشتنا بالقصيص الصناعية 4 بدبي وفي مواقع العمل على مدار 24/7.'
        : 'Yes, we bring over 30 years of specialized mechanical expertise covering engine overhauls, hydraulics, electrical diagnostics, preventive maintenance, and 24/7 field breakdown repairs from our Al Qusais Industrial Area 4 workshop.'
    },
    {
      q: lang === 'ar' ? 'هل تقومون ببيع وشراء الرافعات الشوكية المستعملة؟' : 'Do you buy and sell used forklifts and attachments?',
      a: lang === 'ar'
        ? 'نعم، نقوم بشراء الرافعات الشوكية المستعملة بأفضل تقييم ونبيع رافعات مستعملة مفحوصة بالكامل مع خدمة تجديد الملحقات.'
        : 'Yes. Whether you are looking to sell used forklifts for fair market value or purchase inspected pre-owned machines (2T–52T) and restored attachments, we handle inspections and transactions across the UAE.'
    },
    {
      q: lang === 'ar' ? 'ما هي الإمارات التي تغطيها خدماتكم؟' : 'Which Emirates and locations do you serve?',
      a: lang === 'ar'
        ? 'نعمل منذ عام 2000 على مدار 24/7 في دبي، أبوظبي، الشارقة، عجمان، أم القيوين، رأس الخيمة، الفجيرة ومدينة العين.'
        : 'Operating since 2000 from Al Qusais Industrial Area 4 in Dubai, we operate 24/7 across Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah, and Al Ain.'
    },
    {
      q: lang === 'ar' ? 'كيف يمكنني الحصول على عرض سعر أو الحجز السريع؟' : 'How do I book equipment or request repair/buy-sell valuation?',
      a: lang === 'ar'
        ? 'أرسل طلبك أونلاين أو اتصل/راسلنا عبر واتساب على الرقم 971551744230+ ليقوم فريق العمليات بالتنسيق الفوري.'
        : 'Submit a quick request through our Booking page or call/WhatsApp +971 55 174 4230 (or email info@nimrayousaftransport.com). Our 24/7 operations desk responds immediately.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            FORKLIFT · Nimra Yousif · Since 2000
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
            {lang === 'ar'
              ? 'إجابات حول تأجير وصيانة وبيع وشراء الرافعات الشوكية والمعدات في الإمارات.'
              : 'Answers to common questions about forklift rental, 30+ yr repair services, used buy/sell, and equipment hire in UAE.'}
          </p>
        </div>

        <div className="divide-y divide-slate-200 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-6 sm:p-8 space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-mono font-bold text-[#A9212A] shrink-0">
                  0{idx + 1}.
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">{faq.q}</h3>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed pl-7">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-7 text-center space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Still have questions?</h3>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold px-6 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors"
            >
              Contact Operations
            </Link>
            <a
              href="https://wa.me/971551744230"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-2.5 rounded-xl text-xs inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-current" /> WhatsApp +971 55 174 4230
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
