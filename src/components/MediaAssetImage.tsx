import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Building2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

const assetCache = new Map<string, string>();

export async function resolveAssetUrl(rawUrl?: string): Promise<string> {
  if (!rawUrl) return '';
  if (!rawUrl.startsWith('asset://')) return rawUrl;
  const assetId = rawUrl.replace('asset://', '');
  if (assetCache.has(assetId)) {
    return assetCache.get(assetId) || '';
  }
  const path = `mediaAssets/${assetId}`;
  try {
    const snap = await getDoc(doc(db, 'mediaAssets', assetId));
    if (snap.exists()) {
      const dataUrl = String(snap.data().dataUrl || '');
      assetCache.set(assetId, dataUrl);
      return dataUrl;
    }
    return '';
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export function buildSimplePdfBlob(title: string, lines: string[]): Blob {
  const escapePdf = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const textCommands = [
    'BT',
    '/F1 16 Tf',
    '50 760 Td',
    `(${escapePdf(title)}) Tj`,
    '/F1 10 Tf',
    '0 -24 Td',
    `(TSPL Manufacturing Engineering Documentation) Tj`,
    '0 -18 Td',
  ];
  for (const line of lines.slice(0, 32)) {
    textCommands.push(`(${escapePdf(line.slice(0, 92))}) Tj`);
    textCommands.push('0 -15 Td');
  }
  textCommands.push('ET');
  const stream = textCommands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

export async function triggerDocumentDownload(fileUrl: string, fileName: string, title?: string, description?: string) {
  if (fileUrl.startsWith('demo-pdf://')) {
    const blob = buildSimplePdfBlob(title || fileName, [
      `Document: ${fileName}`,
      `Company: TSPL — Precision Sheet Metal, Industrial Doors & Cleanroom Solutions`,
      '',
      ...(description ? description.match(/.{1,86}(\s|$)/g) || [description] : ['Technical specification & compliance dossier.']),
      '',
      'Contact Engineering Sales: sales@tspl-manufacturing.com',
      'ISO 9001:2015 | ISO 14001 | CE & UL Certified Facility',
    ]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  const resolved = await resolveAssetUrl(fileUrl);
  if (!resolved) {
    throw new Error('Document file could not be resolved.');
  }
  const a = document.createElement('a');
  a.href = resolved;
  a.download = fileName || 'tspl-document';
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

interface MediaAssetImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const MediaAssetImage: React.FC<MediaAssetImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>(src && !src.startsWith('asset://') ? src : '');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    setFailed(false);
    if (!src) {
      setResolvedUrl('');
      return;
    }
    if (!src.startsWith('asset://')) {
      setResolvedUrl(src);
      return;
    }
    resolveAssetUrl(src)
      .then((url) => {
        if (mounted) {
          setResolvedUrl(url);
          if (!url) setFailed(true);
        }
      })
      .catch(() => {
        if (mounted) setFailed(true);
      });
    return () => {
      mounted = false;
    };
  }, [src]);

  if (!resolvedUrl || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B2A4A] via-[#133b66] to-slate-800 text-white/90 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#F28C28] mb-2 opacity-90" />
        <span className="text-xs font-medium tracking-wide text-slate-200 line-clamp-2 max-w-[220px]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
