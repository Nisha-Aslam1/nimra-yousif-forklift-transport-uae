import React, { createContext, useContext, useState, useCallback } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const translations: Record<string, Record<Language, string>> = {
  announcement: {
    en: 'FORKLIFT · NIMRA YOUSIF (SINCE 2000) — 24/7 FORKLIFT RENTAL, REPAIR & BUY/SELL IN DUBAI & UAE · +971 55 174 4230',
    ar: 'رافعات شوكية · نمرة يوسف (منذ 2000) — تأجير وصيانة وبيع وشراء الرافعات والونش والريكفري 24/7 في دبي والإمارات · 971551744230+'
  },
  companyName: {
    en: 'FORKLIFT',
    ar: 'رافعات شوكية'
  },
  companySubline: {
    en: 'Nimra Yousif',
    ar: 'نمرة يوسف'
  },
  tagline: {
    en: 'Forklift Rental (1–10 Ton), Repair, Used Sales, Pickup Cranes & 24/7 Recovery Since 2000',
    ar: 'تأجير رافعات شوكية (1–10 طن)، صيانة، بيع وشراء المستعمل، ونش بيك أب وريكفري 24 ساعة منذ عام 2000'
  },
  home: { en: 'Home', ar: 'الرئيسية' },
  aboutUs: { en: 'About Us', ar: 'من نحن' },
  machinery: { en: 'Fleet', ar: 'الأسطول' },
  services: { en: 'Services', ar: 'الخدمات' },
  forkliftRental: { en: 'Forklift Rental', ar: 'تأجير رافعات شوكية' },
  pickupCrane: { en: 'Pickup Cranes', ar: 'ونش وكرين بيك أب' },
  repairServices: { en: 'Repair & Maintenance', ar: 'صيانة الرافعات' },
  usedBuySell: { en: 'Used Forklifts', ar: 'مستعمل للبيع والشراء' },
  recoveryServices: { en: 'Recovery 24/7', ar: 'ونش ريكفري 24/7' },
  contactUs: { en: 'Contact', ar: 'اتصل بنا' },
  faq: { en: 'FAQ', ar: 'الأسئلة الشائعة' },
  requestQuote: { en: 'Get a Quote', ar: 'طلب عرض سعر' },
  bookMachinery: { en: 'Get a Quote', ar: 'اطلب عرض سعر' },
  whatsappUs: { en: 'WhatsApp Us', ar: 'واتساب' },
  exploreMachinery: { en: 'Browse Fleet', ar: 'تصفح الأسطول' },
  whyChooseUs: { en: 'Why Choose Nimra Yousif Forklift?', ar: 'لماذا تختار نمرة يوسف للرافعات الشوكية؟' },
  howItWorks: { en: 'How Our Rental & Dispatch Process Works', ar: 'كيف نخدم مشروعك خطوة بخطوة' },
  step1Title: { en: 'Select Machine & Tonnage', ar: 'اختر المعدة والوزن' },
  step1Desc: {
    en: 'Choose 1–10 ton forklifts, 2–10 ton pickup cranes, Bobcat, telehandler, boom lift, trailers, repair or 3–10 ton recovery.',
    ar: 'اختر رافعة شوكية 1–10 طن، ونش بيك أب 2–10 طن، بوبكات، تلي هاندلر، بوم ليفت، صيانة أو ريكفري 3–10 طن.'
  },
  step2Title: { en: 'Send Dates & Site Location', ar: 'أرسل المدة وموقع العمل' },
  step2Desc: {
    en: 'Share tonnage, rental period and UAE site location via form, phone or WhatsApp (+971 55 174 4230).',
    ar: 'حدد السعة المطلوبة والمدة وموقع العمل في الإمارات عبر النموذج أو الهاتف أو الواتساب (971551744230+).'
  },
  step3Title: { en: 'Clear Quote & Scheduling', ar: 'تأكيد السعر والتنسيق' },
  step3Desc: {
    en: 'Our Al Qusais dispatch desk confirms unit availability and sends clear pricing quickly.',
    ar: 'يتولى فريق القصيص لدينا تأكيد التوافر وتقديم عرض سعر واضح وسريع لمشروعك.'
  },
  step4Title: { en: '24/7 Delivery to Your Site', ar: 'توصيل للموقع على مدار الساعة' },
  step4Desc: {
    en: 'Delivered to sites across Dubai, Sharjah, Ajman, Abu Dhabi and the UAE with optional operators.',
    ar: 'توصيل منتظم لمواقع العمل في دبي والشارقة وعجمان وأبوظبي وجميع الإمارات مع خيار المشغل المعتمد.'
  },
  capacity: { en: 'Capacity', ar: 'السعة' },
  model: { en: 'Model', ar: 'الموديل' },
  viewDetails: { en: 'View Details', ar: 'عرض التفاصيل' },
  bookNow: { en: 'Request Quote', ar: 'اطلب عرض سعر' },
  searchPlaceholder: {
    en: 'Search forklifts, pickup cranes, bobcat, telehandler, recovery...',
    ar: 'ابحث عن رافعة شوكية، ونش بيك أب، بوبكات، تلي هاندلر، ريكفري...'
  },
  allCategories: { en: 'All Fleet', ar: 'جميع المعدات' },
  forklifts: { en: 'Forklifts (1–10 Ton)', ar: 'رافعات شوكية (1–10 طن)' },
  cranes: { en: 'Pickup Cranes (2–10 Ton)', ar: 'ونش بيك أب (2–10 طن)' },
  earthmoving: { en: 'Bobcat, Telehandler & Boom Lift', ar: 'بوبكات وتلي هاندلر وبوم ليفت' },
  transport: { en: 'Trailers & Recovery (3–10 Ton)', ar: 'مقطورات وريكفري (3–10 طن)' },
  needHelp: {
    en: 'Need a Forklift, Pickup Crane, Repair or Recovery in Dubai?',
    ar: 'هل تحتاج رافعة شوكية أو ونش بيك أب أو صيانة أو ريكفري في دبي؟'
  }
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (k) => k,
  dir: 'ltr'
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialAr = typeof window !== 'undefined' && window.location.pathname.startsWith('/ar');
  const [lang, setLangState] = useState<Language>(initialAr ? 'ar' : 'en');

  const setLang = useCallback((newLang: Language) => {
    setLangState(newLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = newLang;
      document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    }
  }, []);

  const t = useCallback(
    (key: string): string => {
      if (translations[key] && translations[key][lang]) {
        return translations[key][lang];
      }
      return key;
    },
    [lang]
  );

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
