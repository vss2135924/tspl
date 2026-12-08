/**
 * Firestore Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Intended for execution with @firebase/rules-unit-testing against Firestore Emulator.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  actor: 'guest' | 'userA' | 'userB' | 'editor' | 'unverifiedAdmin';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Privilege Escalation on Registration',
    collection: 'users/userA',
    operation: 'create',
    actor: 'userA',
    expected: 'PERMISSION_DENIED',
    payload: {
      uid: 'userA',
      email: 'attacker@example.com',
      displayName: 'Attacker',
      role: 'admin',
      phone: '',
      company: '',
      designation: '',
      photoURL: '',
    },
  },
  {
    id: 2,
    name: 'Role Escalation on Profile Update',
    collection: 'users/userA',
    operation: 'update',
    actor: 'userA',
    expected: 'PERMISSION_DENIED',
    payload: { role: 'editor' },
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Enquiry',
    collection: 'enquiries/enq1',
    operation: 'create',
    actor: 'guest',
    expected: 'PERMISSION_DENIED',
    payload: {
      name: 'Guest',
      email: 'guest@example.com',
      phone: '+91-9999999999',
      company: 'Acme',
      subject: 'Quote',
      productInterest: 'Cleanroom Doors',
      message: 'Need 10 cleanroom doors.',
      userId: '',
      status: 'new',
      internalNotes: '',
      shadowVerified: true,
    },
  },
  {
    id: 4,
    name: 'Status Shortcutting on Job Application',
    collection: 'jobApplications/app1',
    operation: 'create',
    actor: 'userA',
    expected: 'PERMISSION_DENIED',
    payload: {
      jobId: 'job1',
      jobTitle: 'CNC Engineer',
      applicantName: 'User A',
      email: 'usera@example.com',
      phone: '9876543210',
      experienceYears: '5',
      coverLetter: 'Hire me',
      resumeUrl: '/media/res1',
      resumeName: 'resume.pdf',
      userId: 'userA',
      status: 'hired',
      internalNotes: '',
    },
  },
  {
    id: 5,
    name: 'Email Spoofing Unverified Admin Bypass',
    collection: 'siteSettings/global',
    operation: 'update',
    actor: 'unverifiedAdmin',
    expected: 'PERMISSION_DENIED',
    payload: { companyName: 'Hacked' },
  },
  {
    id: 6,
    name: 'Editor Reading Private Enquiries',
    collection: 'enquiries',
    operation: 'list',
    actor: 'editor',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unauthenticated Protected Download',
    collection: 'downloads/prot1',
    operation: 'get',
    actor: 'guest',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unauthenticated Draft Scraping',
    collection: 'products/draft1',
    operation: 'get',
    actor: 'guest',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'ID Poisoning on Enquiry Create',
    collection: 'enquiries/invalid$id!@',
    operation: 'create',
    actor: 'guest',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cross-User Enquiry Snooping',
    collection: 'enquiries/userB_enquiry',
    operation: 'get',
    actor: 'userA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Poisoning Oversized Product Name',
    collection: 'products/prod1',
    operation: 'update',
    actor: 'editor',
    expected: 'PERMISSION_DENIED',
    payload: { name: 'X'.repeat(500) },
  },
  {
    id: 12,
    name: 'Client Timestamp Forgery',
    collection: 'enquiries/enq_forged',
    operation: 'create',
    actor: 'guest',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
];
