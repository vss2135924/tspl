import React, { useMemo, useState } from 'react';
import { Briefcase, CheckCircle2, Database, Loader2, Mail, Package, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCmsData } from '../../contexts/CmsDataContext';
import type { Enquiry, JobOpening, Product, UserProfile } from '../../types/cms';

interface AdminDashboardViewProps {
  enquiries: Enquiry[];
  users: UserProfile[];
  products: Product[];
  jobs: JobOpening[];
  onOpenModule: (moduleKey: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  enquiries,
  users,
  products,
  jobs,
  onOpenModule,
}) => {
  const { isAdmin } = useAuth();
  const { isUsingDemoFallback, seedStarterCms } = useCmsData();
  const [seeding, setSeeding] = useState(false);
  const [seedDone, setSeedDone] = useState(false);
  const [seedErr, setSeedErr] = useState('');

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;
  const pendingEnquiriesCount = enquiries.filter(
    (e) => e.status === 'new' || e.status === 'in_review'
  ).length;
  const activeJobsCount = jobs.filter((j) => j.status === 'open').length;

  // Build 6-month enquiry stats
  const monthlyStats = useMemo(() => {
    const now = new Date();
    const months: { key: string; label: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short' });
      months.push({ key, label, count: 0 });
    }
    for (const enq of enquiries) {
      let dt: Date | null = null;
      if (enq.createdAt && typeof enq.createdAt === 'object' && 'toDate' in enq.createdAt) {
        dt = enq.createdAt.toDate();
      } else if (typeof enq.createdAt === 'string') {
        dt = new Date(enq.createdAt);
      }
      if (dt && !Number.isNaN(dt.getTime())) {
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
        const slot = months.find((m) => m.key === key);
        if (slot) slot.count += 1;
      }
    }
    return months;
  }, [enquiries]);

  const maxCount = Math.max(1, ...monthlyStats.map((m) => m.count));

  const handleSeed = async () => {
    setSeedErr('');
    setSeedDone(false);
    setSeeding(true);
    try {
      await seedStarterCms();
      setSeedDone(true);
    } catch (err) {
      setSeedErr(err instanceof Error ? err.message : 'Failed to seed CMS data.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Demo Database Initialization Banner */}
      {isAdmin && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-[#0B2A4A] text-sm">
              <Database className="w-4 h-4 text-[#F28C28]" />
              <span>
                {isUsingDemoFallback
                  ? 'Starter Preview Active — Initialize Firestore CMS Database'
                  : 'Firestore CMS Database Connected'}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {isUsingDemoFallback
                ? 'Click "Seed Demo CMS Content" to populate all 12 public collections and site settings into Firestore so staff can edit and publish live.'
                : 'Website content is served live from Firestore. You can also re-sync starter demo records if needed.'}
            </p>
            {seedErr && <p className="text-xs text-red-700 pt-1">{seedErr}</p>}
            {seedDone && (
              <p className="text-xs text-emerald-700 pt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                All TSPL starter content, products, categories, and settings have been saved to Firestore.
              </p>
            )}
          </div>
          <button
            onClick={() => void handleSeed()}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F28C28] hover:bg-[#d97614] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            <span>{seeding ? 'Populating Firestore...' : 'Seed Demo CMS Content'}</span>
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Enquiries</span>
            <Mail className="w-4 h-4 text-[#0B2A4A]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0B2A4A] tabular-nums">
            {isAdmin ? enquiries.length : 'Admin Only'}
          </div>
          <div className="text-xs text-slate-500">
            {isAdmin ? `${newEnquiriesCount} new · ${pendingEnquiriesCount} pending` : 'Restricted to Admin'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>New Enquiries</span>
            <Mail className="w-4 h-4 text-[#F28C28]" />
          </div>
          <div className="text-2xl font-extrabold text-[#F28C28] tabular-nums">
            {isAdmin ? newEnquiriesCount : '—'}
          </div>
          <div className="text-xs text-slate-500">Awaiting first response</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Pending Enquiries</span>
            <Mail className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#0B2A4A] tabular-nums">
            {isAdmin ? pendingEnquiriesCount : '—'}
          </div>
          <div className="text-xs text-slate-500">New + In Review pipeline</div>
        </div>

        <button
          onClick={() => onOpenModule('products')}
          className="text-left bg-white border border-slate-200 rounded-lg p-5 space-y-1 hover:border-[#0B2A4A]/40 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Total Products</span>
            <Package className="w-4 h-4 text-[#0B2A4A]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0B2A4A] tabular-nums">{products.length}</div>
          <div className="text-xs text-slate-500">Published & draft SKUs</div>
        </button>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Registered Users</span>
            <Users className="w-4 h-4 text-[#0B2A4A]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0B2A4A] tabular-nums">
            {isAdmin ? users.length : 'Admin Only'}
          </div>
          <div className="text-xs text-slate-500">Portal & staff accounts</div>
        </div>

        <button
          onClick={() => onOpenModule('jobs')}
          className="text-left bg-white border border-slate-200 rounded-lg p-5 space-y-1 hover:border-[#0B2A4A]/40 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Active Job Openings</span>
            <Briefcase className="w-4 h-4 text-[#F28C28]" />
          </div>
          <div className="text-2xl font-extrabold text-[#0B2A4A] tabular-nums">{activeJobsCount}</div>
          <div className="text-xs text-slate-500">{jobs.length} total postings</div>
        </button>
      </div>

      {/* Monthly Enquiry Statistics & Recent Enquiries */}
      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B2A4A]">Monthly Enquiry Statistics</h2>
              <p className="text-xs text-slate-500">Last 6 months inbound RFQs</p>
            </div>
            <div className="h-44 flex items-end justify-between gap-3 pt-4 border-b border-slate-200 pb-2">
              {monthlyStats.map((m) => {
                const heightPct = Math.max(8, Math.round((m.count / maxCount) * 100));
                return (
                  <div key={m.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-xs font-mono font-semibold text-[#0B2A4A] tabular-nums">
                      {m.count}
                    </span>
                    <div
                      className="w-full max-w-[36px] bg-[#0B2A4A] rounded-t transition-all"
                      style={{ height: `${m.count === 0 ? 6 : heightPct}%` }}
                    />
                    <span className="text-xs text-slate-500">{m.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0B2A4A]">Recent Enquiries</h2>
                <p className="text-xs text-slate-500">Latest customer quotation requests</p>
              </div>
              <button
                onClick={() => onOpenModule('enquiries')}
                className="text-xs font-semibold text-[#F28C28] hover:underline"
              >
                Manage All
              </button>
            </div>

            {enquiries.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No enquiries received yet. Submissions from the Contact Us page will appear here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">Contact</th>
                      <th className="py-2 pr-3 font-semibold">Subject</th>
                      <th className="py-2 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.slice(0, 6).map((enq) => (
                      <tr key={enq.id} className="hover:bg-slate-50">
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-[#0B2A4A]">{enq.name}</div>
                          <div className="text-slate-500">{enq.company || enq.email}</div>
                        </td>
                        <td className="py-2.5 pr-3 text-slate-700 max-w-[220px] truncate">{enq.subject}</td>
                        <td className="py-2.5 text-right font-semibold capitalize text-[#0B2A4A]">
                          {enq.status.replace('_', ' ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
