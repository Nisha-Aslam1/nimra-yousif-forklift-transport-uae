import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { LiveChatWidget } from './components/LiveChatWidget';
import { Breadcrumbs } from './components/Breadcrumbs';
import { SEO } from './components/SEO';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Catalogue } from './pages/Catalogue';
import { MachineryDetail } from './pages/MachineryDetail';
import { ForkliftRental } from './pages/ForkliftRental';
import { MobileCraneRental } from './pages/MobileCraneRental';
import { RepairServices } from './pages/RepairServices';
import { UsedBuySell } from './pages/UsedBuySell';
import { Services } from './pages/Services';
import { Booking } from './pages/Booking';
import { BookingConfirmation } from './pages/BookingConfirmation';
import { Contact } from './pages/Contact';
import { FAQ } from './pages/FAQ';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Terms } from './pages/Terms';

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <Router>
        <SEO />
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans relative">
          <Navbar />
          <Breadcrumbs />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/machinery" element={<Catalogue />} />
              <Route path="/machinery/:id" element={<MachineryDetail />} />
              <Route path="/forklift-rental" element={<ForkliftRental />} />
              <Route path="/mobile-crane-rental" element={<MobileCraneRental />} />
              <Route path="/repair-services" element={<RepairServices />} />
              <Route path="/used-buy-sell" element={<UsedBuySell />} />
              <Route path="/services" element={<Services />} />
              <Route path="/book" element={<Booking />} />
              <Route path="/booking-confirmation" element={<BookingConfirmation />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Terms />} />
            </Routes>
          </main>
          <Footer />
          <LiveChatWidget />
          <WhatsAppButton />
        </div>
      </Router>
    </LanguageProvider>
  );
};

export default App;
