import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, Download, Loader2, MailWarning, MessageSquare, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { fetchEnquiries, fetchJobApplications } from '../services/cmsService';
import type { AppRoute, Enquiry, JobApplication } from '../types/cms';

interface UserPortalPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const UserPortalPage: React.FC<UserPortalPageProps> = ({ onNavigate }) => {
  const { user, profile, role, isEditor, updateOwnProfile, resendVerificationEmail } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [company, setCompany] = useState(profile?.company || '');
  const [designation, setDesignation] = useState(profile?.designation || '');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [saveErr, setSaveErr] = useState('');
  const [myEnquiries, setMyEnquiries] = useState<Enquiry[]>([]);
  const [myApps, setMyApps] = useState<JobApplication[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(true);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setCompany(profile.company || '');
      setDesignation(profile.designation || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    setLoadingRecords(true);
    Promise.all([fetchEnquiries(false), fetchJobApplications(false)])
      .then(([enqs, apps]) => {
        setMyEnquiries(enqs);
        setMyApps(apps);
      })
      .catch((err) => console.error('Failed to load user records:', err))
      .finally(() => setLoadingRecords(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0B2A4A]">Sign In Required</h1>
        <p className="text-sm text-slate-600">
          Please sign in to manage your personal profile, view your enquiries, and access protected technical downloads.
        </p>
        <button
          onClick={() => onNavigate({ page: 'login' })}
          className="px-6 py-2.5 bg-[#0B2A4A] text-white text-sm font-semibold rounded-md"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg('');
    setSaveErr('');
    setSaving(true);
    try {
      await updateOwnProfile({ displayName, phone, company, designation });
      setSaveMsg('Profile updated successfully.');
    } catch (err) {
      setSaveErr(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="max-w-6xl mx-auto px-6 space-y-8">
        {/* Header Bar */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[#0B2A4A] text-white flex items-center justify-center font-bold text-lg font-display">
              {(profile?.displayName || user.email || 'U')[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0B2A4A]">
                {profile?.displayName || user.email}
              </h1>
              <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                <span>{user.email}</span>
                <span aria-hidden="true">·</span>
                <span className="capitalize font-semibold text-[#F28C28]">Role: {role}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate({ page: 'downloads' })}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white text-[#0B2A4A] text-xs font-semibold rounded-md hover:bg-slate-50"
            >
              <Download className="w-4 h-4 text-[#F28C28]" />
              <span>Protected Downloads</span>
            </button>
            {isEditor && (
              <button
                onClick={() => onNavigate({ page: 'admin', module: 'dashboard' })}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B2A4A] text-white text-xs font-semibold rounded-md hover:bg-[#133b66]"
              >
                <ShieldCheck className="w-4 h-4 text-[#F28C28]" />
                <span>Open Admin Panel</span>
              </button>
            )}
          </div>
        </div>

        {!user.emailVerified && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-900">
            <div className="flex items-center gap-2.5">
              <MailWarning className="w-5 h-5 shrink-0 text-amber-700" />
              <span>Please verify your email address to enable profile modifications.</span>
            </div>
            <button
              onClick={() => void resendVerificationEmail()}
              className="px-4 py-1.5 bg-amber-900 text-white text-xs font-semibold rounded-md shrink-0"
            >
              Resend Verification Email
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Editor */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#0B2A4A] font-bold text-base pb-3 border-b border-slate-100">
              <User className="w-4 h-4 text-[#F28C28]" />
              <h2>Personal Profile</h2>
            </div>

            {saveErr && <div className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800">{saveErr}</div>}
            {saveMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{saveMsg}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-sm font-semibold rounded-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Profile Changes</span>
              </button>
            </form>
          </div>

          {/* Own Enquiries & Applications */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 font-bold text-[#0B2A4A]">
                  <MessageSquare className="w-4 h-4 text-[#F28C28]" />
                  <h2>My Enquiries</h2>
                </div>
                <button
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="text-xs font-semibold text-[#F28C28] hover:underline"
                >
                  New Enquiry
                </button>
              </div>
              {loadingRecords ? (
                <div className="text-xs text-slate-500 py-4">Loading enquiries...</div>
              ) : myEnquiries.length === 0 ? (
                <div className="text-xs text-slate-500 py-4">You have not submitted any enquiries while signed in.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myEnquiries.map((enq) => (
                    <div key={enq.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-[#0B2A4A]">{enq.subject}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{enq.productInterest || 'General Enquiry'}</div>
                      </div>
                      <span className="text-xs font-semibold capitalize text-[#0B2A4A]">
                        {enq.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 font-bold text-[#0B2A4A]">
                  <Briefcase className="w-4 h-4 text-[#F28C28]" />
                  <h2>My Job Applications</h2>
                </div>
                <button
                  onClick={() => onNavigate({ page: 'careers' })}
                  className="text-xs font-semibold text-[#F28C28] hover:underline"
                >
                  Browse Openings
                </button>
              </div>
              {loadingRecords ? (
                <div className="text-xs text-slate-500 py-4">Loading applications...</div>
              ) : myApps.length === 0 ? (
                <div className="text-xs text-slate-500 py-4">No job applications submitted under this account.</div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myApps.map((app) => (
                    <div key={app.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-[#0B2A4A]">{app.jobTitle}</div>
                        <div className="text-xs text-slate-500 mt-0.5">Resume: {app.resumeName}</div>
                      </div>
                      <span className="text-xs font-semibold capitalize text-[#0B2A4A]">
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
