import express from 'express';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { Server as SocketIOServer } from 'socket.io';
import { MongoClient, Db } from 'mongodb';
import { fileURLToPath } from 'url';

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
app.use(express.json({ limit: '100kb' }));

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
  max: 250,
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

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

const nowIso = new Date().toISOString();

const initialMachinery = [
  {
    id: 'mach-1',
    name_en: 'Forklift 1 Ton to 35 Ton',
    name_ar: 'رافعة شوكية من 1 طن إلى 35 طن',
    slug: 'forklift-1-to-35-ton',
    category: 'forklifts',
    capacity: '1T – 35T (up to 52T)',
    model: 'Diesel & Electric Fleet / 2024',
    description_en: 'Complete range of forklifts from 1 to 35 tons (with heavy units up to 52 tons) available for daily, weekly, and monthly hire across Dubai, Abu Dhabi, Sharjah, Ajman, RAK, UAQ, Fujairah & Al Ain.',
    description_ar: 'مجموعة متكاملة من الرافعات الشوكية من 1 إلى 35 طن (وتصل إلى 52 طن) متاحة للإيجار اليومي والأسبوعي والشهري في دبي وأبوظبي والشارقة وعجمان ورأس الخيمة وأم القيوين والفجيرة والعين.',
    specifications: {
      capacityRange: '1 Ton – 52 Ton',
      fuelOptions: 'Diesel / Electric / LPG',
      operator: 'Certified Operator Optional',
      availability: '24/7 Dispatch UAE-Wide'
    },
    main_image: '/images/fleet/forklift.jpg',
    gallery: ['/images/fleet/forklift.jpg', '/images/fleet/forklift-7-ton.jpg'],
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
    main_image: '/images/fleet/forklift-7-ton.jpg',
    gallery: ['/images/fleet/forklift-7-ton.jpg'],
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
    main_image: '/images/fleet/forklift-10-ton.jpg',
    gallery: ['/images/fleet/forklift-10-ton.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-4',
    name_en: 'Forklift 15 Ton',
    name_ar: 'رافعة شوكية 15 طن',
    slug: 'forklift-15-ton',
    category: 'forklifts',
    capacity: '15 Ton',
    model: 'Port & Steel Yard Series / 2024',
    description_en: 'Heavy-duty 15-ton diesel forklift built for heavy timber, steel coils, industrial equipment shifting, and port terminal operations 24/7.',
    description_ar: 'رافعة شوكية ديزل ثقيلة سعة 15 طن مخصصة لرفع الأخشاب الثقيلة ولفائف الصلب والمعدات الصناعية وعمليات الموانئ على مدار 24/7.',
    specifications: {
      capacity: '15,000 KG',
      tires: 'Heavy Dual Pneumatic',
      brakes: 'Wet Disc Hydraulic',
      condition: 'Certified 24/7 Ready'
    },
    main_image: '/images/fleet/forklift-15-ton.jpg',
    gallery: ['/images/fleet/forklift-15-ton.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-5',
    name_en: 'Forklift 20 Ton',
    name_ar: 'رافعة شوكية 20 طن',
    slug: 'forklift-20-ton',
    category: 'forklifts',
    capacity: '20 Ton',
    model: 'Mega Lift Series / 2024',
    description_en: '20-ton heavy lifting forklift for oversized industrial cargo, shipping containers, oilfield machinery, and marine logistics across all UAE Emirates.',
    description_ar: 'رافعة شوكية سعة 20 طن لرفع البضائع الصناعية الضخمة والحاويات ومعدات حقول النفط والخدمات البحرية في جميع إمارات الدولة.',
    specifications: {
      capacity: '20,000 KG',
      loadCenter: '900mm – 1200mm',
      cabin: 'Enclosed AC Operator Cab',
      condition: 'Third-Party Certified'
    },
    main_image: '/images/fleet/forklift-20-ton.jpg',
    gallery: ['/images/fleet/forklift-20-ton.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-6',
    name_en: 'Forklift 25 Ton',
    name_ar: 'رافعة شوكية 25 طن',
    slug: 'forklift-25-ton',
    category: 'forklifts',
    capacity: '25 Ton',
    model: 'Super Heavy Series / 2024',
    description_en: 'Maximum-strength 25-ton (with up to 52T fleet options) heavy forklift with experienced operators for demanding construction and industrial projects across UAE.',
    description_ar: 'رافعة شوكية فائقة القوة سعة 25 طن (مع خيارات تصل حتى 52 طن) مع مشغلين محترفين لمشاريع البناء والصناعة الكبرى في الإمارات.',
    specifications: {
      capacity: '25,000 KG',
      engine: 'Turbocharged Heavy Diesel',
      safety: 'Load Indicator & Amber Strobes',
      condition: 'Top Tier Ready'
    },
    main_image: '/images/fleet/forklift-25-ton.jpg',
    gallery: ['/images/fleet/forklift-25-ton.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-7',
    name_en: 'Mobile Crane 20 Ton to 250 Ton',
    name_ar: 'رافعة متنقلة من 20 إلى 250 طن',
    slug: 'crane-20-to-250-ton',
    category: 'cranes',
    capacity: '20T – 250T',
    model: 'All-Terrain Hydraulic Fleet',
    description_en: 'Certified hydraulic mobile cranes from 20 ton to 250 ton capacity for steel erection, oil & gas, infrastructure, and high-elevation lifting with licensed operators.',
    description_ar: 'رافعات متنقلة هيدروليكية معتمدة بسعات من 20 طن إلى 250 طن لتركيب الهياكل المعدنية ومشاريع النفط والغاز والبنية التحتية مع مشغلين مرخصين.',
    specifications: {
      capacityRange: '20 Ton – 250 Ton',
      safetySystem: 'Calibrated LMI Computer',
      certification: 'Third-Party UAE Certified',
      support: '24/7 Rigging & Operators'
    },
    main_image: '/images/fleet/crane.jpg',
    gallery: ['/images/fleet/crane.jpg'],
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
    main_image: '/images/fleet/pickup-crane.jpg',
    gallery: ['/images/fleet/pickup-crane.jpg'],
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
    main_image: '/images/fleet/bobcat.jpg',
    gallery: ['/images/fleet/bobcat.jpg'],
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
    main_image: '/images/fleet/telehandler.jpg',
    gallery: ['/images/fleet/telehandler.jpg'],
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
    main_image: '/images/fleet/boomlift.jpg',
    gallery: ['/images/fleet/boomlift.jpg'],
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
    main_image: '/images/fleet/boomloader.jpg',
    gallery: ['/images/fleet/boomloader.jpg'],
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
    main_image: '/images/fleet/manlift.jpg',
    gallery: ['/images/fleet/manlift.jpg'],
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
    main_image: '/images/fleet/shovel.jpg',
    gallery: ['/images/fleet/shovel.jpg'],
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
    main_image: '/images/fleet/jcb.jpg',
    gallery: ['/images/fleet/jcb.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-16',
    name_en: 'Lowbed 50 Ton to 100 Ton',
    name_ar: 'لوبيد من 50 إلى 100 طن',
    slug: 'lowbed-50-to-100-ton',
    category: 'transport',
    capacity: '50T – 100T',
    model: 'Multi-Axle Heavy Lowbed',
    description_en: 'Heavy-duty 50 to 100 ton lowbed trailers for safe relocation of excavators, cranes, heavy forklifts, generators, and oversized plant machinery across UAE highways.',
    description_ar: 'مقطورات لوبيد ثقيلة بسعة 50 إلى 100 طن لنقل الحفارات والرافعات والمولدات والآلات الثقيلة بأمان عبر طرق الإمارات.',
    specifications: {
      capacity: '50 Ton – 100 Ton',
      ramps: 'Hydraulic Heavy Loading Ramps',
      permits: 'RTA / DOT Compliant',
      availability: '24/7 UAE-Wide'
    },
    main_image: '/images/fleet/lowbed.jpg',
    gallery: ['/images/fleet/lowbed.jpg'],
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
    main_image: '/images/fleet/trailer.jpg',
    gallery: ['/images/fleet/trailer.jpg'],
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
      location: 'Al Qusais Dubai & UAE-Wide'
    },
    main_image: '/images/fleet/pickup.jpg',
    gallery: ['/images/fleet/pickup.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  },
  {
    id: 'mach-19',
    name_en: 'Recovery Truck 3 Ton to 15 Ton',
    name_ar: 'ريكفري إنقاذ من 3 إلى 15 طن',
    slug: 'recovery-3-to-15-ton',
    category: 'transport',
    capacity: '3T – 15T',
    model: 'Heavy Hydraulic Tilt-Bed Recovery',
    description_en: '3 to 15 ton hydraulic recovery trucks equipped for safely transporting forklifts, Bobcats, commercial vehicles, and site machinery 24/7.',
    description_ar: 'شاحنات ريكفري هيدروليكية سعة 3 إلى 15 طن لنقل وإنقاذ الرافعات الشوكية والبوبكات والمركبات التجارية على مدار 24 ساعة.',
    specifications: {
      capacity: '3 Ton – 15 Ton',
      bed: 'Full Hydraulic Slide & Winch',
      responseTime: 'Fast UAE Breakdown Dispatch',
      availability: '24/7 Emergency Ready'
    },
    main_image: '/images/fleet/recovery-3-15.jpg',
    gallery: ['/images/fleet/recovery-3-15.jpg'],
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
    description_en: 'Round-the-clock recovery services for stalled industrial machines, commercial vans, and heavy equipment with immediate dispatch from Al Qusais Industrial Area 4, Dubai.',
    description_ar: 'خدمات ريكفري وطوارئ على مدار الساعة لنقل المعدات والمركبات المعطلة باستجابة سريعة من القصيص الصناعية 4 بدبي إلى كافة الإمارات.',
    specifications: {
      availability: '24 Hours / 7 Days',
      coverage: 'All 7 UAE Emirates & Al Ain',
      base: 'Al Qusais Industrial Area 4, Dubai',
      hotline: '+971 55 174 4230'
    },
    main_image: '/images/fleet/recovery-service.jpg',
    gallery: ['/images/fleet/recovery-service.jpg'],
    availability_status: 'Available',
    published: true,
    created_at: nowIso
  }
];

const initialBookings = [
  {
    id: 'bk-1',
    booking_reference: 'NIMRA-2026-000001',
    customer_name: 'Ahmed Al Mazrooei',
    company_name: 'Emirates Engineering LLC',
    phone: '+971501234567',
    whatsapp: '+971501234567',
    email: 'ahmed@emirateseng.ae',
    machinery_id: 'mach-2',
    machinery_category: 'forklifts',
    capacity: '7 Ton',
    rental_start_date: '2026-12-01',
    rental_duration: '3 Months',
    rental_type: 'Monthly',
    emirate: 'Dubai',
    project_location: 'Al Qusais Industrial Area 4, Dubai',
    operator_required: 'Yes',
    additional_requirements: 'Require certified operator with safety pass.',
    booking_status: 'Confirmed',
    admin_notes: 'Contract signed. Dispatched to Dubai site.',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString()
  }
];

const initialInquiries = [
  {
    id: 'inq-1',
    name: 'Rashid Al Nuaimi',
    phone: '+971523334455',
    email: 'rashid@nuaimicontracting.ae',
    message: 'Looking for a long-term monthly rental quotation for two 10-ton forklifts in Sharjah Industrial Area.',
    status: 'New',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

// --- Input sanitization helpers (prevent NoSQL operator injection & unsafe URLs) ---
function cleanStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanImageUrl(val: unknown): string {
  const s = cleanStr(val, 500);
  if (!s) return '/images/fleet/forklift.jpg';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    // ignore invalid URL
  }
  return '/images/fleet/forklift.jpg';
}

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

  const machCount = await mongoDb.collection('machinery').countDocuments();
  if (machCount === 0) {
    await mongoDb.collection('machinery').insertMany(initialMachinery);
    console.log(`Seeded ${initialMachinery.length} fleet units into MongoDB (${dbName})`);
  }
  const bkCount = await mongoDb.collection('bookings').countDocuments();
  if (bkCount === 0) {
    await mongoDb.collection('bookings').insertMany(initialBookings);
  }
  const inqCount = await mongoDb.collection('inquiries').countDocuments();
  if (inqCount === 0) {
    await mongoDb.collection('inquiries').insertMany(initialInquiries);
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
    return items;
  },

  async getMachineryById(idOrSlug: string) {
    if (mongoDb) {
      return mongoDb
        .collection('machinery')
        .findOne({ $or: [{ id: idOrSlug }, { slug: idOrSlug }] }, { projection: { _id: 0 } });
    }
    const db = readJsonDb();
    return (db.machinery || []).find((m: any) => m.id === idOrSlug || m.slug === idOrSlug) || null;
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
  }
};

let io: SocketIOServer | null = null;
const activeVisitorSockets = new Map<string, number>();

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
  text: string;
  clientTempId?: string;
}) {
  const { sessionId, senderRole, senderName, text, clientTempId } = params;
  const session = await store.getChatSessionRaw(sessionId);
  if (!session) return null;

  const now = new Date().toISOString();
  const message = {
    id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    session_id: sessionId,
    sender_role: senderRole,
    sender_name: senderName,
    text,
    created_at: now
  };

  await store.addChatMessage(message);

  const nextUnreadAdmin =
    senderRole === 'visitor' ? Number(session.unread_admin_count || 0) + 1 : 0;
  const nextUnreadVisitor =
    senderRole === 'admin' ? Number(session.unread_visitor_count || 0) + 1 : 0;

  const updatedSession = await store.updateChatSession(sessionId, {
    last_message_preview: text.slice(0, 120),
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

// --- Public API Routes ---
app.get('/api/health', async (req, res) => {
  res.json({
    status: 'ok',
    database: mongoDb ? 'mongodb' : 'local',
    time: new Date().toISOString()
  });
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

    const messages: any[] = [];
    const welcomeMsg = {
      id: `msg-${Date.now()}-sys`,
      session_id: sessionId,
      sender_role: 'admin',
      sender_name: 'FORKLIFT — Nimra Yousif Dispatch',
      text: `Marhaba ${visitor_name}! Our Al Qusais Dubai dispatch team has received your live inquiry and will reply here shortly. Urgent hotline: +971 55 174 4230.`,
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

app.get('/api/inquiries', requireAdmin, async (req, res) => {
  const inquiries = await store.getInquiries();
  res.json(inquiries);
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

// Full Dynamic Sitemap XML endpoint for maximum SEO crawlability
app.get('/sitemap.xml', async (req, res) => {
  const items = await store.getMachinery(undefined, undefined, false);
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.get('host');
  const domain = host ? `${protocol}://${host}` : 'https://nimrayousaftransport.com';

  const staticPages = [
    { path: '', priority: '1.0', freq: 'daily' },
    { path: '/about', priority: '0.85', freq: 'monthly' },
    { path: '/services', priority: '0.9', freq: 'weekly' },
    { path: '/forklift-rental', priority: '0.95', freq: 'weekly' },
    { path: '/mobile-crane-rental', priority: '0.9', freq: 'weekly' },
    { path: '/repair-services', priority: '0.9', freq: 'weekly' },
    { path: '/used-buy-sell', priority: '0.9', freq: 'weekly' },
    { path: '/machinery', priority: '0.95', freq: 'daily' },
    { path: '/book', priority: '0.85', freq: 'monthly' },
    { path: '/contact', priority: '0.85', freq: 'monthly' },
    { path: '/faq', priority: '0.8', freq: 'monthly' },
    { path: '/privacy', priority: '0.4', freq: 'yearly' },
    { path: '/terms', priority: '0.4', freq: 'yearly' }
  ];

  const itemUrls = items.map((m: any) => ({
    path: `/machinery/${m.id}`,
    priority: '0.8',
    freq: 'weekly'
  }));

  const allUrls = [...staticPages, ...itemUrls];
  const lastmod = new Date().toISOString().split('T')[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (p) => `  <url>
    <loc>${domain}${p.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.header('Content-Type', 'application/xml');
  res.send(xml);
});

// Robots.txt
app.get('/robots.txt', (req, res) => {
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.get('host');
  const domain = host ? `${protocol}://${host}` : 'https://nimrayousaftransport.com';
  const txt = `User-agent: *
Allow: /
Disallow: /admin
Sitemap: ${domain}/sitemap.xml`;
  res.header('Content-Type', 'text/plain');
  res.send(txt);
});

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

      return next(new Error('Invalid socket role'));
    } catch {
      return next(new Error('Socket authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    if (socket.data.role === 'admin') {
      socket.join('admin-room');
      socket.emit('chat:online_list', getOnlineSessionIds());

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

    socket.on('disconnect', () => {
      const current = activeVisitorSockets.get(sessionId) || 0;
      const nextCount = Math.max(0, current - 1);
      if (nextCount === 0) {
        activeVisitorSockets.delete(sessionId);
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
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true }
    });
    app.use(vite.middlewares);
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log(`FORKLIFT - Nimra Yousif server + Socket.IO running on http://0.0.0.0:${PORT}`);
    });
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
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
