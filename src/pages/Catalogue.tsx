import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MessageCircle, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';
import { FleetImage } from '../components/FleetImage';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const Catalogue: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings, buildWaHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const linkTo = (p: string) => toLocalizedPath(p, lang);
  const [searchParams, setSearchParams] = useSearchParams();
  const [machineryList, setMachineryList] = useState<Machinery[]>([]);
  const [filteredList, setFilteredList] = useState<Machinery[]>([]);
  const [loading, setLoading] = useState(true);

  const rawCat = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState<string>(rawCat);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetch('/api/machinery')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setMachineryList(data);
          setFilteredList(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let result = machineryList;
    if (selectedCategory !== 'all') {
      result = result.filter((m) => m.category === selectedCategory);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.name_en.toLowerCase().includes(q) ||
          m.name_ar.includes(q) ||
          m.capacity.toLowerCase().includes(q) ||
          m.description_en.toLowerCase().includes(q)
      );
    }
    setFilteredList(result);
  }, [selectedCategory, searchQuery, machineryList]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {isAr ? 'أسطول نمرة يوسف · 24/7 في جميع الإمارات' : 'Nimra Yousif · 1–10 Ton Machinery Fleet · 24/7'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'أسطول الرافعات الشوكية والكرين والمعدات' : 'Our Forklift, Crane & Machinery Fleet'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {isAr
              ? 'تصفح أسطولنا المتوفر للإيجار في دبي والشارقة وعجمان وأبوظبي: رافعات شوكية من 1 إلى 10 طن، ونش وكرين بيك أب من 2 إلى 10 طن، بوبكات، تلي هاندلر (بوم لودر)، بوم ليفت، وشاحنات ريكفري 3–10 طن.'
              : 'Browse our ready-to-dispatch machinery fleet in Dubai and across the UAE: 1–10 ton forklifts, 2–10 ton pickup cranes, Bobcat skid steers, telehandler (boom loader), aerial boom lifts, trailers and 3–10 ton recovery trucks.'}
          </p>
        </div>

        {/* Search & Segmented Category Filters */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative w-full lg:w-80">
              <label htmlFor="fleet-search" className="sr-only">
                {t('searchPlaceholder')}
              </label>
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                id="fleet-search"
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-full lg:w-auto">
              {[
                { id: 'all', label: t('allCategories') },
                { id: 'forklifts', label: t('forklifts') },
                { id: 'cranes', label: isAr ? 'ونش بيك أب (2–10 طن)' : 'Pickup Cranes (2–10T)' },
                { id: 'earthmoving', label: isAr ? 'بوبكات وتلي هاندلر وبوم ليفت' : 'Bobcat, Telehandler & Boom Lift' },
                { id: 'transport', label: isAr ? 'ريكفري ومقطورات (3–10 طن)' : 'Recovery & Trailers (3–10T)' }
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading / Empty / Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-9 h-9 border-4 border-[#A9212A] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-600 mt-4 text-sm">{isAr ? 'جاري تحميل الأسطول...' : 'Loading fleet catalogue...'}</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
            <h2 className="text-xl font-bold text-slate-900">{isAr ? 'لم يتم العثور على معدات مطابقة' : 'No Matching Equipment Found'}</h2>
            <p className="text-slate-600 text-sm max-w-md mx-auto">
              {isAr
                ? 'لا توجد معدات مطابقة لبحثك الحالي. تواصل معنا مباشرة لطلب معدة محددة من 1 إلى 10 طن.'
                : 'No equipment matches your current search or category filter. Contact our dispatch desk directly for availability.'}
            </p>
            <a
              href={buildWaHref()}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'fleet_empty' })}
              className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-xs"
            >
              <MessageCircle className="w-4 h-4 fill-current" /> <span dir="ltr">WhatsApp {settings.whatsapp}</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden group hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <FleetImage
                      src={item.main_image}
                      alt={
                        isAr
                          ? `${item.name_ar || item.name_en} (${item.capacity}) للإيجار في الشارقة ودبي والإمارات - نمرة يوسف`
                          : `${item.name_en} (${item.capacity}) rental in Sharjah, Dubai & UAE - Nimra Yousif`
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <span className="text-amber-700 font-semibold uppercase tracking-wide">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-900 font-semibold">{item.capacity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-semibold">{item.availability_status}</span>
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#A9212A] transition-colors">
                      {isAr ? item.name_ar : item.name_en}
                    </h2>
                    <p className="text-slate-600 text-sm line-clamp-2 leading-relaxed">
                      {isAr ? item.description_ar : item.description_en}
                    </p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span>
                        Model: <strong className="text-slate-900">{item.model}</strong>
                      </span>
                      <span>
                        Capacity: <strong className="text-slate-900 tabular-nums">{item.capacity}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 grid grid-cols-2 gap-3">
                  <Link
                    to={linkTo(`/fleet/${item.id}/`)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 px-4 rounded-xl text-xs text-center transition-colors flex items-center justify-center border border-slate-200"
                  >
                    {t('viewDetails')}
                  </Link>
                  <Link
                    to={linkTo(
                      `/get-a-quote/?machinery_id=${item.id}&category=${item.category}&capacity=${encodeURIComponent(item.capacity)}`
                    )}
                    className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 px-4 rounded-xl text-xs text-center transition-colors shadow-xs flex items-center justify-center"
                  >
                    {t('bookNow')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 1-10 Ton Capacity Guide H2 Section */}
        <section className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 space-y-6">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAr ? 'دليل أحجام الرافعات الشوكية والمعدات (1–10 طن)' : '1–10 Ton Forklift, Pickup Crane & Site Equipment Capacity Guide'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isAr
                ? `نغطي جميع فئات الأحمال من مقرنا (${settings.address_ar}) للمستودعات الضيقة حتى ساحات المقاولات والموانئ في الشارقة ودبي وعجمان وأبوظبي.`
                : `Select the right tonnage from our fleet (${settings.address_en}) for indoor racking, container stuffing, machinery shifting, or vehicle recovery.`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
              <h3 className="font-bold text-slate-900">{isAr ? 'رافعات شوكية 1–10 طن' : 'Forklifts (1T – 10T)'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isAr ? 'ديزل وكهرباء: 1، 2.5، 3، 5، 7 و10 طن.' : 'Diesel and electric 1T, 2.5T, 3T, 5T, 7T & 10T units.'}
              </p>
              <Link to={linkTo('/forklift-rental/')} className="inline-flex items-center gap-1 text-[#A9212A] font-semibold text-xs hover:underline">
                <span>{isAr ? 'تأجير الرافعات الشوكية' : 'Forklift Rental Dubai'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
              <h3 className="font-bold text-slate-900">{isAr ? 'ونش وكرين بيك أب 2–10 طن' : 'Pickup Cranes (2T – 10T)'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isAr ? 'ونش هياب للرفع والنقل السريع داخل المواقع.' : 'Hiab truck-mounted cranes for site loading & transport.'}
              </p>
              <Link to={linkTo('/pickup-crane-rental/')} className="inline-flex items-center gap-1 text-[#A9212A] font-semibold text-xs hover:underline">
                <span>{isAr ? 'تأجير ونش بيك أب' : 'Pickup Crane Rental Dubai'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
              <h3 className="font-bold text-slate-900">{isAr ? 'بوبكات وتلي هاندلر وبوم ليفت' : 'Bobcat, Telehandler & Boom Lift'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isAr ? 'معدات الحفر والتحميل والوصول للارتفاعات.' : 'Skid steers, boom loaders and aerial manlift platforms.'}
              </p>
              <Link to={linkTo('/get-a-quote/?category=earthmoving')} className="inline-flex items-center gap-1 text-[#A9212A] font-semibold text-xs hover:underline">
                <span>{isAr ? 'اطلب عرض سعر' : 'Request Site Quote'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
              <h3 className="font-bold text-slate-900">{isAr ? 'ونش ريكفري ومقطورات 3–10 طن' : 'Recovery & Trailers (3T – 10T)'}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isAr ? 'خدمة 24/7 لنقل المركبات والآليات عبر طرق الإمارات.' : '24/7 vehicle & machinery recovery across all Emirates.'}
              </p>
              <Link to={linkTo('/recovery-services/')} className="inline-flex items-center gap-1 text-[#A9212A] font-semibold text-xs hover:underline">
                <span>{isAr ? 'خدمات الريكفري 24/7' : '24/7 Recovery Dubai'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
