export interface RouteSEO {
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  h1En: string;
  h1Ar: string;
  image: string;
  imageAltEn: string;
  imageAltAr: string;
  indexable?: boolean;
  serviceNameEn?: string;
  serviceNameAr?: string;
}

export const PRIMARY_DOMAIN = 'https://liftfleetuae.com';
export const SITE_NAME_EN = 'Nimra Yousif Forklift';
export const SITE_BRAND_EN = 'FORKLIFT – Nimra Yousif';
export const SITE_BRAND_AR = 'رافعات شوكية – نمرة يوسف';
export const SITE_PHONE = '+971551744230';
export const SITE_PHONE_DISPLAY = '+971 55 174 4230';
export const SITE_EMAIL = 'info@nimrayousaftransport.com';

export const ROUTE_SEO_MAP: Record<string, RouteSEO> = {
  '/': {
    titleEn: 'Forklift Rental, Repair & Used Sales Dubai | Nimra Yousif',
    titleAr: 'تأجير رافعات شوكية وصيانة وبيع مستعمل في دبي | نمرة يوسف',
    descEn:
      'Forklift rental 1–10 ton, forklift repair, used forklift buy & sell, pickup cranes and 24/7 recovery in Dubai & UAE. Since 2000. Get a quote today.',
    descAr:
      'تأجير رافعات شوكية من 1 إلى 10 طن، صيانة، بيع وشراء مستعمل، ونش وريكفري 24 ساعة في دبي والإمارات. اطلب عرض سعر الآن.',
    h1En: 'Forklift Rental, Repair & Used Sales in Dubai',
    h1Ar: 'تأجير وصيانة وبيع الرافعات الشوكية في دبي',
    image: '/images/nimra-yousif-forklift-og.png',
    imageAltEn: 'Nimra Yousif Forklift logo and 1–10 ton lifting equipment in Dubai, UAE',
    imageAltAr: 'شعار نمرة يوسف للرافعات الشوكية ومعدات الرفع من 1 إلى 10 طن في دبي',
    indexable: true
  },
  '/forklift-rental/': {
    titleEn: 'Forklift Rental Dubai | 1–10 Ton Hire | Nimra Yousif',
    titleAr: 'تأجير رافعة شوكية في دبي | من 1 إلى 10 طن | نمرة يوسف',
    descEn:
      'Rent a 1–10 ton forklift in Dubai, Sharjah & Abu Dhabi. Daily, weekly or monthly hire, delivered to your site. Call or WhatsApp for a fast quote.',
    descAr:
      'استأجر رافعة شوكية من 1 إلى 10 طن في دبي والشارقة وأبوظبي يومياً أو أسبوعياً أو شهرياً مع توصيل للموقع. اتصل لطلب السعر.',
    h1En: 'Forklift for Rent in Dubai: 1 to 10 Ton',
    h1Ar: 'رافعات شوكية للإيجار في دبي: من 1 إلى 10 طن',
    image: '/images/fleet/5-ton-forklift-for-rent-dubai.webp',
    imageAltEn: '5 ton diesel forklift for rent in Dubai delivered by Nimra Yousif',
    imageAltAr: 'رافعة شوكية ديزل 5 طن للإيجار في دبي من نمرة يوسف',
    indexable: true,
    serviceNameEn: 'Forklift Rental (1–10 ton)',
    serviceNameAr: 'تأجير رافعات شوكية من 1 إلى 10 طن'
  },
  '/pickup-crane-rental/': {
    titleEn: 'Pickup Crane Rental Dubai | 2–10 Ton | Nimra Yousif',
    titleAr: 'تأجير ونش وكرين بيك أب في دبي | 2–10 طن | نمرة يوسف',
    descEn:
      'Hire a 2–10 ton pickup crane (hiab) in Dubai and across the UAE for loading, unloading and site lifting. Hourly, daily or monthly. Request a quote.',
    descAr:
      'تأجير ونش وكرين بيك أب من 2 إلى 10 طن في دبي والإمارات لأعمال التحميل والتنزيل ورفع المعدات بالساعة أو اليوم أو الشهر.',
    h1En: 'Pickup Crane Rental in Dubai: 2 to 10 Ton',
    h1Ar: 'تأجير ونش وكرين بيك أب في دبي: 2 إلى 10 طن',
    image: '/images/fleet/3-ton-pickup-crane-rental-dubai.webp',
    imageAltEn: '3 ton pickup crane lifting cargo at a site in Al Qusais, Dubai',
    imageAltAr: 'ونش كرين بيك أب 3 طن لرفع وتحميل المعدات في القصيص دبي',
    indexable: true,
    serviceNameEn: 'Pickup Crane Rental (2–10 ton)',
    serviceNameAr: 'تأجير ونش وكرين بيك أب من 2 إلى 10 طن'
  },
  '/forklift-repair-maintenance/': {
    titleEn: 'Forklift Repair & Maintenance Dubai | Nimra Yousif',
    titleAr: 'صيانة وإصلاح رافعات شوكية في دبي | نمرة يوسف',
    descEn:
      'Forklift repair, servicing and maintenance in Dubai & UAE. Experienced technicians for engine, hydraulic and electrical faults. Book a technician today.',
    descAr:
      'صيانة وإصلاح الرافعات الشوكية في دبي والإمارات بأيدي فنيين ذوي خبرة للمحركات والهيدروليك والكهرباء في الورشة والموقع.',
    h1En: 'Forklift Repair & Maintenance in Dubai',
    h1Ar: 'صيانة وإصلاح الرافعات الشوكية في دبي',
    image: '/images/fleet/forklift-repair-maintenance-dubai.webp',
    imageAltEn: 'Technician repairing a forklift hydraulic system in Dubai workshop',
    imageAltAr: 'فني صيانة يقوم بإصلاح النظام الهيدروليكي لرافعة شوكية في دبي',
    indexable: true,
    serviceNameEn: 'Forklift Repair & Maintenance',
    serviceNameAr: 'صيانة وإصلاح الرافعات الشوكية'
  },
  '/used-forklifts/': {
    titleEn: 'Used Forklift for Sale in Dubai | Buy & Sell | Nimra Yousif',
    titleAr: 'رافعات شوكية مستعملة للبيع والشراء في دبي | نمرة يوسف',
    descEn:
      'Buy inspected used forklifts or sell your old forklift in Dubai & UAE. 1–10 ton models, clear condition details and fair prices. Inquire today.',
    descAr:
      'اشترِ رافعة شوكية مستعملة مفحوصة أو بع رافعتك القديمة في دبي والإمارات. موديلات من 1 إلى 10 طن بحالة واضحة وأسعار عادلة.',
    h1En: 'Used Forklifts: Buy & Sell in Dubai',
    h1Ar: 'رافعات شوكية مستعملة: بيع وشراء في دبي',
    image: '/images/fleet/used-forklift-for-sale-dubai.webp',
    imageAltEn: 'Inspected used forklift for sale in Al Qusais, Dubai',
    imageAltAr: 'رافعة شوكية مستعملة مفحوصة للبيع في القصيص دبي',
    indexable: true,
    serviceNameEn: 'Used Forklift Buy & Sell',
    serviceNameAr: 'بيع وشراء الرافعات الشوكية المستعملة'
  },
  '/fleet/': {
    titleEn: 'Forklift, Crane & Machinery Fleet UAE | Nimra Yousif',
    titleAr: 'أسطول الرافعات الشوكية والونش في الإمارات | نمرة يوسف',
    descEn:
      'Browse our fleet: 1–10 ton forklifts, pickup cranes, Bobcat, telehandler, boom lift and recovery trucks. See capacities and request a quote.',
    descAr:
      'تصفح أسطولنا: رافعات شوكية 1–10 طن، ونش بيك أب 2–10 طن، بوبكات، تلي هاندلر، بوم ليفت وشاحنات ريكفري في دبي والإمارات.',
    h1En: 'Our Forklift, Crane & Machinery Fleet',
    h1Ar: 'أسطول الرافعات الشوكية والكرين والمعدات',
    image: '/images/fleet/forklift-fleet-al-qusais-dubai.webp',
    imageAltEn: 'Nimra Yousif 1 to 10 ton forklift, pickup crane and Bobcat fleet in Dubai',
    imageAltAr: 'أسطول نمرة يوسف من الرافعات الشوكية والونش والبوبكات في دبي',
    indexable: true
  },
  '/recovery-services/': {
    titleEn: '24/7 Vehicle Recovery Dubai | 3–10 Ton | Nimra Yousif',
    titleAr: 'ونش ريكفري دبي 24 ساعة | 3–10 طن | نمرة يوسف',
    descEn:
      '24/7 heavy vehicle and machinery recovery in Dubai & UAE with 3–10 ton recovery trucks and trailers. Fast response. Call or WhatsApp now.',
    descAr:
      'خدمة ونش ريكفري 24 ساعة في دبي والإمارات لنقل وسحب المركبات والمعدات بقدرة 3 إلى 10 طن ومقطورات متخصصة. اتصل الآن.',
    h1En: '24/7 Vehicle & Machinery Recovery in Dubai',
    h1Ar: 'ونش ريكفري ونقل المعدات 24 ساعة في دبي',
    image: '/images/fleet/24-7-vehicle-recovery-dubai.webp',
    imageAltEn: '3 to 10 ton recovery truck transporting machinery in Dubai',
    imageAltAr: 'شاحنة ريكفري من 3 إلى 10 طن لنقل المعدات والمركبات في دبي',
    indexable: true,
    serviceNameEn: 'Vehicle & Machinery Recovery (3–10 ton)',
    serviceNameAr: 'ونش ريكفري ونقل المعدات 24 ساعة (3–10 طن)'
  },
  '/get-a-quote/': {
    titleEn: 'Get a Forklift or Crane Quote in Dubai | Nimra Yousif',
    titleAr: 'اطلب عرض سعر رافعة شوكية أو ونش في دبي | نمرة يوسف',
    descEn:
      'Tell us the machine, tonnage, dates and site location. Get a clear forklift, crane or recovery quote fast. Call or WhatsApp us 24/7.',
    descAr:
      'حدد نوع المعدة والوزن المطلوب والمدة وموقع العمل في دبي أو الإمارات لتحصل على عرض سعر واضح وسريع على مدار 24 ساعة.',
    h1En: 'Request a Forklift or Crane Quote',
    h1Ar: 'اطلب عرض سعر رافعة شوكية أو كرين',
    image: '/images/nimra-yousif-forklift-og.png',
    imageAltEn: 'Request a forklift, pickup crane, or recovery quote in Dubai from Nimra Yousif',
    imageAltAr: 'طلب عرض سعر رافعة شوكية أو ونش بيك أب في دبي - نمرة يوسف',
    indexable: true
  },
  '/contact/': {
    titleEn: 'Contact Nimra Yousif | Al Qusais, Dubai',
    titleAr: 'اتصل بنا | نمرة يوسف للرافعات الشوكية القصيص دبي',
    descEn:
      'Visit or call Nimra Yousif in Al Qusais Industrial Area 4, Dubai for forklift rental, repair, used sales, cranes and recovery. Open 24/7.',
    descAr:
      'تواصل مع نمرة يوسف في منطقة القصيص الصناعية 4 بدبي لتأجير وصيانة وبيع وشراء الرافعات الشوكية والونش والريكفري 24 ساعة.',
    h1En: 'Contact Us',
    h1Ar: 'اتصل بنا',
    image: '/images/nimra-yousif-forklift-og.png',
    imageAltEn: 'Nimra Yousif Forklift yard in Al Qusais Industrial Area 4, Dubai',
    imageAltAr: 'موقع نمرة يوسف للرافعات الشوكية في القصيص الصناعية 4 بدبي',
    indexable: true
  },
  '/about/': {
    titleEn: 'About Nimra Yousif Forklift | Since 2000 Dubai UAE',
    titleAr: 'من نحن | نمرة يوسف للرافعات الشوكية منذ 2000 دبي',
    descEn:
      'Operating from Al Qusais Industrial Area 4, Dubai since 2000, Nimra Yousif supplies 1–10 ton forklifts, pickup cranes, repairs & recovery 24/7.',
    descAr:
      'نعمل من منطقة القصيص الصناعية 4 بدبي منذ عام 2000 في تأجير وصيانة وبيع الرافعات الشوكية والونش والريكفري على مدار 24 ساعة.',
    h1En: 'About Nimra Yousif Forklift in Dubai',
    h1Ar: 'عن شركة نمرة يوسف للرافعات الشوكية في دبي',
    image: '/images/fleet/forklift-fleet-al-qusais-dubai.webp',
    imageAltEn: 'Nimra Yousif Forklift equipment yard in Al Qusais, Dubai',
    imageAltAr: 'ساحة معدات نمرة يوسف للرافعات الشوكية في القصيص دبي',
    indexable: true
  },
  '/services/': {
    titleEn: 'Forklift, Crane & Recovery Services UAE | Nimra Yousif',
    titleAr: 'خدمات الرافعات والونش والريكفري في الإمارات | نمرة يوسف',
    descEn:
      'Explore 1–10 ton forklift rental, forklift maintenance, used forklift sales, 2–10 ton pickup cranes, Bobcat, telehandler & 24/7 recovery in UAE.',
    descAr:
      'خدمات تأجير رافعات شوكية 1–10 طن، صيانة، بيع وشراء مستعمل، ونش بيك أب 2–10 طن، بوبكات، تلي هاندلر وريكفري 24 ساعة في الإمارات.',
    h1En: 'Our Forklift, Pickup Crane & Recovery Services',
    h1Ar: 'خدمات تأجير الرافعات الشوكية والونش والريكفري',
    image: '/images/fleet/10-ton-forklift-for-rent-dubai.webp',
    imageAltEn: '10 ton forklift and support fleet services in Dubai UAE',
    imageAltAr: 'خدمات الرافعات الشوكية حتى 10 طن والمعدات في دبي والإمارات',
    indexable: true
  },
  '/faq/': {
    titleEn: 'Forklift Rental, Repair & Crane FAQ | Nimra Yousif UAE',
    titleAr: 'الأسئلة الشائعة عن الرافعات الشوكية والونش | نمرة يوسف',
    descEn:
      'Answers covering 1–10 ton forklift rental, 2–10 ton pickup cranes, forklift repairs, used sales and 24/7 recovery across Dubai and the UAE.',
    descAr:
      'إجابات عن تأجير الرافعات الشوكية 1–10 طن، ونش بيك أب 2–10 طن، صيانة الرافعات، بيع المستعمل وخدمات الريكفري 24 ساعة.',
    h1En: 'Frequently Asked Questions',
    h1Ar: 'الأسئلة الشائعة حول خدماتنا',
    image: '/images/nimra-yousif-forklift-og.png',
    imageAltEn: 'Forklift rental and repair frequently asked questions UAE',
    imageAltAr: 'الأسئلة الشائعة عن تأجير وصيانة الرافعات الشوكية في الإمارات',
    indexable: true
  },
  '/privacy/': {
    titleEn: 'Privacy Policy | Nimra Yousif Forklift UAE',
    titleAr: 'سياسة الخصوصية | نمرة يوسف للرافعات الشوكية',
    descEn:
      'Privacy policy and inquiry data protection standards for Nimra Yousif Forklift rental, repair and equipment services in Dubai and the UAE.',
    descAr:
      'سياسة الخصوصية وحماية بيانات العملاء لطلبات التأجير والصيانة وبيع الرافعات الشوكية في نمرة يوسف بدبي والإمارات.',
    h1En: 'Privacy Policy',
    h1Ar: 'سياسة الخصوصية',
    image: '/images/nimra-yousif-forklift-og.png',
    imageAltEn: 'Nimra Yousif Forklift privacy policy',
    imageAltAr: 'سياسة الخصوصية لشركة نمرة يوسف للرافعات الشوكية',
    indexable: true
  },
  '/terms/': {
    titleEn: 'Terms & Conditions | Nimra Yousif Forklift UAE',
    titleAr: 'الشروط والأحكام | نمرة يوسف للرافعات الشوكية',
    descEn:
      'Rental, safety, maintenance, used forklift buy/sell and recovery terms and conditions for Nimra Yousif Forklift across Dubai and the UAE.',
    descAr:
      'شروط وأحكام تأجير الرافعات الشوكية والصيانة وبيع وشراء المستعمل والريكفري في دبي والإمارات مع نمرة يوسف.',
    h1En: 'Terms & Conditions',
    h1Ar: 'الشروط والأحكام',
    image: '/images/nimra-yousif-forklift-og.png',
    imageAltEn: 'Nimra Yousif Forklift terms and conditions',
    imageAltAr: 'الشروط والأحكام لشركة نمرة يوسف للرافعات الشوكية',
    indexable: true
  },
  '/booking-confirmation/': {
    titleEn: 'Quote Request Received | Nimra Yousif Forklift',
    titleAr: 'تم استلام طلب عرض السعر | نمرة يوسف للرافعات الشوكية',
    descEn:
      'Your equipment rental or service quote request has been received by Nimra Yousif Forklift operations in Al Qusais, Dubai.',
    descAr:
      'تم استلام طلب تأجير المعدات أو عرض السعر بنجاح لدى فريق نمرة يوسف للرافعات الشوكية في القصيص دبي.',
    h1En: 'Quote Request Received',
    h1Ar: 'تم استلام طلبك بنجاح',
    image: '/images/fleet/1-to-10-ton-forklift-rental-dubai.webp',
    imageAltEn: 'Quote request received confirmation',
    imageAltAr: 'تأكيد استلام طلب عرض السعر',
    indexable: false
  }
};

