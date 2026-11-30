import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Wrench,
  Truck,
  Phone,
  MessageCircle,
  FileText,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';
import { Machinery } from '../types';
import { useSiteSettings } from '../context/SiteSettingsContext';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchItem {
  id: string;
  type: 'machinery' | 'service' | 'action';
  category?: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  badge?: string;
  path: string;
  external?: boolean;
  image?: string;
  icon?: React.ReactNode;
  keywords: string[];
}

const STATIC_SERVICES_AND_ACTIONS: SearchItem[] = [
  {
    id: 'service-forklift-rental',
    type: 'service',
    category: 'services',
    titleEn: 'Forklift Rental Dubai (1–10 Ton)',
    titleAr: 'تأجير رافعات شوكية في دبي (1–10 طن)',
    subtitleEn: 'Daily, weekly, and monthly forklift hire with certified operators across UAE.',
    subtitleAr: 'تأجير يومي وأسبوعي وشهري مع مشغلين معتمدين في كافة أنحاء الإمارات.',
    badge: '1–10 Ton',
    path: '/forklift-rental/',
    keywords: ['forklift', 'diesel', 'electric', 'rental', 'hire', 'dubai', 'sharjah', 'abu dhabi', 'تأجير', 'رافعة', 'شوكية', 'ديزل', 'كهرباء']
  },
  {
    id: 'service-pickup-crane',
    type: 'service',
    category: 'services',
    titleEn: 'Pickup Crane Rental (2–10 Ton Hiab)',
    titleAr: 'تأجير ونش كرين بيك أب (هياب 2–10 طن)',
    subtitleEn: 'Mobile truck-mounted cranes with operators for site loading and offloading.',
    subtitleAr: 'كرينات بيك أب متحركة مع مشغلين لتحميل وتنزيل المعدات في المواقع.',
    badge: '2–10 Ton Hiab',
    path: '/pickup-crane-rental/',
    keywords: ['crane', 'pickup crane', 'hiab', 'truck mounted crane', 'ونش', 'كرين', 'بيك اب', 'هياب', 'رفع', 'نقل']
  },
  {
    id: 'service-repair',
    type: 'service',
    category: 'services',
    titleEn: 'Forklift Repair & Maintenance Workshop',
    titleAr: 'صيانة وإصلاح الرافعات الشوكية ورشة وموقع',
    subtitleEn: 'Emergency mobile mechanics, hydraulic overhaul, and annual maintenance contracts.',
    subtitleAr: 'صيانة طارئة وفحص هيدروليك وإصلاح محركات وعقود صيانة سنوية.',
    badge: 'Sharjah Workshop',
    path: '/forklift-repair-maintenance/',
    keywords: ['repair', 'maintenance', 'mechanic', 'hydraulic', 'engine', 'صيانة', 'إصلاح', 'ورشة', 'ميكانيكي', 'هيدروليك']
  },
  {
    id: 'service-used-buy-sell',
    type: 'service',
    category: 'services',
    titleEn: 'Used Forklifts Buy & Sell in UAE',
    titleAr: 'بيع وشراء الرافعات الشوكية المستعملة',
    subtitleEn: 'Inspected, certified, and fully refurbished diesel & electric forklifts for sale.',
    subtitleAr: 'رافعات شوكية مستعملة مفحوصة ومجددة بالكامل وجاهزة للعمل مع ضمان.',
    badge: 'Inspected & Certified',
    path: '/used-forklifts/',
    keywords: ['used', 'buy', 'sell', 'purchase', 'refurbished', 'toyota', 'مستعمل', 'بيع', 'شراء', 'تويوتا', 'كوماتسو']
  },
  {
    id: 'service-recovery',
    type: 'service',
    category: 'services',
    titleEn: '24/7 Heavy Recovery & Trailers (3–10 Ton)',
    titleAr: 'خدمات الريكفري ونقل المعدات 24/7 (3–10 طن)',
    subtitleEn: 'Flatbed recovery trucks and lowbed trailers for machinery transport across UAE.',
    subtitleAr: 'شاحنات ريكفري سطحة ومقطورات لنقل وسحب المعدات الثقيلة في الإمارات 24 ساعة.',
    badge: '24/7 Fast Dispatch',
    path: '/recovery-services/',
    keywords: ['recovery', 'towing', 'flatbed', 'trailer', 'breakdown', 'ريكفري', 'سطحة', 'سحب', 'نقل', 'مقطورة']
  },
  {
    id: 'action-quote',
    type: 'action',
    category: 'actions',
    titleEn: 'Get an Instant Quotation Online',
    titleAr: 'طلب عرض سعر فوري ومباشر',
    subtitleEn: 'Select machinery, duration, and site location to receive a branded official quote PDF.',
    subtitleAr: 'اختر المعدة والمدة والموقع للحصول على عرض سعر رسمي فوري.',
    badge: 'Instant PDF Quote',
    path: '/get-a-quote/',
    keywords: ['quote', 'booking', 'price', 'rate', 'cost', 'pdf', 'عرض سعر', 'حجز', 'تكلفة', 'تسعير']
  },
  {
    id: 'action-catalogue',
    type: 'action',
    category: 'actions',
    titleEn: 'Explore Full Machinery Fleet (1–10 Ton)',
    titleAr: 'تصفح أسطول المعدات والرافعات بالكامل',
    subtitleEn: 'Browse all 20 certified forklifts, cranes, loaders, and recovery trucks.',
    subtitleAr: 'استعرض 20 معدة معتمدة من رافعات شوكية وكرينات وبوبكات وريكفري.',
    badge: '20+ Machines',
    path: '/fleet/',
    keywords: ['fleet', 'catalogue', 'inventory', 'machinery', 'الأسطول', 'المعدات', 'كتالوج']
  }
];

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose }) => {
  const { lang } = useLanguage();
  const { settings, telHref, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'forklifts' | 'cranes' | 'heavy' | 'services'>('all');
  const [machinery, setMachinery] = useState<Machinery[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Fetch full machinery inventory on first open
  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/machinery')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setMachinery(data);
      })
      .catch(() => {});
  }, [isOpen]);

  // Focus search input whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Build searchable items list
  const allItems: SearchItem[] = useMemo(() => {
    const machineryItems: SearchItem[] = machinery.map((m) => {
      const isCrane = m.category === 'cranes' || m.slug.includes('crane');
      const isForklift = m.category === 'forklifts' || m.slug.includes('forklift');
      const categoryGroup = isForklift ? 'forklifts' : isCrane ? 'cranes' : 'heavy';

      return {
        id: `machinery-${m.id}`,
        type: 'machinery',
        category: categoryGroup,
        titleEn: m.name_en,
        titleAr: m.name_ar,
        subtitleEn: `${m.capacity} · ${m.model} · ${m.availability_status || 'Ready for Dispatch'}`,
        subtitleAr: `${m.capacity} · ${m.model} · ${m.availability_status || 'جاهز للتشغيل'}`,
        badge: m.capacity,
        path: `/fleet/${m.slug}/`,
        image: m.main_image,
        keywords: [
          m.name_en.toLowerCase(),
          m.name_ar,
          m.capacity.toLowerCase(),
          m.model.toLowerCase(),
          m.category.toLowerCase(),
          m.slug.toLowerCase(),
          ...(m.specifications ? Object.values(m.specifications).map((v) => String(v).toLowerCase()) : [])
        ]
      };
    });

    return [...machineryItems, ...STATIC_SERVICES_AND_ACTIONS];
  }, [machinery]);

  // Filter items based on active tab and search query
  const filteredItems = useMemo(() => {
    let list = allItems;

    if (activeTab === 'forklifts') {
      list = list.filter((i) => i.category === 'forklifts');
    } else if (activeTab === 'cranes') {
      list = list.filter((i) => i.category === 'cranes');
    } else if (activeTab === 'heavy') {
      list = list.filter((i) => i.category === 'heavy');
    } else if (activeTab === 'services') {
      list = list.filter((i) => i.type === 'service' || i.type === 'action');
    }

    const q = query.trim().toLowerCase();
    if (!q) {
      return list.slice(0, 10);
    }

    return list
      .filter((item) => {
        const titleEn = item.titleEn.toLowerCase();
        const titleAr = item.titleAr;
        const subEn = item.subtitleEn.toLowerCase();
        const subAr = item.subtitleAr;
        const matchesQuery =
          titleEn.includes(q) ||
          titleAr.includes(q) ||
          subEn.includes(q) ||
          subAr.includes(q) ||
          item.keywords.some((k) => k.includes(q));
        return matchesQuery;
      })
      .slice(0, 15);
  }, [allItems, activeTab, query]);

  // Ensure selected index is within bounds
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeTab]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = filteredItems[selectedIndex];
      if (current) {
        handleSelect(current);
      }
    }
  };

  const handleSelect = (item: SearchItem) => {
    onClose();
    navigate(toLocalizedPath(item.path, lang));
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Search Modal"
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 sm:px-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[82vh]">
        {/* Top Search Input Bar */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-white">
          <Search className="w-5 h-5 text-[#A9212A] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isAr
                ? 'ابحث عن رافعة شوكية، كرين هياب، بوبكات، صيانة، ريكفري...'
                : 'Search 1–10T forklifts, pickup cranes, Bobcat, repairs, recovery...'
            }
            className="flex-1 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 border border-slate-200 rounded">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Filter Category Chips */}
        <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-200/80 overflow-x-auto text-xs no-scrollbar">
          {[
            { id: 'all', labelEn: 'All Results', labelAr: 'الكل' },
            { id: 'forklifts', labelEn: 'Forklifts (1–10T)', labelAr: 'رافعات شوكية' },
            { id: 'cranes', labelEn: 'Pickup Cranes', labelAr: 'كرين بيك أب' },
            { id: 'heavy', labelEn: 'Heavy Equipment', labelAr: 'معدات ثقيلة' },
            { id: 'services', labelEn: 'Services & Quotes', labelAr: 'الخدمات والأسعار' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#A9212A] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300'
              }`}
            >
              {isAr ? tab.labelAr : tab.labelEn}
            </button>
          ))}
        </div>

        {/* Search Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1 divide-y divide-slate-100">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-3">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                {isAr ? `لم نتمكن من العثور على نتائج لـ "${query}"` : `No matches found for "${query}"`}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {isAr
                  ? 'يرجى تجربة كلمات مثل "رافعة شوكية 3 طن"، "كرين هياب"، "صيانة"، أو تواصل مع فريق العمليات مباشرة.'
                  : 'Try searching for "7 ton forklift", "hiab crane", "repair", or call our dispatch desk directly.'}
              </p>
              <div className="pt-2 flex items-center justify-center gap-2">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{settings.phone}</span>
                </a>
                <a
                  href={buildWaHref('Inquiry via Search')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp 24/7</span>
                </a>
              </div>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`group flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    isSelected ? 'bg-amber-50/80 border border-amber-300/80' : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Thumbnail / Icon */}
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.titleEn}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          loading="lazy"
                        />
                      ) : item.type === 'service' ? (
                        <Wrench className="w-5 h-5 text-[#A9212A]" />
                      ) : (
                        <Sparkles className="w-5 h-5 text-amber-600" />
                      )}
                    </div>

                    {/* Titles */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 group-hover:text-[#A9212A] transition-colors truncate">
                          {isAr ? item.titleAr : item.titleEn}
                        </span>
                        {item.badge && (
                          <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {isAr ? item.subtitleAr : item.subtitleEn}
                      </p>
                    </div>
                  </div>

                  {/* Arrow Indicator */}
                  <div className="shrink-0 flex items-center gap-1 text-slate-400 group-hover:text-[#A9212A] transition-colors">
                    <span className="text-xs font-semibold hidden md:inline">
                      {isAr ? 'عرض' : 'View'}
                    </span>
                    <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts & quick actions */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">↓</kbd>
              <span>{isAr ? 'للتنقل' : 'to navigate'}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded font-mono text-[10px]">↵</kbd>
              <span>{isAr ? 'للاختيار' : 'to select'}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 ms-auto">
            <a
              href={telHref}
              className="inline-flex items-center gap-1 text-slate-700 hover:text-[#A9212A] font-semibold"
            >
              <Phone className="w-3.5 h-3.5 text-amber-600" />
              <span>{settings.phone}</span>
            </a>
            <span className="text-slate-300">|</span>
            <span className="font-medium text-slate-600 truncate max-w-[230px]">
              {isAr ? settings.address_ar : settings.address_en}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
