import React, { useMemo, useState } from 'react';
import { ArrowRight, Download, Search } from 'lucide-react';
import { MediaAssetImage, triggerDocumentDownload } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';
import type { AppRoute } from '../types/cms';

interface ProductsPageProps {
  initialCategorySlug?: string;
  initialSubcategory?: string;
  onNavigate: (route: AppRoute) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialCategorySlug,
  initialSubcategory,
  onNavigate,
}) => {
  const { categories, products } = useCmsData();
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategorySlug || 'all');
  const [selectedSub, setSelectedSub] = useState<string>(initialSubcategory || 'all');
  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    setSelectedCategory(initialCategorySlug || 'all');
    setSelectedSub(initialSubcategory || 'all');
  }, [initialCategorySlug, initialSubcategory]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategory),
    [categories, selectedCategory]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all') {
        const matchCat = categories.find((c) => c.id === p.categoryId);
        if (!matchCat || matchCat.slug !== selectedCategory) return false;
      }
      if (selectedSub !== 'all' && p.subcategory !== selectedSub) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.subcategory || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, categories, selectedCategory, selectedSub, searchQuery]);

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Manufacturing Catalog</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">
            {activeCategoryObj ? activeCategoryObj.name : 'All Engineered Products'}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Explore TSPL’s precision sheet metal enclosures, certified industrial doors, and modular cleanroom solutions.'}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        {/* Category & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSub('all');
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-white text-[#0B2A4A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B2A4A]'
              }`}
            >
              All Divisions
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setSelectedSub('all');
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  selectedCategory === cat.slug
                    ? 'bg-white text-[#0B2A4A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B2A4A]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or specs..."
              className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
            />
          </div>
        </div>

        {/* Subcategory Filter Buttons */}
        {activeCategoryObj && activeCategoryObj.subcategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Subcategory:</span>
            <button
              onClick={() => setSelectedSub('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                selectedSub === 'all'
                  ? 'bg-[#0B2A4A] text-white border-[#0B2A4A]'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              All
            </button>
            {activeCategoryObj.subcategories.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSub(sub)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                  selectedSub === sub
                    ? 'bg-[#0B2A4A] text-white border-[#0B2A4A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-slate-600 text-sm mb-4">
              No products matched your selected category or search filter.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedSub('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#0B2A4A] text-white text-xs font-semibold rounded-md"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col hover:border-[#0B2A4A]/40 transition-colors"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <MediaAssetImage
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-1.5 flex items-center gap-1.5">
                      <span>{product.categoryName}</span>
                      {product.subcategory && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{product.subcategory}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#0B2A4A] mb-2">{product.name}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <button
                      onClick={() => {
                        onNavigate({ page: 'product-detail', slug: product.slug });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] hover:text-[#F28C28]"
                    >
                      <span>View Specs</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {product.brochureUrl && (
                      <button
                        onClick={() =>
                          void triggerDocumentDownload(
                            product.brochureUrl!,
                            product.brochureName || `${product.slug}.pdf`,
                            product.name,
                            product.description
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0B2A4A]"
                      >
                        <Download className="w-3.5 h-3.5 text-[#F28C28]" />
                        <span>Brochure</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