export const LEGACY_ROUTE_MAP: Record<string, string> = {
  '/forklift-rental': '/forklift-rental/',
  '/mobile-crane-rental': '/pickup-crane-rental/',
  '/mobile-crane-rental/': '/pickup-crane-rental/',
  '/pickup-crane-rental': '/pickup-crane-rental/',
  '/repair-services': '/forklift-repair-maintenance/',
  '/repair-services/': '/forklift-repair-maintenance/',
  '/forklift-repair-maintenance': '/forklift-repair-maintenance/',
  '/used-buy-sell': '/used-forklifts/',
  '/used-buy-sell/': '/used-forklifts/',
  '/used-forklifts': '/used-forklifts/',
  '/machinery': '/fleet/',
  '/machinery/': '/fleet/',
  '/fleet': '/fleet/',
  '/recovery-services': '/recovery-services/',
  '/book': '/get-a-quote/',
  '/book/': '/get-a-quote/',
  '/get-a-quote': '/get-a-quote/',
  '/contact': '/contact/',
  '/about': '/about/',
  '/services': '/services/',
  '/faq': '/faq/',
  '/privacy': '/privacy/',
  '/terms': '/terms/',
  '/booking-confirmation': '/booking-confirmation/'
};

export interface MachinerySEOInput {
  id: string;
  slug?: string;
  name_en: string;
  name_ar?: string;
  category?: string;
  capacity?: string;
  model?: string;
  description_en: string;
  description_ar?: string;
  main_image?: string;
  availability_status?: string;
  price?: number | string;
  condition?: string;
}

