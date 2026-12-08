import React, { useMemo, useState } from 'react';
import { Edit2, Eye, EyeOff, Loader2, Plus, Search, Trash2, X } from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';
import { MediaAssetImage } from '../MediaAssetImage';
import { useCmsData } from '../../contexts/CmsDataContext';
import {
  deleteCmsRecord,
  saveAward,
  saveClientLogo,
  saveCorporatePage,
  saveDownloadDocument,
  saveHeroSlide,
  saveJobOpening,
  saveMilestone,
  saveNetworkLocation,
  saveNewsEvent,
  saveProduct,
  saveProductCategory,
  saveTeamMember,
} from '../../services/cmsService';
import type { ProductSpec } from '../../types/cms';
import { FileUploadField } from './FileUploadField';

export type CmsModuleKey =
  | 'heroSlides'
  | 'corporatePages'
  | 'productCategories'
  | 'products'
  | 'milestones'
  | 'teamMembers'
  | 'clients'
  | 'networkLocations'
  | 'newsEvents'
  | 'awards'
  | 'downloads'
  | 'jobs';

interface AdminCmsModulesProps {
  moduleKey: CmsModuleKey;
}

const MODULE_META: Record<CmsModuleKey, { title: string; subtitle: string; collection: string }> = {
  heroSlides: {
    title: 'Hero Slider Management',
    subtitle: 'Manage homepage hero banners, headlines, call-to-action buttons, and display order.',
    collection: 'heroSlides',
  },
  corporatePages: {
    title: 'Corporate Page Management',
    subtitle: 'Edit About Us, Vision, Mission, Why Us, CSR, Infrastructure, Facilities, Quality, and Exports pages.',
    collection: 'corporatePages',
  },
  productCategories: {
    title: 'Product Categories',
    subtitle: 'Organize product divisions and subcategories shown in navigation and catalog filters.',
    collection: 'productCategories',
  },
  products: {
    title: 'Product Management',
    subtitle: 'Manage SKUs, technical specification tables, image galleries, and PDF brochures.',
    collection: 'products',
  },
  milestones: {
    title: 'Milestones Management',
    subtitle: 'Maintain corporate growth timeline entries.',
    collection: 'milestones',
  },
  teamMembers: {
    title: 'Team Management',
    subtitle: 'Manage executive leadership and department heads.',
    collection: 'teamMembers',
  },
  clients: {
    title: 'Client Management',
    subtitle: 'Manage enterprise client logos and industry sectors.',
    collection: 'clients',
  },
  networkLocations: {
    title: 'Network Management',
    subtitle: 'Manage manufacturing units, regional offices, and international export desks.',
    collection: 'networkLocations',
  },
  newsEvents: {
    title: 'News and Events',
    subtitle: 'Publish press releases, plant updates, and exhibition announcements.',
    collection: 'newsEvents',
  },
  awards: {
    title: 'Awards and Achievements',
    subtitle: 'Manage industry awards, ISO/UL accreditations, and honors.',
    collection: 'awards',
  },
  downloads: {
    title: 'Downloads Management',
    subtitle: 'Upload and manage public catalogs and login-protected engineering dossiers.',
    collection: 'downloads',
  },
  jobs: {
    title: 'Careers and Job Openings',
    subtitle: 'Create and manage open roles, experience requirements, and application deadlines.',
    collection: 'jobs',
  },
};

