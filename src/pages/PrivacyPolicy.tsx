import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const PrivacyPolicy: React.FC = () => {
  const { lang } = useLanguage();
  const { settings } = useSiteSettings();
  const addressDisplay = lang === 'ar' ? settings.address_ar : settings.address_en;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 border-b border-slate-200 pb-6">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">Legal & Compliance</span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 uppercase tracking-tight">Privacy Policy</h1>
          <p className="text-slate-600 text-sm">Last updated: November 2026</p>
        </div>
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 space-y-5 text-sm sm:text-base text-slate-600 leading-relaxed shadow-sm">
          <p>FORKLIFT – Nimra Yousif (رافعات شوكية – نمرة يوسف), operating from {addressDisplay} since 2000, respects your privacy and is committed to protecting your personal information when you use our website (https://liftfleetuae.com) and equipment services.</p>
          <h2 className="text-slate-900 font-bold text-lg pt-3">Information We Collect</h2>
          <p>We collect contact details, company names, project locations, and rental, repair, or buy/sell requirements submitted through our online forms, email ({settings.email}), or via WhatsApp ({settings.whatsapp}).</p>
          <h2 className="text-slate-900 font-bold text-lg pt-3">Use of Information</h2>
          <p>Your information is used solely to process machinery rentals, workshop repairs, equipment valuations, and delivery logistics across all UAE Emirates and Al Ain.</p>
        </div>
      </div>
    </div>
  );
};
