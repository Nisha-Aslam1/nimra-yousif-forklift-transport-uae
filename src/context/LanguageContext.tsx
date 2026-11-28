import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextType {
  lang: Language;
  setLang: (l: Language) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const translations: Record<string, Record<Language, string>> = {
  announcement: {
    en: 'FORKLIFT · NIMRA YOUSIF (SINCE 2000) — 24/7 FORKLIFT RENTAL, REPAIR & BUY/SELL ACROSS UAE · +971 55 174 4230',
    ar: 'رافعات شوكية · نمرة يوسف (منذ عام 2000) — تأجير وصيانة وبيع وشراء الرافعات 24/7 في جميع الإمارات · 971551744230+'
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
    en: 'All-in-One Forklift Rental, Repair & Buy/Sell Solutions Across UAE Since 2000',
    ar: 'حلول متكاملة لتأجير وصيانة وبيع وشراء الرافعات الشوكية والمعدات في الإمارات منذ عام 2000'
  },
  home: { en: 'Home', ar: 'الرئيسية' },
  aboutUs: { en: 'About Us', ar: 'من نحن' },
  machinery: { en: 'Our Fleet', ar: 'الأسطول' },
  services: { en: 'Services', ar: 'خدماتنا' },
  forkliftRental: { en: 'Forklift Rental', ar: 'تأجير الرافعات' },
  mobileCrane: { en: 'Mobile Cranes', ar: 'الكرينات المتنقلة' },
  repairServices: { en: 'Repair Services', ar: 'خدمات الصيانة' },
  usedBuySell: { en: 'Used Buy & Sell', ar: 'بيع وشراء المستعمل' },
  contactUs: { en: 'Contact Us', ar: 'اتصل بنا' },
  faq: { en: 'FAQ', ar: 'الأسئلة الشائعة' },
  requestQuote: { en: 'Book An Appointment', ar: 'احجز موعداً الآن' },
  bookMachinery: { en: 'Book Your Forklift', ar: 'احجز رافعتك' },
  whatsappUs: { en: 'WhatsApp Us', ar: 'واتساب' },
  adminPortal: { en: 'Admin Portal', ar: 'بوابة الإدارة' },
  exploreMachinery: { en: 'Explore Full Fleet', ar: 'استكشف الأسطول الكامل' },
  availability247: { en: '24/7 Assistance', ar: 'دعم 24/7' },
  uaeCoverage: { en: 'All Emirates & Al Ain', ar: 'جميع الإمارات والعين' },
  reliableFleet: { en: '1T – 10T Fleet', ar: 'أسطول 1 – 10 طن' },
  whyChooseUs: { en: 'Why Choose FORKLIFT — Nimra Yousif?', ar: 'لماذا تختار رافعات شوكية — نمرة يوسف؟' },
  howItWorks: { en: 'How Our Rental & Service Process Works', ar: 'كيف نخدم مشروعك خطوة بخطوة' },
  step1Title: { en: 'Choose Equipment or Service', ar: 'اختر المعدة أو الخدمة' },
  step1Desc: { en: 'Select from 1–10T forklifts, cranes up to 10T, Bobcats, boomlifts, trailers, repair, or buy/sell.', ar: 'اختر من رافعات 1–10 طن، كرينات حتى 10 طن، بوبكات، بوم ليفت، مقطورات، الصيانة أو البيع والشراء.' },
  step2Title: { en: 'Submit Quick Request', ar: 'أرسل طلبك السريع' },
  step2Desc: { en: 'Share your capacity, UAE emirate, and dates online or via +971 55 174 4230.', ar: 'أرسل السعة المطلوبة والإمارة والتواريخ أونلاين أو عبر الرقم 971551744230+.' },
  step3Title: { en: 'Expert Team Review', ar: 'مراجعة الفريق المختص' },
  step3Desc: { en: 'Our Al Qusais operations desk confirms fleet availability and affordable pricing rapidly.', ar: 'يقوم فريقنا في القصيص دبي بتأكيد التوافر وأفضل سعر فوراً.' },
  step4Title: { en: 'On-Time Dispatch 24/7', ar: 'توصيل فوري في الموعد 24/7' },
  step4Desc: { en: 'Equipment and skilled staff arrive on schedule across Dubai, Abu Dhabi, Sharjah & all Emirates.', ar: 'تصل المعدات والفنيون في الوقت المحدد إلى دبي وأبوظبي والشارقة وجميع الإمارات.' },
  allEmiratesTitle: { en: 'Serving All UAE Emirates & Al Ain', ar: 'نخدم جميع إمارات الدولة والعين' },
  abuDhabi: { en: 'Abu Dhabi', ar: 'أبوظبي' },
  dubai: { en: 'Dubai', ar: 'دبي' },
  sharjah: { en: 'Sharjah', ar: 'الشارقة' },
  ajman: { en: 'Ajman', ar: 'عجمان' },
  ummAlQuwain: { en: 'Umm Al Quwain', ar: 'أم القيوين' },
  rasAlKhaimah: { en: 'Ras Al Khaimah', ar: 'رأس الخيمة' },
  fujairah: { en: 'Fujairah', ar: 'الفجيرة' },
  capacity: { en: 'Capacity', ar: 'السعة' },
  model: { en: 'Model', ar: 'الموديل' },
  viewDetails: { en: 'View Details', ar: 'عرض التفاصيل' },
  bookNow: { en: 'Book Now', ar: 'احجز الآن' },
  searchPlaceholder: { en: 'Search forklifts, cranes, bobcat, lowbed, recovery...', ar: 'ابحث عن رافعة، كرين، بوبكات، لوبيد، ريكفري...' },
  allCategories: { en: 'All Fleet', ar: 'جميع المعدات' },
  forklifts: { en: 'Forklifts (1T–10T)', ar: 'رافعات شوكية (1–10 طن)' },
  cranes: { en: 'Cranes (Up to 10T)', ar: 'كرينات (حتى 10 طن)' },
  earthmoving: { en: 'Access & Earthmoving', ar: 'معدات الرفع والحفر' },
  transport: { en: 'Lowbed, Pickup & Recovery', ar: 'النقل والريكفري' },
  needHelp: { en: 'Get in Touch Today for All Your Forklift Requirements', ar: 'تواصل معنا اليوم لجميع احتياجاتك من الرافعات الشوكية' },
  callOrWhatsApp: { en: 'Call or WhatsApp Al Qusais, Dubai desk 24/7 at +971 55 174 4230', ar: 'اتصل أو راسل مكتبنا في القصيص دبي 24/7 على 971551744230+' }
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (k) => k,
  dir: 'ltr'
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('en');

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('nimra_lang', newLang);
  };

  useEffect(() => {
    const saved = localStorage.getItem('nimra_lang') as Language;
    if (saved === 'ar' || saved === 'en') {
      setLang(saved);
    }
  }, []);

  const t = (key: string): string => {
    if (translations[key] && translations[key][lang]) {
      return translations[key][lang];
    }
    return key;
  };

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
