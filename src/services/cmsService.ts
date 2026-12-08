import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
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
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampStr, generateSafeId, slugify } from '../lib/validation';
import type {
  ApplicationStatus,
  Award,
  ClientLogo,
  CorporatePage,
  DownloadDocument,
  Enquiry,
  EnquiryStatus,
  HeroSlide,
  JobApplication,
  JobOpening,
  Milestone,
  NetworkLocation,
  NewsEvent,
  Product,
  ProductCategory,
  SiteSettings,
  TeamMember,
  UserProfile,
  UserRole,
} from '../types/cms';

async function fetchCollection<T>(
  collectionName: string,
  includeDrafts: boolean,
  maxRows = 100
): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);
    const q = includeDrafts
      ? query(colRef, limit(maxRows))
      : query(colRef, where('published', '==', true), limit(maxRows));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, collectionName);
  }
}

export async function fetchDownloads(isSignedIn: boolean, includeDrafts: boolean): Promise<DownloadDocument[]> {
  const path = 'downloads';
  try {
    const colRef = collection(db, path);
    const q = includeDrafts
      ? query(colRef, limit(100))
      : isSignedIn
        ? query(colRef, where('published', '==', true), limit(100))
        : query(colRef, where('published', '==', true), where('accessLevel', '==', 'public'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as DownloadDocument);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'siteSettings/global';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'global'));
    if (!snap.exists()) return null;
    return snap.data() as SiteSettings;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchAllPublicCms(isSignedIn: boolean, includeDrafts = false) {
  const [
    heroSlides,
    corporatePages,
    categories,
    products,
    milestones,
    teamMembers,
    clients,
    networkLocations,
    newsEvents,
    awards,
    downloads,
    jobs,
    siteSettings,
  ] = await Promise.all([
    fetchCollection<HeroSlide>('heroSlides', includeDrafts, 30),
    fetchCollection<CorporatePage>('corporatePages', includeDrafts, 40),
    fetchCollection<ProductCategory>('productCategories', includeDrafts, 50),
    fetchCollection<Product>('products', includeDrafts, 100),
    fetchCollection<Milestone>('milestones', includeDrafts, 50),
    fetchCollection<TeamMember>('teamMembers', includeDrafts, 50),
    fetchCollection<ClientLogo>('clients', includeDrafts, 60),
    fetchCollection<NetworkLocation>('networkLocations', includeDrafts, 60),
    fetchCollection<NewsEvent>('newsEvents', includeDrafts, 60),
    fetchCollection<Award>('awards', includeDrafts, 50),
    fetchDownloads(isSignedIn, includeDrafts),
    fetchCollection<JobOpening>('jobs', includeDrafts, 60),
    fetchSiteSettings(),
  ]);

  return {
    heroSlides: heroSlides.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    corporatePages,
    categories: categories.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    products,
    milestones: milestones.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    teamMembers: teamMembers.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    clients: clients.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    networkLocations,
    newsEvents: newsEvents.sort((a, b) => b.eventDate.localeCompare(a.eventDate)),
    awards: awards.sort((a, b) => b.year.localeCompare(a.year)),
    downloads,
    jobs,
    siteSettings,
  };
}

// Generic CMS Save & Delete helpers
export async function saveHeroSlide(slide: Partial<HeroSlide> & { id?: string }) {
  const id = slide.id && /^[a-zA-Z0-9_-]+$/.test(slide.id) ? slide.id : generateSafeId('slide');
  const path = `heroSlides/${id}`;
  const isNew = !slide.id;
  try {
    const payload = {
      title: clampStr(slide.title, 160),
      subtitle: clampStr(slide.subtitle, 400),
      ctaText: clampStr(slide.ctaText || 'Learn More', 60),
      ctaLink: clampStr(slide.ctaLink || 'contact', 200),
      imageUrl: clampStr(slide.imageUrl, 500),
      order: Number.isFinite(Number(slide.order)) ? Math.round(Number(slide.order)) : 1,
      published: Boolean(slide.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'heroSlides', id), payload);
    } else {
      await updateDoc(doc(db, 'heroSlides', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveCorporatePage(page: Partial<CorporatePage> & { id?: string }) {
  const id = page.id && /^[a-zA-Z0-9_-]+$/.test(page.id) ? page.id : generateSafeId('page');
  const path = `corporatePages/${id}`;
  const isNew = !page.id;
  try {
    const payload = {
      slug: slugify(page.slug || page.title || id).slice(0, 80),
      title: clampStr(page.title, 160),
      sectionGroup: page.sectionGroup === 'operations' ? 'operations' : 'corporate',
      summary: clampStr(page.summary, 600),
      content: clampStr(page.content, 12000),
      highlights: (page.highlights || []).map((h) => clampStr(h, 240)).filter(Boolean).slice(0, 12),
      imageUrl: clampStr(page.imageUrl || '', 500),
      published: Boolean(page.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'corporatePages', id), payload);
    } else {
      await updateDoc(doc(db, 'corporatePages', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveProductCategory(cat: Partial<ProductCategory> & { id?: string }) {
  const id = cat.id && /^[a-zA-Z0-9_-]+$/.test(cat.id) ? cat.id : generateSafeId('cat');
  const path = `productCategories/${id}`;
  const isNew = !cat.id;
  try {
    const payload = {
      name: clampStr(cat.name, 120),
      slug: slugify(cat.slug || cat.name || id).slice(0, 100),
      description: clampStr(cat.description, 600),
      subcategories: (cat.subcategories || []).map((s) => clampStr(s, 120)).filter(Boolean).slice(0, 20),
      imageUrl: clampStr(cat.imageUrl || '', 500),
      order: Number.isFinite(Number(cat.order)) ? Math.round(Number(cat.order)) : 1,
      published: Boolean(cat.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'productCategories', id), payload);
    } else {
      await updateDoc(doc(db, 'productCategories', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveProduct(prod: Partial<Product> & { id?: string }) {
  const id = prod.id && /^[a-zA-Z0-9_-]+$/.test(prod.id) ? prod.id : generateSafeId('prod');
  const path = `products/${id}`;
  const isNew = !prod.id;
  try {
    const payload = {
      name: clampStr(prod.name, 160),
      slug: slugify(prod.slug || prod.name || id).slice(0, 120),
      categoryId: clampStr(prod.categoryId, 128),
      categoryName: clampStr(prod.categoryName, 120),
      subcategory: clampStr(prod.subcategory || '', 120),
      shortDescription: clampStr(prod.shortDescription, 500),
      description: clampStr(prod.description, 8000),
      specifications: (prod.specifications || [])
        .filter((s) => s.label?.trim() && s.value?.trim())
        .map((s) => ({ label: clampStr(s.label, 80), value: clampStr(s.value, 200) }))
        .slice(0, 20),
      images: (prod.images || []).map((i) => clampStr(i, 500)).filter(Boolean).slice(0, 8),
      brochureUrl: clampStr(prod.brochureUrl || '', 500),
      brochureName: clampStr(prod.brochureName || '', 160),
      featured: Boolean(prod.featured),
      published: Boolean(prod.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'products', id), payload);
    } else {
      await updateDoc(doc(db, 'products', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveMilestone(item: Partial<Milestone> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('ms');
  const path = `milestones/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      year: clampStr(item.year, 20),
      title: clampStr(item.title, 160),
      description: clampStr(item.description, 600),
      metric: clampStr(item.metric || '', 80),
      order: Number.isFinite(Number(item.order)) ? Math.round(Number(item.order)) : 1,
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'milestones', id), payload);
    } else {
      await updateDoc(doc(db, 'milestones', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveTeamMember(item: Partial<TeamMember> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('team');
  const path = `teamMembers/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      name: clampStr(item.name, 120),
      designation: clampStr(item.designation, 120),
      department: clampStr(item.department, 100),
      bio: clampStr(item.bio, 800),
      photoUrl: clampStr(item.photoUrl || '', 500),
      order: Number.isFinite(Number(item.order)) ? Math.round(Number(item.order)) : 1,
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'teamMembers', id), payload);
    } else {
      await updateDoc(doc(db, 'teamMembers', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveClientLogo(item: Partial<ClientLogo> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('cl');
  const path = `clients/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      name: clampStr(item.name, 120),
      industry: clampStr(item.industry, 100),
      logoUrl: clampStr(item.logoUrl || '', 500),
      website: clampStr(item.website || '', 300),
      order: Number.isFinite(Number(item.order)) ? Math.round(Number(item.order)) : 1,
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'clients', id), payload);
    } else {
      await updateDoc(doc(db, 'clients', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveNetworkLocation(item: Partial<NetworkLocation> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('net');
  const path = `networkLocations/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      region: clampStr(item.region, 100),
      city: clampStr(item.city, 100),
      country: clampStr(item.country, 100),
      officeType: clampStr(item.officeType, 80),
      address: clampStr(item.address, 300),
      phone: clampStr(item.phone || '', 40),
      email: clampStr(item.email || '', 160),
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'networkLocations', id), payload);
    } else {
      await updateDoc(doc(db, 'networkLocations', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveNewsEvent(item: Partial<NewsEvent> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('news');
  const path = `newsEvents/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      title: clampStr(item.title, 180),
      slug: slugify(item.slug || item.title || id).slice(0, 120),
      category: clampStr(item.category, 80),
      eventDate: clampStr(item.eventDate, 40),
      summary: clampStr(item.summary, 500),
      content: clampStr(item.content, 8000),
      imageUrl: clampStr(item.imageUrl || '', 500),
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'newsEvents', id), payload);
    } else {
      await updateDoc(doc(db, 'newsEvents', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveAward(item: Partial<Award> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('aw');
  const path = `awards/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      title: clampStr(item.title, 180),
      issuer: clampStr(item.issuer, 140),
      year: clampStr(item.year, 20),
      category: clampStr(item.category, 100),
      description: clampStr(item.description, 600),
      imageUrl: clampStr(item.imageUrl || '', 500),
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'awards', id), payload);
    } else {
      await updateDoc(doc(db, 'awards', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveDownloadDocument(item: Partial<DownloadDocument> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('dl');
  const path = `downloads/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      title: clampStr(item.title, 160),
      category: clampStr(item.category, 80),
      description: clampStr(item.description, 500),
      fileUrl: clampStr(item.fileUrl, 500),
      fileName: clampStr(item.fileName, 180),
      fileSize: clampStr(item.fileSize || 'PDF', 40),
      fileType: clampStr(item.fileType || 'PDF', 40),
      accessLevel: item.accessLevel === 'protected' ? 'protected' : 'public',
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'downloads', id), payload);
    } else {
      await updateDoc(doc(db, 'downloads', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function saveJobOpening(item: Partial<JobOpening> & { id?: string }) {
  const id = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : generateSafeId('job');
  const path = `jobs/${id}`;
  const isNew = !item.id;
  try {
    const payload = {
      title: clampStr(item.title, 160),
      department: clampStr(item.department, 100),
      location: clampStr(item.location, 120),
      experience: clampStr(item.experience, 80),
      employmentType: clampStr(item.employmentType || 'Full-Time', 60),
      deadline: clampStr(item.deadline, 40),
      description: clampStr(item.description, 5000),
      requirements: (item.requirements || []).map((r) => clampStr(r, 240)).filter(Boolean).slice(0, 15),
      status: item.status === 'closed' ? 'closed' : 'open',
      published: Boolean(item.published),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'jobs', id), payload);
    } else {
      await updateDoc(doc(db, 'jobs', id), payload);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteCmsRecord(collectionName: string, id: string) {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// Enquiries (Public Create, User/Admin Read, Admin Update/Delete)
export async function submitEnquiry(input: {
  name: string;
  email: string;
  phone: string;
  company?: string;
  subject: string;
  productInterest?: string;
  message: string;
}) {
  const id = generateSafeId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      name: clampStr(input.name, 120),
      email: clampStr(input.email, 200),
      phone: clampStr(input.phone, 40),
      company: clampStr(input.company || '', 160),
      subject: clampStr(input.subject, 200),
      productInterest: clampStr(input.productInterest || '', 160),
      message: clampStr(input.message, 3000),
      userId: auth.currentUser?.uid || '',
      status: 'new',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchEnquiries(isAdminUser: boolean): Promise<Enquiry[]> {
  const path = 'enquiries';
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = isAdminUser
      ? query(collection(db, path), limit(200))
      : query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as Enquiry);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateEnquiryAdmin(id: string, status: EnquiryStatus, internalNotes: string) {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      internalNotes: clampStr(internalNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// Job Applications
export async function submitJobApplication(input: {
  jobId: string;
  jobTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  experienceYears: string;
  coverLetter?: string;
  resumeUrl: string;
  resumeName: string;
}) {
  const id = generateSafeId('app');
  const path = `jobApplications/${id}`;
  try {
    await setDoc(doc(db, 'jobApplications', id), {
      jobId: clampStr(input.jobId, 128),
      jobTitle: clampStr(input.jobTitle, 160),
      applicantName: clampStr(input.applicantName, 120),
      email: clampStr(input.email, 200),
      phone: clampStr(input.phone, 40),
      experienceYears: clampStr(input.experienceYears, 40),
      coverLetter: clampStr(input.coverLetter || '', 3000),
      resumeUrl: clampStr(input.resumeUrl, 500),
      resumeName: clampStr(input.resumeName, 180),
      userId: auth.currentUser?.uid || '',
      status: 'submitted',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchJobApplications(isAdminUser: boolean): Promise<JobApplication[]> {
  const path = 'jobApplications';
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  try {
    const q = isAdminUser
      ? query(collection(db, path), limit(200))
      : query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as JobApplication);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateJobApplicationAdmin(
  id: string,
  status: ApplicationStatus,
  internalNotes: string
) {
  const path = `jobApplications/${id}`;
  try {
    await updateDoc(doc(db, 'jobApplications', id), {
      status,
      internalNotes: clampStr(internalNotes, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// Users & Site Settings (Admin Only)
export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateUserRoleAdmin(uid: string, role: UserRole) {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveSiteSettingsAdmin(settings: SiteSettings) {
  const path = 'siteSettings/global';
  try {
    await setDoc(doc(db, 'siteSettings', 'global'), {
      companyName: clampStr(settings.companyName, 100),
      fullLegalName: clampStr(settings.fullLegalName, 160),
      tagline: clampStr(settings.tagline, 240),
      phone: clampStr(settings.phone, 40),
      email: clampStr(settings.email, 160),
      address: clampStr(settings.address, 300),
      factoryAddress: clampStr(settings.factoryAddress || '', 300),
      linkedinUrl: clampStr(settings.linkedinUrl || '', 300),
      youtubeUrl: clampStr(settings.youtubeUrl || '', 300),
      seoDescription: clampStr(settings.seoDescription || '', 400),
      stats: (settings.stats || [])
        .map((s) => ({
          label: clampStr(s.label, 80),
          value: clampStr(s.value, 30),
          unit: clampStr(s.unit || '', 40),
        }))
        .slice(0, 8),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// Explicit Admin-triggered Seeding of Starter Demo Content to Firestore
export async function seedAllDemoDataToFirestore() {
  // 1. Seed categories FIRST because products rule checks exists(productCategories/categoryId)
  await Promise.all(
    DEMO_CATEGORIES.map((cat) =>
      setDoc(doc(db, 'productCategories', cat.id), {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        subcategories: cat.subcategories,
        imageUrl: cat.imageUrl || '',
        order: cat.order,
        published: cat.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    )
  );

  // 2. Seed products & all remaining CMS collections + siteSettings
  const tasks: Promise<unknown>[] = [];

  for (const prod of DEMO_PRODUCTS) {
    tasks.push(
      setDoc(doc(db, 'products', prod.id), {
        name: prod.name,
        slug: prod.slug,
        categoryId: prod.categoryId,
        categoryName: prod.categoryName,
        subcategory: prod.subcategory || '',
        shortDescription: prod.shortDescription,
        description: prod.description,
        specifications: prod.specifications,
        images: prod.images,
        brochureUrl: prod.brochureUrl || '',
        brochureName: prod.brochureName || '',
        featured: prod.featured,
        published: prod.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const slide of DEMO_HERO_SLIDES) {
    tasks.push(
      setDoc(doc(db, 'heroSlides', slide.id), {
        title: slide.title,
        subtitle: slide.subtitle,
        ctaText: slide.ctaText,
        ctaLink: slide.ctaLink,
        imageUrl: slide.imageUrl,
        order: slide.order,
        published: slide.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const page of DEMO_CORPORATE_PAGES) {
    tasks.push(
      setDoc(doc(db, 'corporatePages', page.id), {
        slug: page.slug,
        title: page.title,
        sectionGroup: page.sectionGroup,
        summary: page.summary,
        content: page.content,
        highlights: page.highlights,
        imageUrl: page.imageUrl || '',
        published: page.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const ms of DEMO_MILESTONES) {
    tasks.push(
      setDoc(doc(db, 'milestones', ms.id), {
        year: ms.year,
        title: ms.title,
        description: ms.description,
        metric: ms.metric || '',
        order: ms.order,
        published: ms.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const member of DEMO_TEAM) {
    tasks.push(
      setDoc(doc(db, 'teamMembers', member.id), {
        name: member.name,
        designation: member.designation,
        department: member.department,
        bio: member.bio,
        photoUrl: member.photoUrl || '',
        order: member.order,
        published: member.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const cl of DEMO_CLIENTS) {
    tasks.push(
      setDoc(doc(db, 'clients', cl.id), {
        name: cl.name,
        industry: cl.industry,
        logoUrl: cl.logoUrl || '',
        website: cl.website || '',
        order: cl.order,
        published: cl.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const net of DEMO_NETWORK) {
    tasks.push(
      setDoc(doc(db, 'networkLocations', net.id), {
        region: net.region,
        city: net.city,
        country: net.country,
        officeType: net.officeType,
        address: net.address,
        phone: net.phone || '',
        email: net.email || '',
        published: net.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const news of DEMO_NEWS) {
    tasks.push(
      setDoc(doc(db, 'newsEvents', news.id), {
        title: news.title,
        slug: news.slug,
        category: news.category,
        eventDate: news.eventDate,
        summary: news.summary,
        content: news.content,
        imageUrl: news.imageUrl || '',
        published: news.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const aw of DEMO_AWARDS) {
    tasks.push(
      setDoc(doc(db, 'awards', aw.id), {
        title: aw.title,
        issuer: aw.issuer,
        year: aw.year,
        category: aw.category,
        description: aw.description,
        imageUrl: aw.imageUrl || '',
        published: aw.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const dl of DEMO_DOWNLOADS) {
    tasks.push(
      setDoc(doc(db, 'downloads', dl.id), {
        title: dl.title,
        category: dl.category,
        description: dl.description,
        fileUrl: dl.fileUrl,
        fileName: dl.fileName,
        fileSize: dl.fileSize || 'PDF',
        fileType: dl.fileType || 'PDF',
        accessLevel: dl.accessLevel,
        published: dl.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  for (const job of DEMO_JOBS) {
    tasks.push(
      setDoc(doc(db, 'jobs', job.id), {
        title: job.title,
        department: job.department,
        location: job.location,
        experience: job.experience,
        employmentType: job.employmentType,
        deadline: job.deadline,
        description: job.description,
        requirements: job.requirements,
        status: job.status,
        published: job.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  tasks.push(saveSiteSettingsAdmin(DEMO_SITE_SETTINGS));

  await Promise.all(tasks);
}
