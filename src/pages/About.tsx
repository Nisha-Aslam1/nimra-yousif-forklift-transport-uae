import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Clock, MessageCircle, Wrench } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const About: React.FC = () => {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {lang === 'ar' ? 'من نحن · منذ عام 2000' : 'About Our Company · Since 2000'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'ar' ? 'رافعات شوكية – نمرة يوسف' : 'FORKLIFT — Nimra Yousif'}
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            {lang === 'ar'
              ? 'منذ عام 2000 نقدم خدمات متكاملة لتأجير وصيانة وبيع وشراء الرافعات الشوكية والمعدات في جميع إمارات الدولة والعين.'
              : 'Your all-in-one forklift rental, repair, and buy/sell partner operating across the UAE and Al Ain since 2000.'}
          </p>
        </div>

        {/* Main Content Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {lang === 'ar' ? 'أكثر من عقدين من الثقة والخبرة الميدانية' : 'Reliable Material Handling Solutions Since 2000'}
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Headquartered in <strong className="text-slate-900">Al Qusais Industrial Area 4, Dubai</strong>, <strong className="text-slate-900">FORKLIFT — Nimra Yousif</strong> (رافعات شوكية – نمرة يوسف) has built a legacy since 2000 as an exclusive forklift rental, repair, and equipment trading enterprise serving contractors, logistics warehouses, factories, and ports.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Whether you need 1T–10T diesel and electric forklifts, compact cranes up to 10T, Bobcats, telehandlers, boomlifts, machinery trailers, 3T–10T recovery trucks, 30+ years mechanical repair expertise, or inspected used equipment buy & sell, we dispatch 24/7 across Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Umm Al Quwain, Fujairah, and Al Ain.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3">
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200">
                <h4 className="text-[#A9212A] font-extrabold text-2xl tabular-nums">2000</h4>
                <p className="text-xs text-slate-500 mt-1 font-medium">Established Since</p>
              </div>
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200">
                <h4 className="text-amber-700 font-extrabold text-2xl tabular-nums">30+ Yrs</h4>
                <p className="text-xs text-slate-500 mt-1 font-medium">Repair Expertise</p>
              </div>
              <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 col-span-2 sm:col-span-1">
                <h4 className="text-emerald-700 font-extrabold text-2xl tabular-nums">24 / 7</h4>
                <p className="text-xs text-slate-500 mt-1 font-medium">UAE & Al Ain</p>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
              <img
                src="/images/fleet/forklift-20-ton.jpg"
                alt="FORKLIFT – Nimra Yousif 10 Ton Heavy Forklift UAE"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-1.5">
              <h4 className="font-bold text-slate-900 text-sm">Al Qusais Yard & Direct Operations Contact</h4>
              <p className="text-sm text-slate-600 leading-relaxed">
                Location: <strong className="text-slate-900">Al Qusais Industrial Area 4, Dubai, UAE</strong>
                <br />
                Phone / WhatsApp:{' '}
                <a href="tel:+971551744230" className="font-bold text-emerald-700 hover:underline tabular-nums">
                  +971 55 174 4230
                </a>
                <br />
                Email:{' '}
                <a href="mailto:info@nimrayousaftransport.com" className="text-[#A9212A] font-semibold hover:underline">
                  info@nimrayousaftransport.com
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Mission & Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700">
              <Truck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Complete 1T–10T Fleet</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              From compact warehouse forklifts and aerial boomlifts to 10-ton industrial lifters, compact cranes, trailers, and 3–10T recovery vehicles.
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700">
              <Wrench className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">30+ Years Repair Mastery</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Factory-grade diagnostics, hydraulic rebuilds, engine overhauls, used equipment restoration, and field breakdown repair by seasoned technicians.
            </p>
          </div>

          <div className="bg-white p-7 sm:p-8 rounded-2xl border border-slate-200 space-y-4">
            <div className="w-11 h-11 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">24/7 Transparent Dispatch</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Competitive affordable pricing, punctual mobilization, and round-the-clock operational support across every Emirate including Al Ain.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 text-center space-y-5 shadow-xs">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            24/7 Operations Desk · Al Qusais Dubai
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Ready to Rent, Repair, Buy or Sell Forklifts in UAE?
          </h3>
          <p className="text-slate-600 text-sm max-w-xl mx-auto leading-relaxed">
            Contact FORKLIFT – Nimra Yousif today at +971 55 174 4230 for immediate rates and mobilization anywhere in the Emirates.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              to="/book"
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs transition-colors"
            >
              {t('bookMachinery')}
            </Link>
            <a
              href="https://wa.me/971551744230"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-7 py-3.5 rounded-xl text-sm shadow-xs flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>WhatsApp +971 55 174 4230</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
