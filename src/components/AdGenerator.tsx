import React, { useState } from 'react';
import { Property, DealType } from '../types';
import { generateAdText } from '../utils/dataStore';
import { X, Copy, Check, Share2, MessageSquare, Send, Sparkles } from 'lucide-react';

interface Props {
  property: Property;
  theme: 'dark' | 'light';
  onClose: () => void;
}

export default function AdGenerator({ property, theme, onClose }: Props) {
  const [adText] = useState(() => generateAdText(property));
  const [copied, setCopied] = useState(false);

  const bg = theme === 'dark' ? 'bg-gray-900/95 border-gray-800/60 backdrop-blur-xl text-gray-100' : 'bg-white/95 border-slate-200/60 backdrop-blur-xl text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(adText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = adText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(adText)}`;
    window.open(url, '_blank');
  };

  const handleTelegram = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent('')}&text=${encodeURIComponent(adText)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={onClose}>
      <div className={`w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border p-6 m-4 shadow-2xl animate-scale-in ${bg}`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
              <Sparkles size={18} className="text-white" />
            </div>
            <h3 className="text-lg font-black gradient-text-gold">آگهی فروش</h3>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-slate-100'}`}><X size={20} /></button>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <MessageSquare size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500">متن آماده انتشار در تلگرام / واتساپ</span>
        </div>

        <div className={`rounded-xl border p-4 mb-4 text-xs leading-relaxed whitespace-pre-line font-mono ${inputBg}`} dir="ltr" style={{ direction: 'ltr', textAlign: 'left' }}>
          {adText}
        </div>

        <div className="flex gap-3">
          <button onClick={handleCopy} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold bg-gradient-to-l from-blue-600 to-blue-500 text-white hover:opacity-90 transition-all shadow-lg cursor-pointer">
            {copied ? <><Check size={14} /> کپی شد!</> : <><Copy size={14} /> کپی متن</>}
          </button>
          <button onClick={handleTelegram} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold bg-gradient-to-l from-sky-500 to-blue-500 text-white hover:opacity-90 transition-all shadow-lg cursor-pointer">
            <Send size={14} /> ارسال در تلگرام
          </button>
          <button onClick={handleWhatsApp} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold bg-gradient-to-l from-green-600 to-emerald-500 text-white hover:opacity-90 transition-all shadow-lg cursor-pointer">
            <Send size={14} /> واتساپ
          </button>
        </div>
      </div>
    </div>
  );
}