export function ensureTrailingSlash(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned ? `${cleaned}/` : '/';
}

export function stripArPrefix(rawPath: string): { isAr: boolean; basePath: string } {
  const pathOnly = rawPath.split('?')[0] || '/';
  if (pathOnly === '/ar' || pathOnly === '/ar/') {
    return { isAr: true, basePath: '/' };
  }
  if (pathOnly.startsWith('/ar/')) {
    const rest = pathOnly.slice(3);
    return { isAr: true, basePath: ensureTrailingSlash(rest || '/') };
  }
  return { isAr: false, basePath: ensureTrailingSlash(pathOnly) };
}

export function resolveCanonicalPath(rawPath: string): { isAr: boolean; basePath: string; canonicalPath: string } {
  const { isAr, basePath } = stripArPrefix(rawPath);
  let normalizedBase = basePath;
  if (LEGACY_ROUTE_MAP[basePath]) {
    normalizedBase = LEGACY_ROUTE_MAP[basePath];
  } else if (basePath.startsWith('/machinery/') && basePath !== '/machinery/') {
    const id = basePath.slice('/machinery/'.length).replace(/\/+$/, '');
    normalizedBase = `/fleet/${id}/`;
  }
  const canonicalPath = isAr ? (normalizedBase === '/' ? '/ar/' : `/ar${normalizedBase}`) : normalizedBase;
  return { isAr, basePath: normalizedBase, canonicalPath };
}

