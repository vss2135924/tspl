import React from 'react';
import { Award as AwardIcon } from 'lucide-react';
import { MediaAssetImage } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';

export const AwardsPage: React.FC = () => {
  const { awards } = useCmsData();

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Recognition & Accreditations</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Awards & Achievements</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Industry recognitions for precision engineering, biopharma cleanroom execution, and export growth.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {awards.map((award) => (
            <div
              key={award.id}
              className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-4 bg-slate-200 min-h-[160px]">
                <MediaAssetImage src={award.imageUrl} alt={award.title} />
              </div>
              <div className="sm:col-span-8 p-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span className="font-semibold text-[#F28C28]">{award.category}</span>
                  <span>{award.year}</span>
                </div>
                <div className="flex items-start gap-2">
                  <AwardIcon className="w-5 h-5 text-[#0B2A4A] shrink-0 mt-0.5" />
                  <h2 className="text-lg font-bold text-[#0B2A4A] leading-snug">{award.title}</h2>
                </div>
                <div className="text-xs font-medium text-slate-600">Issued by {award.issuer}</div>
                <p className="text-sm text-slate-600 leading-relaxed pt-1">{award.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
