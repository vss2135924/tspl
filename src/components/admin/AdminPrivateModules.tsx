import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, FileDown, Loader2, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';
import { triggerDocumentDownload } from '../MediaAssetImage';
import { useAuth } from '../../contexts/AuthContext';
import { useCmsData } from '../../contexts/CmsDataContext';
import { exportRecordsToCsv } from '../../lib/validation';
import {
  deleteCmsRecord,
  saveSiteSettingsAdmin,
  updateEnquiryAdmin,
  updateJobApplicationAdmin,
  updateUserRoleAdmin,
} from '../../services/cmsService';
import type {
  ApplicationStatus,
  Enquiry,
  EnquiryStatus,
  JobApplication,
  SiteSettings,
  UserProfile,
  UserRole,
} from '../../types/cms';

// Module 13: Job Applications (Admin Only)
export const AdminApplicationsModule: React.FC<{
  applications: JobApplication[];
  onRefresh: () => Promise<void>;
}> = ({ applications, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeApp, setActiveApp] = useState<JobApplication | null>(null);
  const [status, setStatus] = useState<ApplicationStatus>('submitted');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.applicantName.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.jobTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, statusFilter, search]);

  const openDetail = (app: JobApplication) => {
    setActiveApp(app);
    setStatus(app.status);
    setNotes(app.internalNotes || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApp) return;
    setSaving(true);
    try {
      await updateJobApplicationAdmin(activeApp.id, status, notes);
      await onRefresh();
      setActiveApp(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCmsRecord('jobApplications', deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-lg font-bold text-[#0B2A4A]">Job Applications</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review candidate resumes, update hiring pipeline status, and record HR interview notes.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applicants or job titles..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="all">All Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="interview">Interview</option>
          <option value="hired">Hired</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No job applications match your filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Applicant</th>
                  <th className="py-3 px-4 font-semibold">Position</th>
                  <th className="py-3 px-4 font-semibold">Experience</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0B2A4A]">{app.applicantName}</div>
                      <div className="text-xs text-slate-500">{app.email} · {app.phone}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{app.jobTitle}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 tabular-nums">{app.experienceYears}</td>
                    <td className="py-3 px-4 text-xs font-semibold capitalize text-[#0B2A4A]">{app.status}</td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => void triggerDocumentDownload(app.resumeUrl, app.resumeName)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0B2A4A] border border-slate-300 rounded hover:bg-slate-100"
                      >
                        <Download className="w-3.5 h-3.5 text-[#F28C28]" />
                        <span>Resume</span>
                      </button>
                      <button
                        onClick={() => openDetail(app)}
                        className="px-2.5 py-1.5 text-xs font-medium bg-[#0B2A4A] text-white rounded hover:bg-[#133b66]"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => setDeleteTarget(app)}
                        className="p-1.5 text-red-700 border border-red-200 rounded hover:bg-red-50"
                        aria-label="Delete application"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0B2A4A]">{activeApp.applicantName}</h3>
                <p className="text-xs text-slate-500">{activeApp.jobTitle}</p>
              </div>
              <button onClick={() => setActiveApp(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            {activeApp.coverLetter && (
              <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs text-slate-700">
                <div className="font-semibold text-[#0B2A4A] mb-1">Cover Letter</div>
                {activeApp.coverLetter}
              </div>
            )}
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Application Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                >
                  <option value="submitted">Submitted</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interview">Interview Scheduled</option>
                  <option value="hired">Hired</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internal HR Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setActiveApp(null)} className="px-4 py-2 text-xs border border-slate-300 rounded-md">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold bg-[#0B2A4A] text-white rounded-md">
                  {saving ? 'Saving...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Application"
        message={`Delete job application from ${deleteTarget?.applicantName}?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

// Module 14: Enquiry Management (Admin Only)
export const AdminEnquiriesModule: React.FC<{
  enquiries: Enquiry[];
  onRefresh: () => Promise<void>;
}> = ({ enquiries, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeEnq, setActiveEnq] = useState<Enquiry | null>(null);
  const [status, setStatus] = useState<EnquiryStatus>('new');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          (e.company || '').toLowerCase().includes(q) ||
          e.subject.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enquiries, statusFilter, search]);

  const handleExportCsv = () => {
    exportRecordsToCsv(
      `tspl-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Name', 'Email', 'Phone', 'Company', 'Product Interest', 'Subject', 'Status', 'Message', 'Internal Notes'],
      filtered.map((e) => [
        e.id,
        e.name,
        e.email,
        e.phone,
        e.company || '',
        e.productInterest || '',
        e.subject,
        e.status,
        e.message,
        e.internalNotes,
      ])
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEnq) return;
    setSaving(true);
    try {
      await updateEnquiryAdmin(activeEnq.id, status, notes);
      await onRefresh();
      setActiveEnq(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCmsRecord('enquiries', deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0B2A4A]">Customer Enquiry Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track inbound sales RFQs, update pipeline statuses, add internal notes, and export to CSV.
          </p>
        </div>
        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-semibold rounded-md whitespace-nowrap shrink-0"
        >
          <FileDown className="w-4 h-4 text-[#F28C28]" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, or subject..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_review">In Review</option>
          <option value="quoted">Quoted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No enquiries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Contact</th>
                  <th className="py-3 px-4 font-semibold">Subject & Product</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0B2A4A]">{enq.name}</div>
                      <div className="text-xs text-slate-500">
                        {enq.company ? `${enq.company} · ` : ''}{enq.email} · {enq.phone}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs font-semibold text-slate-800">{enq.subject}</div>
                      <div className="text-xs text-slate-500">{enq.productInterest || 'General'}</div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold capitalize text-[#0B2A4A]">
                      {enq.status.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setActiveEnq(enq);
                          setStatus(enq.status);
                          setNotes(enq.internalNotes || '');
                        }}
                        className="px-2.5 py-1.5 text-xs font-medium bg-[#0B2A4A] text-white rounded hover:bg-[#133b66]"
                      >
                        Manage
                      </button>
                      <button
                        onClick={() => setDeleteTarget(enq)}
                        className="p-1.5 text-red-700 border border-red-200 rounded hover:bg-red-50"
                        aria-label="Delete enquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeEnq && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0B2A4A]">{activeEnq.subject}</h3>
                <p className="text-xs text-slate-500">{activeEnq.name} ({activeEnq.email})</p>
              </div>
              <button onClick={() => setActiveEnq(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs text-slate-700 leading-relaxed">
              {activeEnq.message}
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enquiry Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                >
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="quoted">Quoted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Sales Notes</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setActiveEnq(null)} className="px-4 py-2 text-xs border border-slate-300 rounded-md">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 text-xs font-semibold bg-[#0B2A4A] text-white rounded-md">
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        message={`Delete enquiry from ${deleteTarget?.name}?`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

// Module 15: User & Role Management (Admin Only)
export const AdminUsersModule: React.FC<{
  users: UserProfile[];
  onRefresh: () => Promise<void>;
}> = ({ users, onRefresh }) => {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleRoleChange = async (uid: string, role: UserRole) => {
    setUpdatingUid(uid);
    try {
      await updateUserRoleAdmin(uid, role);
      await onRefresh();
    } finally {
      setUpdatingUid(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-lg font-bold text-[#0B2A4A]">User and Role Management</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Assign Admin, Editor, or standard User permissions. New sign-ups default automatically to User.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name, email, or role..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Company</th>
                <th className="py-3 px-4 font-semibold">Assigned Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0B2A4A]">{u.displayName}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{u.company || '—'}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      disabled={updatingUid === u.uid || u.uid === currentUser?.uid}
                      onChange={(e) => void handleRoleChange(u.uid, e.target.value as UserRole)}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded bg-white disabled:opacity-60"
                    >
                      <option value="user">User (Portal & Protected Downloads)</option>
                      <option value="editor">Editor (CMS Content Only)</option>
                      <option value="admin">Admin (Full Access)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Module 16: Website Settings (Admin Only)
export const AdminSettingsModule: React.FC = () => {
  const { siteSettings, refreshPublicCms, refreshAdminCms } = useCmsData();
  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    setErr('');
    setSaving(true);
    try {
      await saveSiteSettingsAdmin(form);
      await Promise.all([refreshPublicCms(), refreshAdminCms()]);
      setSavedMsg('Website settings saved to Firestore.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save website settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="text-lg font-bold text-[#0B2A4A]">Website Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure global company identity, contact phone/email, addresses, social links, and homepage KPI statistics.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        {err && <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800">{err}</div>}
        {savedMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{savedMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Short Name *</label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name *</label>
            <input
              type="text"
              required
              value={form.fullLegalName}
              onChange={(e) => setForm({ ...form, fullLegalName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Header & Sales Phone *</label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sales & Support Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Corporate Tagline *</label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Headquarters Address *</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Factory Campus Summary</label>
            <input
              type="text"
              value={form.factoryAddress || ''}
              onChange={(e) => setForm({ ...form, factoryAddress: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn URL</label>
            <input
              type="text"
              value={form.linkedinUrl || ''}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">YouTube URL</label>
            <input
              type="text"
              value={form.youtubeUrl || ''}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div className="text-xs font-bold text-[#0B2A4A]">Homepage Achievement Counters</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {form.stats.map((st, idx) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-md grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={st.value}
                  placeholder="Value (24+)"
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className="px-2 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
                <input
                  type="text"
                  value={st.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const next = [...form.stats];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm({ ...form, stats: next });
                  }}
                  className="col-span-2 px-2 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-sm font-semibold rounded-md disabled:opacity-60"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Save Website Settings</span>
        </button>
      </form>
    </div>
  );
};
