import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';

export const MobileCraneRental: React.FC = () => {
  const { lang } = useLanguage();
  const [cranes, setCranes] = useState<Machinery[]>([]);

  useEffect(() => {
    fetch('/api/machinery?category=cranes')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCranes(data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Hero Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
              FORKLIFT · Nimra Yousif
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {lang === 'ar' ? 'تأجير الكرينات والرافعات المتنقلة (حتى 10 طن)' : 'Mobile Cranes (Up to 10T) & Pickup Cranes'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {lang === 'ar'
                ? 'توفر رافعات شوكية – نمرة يوسف كرينات متنقلة وبيك أب كرين بسعات تصل حتى 10 طن، بوم ليفت، مان ليفت وتلي هاندلر في دبي وأبوظبي والعين وجميع الإمارات مع مشغلين معتمدين.'
                : 'FORKLIFT – Nimra Yousif supplies compact mobile cranes up to 10 Ton and 2 Ton to 10 Ton pickup cranes (Hiab) for construction, machinery shifting, and logistics across Dubai, Abu Dhabi, Sharjah, Al Ain, and all UAE Emirates.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/book?category=cranes"
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors"
              >
                Book Crane Now
              </Link>
              <a
                href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20need%20a%20crane%20or%20pickup%20crane%20quote."
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" /> WhatsApp +971 55 174 4230
              </a>
            </div>
          </div>
          <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
            <img
              src="/images/fleet/crane.jpg"
              alt="Mobile Crane Up to 10T Rental UAE – Nimra Yousif"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Cranes List */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Certified Cranes & Pickup Crane Fleet</h2>
            <p className="text-slate-600 text-sm">
              Third-party inspected compact mobile cranes (up to 10T) and 2T–10T pickup cranes ready with certified operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {cranes.map(item => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                    <img
                      src={item.main_image}
                      alt={item.name_en}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="text-[#A9212A] font-bold">{item.capacity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.model}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {lang === 'ar' ? item.name_ar : item.name_en}
                    </h3>
                    <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                      {lang === 'ar' ? item.description_ar : item.description_en}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <Link
                    to={`/book?machinery_id=${item.id}&category=cranes&capacity=${encodeURIComponent(item.capacity)}`}
                    className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 rounded-xl text-xs text-center block shadow-xs transition-colors"
                  >
                    Book This Crane
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
