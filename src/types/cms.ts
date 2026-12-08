import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'admin' | 'editor' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  company?: string;
  designation?: string;
  photoURL?: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface CorporatePage {
  id: string;
  slug: string;
  title: string;
  sectionGroup: 'corporate' | 'operations';
  summary: string;
  content: string;
  highlights: string[];
  imageUrl?: string;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
  imageUrl?: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  subcategory?: string;
  shortDescription: string;
  description: string;
  specifications: ProductSpec[];
  images: string[];
  brochureUrl?: string;
  brochureName?: string;
  featured: boolean;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface Milestone {
  id: string;
  year: string;
  title: string;
  description: string;
  metric?: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  bio: string;
  photoUrl?: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface ClientLogo {
  id: string;
  name: string;
  industry: string;
  logoUrl?: string;
  website?: string;
  order: number;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface NetworkLocation {
  id: string;
  region: string;
  city: string;
  country: string;
  officeType: string;
  address: string;
  phone?: string;
  email?: string;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface NewsEvent {
  id: string;
  title: string;
  slug: string;
  category: string;
  eventDate: string;
  summary: string;
  content: string;
  imageUrl?: string;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface Award {
  id: string;
  title: string;
  issuer: string;
  year: string;
  category: string;
  description: string;
  imageUrl?: string;
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface DownloadDocument {
  id: string;
  title: string;
  category: string;
  description: string;
  fileUrl: string;
  fileName: string;
  fileSize?: string;
  fileType?: string;
  accessLevel: 'public' | 'protected';
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  experience: string;
  employmentType: string;
  deadline: string;
  description: string;
  requirements: string[];
  status: 'open' | 'closed';
  published: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export type ApplicationStatus = 'submitted' | 'shortlisted' | 'interview' | 'hired' | 'rejected';

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  experienceYears: string;
  coverLetter?: string;
  resumeUrl: string;
  resumeName: string;
  userId: string;
  status: ApplicationStatus;
  internalNotes: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed';

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  subject: string;
  productInterest?: string;
  message: string;
  userId: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface SiteStat {
  label: string;
  value: string;
  unit?: string;
}

export interface SiteSettings {
  companyName: string;
  fullLegalName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  factoryAddress?: string;
  linkedinUrl?: string;
  youtubeUrl?: string;
  seoDescription?: string;
  stats: SiteStat[];
  updatedAt?: Timestamp | string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  purpose: 'cms' | 'resume';
  uploadedBy: string;
  createdAt?: Timestamp | string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'corporate'; slug: string }
  | { page: 'milestones' }
  | { page: 'team' }
  | { page: 'network' }
  | { page: 'products'; categorySlug?: string; subcategory?: string }
  | { page: 'product-detail'; slug: string }
  | { page: 'news' }
  | { page: 'awards' }
  | { page: 'downloads' }
  | { page: 'careers' }
  | { page: 'contact'; productInterest?: string }
  | { page: 'login' }
  | { page: 'portal' }
  | { page: 'admin'; module?: string };
