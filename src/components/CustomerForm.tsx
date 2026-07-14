import React, { useState, useEffect } from 'react';
import { Customer, CustomerFormData, DealType, PropertyType, CustomerStatus } from '../types';
import { X, AlertTriangle } from 'lucide-react';
import { findDuplicateCustomers } from '../utils/dataStore';
import { toPersianNum } from '../utils/persianCalendar';

interface Props { initial: Customer | null; theme: 'dark' | 'light'; onSave: (data: CustomerFormData) => void; onClose: () => void; }

const INITIAL_FORM: CustomerFormData = {
  name: '', phone: '', secondaryPhone: '', email: '',
  dealType: DealType.Sale, propertyType: PropertyType.Apartment,
  minArea: '', maxArea: '', minBedrooms: 1, maxBedrooms: '',
  minYearBuilt: '', maxFloor: '',
  neighborhoods: [], maxBudget: '', minBudget: '',
  maxDeposit: '', maxRent: '', status: CustomerStatus.Active,
  requiredFeatures: [],
  notes: '',
};

export default function CustomerForm({ initial, theme, onSave, onClose }: Props) {
  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-slate-200 text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const [form, setForm] = useState<CustomerFormData>(initial ? { ...INITIAL_FORM, ...initial } : { ...INITIAL_FORM });
  const [duplicates, setDuplicates] = useState<Customer[]>([]);
  const [hoodInput, setHoodInput] = useState('');

  // Duplicate detection
  useEffect(() => {
    if (initial || !form.name) { setDuplicates([]); return; }
    const timer = setTimeout(() => {
      setDuplicates(findDuplicateCustomers({ name: form.name, phone: form.phone }));
    }, 500);
    return () => clearTimeout(timer);
  }, [form.name, form.phone, initial]);

  const handleChange = (key: string, value: any) => setForm({ ...form, [key]: value });

  const addNeighborhood = () => {
    if (hoodInput.trim() && !form.neighborhoods.includes(hoodInput.trim())) {
      handleChange('neighborhoods', [...form.neighborhoods, hoodInput.trim()]);
      setHoodInput('');
    }
  };
  const removeHood = (h: string) => handleChange('neighborhoods', form.neighborhoods.filter((x: string) => x !== h));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = { ...form };
    if (data.minArea) data.minArea = Number(data.minArea);
    if (data.maxArea) data.maxArea = Number(data.maxArea);
    data.minBedrooms = Number(data.minBedrooms);
    if (data.maxBedrooms) data.maxBedrooms = Number(data.maxBedrooms);
    if (data.maxBudget) data.maxBudget = Number(data.maxBudget);
    if (data.minBudget) data.minBudget = Number(data.minBudget);
    if (data.maxDeposit) data.maxDeposit = Number(data.maxDeposit);
    if (data.maxRent) data.maxRent = Number(data.maxRent);
    if (initial?.id) data.id = initial.id;
    onSave(data);
  };

  const fmtPrice = (val: string | number): string => {
    const n = Number(val);
    if (!n) return '';
    const b = Math.floor(n / 1_000_000_000);
    const m = Math.floor((n % 1_000_000_000) / 1_000_000);
    let parts: string[] = [];
    if (b > 0) parts.push(`${b} میلیارد`);
    if (m > 0) parts.push(`${m} میلیون`);
    if (parts.length === 0) return toPersianNum(n) + ' تومان';
    return parts.join(' و ') + ' تومان';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className={`w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border p-6 m-4 ${bg}`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">{initial ? 'ویرایش متقاضی' : 'متقاضی جدید'}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold block mb-1">نام و نام خانوادگی</label><input value={form.name} onChange={e => handleChange('name', e.target.value)} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">تلفن</label><input value={form.phone} onChange={e => handleChange('phone', e.target.value)} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">تلفن دوم</label><input value={form.secondaryPhone} onChange={e => handleChange('secondaryPhone', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">ایمیل</label><input type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
          </div>

          {/* Duplicate Warning */}
          {duplicates.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-700 dark:text-amber-400">⚠️ متقاضی مشابه پیدا شد!</p>
                <div className="mt-1 space-y-1">
                  {duplicates.slice(0, 3).map(d => (
                    <p key={d.id} className="text-[10px] text-amber-600 dark:text-amber-300">{d.name} — {d.phone} — {d.neighborhoods.join('، ')}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold block mb-1">نوع معامله</label>
              <select value={form.dealType} onChange={e => handleChange('dealType', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                <option value="SALE">خرید</option><option value="RENT">رهن و اجاره</option>
              </select>
            </div>
            <div><label className="text-xs font-bold block mb-1">نوع ملک مورد نظر</label>
              <select value={form.propertyType} onChange={e => handleChange('propertyType', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                <option value="APARTMENT">آپارتمان</option><option value="VILLA">ویلایی</option><option value="LAND">زمین</option><option value="COMMERCIAL">تجاری</option><option value="INDUSTRIAL">صنعتی</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div><label className="text-xs font-bold block mb-1">حداقل متراژ</label><input type="number" value={form.minArea} onChange={e => handleChange('minArea', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">حداکثر متراژ</label><input type="number" value={form.maxArea} onChange={e => handleChange('maxArea', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">حداقل خواب</label><input type="number" min={0} value={form.minBedrooms} onChange={e => handleChange('minBedrooms', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">حداکثر خواب</label><input type="number" value={form.maxBedrooms} onChange={e => handleChange('maxBedrooms', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">حداقل سال ساخت</label><input type="number" value={form.minYearBuilt} onChange={e => handleChange('minYearBuilt', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold block mb-1">حداکثر طبقه (برای آپارتمان)</label><input type="number" value={form.maxFloor} onChange={e => handleChange('maxFloor', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
          </div>

          {/* امکانات مورد نیاز */}

          {/* Budget */}
          <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-slate-200 bg-slate-50'}`}>
            <p className="text-xs font-bold mb-3">💰 محدوده بودجه</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {form.dealType === 'SALE' ? (
                <>
                  <div>
                    <label className="text-xs block mb-1">حداقل بودجه (تومان)</label>
                    <input type="number" value={form.minBudget} onChange={e => handleChange('minBudget', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.minBudget && Number(form.minBudget) > 0 && <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.minBudget)}</p>}
                  </div>
                  <div>
                    <label className="text-xs block mb-1">حداکثر بودجه (تومان)</label>
                    <input type="number" value={form.maxBudget} onChange={e => handleChange('maxBudget', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.maxBudget && Number(form.maxBudget) > 0 && <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.maxBudget)}</p>}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs block mb-1">حداکثر ودیعه (تومان)</label>
                    <input type="number" value={form.maxDeposit} onChange={e => handleChange('maxDeposit', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.maxDeposit && Number(form.maxDeposit) > 0 && <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.maxDeposit)}</p>}
                  </div>
                  <div>
                    <label className="text-xs block mb-1">حداکثر اجاره (تومان)</label>
                    <input type="number" value={form.maxRent} onChange={e => handleChange('maxRent', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.maxRent && Number(form.maxRent) > 0 && <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.maxRent)}</p>}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* امکانات مورد نیاز */}
          <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-slate-200 bg-slate-50'}`}>
            <p className="text-xs font-bold mb-3">⭐ امکانات مورد نیاز</p>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              {['PARKING', 'ELEVATOR', 'WAREHOUSE', 'BALCONY', 'POOL', 'AIR_CONDITION', 'BUILT_IN', 'FULL_KITCHEN', 'INTERCOM', 'SECURITY', 'ROOF_GARDEN'].map(f => (
                <button key={f} type="button" onClick={() => {
                  const list = form.requiredFeatures || [];
                  handleChange('requiredFeatures', list.includes(f) ? list.filter((x: string) => x !== f) : [...list, f]);
                }} className={`px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                  (form.requiredFeatures || []).includes(f)
                    ? 'bg-amber-500 text-white border-amber-500 shadow-lg'
                    : theme === 'dark' ? 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}>
                  {f === 'PARKING' ? 'پارکینگ' : f === 'ELEVATOR' ? 'آسانسور' : f === 'WAREHOUSE' ? 'انباری' : f === 'BALCONY' ? 'بالکن' : f === 'POOL' ? 'استخر' : f === 'AIR_CONDITION' ? 'کولر' : f === 'BUILT_IN' ? 'درب کابینت' : f === 'FULL_KITCHEN' ? 'آشپزخانه کامل' : f === 'INTERCOM' ? 'آیفون تصویری' : f === 'SECURITY' ? 'حفاظتی' : f === 'ROOF_GARDEN' ? 'بام باغ' : f}
                </button>
              ))}
              {(!form.requiredFeatures || form.requiredFeatures.length === 0) && <span className={`text-[9px] ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>هیچکدام انتخاب نشده</span>}
            </div>
          </div>

          {/* Neighborhoods */}
          <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-slate-200 bg-slate-50'}`}>
            <p className="text-xs font-bold mb-3">📍 محله‌های مورد نظر</p>
            <div className="flex flex-wrap gap-2 items-center mb-2">
              {form.neighborhoods.map((h: string) => (
                <span key={h} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-100 text-blue-700 text-[10px] font-bold">
                  {h}
                  <button type="button" onClick={() => removeHood(h)} className="hover:text-blue-900 cursor-pointer">✕</button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={hoodInput} onChange={e => setHoodInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addNeighborhood())} placeholder="نام محله..." className={`flex-1 px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
              <button type="button" onClick={addNeighborhood} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 cursor-pointer">+</button>
            </div>
          </div>

          <div><label className="text-xs font-bold block mb-1">یادداشت</label><textarea value={form.notes} onChange={e => handleChange('notes', e.target.value)} rows={3} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none resize-none ${inputBg}`} /></div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${theme === 'dark' ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>انصراف</button>
            <button type="submit" className="px-6 py-2 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600 transition-all cursor-pointer">
              {initial ? 'ویرایش متقاضی' : 'افزودن متقاضی'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
