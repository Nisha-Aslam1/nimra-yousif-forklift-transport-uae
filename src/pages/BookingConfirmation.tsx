import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const BookingConfirmation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { lang } = useLanguage();

  const ref = searchParams.get('ref') || 'NIMRA-2026-000001';
  const name = searchParams.get('name') || 'Valued Customer';

  const whatsappText = encodeURIComponent(`Hello FORKLIFT – Nimra Yousif, I have submitted a rental request. Booking Reference: ${ref}. Name: ${name}. Please follow up regarding availability and quotation.`);
  const whatsappUrl = `https://wa.me/971551744230?text=${whatsappText}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20 flex items-center justify-center">
      <div className="max-w-2xl w-full mx-auto px-4 sm:px-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center shadow-sm space-y-7">
          
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto text-emerald-700">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2.5">
            <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">Successfully Received</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 uppercase tracking-tight">
              {lang === 'ar' ? 'تم استلام طلب الحجز بنجاح' : 'Rental Request Received'}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto">
              Thank you, <strong className="text-slate-900">{name}</strong>. Your rental request has been securely recorded in our system.
            </p>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-2">
            <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold block">Your Booking Reference</span>
            <div className="text-2xl sm:text-3xl font-black text-[#A9212A] tracking-wider font-mono tabular-nums">{ref}</div>
            <p className="text-xs text-slate-500">Please save this reference for your records.</p>
          </div>

          <div className="bg-amber-50/70 p-4 rounded-xl text-xs sm:text-sm text-slate-700 leading-relaxed border border-amber-200">
            <strong className="text-slate-900">Important Notice:</strong> Submitting this request is not an automated confirmation. Our operations team will review fleet availability, rental dates, and project location in the UAE before contacting you with a formal quotation.
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3.5 justify-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Follow up on WhatsApp</span>
            </a>

            <Link
              to="/"
              className="bg-white hover:bg-slate-100 text-slate-800 font-bold px-6 py-3.5 rounded-xl text-sm uppercase tracking-wider flex items-center justify-center gap-2 border border-slate-300 transition-colors"
            >
              <span>Return to Homepage</span>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};
