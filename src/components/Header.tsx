import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, LogIn, Mail, Menu, Phone, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCmsData } from '../contexts/CmsDataContext';
import type { AppRoute } from '../types/cms';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const { user, profile, isEditor, logout } = useAuth();
  const { siteSettings, categories } = useCmsData();
  const [openMenu, setOpenMenu] = useState<'corporate' | 'products' | 'operations' | 'updates' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigateAndClose = (route: AppRoute) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={navRef} className="sticky top-0 z-40 w-full">
      {/* Top Utility Bar (Desktop) */}
      <div className="hidden md:block bg-[#0B2A4A] text-slate-200 text-xs border-b border-[#133b66]">
        <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a
              href={`tel:${siteSettings.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>{siteSettings.phone}</span>
            </a>
            <a
              href={`mailto:${siteSettings.email}`}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>{siteSettings.email}</span>
            </a>
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => navigateAndClose({ page: 'downloads' })}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>Downloads</span>
            </button>
            <span className="text-slate-600" aria-hidden="true">|</span>
            {user ? (
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigateAndClose({ page: 'portal' })}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="w-3.5 h-3.5 text-[#F28C28]" />
                  <span>{profile?.displayName || user.email}</span>
                </button>
                {isEditor && (
                  <button
                    onClick={() => navigateAndClose({ page: 'admin', module: 'dashboard' })}
                    className="inline-flex items-center gap-1.5 text-[#F28C28] hover:text-amber-300 font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Panel</span>
                  </button>
                )}
                <button
                  onClick={() => void logout()}
                  className="text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigateAndClose({ page: 'login' })}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-[#F28C28]" />
                <span>Login</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky 3-Zone Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-element Brand Wordmark */}
          <button
            onClick={() => navigateAndClose({ page: 'home' })}
            className="text-2xl font-extrabold tracking-tight text-[#0B2A4A] font-display whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] rounded"
          >
            {siteSettings.companyName}
          </button>

          {/* Zone 2: Concise Navigation Links with Dropdowns */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-700" aria-label="Primary Navigation">
            {/* Corporate Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === 'corporate' ? null : 'corporate')}
                className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#0B2A4A] ${
                  currentRoute.page === 'corporate' && ['about-us', 'vision-mission', 'why-us', 'csr'].includes(currentRoute.slug)
                    ? 'text-[#0B2A4A] font-semibold'
                    : ''
                }`}
              >
                <span>Corporate</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              {openMenu === 'corporate' && (
                <div className="absolute left-0 top-full mt-1 w-60 bg-white border border-slate-200 rounded-lg shadow-lg py-2 z-50">
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'about-us' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    About Us
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'vision-mission' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Vision & Mission
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'why-us' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Why Us
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'milestones' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Milestones
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'team' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Management Team
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'csr' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    CSR & Sustainability
                  </button>
                </div>
              )}
            </div>

            {/* Products Mega Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === 'products' ? null : 'products')}
                className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#0B2A4A] ${
                  currentRoute.page === 'products' || currentRoute.page === 'product-detail'
                    ? 'text-[#0B2A4A] font-semibold'
                    : ''
                }`}
              >
                <span>Products</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              {openMenu === 'products' && (
                <div className="absolute left-0 top-full mt-1 w-[540px] bg-white border border-slate-200 rounded-lg shadow-lg p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-500">Product Divisions</span>
                    <button
                      onClick={() => navigateAndClose({ page: 'products' })}
                      className="text-xs font-semibold text-[#F28C28] hover:text-[#d97614]"
                    >
                      View All Products
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {categories.map((cat) => (
                      <div key={cat.id} className="space-y-1.5">
                        <button
                          onClick={() => navigateAndClose({ page: 'products', categorySlug: cat.slug })}
                          className="text-left text-sm font-semibold text-[#0B2A4A] hover:text-[#F28C28] transition-colors block"
                        >
                          {cat.name}
                        </button>
                        <ul className="space-y-1">
                          {cat.subcategories.map((sub) => (
                            <li key={sub}>
                              <button
                                onClick={() =>
                                  navigateAndClose({ page: 'products', categorySlug: cat.slug, subcategory: sub })
                                }
                                className="text-left text-xs text-slate-600 hover:text-[#0B2A4A] transition-colors"
                              >
                                {sub}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Operations Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === 'operations' ? null : 'operations')}
                className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#0B2A4A] ${
                  currentRoute.page === 'network' ||
                  (currentRoute.page === 'corporate' &&
                    ['infrastructure', 'facilities', 'quality', 'exports'].includes(currentRoute.slug))
                    ? 'text-[#0B2A4A] font-semibold'
                    : ''
                }`}
              >
                <span>Operations</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              {openMenu === 'operations' && (
                <div className="absolute left-0 top-full mt-1 w-56 bg-white border border-slate-200 rounded-lg shadow-lg py-2 z-50">
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'infrastructure' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Infrastructure
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'facilities' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Facilities
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'quality' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Quality Certifications
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'corporate', slug: 'exports' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Exports
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'network' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Global Network
                  </button>
                </div>
              )}
            </div>

            {/* News & Awards Dropdown */}
            <div className="relative">
              <button
                onClick={() => setOpenMenu(openMenu === 'updates' ? null : 'updates')}
                className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#0B2A4A] ${
                  currentRoute.page === 'news' || currentRoute.page === 'awards' || currentRoute.page === 'downloads'
                    ? 'text-[#0B2A4A] font-semibold'
                    : ''
                }`}
              >
                <span>Media</span>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>
              {openMenu === 'updates' && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-white border border-slate-200 rounded-lg shadow-lg py-2 z-50">
                  <button
                    onClick={() => navigateAndClose({ page: 'news' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    News & Events
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'awards' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Awards & Recognition
                  </button>
                  <button
                    onClick={() => navigateAndClose({ page: 'downloads' })}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]"
                  >
                    Downloads Center
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => navigateAndClose({ page: 'careers' })}
              className={`py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#0B2A4A] ${
                currentRoute.page === 'careers' ? 'text-[#0B2A4A] font-semibold' : ''
              }`}
            >
              Careers
            </button>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigateAndClose({ page: 'contact' })}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#F28C28] hover:bg-[#d97614] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Contact Us
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-md text-[#0B2A4A] hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 max-h-[82vh] overflow-y-auto px-5 py-5 space-y-5">
            <div className="space-y-1 pb-4 border-b border-slate-100 text-xs text-slate-600">
              <div className="font-medium text-[#0B2A4A]">{siteSettings.phone}</div>
              <div>{siteSettings.email}</div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">Corporate</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'about-us' })} className="text-left py-1.5 text-slate-700">About Us</button>
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'vision-mission' })} className="text-left py-1.5 text-slate-700">Vision & Mission</button>
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'why-us' })} className="text-left py-1.5 text-slate-700">Why Us</button>
                <button onClick={() => navigateAndClose({ page: 'milestones' })} className="text-left py-1.5 text-slate-700">Milestones</button>
                <button onClick={() => navigateAndClose({ page: 'team' })} className="text-left py-1.5 text-slate-700">Team</button>
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'csr' })} className="text-left py-1.5 text-slate-700">CSR</button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">Products</div>
              <div className="space-y-1 text-sm">
                <button onClick={() => navigateAndClose({ page: 'products' })} className="block py-1.5 font-medium text-[#0B2A4A]">All Products</button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => navigateAndClose({ page: 'products', categorySlug: cat.slug })}
                    className="block py-1.5 text-slate-700"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400">Operations & Media</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'infrastructure' })} className="text-left py-1.5 text-slate-700">Infrastructure</button>
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'facilities' })} className="text-left py-1.5 text-slate-700">Facilities</button>
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'quality' })} className="text-left py-1.5 text-slate-700">Quality</button>
                <button onClick={() => navigateAndClose({ page: 'corporate', slug: 'exports' })} className="text-left py-1.5 text-slate-700">Exports</button>
                <button onClick={() => navigateAndClose({ page: 'network' })} className="text-left py-1.5 text-slate-700">Network</button>
                <button onClick={() => navigateAndClose({ page: 'news' })} className="text-left py-1.5 text-slate-700">News & Events</button>
                <button onClick={() => navigateAndClose({ page: 'awards' })} className="text-left py-1.5 text-slate-700">Awards</button>
                <button onClick={() => navigateAndClose({ page: 'downloads' })} className="text-left py-1.5 text-slate-700">Downloads</button>
                <button onClick={() => navigateAndClose({ page: 'careers' })} className="text-left py-1.5 text-slate-700">Careers</button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
              <button
                onClick={() => navigateAndClose({ page: 'contact' })}
                className="w-full py-3 bg-[#F28C28] text-white font-semibold text-sm rounded-md"
              >
                Contact Us / Request Quote
              </button>
              {user ? (
                <>
                  <button
                    onClick={() => navigateAndClose({ page: 'portal' })}
                    className="w-full py-2.5 border border-slate-300 text-[#0B2A4A] font-medium text-sm rounded-md"
                  >
                    User Portal ({profile?.displayName || 'Account'})
                  </button>
                  {isEditor && (
                    <button
                      onClick={() => navigateAndClose({ page: 'admin', module: 'dashboard' })}
                      className="w-full py-2.5 bg-[#0B2A4A] text-white font-medium text-sm rounded-md"
                    >
                      Open Admin Panel
                    </button>
                  )}
                  <button
                    onClick={() => {
                      void logout();
                      setMobileOpen(false);
                    }}
                    className="w-full py-2 text-sm text-slate-600"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => navigateAndClose({ page: 'login' })}
                  className="w-full py-2.5 border border-slate-300 text-[#0B2A4A] font-medium text-sm rounded-md"
                >
                  Client & Staff Login
                </button>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
