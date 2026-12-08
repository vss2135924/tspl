import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './firebase';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
export const ALLOWED_DOC_TYPES = ['application/pdf'];
export const MAX_IMAGE_RAW_BYTES = 5 * 1024 * 1024;
export const MAX_DOC_FALLBACK_BYTES = 450 * 1024;
export const MAX_DOC_STORAGE_BYTES = 10 * 1024 * 1024;

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 100) || `item-${Date.now()}`
  );
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'doc';
  const rand = Math.random().toString(36).slice(2, 8);
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

export function clampStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return /^[0-9+\-\s()]{5,30}$/.test(phone.trim());
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function compressImageToDataUrl(file: File, maxDim = 1400): Promise<{ dataUrl: string; mimeType: string; sizeBytes: number }> {
  if (file.type === 'image/svg+xml' && file.size <= MAX_DOC_FALLBACK_BYTES) {
    const dataUrl = await readFileAsDataUrl(file);
    return { dataUrl, mimeType: 'image/svg+xml', sizeBytes: file.size };
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      let quality = 0.82;
      let dataUrl = canvas.toDataURL('image/webp', quality);
      while (dataUrl.length > 580000 && quality > 0.35) {
        quality -= 0.12;
        dataUrl = canvas.toDataURL('image/webp', quality);
      }
      if (dataUrl.length > 640000) {
        canvas.width = Math.round(width * 0.7);
        canvas.height = Math.round(height * 0.7);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        dataUrl = canvas.toDataURL('image/webp', 0.7);
      }
      const estimatedBytes = Math.round((dataUrl.length * 3) / 4);
      resolve({
        dataUrl,
        mimeType: 'image/webp',
        sizeBytes: Math.min(estimatedBytes, 450000),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Invalid image file'));
    };
    img.src = url;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export interface UploadedFileResult {
  url: string;
  fileName: string;
  fileSize: string;
  fileType: string;
}

/**
 * Validates file type and size, uploads to Firebase Storage if enabled,
 * and seamlessly stores validated assets in Firestore `mediaAssets` as fallback
 * so uploads work reliably in every environment.
 */
export async function uploadValidatedAsset(
  file: File,
  purpose: 'cms' | 'resume',
  accept: 'image' | 'pdf' | 'both'
): Promise<UploadedFileResult> {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isPdf = ALLOWED_DOC_TYPES.includes(file.type);

  if (accept === 'image' && !isImage) {
    throw new Error('Only JPEG, PNG, WebP, or SVG image files are allowed.');
  }
  if (accept === 'pdf' && !isPdf) {
    throw new Error('Only PDF documents (.pdf) are allowed.');
  }
  if (accept === 'both' && !isImage && !isPdf) {
    throw new Error('Only JPEG, PNG, WebP, SVG images or PDF documents are allowed.');
  }
  if (isImage && file.size > MAX_IMAGE_RAW_BYTES) {
    throw new Error('Image size must be 5 MB or less.');
  }
  if (isPdf && file.size > MAX_DOC_STORAGE_BYTES) {
    throw new Error('Document size must be 10 MB or less.');
  }

  const safeName = clampStr(file.name.replace(/[^a-zA-Z0-9._-]/g, '_'), 160) || 'upload';

  // Attempt Firebase Storage first with a short timeout
  try {
    const storagePath = `tspl/${purpose}/${Date.now()}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    const uploadPromise = uploadBytes(storageRef, file, { contentType: file.type }).then(() =>
      getDownloadURL(storageRef)
    );
    const timeoutPromise = new Promise<string>((_, reject) =>
      setTimeout(() => reject(new Error('Storage timeout')), 4500)
    );
    const downloadUrl = await Promise.race([uploadPromise, timeoutPromise]);
    return {
      url: downloadUrl,
      fileName: safeName,
      fileSize: formatFileSize(file.size),
      fileType: isPdf ? 'PDF' : file.type.replace('image/', '').toUpperCase(),
    };
  } catch {
    // Fallback to validated Firestore mediaAssets document
    let finalDataUrl = '';
    let finalMime = file.type;
    let finalSize = file.size;

    if (isImage) {
      const compressed = await compressImageToDataUrl(file);
      finalDataUrl = compressed.dataUrl;
      finalMime = compressed.mimeType;
      finalSize = compressed.sizeBytes;
    } else {
      if (file.size > MAX_DOC_FALLBACK_BYTES) {
        throw new Error(
          'PDF exceeds 450 KB fallback limit while Firebase Storage rules are inactive. Please upload a compact PDF under 450 KB or paste an external document URL.'
        );
      }
      finalDataUrl = await readFileAsDataUrl(file);
    }

    if (finalDataUrl.length > 645000) {
      throw new Error('File exceeds maximum allowed inline asset size.');
    }

    const assetId = generateSafeId(purpose === 'resume' ? 'res' : 'asset');
    const path = `mediaAssets/${assetId}`;
    try {
      await setDoc(doc(db, 'mediaAssets', assetId), {
        fileName: safeName,
        mimeType: finalMime,
        sizeBytes: Math.max(1, Math.min(460000, Math.round(finalSize))),
        dataUrl: finalDataUrl,
        purpose,
        uploadedBy: auth.currentUser?.uid || '',
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }

    return {
      url: `asset://${assetId}`,
      fileName: safeName,
      fileSize: formatFileSize(file.size),
      fileType: isPdf ? 'PDF' : finalMime.replace('image/', '').toUpperCase(),
    };
  }
}

export function exportRecordsToCsv(filename: string, headers: string[], rows: (string | number | undefined | null)[][]) {
  const escapeCell = (cell: string | number | undefined | null) => {
    const str = cell == null ? '' : String(cell);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csvContent = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
