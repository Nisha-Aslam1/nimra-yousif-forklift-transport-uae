import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { Server as SocketIOServer } from 'socket.io';
import { MongoClient, Db } from 'mongodb';
import { fileURLToPath } from 'url';
import {
  FLEET_SEO_IMAGES,
  LEGACY_ROUTE_MAP,
  PRIMARY_DOMAIN,
  ROUTE_SEO_MAP,
  SITE_BRAND_AR,
  SITE_BRAND_EN,
  SITE_EMAIL,
  SITE_NAME_EN,
  SITE_PHONE_DISPLAY,
  buildStructuredDataGraph,
  ensureTrailingSlash,
  formatMachinerySeoDesc,
  formatMachinerySeoTitle,
  resolveCanonicalPath,
  stripArPrefix,
  toLocalizedPath
} from './src/seo/routeMeta';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
    xFrameOptions: false
  })
);
app.use(compression({ threshold: 512 }));
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Optional explicit origin allowlist for cross-origin API calls (no wildcard on auth routes)
app.use('/api', (req, res, next) => {
  const allowedOrigin = (process.env.ALLOWED_ORIGIN || '').trim();
  const origin = req.headers.origin;
  if (allowedOrigin && origin && origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many authentication attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { error: 'Too many requests submitted. Please wait a few minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api', apiLimiter);

const CANONICAL_BASE = (process.env.CANONICAL_BASE_URL || PRIMARY_DOMAIN).replace(/\/+$/, '');

// Single-Hop 301 Canonical Host/Protocol, Legacy Routes, ?lang= & Trailing-Slash Normalization
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  const rawHost = (req.get('host') || '').split(':')[0].toLowerCase();
  const forwardedProto = String(req.get('x-forwarded-proto') || '').split(',')[0].trim().toLowerCase();
  const isLegacyOrWwwHost =
    rawHost === 'www.liftfleetuae.com' ||
    rawHost === 'nimrayousaftransport.com' ||
    rawHost === 'www.nimrayousaftransport.com';
  const isInsecureProdProto =
    forwardedProto === 'http' && (rawHost === 'liftfleetuae.com' || isLegacyOrWwwHost);
  const needsHostRedirect = isLegacyOrWwwHost || isInsecureProdProto;

  const reqPath = req.path || '/';
  if (reqPath === '/robots.txt/' || reqPath === '/sitemap.xml/') {
    const cleanSpecial = reqPath.slice(0, -1);
    return res.redirect(301, `${needsHostRedirect ? CANONICAL_BASE : ''}${cleanSpecial}`);
  }

  if (
    reqPath.startsWith('/api') ||
    reqPath.startsWith('/socket.io') ||
    reqPath.startsWith('/assets') ||
    reqPath.startsWith('/images') ||
    reqPath.startsWith('/cdn-cgi') ||
    reqPath.startsWith('/src/') ||
    reqPath.startsWith('/@') ||
    reqPath.startsWith('/node_modules') ||
    reqPath === '/robots.txt' ||
    reqPath === '/sitemap.xml' ||
    /\.[a-z0-9]+$/i.test(reqPath)
  ) {
    if (reqPath !== '/index.html') {
      if (needsHostRedirect) {
        return res.redirect(301, `${CANONICAL_BASE}${req.originalUrl}`);
      }
      return next();
    }
  }

  const searchParams = new URLSearchParams(
    req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?') + 1) : ''
  );
  const hasLangParam = searchParams.has('lang');
  const queryLangIsAr = searchParams.get('lang') === 'ar';

  if (reqPath === '/index.html') {
    const target = queryLangIsAr ? '/ar/' : '/';
    searchParams.delete('lang');
    const qs = searchParams.toString();
    return res.redirect(301, `${needsHostRedirect ? CANONICAL_BASE : ''}${target}${qs ? `?${qs}` : ''}`);
  }

  const { basePath: rawBase } = stripArPrefix(reqPath);
  const resolved = resolveCanonicalPath(reqPath);
  let targetPath = resolved.canonicalPath;

  if (queryLangIsAr) {
    searchParams.delete('lang');
    targetPath = resolved.basePath === '/' ? '/ar/' : `/ar${resolved.basePath}`;
  } else if (hasLangParam) {
    searchParams.delete('lang');
  }

  const isKnownRouteOrLegacy =
    Boolean(ROUTE_SEO_MAP[resolved.basePath]) ||
    Boolean(LEGACY_ROUTE_MAP[rawBase]) ||
    resolved.basePath === '/admin/' ||
    resolved.basePath.startsWith('/admin/') ||
    (resolved.basePath.startsWith('/fleet/') && resolved.basePath !== '/fleet/') ||
    (rawBase.startsWith('/machinery/') && rawBase !== '/machinery/');

  const remainingQs = searchParams.toString();
  const normalizedSuffix = remainingQs ? `?${remainingQs}` : '';

  if (needsHostRedirect) {
    const finalPath = isKnownRouteOrLegacy ? targetPath : reqPath;
    return res.redirect(301, `${CANONICAL_BASE}${finalPath}${normalizedSuffix}`);
  }

  if (hasLangParam || (isKnownRouteOrLegacy && reqPath !== targetPath)) {
    const finalPath = isKnownRouteOrLegacy ? targetPath : reqPath;
    return res.redirect(301, `${finalPath}${normalizedSuffix}`);
  }

  next();
});

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

const nowIso = new Date().toISOString();

const initialMachinery = [
  {
    id: 'mach-1',
    name_en: 'Forklift 1 Ton to 10 Ton',
    name_ar: 'رافعة شوكية من 1 طن إلى 10 طن',
    slug: 'forklift-1-to-10-ton',
    category: 'forklifts',
    capacity: '1T – 10T',
    model: 'Diesel & Electric Fleet / 2024',
    description_en: 'Complete range of forklifts from 1 to 10 tons available for daily, weekly, and monthly hire across Dubai, Abu Dhabi, Sharjah, Ajman, RAK, UAQ, Fujairah & Al Ain.',
    description_ar: 'مجموعة متكاملة من الرافعات الشوكية من 1 إلى 10 طن متاحة للإيجار اليومي والأسبوعي والشهري في دبي وأبوظبي والشارقة وعجمان ورأس الخيمة وأم القيوين والفجيرة والعين.',
    specifications: {
      capacityRange: '1 Ton – 10 Ton',
      fuelOptions: 'Diesel / Electric / LPG',
      operator: 'Certified Operator Optional',
      availability: '24/7 Dispatch UAE-Wide'
    },
    main_image: '/images/fleet/forklift.webp',
    gallery: ['/images/fleet/forklift.webp', '/images/fleet/forklift-7-ton.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-2',
    name_en: 'Forklift 7 Ton',
    name_ar: 'رافعة شوكية 7 طن',
    slug: 'forklift-7-ton',
    category: 'forklifts',
    capacity: '7 Ton',
    model: 'Heavy Industrial Series / 2024',
    description_en: 'High-performance 7-ton diesel forklift ideal for warehouses, steel yards, container loading, and construction material handling across Dubai and all UAE Emirates.',
    description_ar: 'رافعة شوكية ديزل عالية الأداء سعة 7 طن مثالية للمستودعات وساحات الصلب وتحميل الحاويات ومناولة مواد البناء في دبي وجميع الإمارات.',
    specifications: {
      capacity: '7,000 KG',
      engine: 'Heavy Duty Diesel',
      mastHeight: '4.5 – 5.5 Meters',
      condition: 'Inspected & Certified'
    },
    main_image: '/images/fleet/forklift-7-ton.webp',
    gallery: ['/images/fleet/forklift-7-ton.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-3',
    name_en: 'Forklift 10 Ton',
    name_ar: 'رافعة شوكية 10 طن',
    slug: 'forklift-10-ton',
    category: 'forklifts',
    capacity: '10 Ton',
    model: 'Industrial Heavy Series / 2024',
    description_en: 'Powerful 10-ton heavy forklift engineered for ports, manufacturing plants, precast concrete handling, and heavy logistics yards in the UAE.',
    description_ar: 'رافعة شوكية ثقيلة سعة 10 طن مصممة للموانئ والمصانع ومناولة الخرسانة وساحات اللوجستيات الثقيلة في الإمارات.',
    specifications: {
      capacity: '10,000 KG',
      attachments: 'Side Shifter & Fork Positioner',
      transmission: 'Powershift Automatic',
      condition: 'Ready for Dispatch'
    },
    main_image: '/images/fleet/forklift-10-ton.webp',
    gallery: ['/images/fleet/forklift-10-ton.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-4',
    name_en: 'Forklift 3 Ton',
    name_ar: 'رافعة شوكية 3 طن',
    slug: 'forklift-3-ton',
    category: 'forklifts',
    capacity: '3 Ton',
    model: 'Standard Warehouse Series / 2024',
    description_en: 'Versatile 3-ton diesel and electric forklift for warehouse pallet handling, factory logistics, and tight-space loading across UAE.',
    description_ar: 'رافعة شوكية سعة 3 طن ديزل وكهرباء مثالية لمناولة الطبالي في المستودعات والعمليات اللوجستية في المساحات الضيقة في الإمارات.',
    specifications: {
      capacity: '3,000 KG',
      mastHeight: '3.0 – 4.5 Meters',
      fuelOptions: 'Diesel / Electric',
      condition: 'Certified 24/7 Ready'
    },
    main_image: '/images/fleet/forklift-15-ton.webp',
    gallery: ['/images/fleet/forklift-15-ton.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-5',
    name_en: 'Forklift 5 Ton',
    name_ar: 'رافعة شوكية 5 طن',
    slug: 'forklift-5-ton',
    category: 'forklifts',
    capacity: '5 Ton',
    model: 'Medium Industrial Series / 2024',
    description_en: 'Reliable 5-ton diesel forklift designed for construction materials, machinery parts, and industrial yard operations across all UAE Emirates.',
    description_ar: 'رافعة شوكية ديزل سعة 5 طن مخصصة لمواد البناء والأجزاء الميكانيكية والعمليات الصناعية في جميع إمارات الدولة.',
    specifications: {
      capacity: '5,000 KG',
      loadCenter: '500mm – 600mm',
      cabin: 'Ergonomic Operator Station',
      condition: 'Third-Party Certified'
    },
    main_image: '/images/fleet/forklift-20-ton.webp',
    gallery: ['/images/fleet/forklift-20-ton.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-6',
    name_en: 'Forklift 2.5 Ton Electric',
    name_ar: 'رافعة شوكية كهربائية 2.5 طن',
    slug: 'forklift-2-5-ton-electric',
    category: 'forklifts',
    capacity: '2.5 Ton',
    model: 'Zero-Emission Electric Series / 2024',
    description_en: 'Clean, zero-emission 2.5-ton electric forklift ideal for indoor warehouses, pharmaceutical storage, food logistics, and cold stores in UAE.',
    description_ar: 'رافعة شوكية كهربائية عديمة الانبعاثات سعة 2.5 طن مثالية للمستودعات الداخلية ومستودعات الأدوية والمواد الغذائية في الإمارات.',
    specifications: {
      capacity: '2,500 KG',
      battery: 'High-Efficiency Lithium / Lead-Acid',
      noiseLevel: 'Ultra Quiet / Zero Emissions',
      condition: 'Top Tier Ready'
    },
    main_image: '/images/fleet/forklift-25-ton.webp',
    gallery: ['/images/fleet/forklift-25-ton.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-7',
    name_en: 'Truck-Mounted Crane (2–10 Ton)',
    name_ar: 'ونش كرين محمل على شاحنة (2–10 طن)',
    slug: 'truck-mounted-crane-2-to-10-ton',
    category: 'cranes',
    capacity: '2T – 10T',
    model: 'Hiab & Hydraulic Knuckle Boom',
    description_en: 'Truck-mounted Hiab pickup crane (2 to 10 ton capacity) for site lifting, machinery shifting, container loading, and point-to-point transport across Dubai & UAE.',
    description_ar: 'ونش كرين هياب محمل على شاحنة بقدرة من 2 إلى 10 طن لأعمال الرفع والتحميل ونقل المعدات في دبي وجميع الإمارات.',
    specifications: {
      capacityRange: '2 Ton – 10 Ton',
      boomType: 'Hydraulic Knuckle Boom',
      coverage: 'Dubai, Sharjah, Ajman & Abu Dhabi',
      support: '24/7 Dispatch with Operator'
    },
    main_image: '/images/fleet/truck-mounted-crane-dubai.webp',
    gallery: ['/images/fleet/truck-mounted-crane-dubai.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-8',
    name_en: 'Pickup Crane 2 Ton to 10 Ton',
    name_ar: 'بيك أب كرين من 2 إلى 10 طن',
    slug: 'pickup-crane-2-to-10-ton',
    category: 'cranes',
    capacity: '2T – 10T',
    model: 'Hiab Truck Mounted Crane',
    description_en: 'Versatile truck-mounted pickup cranes (2 to 10 tons) combining lifting and site transport for generators, AC chillers, pallets, and site cabins.',
    description_ar: 'شاحنات بيك أب مزودة برافعة (2 إلى 10 طن) للرفع والنقل السريع للمولدات والمكيفات والمنصات والكرفانات في مواقع العمل.',
    specifications: {
      craneCapacity: '2 Ton – 10 Ton',
      reach: 'Hydraulic Knuckle Boom',
      coverage: 'All 7 Emirates & Al Ain',
      availability: '24/7 Immediate Dispatch'
    },
    main_image: '/images/fleet/pickup-crane.webp',
    gallery: ['/images/fleet/pickup-crane.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-9',
    name_en: 'Bobcat Skid Steer Loader',
    name_ar: 'بوبكات (لودر انزلاقي)',
    slug: 'bobcat-rental',
    category: 'earthmoving',
    capacity: 'Compact Heavy Duty',
    model: 'Bobcat S-Series',
    description_en: 'Agile Bobcat skid steer loaders for tight construction sites, trenching, grading, debris clearing, and warehouse yard cleanup across Dubai and UAE.',
    description_ar: 'معدات بوبكات مرنة للمواقع الضيقة وأعمال التسوية والحفر وتنظيف المواقع في دبي وجميع أنحاء الإمارات.',
    specifications: {
      type: 'Skid Steer Loader',
      attachments: 'Bucket / Sweeper / Breaker',
      operator: 'Experienced Driver Included',
      availability: 'Daily / Weekly / Monthly'
    },
    main_image: '/images/fleet/bobcat.webp',
    gallery: ['/images/fleet/bobcat.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-10',
    name_en: 'Telehandler',
    name_ar: 'تلي هاندلر (رافعة تلسكوبية)',
    slug: 'telehandler-rental',
    category: 'earthmoving',
    capacity: '4T · 14m – 18m Reach',
    model: 'JCB / Manitou Series',
    description_en: 'Telescopic material handlers combining forklift precision with long boom reach for multi-story construction sites, facade work, and industrial yards.',
    description_ar: 'رافعات تلسكوبية تجمع بين دقة الرافعة الشوكية وطول الذراع للوصول إلى الأدوار المرتفعة في مواقع الإنشاءات.',
    specifications: {
      reach: 'Up to 18 Meters',
      capacity: 'Up to 4 Tons',
      drive: '4x4 Rough Terrain',
      attachments: 'Forks / Bucket / Man Basket'
    },
    main_image: '/images/fleet/telehandler.webp',
    gallery: ['/images/fleet/telehandler.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-11',
    name_en: 'Boomlift',
    name_ar: 'بوم ليفت (منصة رفع مفصلية)',
    slug: 'boomlift-rental',
    category: 'earthmoving',
    capacity: '16m – 40m Working Height',
    model: 'JLG / Genie Articulated & Telescopic',
    description_en: 'Articulated and telescopic aerial boomlifts providing safe elevated access for MEP installations, signage, warehouse racking, and building maintenance.',
    description_ar: 'منصات رفع هيدروليكية للعمل في الارتفاعات بأمان تام لأعمال التركيبات والصيانة واللوحات الإعلانية والمستودعات.',
    specifications: {
      workingHeight: '16m to 40m+',
      power: 'Diesel & Electric Options',
      safety: 'Certified Harness Points',
      availability: 'UAE-Wide Delivery'
    },
    main_image: '/images/fleet/boomlift.webp',
    gallery: ['/images/fleet/boomlift.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-12',
    name_en: 'Boom Loader',
    name_ar: 'بوم لودر',
    slug: 'boom-loader-rental',
    category: 'earthmoving',
    capacity: 'Heavy Duty Truck Loader',
    model: 'Multi-Purpose Hydraulic Boom Loader',
    description_en: 'Heavy-duty boom loader trucks for efficient self-loading, unloading, and point-to-point transport of heavy site materials across all UAE Emirates.',
    description_ar: 'شاحنات بوم لودر للتحميل والتفريغ الذاتي ونقل المواد الثقيلة بكفاءة في جميع إمارات الدولة.',
    specifications: {
      boomType: 'Hydraulic Folding / Stiff Boom',
      coverage: 'All 7 Emirates & Al Ain',
      operator: 'Certified Operator Included',
      availability: '24/7 Ready'
    },
    main_image: '/images/fleet/boomloader.webp',
    gallery: ['/images/fleet/boomloader.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-13',
    name_en: 'JCB Manlift',
    name_ar: 'مان ليفت (رافعة أشخاص JCB)',
    slug: 'manlift-rental',
    category: 'earthmoving',
    capacity: 'Scissor & Aerial Access',
    model: 'JCB / Genie Certified Fleet',
    description_en: 'Reliable JCB manlifts and scissor lifts for indoor warehouses, factory ceiling work, electrical maintenance, and outdoor construction jobs.',
    description_ar: 'رافعات أشخاص (مان ليفت) معتمدة للأعمال الداخلية في المستودعات والمصانع وأعمال الصيانة والإنشاءات.',
    specifications: {
      platform: 'Non-Marking / Rough Terrain',
      certification: 'Third-Party Safety Validated',
      power: 'Electric / Diesel',
      availability: 'Same-Day Dispatch'
    },
    main_image: '/images/fleet/manlift.webp',
    gallery: ['/images/fleet/manlift.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-14',
    name_en: 'Wheel Shovel Loader',
    name_ar: 'شيول (جرافة تحميل ثقيلة)',
    slug: 'shovel-rental',
    category: 'earthmoving',
    capacity: '3 – 5 Cubic Meter Bucket',
    model: 'CAT / Komatsu Wheel Loader',
    description_en: 'Powerful wheel shovels for sand shifting, aggregate loading, road works, and bulk earthmoving projects across Dubai, Sharjah, and Abu Dhabi.',
    description_ar: 'جرافات شيول قوية لنقل الرمال وتحميل الحصى وأعمال الطرق والحفريات الكبرى في دبي والشارقة وأبوظبي.',
    specifications: {
      bucket: 'Heavy Duty Rock / Sand Bucket',
      drive: '4WD Articulated',
      operator: 'Skilled Operator Included',
      availability: '24/7 Contract Hire'
    },
    main_image: '/images/fleet/shovel.webp',
    gallery: ['/images/fleet/shovel.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-15',
    name_en: 'JCB Backhoe Loader',
    name_ar: 'جي سي بي (حفارة جرافة JCB)',
    slug: 'jcb-rental',
    category: 'earthmoving',
    capacity: '3CX / 4CX Multi-Purpose',
    model: 'JCB Heavy Backhoe',
    description_en: 'Versatile JCB 3CX/4CX backhoe loaders for excavation, trenching, backfilling, and site utility work with experienced operators.',
    description_ar: 'معدات JCB متعددة المهام لأعمال الحفر والردم وتمديدات الخدمات في مواقع المقاولات.',
    specifications: {
      modelSeries: 'JCB 3CX / 4CX',
      attachments: 'Excavator Bucket & Jackhammer',
      operator: 'Experienced Driver Available',
      availability: 'All UAE Emirates'
    },
    main_image: '/images/fleet/jcb.webp',
    gallery: ['/images/fleet/jcb.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-16',
    name_en: 'Machinery Transport Trailer (Up to 10 Ton)',
    name_ar: 'مقطورة نقل معدات (حتى 10 طن)',
    slug: 'trailer-up-to-10-ton',
    category: 'transport',
    capacity: 'Up to 10 Ton',
    model: 'Heavy-Duty Plant Machinery Carrier',
    description_en: 'Reliable machinery transport trailers rated up to 10 tons for safe relocation of forklifts, Bobcats, generators, and site equipment across UAE highways.',
    description_ar: 'مقطورات نقل معدات بسعة تصل إلى 10 طن لنقل الرافعات والبوبكات والمولدات ومعدات المواقع بأمان عبر طرق الإمارات.',
    specifications: {
      capacity: 'Up to 10 Ton',
      ramps: 'Hydraulic Heavy Loading Ramps',
      permits: 'RTA / DOT Compliant',
      availability: '24/7 UAE-Wide'
    },
    main_image: '/images/fleet/lowbed.webp',
    gallery: ['/images/fleet/lowbed.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-17',
    name_en: 'Flatbed & Heavy Trailer',
    name_ar: 'تريلا ومقطورة مسطحة ثقيلة',
    slug: 'trailer-rental',
    category: 'transport',
    capacity: '40ft – 50ft Flatbed',
    model: 'Heavy Logistics Trailer',
    description_en: '40ft and 50ft flatbed trailers for steel beams, shipping containers, scaffolding, and commercial cargo haulage between ports and industrial zones.',
    description_ar: 'مقطورات مسطحة بطول 40 و50 قدم لنقل الحاويات والحديد والسقالات والبضائع التجارية بين الموانئ والمناطق الصناعية.',
    specifications: {
      length: '12m – 15m Flatbed',
      locks: 'Container Twist Locks Equipped',
      coverage: 'Dubai, Abu Dhabi & All Emirates',
      availability: 'Per Trip or Monthly'
    },
    main_image: '/images/fleet/trailer.webp',
    gallery: ['/images/fleet/trailer.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-18',
    name_en: 'Pickup Truck 1 Ton to 10 Ton',
    name_ar: 'شاحنة بيك أب من 1 إلى 10 طن',
    slug: 'pickup-1-to-10-ton',
    category: 'transport',
    capacity: '1T – 10T',
    model: '3-Ton, 7-Ton & 10-Ton Fleet',
    description_en: 'Fast and affordable 1 to 10 ton pickup trucks for commercial deliveries, warehouse transfers, construction supplies, and express site logistics across UAE.',
    description_ar: 'شاحنات بيك أب من 1 إلى 10 طن للتوصيل السريع ونقل مواد البناء والبضائع التجارية بين المستودعات في جميع الإمارات.',
    specifications: {
      options: '1T, 3T, 7T & 10T Trucks',
      service: 'Point-to-Point & Daily Hire',
      dispatch: '24/7 Express Pickup',
      location: 'Industrial Area, Sharjah (8C67+WH2) & UAE-Wide'
    },
    main_image: '/images/fleet/pickup.webp',
    gallery: ['/images/fleet/pickup.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-19',
    name_en: 'Recovery Truck 3 Ton to 10 Ton',
    name_ar: 'ريكفري إنقاذ من 3 إلى 10 طن',
    slug: 'recovery-3-to-10-ton',
    category: 'transport',
    capacity: '3T – 10T',
    model: 'Heavy Hydraulic Tilt-Bed Recovery',
    description_en: '3 to 10 ton hydraulic recovery trucks equipped for safely transporting forklifts, Bobcats, commercial vehicles, and site machinery 24/7.',
    description_ar: 'شاحنات ريكفري هيدروليكية سعة 3 إلى 10 طن لنقل وإنقاذ الرافعات الشوكية والبوبكات والمركبات التجارية على مدار 24 ساعة.',
    specifications: {
      capacity: '3 Ton – 10 Ton',
      bed: 'Full Hydraulic Slide & Winch',
      responseTime: 'Fast UAE Breakdown Dispatch',
      availability: '24/7 Emergency Ready'
    },
    main_image: '/images/fleet/recovery-3-15.webp',
    gallery: ['/images/fleet/recovery-3-15.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-20',
    name_en: '24/7 Recovery & Breakdown Services',
    name_ar: 'خدمات الريكفري والطوارئ 24/7',
    slug: 'recovery-services-uae',
    category: 'transport',
    capacity: '24/7 Roadside & Machinery Recovery',
    model: 'Rapid Response Recovery Fleet',
    description_en: 'Round-the-clock recovery services for stalled industrial machines, commercial vans, and heavy equipment with immediate dispatch from Industrial Area, Sharjah (8C67+WH2).',
    description_ar: 'خدمات ريكفري وطوارئ على مدار الساعة لنقل المعدات والمركبات المعطلة باستجابة سريعة من المنطقة الصناعية بالشارقة (8C67+WH2) إلى كافة الإمارات.',
    specifications: {
      availability: '24 Hours / 7 Days',
      coverage: 'All 7 UAE Emirates & Al Ain',
      base: '8C67+WH2 - Industrial Area - Sharjah - UAE',
      hotline: '+971 55 174 4230'
    },
    main_image: '/images/fleet/recovery-service.webp',
    gallery: ['/images/fleet/recovery-service.webp'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  }
];

const initialBookings: any[] = [];

const initialInquiries: any[] = [];

const DEFAULT_SITE_SETTINGS = {
  address_en: '8C67+WH2 - Industrial Areas - Industrial Area - Sharjah - United Arab Emirates',
  address_ar: '8C67+WH2 - المنطقة الصناعية - الشارقة - الإمارات العربية المتحدة',
  phone: '+971 55 174 4230',
  whatsapp: '+971 55 174 4230',
  email: 'info@nimrayousaftransport.com',
  whatsapp_label_en: 'WhatsApp 24/7 Dispatch',
  whatsapp_label_ar: 'واتساب 24/7',
  hours_en: 'Open 24/7',
  hours_ar: 'متاح 24/7'
};

// --- Input sanitization helpers (prevent NoSQL operator injection & unsafe URLs) ---
function cleanStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

const AVAILABLE_FLEET_WEBP = (() => {
  try {
    const fleetDir = path.join(__dirname, 'public', 'images', 'fleet');
    if (!fs.existsSync(fleetDir)) return new Set<string>();
    return new Set(fs.readdirSync(fleetDir).filter((f) => f.toLowerCase().endsWith('.webp')));
  } catch {
    return new Set<string>();
  }
})();

function preferWebpAsset(url: string): string {
  const m = /^(\/images\/fleet\/)([^/?#]+)\.jpe?g$/i.exec(url);
  if (m) {
    const webpFile = `${m[2]}.webp`;
    if (AVAILABLE_FLEET_WEBP.has(webpFile)) {
      return `${m[1]}${webpFile}`;
    }
  }
  return url;
}

function normalizeMachineryImages<T extends Record<string, any> | null>(item: T): T {
  if (!item) return item;
  const next: Record<string, any> = { ...item };
  if (typeof next.main_image === 'string') {
    next.main_image = preferWebpAsset(next.main_image);
  }
  if (Array.isArray(next.gallery)) {
    next.gallery = next.gallery.map((g: unknown) => (typeof g === 'string' ? preferWebpAsset(g) : g));
  }
  return next as T;
}

function cleanImageUrl(val: unknown): string {
  const s = cleanStr(val, 500);
  if (!s) return '/images/fleet/forklift.webp';
  if (s.startsWith('/') && !s.startsWith('//')) return preferWebpAsset(s);
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    // ignore invalid URL
  }
  return '/images/fleet/forklift.webp';
}

function cleanPathname(val: unknown): string {
  const s = cleanStr(val, 220);
  if (!s || !s.startsWith('/') || s.startsWith('//')) return '/';
  return s.split('?')[0] || '/';
}

function boundMetric(val: unknown, min: number, max: number, decimals = 0): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  if (val < min || val > max) return null;
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

const ALLOWED_ANALYTICS_EVENTS = new Set([
  'page_view',
  'phone_click',
  'whatsapp_click',
  'quote_form_submit'
]);
const ALLOWED_DEVICES = new Set(['mobile', 'tablet', 'desktop']);
const ALLOWED_CATEGORIES = new Set(['forklifts', 'cranes', 'earthmoving', 'transport']);
const ALLOWED_BOOKING_STATUSES = new Set([
  'New Request',
  'Under Review',
  'Quotation Sent',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled'
]);

// --- Auth & Password Hashing Helpers ---
function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(username: string, role: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: username, role, exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { sub: string; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  if (!safeTimingEqual(sig, expectedSig)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8'));
    if (!decoded || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) return null;
    return { sub: String(decoded.sub || 'admin'), role: String(decoded.role || 'Admin') };
  } catch {
    return null;
  }
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = authHeader.slice(7).trim();
  const session = verifyToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
  (req as any).adminUser = session;
  next();
}

// --- Dual-Mode Database Layer (MongoDB Primary, JSON Fallback for Local Dev Preview) ---
let mongoDb: Db | null = null;
let mongoClient: MongoClient | null = null;

function readJsonDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = {
      machinery: initialMachinery,
      bookings: initialBookings,
      inquiries: initialInquiries,
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
      analyticsEvents: [],
      speedMetrics: [],
      adminCredentials: null
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch {
    return {
      machinery: initialMachinery,
      bookings: initialBookings,
      inquiries: initialInquiries,
      siteSettings: { ...DEFAULT_SITE_SETTINGS },
      analyticsEvents: [],
      speedMetrics: [],
      adminCredentials: null
    };
  }
}

function writeJsonDb(data: any) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

async function initDatabase() {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.log('Database mode: local JSON store (configure MONGODB_URI in .env for MongoDB)');
    return;
  }

  const dbName = (process.env.MONGODB_DB_NAME || 'nimra_forklift').trim();
  mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  await mongoClient.connect();
  mongoDb = mongoClient.db(dbName);

  await mongoDb.collection('machinery').createIndex({ id: 1 }, { unique: true });
  await mongoDb.collection('machinery').createIndex({ slug: 1 });
  await mongoDb.collection('machinery').createIndex({ category: 1 });
  await mongoDb.collection('bookings').createIndex({ id: 1 }, { unique: true });
  await mongoDb.collection('bookings').createIndex({ booking_reference: 1 }, { unique: true });
  await mongoDb.collection('inquiries').createIndex({ id: 1 }, { unique: true });
  await mongoDb.collection('chat_sessions').createIndex({ id: 1 }, { unique: true });
  await mongoDb.collection('chat_sessions').createIndex({ last_message_at: -1 });
  await mongoDb.collection('chat_messages').createIndex({ id: 1 }, { unique: true });
  await mongoDb.collection('chat_messages').createIndex({ session_id: 1, created_at: 1 });
  await mongoDb.collection('site_settings').createIndex({ key: 1 }, { unique: true });
  await mongoDb.collection('analytics_events').createIndex({ created_at: -1 });
  await mongoDb.collection('analytics_events').createIndex({ event: 1, path: 1 });
  await mongoDb.collection('speed_metrics').createIndex({ created_at: -1 });
  await mongoDb.collection('speed_metrics').createIndex({ path: 1 });

  const machCount = await mongoDb.collection('machinery').countDocuments();
  if (machCount === 0) {
    await mongoDb.collection('machinery').insertMany(initialMachinery);
    console.log(`Seeded ${initialMachinery.length} fleet units into MongoDB (${dbName})`);
  }
  const bkCount = await mongoDb.collection('bookings').countDocuments();
  if (bkCount === 0 && initialBookings.length > 0) {
    await mongoDb.collection('bookings').insertMany(initialBookings);
  }
  const inqCount = await mongoDb.collection('inquiries').countDocuments();
  if (inqCount === 0 && initialInquiries.length > 0) {
    await mongoDb.collection('inquiries').insertMany(initialInquiries);
  }
  const settingsDoc = await mongoDb.collection('site_settings').findOne({ key: 'primary' });
  if (!settingsDoc) {
    await mongoDb.collection('site_settings').insertOne({
      key: 'primary',
      ...DEFAULT_SITE_SETTINGS,
      updated_at: new Date().toISOString()
    });
  }

  console.log(`Connected securely to MongoDB database: ${dbName}`);
}

const store = {
  async getMachinery(category?: string, search?: string, includeUnpublished = false) {
    let items: any[];
    if (mongoDb) {
      const filter: Record<string, any> = {};
      if (!includeUnpublished) filter.published = true;
      if (category && category !== 'all' && ALLOWED_CATEGORIES.has(category)) {
        filter.category = category;
      }
      items = await mongoDb.collection('machinery').find(filter, { projection: { _id: 0 } }).toArray();
    } else {
      const db = readJsonDb();
      items = (db.machinery || []).filter((m: any) => (includeUnpublished ? true : m.published));
      if (category && category !== 'all' && ALLOWED_CATEGORIES.has(category)) {
        items = items.filter((m: any) => m.category === category);
      }
    }

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (m: any) =>
          (m.name_en || '').toLowerCase().includes(q) ||
          (m.name_ar || '').includes(search) ||
          (m.description_en || '').toLowerCase().includes(q) ||
          (m.capacity || '').toLowerCase().includes(q)
      );
    }
    return items.map((m) => normalizeMachineryImages(m));
  },

  async getMachineryById(idOrSlug: string) {
    if (mongoDb) {
      const doc = await mongoDb
        .collection('machinery')
        .findOne({ $or: [{ id: idOrSlug }, { slug: idOrSlug }] }, { projection: { _id: 0 } });
      return normalizeMachineryImages(doc);
    }
    const db = readJsonDb();
    const found = (db.machinery || []).find((m: any) => m.id === idOrSlug || m.slug === idOrSlug) || null;
    return normalizeMachineryImages(found);
  },

  async createMachinery(item: any) {
    if (mongoDb) {
      await mongoDb.collection('machinery').insertOne({ ...item });
      return item;
    }
    const db = readJsonDb();
    db.machinery.unshift(item);
    writeJsonDb(db);
    return item;
  },

  async updateMachinery(id: string, updates: Record<string, any>) {
    if (mongoDb) {
      const result = await mongoDb
        .collection('machinery')
        .findOneAndUpdate({ id }, { $set: updates }, { returnDocument: 'after', projection: { _id: 0 } });
      return result;
    }
    const db = readJsonDb();
    const idx = db.machinery.findIndex((m: any) => m.id === id);
    if (idx === -1) return null;
    db.machinery[idx] = { ...db.machinery[idx], ...updates };
    writeJsonDb(db);
    return db.machinery[idx];
  },

  async deleteMachinery(id: string) {
    if (mongoDb) {
      await mongoDb.collection('machinery').deleteOne({ id });
      return true;
    }
    const db = readJsonDb();
    db.machinery = db.machinery.filter((m: any) => m.id !== id);
    writeJsonDb(db);
    return true;
  },

  async getBookings() {
    if (mongoDb) {
      return mongoDb.collection('bookings').find({}, { projection: { _id: 0 } }).sort({ created_at: -1 }).toArray();
    }
    return readJsonDb().bookings || [];
  },

  async createBooking(booking: any) {
    if (mongoDb) {
      await mongoDb.collection('bookings').insertOne({ ...booking });
      return booking;
    }
    const db = readJsonDb();
    db.bookings.unshift(booking);
    writeJsonDb(db);
    return booking;
  },

  async countBookings(): Promise<number> {
    if (mongoDb) {
      return mongoDb.collection('bookings').countDocuments();
    }
    return (readJsonDb().bookings || []).length;
  },

  async updateBookingStatus(id: string, booking_status: string) {
    const updates = { booking_status, updated_at: new Date().toISOString() };
    if (mongoDb) {
      return mongoDb
        .collection('bookings')
        .findOneAndUpdate({ id }, { $set: updates }, { returnDocument: 'after', projection: { _id: 0 } });
    }
    const db = readJsonDb();
    const idx = db.bookings.findIndex((b: any) => b.id === id);
    if (idx === -1) return null;
    db.bookings[idx] = { ...db.bookings[idx], ...updates };
    writeJsonDb(db);
    return db.bookings[idx];
  },

  async deleteBooking(id: string): Promise<boolean> {
    if (mongoDb) {
      const result = await mongoDb.collection('bookings').deleteOne({ id });
      return result.deletedCount > 0;
    }
    const db = readJsonDb();
    const before = (db.bookings || []).length;
    db.bookings = (db.bookings || []).filter((b: any) => b.id !== id);
    if (db.bookings.length === before) return false;
    writeJsonDb(db);
    return true;
  },

  async getInquiries() {
    if (mongoDb) {
      return mongoDb.collection('inquiries').find({}, { projection: { _id: 0 } }).sort({ created_at: -1 }).toArray();
    }
    return readJsonDb().inquiries || [];
  },

  async createInquiry(inquiry: any) {
    if (mongoDb) {
      await mongoDb.collection('inquiries').insertOne({ ...inquiry });
      return inquiry;
    }
    const db = readJsonDb();
    db.inquiries.unshift(inquiry);
    writeJsonDb(db);
    return inquiry;
  },

  async deleteInquiry(id: string): Promise<boolean> {
    if (mongoDb) {
      const result = await mongoDb.collection('inquiries').deleteOne({ id });
      return result.deletedCount > 0;
    }
    const db = readJsonDb();
    const before = (db.inquiries || []).length;
    db.inquiries = (db.inquiries || []).filter((inq: any) => inq.id !== id);
    if (db.inquiries.length === before) return false;
    writeJsonDb(db);
    return true;
  },

  async getAdminCreds(): Promise<{ username: string; hash: string; salt: string } | null> {
    if (mongoDb) {
      return mongoDb
        .collection('admin_credentials')
        .findOne({ key: 'primary' }, { projection: { _id: 0 } }) as any;
    }
    return readJsonDb().adminCredentials || null;
  },

  async saveAdminCredsOnce(username: string, hash: string, salt: string): Promise<boolean> {
    if (mongoDb) {
      const existing = await mongoDb.collection('admin_credentials').findOne({ key: 'primary' });
      if (existing) return false;
      await mongoDb.collection('admin_credentials').insertOne({
        key: 'primary',
        username,
        hash,
        salt,
        created_at: new Date().toISOString()
      });
      return true;
    }
    const db = readJsonDb();
    if (db.adminCredentials) return false;
    db.adminCredentials = { username, hash, salt, created_at: new Date().toISOString() };
    writeJsonDb(db);
    return true;
  },

  async createChatSession(session: any) {
    if (mongoDb) {
      await mongoDb.collection('chat_sessions').insertOne({ ...session });
      return session;
    }
    const db = readJsonDb();
    if (!Array.isArray(db.chatSessions)) db.chatSessions = [];
    db.chatSessions.unshift(session);
    writeJsonDb(db);
    return session;
  },

  async getChatSessionRaw(sessionId: string) {
    if (mongoDb) {
      return mongoDb.collection('chat_sessions').findOne({ id: sessionId }, { projection: { _id: 0 } });
    }
    const db = readJsonDb();
    return (db.chatSessions || []).find((s: any) => s.id === sessionId) || null;
  },

  async listChatSessions() {
    if (mongoDb) {
      return mongoDb
        .collection('chat_sessions')
        .find({}, { projection: { _id: 0, session_token: 0 } })
        .sort({ last_message_at: -1 })
        .toArray();
    }
    const db = readJsonDb();
    const list = (db.chatSessions || []).map(({ session_token, ...rest }: any) => rest);
    return list.sort((a: any, b: any) => (b.last_message_at || '').localeCompare(a.last_message_at || ''));
  },

  async updateChatSession(sessionId: string, updates: Record<string, any>) {
    if (mongoDb) {
      return mongoDb
        .collection('chat_sessions')
        .findOneAndUpdate(
          { id: sessionId },
          { $set: updates },
          { returnDocument: 'after', projection: { _id: 0, session_token: 0 } }
        );
    }
    const db = readJsonDb();
    if (!Array.isArray(db.chatSessions)) db.chatSessions = [];
    const idx = db.chatSessions.findIndex((s: any) => s.id === sessionId);
    if (idx === -1) return null;
    db.chatSessions[idx] = { ...db.chatSessions[idx], ...updates };
    writeJsonDb(db);
    const { session_token, ...safe } = db.chatSessions[idx];
    return safe;
  },

  async addChatMessage(msg: any) {
    if (mongoDb) {
      await mongoDb.collection('chat_messages').insertOne({ ...msg });
      return msg;
    }
    const db = readJsonDb();
    if (!Array.isArray(db.chatMessages)) db.chatMessages = [];
    db.chatMessages.push(msg);
    writeJsonDb(db);
    return msg;
  },

  async getChatMessages(sessionId: string) {
    if (mongoDb) {
      return mongoDb
        .collection('chat_messages')
        .find({ session_id: sessionId }, { projection: { _id: 0 } })
        .sort({ created_at: 1 })
        .toArray();
    }
    const db = readJsonDb();
    return (db.chatMessages || [])
      .filter((m: any) => m.session_id === sessionId)
      .sort((a: any, b: any) => (a.created_at || '').localeCompare(b.created_at || ''));
  },

  async deleteChatSession(sessionId: string): Promise<boolean> {
    if (mongoDb) {
      const result = await mongoDb.collection('chat_sessions').deleteOne({ id: sessionId });
      await mongoDb.collection('chat_messages').deleteMany({ session_id: sessionId });
      return result.deletedCount > 0;
    }
    const db = readJsonDb();
    const before = (db.chatSessions || []).length;
    db.chatSessions = (db.chatSessions || []).filter((s: any) => s.id !== sessionId);
    db.chatMessages = (db.chatMessages || []).filter((m: any) => m.session_id !== sessionId);
    if (db.chatSessions.length === before) return false;
    writeJsonDb(db);
    return true;
  },

  async getSiteSettings() {
    if (mongoDb) {
      const doc = await mongoDb
        .collection('site_settings')
        .findOne({ key: 'primary' }, { projection: { _id: 0, key: 0 } });
      return { ...DEFAULT_SITE_SETTINGS, ...(doc || {}) };
    }
    const db = readJsonDb();
    return { ...DEFAULT_SITE_SETTINGS, ...(db.siteSettings || {}) };
  },

  async updateSiteSettings(updates: Record<string, string>) {
    const current = await store.getSiteSettings();
    const merged = {
      ...DEFAULT_SITE_SETTINGS,
      ...current,
      ...updates,
      updated_at: new Date().toISOString()
    };
    if (mongoDb) {
      await mongoDb
        .collection('site_settings')
        .updateOne({ key: 'primary' }, { $set: { key: 'primary', ...merged } }, { upsert: true });
      return merged;
    }
    const db = readJsonDb();
    db.siteSettings = merged;
    writeJsonDb(db);
    return merged;
  },

  async recordAnalyticsEvent(evt: any) {
    if (mongoDb) {
      await mongoDb.collection('analytics_events').insertOne({ ...evt });
      return evt;
    }
    const db = readJsonDb();
    if (!Array.isArray(db.analyticsEvents)) db.analyticsEvents = [];
    db.analyticsEvents.unshift(evt);
    if (db.analyticsEvents.length > 2000) {
      db.analyticsEvents = db.analyticsEvents.slice(0, 2000);
    }
    writeJsonDb(db);
    return evt;
  },

  async recordSpeedMetric(metric: any) {
    if (mongoDb) {
      await mongoDb.collection('speed_metrics').insertOne({ ...metric });
      return metric;
    }
    const db = readJsonDb();
    if (!Array.isArray(db.speedMetrics)) db.speedMetrics = [];
    db.speedMetrics.unshift(metric);
    if (db.speedMetrics.length > 1000) {
      db.speedMetrics = db.speedMetrics.slice(0, 1000);
    }
    writeJsonDb(db);
    return metric;
  },

  async getAnalyticsData(sinceIso: string) {
    if (mongoDb) {
      const [events, speedMetrics] = await Promise.all([
        mongoDb
          .collection('analytics_events')
          .find({ created_at: { $gte: sinceIso } }, { projection: { _id: 0 } })
          .sort({ created_at: -1 })
          .limit(5000)
          .toArray(),
        mongoDb
          .collection('speed_metrics')
          .find({ created_at: { $gte: sinceIso } }, { projection: { _id: 0 } })
          .sort({ created_at: -1 })
          .limit(2000)
          .toArray()
      ]);
      return { events, speedMetrics };
    }
    const db = readJsonDb();
    const events = (db.analyticsEvents || []).filter((e: any) => (e.created_at || '') >= sinceIso);
    const speedMetrics = (db.speedMetrics || []).filter((m: any) => (m.created_at || '') >= sinceIso);
    return { events, speedMetrics };
  }
};

let io: SocketIOServer | null = null;
const activeVisitorSockets = new Map<string, number>();
const activeTelemetrySockets = new Map<
  string,
  { sessionId: string; path: string; lang: 'en' | 'ar'; connectedAt: string }
>();

// ---------- Live call state (offer / ICE cache so the admin app gets the call even if it joins late) ----------
interface ActiveCall {
  sessionId: string;
  callerName: string;
  startedAt: number;
  offer: any | null;
  candidates: any[];
  accepted: boolean;
  answered: boolean;
}
const activeCalls = new Map<string, ActiveCall>();

async function finishCall(
  sessionId: string,
  durationRaw: unknown,
  statusRaw: unknown,
  senderRole: 'visitor' | 'admin',
  senderName: string
) {
  if (!sessionId || !io) return;
  const call = activeCalls.get(sessionId);
  activeCalls.delete(sessionId);

  const duration = Math.max(0, Math.round(Number(durationRaw || 0)));
  const status = cleanStr(statusRaw, 30) || (duration > 0 ? 'completed' : 'ended');

  io.to(`chat:${sessionId}`).emit('call:ended', { sessionId, duration, status });
  io.to('admin-room').emit('call:ended', { sessionId, duration, status });

  // Log the call event in chat only once (both sides send call:end)
  if (!call) return;
  const label =
    status === 'rejected'
      ? '📞 Call declined'
      : status === 'missed'
        ? '📞 Missed voice call'
        : duration > 0
          ? `📞 Voice call completed (${duration}s)`
          : `📞 Voice call ended (${status})`;

  await persistAndBroadcastChatMessage({
    sessionId,
    senderRole,
    senderName,
    text: label,
    type: 'call_event',
    callDuration: duration,
    callStatus: status
  });
}

function replayCallToAdminSocket(adminSocket: any, sessionId: string) {
  const call = activeCalls.get(sessionId);
  if (!call) {
    adminSocket.emit('call:ended', { sessionId, duration: 0, status: 'ended' });
    return;
  }
  call.accepted = true;
  if (call.offer) {
    adminSocket.emit('call:offer', { sessionId, sdp: call.offer, replay: true });
  }
  for (const candidate of call.candidates) {
    adminSocket.emit('call:ice_candidate', { sessionId, candidate, replay: true });
  }
  if (io) {
    io.to(`chat:${sessionId}`).emit('call:accepted', { sessionId });
  }
}

function getRealtimePresenceSnapshot() {
  const uniqueSessions = new Set<string>();
  const pageCounts = new Map<string, number>();
  for (const info of activeTelemetrySockets.values()) {
    uniqueSessions.add(info.sessionId);
    pageCounts.set(info.path, (pageCounts.get(info.path) || 0) + 1);
  }
  const activePages = Array.from(pageCounts.entries())
    .map(([routePath, count]) => ({ path: routePath, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    activeVisitors: uniqueSessions.size,
    activePages
  };
}

function scoreLinear(val: number | null, good: number, poor: number): number | null {
  if (val === null) return null;
  if (val <= good) return 100;
  if (val >= poor) return 0;
  return Math.round(100 * (1 - (val - good) / (poor - good)));
}

function computeSpeedScore(sample: {
  lcp_ms?: number | null;
  inp_ms?: number | null;
  cls?: number | null;
  fcp_ms?: number | null;
  ttfb_ms?: number | null;
}): number | null {
  const weighted: Array<{ score: number; weight: number }> = [];
  const lcpScore = scoreLinear(sample.lcp_ms ?? null, 2500, 4000);
  if (lcpScore !== null) weighted.push({ score: lcpScore, weight: 0.3 });

  const inpScore = scoreLinear(sample.inp_ms ?? null, 200, 500);
  if (inpScore !== null) weighted.push({ score: inpScore, weight: 0.25 });

  const clsScore = scoreLinear(sample.cls ?? null, 0.1, 0.25);
  if (clsScore !== null) weighted.push({ score: clsScore, weight: 0.2 });

  const fcpScore = scoreLinear(sample.fcp_ms ?? null, 1800, 3000);
  if (fcpScore !== null) weighted.push({ score: fcpScore, weight: 0.15 });

  const ttfbScore = scoreLinear(sample.ttfb_ms ?? null, 800, 1800);
  if (ttfbScore !== null) weighted.push({ score: ttfbScore, weight: 0.1 });

  if (weighted.length === 0) return null;
  const totalWeight = weighted.reduce((acc, w) => acc + w.weight, 0);
  const sum = weighted.reduce((acc, w) => acc + w.score * w.weight, 0);
  return Math.round(sum / totalWeight);
}

function getOnlineSessionIds(): string[] {
  return Array.from(activeVisitorSockets.entries())
    .filter(([, count]) => count > 0)
    .map(([id]) => id);
}

function sanitizePublicSession(session: any) {
  if (!session) return null;
  const { session_token, ...rest } = session;
  return {
    ...rest,
    online: (activeVisitorSockets.get(rest.id) || 0) > 0
  };
}

async function persistAndBroadcastChatMessage(params: {
  sessionId: string;
  senderRole: 'visitor' | 'admin';
  senderName: string;
  text?: string;
  clientTempId?: string;
  type?: 'text' | 'voice' | 'call_event';
  audioData?: string;
  audioDuration?: number;
  callDuration?: number;
  callStatus?: string;
}) {
  const {
    sessionId,
    senderRole,
    senderName,
    text,
    clientTempId,
    type = 'text',
    audioData,
    audioDuration,
    callDuration,
    callStatus
  } = params;
  const session = await store.getChatSessionRaw(sessionId);
  if (!session) return null;

  const now = new Date().toISOString();
  const safeText = text || (type === 'voice' ? `🎙️ Voice message (${Math.round(audioDuration || 0)}s)` : '📞 Call event');
  const message: any = {
    id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    session_id: sessionId,
    sender_role: senderRole,
    sender_name: senderName,
    text: safeText,
    type,
    created_at: now
  };

  if (type === 'voice' && audioData) {
    message.audio_data = audioData;
    message.audio_duration = audioDuration || 0;
  }

  if (type === 'call_event') {
    message.call_duration = callDuration || 0;
    message.call_status = callStatus || 'completed';
  }

  await store.addChatMessage(message);

  const nextUnreadAdmin =
    senderRole === 'visitor' ? Number(session.unread_admin_count || 0) + 1 : 0;
  const nextUnreadVisitor =
    senderRole === 'admin' ? Number(session.unread_visitor_count || 0) + 1 : 0;

  const preview =
    type === 'voice'
      ? `🎙️ Voice message (${Math.round(audioDuration || 0)}s)`
      : type === 'call_event'
      ? `📞 Call (${callDuration ? `${Math.round(callDuration)}s` : callStatus || 'ended'})`
      : safeText.slice(0, 120);

  const updatedSession = await store.updateChatSession(sessionId, {
    last_message_preview: preview,
    last_message_at: now,
    status: 'open',
    unread_admin_count: nextUnreadAdmin,
    unread_visitor_count: nextUnreadVisitor
  });

  if (io) {
    const payload = { sessionId, message, clientTempId: clientTempId || undefined };
    io.to(`chat:${sessionId}`).emit('chat:message', payload);
    io.to('admin-room').emit('chat:message', payload);
    if (updatedSession) {
      io.to('admin-room').emit('chat:session_updated', {
        ...updatedSession,
        online: (activeVisitorSockets.get(sessionId) || 0) > 0
      });
    }
  }

  return { message, session: updatedSession };
}

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

function getExpectedTurnstileHostnames(): Set<string> {
  const configured = (process.env.TURNSTILE_HOSTNAMES ?? '')
    .split(',')
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean);

  const isProd = process.env.NODE_ENV === 'production';
  const expected = new Set<string>();

  if (configured.length > 0) {
    for (const host of configured) {
      if (isProd && (host === 'localhost' || host === '127.0.0.1')) continue;
      expected.add(host);
    }
    return expected;
  }

  for (const candidateUrl of [CANONICAL_BASE, process.env.APP_URL || '']) {
    if (!candidateUrl) continue;
    try {
      const host = new URL(candidateUrl).hostname.trim().toLowerCase();
      if (!host) continue;
      if (isProd && (host === 'localhost' || host === '127.0.0.1')) continue;
      expected.add(host);
      if (host === 'liftfleetuae.com') {
        expected.add('www.liftfleetuae.com');
      }
    } catch {
      // ignore invalid URL
    }
  }

  if (!isProd) {
    expected.add('localhost');
    expected.add('127.0.0.1');
  }

  return expected;
}

async function verifyTurnstileToken(
  req: express.Request,
  expectedAction: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const secret = (process.env.TURNSTILE_SECRET ?? '').trim();
  const token = req.body?.['cf-turnstile-response'];
  const expectedHostnames = getExpectedTurnstileHostnames();

  if (
    !secret ||
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > 2048 ||
    expectedHostnames.size === 0
  ) {
    return {
      ok: false,
      status: 403,
      error: !secret
        ? 'Security verification unavailable: TURNSTILE_SECRET is not configured on the server.'
        : 'Please complete the security verification check and try again.'
    };
  }

  const cfIp =
    typeof req.headers['cf-connecting-ip'] === 'string' ? req.headers['cf-connecting-ip'].trim() : '';
  const clientIp = cfIp || req.ip || '';

  let result: any;
  try {
    const body = new URLSearchParams({
      secret,
      response: token
    });
    if (clientIp) {
      body.set('remoteip', clientIp);
    }
    const r = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body
    });
    if (!r.ok) {
      throw new Error(`siteverify ${r.status}`);
    }
    result = await r.json();
  } catch (err) {
    console.error('Turnstile siteverify error:', err);
    return {
      ok: false,
      status: 403,
      error: 'Security verification failed. Please retry the check.'
    };
  }

  const verifiedHostname =
    typeof result?.hostname === 'string' ? result.hostname.trim().toLowerCase() : '';

  if (
    !result?.success ||
    result?.action !== expectedAction ||
    !expectedHostnames.has(verifiedHostname)
  ) {
    return {
      ok: false,
      status: 403,
      error: 'Security verification could not be validated. Please refresh the check and try again.'
    };
  }

  return { ok: true };
}

// --- Public API Routes ---
app.get('/api/health', async (req, res) => {
  res.json({
    status: 'ok',
    database: mongoDb ? 'mongodb' : 'local',
    time: new Date().toISOString()
  });
});

// WebRTC ICE servers (STUN + optional TURN from env) — used by website AND Android admin app
app.get('/api/rtc-config', (_req, res) => {
  const iceServers: any[] = [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
  ];
  const turnUrl = (process.env.TURN_URL || '').trim();
  if (turnUrl) {
    iceServers.push({
      urls: turnUrl.split(',').map((s) => s.trim()).filter(Boolean),
      username: (process.env.TURN_USERNAME || '').trim(),
      credential: (process.env.TURN_CREDENTIAL || '').trim()
    });
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ iceServers });
});

app.get('/api/settings', async (req, res) => {
  try {
    const settings = await store.getSiteSettings();
    res.setHeader('Cache-Control', 'no-store');
    res.json(settings);
  } catch (err) {
    console.error('Error loading site settings:', err);
    res.status(500).json({ error: 'Unable to fetch site settings.' });
  }
});

app.post('/api/analytics/collect', async (req, res) => {
  try {
    const kind = cleanStr(req.body?.kind, 20);
    const sessionId = cleanStr(req.body?.sessionId, 80) || 'anon';
    const routePath = cleanPathname(req.body?.path);
    const lang: 'en' | 'ar' = req.body?.lang === 'ar' || routePath.startsWith('/ar') ? 'ar' : 'en';
    const rawDevice = cleanStr(req.body?.device, 20);
    const device = ALLOWED_DEVICES.has(rawDevice) ? rawDevice : 'desktop';
    const now = new Date().toISOString();

    if (kind === 'event') {
      const event = cleanStr(req.body?.event, 40);
      if (!ALLOWED_ANALYTICS_EVENTS.has(event)) {
        return res.status(400).json({ error: 'Invalid analytics event.' });
      }
      const record = {
        id: `evt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        event,
        session_id: sessionId,
        path: routePath,
        lang,
        device,
        referrer: cleanStr(req.body?.referrer, 200),
        location_label: cleanStr(req.body?.meta?.location, 80),
        created_at: now
      };
      await store.recordAnalyticsEvent(record);
      if (io) {
        io.to('admin-room').emit('analytics:event', record);
      }
      return res.status(201).json({ success: true });
    }

    if (kind === 'speed') {
      const m = req.body?.metrics || {};
      const lcp_ms = boundMetric(m.lcpMs, 0, 120000, 0);
      const cls = boundMetric(m.cls, 0, 50, 4);
      const inp_ms = boundMetric(m.inpMs, 0, 120000, 0);
      const fcp_ms = boundMetric(m.fcpMs, 0, 120000, 0);
      const ttfb_ms = boundMetric(m.ttfbMs, 0, 120000, 0);
      const dom_load_ms = boundMetric(m.domLoadMs, 0, 120000, 0);

      if (lcp_ms === null && fcp_ms === null && ttfb_ms === null && cls === null && inp_ms === null) {
        return res.status(400).json({ error: 'No valid speed metrics supplied.' });
      }

      const score = computeSpeedScore({ lcp_ms, inp_ms, cls, fcp_ms, ttfb_ms });
      const record = {
        id: `spd-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        session_id: sessionId,
        path: routePath,
        lang,
        device,
        lcp_ms,
        cls,
        inp_ms,
        fcp_ms,
        ttfb_ms,
        dom_load_ms,
        score,
        created_at: now
      };
      await store.recordSpeedMetric(record);
      if (io) {
        io.to('admin-room').emit('speed:metric', record);
      }
      return res.status(201).json({ success: true });
    }

    return res.status(400).json({ error: 'Invalid telemetry kind.' });
  } catch (err) {
    console.error('Error collecting telemetry:', err);
    res.status(500).json({ error: 'Unable to record telemetry.' });
  }
});

app.get('/api/machinery', async (req, res) => {
  try {
    const category = cleanStr(req.query.category, 40);
    const search = cleanStr(req.query.search, 120);
    const items = await store.getMachinery(category || undefined, search || undefined, false);
    res.json(items);
  } catch (err) {
    console.error('Error loading machinery:', err);
    res.status(500).json({ error: 'Unable to fetch fleet catalogue.' });
  }
});

app.get('/api/machinery/:id', async (req, res) => {
  try {
    const id = cleanStr(req.params.id, 100);
    if (!id) return res.status(400).json({ error: 'Invalid machinery ID' });
    const item = await store.getMachineryById(id);
    if (!item) return res.status(404).json({ error: 'Machinery not found' });
    res.json(item);
  } catch (err) {
    console.error('Error loading machinery detail:', err);
    res.status(500).json({ error: 'Unable to fetch machinery details.' });
  }
});

// Public Booking Submission
app.post('/api/bookings', writeLimiter, async (req, res) => {
  try {
    const verification = await verifyTurnstileToken(req, 'quote');
    if (!verification.ok) {
      return res.status(verification.status).json({ error: verification.error });
    }

    const customer_name = cleanStr(req.body?.customer_name, 120);
    const company_name = cleanStr(req.body?.company_name, 140);
    const phone = cleanStr(req.body?.phone, 40);
    const whatsapp = cleanStr(req.body?.whatsapp, 40) || phone;
    const email = cleanStr(req.body?.email, 140);
    const machinery_id = cleanStr(req.body?.machinery_id, 80) || 'general';
    const machinery_category = cleanStr(req.body?.machinery_category, 60) || 'forklifts';
    const capacity = cleanStr(req.body?.capacity, 80) || 'Standard';
    const rental_start_date = cleanStr(req.body?.rental_start_date, 30);
    const rental_duration = cleanStr(req.body?.rental_duration, 60) || '1 Month';
    const rental_type = cleanStr(req.body?.rental_type, 40) || 'Monthly';
    const emirate = cleanStr(req.body?.emirate, 60);
    const project_location = cleanStr(req.body?.project_location, 200) || emirate;
    const operator_required = cleanStr(req.body?.operator_required, 40) || 'Yes';
    const additional_requirements = cleanStr(req.body?.additional_requirements, 1000);

    if (!customer_name || !phone || !emirate || !rental_start_date) {
      return res
        .status(400)
        .json({ error: 'Missing required booking fields (customer_name, phone, emirate, rental_start_date).' });
    }

    const count = (await store.countBookings()) + 1;
    const booking_reference = `NIMRA-2026-${String(count).padStart(6, '0')}`;

    const newBooking = {
      id: `bk-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      booking_reference,
      customer_name,
      company_name,
      phone,
      whatsapp,
      email,
      machinery_id,
      machinery_category,
      capacity,
      rental_start_date,
      rental_duration,
      rental_type,
      emirate,
      project_location,
      operator_required,
      additional_requirements,
      booking_status: 'New Request',
      admin_notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await store.createBooking(newBooking);

    if (io) {
      io.to('admin-room').emit('booking:new', newBooking);
    }

    res.status(201).json({
      success: true,
      message: 'Rental booking request submitted successfully.',
      booking: {
        booking_reference: newBooking.booking_reference,
        customer_name: newBooking.customer_name,
        machinery_category: newBooking.machinery_category
      }
    });
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ error: 'Unable to submit booking request.' });
  }
});

// Public Contact Inquiry Submission
app.post('/api/inquiries', writeLimiter, async (req, res) => {
  try {
    const verification = await verifyTurnstileToken(req, 'contact');
    if (!verification.ok) {
      return res.status(verification.status).json({ error: verification.error });
    }

    const name = cleanStr(req.body?.name, 120);
    const phone = cleanStr(req.body?.phone, 40);
    const email = cleanStr(req.body?.email, 140);
    const message = cleanStr(req.body?.message, 2000);

    if (!name || !phone || !message) {
      return res.status(400).json({ error: 'Missing required fields (name, phone, message).' });
    }

    const newInq = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      phone,
      email,
      message,
      status: 'New',
      created_at: new Date().toISOString()
    };

    await store.createInquiry(newInq);
    if (io) {
      io.to('admin-room').emit('inquiry:new', newInq);
    }
    res.status(201).json({ success: true });
  } catch (err) {
    console.error('Error creating inquiry:', err);
    res.status(500).json({ error: 'Unable to submit inquiry.' });
  }
});

// --- Public Live Chat Widget Routes ---
app.post('/api/chat/start', writeLimiter, async (req, res) => {
  try {
    const verification = await verifyTurnstileToken(req, 'live_chat');
    if (!verification.ok) {
      return res.status(verification.status).json({ error: verification.error });
    }

    const visitor_name = cleanStr(req.body?.visitor_name, 100);
    const visitor_phone = cleanStr(req.body?.visitor_phone, 40);
    const emirate = cleanStr(req.body?.emirate, 60) || 'Dubai';
    const equipment_interest = cleanStr(req.body?.equipment_interest, 120) || 'Forklift / Equipment Inquiry';
    const initial_message = cleanStr(req.body?.initial_message, 1500);

    if (!visitor_name || !visitor_phone) {
      return res.status(400).json({ error: 'Name and phone / WhatsApp number are required to start live chat.' });
    }

    const now = new Date().toISOString();
    const sessionId = `chat-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const sessionToken = crypto.randomBytes(24).toString('hex');

    const newSession = {
      id: sessionId,
      session_token: sessionToken,
      visitor_name,
      visitor_phone,
      emirate,
      equipment_interest,
      status: 'open',
      unread_admin_count: initial_message ? 1 : 0,
      unread_visitor_count: 0,
      last_message_preview: initial_message ? initial_message.slice(0, 120) : `Started inquiry (${equipment_interest})`,
      last_message_at: now,
      created_at: now
    };

    await store.createChatSession(newSession);

    const currentSettings = await store.getSiteSettings();
    const messages: any[] = [];
    const welcomeMsg = {
      id: `msg-${Date.now()}-sys`,
      session_id: sessionId,
      sender_role: 'admin',
      sender_name: 'FORKLIFT — Nimra Yousif Dispatch',
      text: `Marhaba ${visitor_name}! Our UAE dispatch team (${currentSettings.address_en}) has received your live inquiry and will reply here shortly. Urgent hotline: ${currentSettings.phone}.`,
      created_at: now
    };
    await store.addChatMessage(welcomeMsg);
    messages.push(welcomeMsg);

    if (initial_message) {
      const firstUserMsg = {
        id: `msg-${Date.now() + 1}-${crypto.randomBytes(3).toString('hex')}`,
        session_id: sessionId,
        sender_role: 'visitor',
        sender_name: visitor_name,
        text: initial_message,
        created_at: new Date(Date.now() + 5).toISOString()
      };
      await store.addChatMessage(firstUserMsg);
      messages.push(firstUserMsg);
    }

    const safeSession = sanitizePublicSession(newSession);
    if (io) {
      io.to('admin-room').emit('chat:new_session', safeSession);
      if (messages.length > 1) {
        io.to('admin-room').emit('chat:message', { sessionId, message: messages[1] });
      }
    }

    res.status(201).json({
      sessionId,
      sessionToken,
      session: safeSession,
      messages
    });
  } catch (err) {
    console.error('Error starting live chat:', err);
    res.status(500).json({ error: 'Unable to start live chat session.' });
  }
});

app.post('/api/chat/history', async (req, res) => {
  try {
    const sessionId = cleanStr(req.body?.sessionId, 100);
    const sessionToken = cleanStr(req.body?.sessionToken, 120);
    if (!sessionId || !sessionToken) {
      return res.status(400).json({ error: 'Invalid chat credentials.' });
    }
    const session = await store.getChatSessionRaw(sessionId);
    if (!session || !safeTimingEqual(sessionToken, String(session.session_token || ''))) {
      return res.status(401).json({ error: 'Chat session expired or invalid.' });
    }
    const messages = await store.getChatMessages(sessionId);
    await store.updateChatSession(sessionId, { unread_visitor_count: 0 });
    res.json({ session: sanitizePublicSession(session), messages });
  } catch (err) {
    console.error('Error loading chat history:', err);
    res.status(500).json({ error: 'Unable to load chat history.' });
  }
});

app.post('/api/chat/message', writeLimiter, async (req, res) => {
  try {
    const sessionId = cleanStr(req.body?.sessionId, 100);
    const sessionToken = cleanStr(req.body?.sessionToken, 120);
    const text = cleanStr(req.body?.text, 1500);
    if (!sessionId || !sessionToken || !text) {
      return res.status(400).json({ error: 'Session ID, token, and message text are required.' });
    }
    const session = await store.getChatSessionRaw(sessionId);
    if (!session || !safeTimingEqual(sessionToken, String(session.session_token || ''))) {
      return res.status(401).json({ error: 'Unauthorized chat session.' });
    }
    const result = await persistAndBroadcastChatMessage({
      sessionId,
      senderRole: 'visitor',
      senderName: session.visitor_name || 'Client',
      text
    });
    res.status(201).json(result);
  } catch (err) {
    console.error('Error sending chat message:', err);
    res.status(500).json({ error: 'Unable to send chat message.' });
  }
});

app.post('/api/chat/voice', writeLimiter, async (req, res) => {
  try {
    const sessionId = cleanStr(req.body?.sessionId, 100);
    const sessionToken = cleanStr(req.body?.sessionToken, 120);
    const audioData = typeof req.body?.audioData === 'string' ? req.body.audioData : '';
    const duration = Math.min(300, Math.max(1, Number(req.body?.duration || 0)));
    const clientTempId = cleanStr(req.body?.clientTempId, 80);
    if (!sessionId || !sessionToken || !audioData) {
      return res.status(400).json({ error: 'Session ID, token, and audioData are required.' });
    }
    const session = await store.getChatSessionRaw(sessionId);
    if (!session || !safeTimingEqual(sessionToken, String(session.session_token || ''))) {
      return res.status(401).json({ error: 'Unauthorized chat session.' });
    }
    const result = await persistAndBroadcastChatMessage({
      sessionId,
      senderRole: 'visitor',
      senderName: session.visitor_name || 'Client',
      type: 'voice',
      audioData,
      audioDuration: duration,
      clientTempId
    });
    res.status(201).json(result);
  } catch (err) {
    console.error('Error sending chat voice message:', err);
    res.status(500).json({ error: 'Unable to send voice message.' });
  }
});

// --- Admin Authentication Routes ---
app.get('/api/admin/auth-status', async (req, res) => {
  try {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      return res.json({ configured: true });
    }
    const creds = await store.getAdminCreds();
    res.json({ configured: Boolean(creds) });
  } catch {
    res.json({ configured: true });
  }
});

app.post('/api/admin/setup', authLimiter, async (req, res) => {
  try {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      return res.status(403).json({ error: 'Administrator credentials are already managed via environment configuration.' });
    }

    const username = cleanStr(req.body?.username, 60) || 'admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const { hash, salt } = hashPassword(password);
    const saved = await store.saveAdminCredsOnce(username, hash, salt);
    if (!saved) {
      return res.status(403).json({ error: 'Admin account has already been initialized.' });
    }

    const token = signToken(username, 'Superadmin');
    res.status(201).json({ success: true, token, user: { name: username, role: 'Superadmin' } });
  } catch (err) {
    console.error('Admin setup error:', err);
    res.status(500).json({ error: 'Unable to complete admin setup.' });
  }
});

app.post('/api/admin/login', authLimiter, async (req, res) => {
  try {
    const username = cleanStr(req.body?.username, 80);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    const envUser = (process.env.ADMIN_USERNAME || 'admin').trim();

    if (envPass) {
      if (safeTimingEqual(username, envUser) && safeTimingEqual(password, envPass)) {
        const token = signToken(username, 'Superadmin');
        return res.json({ success: true, token, user: { name: username, role: 'Superadmin' } });
      }
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const creds = await store.getAdminCreds();
    if (!creds) {
      return res.status(403).json({ error: 'Admin account not yet configured. Complete first-time setup first.' });
    }

    const { hash } = hashPassword(password, creds.salt);
    if (safeTimingEqual(username, creds.username) && safeTimingEqual(hash, creds.hash)) {
      const token = signToken(username, 'Superadmin');
      return res.json({ success: true, token, user: { name: username, role: 'Superadmin' } });
    }

    res.status(401).json({ error: 'Invalid administrator credentials.' });
  } catch (err) {
    console.error('Admin login error:', err);
    res.status(500).json({ error: 'Authentication failed.' });
  }
});

// --- Protected Admin Routes ---
app.get('/api/bookings', requireAdmin, async (req, res) => {
  const bookings = await store.getBookings();
  res.json(bookings);
});

app.put('/api/bookings/:id', requireAdmin, async (req, res) => {
  try {
    const id = cleanStr(req.params.id, 100);
    const status = cleanStr(req.body?.booking_status, 40);
    if (!id || !ALLOWED_BOOKING_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid booking ID or status.' });
    }
    const updated = await store.updateBookingStatus(id, status);
    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    res.json(updated);
  } catch (err) {
    console.error('Error updating booking:', err);
    res.status(500).json({ error: 'Unable to update booking status.' });
  }
});

app.delete('/api/bookings/:id', requireAdmin, async (req, res) => {
  try {
    const id = cleanStr(req.params.id, 100);
    if (!id) return res.status(400).json({ error: 'Invalid booking ID.' });
    const deleted = await store.deleteBooking(id);
    if (!deleted) return res.status(404).json({ error: 'Booking not found' });
    if (io) {
      io.to('admin-room').emit('booking:deleted', { id });
    }
    res.json({ success: true, id });
  } catch (err) {
    console.error('Error deleting booking:', err);
    res.status(500).json({ error: 'Unable to delete booking.' });
  }
});

app.get('/api/inquiries', requireAdmin, async (req, res) => {
  const inquiries = await store.getInquiries();
  res.json(inquiries);
});

app.delete('/api/inquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = cleanStr(req.params.id, 100);
    if (!id) return res.status(400).json({ error: 'Invalid inquiry ID.' });
    const deleted = await store.deleteInquiry(id);
    if (!deleted) return res.status(404).json({ error: 'Inquiry not found' });
    if (io) {
      io.to('admin-room').emit('inquiry:deleted', { id });
    }
    res.json({ success: true, id });
  } catch (err) {
    console.error('Error deleting inquiry:', err);
    res.status(500).json({ error: 'Unable to delete inquiry.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const updates: Record<string, string> = {};
    const fields: Array<[string, number]> = [
      ['address_en', 240],
      ['address_ar', 240],
      ['phone', 40],
      ['whatsapp', 40],
      ['email', 140],
      ['whatsapp_label_en', 80],
      ['whatsapp_label_ar', 80],
      ['hours_en', 80],
      ['hours_ar', 80]
    ];

    for (const [key, maxLen] of fields) {
      if (typeof req.body?.[key] === 'string') {
        const val = cleanStr(req.body[key], maxLen);
        if (!val) {
          return res.status(400).json({ error: `${key} cannot be empty.` });
        }
        if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          return res.status(400).json({ error: 'Invalid email address format.' });
        }
        updates[key] = val;
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid settings fields provided.' });
    }

    const saved = await store.updateSiteSettings(updates);
    if (io) {
      io.emit('settings:updated', saved);
    }
    res.json({ success: true, settings: saved });
  } catch (err) {
    console.error('Error updating site settings:', err);
    res.status(500).json({ error: 'Unable to save site settings.' });
  }
});

app.get('/api/admin/analytics', requireAdmin, async (req, res) => {
  try {
    const rawDays = Number(req.query.days);
    const days = Number.isFinite(rawDays) ? Math.min(90, Math.max(1, Math.round(rawDays))) : 30;
    const sinceIso = new Date(Date.now() - days * 86400000).toISOString();
    const todayPrefix = new Date().toISOString().slice(0, 10);

    const { events, speedMetrics } = await store.getAnalyticsData(sinceIso);

    const pageViews = events.filter((e: any) => e.event === 'page_view');
    const uniqueSessions = new Set(events.map((e: any) => e.session_id).filter(Boolean)).size;
    const todayPageViews = pageViews.filter((e: any) => String(e.created_at || '').startsWith(todayPrefix)).length;

    const conversions = {
      phoneClicks: events.filter((e: any) => e.event === 'phone_click').length,
      whatsappClicks: events.filter((e: any) => e.event === 'whatsapp_click').length,
      quoteSubmits: events.filter((e: any) => e.event === 'quote_form_submit').length
    };

    const pageCountMap = new Map<string, number>();
    const devices = { mobile: 0, tablet: 0, desktop: 0 };
    const languages = { en: 0, ar: 0 };
    const dailyMap = new Map<string, number>();

    for (const evt of pageViews) {
      const p = evt.path || '/';
      pageCountMap.set(p, (pageCountMap.get(p) || 0) + 1);
      if (evt.device === 'mobile' || evt.device === 'tablet' || evt.device === 'desktop') {
        devices[evt.device as keyof typeof devices] += 1;
      }
      if (evt.lang === 'ar') languages.ar += 1;
      else languages.en += 1;

      const dayKey = String(evt.created_at || '').slice(0, 10);
      if (dayKey) dailyMap.set(dayKey, (dailyMap.get(dayKey) || 0) + 1);
    }

    const topPages = Array.from(pageCountMap.entries())
      .map(([routePath, views]) => ({ path: routePath, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 12);

    const dailySeries = Array.from(dailyMap.entries())
      .map(([date, views]) => ({ date, views }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const avgOf = (vals: number[]) =>
      vals.length ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 100) / 100 : null;
    const avgFloat = (vals: number[]) =>
      vals.length ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10000) / 10000 : null;
    const p75Of = (vals: number[]) => {
      if (!vals.length) return null;
      const sorted = [...vals].sort((a, b) => a - b);
      const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.75));
      return sorted[idx];
    };

    const numList = (field: string): number[] =>
      speedMetrics.map((m: any) => m[field]).filter((v: any): v is number => typeof v === 'number' && Number.isFinite(v));

    const lcpVals = numList('lcp_ms');
    const clsVals = numList('cls');
    const inpVals = numList('inp_ms');
    const fcpVals = numList('fcp_ms');
    const ttfbVals = numList('ttfb_ms');
    const domVals = numList('dom_load_ms');
    const scoreVals = numList('score');

    const averages = {
      lcpMs: avgOf(lcpVals),
      cls: avgFloat(clsVals),
      inpMs: avgOf(inpVals),
      fcpMs: avgOf(fcpVals),
      ttfbMs: avgOf(ttfbVals),
      domLoadMs: avgOf(domVals)
    };

    const p75 = {
      lcpMs: p75Of(lcpVals),
      cls: p75Of(clsVals),
      inpMs: p75Of(inpVals),
      fcpMs: p75Of(fcpVals),
      ttfbMs: p75Of(ttfbVals)
    };

    const performanceScore =
      scoreVals.length > 0
        ? Math.round(scoreVals.reduce((s: number, v: number) => s + v, 0) / scoreVals.length)
        : computeSpeedScore({
            lcp_ms: averages.lcpMs,
            inp_ms: averages.inpMs,
            cls: averages.cls,
            fcp_ms: averages.fcpMs,
            ttfb_ms: averages.ttfbMs
          });

    const status =
      performanceScore === null
        ? 'no-data'
        : performanceScore >= 90
          ? 'good'
          : performanceScore >= 50
            ? 'needs-improvement'
            : 'poor';

    const routeSpeedBuckets = new Map<string, any[]>();
    for (const s of speedMetrics) {
      const p = s.path || '/';
      if (!routeSpeedBuckets.has(p)) routeSpeedBuckets.set(p, []);
      routeSpeedBuckets.get(p)!.push(s);
    }

    const byRoute = Array.from(routeSpeedBuckets.entries())
      .map(([routePath, list]) => {
        const pick = (k: string) => list.map((x) => x[k]).filter((v): v is number => typeof v === 'number');
        return {
          path: routePath,
          samples: list.length,
          avgLcpMs: avgOf(pick('lcp_ms')),
          avgCls: avgFloat(pick('cls')),
          avgInpMs: avgOf(pick('inp_ms')),
          avgTtfbMs: avgOf(pick('ttfb_ms')),
          score: avgOf(pick('score'))
        };
      })
      .sort((a, b) => b.samples - a.samples)
      .slice(0, 12);

    res.json({
      days,
      realtime: {
        ...getRealtimePresenceSnapshot(),
        recentEvents: events.slice(0, 25)
      },
      traffic: {
        totalPageViews: pageViews.length,
        todayPageViews,
        uniqueSessions,
        conversions,
        topPages,
        devices,
        languages,
        dailySeries
      },
      speedInsights: {
        performanceScore,
        status,
        sampleCount: speedMetrics.length,
        averages,
        p75,
        byRoute,
        recentSamples: speedMetrics.slice(0, 15)
      }
    });
  } catch (err) {
    console.error('Error computing admin analytics:', err);
    res.status(500).json({ error: 'Unable to compute analytics & speed insights.' });
  }
});

app.get('/api/admin/stats', requireAdmin, async (req, res) => {
  try {
    const [bookings, machinery, inquiries, chatSessions] = await Promise.all([
      store.getBookings(),
      store.getMachinery(undefined, undefined, true),
      store.getInquiries(),
      store.listChatSessions()
    ]);

    const totalBookings = bookings.length;
    const newRequests = bookings.filter((b: any) => b.booking_status === 'New Request' || b.booking_status === 'New').length;
    const confirmed = bookings.filter((b: any) => b.booking_status === 'Confirmed').length;
    const openChatsCount = chatSessions.filter((c: any) => c.status !== 'resolved').length;
    const unreadChatMessages = chatSessions.reduce((acc: number, c: any) => acc + Number(c.unread_admin_count || 0), 0);

    res.json({
      totalBookings,
      newRequests,
      confirmed,
      totalMachinery: machinery.length,
      totalInquiries: inquiries.length,
      openChatsCount,
      unreadChatMessages,
      bookings,
      machinery,
      inquiries
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    res.status(500).json({ error: 'Unable to load operations dashboard.' });
  }
});

// --- Protected Admin Live Chat Routes (for Android Admin APK) ---
app.get('/api/admin/chats', requireAdmin, async (req, res) => {
  try {
    const sessions = await store.listChatSessions();
    const enriched = sessions.map((s: any) => ({
      ...s,
      online: (activeVisitorSockets.get(s.id) || 0) > 0
    }));
    res.json(enriched);
  } catch (err) {
    console.error('Error listing admin chats:', err);
    res.status(500).json({ error: 'Unable to fetch live chat sessions.' });
  }
});

app.get('/api/admin/chats/:sessionId/messages', requireAdmin, async (req, res) => {
  try {
    const sessionId = cleanStr(req.params.sessionId, 100);
    if (!sessionId) return res.status(400).json({ error: 'Invalid session ID.' });
    const session = await store.getChatSessionRaw(sessionId);
    if (!session) return res.status(404).json({ error: 'Chat session not found.' });

    const updated = await store.updateChatSession(sessionId, { unread_admin_count: 0 });
    const messages = await store.getChatMessages(sessionId);

    if (io && updated) {
      io.to('admin-room').emit('chat:session_updated', {
        ...updated,
        online: (activeVisitorSockets.get(sessionId) || 0) > 0
      });
    }

    res.json({
      session: sanitizePublicSession(updated || session),
      messages
    });
  } catch (err) {
    console.error('Error loading admin chat messages:', err);
    res.status(500).json({ error: 'Unable to fetch chat messages.' });
  }
});

app.post('/api/admin/chats/:sessionId/reply', requireAdmin, async (req, res) => {
  try {
    const sessionId = cleanStr(req.params.sessionId, 100);
    const text = cleanStr(req.body?.text, 1500);
    if (!sessionId || !text) {
      return res.status(400).json({ error: 'Session ID and reply text are required.' });
    }
    const adminName = (req as any).adminUser?.sub || 'Nimra Yousif Dispatch';
    const result = await persistAndBroadcastChatMessage({
      sessionId,
      senderRole: 'admin',
      senderName: adminName,
      text
    });
    if (!result) return res.status(404).json({ error: 'Chat session not found.' });
    res.status(201).json(result);
  } catch (err) {
    console.error('Error sending admin reply:', err);
    res.status(500).json({ error: 'Unable to send reply.' });
  }
});

app.put('/api/admin/chats/:sessionId/status', requireAdmin, async (req, res) => {
  try {
    const sessionId = cleanStr(req.params.sessionId, 100);
    const status = cleanStr(req.body?.status, 20);
    if (!sessionId || (status !== 'open' && status !== 'resolved')) {
      return res.status(400).json({ error: 'Invalid session ID or status (open | resolved).' });
    }
    const updated = await store.updateChatSession(sessionId, { status });
    if (!updated) return res.status(404).json({ error: 'Chat session not found.' });
    if (io) {
      io.to(`chat:${sessionId}`).emit('chat:status', { sessionId, status });
      io.to('admin-room').emit('chat:session_updated', {
        ...updated,
        online: (activeVisitorSockets.get(sessionId) || 0) > 0
      });
    }
    res.json(updated);
  } catch (err) {
    console.error('Error updating chat status:', err);
    res.status(500).json({ error: 'Unable to update chat status.' });
  }
});

app.delete('/api/admin/chats/:sessionId', requireAdmin, async (req, res) => {
  try {
    const sessionId = cleanStr(req.params.sessionId, 100);
    if (!sessionId) return res.status(400).json({ error: 'Invalid session ID.' });
    const deleted = await store.deleteChatSession(sessionId);
    if (!deleted) return res.status(404).json({ error: 'Chat session not found.' });
    if (io) {
      io.to(`chat:${sessionId}`).emit('chat:deleted', { sessionId });
      io.to('admin-room').emit('chat:deleted', { sessionId });
    }
    res.json({ success: true, sessionId });
  } catch (err) {
    console.error('Error deleting chat session:', err);
    res.status(500).json({ error: 'Unable to delete chat session.' });
  }
});

app.post('/api/admin/machinery', requireAdmin, async (req, res) => {
  try {
    const name_en = cleanStr(req.body?.name_en, 160);
    const name_ar = cleanStr(req.body?.name_ar, 160) || name_en;
    const rawCat = cleanStr(req.body?.category, 40);
    const category = ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'forklifts';
    const capacity = cleanStr(req.body?.capacity, 80);
    const model = cleanStr(req.body?.model, 100) || '2024';
    const description_en = cleanStr(req.body?.description_en, 1500);
    const description_ar = cleanStr(req.body?.description_ar, 1500) || description_en;
    const main_image = cleanImageUrl(req.body?.main_image);
    const availability_status = cleanStr(req.body?.availability_status, 40) || 'Available';

    if (!name_en || !capacity) {
      return res.status(400).json({ error: 'Machine name and capacity are required.' });
    }

    const newItem = {
      id: `mach-${Date.now()}`,
      slug: name_en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name_en,
      name_ar,
      category,
      capacity,
      model,
      description_en,
      description_ar,
      specifications: {},
      main_image,
      gallery: [main_image],
      availability_status,
      published: true,
      created_at: new Date().toISOString()
    };

    await store.createMachinery(newItem);
    res.status(201).json(newItem);
  } catch (err) {
    console.error('Error creating machinery:', err);
    res.status(500).json({ error: 'Unable to create fleet unit.' });
  }
});

app.put('/api/admin/machinery/:id', requireAdmin, async (req, res) => {
  try {
    const id = cleanStr(req.params.id, 100);
    if (!id) return res.status(400).json({ error: 'Invalid machinery ID.' });

    const name_en = cleanStr(req.body?.name_en, 160);
    const name_ar = cleanStr(req.body?.name_ar, 160);
    const rawCat = cleanStr(req.body?.category, 40);
    const capacity = cleanStr(req.body?.capacity, 80);
    const model = cleanStr(req.body?.model, 100);
    const description_en = cleanStr(req.body?.description_en, 1500);
    const description_ar = cleanStr(req.body?.description_ar, 1500);
    const main_image = req.body?.main_image ? cleanImageUrl(req.body.main_image) : undefined;
    const availability_status = cleanStr(req.body?.availability_status, 40);

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (name_en) updates.name_en = name_en;
    if (name_ar) updates.name_ar = name_ar;
    if (ALLOWED_CATEGORIES.has(rawCat)) updates.category = rawCat;
    if (capacity) updates.capacity = capacity;
    if (model) updates.model = model;
    if (description_en) updates.description_en = description_en;
    if (description_ar) updates.description_ar = description_ar;
    if (main_image) updates.main_image = main_image;
    if (availability_status) updates.availability_status = availability_status;

    const updated = await store.updateMachinery(id, updates);
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (err) {
    console.error('Error updating machinery:', err);
    res.status(500).json({ error: 'Unable to update fleet unit.' });
  }
});

app.delete('/api/admin/machinery/:id', requireAdmin, async (req, res) => {
  try {
    const id = cleanStr(req.params.id, 100);
    if (!id) return res.status(400).json({ error: 'Invalid machinery ID.' });
    await store.deleteMachinery(id);
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting machinery:', err);
    res.status(500).json({ error: 'Unable to delete fleet unit.' });
  }
});

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getCanonicalOrigin(req: express.Request): string {
  if (process.env.CANONICAL_BASE_URL) {
    return process.env.CANONICAL_BASE_URL.replace(/\/+$/, '');
  }
  const host = (req.get('host') || '').toLowerCase();
  if (host.includes('liftfleetuae.com')) {
    return PRIMARY_DOMAIN;
  }
  return PRIMARY_DOMAIN;
}

// Full Dynamic Sitemap XML endpoint with English + Arabic /ar/ URLs, hreflang="en-ae"/"ar-ae"/"x-default" + image tags
app.get('/sitemap.xml', async (req, res) => {
  try {
    const items = await store.getMachinery(undefined, undefined, false);
    const domain = getCanonicalOrigin(req);

    const priorityMap: Record<string, { priority: string; freq: string }> = {
      '/': { priority: '1.0', freq: 'daily' },
      '/forklift-rental/': { priority: '0.95', freq: 'weekly' },
      '/pickup-crane-rental/': { priority: '0.95', freq: 'weekly' },
      '/forklift-repair-maintenance/': { priority: '0.95', freq: 'weekly' },
      '/used-forklifts/': { priority: '0.95', freq: 'weekly' },
      '/fleet/': { priority: '0.95', freq: 'daily' },
      '/recovery-services/': { priority: '0.95', freq: 'weekly' },
      '/get-a-quote/': { priority: '0.9', freq: 'monthly' },
      '/contact/': { priority: '0.9', freq: 'monthly' },
      '/services/': { priority: '0.85', freq: 'weekly' },
      '/about/': { priority: '0.8', freq: 'monthly' },
      '/faq/': { priority: '0.8', freq: 'monthly' },
      '/privacy/': { priority: '0.4', freq: 'yearly' },
      '/terms/': { priority: '0.4', freq: 'yearly' }
    };

    const staticEntries = Object.entries(ROUTE_SEO_MAP)
      .filter(([, meta]) => meta.indexable !== false)
      .map(([routePath, meta]) => {
        const cfg = priorityMap[routePath] || { priority: '0.7', freq: 'monthly' };
        const rawImgs = [
          {
            src: meta.image,
            titleEn: meta.titleEn,
            titleAr: meta.titleAr,
            captionEn: meta.imageAltEn,
            captionAr: meta.imageAltAr
          },
          ...(meta.galleryImages || []).map((g) => ({
            src: g.src,
            titleEn: g.titleEn || meta.titleEn,
            titleAr: g.titleAr || meta.titleAr,
            captionEn: g.altEn,
            captionAr: g.altAr
          })),
          ...(routePath === '/' || routePath === '/fleet/'
            ? FLEET_SEO_IMAGES.map((g) => ({
                src: g.src,
                titleEn: g.titleEn || g.altEn,
                titleAr: g.titleAr || g.altAr,
                captionEn: g.altEn,
                captionAr: g.altAr
              }))
            : [])
        ];
        const seen = new Set<string>();
        const images = rawImgs.filter((img) => {
          if (!img.src || seen.has(img.src)) return false;
          seen.add(img.src);
          return true;
        });

        return {
          basePath: routePath,
          priority: cfg.priority,
          freq: cfg.freq,
          images
        };
      });

    const itemEntries = items.map((m: any) => {
      const rawGallery = [
        m.main_image || '/images/fleet/1-to-10-ton-forklift-rental-dubai.webp',
        ...(Array.isArray(m.gallery) ? m.gallery : [])
      ].filter(Boolean);
      const uniqueImgs = Array.from(new Set<string>(rawGallery));
      const baseTitleEn = `${m.name_en}${m.capacity ? ` (${m.capacity})` : ''} - ${SITE_NAME_EN}`;
      const baseTitleAr = `${m.name_ar || m.name_en}${m.capacity ? ` (${m.capacity})` : ''} - ${SITE_BRAND_AR}`;

      return {
        basePath: `/fleet/${m.id}/`,
        priority: '0.85',
        freq: 'weekly',
        images: uniqueImgs.map((src, idx) => ({
          src,
          titleEn: idx === 0 ? baseTitleEn : `${baseTitleEn} Photo ${idx + 1}`,
          titleAr: idx === 0 ? baseTitleAr : `${baseTitleAr} صورة ${idx + 1}`,
          captionEn: `${m.name_en}${m.capacity ? ` (${m.capacity})` : ''} available for rent in Sharjah, Dubai and across UAE`,
          captionAr: `${m.name_ar || m.name_en}${m.capacity ? ` (${m.capacity})` : ''} للإيجار في الشارقة ودبي وجميع الإمارات`
        }))
      };
    });

    const allEntries = [...staticEntries, ...itemEntries];
    const lastmod = new Date().toISOString().split('T')[0];

    const urlBlocks = allEntries.flatMap((entry) => {
      const enPath = toLocalizedPath(entry.basePath, 'en');
      const arPath = toLocalizedPath(entry.basePath, 'ar');
      const enUrl = `${domain}${enPath}`;
      const arUrl = `${domain}${arPath}`;

      const renderImageTags = (isArabic: boolean) =>
        entry.images
          .map((img) => {
            const imgUrl = img.src.startsWith('http') ? img.src : `${domain}${img.src}`;
            const title = isArabic ? img.titleAr : img.titleEn;
            const caption = isArabic ? img.captionAr : img.captionEn;
            return `    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
      <image:title>${escapeXml(title)}</image:title>
      <image:caption>${escapeXml(caption)}</image:caption>
    </image:image>`;
          })
          .join('\n');

      return [
        `  <url>
    <loc>${escapeXml(enUrl)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.freq}</changefreq>
    <priority>${entry.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en-ae" href="${escapeXml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="ar-ae" href="${escapeXml(arUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(enUrl)}" />
${renderImageTags(false)}
  </url>`,
        `  <url>
    <loc>${escapeXml(arUrl)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.freq}</changefreq>
    <priority>${entry.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en-ae" href="${escapeXml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="ar-ae" href="${escapeXml(arUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(enUrl)}" />
${renderImageTags(true)}
  </url>`
      ];
    });

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlBlocks.join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (err) {
    console.error('Sitemap generation error:', err);
    res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

// Robots.txt
app.get('/robots.txt', (req, res) => {
  const domain = getCanonicalOrigin(req);
  const txt = `User-agent: *
Allow: /
Allow: /images/
Disallow: /admin
Disallow: /api/
Disallow: /socket.io/
Disallow: /cdn-cgi/

User-agent: Googlebot-Image
Allow: /images/

Sitemap: ${domain}/sitemap.xml`;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(txt);
});

async function renderSeoHtml(
  templateHtml: string,
  req: express.Request
): Promise<{ html?: string; status: number; redirectUrl?: string; canonicalUrl?: string; robots?: string }> {
  const rawPathname = (req.originalUrl || req.url || req.path || '/').split('?')[0];
  const { isAr, basePath, canonicalPath } = resolveCanonicalPath(rawPathname);
  const origin = getCanonicalOrigin(req);
  const queryIndex = req.originalUrl.indexOf('?');
  const querySuffix = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';

  const isAdminRoute = basePath === '/admin/' || basePath.startsWith('/admin/');
  const isFleetDetail = basePath.startsWith('/fleet/') && basePath !== '/fleet/';

  let machineryItem: any = null;
  let finalBasePath = basePath;
  let finalCanonicalPath = canonicalPath;
  let isNotFound = false;
  let status = 200;

  if (isFleetDetail) {
    const idOrSlug = decodeURIComponent(basePath.slice('/fleet/'.length).replace(/\/+$/, ''));
    machineryItem = await store.getMachineryById(idOrSlug);
    if (!machineryItem || !machineryItem.published) {
      isNotFound = true;
      status = 404;
    } else {
      if (idOrSlug !== machineryItem.id) {
        const redirectTarget = toLocalizedPath(`/fleet/${encodeURIComponent(machineryItem.id)}/`, isAr ? 'ar' : 'en');
        return {
          status: 301,
          redirectUrl: `${redirectTarget}${querySuffix}`
        };
      }
      finalBasePath = `/fleet/${machineryItem.id}/`;
      finalCanonicalPath = toLocalizedPath(finalBasePath, isAr ? 'ar' : 'en');
    }
  } else if (!isAdminRoute && !ROUTE_SEO_MAP[basePath]) {
    isNotFound = true;
    status = 404;
  }

  let title: string;
  let description: string;
  let h1Text: string;
  let imagePath = '/images/nimra-yousif-forklift-og.png';
  let imageAlt = 'Nimra Yousif Forklift logo and 1–10 ton lifting equipment in Dubai, UAE';
  let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  if (isAdminRoute) {
    title = `Admin Console | ${SITE_NAME_EN}`;
    description = 'Authorized operations and fleet management portal.';
    h1Text = 'Operations Admin Portal';
    robots = 'noindex, nofollow';
  } else if (isNotFound) {
    title = isAr
      ? `الصفحة غير موجودة (404) | نمرة يوسف`
      : `Page Not Found (404) | Nimra Yousif`;
    description = isAr
      ? 'الصفحة المطلوبة غير موجودة. تصفح خدمات تأجير وصيانة الرافعات الشوكية في دبي والإمارات.'
      : 'The requested page could not be found. Browse our 1–10 ton forklift rental, repair and crane services in Dubai.';
    h1Text = isAr ? 'الصفحة غير موجودة (404)' : 'Page Not Found (404)';
    robots = 'noindex, nofollow';
  } else if (isFleetDetail && machineryItem) {
    title = formatMachinerySeoTitle(machineryItem, isAr);
    description = formatMachinerySeoDesc(machineryItem, isAr);
    h1Text = isAr ? machineryItem.name_ar || machineryItem.name_en : machineryItem.name_en;
    imagePath = machineryItem.main_image || imagePath;
    imageAlt = isAr
      ? `${machineryItem.name_ar || machineryItem.name_en} (${machineryItem.capacity || ''}) للإيجار في الشارقة ودبي - نمرة يوسف`
      : `${machineryItem.name_en}${machineryItem.capacity ? ` (${machineryItem.capacity})` : ''} for rent in Sharjah & Dubai - Nimra Yousif`;
  } else {
    const seo = ROUTE_SEO_MAP[basePath] || ROUTE_SEO_MAP['/'];
    title = isAr ? seo.titleAr : seo.titleEn;
    description = isAr ? seo.descAr : seo.descEn;
    h1Text = isAr ? seo.h1Ar : seo.h1En;
    imagePath = seo.image;
    imageAlt = isAr ? seo.imageAltAr : seo.imageAltEn;
    if (seo.indexable === false) {
      robots = 'noindex, follow';
    }
  }

  const enUrl = `${origin}${toLocalizedPath(finalBasePath, 'en')}`;
  const arUrl = `${origin}${toLocalizedPath(finalBasePath, 'ar')}`;
  const canonicalUrl = `${origin}${finalCanonicalPath}`;
  const imageUrl = imagePath.startsWith('http') ? imagePath : `${origin}${imagePath}`;

  const siteSettings = await store.getSiteSettings();
  const ssrAddress = isAr ? siteSettings.address_ar : siteSettings.address_en;
  const ssrHours = isAr ? siteSettings.hours_ar : siteSettings.hours_en;
  const ssrPhone = siteSettings.phone || SITE_PHONE_DISPLAY;
  const ssrTelHref = `tel:${ssrPhone.replace(/[^\d+]/g, '') || '+971551744230'}`;
  const ssrEmail = siteSettings.email || SITE_EMAIL;

  const jsonLdScript =
    !isNotFound && !isAdminRoute
      ? `<script id="dynamic-route-jsonld" type="application/ld+json">\n${JSON.stringify(
          buildStructuredDataGraph(origin, finalCanonicalPath, description, isFleetDetail ? machineryItem : null, {
            address: ssrAddress,
            phone: ssrPhone,
            email: ssrEmail
          })
        )}\n    </script>`
      : '';

  // Semantic SSR fallback inside #root so crawlers see unique H1, description, NAP & clean links immediately
  let publishedMachinery: any[] = [];
  try {
    publishedMachinery = await store.getMachinery(undefined, undefined, false);
  } catch {
    publishedMachinery = [];
  }

  const navLinksHtml = Object.entries(ROUTE_SEO_MAP)
    .filter(([, meta]) => meta.indexable !== false)
    .map(([routePath, meta]) => {
      const targetHref = toLocalizedPath(routePath, isAr ? 'ar' : 'en');
      return `<li><a href="${escapeHtml(targetHref)}">${escapeHtml(isAr ? meta.h1Ar : meta.h1En)}</a></li>`;
    })
    .join('\n          ');

  const fleetLinksHtml = publishedMachinery
    .slice(0, 24)
    .map((m: any) => {
      const itemHref = toLocalizedPath(`/fleet/${m.id}/`, isAr ? 'ar' : 'en');
      return `<li><a href="${escapeHtml(itemHref)}">${escapeHtml(
        isAr ? m.name_ar || m.name_en : m.name_en
      )} (${escapeHtml(m.capacity || '')})</a></li>`;
    })
    .join('\n          ');

  const ssrImages: Array<{ src: string; alt: string; width: number; height: number }> = [];
  if (isFleetDetail && machineryItem) {
    const rawImgs = [
      machineryItem.main_image || '/images/fleet/1-to-10-ton-forklift-rental-dubai.webp',
      ...(Array.isArray(machineryItem.gallery) ? machineryItem.gallery : [])
    ].filter(Boolean);
    Array.from(new Set<string>(rawImgs)).forEach((src, idx) => {
      ssrImages.push({
        src,
        alt: isAr
          ? `${machineryItem.name_ar || machineryItem.name_en} (${machineryItem.capacity || ''}) صورة ${idx + 1} - نمرة يوسف`
          : `${machineryItem.name_en} (${machineryItem.capacity || ''}) photo ${idx + 1} - Nimra Yousif UAE`,
        width: 800,
        height: 600
      });
    });
  } else if (!isAdminRoute && !isNotFound) {
    const seo = ROUTE_SEO_MAP[finalBasePath] || ROUTE_SEO_MAP['/'];
    ssrImages.push({
      src: seo.image,
      alt: isAr ? seo.imageAltAr : seo.imageAltEn,
      width: seo.image.endsWith('-og.png') ? 1200 : 800,
      height: seo.image.endsWith('-og.png') ? 630 : 600
    });
    for (const g of seo.galleryImages || []) {
      if (!ssrImages.some((i) => i.src === g.src)) {
        ssrImages.push({
          src: g.src,
          alt: isAr ? g.altAr : g.altEn,
          width: g.width || 800,
          height: g.height || 600
        });
      }
    }
    if (finalBasePath === '/' || finalBasePath === '/fleet/') {
      for (const m of publishedMachinery.slice(0, 12)) {
        if (m.main_image && !ssrImages.some((i) => i.src === m.main_image)) {
          ssrImages.push({
            src: m.main_image,
            alt: isAr
              ? `${m.name_ar || m.name_en} (${m.capacity || ''}) للإيجار في الإمارات`
              : `${m.name_en} (${m.capacity || ''}) rental in Sharjah & Dubai UAE`,
            width: 800,
            height: 600
          });
        }
      }
    }
  }

  const ssrImagesHtml = ssrImages.length
    ? `<section aria-label="${escapeHtml(isAr ? 'معرض صور المعدات' : 'Equipment Photo Gallery')}" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;margin-bottom:24px;">
          ${ssrImages
            .map(
              (img) => `<figure style="margin:0;">
            <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" title="${escapeHtml(img.alt)}" width="${img.width}" height="${img.height}" style="width:100%;height:auto;border-radius:8px;display:block;" />
            <figcaption style="font-size:12px;color:#475569;margin-top:4px;">${escapeHtml(img.alt)}</figcaption>
          </figure>`
            )
            .join('\n          ')}
        </section>`
    : '';

  const ssrFallbackHtml = isAdminRoute
    ? `<main style="max-width:760px;margin:48px auto;padding:24px;font-family:sans-serif;">
        <h1>${escapeHtml(h1Text)}</h1>
        <p>${escapeHtml(description)}</p>
      </main>`
    : `<main data-ssr-seo="true" style="max-width:1120px;margin:0 auto;padding:32px 20px;font-family:'Plus Jakarta Sans',sans-serif;color:#0f172a;">
        <header style="border-bottom:1px solid #e2e8f0;padding-bottom:16px;margin-bottom:24px;">
          <p style="font-weight:700;color:#b45309;margin:0 0 8px;">${escapeHtml(isAr ? SITE_BRAND_AR : SITE_NAME_EN)} — ${escapeHtml(ssrAddress)}</p>
          <h1 style="font-size:2rem;line-height:1.2;margin:0 0 12px;">${escapeHtml(h1Text)}</h1>
          <p style="color:#475569;margin:0;">${escapeHtml(description)}</p>
        </header>
        ${ssrImagesHtml}
        <section style="margin-bottom:24px;">
          <p>${escapeHtml(ssrAddress)} · ${escapeHtml(ssrHours)} · <a href="${escapeHtml(ssrTelHref)}">${escapeHtml(ssrPhone)}</a> · <!--email_off--><a href="mailto:${escapeHtml(ssrEmail)}">${escapeHtml(ssrEmail)}</a><!--/email_off--></p>
        </section>
        <nav aria-label="Main Services and Pages">
          <ul>
          ${navLinksHtml}
          </ul>
          <ul>
          ${fleetLinksHtml}
          </ul>
        </nav>
      </main>`;

  let html = templateHtml;
  html = html.replace(/<html\b[^>]*>/i, () => `<html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?>/i,
    () => `<meta name="description" content="${escapeHtml(description)}" />`
  );
  // Strip any meta keywords tag cleanly
  html = html.replace(/<meta\s+name="keywords"[\s\S]*?>\s*/gi, '');
  html = html.replace(/<meta\s+name="robots"[\s\S]*?>/i, () => `<meta name="robots" content="${escapeHtml(robots)}" />`);

  if (isNotFound || isAdminRoute) {
    html = html.replace(/<link\s+rel="canonical"[\s\S]*?>\s*/gi, '');
    html = html.replace(/<link\s+rel="alternate"\s+hreflang="[^"]+"[\s\S]*?>\s*/gi, '');
    html = html.replace(/<meta\s+property="og:url"[\s\S]*?>\s*/gi, '');
  } else {
    html = html.replace(/<link\s+rel="canonical"[\s\S]*?>/i, () => `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="en(?:-ae)?"[\s\S]*?>/i,
      () => `<link rel="alternate" hreflang="en-ae" href="${escapeHtml(enUrl)}" />`
    );
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="ar(?:-ae)?"[\s\S]*?>/i,
      () => `<link rel="alternate" hreflang="ar-ae" href="${escapeHtml(arUrl)}" />`
    );
    html = html.replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"[\s\S]*?>/i,
      () => `<link rel="alternate" hreflang="x-default" href="${escapeHtml(enUrl)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"[\s\S]*?>/i,
      () => `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    );
  }

  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?>/i,
    () => `<meta property="og:type" content="website" />`
  );
  html = html.replace(
    /<meta\s+property="og:site_name"[\s\S]*?>/i,
    () => `<meta property="og:site_name" content="${escapeHtml(isAr ? SITE_BRAND_AR : SITE_NAME_EN)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?>/i,
    () => `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?>/i,
    () => `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  const ogMime = imageUrl.toLowerCase().endsWith('.png')
    ? 'image/png'
    : imageUrl.toLowerCase().endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';
  const isOgBanner = imageUrl.toLowerCase().includes('-og.png');
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?>/i,
    () => `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:secure_url"[\s\S]*?>/i,
    () => `<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:type"[\s\S]*?>/i,
    () => `<meta property="og:image:type" content="${ogMime}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:width"[\s\S]*?>/i,
    () => `<meta property="og:image:width" content="${isOgBanner ? '1200' : '800'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:height"[\s\S]*?>/i,
    () => `<meta property="og:image:height" content="${isOgBanner ? '630' : '600'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"[\s\S]*?>/i,
    () => `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale"[\s\S]*?>/i,
    () => `<meta property="og:locale" content="${isAr ? 'ar_AE' : 'en_AE'}" />`
  );
  html = html.replace(
    /<meta\s+property="og:locale:alternate"[\s\S]*?>/i,
    () => `<meta property="og:locale:alternate" content="${isAr ? 'en_AE' : 'ar_AE'}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?>/i,
    () => `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?>/i,
    () => `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?>/i,
    () => `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"[\s\S]*?>/i,
    () => `<meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}" />`
  );

  const ssrSettingsScript = `<script id="ssr-site-settings" type="application/json">${JSON.stringify(siteSettings).replace(
    /</g,
    '\\u003c'
  )}</script>`;

  html = html.replace(/<script\s+id="base-jsonld"[\s\S]*?<\/script>/i, () =>
    jsonLdScript ? `${jsonLdScript}\n    ${ssrSettingsScript}` : ssrSettingsScript
  );
  html = html.replace(/<div\s+id=["']root["']\s*>\s*<\/div>/i, () => `<div id="root">${ssrFallbackHtml}</div>`);

  return {
    html,
    status,
    canonicalUrl: !isNotFound && !isAdminRoute && !robots.startsWith('noindex') ? canonicalUrl : undefined,
    robots
  };
}

function attachSocketServer(httpServer: http.Server) {
  io = new SocketIOServer(httpServer, {
    path: '/socket.io',
    cors: {
      origin: true,
      methods: ['GET', 'POST']
    }
  });

  io.use(async (socket, next) => {
    try {
      const auth = socket.handshake.auth || {};
      const role = cleanStr(auth.role, 20);

      if (role === 'admin') {
        const token = cleanStr(auth.token, 500);
        const session = verifyToken(token);
        if (!session) {
          return next(new Error('Unauthorized admin socket connection'));
        }
        socket.data.role = 'admin';
        socket.data.adminName = session.sub;
        return next();
      }

      if (role === 'visitor') {
        const sessionId = cleanStr(auth.sessionId, 100);
        const sessionToken = cleanStr(auth.sessionToken, 120);
        if (!sessionId || !sessionToken) {
          return next(new Error('Missing visitor session credentials'));
        }
        const chatSession = await store.getChatSessionRaw(sessionId);
        if (!chatSession || !safeTimingEqual(sessionToken, String(chatSession.session_token || ''))) {
          return next(new Error('Invalid visitor session'));
        }
        socket.data.role = 'visitor';
        socket.data.sessionId = sessionId;
        socket.data.visitorName = chatSession.visitor_name || 'Client';
        return next();
      }

      if (role === 'telemetry') {
        socket.data.role = 'telemetry';
        socket.data.telemetrySessionId = cleanStr(auth.sessionId, 80) || `anon-${socket.id}`;
        socket.data.telemetryPath = cleanPathname(auth.path);
        socket.data.telemetryLang = auth.lang === 'ar' ? 'ar' : 'en';
        return next();
      }

      return next(new Error('Invalid socket role'));
    } catch {
      return next(new Error('Socket authentication error'));
    }
  });

  io.on('connection', async (socket) => {
        socket.onAny((event, payload) => {
      if (typeof event === 'string' && event.startsWith('call:')) {
        console.log(
          `[CALL] ${socket.data.role} ${event}`,
          payload?.sessionId || socket.data.sessionId || '',
          payload?.sdp ? `sdp:${payload.sdp.type}` : '',
          payload?.candidate ? 'candidate' : ''
        );
      }
    });
    if (socket.data.role === 'telemetry') {
      activeTelemetrySockets.set(socket.id, {
        sessionId: socket.data.telemetrySessionId,
        path: socket.data.telemetryPath,
        lang: socket.data.telemetryLang,
        connectedAt: new Date().toISOString()
      });
      if (io) {
        io.to('admin-room').emit('analytics:presence', getRealtimePresenceSnapshot());
      }

      socket.on('telemetry:navigate', (payload: { path?: string; lang?: string }) => {
        const entry = activeTelemetrySockets.get(socket.id);
        if (!entry) return;
        entry.path = cleanPathname(payload?.path);
        entry.lang = payload?.lang === 'ar' || entry.path.startsWith('/ar') ? 'ar' : 'en';
        if (io) {
          io.to('admin-room').emit('analytics:presence', getRealtimePresenceSnapshot());
        }
      });

      socket.on('disconnect', () => {
        activeTelemetrySockets.delete(socket.id);
        if (io) {
          io.to('admin-room').emit('analytics:presence', getRealtimePresenceSnapshot());
        }
      });
      return;
    }

    if (socket.data.role === 'admin') {
      socket.join('admin-room');
      socket.emit('chat:online_list', getOnlineSessionIds());
      socket.emit('analytics:presence', getRealtimePresenceSnapshot());

      // If the admin app connects late, show any call that is still ringing
      for (const call of activeCalls.values()) {
        if (!call.answered) {
          socket.emit('call:incoming', {
            sessionId: call.sessionId,
            callerRole: 'visitor',
            callerName: call.callerName,
            timestamp: new Date(call.startedAt).toISOString(),
            replay: true
          });
        }
      }

      socket.on('chat:join', async (payload: { sessionId?: string }) => {
        const sessionId = cleanStr(payload?.sessionId, 100);
        if (!sessionId) return;
        socket.join(`chat:${sessionId}`);
        const messages = await store.getChatMessages(sessionId);
        socket.emit('chat:history', { sessionId, messages });
      });

      socket.on('chat:read', async (payload: { sessionId?: string }) => {
        const sessionId = cleanStr(payload?.sessionId, 100);
        if (!sessionId) return;
        const updated = await store.updateChatSession(sessionId, { unread_admin_count: 0 });
        if (updated && io) {
          io.to('admin-room').emit('chat:session_updated', {
            ...updated,
            online: (activeVisitorSockets.get(sessionId) || 0) > 0
          });
        }
      });

      socket.on('chat:typing', (payload: { sessionId?: string; isTyping?: boolean }) => {
        const sessionId = cleanStr(payload?.sessionId, 100);
        if (!sessionId) return;
        socket.to(`chat:${sessionId}`).emit('chat:typing', {
          sessionId,
          senderRole: 'admin',
          isTyping: Boolean(payload?.isTyping)
        });
      });

      socket.on('chat:send', async (payload: { sessionId?: string; text?: string; clientTempId?: string }) => {
        const sessionId = cleanStr(payload?.sessionId, 100);
        const text = cleanStr(payload?.text, 1500);
        const clientTempId = cleanStr(payload?.clientTempId, 80);
        if (!sessionId || !text) return;
        await persistAndBroadcastChatMessage({
          sessionId,
          senderRole: 'admin',
          senderName: socket.data.adminName || 'Nimra Yousif Dispatch',
          text,
          clientTempId
        });
      });

      socket.on('chat:voice', async (payload: { sessionId?: string; audioData?: string; duration?: number; clientTempId?: string }) => {
        const sessionId = cleanStr(payload?.sessionId, 100);
        const audioData = typeof payload?.audioData === 'string' ? payload.audioData : '';
        const duration = Math.min(300, Math.max(1, Number(payload?.duration || 0)));
        const clientTempId = cleanStr(payload?.clientTempId, 80);
        if (!sessionId || !audioData) return;
        await persistAndBroadcastChatMessage({
          sessionId,
          senderRole: 'admin',
          senderName: socket.data.adminName || 'Nimra Yousif Dispatch',
          type: 'voice',
          audioData,
          audioDuration: duration,
          clientTempId
        });
      });

      // ---------- Call Signaling (Admin) ----------
      socket.on('call:initiate', (payload: { sessionId?: string }) => {
        const targetSessionId = cleanStr(payload?.sessionId, 100);
        if (!targetSessionId || !io) return;
        activeCalls.set(targetSessionId, {
          sessionId: targetSessionId,
          callerName: socket.data.adminName || 'Nimra Yousif Dispatch',
          startedAt: Date.now(),
          offer: null,
          candidates: [],
          accepted: true,
          answered: false
        });
        io.to(`chat:${targetSessionId}`).emit('call:incoming', {
          sessionId: targetSessionId,
          callerRole: 'admin',
          callerName: socket.data.adminName || 'Nimra Yousif Dispatch',
          timestamp: new Date().toISOString()
        });
      });

      // Admin app: when the user taps "Accept" emit socket.emit('call:accept', { sessionId }).
      // The server then sends the cached offer + ICE candidates to this admin socket.
      const handleAdminAccept = (payload: { sessionId?: string }) => {
        const sid = cleanStr(payload?.sessionId, 100);
        if (!sid) return;
        replayCallToAdminSocket(socket, sid);
      };
      socket.on('call:accept', handleAdminAccept);
      socket.on('call:ready', handleAdminAccept);

      socket.on('call:reject', async (payload: { sessionId?: string }) => {
        const sid = cleanStr(payload?.sessionId, 100);
        if (!sid) return;
        await finishCall(sid, 0, 'rejected', 'admin', 'Dispatch Call Desk');
      });

      socket.on('call:offer', (payload: { sessionId?: string; sdp?: any }) => {
        const targetSessionId = cleanStr(payload?.sessionId, 100);
        if (!targetSessionId || !payload?.sdp) return;
        socket.to(`chat:${targetSessionId}`).emit('call:offer', { sessionId: targetSessionId, sdp: payload.sdp });
      });

      socket.on('call:answer', (payload: { sessionId?: string; sdp?: any }) => {
        const targetSessionId = cleanStr(payload?.sessionId, 100);
        if (!targetSessionId || !payload?.sdp) return;
        const call = activeCalls.get(targetSessionId);
        if (call) {
          call.answered = true;
          call.accepted = true;
        }
        socket.to(`chat:${targetSessionId}`).emit('call:answer', { sessionId: targetSessionId, sdp: payload.sdp });
      });

      socket.on('call:ice_candidate', (payload: { sessionId?: string; candidate?: any }) => {
        const targetSessionId = cleanStr(payload?.sessionId, 100);
        if (!targetSessionId || !payload?.candidate) return;
        socket.to(`chat:${targetSessionId}`).emit('call:ice_candidate', { sessionId: targetSessionId, candidate: payload.candidate });
      });

      socket.on('call:end', async (payload: { sessionId?: string; duration?: number; status?: string }) => {
        const targetSessionId = cleanStr(payload?.sessionId, 100);
        if (!targetSessionId) return;
        await finishCall(targetSessionId, payload?.duration, payload?.status, 'admin', 'Dispatch Call Desk');
      });
      return;
    }

    // Visitor socket lifecycle
    const sessionId = String(socket.data.sessionId);
    socket.join(`chat:${sessionId}`);
    const prevCount = activeVisitorSockets.get(sessionId) || 0;
    activeVisitorSockets.set(sessionId, prevCount + 1);

    if (io) {
      io.to('admin-room').emit('visitor:presence', { sessionId, online: true });
    }

    const messages = await store.getChatMessages(sessionId);
    socket.emit('chat:history', { sessionId, messages });

    socket.on('chat:typing', (payload: { isTyping?: boolean }) => {
      if (io) {
        io.to('admin-room').emit('chat:typing', {
          sessionId,
          senderRole: 'visitor',
          isTyping: Boolean(payload?.isTyping)
        });
      }
    });

    socket.on('chat:send', async (payload: { text?: string; clientTempId?: string }) => {
      const text = cleanStr(payload?.text, 1500);
      const clientTempId = cleanStr(payload?.clientTempId, 80);
      if (!text) return;
      await persistAndBroadcastChatMessage({
        sessionId,
        senderRole: 'visitor',
        senderName: socket.data.visitorName || 'Client',
        text,
        clientTempId
      });
    });

    socket.on('chat:voice', async (payload: { audioData?: string; duration?: number; clientTempId?: string }) => {
      const audioData = typeof payload?.audioData === 'string' ? payload.audioData : '';
      const duration = Math.min(300, Math.max(1, Number(payload?.duration || 0)));
      const clientTempId = cleanStr(payload?.clientTempId, 80);
      if (!audioData) return;
      await persistAndBroadcastChatMessage({
        sessionId,
        senderRole: 'visitor',
        senderName: socket.data.visitorName || 'Client',
        type: 'voice',
        audioData,
        audioDuration: duration,
        clientTempId
      });
    });

    // ---------- Call Signaling (Visitor) ----------
    socket.on('call:initiate', (payload: { callerName?: string }) => {
      if (!io) return;
      const callerName = cleanStr(payload?.callerName, 100) || socket.data.visitorName || 'Client';
      activeCalls.set(sessionId, {
        sessionId,
        callerName,
        startedAt: Date.now(),
        offer: null,
        candidates: [],
        accepted: false,
        answered: false
      });
      const callerInfo = {
        sessionId,
        callerRole: 'visitor',
        callerName,
        timestamp: new Date().toISOString()
      };
      io.to('admin-room').emit('call:incoming', callerInfo);
      io.to(`chat:${sessionId}`).emit('call:ringing', callerInfo);
    });

    socket.on('call:offer', (payload: { sdp?: any }) => {
      if (!payload?.sdp) return;
      const call = activeCalls.get(sessionId);
      if (call) call.offer = payload.sdp;
      socket.to('admin-room').emit('call:offer', { sessionId, sdp: payload.sdp });
    });

    socket.on('call:answer', (payload: { sdp?: any }) => {
      if (!payload?.sdp) return;
      socket.to('admin-room').emit('call:answer', { sessionId, sdp: payload.sdp });
    });

    socket.on('call:ice_candidate', (payload: { candidate?: any }) => {
      if (!payload?.candidate) return;
      const call = activeCalls.get(sessionId);
      if (call && call.candidates.length < 120) call.candidates.push(payload.candidate);
      socket.to('admin-room').emit('call:ice_candidate', { sessionId, candidate: payload.candidate });
    });

    socket.on('call:end', async (payload: { duration?: number; status?: string }) => {
      await finishCall(
        sessionId,
        payload?.duration,
        payload?.status,
        'visitor',
        socket.data.visitorName || 'Client Call'
      );
    });

    socket.on('disconnect', () => {
      const current = activeVisitorSockets.get(sessionId) || 0;
      const nextCount = Math.max(0, current - 1);
      if (nextCount === 0) {
        activeVisitorSockets.delete(sessionId);
        // If the visitor closes the tab mid-call, end the call
        if (activeCalls.has(sessionId)) {
          void finishCall(sessionId, 0, 'cancelled', 'visitor', socket.data.visitorName || 'Client Call');
        }
        if (io) {
          io.to('admin-room').emit('visitor:presence', { sessionId, online: false });
        }
      } else {
        activeVisitorSockets.set(sessionId, nextCount);
      }
    });
  });
}

async function startServer() {
  await initDatabase();

  const httpServer = http.createServer(app);
  attachSocketServer(httpServer);

  if (process.env.NODE_ENV !== 'production') {
    app.use('/images', (_req, res, next) => {
      res.setHeader('Cache-Control', 'public, max-age=2592000');
      next();
    });
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'custom'
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      const reqPath = (req.originalUrl || req.path || '/').split('?')[0];
      if (
        reqPath.startsWith('/api') ||
        reqPath.startsWith('/socket.io') ||
        /\.[a-z0-9]+$/i.test(reqPath)
      ) {
        return next();
      }
      try {
        const templatePath = path.resolve(__dirname, 'index.html');
        const rawTemplate = await fs.promises.readFile(templatePath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const result = await renderSeoHtml(transformed, req);
        if (result.redirectUrl) {
          return res.redirect(result.status, result.redirectUrl);
        }
        if (result.status === 404 || result.robots?.startsWith('noindex')) {
          res.setHeader('X-Robots-Tag', result.robots || 'noindex, nofollow');
        }
        if (result.canonicalUrl) {
          res.setHeader('Link', `<${result.canonicalUrl}>; rel="canonical"`);
        }
        res.setHeader(
          'Cache-Control',
          reqPath.startsWith('/admin') ? 'no-store' : 'public, max-age=0, must-revalidate'
        );
        res.status(result.status).setHeader('Content-Type', 'text/html; charset=utf-8').send(result.html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`FORKLIFT - Nimra Yousif server + Socket.IO running on http://0.0.0.0:${PORT}`);
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    const prodTemplatePath = path.join(distDir, 'index.html');
    const prodTemplate = await fs.promises.readFile(prodTemplatePath, 'utf-8');

    app.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.includes('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(webp|png|jpe?g|ico|svg|woff2?)$/i.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=2592000');
          }
        }
      })
    );
    app.get('*', async (req, res, next) => {
      const reqPath = req.path || '/';
      if (reqPath.startsWith('/api') || reqPath.startsWith('/socket.io')) {
        return next();
      }
      try {
        const result = await renderSeoHtml(prodTemplate, req);
        if (result.redirectUrl) {
          return res.redirect(result.status, result.redirectUrl);
        }
        if (result.status === 404 || result.robots?.startsWith('noindex')) {
          res.setHeader('X-Robots-Tag', result.robots || 'noindex, nofollow');
        }
        if (result.canonicalUrl) {
          res.setHeader('Link', `<${result.canonicalUrl}>; rel="canonical"`);
        }
        res.setHeader(
          'Cache-Control',
          reqPath.startsWith('/admin') ? 'no-store' : 'public, max-age=0, must-revalidate'
        );
        res.status(result.status).setHeader('Content-Type', 'text/html; charset=utf-8').send(result.html);
      } catch (err) {
        console.error('Production HTML SEO render error:', err);
        res.status(500).sendFile(prodTemplatePath);
      }
    });

    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`FORKLIFT - Nimra Yousif production server + Socket.IO running on port ${PORT}`);
    });
  }
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
