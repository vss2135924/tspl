import React, { useMemo, useState } from 'react';
import { Briefcase, Calendar, CheckCircle2, Loader2, MapPin, Upload, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCmsData } from '../contexts/CmsDataContext';
import { isValidEmail, isValidPhone, uploadValidatedAsset } from '../lib/validation';
import { submitJobApplication } from '../services/cmsService';
import type { JobOpening } from '../types/cms';

export const CareersPage: React.FC = () => {
  const { user, profile } = useAuth();
  const { jobs, isUsingDemoFallback } = useCmsData();
  const [deptFilter, setDeptFilter] = useState('all');
  const [applyingJob, setApplyingJob] = useState<JobOpening | null>(null);

  const [applicantName, setApplicantName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [experienceYears, setExperienceYears] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedAppId, setSubmittedAppId] = useState('');

  const openJobs = useMemo(
    () => jobs.filter((j) => j.status === 'open'),
    [jobs]
  );

  const departments = useMemo(() => {
    const set = new Set(openJobs.map((j) => j.department));
    return ['all', ...Array.from(set)];
  }, [openJobs]);

  const filtered = useMemo(() => {
    if (deptFilter === 'all') return openJobs;
    return openJobs.filter((j) => j.department === deptFilter);
  }, [openJobs, deptFilter]);

  const openModal = (job: JobOpening) => {
    setApplyingJob(job);
    setApplicantName(profile?.displayName || '');
    setEmail(user?.email || '');
    setPhone(profile?.phone || '');
    setExperienceYears('');
    setCoverLetter('');
    setResumeFile(null);
    setError('');
    setSubmittedAppId('');
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    setError('');

    if (applicantName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!experienceYears.trim()) {
      setError('Please specify your years of relevant experience.');
      return;
    }
    if (!resumeFile) {
      setError('Please upload your resume in PDF format.');
      return;
    }

    setSubmitting(true);
    try {
      const uploaded = await uploadValidatedAsset(resumeFile, 'resume', 'pdf');
      const appId = await submitJobApplication({
        jobId: applyingJob.id,
        jobTitle: applyingJob.title,
        applicantName,
        email,
        phone,
        experienceYears,
        coverLetter,
        resumeUrl: uploaded.url,
        resumeName: uploaded.fileName,
      });
      setSubmittedAppId(appId);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Unable to submit application.';
      if (raw.includes('Missing or insufficient permissions') && isUsingDemoFallback) {
        setError(
          'Job openings are currently in starter preview mode. Please ask an administrator to initialize the CMS database in the Admin Panel before accepting live applications.'
        );
      } else {
        setError(raw);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#0B2A4A] text-white py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-xs font-semibold text-[#F28C28] mb-2">Join Our Engineering Teams</div>
          <h1 className="text-3xl md:text-4xl font-bold font-display">Careers at TSPL</h1>
          <p className="text-slate-300 mt-3 max-w-2xl">
            Build your engineering career in CNC sheet metal automation, industrial door R&D, and cleanroom project execution.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-14 space-y-8">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setDeptFilter(dept)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
                deptFilter === dept
                  ? 'bg-white text-[#0B2A4A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B2A4A]'
              }`}
            >
              {dept === 'all' ? 'All Departments' : dept}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-12 text-center text-slate-600 text-sm">
            No open positions are currently listed for this department.
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((job) => (
              <div
                key={job.id}
                className="bg-slate-50 border border-slate-200 rounded-lg p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-3 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="font-semibold text-[#F28C28]">{job.department}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {job.location}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      {job.experience} ({job.employmentType})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      Apply by {job.deadline}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#0B2A4A]">{job.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>

                  {job.requirements && job.requirements.length > 0 && (
                    <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pt-1">
                      {job.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  onClick={() => openModal(job)}
                  className="px-6 py-3 bg-[#F28C28] hover:bg-[#d97614] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
                >
                  Apply Online
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Online Application Modal */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 mb-5">
              <div>
                <div className="text-xs font-semibold text-[#F28C28]">{applyingJob.department}</div>
                <h2 className="text-xl font-bold text-[#0B2A4A]">{applyingJob.title}</h2>
              </div>
              <button
                onClick={() => setApplyingJob(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
                aria-label="Close application form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedAppId ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-lg space-y-3 text-emerald-950">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>Application Submitted</span>
                </div>
                <p className="text-sm text-emerald-800">
                  Thank you, {applicantName}. Your resume and application (Ref:{' '}
                  <span className="font-mono font-semibold">{submittedAppId}</span>) have been received by TSPL HR.
                </p>
                <button
                  onClick={() => setApplyingJob(null)}
                  className="px-4 py-2 bg-[#0B2A4A] text-white text-xs font-semibold rounded-md"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      maxLength={200}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Total Experience *</label>
                    <input
                      type="text"
                      required
                      maxLength={40}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="e.g. 5 Years"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Upload Resume (PDF only) *
                  </label>
                  <label className="flex items-center gap-3 px-4 py-3 border border-dashed border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                    <Upload className="w-4 h-4 text-[#F28C28] shrink-0" />
                    <span className="text-sm text-slate-700 truncate">
                      {resumeFile ? resumeFile.name : 'Choose PDF resume file (max 450 KB / 10 MB)'}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Letter / Notes</label>
                  <textarea
                    rows={3}
                    maxLength={3000}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly highlight your manufacturing, cleanroom, or CNC experience..."
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyingJob(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F28C28] hover:bg-[#d97614] text-white text-sm font-semibold rounded-md disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