export function toLocalizedPath(enPath: string, lang: 'en' | 'ar'): string {
  const clean = ensureTrailingSlash(enPath);
  if (lang === 'ar') {
    return clean === '/' ? '/ar/' : `/ar${clean}`;
  }
  return clean;
}

export interface DynamicContactOverrides {
  address?: string;
  phone?: string;
  email?: string;
}

export function buildHomeBusinessNode(origin: string, contact?: DynamicContactOverrides) {
  const telephone = contact?.phone ? contact.phone.replace(/[^\d+]/g, '') || SITE_PHONE : SITE_PHONE;
  const email = contact?.email || SITE_EMAIL;
  const streetAddress = contact?.address || 'Al Qusais Industrial Area 4, Dubai, United Arab Emirates';

  return {
    '@type': ['LocalBusiness', 'Organization'],
    '@id': `${origin}/#business`,
    name: SITE_NAME_EN,
    url: `${origin}/`,
    logo: `${origin}/images/nimra-yousif-forklift-logo.png`,
    image: `${origin}/images/nimra-yousif-forklift-og.png`,
    description:
      'Forklift rental, forklift repair, used forklift buy & sell, pickup cranes and 24/7 recovery in Dubai and across the UAE.',
    foundingDate: '2000',
    telephone,
    email,
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality: 'Dubai',
      addressRegion: 'Dubai',
      addressCountry: 'AE'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 25.276987,
      longitude: 55.396557
    },
    areaServed: ['Dubai', 'Sharjah', 'Ajman', 'Abu Dhabi', 'United Arab Emirates'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Forklift Rental (1–10 ton)' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pickup Crane Rental (2–10 ton)' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Forklift Repair & Maintenance' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Used Forklift Buy & Sell' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Vehicle & Machinery Recovery' } }
      ]
    }
  };
}

