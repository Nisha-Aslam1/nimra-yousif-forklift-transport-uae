import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, MessageCircle, ArrowLeft, Calendar } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Machinery } from '../types';

export const MachineryDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLanguage();
  const [machinery, setMachinery] = useState<Machinery | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/machinery/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setMachinery(data);
        if (data.main_image) setSelectedImage(data.main_image);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">
        <div className="inline-block w-9 h-9 border-4 border-[#A9212A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!machinery) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Machinery Not Found</h2>
        <p className="text-slate-600 text-sm">The requested equipment does not exist or has been removed.</p>
        <Link to="/machinery" className="inline-block bg-[#A9212A] text-white px-6 py-3 rounded-xl font-semibold text-sm shadow-xs">
          Return to Fleet Catalogue
        </Link>
      </div>
    );
  }

  const whatsappMessage = encodeURIComponent(
    `Hello FORKLIFT – Nimra Yousif, I would like to inquire about renting ${machinery.name_en} (${machinery.capacity}, Model: ${machinery.model}). Please provide quotation and availability.`
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-slate-600 hover:text-[#A9212A] text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Fleet Catalogue</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
          {/* Images Section */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden aspect-[4/3] shadow-xs">
              <img
                src={selectedImage || machinery.main_image}
                alt={machinery.name_en}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            {machinery.gallery && machinery.gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {machinery.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`h-24 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImage === img ? 'border-[#A9212A]' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Booking Actions */}
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">
                <span className="text-amber-700">{machinery.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700">{machinery.availability_status}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {lang === 'ar' ? machinery.name_ar : machinery.name_en}
              </h1>
            </div>

            <p className="text-slate-600 text-base leading-relaxed">
              {lang === 'ar' ? machinery.description_ar : machinery.description_en}
            </p>

            <div className="grid grid-cols-2 gap-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <span className="text-xs text-slate-500 font-medium">Capacity</span>
                <p className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">{machinery.capacity}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Model / Year</span>
                <p className="text-base font-bold text-slate-900 mt-0.5">{machinery.model}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Availability</span>
                <p className="text-base font-bold text-emerald-700 mt-0.5">{machinery.availability_status}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Service Coverage</span>
                <p className="text-base font-bold text-slate-900 mt-0.5">All 7 UAE Emirates & Al Ain</p>
              </div>
            </div>

            {/* Specifications */}
            {machinery.specifications && Object.keys(machinery.specifications).length > 0 && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900 border-b border-slate-200 pb-2">
                  Technical Specifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {Object.entries(machinery.specifications).map(([key, val]) => (
                    <div key={key} className="bg-white p-3.5 rounded-xl border border-slate-200 flex justify-between gap-3">
                      <span className="text-slate-500 capitalize">{key}:</span>
                      <strong className="text-slate-900 text-right">{val}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
              <Link
                to={`/book?machinery_id=${machinery.id}&category=${machinery.category}&capacity=${encodeURIComponent(machinery.capacity)}`}
                className="flex-1 bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold py-3.5 px-6 rounded-xl text-center text-sm shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book This Machinery</span>
              </Link>

              <a
                href={`https://wa.me/971551744230?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 px-6 rounded-xl text-center text-sm shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>WhatsApp (+971 55 174 4230)</span>
              </a>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                Inspected and certified for UAE industrial standards. Available for daily, weekly, or monthly rental with certified operators upon request.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
