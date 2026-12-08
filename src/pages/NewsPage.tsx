import React, { useMemo, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { MediaAssetImage } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';
import type { NewsEvent } from '../types/cms';

export const NewsPage: React.FC = () => {
  const { newsEvents } = useCmsData();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeArticle, setActiveArticle] = useState<NewsEvent | null>(null);

  const categories = useMemo(() => {
    const set = new Set(newsEvents.map((n) => n.category));
    return ['all', ...Array.from(set)];
  }, [newsEvents]);

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return newsEvents;
    return newsEvents.filter((n) => n.category === categoryFilter);
  }, [newsEvents, categoryFilter]);

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Media & Exhibitions</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">News & Trade Events</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Plant expansions, international fire and cleanroom certifications, and upcoming industrial exhibitions.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-14 space-y-8">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                categoryFilter === cat
                  ? 'bg-white text-[#0B2A4A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B2A4A]'
              }`}
            >
              {cat === 'all' ? 'All Updates' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/10] bg-slate-200 overflow-hidden">
                <MediaAssetImage src={item.imageUrl} alt={item.title} />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs text-slate-500 mb-2 flex items-center gap-2 tabular-nums">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.eventDate}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0B2A4A] mb-2">{item.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
                </div>
                <button
                  onClick={() => setActiveArticle(item)}
                  className="text-left text-xs font-semibold text-[#F28C28] hover:text-[#d97614]"
                >
                  Read Full Release
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[88vh] overflow-y-auto border border-slate-200 shadow-xl">
            {activeArticle.imageUrl && (
              <div className="aspect-[16/8] bg-slate-100 overflow-hidden">
                <MediaAssetImage src={activeArticle.imageUrl} alt={activeArticle.title} />
              </div>
            )}
            <div className="p-6 md:p-8 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="text-xs text-slate-500 flex items-center gap-2 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#F28C28]" />
                  <span>{activeArticle.eventDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.category}</span>
                </div>
                <button
                  onClick={() => setActiveArticle(null)}
                  className="p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Close article"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-2xl font-bold text-[#0B2A4A]">{activeArticle.title}</h2>
              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                {activeArticle.content.split('\n\n').map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
