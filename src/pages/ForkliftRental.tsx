import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';

export const ForkliftRental: React.FC = () => {
  const { lang } = useLanguage();
  const [forklifts, setForklifts] = useState<Machinery[]>([]);

  useEffect(() => {
    fetch('/api/machinery?category=forklifts')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setForklifts(data);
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
              {lang === 'ar' ? 'تأجير الرافعات الشوكية في الإمارات (1–10 طن)' : 'Forklift Rental UAE (1T – 10T)'}
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              {lang === 'ar'
                ? 'توفر رافعات شوكية – نمرة يوسف منذ عام 2000 رافعات شوكية ديزل وكهربائية بسعات من 1 طن حتى 10 طن (بما فيها 2.5، 3، 5، 7، و10 طن) للإيجار اليومي والأسبوعي والشهري 24/7 في دبي وأبوظبي والعين وجميع الإمارات.'
                : 'Since 2000, FORKLIFT – Nimra Yousif offers inspected diesel and electric forklifts from 1T, 2.5T, 3T, 5T, 7T up to 10 Ton capacity. Available for daily, weekly, and monthly rental 24/7 across Dubai, Abu Dhabi, Sharjah, Al Ain, and all Emirates.'}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/book?category=forklifts"
                className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors"
              >
                Book Forklift Now
              </Link>
              <a
                href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20want%20to%20rent%20a%20forklift."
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
              src="/images/fleet/forklift-25-ton.jpg"
              alt="Forklift Rental UAE 1T to 10T – Nimra Yousif"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Forklift Models List */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Available Forklift Fleet (1T – 10T)</h2>
            <p className="text-slate-600 text-sm">
              Choose from our warehouse forklifts, electric models, 3T, 5T, 7T, and 10T heavy industrial fleet.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {forklifts.map(item => (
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
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span className="text-[#A9212A] font-bold">{item.capacity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.model}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {lang === 'ar' ? item.name_ar : item.name_en}
                    </h3>
                    <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                      {lang === 'ar' ? item.description_ar : item.description_en}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <Link
                    to={`/book?machinery_id=${item.id}&category=forklifts&capacity=${encodeURIComponent(item.capacity)}`}
                    className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-2.5 rounded-xl text-xs text-center block shadow-xs transition-colors"
                  >
                    Book This Forklift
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
