import React, { useState } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { getLocationMapInfo, useSiteSettings } from '../context/SiteSettingsContext';

interface LazyGoogleMapProps {
  title: string;
  embedSrc?: string;
  externalHref?: string;
  heightClass?: string;
  isAr?: boolean;
}

export const LazyGoogleMap: React.FC<LazyGoogleMapProps> = ({
  title,
  embedSrc,
  externalHref,
  heightClass = 'h-44',
  isAr = false
}) => {
  const [loaded, setLoaded] = useState(false);
  const { settings } = useSiteSettings();
  const mapInfo = getLocationMapInfo(settings.address_en);
  const finalEmbedSrc = embedSrc || mapInfo.embedSrc;
  const finalExternalHref = externalHref || mapInfo.externalHref;
  const addressDisplay = isAr ? settings.address_ar : settings.address_en;

  if (loaded) {
    return (
      <div className={`w-full ${heightClass} bg-slate-100`}>
        <iframe
          title={title}
          src={finalEmbedSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${heightClass} relative bg-slate-100 flex flex-col items-center justify-center p-4 text-center overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 30%, rgba(169,33,42,0.12), transparent 50%), linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 28px 28px, 28px 28px'
        }}
      />
      <div className="relative z-10 flex flex-col items-center gap-2.5 max-w-sm">
        <div className="w-9 h-9 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-[#A9212A]">
          <MapPin className="w-4 h-4" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
            {addressDisplay}
          </p>
          <p className="text-[11px] font-mono text-slate-600 tabular-nums">{mapInfo.coordinatesLabel}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-3.5 py-2 rounded-lg text-xs shadow-xs transition-colors"
          >
            {isAr ? 'عرض الخريطة التفاعلية' : 'Load Interactive Map'}
          </button>
          <a
            href={finalExternalHref}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white hover:bg-slate-50 text-slate-800 font-semibold px-3 py-2 rounded-lg text-xs border border-slate-300 inline-flex items-center gap-1 transition-colors"
          >
            <span>{isAr ? 'خرائط جوجل' : 'Google Maps'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
