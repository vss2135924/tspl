import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCmsData } from '../contexts/CmsDataContext';
import { isValidEmail, isValidPhone } from '../lib/validation';
import { submitEnquiry } from '../services/cmsService';

interface EnquiryFormProps {
  defaultProductInterest?: string;
  compact?: boolean;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  defaultProductInterest = '',
  compact = false,
}) => {
  const { user, profile } = useAuth();
  const { products } = useCmsData();

  const [name, setName] = useState(profile?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [company, setCompany] = useState(profile?.company || '');
  const [productInterest, setProductInterest] = useState(defaultProductInterest);
  const [subject, setSubject] = useState(
    defaultProductInterest ? `Quotation Request: ${defaultProductInterest}` : ''
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successId, setSuccessId] = useState('');

  useEffect(() => {
    if (defaultProductInterest) {
      setProductInterest(defaultProductInterest);
      setSubject(`Quotation Request: ${defaultProductInterest}`);
    }
  }, [defaultProductInterest]);

  useEffect(() => {
    if (profile) {
      if (!name) setName(profile.displayName || '');
      if (!email) setEmail(profile.email || '');
      if (!phone && profile.phone) setPhone(profile.phone);
      if (!company && profile.company) setCompany(profile.company);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessId('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid business email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter an enquiry subject.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please describe your manufacturing or cleanroom requirements.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await submitEnquiry({
        name,
        email,
        phone,
        company,
        subject,
        productInterest,
        message,
      });
      setSuccessId(id);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 text-emerald-950">
        <div className="flex items-center gap-2.5 font-bold text-base mb-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          <span>Enquiry Submitted Successfully</span>
        </div>
        <p className="text-sm text-emerald-800 mb-4">
          Thank you for contacting TSPL Engineering. Reference ID:{' '}
          <span className="font-mono font-semibold">{successId}</span>. Our technical sales team will
          respond within one business day.
        </p>
        <button
          type="button"
          onClick={() => setSuccessId('')}
          className="px-4 py-2 text-xs font-semibold bg-[#0B2A4A] text-white rounded-md hover:bg-[#133b66]"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
          {error}
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Arvind Kulkarni"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Business Email *</label>
          <input
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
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
            placeholder="+91 98200 00000"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Organization</label>
          <input
            type="text"
            maxLength={160}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Organization Name"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Product / Solution Interest</label>
          <select
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0B2A4A]"
          >
            <option value="">General Engineering Enquiry</option>
            <option value="Sheet Metal Fabrication">Sheet Metal Fabrication</option>
            <option value="Industrial Doors">Industrial Doors</option>
            <option value="Cleanroom Solutions">Cleanroom Solutions</option>
            {products.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Enquiry Subject *</label>
          <input
            type="text"
            required
            maxLength={200}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="RFQ / Technical Consultation"
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Project Specifications & Quantity *</label>
        <textarea
          required
          rows={compact ? 3 : 4}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share dimensions, material grade (CRCA/SS304/SS316L), ISO cleanroom class, or door fire rating requirements..."
          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F28C28] hover:bg-[#d97614] text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-60"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        <span>{submitting ? 'Submitting Enquiry...' : 'Submit Manufacturing Enquiry'}</span>
      </button>
    </form>
  );
};
