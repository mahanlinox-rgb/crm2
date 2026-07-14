import React, { useState } from 'react';
import { Property, PropertyDocument } from '../types';
import { loadDocuments, saveDocuments, generateId } from '../utils/dataStore';
import { X, Upload, FileText, Image, Map as MapIcon, File, Trash2, Download, Eye } from 'lucide-react';

interface Props {
  property: Property;
  theme: 'dark' | 'light';
  onClose: () => void;
}

const DOC_TYPES = [
  { value: 'DEED', label: 'سند مالکیت', icon: <FileText size={14} /> },
  { value: 'CONTRACT', label: 'قرارداد', icon: <FileText size={14} /> },
  { value: 'PHOTO', label: 'عکس ملک', icon: <Image size={14} /> },
  { value: 'MAP', label: 'نقشه', icon: <MapIcon size={14} /> },
  { value: 'OTHER', label: 'سایر', icon: <File size={14} /> },
];

export default function DocumentManager({ property, theme, onClose }: Props) {
  const [docs, setDocs] = useState<PropertyDocument[]>(loadDocuments().filter(d => d.propertyId === property.id));
  const [previewDoc, setPreviewDoc] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const bg = theme === 'dark' ? 'bg-gray-900/95 border-gray-800/60 backdrop-blur-xl text-gray-100' : 'bg-white/95 border-slate-200/60 backdrop-blur-xl text-slate-800';
  const cardBg = theme === 'dark' ? 'bg-gray-800/50 border-gray-800/60' : 'bg-slate-50 border-slate-200/60';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const allDocs = loadDocuments();
      const newDoc: PropertyDocument = {
        id: generateId('doc'),
        propertyId: property.id,
        type: 'PHOTO',
        title: file.name,
        data: reader.result as string,
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
      };
      const updated = [newDoc, ...allDocs];
      saveDocuments(updated);
      setDocs([newDoc, ...docs]);
      setUploading(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const deleteDoc = (id: string) => {
    const allDocs = loadDocuments();
    const updated = allDocs.filter(d => d.id !== id);
    saveDocuments(updated);
    setDocs(docs.filter(d => d.id !== id));
  };

  const formatSize = (bytes: number) => bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={onClose}>
      <div className={`w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border p-6 m-4 shadow-2xl animate-scale-in ${bg}`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-lg font-black">مدیریت اسناد</h3>
              <p className="text-[10px] text-slate-500">{property.title} - {property.neighborhood}</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-slate-100'}`}><X size={20} /></button>
        </div>

        {/* Upload */}
        <label className={`flex items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-all hover:border-amber-500 ${theme === 'dark' ? 'border-gray-700 hover:bg-gray-800/50' : 'border-slate-200 hover:bg-slate-50'}`}>
          <Upload size={20} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500">{uploading ? 'در حال آپلود...' : 'برای آپلود سند کلیک کنید'}</span>
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={handleFileUpload} className="hidden" />
        </label>

        {/* List */}
        <div className="space-y-2 mt-4">
          {docs.map(doc => (
            <div key={doc.id} className={`flex items-center justify-between p-3 rounded-xl border ${cardBg}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] ${
                  doc.type === 'DEED' ? 'bg-red-100 text-red-700' :
                  doc.type === 'CONTRACT' ? 'bg-blue-100 text-blue-700' :
                  doc.type === 'PHOTO' ? 'bg-green-100 text-green-700' :
                  doc.type === 'MAP' ? 'bg-purple-100 text-purple-700' :
                  'bg-slate-100 text-slate-700'
                }`}>
                  {DOC_TYPES.find(t => t.value === doc.type)?.icon || <File size={14} />}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{doc.title}</p>
                  <p className="text-[9px] text-slate-500">{formatSize(doc.fileSize)} • {new Date(doc.uploadedAt).toLocaleDateString('fa-IR')}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {doc.data.startsWith('data:image') && (
                  <button onClick={() => setPreviewDoc(previewDoc === doc.id ? null : doc.id)} className={`p-1.5 rounded-lg transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-slate-200'}`}>
                    <Eye size={14} className="text-slate-400" />
                  </button>
                )}
                <a href={doc.data} download={doc.fileName} className={`p-1.5 rounded-lg transition-all ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-slate-200'}`}>
                  <Download size={14} className="text-slate-400" />
                </a>
                <button onClick={() => deleteDoc(doc.id)} className={`p-1.5 rounded-lg transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-slate-200'}`}>
                  <Trash2 size={14} className="text-red-500" />
                </button>
              </div>
            </div>
          ))}
          {docs.length === 0 && (
            <div className={`text-center py-8 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
              <FileText size={32} className="mx-auto mb-2 opacity-30" />
              <p className="text-xs font-bold">هنوز سندی آپلود نشده</p>
            </div>
          )}
        </div>

        {/* Preview */}
        {previewDoc && (() => {
          const doc = docs.find(d => d.id === previewDoc);
          if (!doc || !doc.data.startsWith('data:image')) return null;
          return (
            <div className="mt-4 rounded-xl overflow-hidden border">
              <img src={doc.data} alt={doc.title} className="w-full h-auto max-h-64 object-contain" />
            </div>
          );
        })()}
      </div>
    </div>
  );
}
