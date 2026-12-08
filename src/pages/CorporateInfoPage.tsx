import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { MediaAssetImage } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';
import type { AppRoute } from '../types/cms';

interface CorporateInfoPageProps {
  slug: string;
  onNavigate: (route: AppRoute) => void;
}

export const CorporateInfoPage: React.FC<CorporateInfoPageProps> = ({ slug, onNavigate }) => {
  const { corporatePages } = useCmsData();
  const page = corporatePages.find((p) => p.slug === slug) || corporatePages[0];

  const corporateLinks = corporatePages.filter((p) => p.sectionGroup === 'corporate');
  const operationsLinks = corporatePages.filter((p) => p.sectionGroup === 'operations');

  if (!page) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center text-slate-600">
        Page content is currently unavailable.
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Page Hero Banner */}
      <section className="bg-[#0B2A4A] text-white py-14 border-b border-[#133b66]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2 capitalize">
            {page.sectionGroup} Overview
          </div>
          <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-balance">
            {page.title}
          </h1>
          <p className="text-slate-300 mt-3 max-w-3xl leading-relaxed">{page.summary}</p>
        </div>
      </section>

      {/* Main Content + Sidebar Navigation */}
      <section className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-2 px-2">Corporate</div>
              <div className="space-y-1">
                {corporateLinks.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onNavigate({ page: 'corporate', slug: item.slug })}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                      item.slug === page.slug
                        ? 'bg-[#0B2A4A] text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
                <button
                  onClick={() => onNavigate({ page: 'milestones' })}
                  className="w-full text-left px-3 py-2 text-sm rounded-md text-slate-700 hover:bg-slate-200/60"
                >
                  Milestones Timeline
                </button>
                <button
                  onClick={() => onNavigate({ page: 'team' })}
                  className="w-full text-left px-3 py-2 text-sm rounded-md text-slate-700 hover:bg-slate-200/60"
                >
                  Management Team
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-500 mb-2 px-2">Operations & Quality</div>
              <div className="space-y-1">
                {operationsLinks.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onNavigate({ page: 'corporate', slug: item.slug })}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                      item.slug === page.slug
                        ? 'bg-[#0B2A4A] text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
                <button
                  onClick={() => onNavigate({ page: 'network' })}
                  className="w-full text-left px-3 py-2 text-sm rounded-md text-slate-700 hover:bg-slate-200/60"
                >
                  Global Network
                </button>
              </div>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-8">
          {page.imageUrl && (
            <div className="aspect-[16/8] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <MediaAssetImage
                src={page.imageUrl}
                alt={page.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="space-y-4 text-slate-700 leading-relaxed text-base">
            {page.content.split('\n\n').map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {page.highlights && page.highlights.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
              <h2 className="text-lg font-bold text-[#0B2A4A] mb-4">Key Capabilities & Highlights</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {page.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[#0B2A4A] text-white rounded-lg p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold">Need Custom Engineering Specifications?</h3>
              <p className="text-sm text-slate-300 mt-1">
                Connect with TSPL technical specialists for plant audits, samples, or project RFQs.
              </p>
            </div>
            <button
              onClick={() => onNavigate({ page: 'contact' })}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#F28C28] hover:bg-[#d97614] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Contact Engineering</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
