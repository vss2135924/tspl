import React from 'react';
import { ExternalLink, Factory, Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { useCmsData } from '../contexts/CmsDataContext';

interface ContactPageProps {
  defaultProductInterest?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ defaultProductInterest }) => {
  const { siteSettings } = useCmsData();
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteSettings.address
  )}`;

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Get in Touch</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Contact TSPL Engineering</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Reach our technical quotations team for sheet metal OEM fabrication, industrial doors, or turnkey cleanroom projects.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-6 md:p-8">
          <h2 className="text-xl font-bold text-[#0B2A4A] mb-1">Project & Quotation Enquiry</h2>
          <p className="text-sm text-slate-600 mb-6">
            All enquiries are logged securely and routed directly to our engineering sales desk.
          </p>
          <EnquiryForm defaultProductInterest={defaultProductInterest} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0B2A4A]">Corporate Headquarters & Plants</h2>
            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F28C28] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#0B2A4A]">Head Office</div>
                  <div>{siteSettings.address}</div>
                </div>
              </div>
              {siteSettings.factoryAddress && (
                <div className="flex items-start gap-3">
                  <Factory className="w-5 h-5 text-[#F28C28] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#0B2A4A]">Manufacturing Campuses</div>
                    <div>{siteSettings.factoryAddress}</div>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 tabular-nums">
                <Phone className="w-5 h-5 text-[#F28C28] shrink-0" />
                <span>{siteSettings.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#F28C28] shrink-0" />
                <span>{siteSettings.email}</span>
              </div>
            </div>
          </div>

          {/* Facility Map Card with Google Maps External Directions */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
            <div className="bg-[#0B2A4A] text-white p-5 relative overflow-hidden">
              <svg
                viewBox="0 0 400 180"
                className="w-full h-40 opacity-30"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#94a3b8" strokeWidth="0.6" />
                  </pattern>
                </defs>
                <rect width="400" height="180" fill="url(#grid)" />
                <path d="M 30 140 Q 140 80 260 110 T 380 45" fill="none" stroke="#F28C28" strokeWidth="2.5" strokeDasharray="5 4" />
                <circle cx="205" cy="94" r="9" fill="#F28C28" />
                <circle cx="205" cy="94" r="18" fill="none" stroke="#F28C28" strokeWidth="1.5" />
              </svg>
              <div className="absolute inset-0 flex flex-col justify-between p-5 bg-gradient-to-t from-[#071b30]/90 via-transparent to-transparent">
                <div className="text-xs font-semibold text-[#F28C28]">Chakan MIDC Phase II, Pune</div>
                <div>
                  <div className="text-base font-bold text-white">{siteSettings.companyName} Campus</div>
                  <div className="text-xs text-slate-300 mt-0.5">18.7606° N, 73.8636° E · NH-60 Industrial Corridor</div>
                </div>
              </div>
            </div>
            <div className="p-4 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-600">Visitor hours: Mon–Sat, 09:00–18:00 IST</span>
              <a
                href={mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
