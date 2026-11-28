import React, { useState } from 'react';
import { Phone, MessageCircle, MapPin, Mail, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Contact: React.FC = () => {
  const { lang } = useLanguage();
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error('Failed to send inquiry');
      setSuccess(true);
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err: any) {
      setError(err.message || (lang === 'ar' ? 'خطأ في إرسال الاستفسار' : 'Error submitting inquiry'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {lang === 'ar' ? 'تواصل معنا 24/7' : 'Get in Touch 24/7'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'ar' ? 'اتصل بشركة رافعات شوكية – نمرة يوسف' : 'Contact FORKLIFT — Nimra Yousif'}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {lang === 'ar'
              ? 'متاحون على مدار 24 ساعة في القصيص الصناعية 4 بدبي لتأجير وصيانة وبيع وشراء الرافعات والمعدات في جميع الإمارات والعين.'
              : 'Available 24/7 from Al Qusais Industrial Area 4, Dubai for forklift rental, 30+ yr repair services, used buy/sell & fleet dispatch across UAE & Al Ain.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5 bg-white p-7 sm:p-9 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-4">
              {lang === 'ar' ? 'المقر الرئيسي والاتصال' : 'Al Qusais Office & Dispatch'}
            </h3>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{lang === 'ar' ? 'العنوان ونطاق الخدمة' : 'Workshop Address & UAE Coverage'}</h4>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    <strong className="text-slate-900">Al Qusais Industrial Area 4, Dubai, UAE</strong>
                    <br />
                    {lang === 'ar'
                      ? 'خدمة 24/7 في دبي، أبوظبي، الشارقة، عجمان، رأس الخيمة، أم القيوين، الفجيرة والعين'
                      : 'Serving Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Umm Al Quwain, Fujairah & Al Ain'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{lang === 'ar' ? 'الهاتف والعمليات' : 'Phone & 24/7 Dispatch'}</h4>
                  <a href="tel:+971551744230" className="text-slate-900 hover:text-[#A9212A] font-bold text-base block mt-0.5 tabular-nums">
                    +971 55 174 4230
                  </a>
                  <span className="text-xs text-slate-500">{lang === 'ar' ? 'متاح 24/7 في جميع الإمارات' : 'Available 24/7 · Working Since 2000'}</span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{lang === 'ar' ? 'البريد الإلكتروني' : 'Official Email'}</h4>
                  <a href="mailto:info@nimrayousaftransport.com" className="text-slate-900 hover:text-[#A9212A] font-semibold block mt-0.5 break-all">
                    info@nimrayousaftransport.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-center text-emerald-700 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{lang === 'ar' ? 'واتساب الأعمال' : 'WhatsApp Business'}</h4>
                  <a
                    href="https://wa.me/971551744230"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 hover:underline font-bold text-base block mt-0.5 tabular-nums"
                  >
                    +971 55 174 4230
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <a
                href="https://wa.me/971551744230?text=Hello%20FORKLIFT%20-%20Nimra%20Yousif,%20I%20would%20like%20to%20inquire%20about%20forklift%20rental,%20repair,%20or%20used%20buy/sell."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 rounded-xl text-sm shadow-xs flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>{lang === 'ar' ? 'دردشة فورية عبر الواتساب' : 'Instant WhatsApp Chat'}</span>
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white p-7 sm:p-10 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-200 pb-4">
              {lang === 'ar' ? 'أرسل استفسارك' : 'Send an Inquiry'}
            </h3>

            {success ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-8 rounded-xl text-center space-y-3">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-slate-900 text-lg">
                  {lang === 'ar' ? 'تم إرسال الاستفسار بنجاح!' : 'Inquiry Sent Successfully!'}
                </h4>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  {lang === 'ar'
                    ? 'شكراً لتواصلك معنا. سيقوم فريق العمليات بالرد عليك في أقرب وقت.'
                    : 'Thank you for reaching out. Our operations team will contact you promptly.'}
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-3 bg-white hover:bg-slate-100 text-slate-800 px-5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200"
                >
                  {lang === 'ar' ? 'إرسال استفسار آخر' : 'Send Another Inquiry'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="bg-red-50 p-3.5 rounded-xl border border-red-200 text-red-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" /> {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {lang === 'ar' ? 'الاسم الكامل *' : 'Your Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={lang === 'ar' ? 'أحمد المزروعي' : 'Ahmed Al Mazrooei'}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {lang === 'ar' ? 'رقم الهاتف *' : 'Phone Number *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+971 50 123 4567"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'ar' ? 'عنوان البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@company.ae"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'ar' ? 'الرسالة / المتطلبات *' : 'Message / Requirements *'}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={lang === 'ar' ? 'حدد نوع الرافعة، والمدة، وإمارة الدولة...' : 'Specify forklift capacity or mobile crane tonnage and UAE emirate...'}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white transition-colors"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-3.5 rounded-xl text-sm shadow-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (lang === 'ar' ? 'جاري الإرسال...' : 'Sending Inquiry...') : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'إرسال الرسالة' : 'Send Message'}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
