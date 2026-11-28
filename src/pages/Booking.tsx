import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Booking: React.FC = () => {
  const { lang } = useLanguage();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const preMachineryId = searchParams.get('machinery_id') || '';
  const preCategory = searchParams.get('category') || 'forklifts';
  const preCapacity = searchParams.get('capacity') || '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
        lang === 'ar'
          ? 'يرجى تعبئة جميع الحقول الإلزامية (الاسم، الهاتف، الإمارة، تاريخ البدء).'
          : 'Please fill in all required fields (Name, Phone, Emirate, Start Date).'
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit booking');
      }

      navigate(
        `/booking-confirmation?ref=${data.booking.booking_reference}&name=${encodeURIComponent(formData.customer_name)}&machinery=${encodeURIComponent(formData.machinery_category)}`
      );
    } catch (err: any) {
      setError(err.message || (lang === 'ar' ? 'حدث خطأ. يرجى المحاولة مرة أخرى.' : 'An error occurred. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-amber-700 font-bold uppercase tracking-widest text-xs">
            {lang === 'ar' ? 'طلب إيجار آمن عبر الإنترنت' : 'Online Rental Request'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            {lang === 'ar' ? 'حجز الرافعات الشوكية والمتنقلة' : 'Book Forklift & Mobile Crane'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            {lang === 'ar'
              ? 'أرسل طلب التأجير الخاص بك. سيقوم فريق العمليات لدينا بمراجعة التوافر والاتصال بك فوراً. متاح على مدار 24 ساعة.'
              : 'Submit your rental request. Our operations team reviews availability and contacts you promptly. Available 24/7.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center gap-3 text-sm">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-7 sm:p-10 lg:p-12 rounded-2xl border border-slate-200 shadow-xs space-y-10">
          {/* 1. Customer Information */}
          <div className="space-y-5">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              {lang === 'ar' ? '1. معلومات العميل' : '1. Customer Information'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  name="customer_name"
                  required
                  placeholder={lang === 'ar' ? 'مثال: أحمد المزروعي' : 'e.g. Ahmed Al Mazrooei'}
                  value={formData.customer_name}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'اسم الشركة (اختياري)' : 'Company Name (Optional)'}
                </label>
                <input
                  type="text"
                  name="company_name"
                  placeholder={lang === 'ar' ? 'مثال: شركة الإمارات للمقاولات ذ.م.م' : 'e.g. Emirates Contracting LLC'}
                  value={formData.company_name}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'رقم الهاتف (الإمارات) *' : 'Phone Number (UAE) *'}
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="+971 50 123 4567"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'رقم الواتساب' : 'WhatsApp Number'}
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  placeholder="+971 50 123 4567"
                  value={formData.whatsapp}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'عنوان البريد الإلكتروني' : 'Email Address'}
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@company.ae"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>
            </div>
          </div>

          {/* 2. Equipment Selection */}
          <div className="space-y-5">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              {lang === 'ar' ? '2. متطلبات المعدات والإيجار' : '2. Fleet & Rental Requirements'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'فئة المعدات *' : 'Fleet Category *'}
                </label>
                <select
                  name="machinery_category"
                  value={formData.machinery_category}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                >
                  <option value="forklifts">{lang === 'ar' ? 'رافعات شوكية (1 - 52 طن)' : 'Forklifts (1T – 52T)'}</option>
                  <option value="cranes">{lang === 'ar' ? 'الكرينات وبيك أب كرين (2 - 250 طن)' : 'Cranes & Pickup Cranes (2T – 250T)'}</option>
                  <option value="earthmoving">{lang === 'ar' ? 'معدات الرفع والحفر (بوبكات، بوم ليفت، تلي هاندلر)' : 'Access & Earthmoving (Bobcat, Boomlift, JCB)'}</option>
                  <option value="transport">{lang === 'ar' ? 'لوبيد، تريلا، بيك أب وريكفري (3 - 15 طن)' : 'Lowbed, Pickup & Recovery (3T – 100T)'}</option>
                  <option value="repair">{lang === 'ar' ? 'طلب صيانة وإصلاح رافعات شوكية' : 'Forklift Repair & Maintenance Service'}</option>
                  <option value="buy-sell">{lang === 'ar' ? 'بيع أو شراء رافعة شوكية مستعملة' : 'Used Forklift Buy / Sell Valuation'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'السعة المحددة / الموديل' : 'Specific Capacity / Model'}
                </label>
                <input
                  type="text"
                  name="capacity"
                  placeholder={lang === 'ar' ? 'مثال: رافعة شوكية 10 طن أو ريكفري 15 طن' : 'e.g. 10 Ton Forklift, Bobcat, or 50T Lowbed'}
                  value={formData.capacity}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'تاريخ بدء الإيجار *' : 'Rental Start Date *'}
                </label>
                <input
                  type="date"
                  name="rental_start_date"
                  required
                  value={formData.rental_start_date}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'نوع ومدة الإيجار *' : 'Rental Type & Duration *'}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    name="rental_type"
                    value={formData.rental_type}
                    onChange={handleChange}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-3 text-slate-900 text-sm focus:outline-none focus:border-[#A9212A] focus:bg-white"
                  >
                    <option value="Daily">{lang === 'ar' ? 'يومي' : 'Daily'}</option>
                    <option value="Weekly">{lang === 'ar' ? 'أسبوعي' : 'Weekly'}</option>
                    <option value="Monthly">{lang === 'ar' ? 'شهري' : 'Monthly'}</option>
                    <option value="Custom Duration">{lang === 'ar' ? 'مخصص' : 'Custom'}</option>
                  </select>
                  <input
                    type="text"
                    name="rental_duration"
                    placeholder={lang === 'ar' ? 'مثال: 3 أشهر' : 'e.g. 3 Months'}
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
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">
              {lang === 'ar' ? '3. موقع المشروع والتشغيل' : '3. Project Location & Operator'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'إمارة الدولة *' : 'UAE Emirate *'}
                </label>
                <select
                  name="emirate"
                  value={formData.emirate}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                >
                  <option value="Dubai">{lang === 'ar' ? 'دبي (القصيص وغيرها)' : 'Dubai (Al Qusais & All Zones)'}</option>
                  <option value="Abu Dhabi">{lang === 'ar' ? 'أبوظبي' : 'Abu Dhabi'}</option>
                  <option value="Al Ain">{lang === 'ar' ? 'العين' : 'Al Ain'}</option>
                  <option value="Sharjah">{lang === 'ar' ? 'الشارقة' : 'Sharjah'}</option>
                  <option value="Ajman">{lang === 'ar' ? 'عجمان' : 'Ajman'}</option>
                  <option value="Ras Al Khaimah">{lang === 'ar' ? 'رأس الخيمة' : 'Ras Al Khaimah'}</option>
                  <option value="Umm Al Quwain">{lang === 'ar' ? 'أم القيوين' : 'Umm Al Quwain'}</option>
                  <option value="Fujairah">{lang === 'ar' ? 'الفجيرة' : 'Fujairah'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'هل مطلوب مشغل؟ *' : 'Operator Required? *'}
                </label>
                <select
                  name="operator_required"
                  value={formData.operator_required}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                >
                  <option value="Yes">{lang === 'ar' ? 'نعم (مطلوب مشغل معتمد)' : 'Yes (Certified Operator Required)'}</option>
                  <option value="No">{lang === 'ar' ? 'لا (المعدة فقط)' : 'No (Machine Only)'}</option>
                  <option value="To Be Discussed">{lang === 'ar' ? 'يتم مناقشته لاحقاً' : 'To Be Discussed'}</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'موقع المشروع / تفاصيل الموقع' : 'Project Location / Site Details'}
                </label>
                <input
                  type="text"
                  name="project_location"
                  placeholder={lang === 'ar' ? 'مثال: المنطقة الحرة بجبل علي (جافزا) القطاع 4' : 'e.g. Jebel Ali Free Zone (JAFZA), Sector 4'}
                  value={formData.project_location}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'ar' ? 'متطلبات إضافية / ملاحظات' : 'Additional Requirements / Notes'}
                </label>
                <textarea
                  name="additional_requirements"
                  rows={3}
                  placeholder={lang === 'ar' ? 'حدد أي متطلبات لارتفاع الرفع، أو تصاريح الأمان، أو توقيت التسليم...' : 'Specify any lifting height requirements, safety passes, or delivery timing...'}
                  value={formData.additional_requirements}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#A9212A] focus:bg-white text-sm transition-colors"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#A9212A] hover:bg-[#8E1B22] text-white font-bold py-4 rounded-xl text-sm tracking-wide shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{lang === 'ar' ? 'جاري إرسال طلب الإيجار...' : 'Submitting Rental Request...'}</span>
                </>
              ) : (
                <span>{lang === 'ar' ? 'إرسال طلب الإيجار' : 'Submit Rental Request'}</span>
              )}
            </button>
            <p className="text-center text-slate-500 text-xs mt-3">
              {lang === 'ar'
                ? '* ملاحظة: تقديم هذا النموذج هو طلب إيجار. سيتصل بك فريقنا لتأكيد التوافر وعرض السعر.'
                : 'Submitting this form sends a formal rental request. Our dispatch team will confirm availability and rates promptly.'}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
