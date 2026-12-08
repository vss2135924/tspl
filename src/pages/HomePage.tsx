import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Factory,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { MediaAssetImage } from '../components/MediaAssetImage';
import { useCmsData } from '../contexts/CmsDataContext';
import { IMG_QUALITY_LAB, INDUSTRIES_WE_SERVE } from '../data/demoContent';
import type { AppRoute } from '../types/cms';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

function parseAnimatedStat(raw: string): { target: number; suffix: string; decimals: number } {
  const match = raw.match(/^([\d.]+)(.*)$/);
  if (!match) return { target: 0, suffix: raw, decimals: 0 };
  const num = parseFloat(match[1]);
  const decimals = match[1].includes('.') ? match[1].split('.')[1].length : 0;
  return { target: num, suffix: match[2], decimals };
}

const AnimatedCounter: React.FC<{ value: string }> = ({ value }) => {
  const { target, suffix, decimals } = parseAnimatedStat(value);
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || target === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const duration = 900;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  if (target === 0) return <span>{value}</span>;

  return (
    <span ref={ref} className="tabular-nums">
      {decimals > 0 ? display.toFixed(decimals) : Math.round(display)}
      {suffix}
    </span>
  );
};

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const {
    heroSlides,
    categories,
    products,
    clients,
    newsEvents,
    siteSettings,
  } = useCmsData();

  const [slideIndex, setSlideIndex] = useState(0);
  const [clientOffset, setClientOffset] = useState(0);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[slideIndex] || heroSlides[0];
  const featuredProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);

  const handleHeroAction = (ctaLink: string) => {
    if (ctaLink.startsWith('products:')) {
      const catSlug = ctaLink.split(':')[1];
      onNavigate({ page: 'products', categorySlug: catSlug });
    } else if (ctaLink === 'products') {
      onNavigate({ page: 'products' });
    } else {
      onNavigate({ page: 'contact' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleClients =
    clients.length <= 4
      ? clients
      : Array.from({ length: 4 }, (_, i) => clients[(clientOffset + i) % clients.length]);

  return (
    <div className="bg-white">
      {/* 1. Hero Image Slider */}
      <section className="relative bg-[#071b30] text-white overflow-hidden">
        <div className="relative min-h-[520px] lg:min-h-[600px] flex items-center">
          {activeSlide && (
            <div className="absolute inset-0">
              <MediaAssetImage
                src={activeSlide.imageUrl}
                alt={activeSlide.title}
                className="w-full h-full object-cover transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#071b30]/92 via-[#0B2A4A]/78 to-[#0B2A4A]/30" />
            </div>
          )}

          <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
            <div className="max-w-2xl space-y-6">
              <div className="text-xs font-semibold tracking-wider text-[#F28C28]">
                ISO 9001:2015 Certified Manufacturing · Est. 2002
              </div>
              <h1
                className="font-display font-bold tracking-tight text-white text-balance leading-[1.12]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
              >
                {activeSlide?.title || siteSettings.tagline}
              </h1>
              <p className="text-base md:text-lg text-slate-200 leading-relaxed max-w-xl">
                {activeSlide?.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => handleHeroAction(activeSlide?.ctaLink || 'contact')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F28C28] hover:bg-[#d97614] text-white font-semibold text-sm rounded-md transition-colors whitespace-nowrap"
                >
                  <span>{activeSlide?.ctaText || 'Request Quote'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    onNavigate({ page: 'products' });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-medium text-sm rounded-md transition-colors whitespace-nowrap"
                >
                  <span>Browse Product Catalog</span>
                </button>
              </div>
            </div>
          </div>

          {/* Slider Controls */}
          {heroSlides.length > 1 && (
            <div className="absolute bottom-6 right-6 z-20 flex items-center gap-3">
              <div className="flex items-center gap-1.5 mr-2">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`View slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === slideIndex ? 'w-7 bg-[#F28C28]' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => setSlideIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                aria-label="Previous slide"
                className="w-10 h-10 rounded-md bg-[#0B2A4A]/80 border border-white/20 flex items-center justify-center hover:bg-[#0B2A4A] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setSlideIndex((prev) => (prev + 1) % heroSlides.length)}
                aria-label="Next slide"
                className="w-10 h-10 rounded-md bg-[#0B2A4A]/80 border border-white/20 flex items-center justify-center hover:bg-[#0B2A4A] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Company Introduction & Core Manufacturing Divisions */}
      <section className="py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="text-xs font-semibold text-[#F28C28]">About {siteSettings.companyName}</div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0B2A4A] tracking-tight text-balance">
                Integrated Precision Manufacturing for Critical Industries
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {siteSettings.fullLegalName} engineers and manufactures high-tolerance sheet metal
                enclosures, certified fire-rated and rapid-action industrial doors, and turnkey
                ISO-classified modular cleanroom systems across three automated plants.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => {
                    onNavigate({ page: 'corporate', slug: 'about-us' });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <span>Corporate Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    onNavigate({ page: 'corporate', slug: 'why-us' });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-300 text-[#0B2A4A] hover:bg-slate-50 text-sm font-semibold rounded-md transition-colors"
                >
                  <span>Why TSPL</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-6">
              {categories.slice(0, 3).map((cat, idx) => (
                <div
                  key={cat.id}
                  className="group bg-slate-50 border border-slate-200 rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                    <MediaAssetImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="text-xs font-mono font-semibold text-[#F28C28] mb-1">
                        0{idx + 1}. Division
                      </div>
                      <h3 className="text-lg font-bold text-[#0B2A4A] mb-2">{cat.name}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {cat.description}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onNavigate({ page: 'products', categorySlug: cat.slug });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] hover:text-[#F28C28] transition-colors"
                    >
                      <span>Explore Division</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Infrastructure & Quality Highlights */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 rounded-lg overflow-hidden border border-slate-200 bg-white min-h-[340px]">
            <MediaAssetImage
              src={IMG_QUALITY_LAB}
              alt="TSPL CMM Quality Assurance and Metrology Lab"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <div className="text-xs font-semibold text-[#F28C28] mb-2">
                Infrastructure & Quality Assurance
              </div>
              <h2 className="text-3xl font-bold text-[#0B2A4A] tracking-tight text-balance">
                Zero-Defect Fabrication Backed by CNC Metrology & Fire Labs
              </h2>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Every enclosure, door frame, and cleanroom wall panel is produced under statistical
              process control across our 280,000 sq. ft. facilities with automated 7-tank surface
              pre-treatment and CNC Coordinate Measuring Machine (CMM) verification.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {[
                {
                  icon: Factory,
                  title: '6kW Fiber Laser & Panel Bending',
                  desc: 'Automated sheet-tower feeding and ±0.05 mm dimensional tolerance.',
                },
                {
                  icon: ShieldCheck,
                  title: 'ISO 9001, 14001 & 45001',
                  desc: 'Certified QMS, environmental, and occupational safety systems.',
                },
                {
                  icon: Award,
                  title: 'UL 10C & BS 476 Fire Tested',
                  desc: 'Up to 180-minute certified structural fire & smoke containment.',
                },
                {
                  icon: Globe,
                  title: 'ISO 14644-1 Cleanroom Validation',
                  desc: 'Air-tightness, HEPA integrity, and flush bio-decontamination.',
                },
              ].map((item) => (
                <div key={item.title} className="bg-white border border-slate-200 rounded-lg p-4 space-y-1.5">
                  <item.icon className="w-5 h-5 text-[#F28C28]" />
                  <div className="text-sm font-bold text-[#0B2A4A]">{item.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  onNavigate({ page: 'corporate', slug: 'infrastructure' });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 bg-[#0B2A4A] text-white text-sm font-semibold rounded-md hover:bg-[#133b66] transition-colors"
              >
                Explore Infrastructure
              </button>
              <button
                onClick={() => {
                  onNavigate({ page: 'corporate', slug: 'quality' });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 bg-white border border-slate-300 text-[#0B2A4A] text-sm font-semibold rounded-md hover:bg-slate-50 transition-colors"
              >
                Quality Standards
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Industries We Serve */}
      <section className="py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <div className="text-xs font-semibold text-[#F28C28] mb-2">Domain Expertise</div>
            <h2 className="text-3xl font-bold text-[#0B2A4A] tracking-tight">Industries We Serve</h2>
            <p className="text-slate-600 mt-2">
              Custom-engineered fabrication and contamination control across regulated and high-throughput sectors.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INDUSTRIES_WE_SERVE.map((ind, idx) => (
              <div
                key={ind.name}
                className="p-6 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5 hover:border-[#0B2A4A]/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[#F28C28]">
                    0{idx + 1}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#0B2A4A]" />
                </div>
                <h3 className="text-lg font-bold text-[#0B2A4A]">{ind.name}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{ind.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Products */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <div className="text-xs font-semibold text-[#F28C28] mb-2">Engineered Product Line</div>
              <h2 className="text-3xl font-bold text-[#0B2A4A] tracking-tight">Featured Products</h2>
            </div>
            <button
              onClick={() => {
                onNavigate({ page: 'products' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2A4A] hover:text-[#F28C28] transition-colors"
            >
              <span>View Complete Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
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
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-1.5 flex items-center gap-1.5">
                      <span>{product.categoryName}</span>
                      {product.subcategory && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{product.subcategory}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#0B2A4A] mb-2 leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {product.shortDescription}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onNavigate({ page: 'product-detail', slug: product.slug });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F28C28] hover:text-[#d97614] transition-colors"
                  >
                    <span>Technical Specifications</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Animated Company Achievements & Statistics */}
      <section className="py-16 bg-[#0B2A4A] text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {siteSettings.stats.map((stat) => (
              <div key={stat.label} className="border-t border-[#1d4f85] pt-5 space-y-1.5">
                <div className="text-3xl md:text-4xl font-extrabold font-display text-[#F28C28] tabular-nums">
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className="text-sm font-semibold text-white">{stat.label}</div>
                {stat.unit && <div className="text-xs text-slate-300">{stat.unit}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Client Logo Carousel */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-semibold text-[#F28C28] mb-1">Trusted Enterprise Partners</div>
              <h2 className="text-2xl font-bold text-[#0B2A4A]">Our Esteemed Clients</h2>
            </div>
            {clients.length > 4 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setClientOffset((prev) => (prev - 1 + clients.length) % clients.length)}
                  aria-label="Previous clients"
                  className="w-9 h-9 rounded-md border border-slate-300 flex items-center justify-center text-[#0B2A4A] hover:bg-slate-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setClientOffset((prev) => (prev + 1) % clients.length)}
                  aria-label="Next clients"
                  className="w-9 h-9 rounded-md border border-slate-300 flex items-center justify-center text-[#0B2A4A] hover:bg-slate-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleClients.map((client) => (
              <div
                key={client.id}
                className="border border-slate-200 rounded-lg p-5 bg-slate-50 flex items-center gap-4"
              >
                {client.logoUrl ? (
                  <div className="w-12 h-12 rounded bg-white border border-slate-200 p-1.5 shrink-0 overflow-hidden">
                    <MediaAssetImage
                      src={client.logoUrl}
                      alt={client.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded bg-[#0B2A4A] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {client.name
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')
                      .toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B2A4A] truncate">{client.name}</div>
                  <div className="text-xs text-slate-500 truncate">{client.industry}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Latest News and Updates */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-semibold text-[#F28C28] mb-1">Company Updates</div>
              <h2 className="text-3xl font-bold text-[#0B2A4A]">Latest News & Events</h2>
            </div>
            <button
              onClick={() => {
                onNavigate({ page: 'news' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] hover:text-[#F28C28]"
            >
              <span>All News & Exhibitions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {newsEvents.slice(0, 3).map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <MediaAssetImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-2 flex items-center gap-2 tabular-nums">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.eventDate}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0B2A4A] mb-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onNavigate({ page: 'news' });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2A4A] hover:text-[#F28C28]"
                  >
                    <span>Read Full Update</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Contact & Enquiry Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="text-xs font-semibold text-[#F28C28] mb-2">Engineering Sales Desk</div>
              <h2 className="text-3xl font-bold text-[#0B2A4A] tracking-tight text-balance">
                Request a Technical Quotation or Site Survey
              </h2>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Share your drawings, BOQ, or cleanroom classification requirements. Our mechanical
                engineers prepare itemized commercial proposals within 24 business hours.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-[#F28C28] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#0B2A4A]">Corporate Headquarters</div>
                  <div className="text-slate-600">{siteSettings.address}</div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-6 text-slate-700">
                <div>
                  <div className="text-xs text-slate-500">Direct Phone</div>
                  <div className="font-semibold text-[#0B2A4A] tabular-nums">{siteSettings.phone}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Sales Email</div>
                  <div className="font-semibold text-[#0B2A4A]">{siteSettings.email}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-6 md:p-8">
            <EnquiryForm compact />
          </div>
        </div>
      </section>
    </div>
  );
};
