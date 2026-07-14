import React, { useState } from 'react';
import { Property, Customer, UserProfile } from '../types';
import { Database, Upload, Download, RefreshCw, Trash2, Shield, AlertTriangle, User, Crown } from 'lucide-react';

interface Props { properties: Property[]; customers: Customer[]; theme: 'dark' | 'light'; userProfile: UserProfile; onSaveUserProfile: (p: UserProfile) => void; onResetToSample: () => void; onImport: (props: Property[], custs: Customer[]) => void; }

export default function BackupSettingsView({ properties, customers, theme, userProfile, onSaveUserProfile, onResetToSample, onImport }: Props) {
  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-slate-200 text-slate-800';
  const cardBg = theme === 'dark' ? 'bg-gray-800/50 border-gray-800' : 'bg-slate-50 border-slate-200';
  const [importStatus, setImportStatus] = useState('');

  const handleExport = () => {
    const data = JSON.stringify({ properties, customers, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm2-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setImportStatus('✅ پشتیبان با موفقیت دانلود شد');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (data.properties && data.customers) {
            onImport(data.properties, data.customers);
            setImportStatus('✅ داده‌ها با موفقیت بازیابی شدند');
          } else {
            setImportStatus('❌ فرمت فایل نامعتبر است');
          }
        } catch {
          setImportStatus('❌ خطا در خواندن فایل');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const stats = [
    { label: 'کل املاک', value: properties.length, color: 'text-blue-600' },
    { label: 'کل متقاضیان', value: customers.length, color: 'text-amber-600' },
    { label: 'آخرین بروزرسانی', value: new Date().toLocaleDateString('fa-IR'), color: 'text-green-600' },
  ];

  return (
    <div>
      <h2 className={`text-lg font-black mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>⚙️ تنظیمات و پشتیبان‌گیری</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Stats */}
        <div className={`rounded-xl border p-6 ${bg}`}>
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2"><Database size={16} /> وضعیت دیتابیس</h3>
          <div className="space-y-3">
            {stats.map((s, i) => (
              <div key={i} className={`flex items-center justify-between p-3 rounded-xl ${cardBg}`}>
                <span className="text-xs">{s.label}</span>
                <span className={`text-lg font-black ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className={`rounded-xl border p-6 ${bg}`}>
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2"><Shield size={16} /> عملیات پشتیبان‌گیری</h3>
          <div className="space-y-3">
            <button onClick={handleExport} className="w-full flex items-center justify-between p-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-500/10 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <Download size={18} className="text-blue-600" />
                <div className="text-right">
                  <p className="text-xs font-bold text-blue-700 dark:text-blue-400">دانلود پشتیبان</p>
                  <p className="text-[10px] text-blue-500">همه اطلاعات به صورت JSON</p>
                </div>
              </div>
              <span className="text-xs text-blue-600">📥</span>
            </button>

            <button onClick={handleImport} className="w-full flex items-center justify-between p-4 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-500/10 hover:bg-green-100 dark:hover:bg-green-500/20 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <Upload size={18} className="text-green-600" />
                <div className="text-right">
                  <p className="text-xs font-bold text-green-700 dark:text-green-400">بازیابی از پشتیبان</p>
                  <p className="text-[10px] text-green-500">فایل JSON را انتخاب کنید</p>
                </div>
              </div>
              <span className="text-xs text-green-600">📤</span>
            </button>

            <button onClick={onResetToSample} className="w-full flex items-center justify-between p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <RefreshCw size={18} className="text-amber-600" />
                <div className="text-right">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400">بازیابی داده‌های پیش‌فرض</p>
                  <p className="text-[10px] text-amber-500">جایگزینی با نمونه داده</p>
                </div>
              </div>
              <span className="text-xs text-amber-600">🔄</span>
            </button>

            <button onClick={() => { if (confirm('⚠️ همه داده‌ها پاک خواهند شد. ادامه می‌دهید؟')) { onImport([], []); }}}
              className="w-full flex items-center justify-between p-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <Trash2 size={18} className="text-red-600" />
                <div className="text-right">
                  <p className="text-xs font-bold text-red-700 dark:text-red-400">پاک کردن همه داده‌ها</p>
                  <p className="text-[10px] text-red-500">غیرقابل بازگشت</p>
                </div>
              </div>
              <span className="text-xs text-red-600">🗑️</span>
            </button>
          </div>
        </div>
      </div>

      {/* Import Status */}
      {importStatus && (
        <div className={`mt-4 p-4 rounded-xl border text-sm font-bold animate-fade-in ${importStatus.includes('✅') ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {importStatus}
        </div>
      )}

      {/* About */}
      <div className={`mt-4 rounded-xl border p-6 ${bg}`}>
        <h3 className="text-sm font-bold mb-4 flex items-center gap-2"><AlertTriangle size={16} /> درباره CRM2</h3>
        <div className="text-xs space-y-2">
          <p><span className="font-bold">نسخه:</span> ۲.۰.۰</p>
          <p><span className="font-bold">ساخته شده برای:</span> ماهانه — مهندسی عمران، دانشگاه آزاد قائمشهر</p>
          <p><span className="font-bold">تکنولوژی:</span> React 19 + TypeScript + Vite 6 + Tailwind CSS 4 + Express</p>
          <p><span className="font-bold">ویژگی‌های جدید:</span> نمودارهای تحلیلی، تم تاریک/روشن، تقویم بازدید، محاسبه وام و کمیسیون، تطبیق هوشمند پیشرفته، خروجی CSV</p>
          <p className={`mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>داده‌ها در localStorage مرورگر ذخیره می‌شوند. برای پشتیبان‌گیری از دکمه دانلود استفاده کنید.</p>
        </div>
      </div>
    </div>
  );
}
