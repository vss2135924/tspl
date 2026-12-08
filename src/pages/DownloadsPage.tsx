import React, { useMemo, useState } from 'react';
import { Download, FileText, Lock, LogIn } from 'lucide-react';
import { triggerDocumentDownload } from '../components/MediaAssetImage';
import { useAuth } from '../contexts/AuthContext';
import { useCmsData } from '../contexts/CmsDataContext';
import type { AppRoute, DownloadDocument } from '../types/cms';

interface DownloadsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { downloads } = useCmsData();
  const [catFilter, setCatFilter] = useState('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const categories = useMemo(() => {
    const set = new Set(downloads.map((d) => d.category));
    return ['all', ...Array.from(set)];
  }, [downloads]);

  const publicDocs = useMemo(
    () =>
      downloads.filter(
        (d) => d.accessLevel === 'public' && (catFilter === 'all' || d.category === catFilter)
      ),
    [downloads, catFilter]
  );

  const protectedDocs = useMemo(
    () =>
      downloads.filter(
        (d) => d.accessLevel === 'protected' && (catFilter === 'all' || d.category === catFilter)
      ),
    [downloads, catFilter]
  );

  const handleDownload = async (docItem: DownloadDocument) => {
    setErrorMsg('');
    setDownloadingId(docItem.id);
    try {
      await triggerDocumentDownload(
        docItem.fileUrl,
        docItem.fileName,
        docItem.title,
        docItem.description
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to download document.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Technical Resource Library</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Downloads & Product Brochures</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Access TSPL product catalogs, technical datasheets, and login-protected CAD drawings and fire test dossiers.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-14 space-y-12">
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                catFilter === cat
                  ? 'bg-white text-[#0B2A4A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B2A4A]'
              }`}
            >
              {cat === 'all' ? 'All Documents' : cat}
            </button>
          ))}
        </div>

        {/* Public Downloads */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-[#0B2A4A]">Public Catalogs & Brochures</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {publicDocs.map((docItem) => (
              <div
                key={docItem.id}
                className="bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#F28C28]">{docItem.category}</span>
                    <span className="font-mono">{docItem.fileType || 'PDF'} · {docItem.fileSize || 'PDF'}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <FileText className="w-5 h-5 text-[#0B2A4A] shrink-0 mt-0.5" />
                    <h3 className="text-base font-bold text-[#0B2A4A] leading-snug">{docItem.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{docItem.description}</p>
                </div>

                <button
                  onClick={() => void handleDownload(docItem)}
                  disabled={downloadingId === docItem.id}
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-semibold rounded-md transition-colors disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5 text-[#F28C28]" />
                  <span>{downloadingId === docItem.id ? 'Preparing File...' : 'Download Document'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Protected Downloads */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#F28C28]" />
            <h2 className="text-xl font-bold text-[#0B2A4A]">
              Client & Engineering Portal Documents (Login Required)
            </h2>
          </div>

          {!user ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h3 className="text-lg font-bold text-[#0B2A4A]">
                  Sign In to Unlock CAD Details, Cleanroom SOPs & Fire Certificates
                </h3>
                <p className="text-sm text-slate-600">
                  Protected compliance dossiers and engineering drawings are restricted to registered TSPL partners, consultants, and project engineers.
                </p>
              </div>
              <button
                onClick={() => onNavigate({ page: 'login' })}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F28C28] hover:bg-[#d97614] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Register</span>
              </button>
            </div>
          ) : protectedDocs.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-sm text-slate-600">
              No protected documents match the selected category.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {protectedDocs.map((docItem) => (
                <div
                  key={docItem.id}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-[#0B2A4A]">{docItem.category} · Protected</span>
                      <span className="font-mono">{docItem.fileType || 'PDF'} · {docItem.fileSize || 'PDF'}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Lock className="w-5 h-5 text-[#F28C28] shrink-0 mt-0.5" />
                      <h3 className="text-base font-bold text-[#0B2A4A] leading-snug">{docItem.title}</h3>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{docItem.description}</p>
                  </div>

                  <button
                    onClick={() => void handleDownload(docItem)}
                    disabled={downloadingId === docItem.id}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-[#F28C28] hover:bg-[#d97614] text-white text-xs font-semibold rounded-md transition-colors disabled:opacity-60"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingId === docItem.id ? 'Preparing File...' : 'Download Protected File'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
