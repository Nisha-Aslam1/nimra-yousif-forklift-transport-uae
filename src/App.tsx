import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { LiveChatWidget } from './components/LiveChatWidget';
import { StickyMobileBar } from './components/StickyMobileBar';
import { Breadcrumbs } from './components/Breadcrumbs';
import { SEO } from './components/SEO';

import { Home } from './pages/Home';

const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Catalogue = lazy(() => import('./pages/Catalogue').then((m) => ({ default: m.Catalogue })));
const MachineryDetail = lazy(() => import('./pages/MachineryDetail').then((m) => ({ default: m.MachineryDetail })));
const ForkliftRental = lazy(() => import('./pages/ForkliftRental').then((m) => ({ default: m.ForkliftRental })));
const PickupCraneRental = lazy(() => import('./pages/PickupCraneRental').then((m) => ({ default: m.PickupCraneRental })));
const RepairServices = lazy(() => import('./pages/RepairServices').then((m) => ({ default: m.RepairServices })));
const UsedBuySell = lazy(() => import('./pages/UsedBuySell').then((m) => ({ default: m.UsedBuySell })));
const RecoveryServices = lazy(() => import('./pages/RecoveryServices').then((m) => ({ default: m.RecoveryServices })));
const Services = lazy(() => import('./pages/Services').then((m) => ({ default: m.Services })));
const Booking = lazy(() => import('./pages/Booking').then((m) => ({ default: m.Booking })));
const BookingConfirmation = lazy(() => import('./pages/BookingConfirmation').then((m) => ({ default: m.BookingConfirmation })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const FAQ = lazy(() => import('./pages/FAQ').then((m) => ({ default: m.FAQ })));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy })));
const Terms = lazy(() => import('./pages/Terms').then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-slate-50" aria-busy="true">
    <div className="w-8 h-8 border-4 border-[#A9212A] border-t-transparent rounded-full animate-spin" />
  </div>
);

const LegacyMachineryDetailRedirect: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={id ? `/fleet/${id}/` : '/fleet/'} replace />;
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <SiteSettingsProvider>
        <Router>
          <SEO />
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans relative">
            <Navbar />
            <Breadcrumbs />
            <main className="flex-1">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Primary English Canonical Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/forklift-rental" element={<ForkliftRental />} />
                  <Route path="/pickup-crane-rental" element={<PickupCraneRental />} />
                  <Route path="/forklift-repair-maintenance" element={<RepairServices />} />
                  <Route path="/used-forklifts" element={<UsedBuySell />} />
                  <Route path="/fleet" element={<Catalogue />} />
                  <Route path="/fleet/:id" element={<MachineryDetail />} />
                  <Route path="/recovery-services" element={<RecoveryServices />} />
                  <Route path="/get-a-quote" element={<Booking />} />
                  <Route path="/booking-confirmation" element={<BookingConfirmation />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/privacy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<Terms />} />

                  {/* Arabic Mirror Routes (/ar/...) */}
                  <Route path="/ar" element={<Home />} />
                  <Route path="/ar/forklift-rental" element={<ForkliftRental />} />
                  <Route path="/ar/pickup-crane-rental" element={<PickupCraneRental />} />
                  <Route path="/ar/forklift-repair-maintenance" element={<RepairServices />} />
                  <Route path="/ar/used-forklifts" element={<UsedBuySell />} />
                  <Route path="/ar/fleet" element={<Catalogue />} />
                  <Route path="/ar/fleet/:id" element={<MachineryDetail />} />
                  <Route path="/ar/recovery-services" element={<RecoveryServices />} />
                  <Route path="/ar/get-a-quote" element={<Booking />} />
                  <Route path="/ar/booking-confirmation" element={<BookingConfirmation />} />
                  <Route path="/ar/contact" element={<Contact />} />
                  <Route path="/ar/about" element={<About />} />
                  <Route path="/ar/services" element={<Services />} />
                  <Route path="/ar/faq" element={<FAQ />} />
                  <Route path="/ar/privacy" element={<PrivacyPolicy />} />
                  <Route path="/ar/terms" element={<Terms />} />

                  {/* Legacy Client Fallbacks */}
                  <Route path="/machinery" element={<Navigate to="/fleet/" replace />} />
                  <Route path="/machinery/:id" element={<LegacyMachineryDetailRedirect />} />
                  <Route path="/mobile-crane-rental" element={<Navigate to="/pickup-crane-rental/" replace />} />
                  <Route path="/repair-services" element={<Navigate to="/forklift-repair-maintenance/" replace />} />
                  <Route path="/used-buy-sell" element={<Navigate to="/used-forklifts/" replace />} />
                  <Route path="/book" element={<Navigate to="/get-a-quote/" replace />} />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <LiveChatWidget />
            <WhatsAppButton />
            <StickyMobileBar />
          </div>
        </Router>
      </SiteSettingsProvider>
    </LanguageProvider>
  );
};

export default App;
