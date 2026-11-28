import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

interface RouteSEO {
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  keywords: string;
  image?: string;
}

const ROUTE_SEO_MAP: Record<string, RouteSEO> = {
  '/': {
    titleEn: 'FORKLIFT – Nimra Yousif | Forklift Rental, Repair & Buy/Sell UAE',
    titleAr: 'رافعات شوكية – نمرة يوسف | تأجير وصيانة وبيع وشراء الرافعات الإمارات',
    descEn:
      'Since 2000, FORKLIFT – Nimra Yousif provides 1T–10T forklift rental, 30+ yrs forklift repair, used forklift buy & sell, cranes up to 10T & recovery 24/7 in UAE.',
    descAr:
      'منذ عام 2000 توفر رافعات شوكية – نمرة يوسف تأجير رافعات 1–10 طن، صيانة بخبرة 30+ عاماً، بيع وشراء المستعمل، كرينات حتى 10 طن وريكفري 24/7 في جميع الإمارات.',
    keywords:
      'FORKLIFT Nimra Yousif, forklift rental UAE, 1 to 10 ton forklift Dubai, forklift repair services, used forklift buy sell UAE, crane up to 10 ton, bobcat telehandler boomlift UAE, تأجير رافعات شوكية دبي, نمرة يوسف',
    image: '/images/fleet/forklift.jpg'
  },
  '/about': {
    titleEn: 'About Us Since 2000 | FORKLIFT – Nimra Yousif Dubai UAE',
    titleAr: 'من نحن منذ 2000 | رافعات شوكية – نمرة يوسف دبي الإمارات',
    descEn:
      'Operating since 2000 from Al Qusais Industrial Area 4, Dubai, FORKLIFT – Nimra Yousif delivers 24/7 material handling rentals, repairs & sales across all Emirates.',
    descAr:
      'نعمل منذ عام 2000 من القصيص الصناعية 4 بدبي لتقديم تأجير وصيانة وبيع وشراء الرافعات الشوكية والمعدات على مدار الساعة في جميع الإمارات.',
    keywords:
      'about FORKLIFT Nimra Yousif, Nimra Yousaf Transport LLC, Al Qusais forklift company, UAE forklift rental since 2000, نمرة يوسف رافعات شوكية',
    image: '/images/fleet/forklift-20-ton.jpg'
  },
  '/services': {
    titleEn: 'Rental, Repair & Buy/Sell Services | FORKLIFT – Nimra Yousif UAE',
    titleAr: 'خدمات التأجير والصيانة والبيع | رافعات شوكية – نمرة يوسف',
    descEn:
      'Explore 1–10T forklift rentals, 30+ yrs repair expertise, used equipment buy & sell, cranes up to 10T, trailers, pickups & recovery across Dubai, Abu Dhabi & UAE.',
    descAr:
      'خدمات تأجير رافعات 1–10 طن، صيانة بخبرة 30+ عاماً، بيع وشراء الرافعات المستعملة، كرينات حتى 10 طن، مقطورات، بيك أب وريكفري 24/7 في الإمارات.',
    keywords:
      'forklift rental repair Dubai, used forklift buy sell UAE, crane boomlift telehandler hire, recovery 3 to 10 ton Dubai, خدمات رافعات شوكية نمرة يوسف',
    image: '/images/fleet/forklift-10-ton.jpg'
  },
  '/forklift-rental': {
    titleEn: 'Forklift Rental UAE (1T–10T) | FORKLIFT – Nimra Yousif',
    titleAr: 'تأجير الرافعات الشوكية (1–10 طن) | نمرة يوسف الإمارات',
    descEn:
      'Hire 1T, 2.5T, 3T, 5T, 7T, up to 10T diesel & electric forklifts across Dubai, Abu Dhabi, Sharjah, Ajman, RAK, UAQ, Fujairah & Al Ain with FORKLIFT – Nimra Yousif.',
    descAr:
      'تأجير رافعات شوكية 1، 2.5، 3، 5، 7، حتى 10 طن ديزل وكهرباء في دبي وأبوظبي والشارقة وعجمان ورأس الخيمة وأم القيوين والفجيرة والعين.',
    keywords:
      'forklift 1 ton to 10 ton Dubai, forklift 3 ton UAE, forklift 5 ton Sharjah, forklift 7 ton Abu Dhabi, forklift 10 ton UAE, تأجير رافعات شوكية',
    image: '/images/fleet/forklift-25-ton.jpg'
  },
  '/mobile-crane-rental': {
    titleEn: 'Mobile Cranes (Up to 10T) & Pickup Cranes | FORKLIFT – Nimra Yousif',
    titleAr: 'تأجير الكرينات حتى 10 طن | نمرة يوسف الإمارات',
    descEn:
      'Rent compact mobile cranes up to 10T, 2–10T pickup cranes, boomlifts, manlifts & telehandlers across Dubai & UAE with certified operators from FORKLIFT – Nimra Yousif.',
    descAr:
      'تأجير كرين متنقل حتى 10 طن، بيك أب كرين 2 إلى 10 طن، بوم ليفت، مان ليفت وتلي هاندلر في دبي والإمارات مع مشغلين معتمدين.',
    keywords:
      'crane up to 10 ton UAE, pickup crane 2 to 10 ton Dubai, boomlift manlift rental UAE, telehandler hire Dubai, تأجير كرين متنقل الإمارات',
    image: '/images/fleet/crane.jpg'
  },
  '/repair-services': {
    titleEn: 'Forklift Repair Services (30+ Yrs Expertise) | FORKLIFT – Nimra Yousif',
    titleAr: 'خدمات صيانة وإصلاح الرافعات الشوكية | نمرة يوسف دبي',
    descEn:
      '30+ years expertise in forklift engine, hydraulic, transmission & electrical repair in Al Qusais Dubai & across UAE. 24/7 breakdown response & genuine parts.',
    descAr:
      'خبرة تتجاوز 30 عاماً في صيانة وإصلاح محركات وهيدروليك وكهرباء الرافعات الشوكية في القصيص دبي وجميع الإمارات على مدار الساعة.',
    keywords:
      'forklift repair Dubai, forklift maintenance Al Qusais, forklift mechanic UAE, hydraulic forklift service Dubai, صيانة رافعات شوكية دبي',
    image: '/images/fleet/forklift-15-ton.jpg'
  },
  '/used-buy-sell': {
    titleEn: 'Used Forklifts Buy & Sell UAE | FORKLIFT – Nimra Yousif',
    titleAr: 'بيع وشراء الرافعات الشوكية المستعملة | نمرة يوسف الإمارات',
    descEn:
      'Buy or sell inspected used forklifts (1T–10T) and restored material handling attachments in Dubai & UAE with FORKLIFT – Nimra Yousif. Instant valuation & fair rates.',
    descAr:
      'بيع وشراء الرافعات الشوكية المستعملة المفحوصة وإعادة تأهيل الملحقات ومعدات المناولة في دبي والإمارات بأفضل الأسعار مع نمرة يوسف.',
    keywords:
      'used forklift buy sell UAE, second hand forklift Dubai, used 10 ton forklift Sharjah, forklift attachments restoration UAE, بيع وشراء رافعات شوكية مستعملة',
    image: '/images/fleet/forklift-25-ton.jpg'
  },
  '/machinery': {
    titleEn: 'Full Equipment Catalogue (20+ Units) | FORKLIFT – Nimra Yousif',
    titleAr: 'كتالوج الأسطول الكامل (20+ معدة) | نمرة يوسف الإمارات',
    descEn:
      'Browse 20+ machines: 1–10T forklifts, cranes up to 10T, Bobcat, telehandler, boomlift, manlift, trailers, pickup & 3–10T recovery in UAE.',
    descAr:
      'تصفح أكثر من 20 معدة: رافعات شوكية، كرينات، بوبكات، تلي هاندلر، بوم ليفت، مقطورات، بيك أب وريكفري في جميع الإمارات.',
    keywords:
      'forklift crane trailer recovery catalogue UAE, bobcat shovel JCB pickup rental Dubai, كتالوج معدات نمرة يوسف',
    image: '/images/fleet/forklift.jpg'
  },
  '/book': {
    titleEn: 'Book Forklift, Crane, Repair or Recovery | FORKLIFT – Nimra Yousif',
    titleAr: 'احجز رافعة أو صيانة أو ريكفري أونلاين | نمرة يوسف',
    descEn:
      'Request an instant quote or book forklifts, cranes, Bobcats, trailers, pickups, repair or recovery 24/7 across all UAE Emirates and Al Ain.',
    descAr:
      'اطلب عرض سعر فوري أو احجز رافعة شوكية، كرين، بوبكات، مقطورات، صيانة أو ريكفري على مدار الساعة في جميع الإمارات والعين.',
    keywords:
      'book forklift Dubai, forklift hire quote UAE, book recovery truck Dubai, online equipment request Al Qusais, حجز رافعة شوكية الإمارات',
    image: '/images/fleet/forklift.jpg'
  },
  '/contact': {
    titleEn: 'Contact Al Qusais Dubai 24/7 | FORKLIFT – Nimra Yousif',
    titleAr: 'اتصل بنا 24/7 القصيص دبي | رافعات شوكية – نمرة يوسف',
    descEn:
      'Call +971 55 174 4230 or email info@nimrayousaftransport.com. Visit Al Qusais Industrial Area 4, Dubai for 24/7 forklift rental, repair, cranes & recovery across UAE.',
    descAr:
      'اتصل على 971551744230+ أو راسلنا عبر البريد الإلكتروني. موقعنا في القصيص الصناعية 4 بدبي لخدمات الرافعات والصيانة 24/7 في جميع الإمارات.',
    keywords:
      '+971 55 174 4230, info@nimrayousaftransport.com, Al Qusais Industrial Area 4 forklift, رقم تأجير رافعات شوكية دبي',
    image: '/images/fleet/forklift.jpg'
  },
  '/faq': {
    titleEn: 'Forklift Rental, Repair & Buy/Sell FAQ | FORKLIFT – Nimra Yousif',
    titleAr: 'الأسئلة الشائعة | رافعات شوكية – نمرة يوسف الإمارات',
    descEn:
      'FAQs covering 1–10T forklift rental, compact mobile cranes up to 10T, 30+ yrs repair service, used forklift buy/sell & 24/7 UAE + Al Ain dispatch.',
    descAr:
      'إجابات حول تأجير الرافعات الشوكية 1–10 طن، الكرينات حتى 10 طن، الصيانة، بيع وشراء المستعمل والتغطية في جميع الإمارات والعين.',
    keywords:
      'forklift rental FAQ Dubai, forklift repair questions UAE, used forklift trade in FAQ, أسئلة تأجير وصيانة رافعات شوكية',
    image: '/images/fleet/forklift.jpg'
  }
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const SEO: React.FC = () => {
  const location = useLocation();
  const { lang } = useLanguage();

  useEffect(() => {
    const pathname = location.pathname;
    const isMachineryDetail = pathname.startsWith('/machinery/') && pathname !== '/machinery';

    const fallback: RouteSEO = isMachineryDetail
      ? ROUTE_SEO_MAP['/machinery']
      : ROUTE_SEO_MAP['/'];

    const seo = ROUTE_SEO_MAP[pathname] || fallback;
    const title = lang === 'ar' ? seo.titleAr : seo.titleEn;
    const description = lang === 'ar' ? seo.descAr : seo.descEn;
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${pathname}`;
    const imageUrl = `${origin}${seo.image || '/images/fleet/forklift.jpg'}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', seo.keywords);
    upsertMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1');

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', lang === 'ar' ? 'رافعات شوكية – نمرة يوسف' : 'FORKLIFT – Nimra Yousif');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:locale', lang === 'ar' ? 'ar_AE' : 'en_AE');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);

    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', canonicalUrl, 'en');
    upsertLink('alternate', canonicalUrl, 'ar');

    const scriptId = 'dynamic-route-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const breadcrumbSegments = pathname.split('/').filter(Boolean);
    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${origin}/`
        },
        ...breadcrumbSegments.map((seg, i) => ({
          '@type': 'ListItem',
          position: i + 2,
          name: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          item: `${origin}/${breadcrumbSegments.slice(0, i + 1).join('/')}`
        }))
      ]
    };

    const provider = {
      '@type': 'LocalBusiness',
      name: 'FORKLIFT – Nimra Yousif',
      telephone: '+971551744230',
      email: 'info@nimrayousaftransport.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Al Qusais Industrial Area 4',
        addressLocality: 'Dubai',
        addressCountry: 'AE'
      },
      url: origin
    };

    if (pathname === '/faq') {
      script.textContent = JSON.stringify([
        breadcrumbSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What machinery capacities are available from FORKLIFT – Nimra Yousif?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'We provide forklifts from 1 to 10 tons, pickup cranes from 2 to 10 tons, compact mobile cranes up to 10 tons, machinery transport trailers up to 10 tons, Bobcats, telehandlers, boomlifts, manlifts, pickups (1–10T), recovery trucks (3–10T), shovels, and JCBs.'
              }
            },
            {
              '@type': 'Question',
              name: 'Do you offer forklift repair and used forklift buy & sell services?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. We bring over 30 years of forklift repair expertise plus UAE-wide buying, selling, and restoration of used forklifts and attachments.'
              }
            },
            {
              '@type': 'Question',
              name: 'Where are you located and which UAE areas do you cover?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Our workshop and dispatch yard are in Al Qusais Industrial Area 4, Dubai, serving Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Umm Al Quwain, Fujairah, and Al Ain 24/7.'
              }
            }
          ]
        }
      ]);
    } else if (
      pathname === '/forklift-rental' ||
      pathname === '/mobile-crane-rental' ||
      pathname === '/repair-services' ||
      pathname === '/used-buy-sell'
    ) {
      const serviceNames: Record<string, string> = {
        '/forklift-rental': 'Forklift Rental UAE (1T – 10T)',
        '/mobile-crane-rental': 'Mobile Crane (Up to 10T) & Aerial Lift Rental UAE',
        '/repair-services': 'Forklift Repair & Maintenance Services (30+ Years Experience)',
        '/used-buy-sell': 'Used Forklifts Buy & Sell & Attachment Restoration UAE'
      };
      script.textContent = JSON.stringify([
        breadcrumbSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          serviceType: serviceNames[pathname],
          provider,
          areaServed: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Umm Al Quwain', 'Fujairah', 'Al Ain'],
          description
        }
      ]);
    } else {
      script.textContent = JSON.stringify(breadcrumbSchema);
    }
  }, [location.pathname, lang]);

  return null;
};
