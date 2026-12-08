import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEMO_AWARDS,
  DEMO_CATEGORIES,
  DEMO_CLIENTS,
  DEMO_CORPORATE_PAGES,
  DEMO_DOWNLOADS,
  DEMO_HERO_SLIDES,
  DEMO_JOBS,
  DEMO_MILESTONES,
  DEMO_NETWORK,
  DEMO_NEWS,
  DEMO_PRODUCTS,
  DEMO_SITE_SETTINGS,
  DEMO_TEAM,
} from '../data/demoContent';
import { fetchAllPublicCms, seedAllDemoDataToFirestore } from '../services/cmsService';
import type {
  Award,
  ClientLogo,
  CorporatePage,
  DownloadDocument,
  HeroSlide,
  JobOpening,
  Milestone,
  NetworkLocation,
  NewsEvent,
  Product,
  ProductCategory,
  SiteSettings,
  TeamMember,
} from '../types/cms';
import { useAuth } from './AuthContext';

interface CmsState {
  heroSlides: HeroSlide[];
  corporatePages: CorporatePage[];
  categories: ProductCategory[];
  products: Product[];
  milestones: Milestone[];
  teamMembers: TeamMember[];
  clients: ClientLogo[];
  networkLocations: NetworkLocation[];
  newsEvents: NewsEvent[];
  awards: Award[];
  downloads: DownloadDocument[];
  jobs: JobOpening[];
  siteSettings: SiteSettings;
}

interface CmsDataContextValue extends CmsState {
  loading: boolean;
  isUsingDemoFallback: boolean;
  adminData: CmsState | null;
  refreshPublicCms: () => Promise<void>;
  refreshAdminCms: () => Promise<void>;
  seedStarterCms: () => Promise<void>;
}

const DEFAULT_STATE: CmsState = {
  heroSlides: DEMO_HERO_SLIDES,
  corporatePages: DEMO_CORPORATE_PAGES,
  categories: DEMO_CATEGORIES,
  products: DEMO_PRODUCTS,
  milestones: DEMO_MILESTONES,
  teamMembers: DEMO_TEAM,
  clients: DEMO_CLIENTS,
  networkLocations: DEMO_NETWORK,
  newsEvents: DEMO_NEWS,
  awards: DEMO_AWARDS,
  downloads: DEMO_DOWNLOADS,
  jobs: DEMO_JOBS,
  siteSettings: DEMO_SITE_SETTINGS,
};

const CmsDataContext = createContext<CmsDataContextValue | null>(null);

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, isEditor } = useAuth();
  const [publicData, setPublicData] = useState<CmsState>(DEFAULT_STATE);
  const [adminData, setAdminData] = useState<CmsState | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUsingDemoFallback, setIsUsingDemoFallback] = useState(true);

  const refreshPublicCms = useCallback(async () => {
    setLoading(true);
    try {
      const live = await fetchAllPublicCms(Boolean(user), false);
      const hasFirestoreContent =
        live.siteSettings !== null ||
        live.products.length > 0 ||
        live.heroSlides.length > 0 ||
        live.corporatePages.length > 0;

      setIsUsingDemoFallback(!hasFirestoreContent);

      setPublicData({
        heroSlides: live.heroSlides.length > 0 ? live.heroSlides : DEMO_HERO_SLIDES,
        corporatePages: live.corporatePages.length > 0 ? live.corporatePages : DEMO_CORPORATE_PAGES,
        categories: live.categories.length > 0 ? live.categories : DEMO_CATEGORIES,
        products: live.products.length > 0 ? live.products : DEMO_PRODUCTS,
        milestones: live.milestones.length > 0 ? live.milestones : DEMO_MILESTONES,
        teamMembers: live.teamMembers.length > 0 ? live.teamMembers : DEMO_TEAM,
        clients: live.clients.length > 0 ? live.clients : DEMO_CLIENTS,
        networkLocations: live.networkLocations.length > 0 ? live.networkLocations : DEMO_NETWORK,
        newsEvents: live.newsEvents.length > 0 ? live.newsEvents : DEMO_NEWS,
        awards: live.awards.length > 0 ? live.awards : DEMO_AWARDS,
        downloads:
          live.downloads.length > 0
            ? live.downloads
            : user
              ? DEMO_DOWNLOADS
              : DEMO_DOWNLOADS.filter((d) => d.accessLevel === 'public'),
        jobs: live.jobs.length > 0 ? live.jobs : DEMO_JOBS,
        siteSettings: live.siteSettings || DEMO_SITE_SETTINGS,
      });
    } catch (err) {
      console.error('Error loading CMS content:', err);
      setPublicData({
        ...DEFAULT_STATE,
        downloads: user ? DEMO_DOWNLOADS : DEMO_DOWNLOADS.filter((d) => d.accessLevel === 'public'),
      });
      setIsUsingDemoFallback(true);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const refreshAdminCms = useCallback(async () => {
    if (!isEditor) {
      setAdminData(null);
      return;
    }
    try {
      const live = await fetchAllPublicCms(true, true);
      setAdminData({
        heroSlides: live.heroSlides,
        corporatePages: live.corporatePages,
        categories: live.categories,
        products: live.products,
        milestones: live.milestones,
        teamMembers: live.teamMembers,
        clients: live.clients,
        networkLocations: live.networkLocations,
        newsEvents: live.newsEvents,
        awards: live.awards,
        downloads: live.downloads,
        jobs: live.jobs,
        siteSettings: live.siteSettings || DEMO_SITE_SETTINGS,
      });
    } catch (err) {
      console.error('Error loading admin CMS:', err);
    }
  }, [isEditor]);

  const seedStarterCms = useCallback(async () => {
    await seedAllDemoDataToFirestore();
    await Promise.all([refreshPublicCms(), refreshAdminCms()]);
  }, [refreshPublicCms, refreshAdminCms]);

  useEffect(() => {
    if (!authReady) return;
    void refreshPublicCms();
  }, [authReady, refreshPublicCms]);

  useEffect(() => {
    if (!authReady || !isEditor) {
      setAdminData(null);
      return;
    }
    void refreshAdminCms();
  }, [authReady, isEditor, refreshAdminCms]);

  return (
    <CmsDataContext.Provider
      value={{
        ...publicData,
        loading,
        isUsingDemoFallback,
        adminData,
        refreshPublicCms,
        refreshAdminCms,
        seedStarterCms,
      }}
    >
      {children}
    </CmsDataContext.Provider>
  );
};

export function useCmsData() {
  const ctx = useContext(CmsDataContext);
  if (!ctx) throw new Error('useCmsData must be used inside CmsDataProvider');
  return ctx;
}
