import React from 'react';
import { Printer, X, Download, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

interface QuotationPDFModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData?: {
    booking_reference?: string;
    customer_name?: string;
    company_name?: string;
    phone?: string;
    email?: string;
    machinery_category?: string;
    capacity?: string;
    rental_start_date?: string;
    rental_duration?: string;
    rental_type?: string;
    emirate?: string;
    project_location?: string;
    operator_required?: string;
    additional_requirements?: string;
    created_at?: string;
  };
}

export const QuotationPDFModal: React.FC<QuotationPDFModalProps> = ({ isOpen, onClose, bookingData }) => {
  const { settings } = useSiteSettings();
  if (!isOpen) return null;

  const ref = bookingData?.booking_reference || 'NIMRA-2026-000001';
  const customerName = bookingData?.customer_name || 'Valued Client';
  const companyName = bookingData?.company_name || 'General Contractor / Client';
  const phone = bookingData?.phone || '+971 55 174 4230';
  const email = bookingData?.email || settings.email;
  const category = bookingData?.machinery_category || 'Forklift Rental';
  const capacity = bookingData?.capacity || '1–10 Ton';
  const startDate = bookingData?.rental_start_date || new Date().toISOString().split('T')[0];
  const duration = bookingData?.rental_duration || '1 Month';
  const rentalType = bookingData?.rental_type || 'Monthly';
  const emirate = bookingData?.emirate || 'Sharjah';
  const location = bookingData?.project_location || '8C67+WH2 - Industrial Area, Sharjah, UAE';
  const operator = bookingData?.operator_required || 'Yes';
  const notes = bookingData?.additional_requirements || 'Standard terms & conditions apply. Equipment inspected and certified.';
  const dateIssued = bookingData?.created_at ? new Date(bookingData.created_at).toLocaleDateString() : new Date().toLocaleDateString();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none">
        {/* Modal Header Actions (Hidden on Print) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#A9212A]" />
            <h2 className="font-bold text-base">Official Quotation / Service Order PDF</h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-[#A9212A] hover:bg-[#8E1B22] text-white font-semibold px-4 py-2 rounded-xl text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable PDF Document Body */}
        <div className="p-8 sm:p-12 overflow-y-auto space-y-8 bg-white text-slate-900 font-sans print:p-6 print:overflow-visible">
          {/* Top Brand Banner */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-6 gap-6">
            <div className="flex items-center gap-4">
              <img
                src="/images/nimra-yousif-forklift-logo.png"
                alt="Nimra Yousif Forklift Logo"
                className="w-14 h-14 rounded-full object-cover border border-amber-500 shadow-xs"
              />
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  NIMRA YOUSIF FORKLIFT &amp; CRANE HIRE
                </h1>
                <p className="text-xs font-bold uppercase tracking-widest text-[#A9212A]">
                  رافعات شوكية – نمرة يوسف · Since 2000
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  8C67+WH2 - Industrial Areas - Industrial Area - Sharjah - UAE · Tel: {settings.phone}
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right bg-slate-50 p-4 rounded-xl border border-slate-200 min-w-[220px]">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Reference Number</div>
              <div className="text-lg font-black text-[#A9212A] font-mono tracking-wide">{ref}</div>
              <div className="text-xs text-slate-600 mt-1">Date: <strong className="text-slate-900">{dateIssued}</strong></div>
            </div>
          </div>

          {/* Client & Dispatch Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700">Client Information</h3>
              <p className="font-bold text-slate-900 text-base">{customerName}</p>
              <p className="text-slate-600 text-xs font-medium">{companyName}</p>
              <p className="text-slate-600 text-xs">Phone: <span className="font-semibold text-slate-900">{phone}</span></p>
              <p className="text-slate-600 text-xs">Email: <span className="font-semibold text-slate-900">{email}</span></p>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700">Operations &amp; Dispatch Desk</h3>
              <p className="text-slate-700 text-xs">Base: <strong className="text-slate-900">Industrial Area, Sharjah (8C67+WH2)</strong></p>
              <p className="text-slate-700 text-xs">Emirate Service Area: <strong className="text-slate-900">{emirate}, UAE</strong></p>
              <p className="text-slate-700 text-xs">Support: <strong className="text-slate-900">Available 24/7 Dispatch</strong></p>
              <p className="text-slate-700 text-xs">Email: <strong className="text-slate-900">{settings.email}</strong></p>
            </div>
          </div>

          {/* Equipment & Rental Order Specs Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
              Requested Machinery &amp; Service Order Specifications
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-3.5 font-semibold">Service / Equipment Category</th>
                    <th className="p-3.5 font-semibold">Capacity / Tonnage</th>
                    <th className="p-3.5 font-semibold">Hire Type &amp; Duration</th>
                    <th className="p-3.5 font-semibold">Start Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  <tr>
                    <td className="p-3.5 font-bold text-slate-900 capitalize">{category}</td>
                    <td className="p-3.5 font-semibold text-amber-700">{capacity}</td>
                    <td className="p-3.5 text-slate-700">{rentalType} ({duration})</td>
                    <td className="p-3.5 text-slate-700 font-mono">{startDate}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Project Location & Requirements */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-700 block">Project / Site Location:</span>
              <p className="text-slate-900 font-medium">{location}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-700 block">Operator &amp; Additional Requirements:</span>
              <p className="text-slate-900 font-medium">Operator Required: <strong className="text-emerald-700">{operator}</strong></p>
              <p className="text-slate-600 text-xs mt-1 italic">{notes}</p>
            </div>
          </div>

          {/* Terms & Official Stamp Section */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
            <div className="space-y-2 max-w-lg text-[11px] text-slate-500 leading-relaxed">
              <div className="flex items-center gap-1.5 text-slate-700 font-bold">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Certified 1–10 Ton Fleet &amp; Third-Party Inspected Equipment</span>
              </div>
              <p>
                This document is a formal quote request record issued by Nimra Yousif Forklift Operations in Industrial Area, Sharjah (8C67+WH2), UAE. Final rates and dispatch availability are confirmed by our dispatch desk upon site access verification.
              </p>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-dashed border-slate-300 text-center min-w-[200px] space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Authorized Stamp</div>
              <div className="text-sm font-black text-[#A9212A] tracking-wider py-2">
                NIMRA YOUSIF<br />
                <span className="text-xs font-semibold text-slate-700">FORKLIFT SHARJAH · UAE</span>
              </div>
              <div className="text-[10px] text-emerald-700 font-bold">✓ OPERATIONS VERIFIED</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