export const AdminCmsModules: React.FC<AdminCmsModulesProps> = ({ moduleKey }) => {
  const { adminData, refreshAdminCms, refreshPublicCms } = useCmsData();
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<Record<string, any> | null>(null);
  const [saving, setSaving] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const meta = MODULE_META[moduleKey];
  const rawList: any[] = useMemo(() => {
    if (!adminData) return [];
    if (moduleKey === 'productCategories') return adminData.categories;
    return (adminData as any)[moduleKey] || [];
  }, [adminData, moduleKey]);

  const filteredList = useMemo(() => {
    if (!search.trim()) return rawList;
    const q = search.toLowerCase();
    return rawList.filter((item) => JSON.stringify(item).toLowerCase().includes(q));
  }, [rawList, search]);

  const openNewForm = () => {
    setFormErr('');
    const defaults: Record<CmsModuleKey, Record<string, any>> = {
      heroSlides: { title: '', subtitle: '', ctaText: 'Request Quote', ctaLink: 'contact', imageUrl: '', order: rawList.length + 1, published: true },
      corporatePages: { slug: '', title: '', sectionGroup: 'corporate', summary: '', content: '', highlightsText: '', imageUrl: '', published: true },
      productCategories: { name: '', slug: '', description: '', subcategoriesText: '', imageUrl: '', order: rawList.length + 1, published: true },
      products: {
        name: '',
        slug: '',
        categoryId: adminData?.categories?.[0]?.id || '',
        categoryName: adminData?.categories?.[0]?.name || '',
        subcategory: '',
        shortDescription: '',
        description: '',
        specifications: [{ label: 'Material', value: '' }] as ProductSpec[],
        images: [''],
        brochureUrl: '',
        brochureName: '',
        featured: false,
        published: true,
      },
      milestones: { year: '2026', title: '', description: '', metric: '', order: rawList.length + 1, published: true },
      teamMembers: { name: '', designation: '', department: '', bio: '', photoUrl: '', order: rawList.length + 1, published: true },
      clients: { name: '', industry: '', logoUrl: '', website: '', order: rawList.length + 1, published: true },
      networkLocations: { region: 'West India', city: '', country: 'India', officeType: '', address: '', phone: '', email: '', published: true },
      newsEvents: { title: '', slug: '', category: 'Company Update', eventDate: new Date().toISOString().slice(0, 10), summary: '', content: '', imageUrl: '', published: true },
      awards: { title: '', issuer: '', year: '2026', category: 'Quality', description: '', imageUrl: '', published: true },
      downloads: { title: '', category: 'Product Catalog', description: '', fileUrl: '', fileName: '', fileSize: 'PDF', fileType: 'PDF', accessLevel: 'public', published: true },
      jobs: { title: '', department: '', location: '', experience: '', employmentType: 'Full-Time', deadline: '2027-06-30', description: '', requirementsText: '', status: 'open', published: true },
    };
    setEditingItem(defaults[moduleKey]);
  };

  const openEditForm = (item: any) => {
    setFormErr('');
    if (moduleKey === 'corporatePages') {
      setEditingItem({ ...item, highlightsText: (item.highlights || []).join('\n') });
    } else if (moduleKey === 'productCategories') {
      setEditingItem({ ...item, subcategoriesText: (item.subcategories || []).join(', ') });
    } else if (moduleKey === 'jobs') {
      setEditingItem({ ...item, requirementsText: (item.requirements || []).join('\n') });
    } else if (moduleKey === 'products') {
      setEditingItem({
        ...item,
        specifications: item.specifications?.length ? item.specifications : [{ label: '', value: '' }],
        images: item.images?.length ? item.images : [''],
      });
    } else {
      setEditingItem({ ...item });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setFormErr('');
    setSaving(true);
    try {
      switch (moduleKey) {
        case 'heroSlides':
          await saveHeroSlide(editingItem);
          break;
        case 'corporatePages':
          await saveCorporatePage({
            ...editingItem,
            highlights: String(editingItem.highlightsText || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          });
          break;
        case 'productCategories':
          await saveProductCategory({
            ...editingItem,
            subcategories: String(editingItem.subcategoriesText || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          });
          break;
        case 'products': {
          const catObj = adminData?.categories.find((c) => c.id === editingItem.categoryId);
          await saveProduct({
            ...editingItem,
            categoryName: catObj?.name || editingItem.categoryName || 'General',
            images: (editingItem.images || []).map((s: string) => s.trim()).filter(Boolean),
          });
          break;
        }
        case 'milestones':
          await saveMilestone(editingItem);
          break;
        case 'teamMembers':
          await saveTeamMember(editingItem);
          break;
        case 'clients':
          await saveClientLogo(editingItem);
          break;
        case 'networkLocations':
          await saveNetworkLocation(editingItem);
          break;
        case 'newsEvents':
          await saveNewsEvent(editingItem);
          break;
        case 'awards':
          await saveAward(editingItem);
          break;
        case 'downloads':
          await saveDownloadDocument(editingItem);
          break;
        case 'jobs':
          await saveJobOpening({
            ...editingItem,
            requirements: String(editingItem.requirementsText || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
          });
          break;
      }
      await Promise.all([refreshAdminCms(), refreshPublicCms()]);
      setEditingItem(null);
    } catch (err) {
      setFormErr(err instanceof Error ? err.message : 'Unable to save record.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: any) => {
    const next = { ...item, published: !item.published };
    try {
      switch (moduleKey) {
        case 'heroSlides': await saveHeroSlide(next); break;
        case 'corporatePages': await saveCorporatePage(next); break;
        case 'productCategories': await saveProductCategory(next); break;
        case 'products': await saveProduct(next); break;
        case 'milestones': await saveMilestone(next); break;
        case 'teamMembers': await saveTeamMember(next); break;
        case 'clients': await saveClientLogo(next); break;
        case 'networkLocations': await saveNetworkLocation(next); break;
        case 'newsEvents': await saveNewsEvent(next); break;
        case 'awards': await saveAward(next); break;
        case 'downloads': await saveDownloadDocument(next); break;
        case 'jobs': await saveJobOpening(next); break;
      }
      await Promise.all([refreshAdminCms(), refreshPublicCms()]);
    } catch (err) {
      console.error('Publish toggle failed:', err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCmsRecord(meta.collection, deleteTarget.id);
      await Promise.all([refreshAdminCms(), refreshPublicCms()]);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const getItemTitle = (item: any) => item.title || item.name || item.city || item.year || item.id;
  const getItemSub = (item: any) =>
    item.categoryName ||
    item.designation ||
    item.industry ||
    item.officeType ||
    item.department ||
    item.category ||
    item.slug ||
    item.year ||
    '';

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0B2A4A]">{meta.title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{meta.subtitle}</p>
        </div>
        <button
          onClick={openNewForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F28C28] hover:bg-[#d97614] text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${meta.title.toLowerCase()}...`}
          className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
        />
      </div>

      {/* Records Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filteredList.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No records in Firestore yet. Click &ldquo;Add New&rdquo; or seed starter demo data from the Dashboard.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold">Record</th>
                  <th className="py-3 px-4 font-semibold">Category / Details</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {(item.imageUrl || item.photoUrl || item.logoUrl || item.images?.[0]) && (
                          <div className="w-10 h-10 rounded border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
                            <MediaAssetImage
                              src={item.imageUrl || item.photoUrl || item.logoUrl || item.images?.[0]}
                              alt={getItemTitle(item)}
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0B2A4A] truncate max-w-[280px]">
                            {getItemTitle(item)}
                          </div>
                          <div className="text-xs text-slate-400 font-mono truncate max-w-[220px]">
                            {item.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {getItemSub(item)}
                      {moduleKey === 'downloads' && ` · ${item.accessLevel}`}
                      {moduleKey === 'jobs' && ` · ${item.location} · ${item.status}`}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => void togglePublish(item)}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          item.published ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {item.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{item.published ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEditForm(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0B2A4A] border border-slate-300 rounded hover:bg-slate-100"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ id: item.id, label: getItemTitle(item) })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Editor Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <h3 className="text-lg font-bold text-[#0B2A4A]">
                {editingItem.id ? `Edit ${meta.title}` : `Create ${meta.title}`}
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
                aria-label="Close editor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formErr && (
              <div className="p-3 mb-4 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                {formErr}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {moduleKey === 'heroSlides' && (
                <>
                  <Input label="Headline *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                  <Textarea label="Subtitle *" value={editingItem.subtitle} onChange={(v) => setEditingItem({ ...editingItem, subtitle: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Button Label *" value={editingItem.ctaText} onChange={(v) => setEditingItem({ ...editingItem, ctaText: v })} required />
                    <Input label="Target Route (contact, products, products:slug)" value={editingItem.ctaLink} onChange={(v) => setEditingItem({ ...editingItem, ctaLink: v })} required />
                  </div>
                  <FileUploadField label="Hero Banner Image (16:9) *" accept="image" value={editingItem.imageUrl} onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })} />
                  <NumberInput label="Display Order" value={editingItem.order} onChange={(v) => setEditingItem({ ...editingItem, order: v })} />
                </>
              )}

              {moduleKey === 'corporatePages' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Page Title *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                    <Input label="URL Slug (e.g. about-us, quality)" value={editingItem.slug} onChange={(v) => setEditingItem({ ...editingItem, slug: v })} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Navigation Group</label>
                    <select
                      value={editingItem.sectionGroup}
                      onChange={(e) => setEditingItem({ ...editingItem, sectionGroup: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    >
                      <option value="corporate">Corporate</option>
                      <option value="operations">Operations</option>
                    </select>
                  </div>
                  <Textarea label="Summary *" value={editingItem.summary} onChange={(v) => setEditingItem({ ...editingItem, summary: v })} rows={2} required />
                  <Textarea label="Page Content (Rich Paragraphs) *" value={editingItem.content} onChange={(v) => setEditingItem({ ...editingItem, content: v })} rows={6} required />
                  <Textarea label="Key Highlights (One per line)" value={editingItem.highlightsText} onChange={(v) => setEditingItem({ ...editingItem, highlightsText: v })} rows={4} />
                  <FileUploadField label="Banner Image" accept="image" value={editingItem.imageUrl || ''} onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })} />
                </>
              )}

              {moduleKey === 'productCategories' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Category Name *" value={editingItem.name} onChange={(v) => setEditingItem({ ...editingItem, name: v })} required />
                    <Input label="Slug *" value={editingItem.slug} onChange={(v) => setEditingItem({ ...editingItem, slug: v })} required />
                  </div>
                  <Textarea label="Description *" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} required />
                  <Input label="Subcategories (comma-separated)" value={editingItem.subcategoriesText} onChange={(v) => setEditingItem({ ...editingItem, subcategoriesText: v })} />
                  <FileUploadField label="Category Image" accept="image" value={editingItem.imageUrl || ''} onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })} />
                  <NumberInput label="Order" value={editingItem.order} onChange={(v) => setEditingItem({ ...editingItem, order: v })} />
                </>
              )}

              {moduleKey === 'products' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Product Name *" value={editingItem.name} onChange={(v) => setEditingItem({ ...editingItem, name: v })} required />
                    <Input label="Slug" value={editingItem.slug} onChange={(v) => setEditingItem({ ...editingItem, slug: v })} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                      <select
                        required
                        value={editingItem.categoryId}
                        onChange={(e) => {
                          const cat = adminData?.categories.find((c) => c.id === e.target.value);
                          setEditingItem({ ...editingItem, categoryId: e.target.value, categoryName: cat?.name || '' });
                        }}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      >
                        {(adminData?.categories || []).map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <Input label="Subcategory" value={editingItem.subcategory || ''} onChange={(v) => setEditingItem({ ...editingItem, subcategory: v })} />
                  </div>
                  <Textarea label="Short Summary *" value={editingItem.shortDescription} onChange={(v) => setEditingItem({ ...editingItem, shortDescription: v })} rows={2} required />
                  <Textarea label="Full Technical Description *" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} rows={4} required />

                  {/* Specs Builder */}
                  <div className="space-y-2 border border-slate-200 rounded-md p-3 bg-slate-50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B2A4A]">Technical Specifications</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingItem({
                            ...editingItem,
                            specifications: [...(editingItem.specifications || []), { label: '', value: '' }],
                          })
                        }
                        className="text-xs font-semibold text-[#F28C28]"
                      >
                        + Add Row
                      </button>
                    </div>
                    {(editingItem.specifications || []).map((sp: ProductSpec, idx: number) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Parameter (e.g. Material)"
                          value={sp.label}
                          onChange={(e) => {
                            const next = [...editingItem.specifications];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setEditingItem({ ...editingItem, specifications: next });
                          }}
                          className="w-2/5 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. SS316L)"
                          value={sp.value}
                          onChange={(e) => {
                            const next = [...editingItem.specifications];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setEditingItem({ ...editingItem, specifications: next });
                          }}
                          className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = editingItem.specifications.filter((_: any, i: number) => i !== idx);
                            setEditingItem({ ...editingItem, specifications: next });
                          }}
                          className="text-xs text-red-600 px-2"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Primary & Gallery Image Upload */}
                  <FileUploadField
                    label="Primary Product Image *"
                    accept="image"
                    value={editingItem.images?.[0] || ''}
                    onChange={(url) => {
                      const imgs = [...(editingItem.images || [])];
                      imgs[0] = url;
                      setEditingItem({ ...editingItem, images: imgs });
                    }}
                  />
                  <FileUploadField
                    label="Secondary Gallery Image (Optional)"
                    accept="image"
                    value={editingItem.images?.[1] || ''}
                    onChange={(url) => {
                      const imgs = [...(editingItem.images || [''])];
                      imgs[1] = url;
                      setEditingItem({ ...editingItem, images: imgs });
                    }}
                  />
                  <FileUploadField
                    label="Downloadable Product Brochure (PDF)"
                    accept="pdf"
                    value={editingItem.brochureUrl || ''}
                    onChange={(url, fileMeta) =>
                      setEditingItem({
                        ...editingItem,
                        brochureUrl: url,
                        brochureName: fileMeta?.fileName || editingItem.brochureName || 'brochure.pdf',
                      })
                    }
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={Boolean(editingItem.featured)}
                      onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                    />
                    <span>Feature on Homepage</span>
                  </label>
                </>
              )}

              {moduleKey === 'milestones' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Year *" value={editingItem.year} onChange={(v) => setEditingItem({ ...editingItem, year: v })} required />
                    <Input label="Highlight Metric" value={editingItem.metric || ''} onChange={(v) => setEditingItem({ ...editingItem, metric: v })} />
                  </div>
                  <Input label="Milestone Title *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                  <Textarea label="Description *" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} required />
                  <NumberInput label="Order" value={editingItem.order} onChange={(v) => setEditingItem({ ...editingItem, order: v })} />
                </>
              )}

              {moduleKey === 'teamMembers' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Full Name *" value={editingItem.name} onChange={(v) => setEditingItem({ ...editingItem, name: v })} required />
                    <Input label="Designation *" value={editingItem.designation} onChange={(v) => setEditingItem({ ...editingItem, designation: v })} required />
                  </div>
                  <Input label="Department *" value={editingItem.department} onChange={(v) => setEditingItem({ ...editingItem, department: v })} required />
                  <Textarea label="Executive Bio *" value={editingItem.bio} onChange={(v) => setEditingItem({ ...editingItem, bio: v })} required />
                  <FileUploadField label="Portrait Photo" accept="image" value={editingItem.photoUrl || ''} onChange={(url) => setEditingItem({ ...editingItem, photoUrl: url })} />
                  <NumberInput label="Order" value={editingItem.order} onChange={(v) => setEditingItem({ ...editingItem, order: v })} />
                </>
              )}

              {moduleKey === 'clients' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Client Name *" value={editingItem.name} onChange={(v) => setEditingItem({ ...editingItem, name: v })} required />
                    <Input label="Industry Sector *" value={editingItem.industry} onChange={(v) => setEditingItem({ ...editingItem, industry: v })} required />
                  </div>
                  <FileUploadField label="Company Logo" accept="image" value={editingItem.logoUrl || ''} onChange={(url) => setEditingItem({ ...editingItem, logoUrl: url })} />
                  <Input label="Website URL (Optional)" value={editingItem.website || ''} onChange={(v) => setEditingItem({ ...editingItem, website: v })} />
                  <NumberInput label="Order" value={editingItem.order} onChange={(v) => setEditingItem({ ...editingItem, order: v })} />
                </>
              )}

              {moduleKey === 'networkLocations' && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Region *" value={editingItem.region} onChange={(v) => setEditingItem({ ...editingItem, region: v })} required />
                    <Input label="City *" value={editingItem.city} onChange={(v) => setEditingItem({ ...editingItem, city: v })} required />
                    <Input label="Country *" value={editingItem.country} onChange={(v) => setEditingItem({ ...editingItem, country: v })} required />
                  </div>
                  <Input label="Office / Facility Type *" value={editingItem.officeType} onChange={(v) => setEditingItem({ ...editingItem, officeType: v })} required />
                  <Textarea label="Street Address *" value={editingItem.address} onChange={(v) => setEditingItem({ ...editingItem, address: v })} rows={2} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Phone" value={editingItem.phone || ''} onChange={(v) => setEditingItem({ ...editingItem, phone: v })} />
                    <Input label="Email" value={editingItem.email || ''} onChange={(v) => setEditingItem({ ...editingItem, email: v })} />
                  </div>
                </>
              )}

              {moduleKey === 'newsEvents' && (
                <>
                  <Input label="Headline *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Category *" value={editingItem.category} onChange={(v) => setEditingItem({ ...editingItem, category: v })} required />
                    <Input label="Event / Publish Date (YYYY-MM-DD) *" value={editingItem.eventDate} onChange={(v) => setEditingItem({ ...editingItem, eventDate: v })} required />
                  </div>
                  <Textarea label="Summary *" value={editingItem.summary} onChange={(v) => setEditingItem({ ...editingItem, summary: v })} rows={2} required />
                  <Textarea label="Full Article Content *" value={editingItem.content} onChange={(v) => setEditingItem({ ...editingItem, content: v })} rows={5} required />
                  <FileUploadField label="Cover Image" accept="image" value={editingItem.imageUrl || ''} onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })} />
                </>
              )}

              {moduleKey === 'awards' && (
                <>
                  <Input label="Award / Certification Title *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Issuer *" value={editingItem.issuer} onChange={(v) => setEditingItem({ ...editingItem, issuer: v })} required />
                    <Input label="Year *" value={editingItem.year} onChange={(v) => setEditingItem({ ...editingItem, year: v })} required />
                    <Input label="Category *" value={editingItem.category} onChange={(v) => setEditingItem({ ...editingItem, category: v })} required />
                  </div>
                  <Textarea label="Description *" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} required />
                  <FileUploadField label="Certificate / Award Photo" accept="image" value={editingItem.imageUrl || ''} onChange={(url) => setEditingItem({ ...editingItem, imageUrl: url })} />
                </>
              )}

              {moduleKey === 'downloads' && (
                <>
                  <Input label="Document Title *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Category *" value={editingItem.category} onChange={(v) => setEditingItem({ ...editingItem, category: v })} required />
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Access Level *</label>
                      <select
                        value={editingItem.accessLevel}
                        onChange={(e) => setEditingItem({ ...editingItem, accessLevel: e.target.value })}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      >
                        <option value="public">Public (Anyone)</option>
                        <option value="protected">Protected (Login Required)</option>
                      </select>
                    </div>
                  </div>
                  <Textarea label="Description *" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} rows={2} required />
                  <FileUploadField
                    label="Document File (PDF) *"
                    accept="pdf"
                    value={editingItem.fileUrl}
                    onChange={(url, fileMeta) =>
                      setEditingItem({
                        ...editingItem,
                        fileUrl: url,
                        fileName: fileMeta?.fileName || editingItem.fileName || 'document.pdf',
                        fileSize: fileMeta?.fileSize || editingItem.fileSize || 'PDF',
                        fileType: fileMeta?.fileType || 'PDF',
                      })
                    }
                  />
                  <Input label="Display File Name *" value={editingItem.fileName} onChange={(v) => setEditingItem({ ...editingItem, fileName: v })} required />
                </>
              )}

              {moduleKey === 'jobs' && (
                <>
                  <Input label="Position Title *" value={editingItem.title} onChange={(v) => setEditingItem({ ...editingItem, title: v })} required />
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Department *" value={editingItem.department} onChange={(v) => setEditingItem({ ...editingItem, department: v })} required />
                    <Input label="Location *" value={editingItem.location} onChange={(v) => setEditingItem({ ...editingItem, location: v })} required />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Experience *" value={editingItem.experience} onChange={(v) => setEditingItem({ ...editingItem, experience: v })} required />
                    <Input label="Type *" value={editingItem.employmentType} onChange={(v) => setEditingItem({ ...editingItem, employmentType: v })} required />
                    <Input label="Deadline *" value={editingItem.deadline} onChange={(v) => setEditingItem({ ...editingItem, deadline: v })} required />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Opening Status</label>
                    <select
                      value={editingItem.status}
                      onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    >
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <Textarea label="Role Description *" value={editingItem.description} onChange={(v) => setEditingItem({ ...editingItem, description: v })} rows={4} required />
                  <Textarea label="Requirements (One per line)" value={editingItem.requirementsText} onChange={(v) => setEditingItem({ ...editingItem, requirementsText: v })} rows={3} />
                </>
              )}

              <div className="pt-2 flex items-center justify-between border-t border-slate-200">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(editingItem.published)}
                    onChange={(e) => setEditingItem({ ...editingItem, published: e.target.checked })}
                  />
                  <span>Published on Public Website</span>
                </label>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-semibold rounded-md disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Record</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Confirm Deletion"
        message={`Are you sure you want to permanently delete "${deleteTarget?.label}"? This action cannot be undone.`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

const Input: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}> = ({ label, value, onChange, required }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
    <input
      type="text"
      required={required}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
    />
  </div>
);

const NumberInput: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, value, onChange }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
    <input
      type="number"
      value={value ?? 1}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-32 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
    />
  </div>
);

const Textarea: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  required?: boolean;
}> = ({ label, value, onChange, rows = 3, required }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
    <textarea
      rows={rows}
      required={required}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
    />
  </div>
);
