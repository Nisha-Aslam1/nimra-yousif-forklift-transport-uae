import React from 'react';
import { MessageCircle } from 'lucide-react';

export const WhatsAppButton: React.FC = () => {
  const whatsappUrl = 'https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20would%20like%20to%20inquire%20about%20forklift%20rental,%20repair,%20or%20equipment%20services.';

  return (
    <aside aria-label="WhatsApp Assistance" className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2 group">
      <div className="bg-slate-900 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
        WhatsApp 24/7 Dispatch (+971 55 174 4230)
      </div>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="bg-emerald-600 hover:bg-emerald-500 text-white p-3.5 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-emerald-300"
      >
        <MessageCircle className="w-6 h-6 fill-current" />
      </a>
    </aside>
  );
};
