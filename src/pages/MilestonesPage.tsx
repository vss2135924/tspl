import React from 'react';
import { useCmsData } from '../contexts/CmsDataContext';

export const MilestonesPage: React.FC = () => {
  const { milestones } = useCmsData();

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Corporate Heritage</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Milestones & Growth Timeline</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Over two decades of continuous investment in CNC sheet metal automation, fire-door testing, and modular cleanroom fabrication.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="relative border-l border-slate-200 ml-4 md:ml-6 space-y-10">
          {milestones.map((ms) => (
            <div key={ms.id} className="relative pl-8 md:pl-10">
              <div className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#F28C28] ring-4 ring-white" />
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xl font-extrabold font-mono text-[#0B2A4A] tabular-nums">
                    {ms.year}
                  </span>
                  {ms.metric && (
                    <span className="text-xs font-semibold text-[#F28C28]">{ms.metric}</span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-[#0B2A4A] mb-2">{ms.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{ms.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
