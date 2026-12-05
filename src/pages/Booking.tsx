import React, { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { toLocalizedPath } from '../seo/routeMeta';
import { trackEvent } from '../utils/analytics';
import { TurnstileWidget } from '../components/TurnstileWidget';

export const Booking: React.FC = () => {
  const { lang } = useLanguage();
  const isAr = lang === 'ar';
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const routeState = (location.state as { machinery_id?: string; category?: string; capacity?: string } | null) || {};
  const preMachineryId = routeState.machinery_id || searchParams.get('machinery_id') || '';
  const preCategory = routeState.category || searchParams.get('category') || 'forklifts';
  const preCapacity = routeState.capacity || searchParams.get('capacity') || '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const [formData, setFormData] = useState({
    customer_name: '',
    company_name: '',
    phone: '',
    whatsapp: '',
    email: '',
    machinery_category: preCategory,
    machinery_id: preMachineryId,
    capacity: preCapacity || '3 Ton',
    rental_start_date: new Date().toISOString().split('T')[0],
    rental_duration: '1 Month',
    rental_type: 'Monthly' as const,
    emirate: 'Dubai' as const,
    project_location: '',
    operator_required: 'Yes' as const,
    additional_requirements: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.customer_name || !formData.phone || !formData.emirate || !formData.rental_start_date) {
      setError(
        isAr
          ? 'يرجى تعبئة جميع الحقول الإلزامية (الاسم، الهاتف، الإمارة، تاريخ البدء).'
          : 'Please fill in all required fields (Name, Phone, Emirate, Start Date).'
      );
      return;
    }

    if (!turnstileToken) {
      setError(
        isAr
          ? 'يرجى إكمال التحقق الأمني قبل إرسال طلب عرض السعر.'
          : 'Please complete the security verification check before submitting your quote request.'
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          'cf-turnstile-response': turnstileToken
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit quote request');
      }

      trackEvent('quote_form_submit', {
        category: formData.machinery_category,
        emirate: formData.emirate
      });

      navigate(
        toLocalizedPath(
          `/booking-confirmation/?ref=${encodeURIComponent(data.booking.booking_reference)}&name=${encodeURIComponent(formData.customer_name)}&machinery=${encodeURIComponent(formData.machinery_category)}`,
          lang
        )
      );
    } catch (err: any) {
      setError(err.message || (isAr ? 'حدث خطأ. يرجى المحاولة مرة أخرى.' : 'An error occurred. Please try again.'));
      setTurnstileToken(null);
      setTurnstileResetKey((k) => k + 1);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {isAr ? 'طلب عرض سعر سريع · 24/7' : 'Nimra Yousif · 24/7 UAE Dispatch'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {isAr ? 'اطلب عرض سعر رافعة شوكية أو كرين' : 'Request a Forklift or Crane Quote'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            {isAr
              ? 'حدد المعدة والوزن (1–10 طن) وتاريخ البدء وموقع العمل في دبي أو الشارقة أو عجمان أو أبوظبي لتحصل على عرض سعر واضح.'
              : 'Tell us the machine, tonnage (1–10 ton), rental dates, and site location in Dubai or across the UAE. Our dispatch team reviews and gets back to you promptly.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3 text-sm" role="alert">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-7 sm:p-10 lg:p-12 rounded-2xl border border-slate-200 shadow-xs space-y-10">
          {/* 1. Customer Information */}
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              {isAr ? '1. بيانات العميل' : '1. Customer Information'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="quote-customer-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'الاسم الكامل *' : 'Full Name *'}
                </label>
                <input
                  id="quote-customer-name"
                  type="text"
                  name="customer_name"
                  autoComplete="name"
                  required
                  placeholder={isAr ? 'مثال: أحمد المزروعي' : 'e.g. Ahmed Al Mazrooei'}
                  value={formData.customer_name}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label htmlFor="quote-company-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'اسم الشركة (اختياري)' : 'Company Name (Optional)'}
                </label>
                <input
                  id="quote-company-name"
                  type="text"
                  name="company_name"
                  autoComplete="organization"
                  placeholder={isAr ? 'مثال: شركة الإمارات للمقاولات' : 'e.g. Emirates Contracting LLC'}
                  value={formData.company_name}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label htmlFor="quote-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'رقم الهاتف (الإمارات) *' : 'Phone Number (UAE) *'}
                </label>
                <input
                  id="quote-phone"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  required
                  placeholder="+971 50 123 4567"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label htmlFor="quote-whatsapp" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'رقم الواتساب' : 'WhatsApp Number'}
                </label>
                <input
                  id="quote-whatsapp"
                  type="tel"
                  name="whatsapp"
                  autoComplete="tel"
                  placeholder="+971 50 123 4567"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="quote-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'عنوان البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  id="quote-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="name@company.ae"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>
            </div>
          </div>

          {/* 2. Equipment Selection */}
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              {isAr ? '2. تفاصيل المعدة والخدمة' : '2. Equipment & Service Details'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="quote-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'نوع الخدمة / الفئة *' : 'Service / Equipment Category *'}
                </label>
                <select
                  id="quote-category"
                  name="machinery_category"
                  value={formData.machinery_category}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                >
                  <option value="forklifts">{isAr ? 'تأجير رافعات شوكية (1 - 10 طن)' : 'Forklift Rental (1–10 Ton)'}</option>
                  <option value="cranes">{isAr ? 'تأجير ونش وكرين بيك أب (2 - 10 طن)' : 'Pickup Crane / Hiab Rental (2–10 Ton)'}</option>
                  <option value="earthmoving">{isAr ? 'بوبكات، تلي هاندلر، بوم ليفت' : 'Bobcat, Telehandler & Boom Lift'}</option>
                  <option value="transport">{isAr ? 'ونش ريكفري ومقطورات (3 - 10 طن)' : 'Vehicle Recovery & Trailers (3–10 Ton)'}</option>
                  <option value="repair">{isAr ? 'صيانة وإصلاح رافعات شوكية' : 'Forklift Repair & Maintenance'}</option>
                  <option value="buy-sell">{isAr ? 'بيع أو شراء رافعة شوكية مستعملة' : 'Used Forklift Buy / Sell'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="quote-capacity" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'السعة / الموديل المطلوب' : 'Required Tonnage / Machine'}
                </label>
                <input
                  id="quote-capacity"
                  type="text"
                  name="capacity"
                  placeholder={isAr ? 'مثال: رافعة شوكية 5 طن أو ريكفري 7 طن' : 'e.g. 5 Ton Forklift, 3 Ton Pickup Crane, or Bobcat'}
                  value={formData.capacity}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label htmlFor="quote-start-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'تاريخ البدء *' : 'Start Date *'}
                </label>
                <input
                  id="quote-start-date"
                  type="date"
                  name="rental_start_date"
                  required
                  value={formData.rental_start_date}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label htmlFor="quote-rental-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'نوع ومدة الإيجار *' : 'Hire Type & Duration *'}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    id="quote-rental-type"
                    name="rental_type"
                    value={formData.rental_type}
                    onChange={handleChange}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white"
                  >
                    <option value="Daily">{isAr ? 'يومي' : 'Daily'}</option>
                    <option value="Weekly">{isAr ? 'أسبوعي' : 'Weekly'}</option>
                    <option value="Monthly">{isAr ? 'شهري' : 'Monthly'}</option>
                    <option value="Custom Duration">{isAr ? 'مخصص' : 'Custom'}</option>
                  </select>
                  <input
                    id="quote-duration"
                    type="text"
                    name="rental_duration"
                    aria-label={isAr ? 'مدة الإيجار' : 'Rental Duration'}
                    placeholder={isAr ? 'مثال: 3 أشهر' : 'e.g. 3 Months'}
                    value={formData.rental_duration}
                    onChange={handleChange}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Location & Operator */}
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              {isAr ? '3. موقع العمل والمشغل' : '3. Site Location & Operator'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="quote-emirate" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'الإمارة *' : 'UAE Emirate *'}
                </label>
                <select
                  id="quote-emirate"
                  name="emirate"
                  value={formData.emirate}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                >
                  <option value="Sharjah">{isAr ? 'الشارقة (المنطقة الصناعية وغيرها)' : 'Sharjah (Industrial Area & All Zones)'}</option>
                  <option value="Dubai">{isAr ? 'دبي (القصيص وجبل علي وغيرها)' : 'Dubai (Al Qusais, JAFZA & All Zones)'}</option>
                  <option value="Abu Dhabi">{isAr ? 'أبوظبي' : 'Abu Dhabi'}</option>
                  <option value="Al Ain">{isAr ? 'العين' : 'Al Ain'}</option>
                  <option value="Ajman">{isAr ? 'عجمان' : 'Ajman'}</option>
                  <option value="Ras Al Khaimah">{isAr ? 'رأس الخيمة' : 'Ras Al Khaimah'}</option>
                  <option value="Umm Al Quwain">{isAr ? 'أم القيوين' : 'Umm Al Quwain'}</option>
                  <option value="Fujairah">{isAr ? 'الفجيرة' : 'Fujairah'}</option>
                </select>
              </div>

              <div>
                <label htmlFor="quote-operator" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'هل مطلوب مشغل؟ *' : 'Operator Required? *'}
                </label>
                <select
                  id="quote-operator"
                  name="operator_required"
                  value={formData.operator_required}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                >
                  <option value="Yes">{isAr ? 'نعم (مع مشغل)' : 'Yes (With Operator)'}</option>
                  <option value="No">{isAr ? 'لا (المعدة فقط)' : 'No (Machine Only)'}</option>
                  <option value="To Be Discussed">{isAr ? 'يتم مناقشته لاحقاً' : 'To Be Discussed'}</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="quote-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'عنوان الموقع / المنطقة الصناعية' : 'Site Location / Industrial Area'}
                </label>
                <input
                  id="quote-location"
                  type="text"
                  name="project_location"
                  autoComplete="street-address"
                  placeholder={isAr ? 'مثال: المنطقة الصناعية بالشارقة أو جبل علي' : 'e.g. Sharjah Industrial Area (8C67+WH2) or JAFZA'}
                  value={formData.project_location}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="quote-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {isAr ? 'متطلبات إضافية / ملاحظات' : 'Additional Requirements / Notes'}
                </label>
                <textarea
                  id="quote-notes"
                  name="additional_requirements"
                  rows={3}
                  placeholder={isAr ? 'حدد ارتفاع الرفع أو تفاصيل العطل أو موقع التحميل والتنزيل...' : 'Specify lift height, pickup/dropoff locations, or repair fault details...'}
                  value={formData.additional_requirements}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-500 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-5">
            <TurnstileWidget
              action="quote"
              onTokenChange={setTurnstileToken}
              resetKey={turnstileResetKey}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-bold py-4 rounded-xl text-sm tracking-wide shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{isAr ? 'جاري إرسال الطلب...' : 'Submitting Quote Request...'}</span>
                </>
              ) : (
                <span>{isAr ? 'إرسال طلب عرض السعر' : 'Request Quote'}</span>
              )}
            </button>
            <p className="text-center text-slate-600 text-xs mt-3">
              {isAr
                ? 'سيقوم فريق العمليات لدينا بمراجعة الطلب والتواصل معك لتأكيد التوافر والسعر.'
                : 'Submitting this form sends a formal inquiry. Our Sharjah & UAE dispatch team will confirm availability and quote details.'}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
