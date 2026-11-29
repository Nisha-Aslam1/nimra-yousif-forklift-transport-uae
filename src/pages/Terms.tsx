import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const Terms: React.FC = () => {
  const { lang } = useLanguage();
  const { settings } = useSiteSettings();
  const addressDisplay = lang === 'ar' ? settings.address_ar : settings.address_en;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 border-b border-slate-200 pb-6">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">Legal & Compliance</span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 uppercase tracking-tight">Terms and Conditions</h1>
          <p className="text-slate-600 text-sm">Last updated: November 2026</p>
        </div>
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 space-y-5 text-sm sm:text-base text-slate-600 leading-relaxed shadow-sm">
          <p>Welcome to FORKLIFT – Nimra Yousif (رافعات شوكية – نمرة يوسف), serving UAE from {addressDisplay} since 2000. By accessing our website or booking machinery, repair, or buy/sell services, you agree to the following terms.</p>
          <h2 className="text-slate-900 font-bold text-lg pt-3">Rental, Repair & Trade Requests</h2>
          <p>All online bookings and quotations are subject to equipment availability, physical inspection, and formal confirmation by our operations desk ({settings.phone} / {settings.email}).</p>
          <h2 className="text-slate-900 font-bold text-lg pt-3">Jurisdiction</h2>
          <p>Services are governed by the laws and commercial regulations of the United Arab Emirates.</p>
        </div>
      </div>
    </div>
  );
};