export function buildBreadcrumbSchema(origin: string, canonicalPath: string, isAr: boolean) {
  const { basePath } = stripArPrefix(canonicalPath);
  const homeUrl = isAr ? `${origin}/ar/` : `${origin}/`;
  const homeLabel = isAr ? 'الرئيسية' : 'Home';
  const segments = basePath.split('/').filter(Boolean);

  const labelMap: Record<string, { en: string; ar: string }> = {
    'forklift-rental': { en: 'Forklift Rental', ar: 'تأجير الرافعات الشوكية' },
    'pickup-crane-rental': { en: 'Pickup Crane Rental', ar: 'تأجير ونش وكرين بيك أب' },
    'forklift-repair-maintenance': { en: 'Forklift Repair & Maintenance', ar: 'صيانة وإصلاح الرافعات' },
    'used-forklifts': { en: 'Used Forklifts', ar: 'رافعات شوكية مستعملة' },
    fleet: { en: 'Fleet', ar: 'الأسطول' },
    'recovery-services': { en: 'Recovery & Trailers', ar: 'ونش ريكفري ونقل المعدات' },
    'get-a-quote': { en: 'Get a Quote', ar: 'طلب عرض سعر' },
    contact: { en: 'Contact', ar: 'اتصل بنا' },
    about: { en: 'About Us', ar: 'من نحن' },
    services: { en: 'Services', ar: 'الخدمات' },
    faq: { en: 'FAQ', ar: 'الأسئلة الشائعة' },
    privacy: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
    terms: { en: 'Terms & Conditions', ar: 'الشروط والأحكام' }
  };

  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: homeLabel,
        item: homeUrl
      },
      ...segments.map((seg, idx) => {
        const prefix = isAr ? '/ar' : '';
        const itemPath = `${prefix}/${segments.slice(0, idx + 1).join('/')}/`;
        const mapped = labelMap[seg]?.[isAr ? 'ar' : 'en'] || seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        return {
          '@type': 'ListItem',
          position: idx + 2,
          name: mapped,
          item: `${origin}${itemPath}`
        };
      })
    ]
  };
}

