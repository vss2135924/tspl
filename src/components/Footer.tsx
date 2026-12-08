import React from 'react';
import { Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { useCmsData } from '../contexts/CmsDataContext';
import type { AppRoute } from '../types/cms';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { siteSettings, categories } = useCmsData();

  const go = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#071b30] text-slate-300 border-t border-[#133b66]">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Company Info */}
        <div className="space-y-4">
          <div className="text-2xl font-extrabold text-white font-display tracking-tight">
            {siteSettings.companyName}
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            {siteSettings.fullLegalName}. {siteSettings.tagline}.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {siteSettings.linkedinUrl && (
              <a
                href={siteSettings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TSPL on LinkedIn"
                className="w-9 h-9 rounded-md border border-slate-700 flex items-center justify-center hover:border-[#F28C28] hover:text-white transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {siteSettings.youtubeUrl && (
              <a
                href={siteSettings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TSPL on YouTube"
                className="w-9 h-9 rounded-md border border-slate-700 flex items-center justify-center hover:border-[#F28C28] hover:text-white transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Column 2: Corporate & Operations */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Corporate & Operations</h3>
          <ul className="space-y-2.5 text-sm">
            <li><button onClick={() => go({ page: 'corporate', slug: 'about-us' })} className="hover:text-white transition-colors">About Us</button></li>
            <li><button onClick={() => go({ page: 'corporate', slug: 'vision-mission' })} className="hover:text-white transition-colors">Vision & Mission</button></li>
            <li><button onClick={() => go({ page: 'milestones' })} className="hover:text-white transition-colors">Company Milestones</button></li>
            <li><button onClick={() => go({ page: 'corporate', slug: 'infrastructure' })} className="hover:text-white transition-colors">Infrastructure & Facilities</button></li>
            <li><button onClick={() => go({ page: 'corporate', slug: 'quality' })} className="hover:text-white transition-colors">Quality Certifications</button></li>
            <li><button onClick={() => go({ page: 'corporate', slug: 'exports' })} className="hover:text-white transition-colors">Global Exports</button></li>
          </ul>
        </div>

        {/* Column 3: Product Divisions */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Manufacturing Divisions</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  onClick={() => go({ page: 'products', categorySlug: cat.slug })}
                  className="hover:text-white transition-colors text-left"
                >
                  {cat.name}
                </button>
              </li>
            ))}
            <li><button onClick={() => go({ page: 'downloads' })} className="hover:text-white transition-colors">Technical Brochures & Downloads</button></li>
            <li><button onClick={() => go({ page: 'careers' })} className="hover:text-white transition-colors">Careers at TSPL</button></li>
          </ul>
        </div>

        {/* Column 4: Headquarters Contact */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Headquarters</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
              <span>{siteSettings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#F28C28] shrink-0" />
              <span className="tabular-nums">{siteSettings.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#F28C28] shrink-0" />
              <span>{siteSettings.email}</span>
            </li>
          </ul>
          <button
            onClick={() => go({ page: 'contact' })}
            className="mt-5 px-4 py-2 bg-[#F28C28] hover:bg-[#d97614] text-white text-xs font-semibold rounded-md transition-colors"
          >
            Submit Project Enquiry
          </button>
        </div>
      </div>

      <div className="border-t border-[#133b66] bg-[#051425]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            © {new Date().getFullYear()} {siteSettings.fullLegalName}. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <button onClick={() => go({ page: 'network' })} className="hover:text-white">Global Network</button>
            <button onClick={() => go({ page: 'news' })} className="hover:text-white">News</button>
            <button onClick={() => go({ page: 'awards' })} className="hover:text-white">Awards</button>
            <button onClick={() => go({ page: 'login' })} className="hover:text-white">Staff & Client Login</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
