import React, { useState } from 'react';
import { Phone, PhoneCall, MessageCircle, MapPin, Mail, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../utils/analytics';
import { getLocationMapInfo, useSiteSettings } from '../context/SiteSettingsContext';
import { LazyGoogleMap } from '../components/LazyGoogleMap';
import { TurnstileWidget } from '../components/TurnstileWidget';

export const Contact: React.FC = () => {
  const { lang } = useLanguage();
  const { settings, telHref, buildWaHref, mailtoHref } = useSiteSettings();
  const isAr = lang === 'ar';
  const addressDisplay = isAr ? settings.address_ar : settings.address_en;
  const mapInfo = getLocationMapInfo(settings.address_en);
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleOpenLiveVoiceCall = () => {
    trackEvent('phone_click', { location: 'contact_live_voice_call' });
    window.dispatchEvent(new CustomEvent('nimra:open-live-chat', { detail: { mode: 'call' } }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!turnstileToken) {
      setError(
        isAr
          ? 'يرجى إكمال التحقق الأمني قبل إرسال الاستفسار.'
          : 'Please complete the security verification check before sending your inquiry.'
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          'cf-turnstile-response': turnstileToken
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send inquiry');
      }
      trackEvent('quote_form_submit', { location: 'contact_form' });
      setSuccess(true);
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err: any) {
      setError(err.message || (isAr ? 'خطأ في إرسال الاستفسار' : 'Error submitting inquiry'));
    } finally {
      setTurnstileToken(null);
      setTurnstileResetKey((k) => k + 1);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {addressDisplay}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'اتصل بنا' : 'Contact Us'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {isAr
              ? `تواصل مع نمرة يوسف في ${addressDisplay} لتأجير الرافعات الشوكية 1–10 طن، الصيانة، بيع وشراء المستعمل، ونش كرين بيك أب 2–10 طن والريكفري على مدار 24 ساعة.`
              : `Visit or call Nimra Yousif at ${addressDisplay} for 1–10 ton forklift rental, forklift repair, used forklift buy & sell, 2–10 ton pickup crane rental, and 24/7 recovery across the UAE.`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 bg-white p-7 sm:p-9 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <h2 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-4">
              {isAr ? 'موقع الورشة وبيانات التواصل' : 'Yard Office & 24/7 Dispatch'}
            </h2>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{isAr ? 'العنوان ونطاق الخدمة' : 'Address & UAE Service Area'}</h3>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    <strong className="text-slate-900">
                      {addressDisplay}
                    </strong>
                    <br />
                    {isAr
                      ? 'الشارقة، دبي، عجمان، أبوظبي، العين، رأس الخيمة، أم القيوين والفجيرة'
                      : 'Serving Sharjah, Dubai, Ajman, Abu Dhabi & all UAE Emirates'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{isAr ? 'الهاتف (24/7)' : 'Phone (24/7 Dispatch)'}</h3>
                  <a
                    href={telHref}
                    onClick={() => trackEvent('phone_click', { location: 'contact_card' })}
                    className="text-slate-900 hover:text-[#A9212A] font-bold text-base block mt-0.5 tabular-nums"
                  >
                    {settings.phone}
                  </a>
                  <span className="text-xs text-slate-500">
                    {isAr ? `${settings.hours_ar} · منذ عام 2000` : `${settings.hours_en} · Since 2000`}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{isAr ? 'البريد الإلكتروني' : 'Email'}</h3>
                  <a href={mailtoHref} className="text-slate-900 hover:text-[#A9212A] font-semibold block mt-0.5 break-all">
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center text-emerald-700 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{isAr ? 'واتساب' : 'WhatsApp'}</h3>
                  <a
                    href={buildWaHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { location: 'contact_card' })}
                    className="text-emerald-700 hover:underline font-bold text-base block mt-0.5 tabular-nums"
                  >
                    {settings.whatsapp}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={telHref}
                  onClick={() => trackEvent('phone_click', { location: 'contact_cta_phone' })}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 rounded-xl text-xs shadow-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{isAr ? 'اتصال هاتفي 24/7' : 'Call 24/7 Line'}</span>
                </a>

                <button
                  type="button"
                  onClick={handleOpenLiveVoiceCall}
                  className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-3 px-4 rounded-xl text-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>{isAr ? 'مكالمة صوتية مباشرة' : 'Live Voice Call'}</span>
                </button>
              </div>

              <a
                href={buildWaHref('Hello Nimra Yousif Forklift, I would like to inquire about forklift rental, repair, or used buy/sell.')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'contact_cta' })}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3.5 rounded-xl text-sm shadow-xs flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>{isAr ? settings.whatsapp_label_ar : settings.whatsapp_label_en}</span>
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white p-7 sm:p-10 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <h2 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-4">
              {isAr ? 'أرسل استفسارك' : 'Send an Inquiry'}
            </h2>

            {success ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-8 rounded-xl text-center space-y-3">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
                <h3 className="font-bold text-slate-900 text-lg">
                  {isAr ? 'تم إرسال الاستفسار بنجاح!' : 'Inquiry Sent Successfully!'}
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  {isAr
                    ? 'شكراً لتواصلك معنا. سيقوم فريق العمليات بالرد عليك في أقرب وقت.'
                    : 'Thank you for reaching out. Our operations team will contact you promptly.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="mt-3 bg-white hover:bg-slate-100 text-slate-800 px-5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200"
                >
                  {isAr ? 'إرسال استفسار آخر' : 'Send Another Inquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="bg-red-50 p-3.5 rounded-xl border border-red-200 text-red-800 text-xs flex items-center gap-2" role="alert">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" /> {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isAr ? 'الاسم الكامل *' : 'Your Full Name *'}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={isAr ? 'أحمد المزروعي' : 'Ahmed Al Mazrooei'}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {isAr ? 'رقم الهاتف *' : 'Phone Number *'}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+971 50 123 4567"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isAr ? 'عنوان البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@company.ae"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {isAr ? 'الرسالة / المتطلبات *' : 'Message / Requirements *'}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={
                      isAr
                        ? 'حدد نوع الرافعة أو ونش بيك أب والوزن (1–10 طن) والمدة والموقع...'
                        : 'Specify forklift tonnage (1–10 ton), pickup crane (2–10 ton), repair, or recovery location...'
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                  ></textarea>
                </div>

                <TurnstileWidget
                  action="contact"
                  onTokenChange={setTurnstileToken}
                  resetKey={turnstileResetKey}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-3.5 rounded-xl text-sm shadow-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    isAr ? 'جاري الإرسال...' : 'Sending Inquiry...'
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{isAr ? 'إرسال الرسالة' : 'Send Message'}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Embedded Google Map of Industrial Area, Sharjah (8C67+WH2) */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {isAr
                  ? `موقعنا على الخريطة: ${addressDisplay}`
                  : `Yard & Workshop Map — ${addressDisplay}`}
              </h2>
              <p className="text-xs text-slate-500">Coordinates: {mapInfo.coordinatesLabel}</p>
            </div>
            <a
              href={mapInfo.externalHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#A9212A] hover:underline"
            >
              {isAr ? 'فتح في خرائط جوجل' : 'Open in Google Maps'}
            </a>
          </div>
          <LazyGoogleMap
            title={`Nimra Yousif Forklift Location — ${addressDisplay}`}
            embedSrc={mapInfo.embedSrc}
            externalHref={mapInfo.externalHref}
            heightClass="h-72 sm:h-80"
            isAr={isAr}
          />
        </section>
      </div>
    </div>
  );
};
