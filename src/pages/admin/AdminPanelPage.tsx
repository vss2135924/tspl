import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  Download,
  FileText,
  FolderTree,
  Globe,
  History,
  Image,
  LayoutDashboard,
  Mail,
  Menu,
  Newspaper,
  Package,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { AdminCmsModules, type CmsModuleKey } from '../../components/admin/AdminCmsModules';
import { AdminDashboardView } from '../../components/admin/AdminDashboardView';
import {
  AdminApplicationsModule,
  AdminEnquiriesModule,
  AdminSettingsModule,
  AdminUsersModule,
} from '../../components/admin/AdminPrivateModules';
import { useAuth } from '../../contexts/AuthContext';
import { useCmsData } from '../../contexts/CmsDataContext';
import { fetchAllUsersAdmin, fetchEnquiries, fetchJobApplications } from '../../services/cmsService';
import type { AppRoute, Enquiry, JobApplication, UserProfile } from '../../types/cms';

interface AdminPanelPageProps {
  initialModule?: string;
  onNavigate: (route: AppRoute) => void;
}

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({ initialModule, onNavigate }) => {
  const { user, profile, role, isAdmin, isEditor, authReady } = useAuth();
  const { adminData, refreshAdminCms } = useCmsData();

  const [activeModule, setActiveModule] = useState<string>(initialModule || 'dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  const loadAdminPrivateData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [enqs, apps, usrList] = await Promise.all([
        fetchEnquiries(true),
        fetchJobApplications(true),
        fetchAllUsersAdmin(),
      ]);
      setEnquiries(enqs);
      setApplications(apps);
      setUsers(usrList);
    } catch (err) {
      console.error('Admin private fetch error:', err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isEditor) {
      void refreshAdminCms();
    }
  }, [authReady, isEditor, refreshAdminCms]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminPrivateData();
    }
  }, [authReady, isAdmin, loadAdminPrivateData]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
        Verifying session permissions...
      </div>
    );
  }

  if (!user || !isEditor) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-xl font-bold text-[#0B2A4A]">Restricted Admin Workspace</h1>
          <p className="text-sm text-slate-600">
            Access to the TSPL CMS & Admin Dashboard requires an authorized Admin or Editor account.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate({ page: 'home' })}
              className="px-4 py-2 text-xs font-semibold border border-slate-300 rounded-md text-slate-700"
            >
              Back to Website
            </button>
            <button
              onClick={() => onNavigate({ page: 'login' })}
              className="px-4 py-2 text-xs font-semibold bg-[#0B2A4A] text-white rounded-md"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cmsNavItems: { key: CmsModuleKey; label: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'heroSlides', label: 'Hero Slider', icon: Image },
    { key: 'corporatePages', label: 'Corporate Pages', icon: FileText },
    { key: 'productCategories', label: 'Product Categories', icon: FolderTree },
    { key: 'products', label: 'Products', icon: Package },
    { key: 'milestones', label: 'Milestones', icon: History },
    { key: 'teamMembers', label: 'Team Management', icon: Users },
    { key: 'clients', label: 'Client Logos', icon: Building2 },
    { key: 'networkLocations', label: 'Network & Hubs', icon: Globe },
    { key: 'newsEvents', label: 'News & Events', icon: Newspaper },
    { key: 'awards', label: 'Awards & Quality', icon: Award },
    { key: 'downloads', label: 'Downloads', icon: Download },
    { key: 'jobs', label: 'Careers & Jobs', icon: Briefcase },
  ];

  const adminOnlyNavItems = [
    { key: 'jobApplications', label: 'Job Applications', icon: UserCheck },
    { key: 'enquiries', label: 'Enquiries', icon: Mail },
    { key: 'users', label: 'Users & Roles', icon: Users },
    { key: 'settings', label: 'Website Settings', icon: Settings },
  ];

  const isCmsModule = cmsNavItems.some((i) => i.key === activeModule);
  const currentTitle =
    activeModule === 'dashboard'
      ? 'Dashboard Overview'
      : cmsNavItems.find((i) => i.key === activeModule)?.label ||
        adminOnlyNavItems.find((i) => i.key === activeModule)?.label ||
        'Admin';

  const selectModule = (key: string) => {
    setActiveModule(key);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#071b30] text-slate-300 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#133b66] flex items-center justify-between">
          <div>
            <div className="text-lg font-extrabold text-white font-display">TSPL Admin</div>
            <div className="text-[11px] text-[#F28C28] capitalize font-semibold">{role} Console</div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
            aria-label="Close admin sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          <div>
            <button
              onClick={() => selectModule('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors ${
                activeModule === 'dashboard'
                  ? 'bg-[#F28C28] text-white'
                  : 'text-slate-300 hover:bg-[#0B2A4A] hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard</span>
            </button>
          </div>

          <div className="space-y-1">
            <div className="px-3 text-[11px] font-semibold text-slate-400">Website Content (CMS)</div>
            {cmsNavItems.map((item) => (
              <button
                key={item.key}
                onClick={() => selectModule(item.key)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                  activeModule === item.key
                    ? 'bg-[#0B2A4A] text-white font-semibold'
                    : 'text-slate-300 hover:bg-[#0B2A4A]/60 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0 text-[#F28C28]" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {isAdmin && (
            <div className="space-y-1 pt-2 border-t border-[#133b66]">
              <div className="px-3 text-[11px] font-semibold text-slate-400">Administration</div>
              {adminOnlyNavItems.map((item) => (
                <button
                  key={item.key}
                  onClick={() => selectModule(item.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors ${
                    activeModule === item.key
                      ? 'bg-[#0B2A4A] text-white font-semibold'
                      : 'text-slate-300 hover:bg-[#0B2A4A]/60 hover:text-white'
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0 text-[#F28C28]" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[#133b66]">
          <button
            onClick={() => onNavigate({ page: 'home' })}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold bg-[#0B2A4A] hover:bg-[#133b66] text-white rounded-md transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#0B2A4A] hover:bg-slate-100"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-slate-500">
              TSPL Admin <span aria-hidden="true">/</span>{' '}
              <span className="text-[#0B2A4A] font-bold">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden sm:inline text-slate-600">{profile?.displayName || user.email}</span>
            <button
              onClick={() => onNavigate({ page: 'portal' })}
              className="px-3 py-1.5 border border-slate-300 rounded-md font-semibold text-[#0B2A4A] hover:bg-slate-50 whitespace-nowrap"
            >
              User Portal
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
          {activeModule === 'dashboard' && (
            <AdminDashboardView
              enquiries={enquiries}
              users={users}
              products={adminData?.products || []}
              jobs={adminData?.jobs || []}
              onOpenModule={selectModule}
            />
          )}

          {isCmsModule && <AdminCmsModules moduleKey={activeModule as CmsModuleKey} />}

          {activeModule === 'jobApplications' && isAdmin && (
            <AdminApplicationsModule
              applications={applications}
              onRefresh={loadAdminPrivateData}
            />
          )}

          {activeModule === 'enquiries' && isAdmin && (
            <AdminEnquiriesModule enquiries={enquiries} onRefresh={loadAdminPrivateData} />
          )}

          {activeModule === 'users' && isAdmin && (
            <AdminUsersModule users={users} onRefresh={loadAdminPrivateData} />
          )}

          {activeModule === 'settings' && isAdmin && <AdminSettingsModule />}
        </main>
      </div>
    </div>
  );
};
