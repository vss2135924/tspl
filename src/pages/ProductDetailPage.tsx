import React, { useState } from 'react';
import { ArrowLeft, Download, Send } from 'lucide-react';
import { MediaAssetImage, triggerDocumentDownload } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';
import type { AppRoute } from '../types/cms';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (route: AppRoute) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug, onNavigate }) => {
  const { products } = useCmsData();
  const product = products.find((p) => p.slug === slug) || products[0];
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center text-slate-600">
        Product not found.
      </div>
    );
  }

  const gallery = product.images && product.images.length > 0 ? product.images : [''];
  const currentImg = gallery[activeImgIdx] || gallery[0];

  return (
    <div className="bg-white">
      <div className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <button
            onClick={() => onNavigate({ page: 'products' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B2A4A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Product Catalog</span>
          </button>
          <div className="text-xs text-slate-500">
            {product.categoryName} {product.subcategory ? `· ${product.subcategory}` : ''}
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
            <MediaAssetImage
              src={currentImg}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIdx(idx)}
                  className={`aspect-[4/3] rounded-md overflow-hidden border-2 transition-colors ${
                    idx === activeImgIdx ? 'border-[#F28C28]' : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <MediaAssetImage src={imgUrl} alt={`${product.name} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Specifications */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="text-xs font-semibold text-[#F28C28] mb-1.5">
              {product.categoryName}
              {product.subcategory ? ` · ${product.subcategory}` : ''}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold font-display text-[#0B2A4A]">
              {product.name}
            </h1>
            <p className="text-slate-600 mt-3 leading-relaxed">{product.shortDescription}</p>
          </div>

          <div className="text-sm text-slate-700 leading-relaxed space-y-3 border-t border-slate-200 pt-5">
            {product.description.split('\n\n').map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* Technical Specifications Table */}
          {product.specifications && product.specifications.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 text-xs font-bold text-[#0B2A4A]">
                Technical Specifications
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-200">
                  {product.specifications.map((spec, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-semibold text-slate-700 bg-slate-50/50 w-2/5">
                        {spec.label}
                      </td>
                      <td className="px-4 py-3 text-slate-800 tabular-nums">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => {
                onNavigate({ page: 'contact', productInterest: product.name });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#F28C28] hover:bg-[#d97614] text-white text-sm font-semibold rounded-md transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Request Product Quote</span>
            </button>

            {product.brochureUrl && (
              <button
                onClick={() =>
                  void triggerDocumentDownload(
                    product.brochureUrl!,
                    product.brochureName || `${product.slug}-datasheet.pdf`,
                    product.name,
                    product.description
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-slate-300 hover:bg-slate-50 text-[#0B2A4A] text-sm font-semibold rounded-md transition-colors"
              >
                <Download className="w-4 h-4 text-[#F28C28]" />
                <span>Download Brochure (PDF)</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
