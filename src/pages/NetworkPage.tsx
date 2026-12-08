import React, { useMemo, useState } from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useCmsData } from '../contexts/CmsDataContext';

export const NetworkPage: React.FC = () => {
  const { networkLocations } = useCmsData();
  const [regionFilter, setRegionFilter] = useState('all');

  const regions = useMemo(() => {
    const set = new Set(networkLocations.map((n) => n.region));
    return ['all', ...Array.from(set)];
  }, [networkLocations]);

  const filtered = useMemo(() => {
    if (regionFilter === 'all') return networkLocations;
    return networkLocations.filter((n) => n.region === regionFilter);
  }, [networkLocations, regionFilter]);

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Presence & Export Logistics</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Global Manufacturing & Sales Network</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Production facilities, regional engineering desks, and export coordination hubs serving 28 countries.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-14 space-y-8">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {regions.map((reg) => (
            <button
              key={reg}
              onClick={() => setRegionFilter(reg)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                regionFilter === reg
                  ? 'bg-white text-[#0B2A4A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B2A4A]'
              }`}
            >
              {reg === 'all' ? 'All Regions' : reg}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((loc) => (
            <div
              key={loc.id}
              className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F28C28]">{loc.region}</span>
                <span className="text-slate-500">{loc.country}</span>
              </div>
              <h2 className="text-xl font-bold text-[#0B2A4A]">{loc.city}</h2>
              <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#0B2A4A]" />
                <span>{loc.officeType}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 space-y-2 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#F28C28] shrink-0 mt-0.5" />
                  <span>{loc.address}</span>
                </div>
                {loc.phone && (
                  <div className="flex items-center gap-2 tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#F28C28] shrink-0" />
                    <span>{loc.phone}</span>
                  </div>
                )}
                {loc.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#F28C28] shrink-0" />
                    <span>{loc.email}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
