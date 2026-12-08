import React from 'react';
import { User } from 'lucide-react';
import { MediaAssetImage } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';

export const TeamPage: React.FC = () => {
  const { teamMembers } = useCmsData();

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Leadership</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Management Team</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Experienced mechanical engineers, cleanroom architects, and export specialists guiding TSPL operations.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden flex flex-col"
            >
              <div className="aspect-square bg-[#0B2A4A]/5 overflow-hidden flex items-center justify-center">
                {member.photoUrl ? (
                  <MediaAssetImage
                    src={member.photoUrl}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0B2A4A] to-[#1d4f85] flex flex-col items-center justify-center text-white p-6">
                    <User className="w-12 h-12 text-[#F28C28] mb-2" />
                    <span className="text-lg font-bold font-display">
                      {member.name
                        .split(' ')
                        .map((w) => w[0])
                        .join('')}
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5 space-y-2 flex-1">
                <div className="text-xs font-semibold text-[#F28C28]">{member.department}</div>
                <h2 className="text-lg font-bold text-[#0B2A4A]">{member.name}</h2>
                <div className="text-xs font-medium text-slate-600">{member.designation}</div>
                <p className="text-xs text-slate-600 leading-relaxed pt-2">{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
