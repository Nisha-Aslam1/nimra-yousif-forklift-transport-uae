import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  PRIMARY_DOMAIN,
  ROUTE_SEO_MAP,
  SITE_NAME_EN,
  MachinerySEOInput,
  buildStructuredDataGraph,
  formatMachinerySeoDesc,
  formatMachinerySeoTitle,
  resolveCanonicalPath
} from '../seo/routeMeta';
import { initSpeedInsights, trackEvent } from '../utils/analytics';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const MACHINERY_SEO_EVENT = 'nimra:machinery-seo';

export function dispatchMachinerySEO(item: MachinerySEOInput | null, notFound = false) {
  window.dispatchEvent(new CustomEvent(MACHINERY_SEO_EVENT, { detail: { item, notFound } }));
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.querySelectorAll(`meta[${attr}="${key}"]`).forEach((n) => n.parentElement?.removeChild(n));
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector) as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function removeLink(rel: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
  document.querySelectorAll(selector).forEach((n) => n.parentElement?.removeChild(n));
}

export const SEO: React.FC = () => {
  const location = useLocation();
  const { setLang } = useLanguage();
  const { settings, emitTelemetryRoute } = useSiteSettings();
  const [machineryItem, setMachineryItem] = useState<MachinerySEOInput | null>(null);
  const [machineryNotFound, setMachineryNotFound] = useState(false);

  useEffect(() => {
    initSpeedInsights();
  }, []);

  useEffect(() => {
    const isAr = location.pathname.startsWith('/ar');
    trackEvent('page_view', { path: location.pathname });
    emitTelemetryRoute(location.pathname, isAr ? 'ar' : 'en');
  }, [location.pathname]);

  useEffect(() => {
    const handler = (ev: Event) => {
      const custom = ev as CustomEvent<{ item: MachinerySEOInput | null; notFound?: boolean } | null>;
      setMachineryItem(custom.detail?.item || null);
      setMachineryNotFound(Boolean(custom.detail?.notFound));
    };
    window.addEventListener(MACHINERY_SEO_EVENT, handler);
    return () => window.removeEventListener(MACHINERY_SEO_EVENT, handler);
  }, []);

  useEffect(() => {
    const { isAr, basePath, canonicalPath } = resolveCanonicalPath(location.pathname);
    setLang(isAr ? 'ar' : 'en');

    const isFleetDetail = basePath.startsWith('/fleet/') && basePath !== '/fleet/';
    if (!isFleetDetail) {
      setMachineryItem(null);
      setMachineryNotFound(false);
    }

    const knownStatic = ROUTE_SEO_MAP[basePath];
    const isUnknownRoute = (!knownStatic && !isFleetDetail) || (isFleetDetail && machineryNotFound);
    const origin = PRIMARY_DOMAIN;

    let title: string;
    let description: string;
    let imagePath = '/images/nimra-yousif-forklift-og.png';
    let imageAlt = 'Nimra Yousif Forklift logo and 1–10 ton lifting equipment in Dubai, UAE';
    let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    let finalEnPath = basePath;
    let finalArPath = basePath === '/' ? '/ar/' : `/ar${basePath}`;
    let finalCanonicalPath = canonicalPath;

    if (isUnknownRoute) {
      title = isAr ? 'الصفحة غير موجودة (404) | نمرة يوسف' : 'Page Not Found (404) | Nimra Yousif';
      description = isAr
        ? 'الصفحة المطلوبة غير موجودة. تصفح خدمات تأجير وصيانة الرافعات الشوكية في دبي والإمارات.'
        : 'The requested page could not be found. Browse our 1–10 ton forklift rental, repair and crane services in Dubai.';
      robots = 'noindex, nofollow';
    } else if (isFleetDetail && machineryItem) {
      finalEnPath = `/fleet/${machineryItem.id}/`;
      finalArPath = `/ar/fleet/${machineryItem.id}/`;
      finalCanonicalPath = isAr ? finalArPath : finalEnPath;
      title = formatMachinerySeoTitle(machineryItem, isAr);
      description = formatMachinerySeoDesc(machineryItem, isAr);
      imagePath = machineryItem.main_image || imagePath;
      imageAlt = isAr
        ? `${machineryItem.name_ar || machineryItem.name_en} (${machineryItem.capacity || ''}) للإيجار في الشارقة ودبي - نمرة يوسف`
        : `${machineryItem.name_en}${machineryItem.capacity ? ` (${machineryItem.capacity})` : ''} for rent in Sharjah & Dubai - Nimra Yousif`;
    } else {
      const seo = knownStatic || ROUTE_SEO_MAP['/fleet/'];
      title = isAr ? seo.titleAr : seo.titleEn;
      description = isAr ? seo.descAr : seo.descEn;
      imagePath = seo.image;
      imageAlt = isAr ? seo.imageAltAr : seo.imageAltEn;
      if (seo.indexable === false) {
        robots = 'noindex, follow';
      }
    }

    const enUrl = `${origin}${finalEnPath}`;
    const arUrl = `${origin}${finalArPath}`;
    const canonicalUrl = `${origin}${finalCanonicalPath}`;
    const imageUrl = imagePath.startsWith('http') ? imagePath : `${origin}${imagePath}`;
    const lowerImg = imageUrl.toLowerCase();
    const imageMime = lowerImg.endsWith('.png') ? 'image/png' : lowerImg.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
    const isOgBanner = lowerImg.includes('-og.png');

    document.title = title;
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';

    // Remove meta keywords if any stale tag exists
    const staleKeywords = document.querySelector('meta[name="keywords"]');
    if (staleKeywords?.parentElement) {
      staleKeywords.parentElement.removeChild(staleKeywords);
    }

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', SITE_NAME_EN);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    if (isUnknownRoute) {
      removeMeta('property', 'og:url');
    } else {
      upsertMeta('property', 'og:url', canonicalUrl);
    }
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:secure_url', imageUrl);
    upsertMeta('property', 'og:image:type', imageMime);
    upsertMeta('property', 'og:image:width', isOgBanner ? '1200' : '800');
    upsertMeta('property', 'og:image:height', isOgBanner ? '630' : '600');
    upsertMeta('property', 'og:image:alt', imageAlt);
    upsertMeta('property', 'og:locale', isAr ? 'ar_AE' : 'en_AE');
    upsertMeta('property', 'og:locale:alternate', isAr ? 'en_AE' : 'ar_AE');

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:image:alt', imageAlt);

    if (isUnknownRoute) {
      removeLink('canonical');
      removeLink('alternate');
    } else {
      upsertLink('canonical', canonicalUrl);
      upsertLink('alternate', enUrl, 'en-ae');
      upsertLink('alternate', arUrl, 'ar-ae');
      upsertLink('alternate', enUrl, 'x-default');
    }

    // Clean stale hreflang="en" / "ar" tags if present
    document.querySelectorAll('link[rel="alternate"][hreflang="en"], link[rel="alternate"][hreflang="ar"]').forEach((n) => {
      n.parentElement?.removeChild(n);
    });

    const scriptId = 'dynamic-route-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const baseLd = document.getElementById('base-jsonld');
    if (baseLd && baseLd.parentElement) {
      baseLd.parentElement.removeChild(baseLd);
    }

    if (!isUnknownRoute) {
      script.textContent = JSON.stringify(
        buildStructuredDataGraph(origin, finalCanonicalPath, description, isFleetDetail ? machineryItem : null, {
          address: settings.address_en,
          phone: settings.phone,
          email: settings.email
        })
      );
    } else {
      script.textContent = '';
    }
  }, [location.pathname, machineryItem, machineryNotFound, setLang, settings]);

  return null;
};