export function buildStructuredDataGraph(
  origin: string,
  canonicalPath: string,
  description: string,
  machineryItem?: MachinerySEOInput | null,
  contact?: DynamicContactOverrides
) {
  const { isAr, basePath } = stripArPrefix(canonicalPath);

  if (basePath === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [buildHomeBusinessNode(origin, contact)]
    };
  }

  const graph: Record<string, any>[] = [buildBreadcrumbSchema(origin, canonicalPath, isAr)];
  const routeSeo = ROUTE_SEO_MAP[basePath];

  if (routeSeo?.serviceNameEn) {
    graph.push({
      '@type': 'Service',
      name: isAr && routeSeo.serviceNameAr ? routeSeo.serviceNameAr : routeSeo.serviceNameEn,
      description,
      provider: { '@id': `${origin}/#business` },
      areaServed: ['Dubai', 'Sharjah', 'Ajman', 'Abu Dhabi', 'United Arab Emirates'],
      url: `${origin}${canonicalPath}`
    });
  } else if (machineryItem && machineryItem.price && machineryItem.condition) {
    const imgUrl = machineryItem.main_image?.startsWith('http')
      ? machineryItem.main_image
      : `${origin}${machineryItem.main_image || '/images/fleet/1-to-10-ton-forklift-rental-dubai.webp'}`;
    graph.push({
      '@type': 'Product',
      name: `${machineryItem.name_en}${machineryItem.capacity ? ` (${machineryItem.capacity})` : ''}`,
      description: machineryItem.description_en,
      image: imgUrl,
      itemCondition: machineryItem.condition,
      brand: { '@type': 'Brand', name: SITE_NAME_EN },
      offers: {
        '@type': 'Offer',
        price: String(machineryItem.price),
        priceCurrency: 'AED',
        availability: 'https://schema.org/InStock',
        url: `${origin}${canonicalPath}`
      }
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}
