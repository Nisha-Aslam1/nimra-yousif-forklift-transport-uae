export type AnalyticsEventName = 'page_view' | 'phone_click' | 'whatsapp_click' | 'quote_form_submit';

const SESSION_KEY = 'nimra_telemetry_sid';

export function getTelemetrySessionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `vs-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return `vs-${Date.now()}`;
  }
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function sendTelemetry(payload: Record<string, any>, useBeacon = false) {
  if (typeof window === 'undefined') return;
  const body = JSON.stringify(payload);
  try {
    if (useBeacon && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/collect', blob);
      return;
    }
    fetch('/api/analytics/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => {});
  } catch {
    // Non-blocking telemetry
  }
}

export function trackEvent(eventName: AnalyticsEventName, params?: Record<string, any>) {
  if (typeof window === 'undefined') return;
  const path = params?.path || window.location.pathname || '/';
  const lang = path.startsWith('/ar') ? 'ar' : 'en';

  const dispatch = () =>
    sendTelemetry({
      kind: 'event',
      event: eventName,
      sessionId: getTelemetrySessionId(),
      path,
      lang,
      device: detectDeviceType(),
      referrer: document.referrer ? document.referrer.slice(0, 200) : '',
      meta: params || {}
    });

  if (eventName === 'page_view') {
    window.setTimeout(() => {
      if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(dispatch, { timeout: 2000 });
      } else {
        dispatch();
      }
    }, 1000);
    return;
  }

  dispatch();
}

let vitalsInitialized = false;

export function initSpeedInsights() {
  if (typeof window === 'undefined' || vitalsInitialized) return;
  vitalsInitialized = true;

  const metrics: {
    lcpMs?: number;
    cls?: number;
    inpMs?: number;
    fcpMs?: number;
    ttfbMs?: number;
    domLoadMs?: number;
  } = {};

  let clsValue = 0;
  let maxInp = 0;
  let flushedForPath = '';

  const flushMetrics = (useBeacon = false) => {
    const currentPath = window.location.pathname || '/';
    if (flushedForPath === currentPath && !useBeacon) return;
    if (metrics.lcpMs === undefined && metrics.fcpMs === undefined && metrics.ttfbMs === undefined) {
      return;
    }
    flushedForPath = currentPath;

    sendTelemetry(
      {
        kind: 'speed',
        sessionId: getTelemetrySessionId(),
        path: currentPath,
        lang: currentPath.startsWith('/ar') ? 'ar' : 'en',
        device: detectDeviceType(),
        metrics: {
          lcpMs: metrics.lcpMs !== undefined ? Math.round(metrics.lcpMs) : undefined,
          cls: Number(clsValue.toFixed(4)),
          inpMs: maxInp > 0 ? Math.round(maxInp) : undefined,
          fcpMs: metrics.fcpMs !== undefined ? Math.round(metrics.fcpMs) : undefined,
          ttfbMs: metrics.ttfbMs !== undefined ? Math.round(metrics.ttfbMs) : undefined,
          domLoadMs: metrics.domLoadMs !== undefined ? Math.round(metrics.domLoadMs) : undefined
        }
      },
      useBeacon
    );
  };

  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries && navEntries.length > 0) {
      const nav = navEntries[0];
      if (nav.responseStart > 0 && nav.requestStart >= 0) {
        metrics.ttfbMs = Math.max(0, nav.responseStart - nav.requestStart);
      }
      if (nav.loadEventEnd > 0) {
        metrics.domLoadMs = nav.loadEventEnd;
      } else {
        window.addEventListener(
          'load',
          () => {
            const after = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
            if (after[0]?.loadEventEnd > 0) {
              metrics.domLoadMs = after[0].loadEventEnd;
            }
          },
          { once: true }
        );
      }
    }

    if (typeof PerformanceObserver !== 'undefined') {
      const paintObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            metrics.fcpMs = entry.startTime;
          }
        }
      });
      paintObs.observe({ type: 'paint', buffered: true });

      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) metrics.lcpMs = last.startTime;
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });

      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value || 0;
            metrics.cls = clsValue;
          }
        }
      });
      clsObs.observe({ type: 'layout-shift', buffered: true });

      const inpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) {
          if (entry.interactionId && entry.duration > maxInp) {
            maxInp = entry.duration;
            metrics.inpMs = maxInp;
          }
        }
      });
      inpObs.observe({ type: 'event', buffered: true } as any);
    }
  } catch {
    // Unsupported PerformanceObserver entry type ignored safely
  }

  window.setTimeout(() => flushMetrics(false), 3500);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushMetrics(true);
    }
  });
}
