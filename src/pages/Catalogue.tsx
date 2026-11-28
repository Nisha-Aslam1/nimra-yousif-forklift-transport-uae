import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';

export const Catalogue: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [machineryList, setMachineryList] = useState<Machinery[]>([]);
  const [filteredList, setFilteredList] = useState<Machinery[]>([]);
  const [loading, setLoading] = useState(true);

  const rawCat = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState<string>(rawCat);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    fetch('/api/machinery')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setMachineryList(data);
          setFilteredList(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let result = machineryList;
    if (selectedCategory !== 'all') {
      result = result.filter(m => m.category === selectedCategory);
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        m =>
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
            20+ Machines Available 24/7
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'ar' ? 'كتالوج الرافعات والآلات الكامل' : 'Complete Equipment Rental Fleet'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {lang === 'ar'
              ? 'رافعات شوكية 1–10 طن، كرينات حتى 10 طن، بوبكات، بوم ليفت، تلي هاندلر، مقطورات، بيك أب وريكفري في جميع الإمارات والعين.'
              : 'Forklifts (1T–10T), cranes (up to 10T), Bobcats, boomlifts, telehandlers, trailers, pickups & recovery across all UAE Emirates & Al Ain.'}
          </p>
        </div>

        {/* Search & Segmented Category Filters */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl w-full lg:w-auto">
              {[
                { id: 'all', label: t('allCategories') },
                { id: 'forklifts', label: t('forklifts') },
                { id: 'cranes', label: t('cranes') },
                { id: 'earthmoving', label: t('earthmoving') },
                { id: 'transport', label: t('transport') }
              ].map(cat => (
                <button
                  key={cat.id}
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
            <p className="text-slate-500 mt-4 text-sm">Loading machinery catalogue...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
            <h3 className="text-xl font-bold text-slate-900">No Machinery Found</h3>
            <p className="text-slate-600 text-sm max-w-md mx-auto">
              No equipment matches your current search or category filter. Contact our team directly for custom fleet inquiries.
            </p>
            <a
              href="https://wa.me/971551744230"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-xs"
            >
              <MessageCircle className="w-4 h-4 fill-current" /> WhatsApp Inquiry (+971 55 174 4230)
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredList.map(item => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden group hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                      src={item.main_image}
                      alt={item.name_en}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="text-amber-700 font-semibold uppercase tracking-wide">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-900 font-semibold">{item.capacity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-semibold">{item.availability_status}</span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#A9212A] transition-colors">
                      {lang === 'ar' ? item.name_ar : item.name_en}
                    </h3>
                    <p className="text-slate-600 text-sm line-clamp-2 leading-relaxed">
                      {lang === 'ar' ? item.description_ar : item.description_en}
                    </p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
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
                    to={`/machinery/${item.id}`}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 px-4 rounded-xl text-xs text-center transition-colors flex items-center justify-center border border-slate-200"
                  >
                    {t('viewDetails')}
                  </Link>
                  <Link
                    to={`/book?machinery_id=${item.id}&category=${item.category}&capacity=${encodeURIComponent(item.capacity)}`}
                    className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 px-4 rounded-xl text-xs text-center transition-colors shadow-xs flex items-center justify-center"
                  >
                    {t('bookNow')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
