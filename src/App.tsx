/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import { CmsDataProvider, useCmsData } from './contexts/CmsDataContext';
import { AwardsPage } from './pages/AwardsPage';
import { CareersPage } from './pages/CareersPage';
import { ContactPage } from './pages/ContactPage';
import { CorporateInfoPage } from './pages/CorporateInfoPage';
import { DownloadsPage } from './pages/DownloadsPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MilestonesPage } from './pages/MilestonesPage';
import { NetworkPage } from './pages/NetworkPage';
import { NewsPage } from './pages/NewsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { TeamPage } from './pages/TeamPage';
import { UserPortalPage } from './pages/UserPortalPage';
import { AdminPanelPage } from './pages/admin/AdminPanelPage';
import type { AppRoute } from './types/cms';

function AppShell() {
  const [route, setRoute] = useState<AppRoute>({ page: 'home' });
  const { siteSettings } = useCmsData();

  useEffect(() => {
    if (siteSettings?.companyName) {
      document.title = `${siteSettings.companyName} — Precision Sheet Metal, Industrial Doors & Cleanroom Solutions`;
    }
  }, [siteSettings?.companyName]);

  if (route.page === 'admin') {
    return <AdminPanelPage initialModule={route.module} onNavigate={setRoute} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header currentRoute={route} onNavigate={setRoute} />
      <main className="flex-1">
        {route.page === 'home' && <HomePage onNavigate={setRoute} />}
        {route.page === 'corporate' && (
          <CorporateInfoPage slug={route.slug} onNavigate={setRoute} />
        )}
        {route.page === 'milestones' && <MilestonesPage />}
        {route.page === 'team' && <TeamPage />}
        {route.page === 'network' && <NetworkPage />}
        {route.page === 'products' && (
          <ProductsPage
            initialCategorySlug={route.categorySlug}
            initialSubcategory={route.subcategory}
            onNavigate={setRoute}
          />
        )}
        {route.page === 'product-detail' && (
          <ProductDetailPage slug={route.slug} onNavigate={setRoute} />
        )}
        {route.page === 'news' && <NewsPage />}
        {route.page === 'awards' && <AwardsPage />}
        {route.page === 'downloads' && <DownloadsPage onNavigate={setRoute} />}
        {route.page === 'careers' && <CareersPage />}
        {route.page === 'contact' && (
          <ContactPage defaultProductInterest={route.productInterest} />
        )}
        {route.page === 'login' && <LoginPage onNavigate={setRoute} />}
        {route.page === 'portal' && <UserPortalPage onNavigate={setRoute} />}
      </main>
      <Footer onNavigate={setRoute} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CmsDataProvider>
          <AppShell />
        </CmsDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
