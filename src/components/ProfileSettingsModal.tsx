import React, { useState } from 'react';
import { UserProfile } from '../types';
import { X, Crown, User, Phone, Building2, MapPin, Bell, Sun, Moon, Save } from 'lucide-react';

interface Props { profile: UserProfile; theme: 'dark' | 'light'; onSave: (p: UserProfile) => void; onClose: () => void; }

export default function ProfileSettingsModal({ profile, theme, onSave, onClose }: Props) {
  const bg = theme === 'dark' ? 'bg-gray-900/95 border-gray-800/60 backdrop-blur-xl text-gray-100' : 'bg-white/95 border-slate-200/60 backdrop-blur-xl text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const [form, setForm] = useState({ ...profile });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={onClose}>
      <div className={`w-full max-w-lg rounded-2xl border p-6 m-4 shadow-2xl animate-scale-in ${bg}`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full gradient-gold flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Crown size={18} className="text-white" />
            </div>
            <h3 className="text-lg font-black gradient-text">پروفایل من</h3>
          </div>
          <button onClick={onClose} className={`p-2 rounded-xl transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-slate-100'}`}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar preview */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full gradient-gold flex items-center justify-center text-2xl font-black text-white shadow-xl shadow-amber-500/20">
              {form.name.charAt(0)}
            </div>
            <div>
              <p className={`text-sm font-black ${theme === 'dark' ? 'text-gray-200' : 'text-slate-800'}`}>{form.name}</p>
              <p className="text-[10px] text-slate-500">{form.title} در {form.agencyName}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] font-bold flex items-center gap-1.5 mb-1.5"><User size={12} /> نام شما</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/50 ${inputBg}`} />
            </div>
            <div>
              <label className="text-[10px] font-bold flex items-center gap-1.5 mb-1.5"><Crown size={12} /> عنوان شغلی</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/50 ${inputBg}`} />
            </div>
            <div>
              <label className="text-[10px] font-bold flex items-center gap-1.5 mb-1.5"><Phone size={12} /> تلفن تماس</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/50 ${inputBg}`} />
            </div>
            <div>
              <label className="text-[10px] font-bold flex items-center gap-1.5 mb-1.5"><Building2 size={12} /> نام آژانس</label>
              <input value={form.agencyName} onChange={e => setForm({ ...form, agencyName: e.target.value })}
                className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/50 ${inputBg}`} />
            </div>
            <div>
              <label className="text-[10px] font-bold flex items-center gap-1.5 mb-1.5"><Sun size={12} /> تم پیش‌فرض</label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm({ ...form, theme: 'dark' })}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    form.theme === 'dark'
                      ? 'bg-gray-800 text-white border-gray-700 shadow-lg shadow-gray-800/30'
                      : `${inputBg} ${theme === 'dark' ? 'border-gray-700' : 'border-slate-200'}`
                  }`}>
                  <Moon size={14} /> تاریک
                </button>
                <button type="button" onClick={() => setForm({ ...form, theme: 'light' })}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    form.theme === 'light'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20'
                      : `${inputBg} ${theme === 'dark' ? 'border-gray-700' : 'border-slate-200'}`
                  }`}>
                  <Sun size={14} /> روشن
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Bell size={12} className="text-slate-400" />
              <label className="text-[10px] font-bold flex-1">دریافت اعلان‌ها</label>
              <button type="button" onClick={() => setForm({ ...form, notificationsEnabled: !form.notificationsEnabled })}
                className={`w-10 h-5 rounded-full transition-all cursor-pointer ${form.notificationsEnabled ? 'bg-blue-600' : theme === 'dark' ? 'bg-gray-700' : 'bg-slate-300'}`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow transition-all ${form.notificationsEnabled ? 'translate-x-5' : 'translate-x-0.5'} mt-0.5`}></div>
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              theme === 'dark' ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}>انصراف</button>
            <button type="submit" className="flex-[2] px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-l from-amber-500 to-orange-500 text-white hover:opacity-90 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer">
              {saved ? '✅ ذخیره شد!' : <><Save size={14} /> ذخیره تغییرات</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
