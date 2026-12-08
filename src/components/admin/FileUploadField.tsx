import React, { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { uploadValidatedAsset } from '../../lib/validation';

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string, meta?: { fileName: string; fileSize: string; fileType: string }) => void;
  accept: 'image' | 'pdf' | 'both';
  placeholder?: string;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  value,
  onChange,
  accept,
  placeholder = 'https://... or upload file',
}) => {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const acceptAttr =
    accept === 'image'
      ? 'image/jpeg,image/png,image/webp,image/svg+xml'
      : accept === 'pdf'
        ? 'application/pdf,.pdf'
        : 'image/jpeg,image/png,image/webp,image/svg+xml,application/pdf,.pdf';

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setUploading(true);
    try {
      const res = await uploadValidatedAsset(file, 'cms', accept);
      onChange(res.url, {
        fileName: res.fileName,
        fileSize: res.fileSize,
        fileType: res.fileType,
      });
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'File upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0B2A4A]"
        />
        <label className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-semibold text-[#0B2A4A] rounded-md cursor-pointer whitespace-nowrap shrink-0">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 text-[#F28C28]" />}
          <span>{uploading ? 'Uploading...' : accept === 'pdf' ? 'Upload PDF' : 'Upload File'}</span>
          <input type="file" accept={acceptAttr} onChange={handleFile} className="hidden" />
        </label>
      </div>
      {err && <p className="text-xs text-red-700">{err}</p>}
    </div>
  );
};
