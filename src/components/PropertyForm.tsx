import React, { useState, useEffect } from 'react';
import { Property, PropertyFormData, DealType, PropertyType, DocumentType, PropertyStatus } from '../types';
import { X, AlertTriangle } from 'lucide-react';
import { findDuplicateProperties } from '../utils/dataStore';
import { toPersianNum } from '../utils/persianCalendar';

interface Props {
  initial: Property | null;
  theme: 'dark' | 'light';
  onSave: (data: PropertyFormData) => void;
  onClose: () => void;
  existingProperties?: Property[];
}

const FEATURES_LIST = ['PARKING', 'ELEVATOR', 'WAREHOUSE', 'BALCONY', 'POOL', 'SAUNA', 'JACUZZI', 'SECURITY', 'ROOF_GARDEN', 'GYM', 'PLAYGROUND', 'VISITOR_PARKING', 'CENTRAL_COOLING', 'CENTRAL_HEATING', 'SMART_SYSTEM', 'DOORBELL_CAMERA'];

const INITIAL_FORM: PropertyFormData = {
  code: '', title: '', ownerName: '', ownerPhone: '', dealType: DealType.Sale,
  propertyType: PropertyType.Apartment, neighborhood: '', address: '', area: '',
  areaUnit: 'متر مربع', bedrooms: 1, documentType: DocumentType.SinglePage,
  status: PropertyStatus.Available, price: '', deposit: '', monthlyRent: '', pricePerM2: '', depositPerM2: '', rentPerM2: '',
  features: [], parking: false, elevator: false, warehouse: false, balcony: false,
  yearBuilt: '', description: '',
};

export default function PropertyForm({ initial, theme, onSave, onClose, existingProperties = [] }: Props) {
  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-slate-200 text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const [form, setForm] = useState<PropertyFormData>(initial ? { ...INITIAL_FORM, ...initial } : { ...INITIAL_FORM });
  const [duplicates, setDuplicates] = useState<Property[]>([]);
  const [lastEdited, setLastEdited] = useState<'price' | 'deposit' | 'monthlyRent' | 'pricePerM2' | 'depositPerM2' | 'rentPerM2'>('price');

  // Compute pricePerM2 when price or area changes (if price was last edited)
  useEffect(() => {
    const areaNum = Number(form.area) || 0;
    if (!areaNum) return;
    if (lastEdited === 'price' && form.price) {
      const computed = Math.round(Number(form.price) / areaNum);
      if (computed > 0) setForm(f => ({ ...f, pricePerM2: computed })); else setForm(f => ({ ...f, pricePerM2: '' }));
    } else if (lastEdited === 'pricePerM2' && form.pricePerM2) {
      const computed = Math.round(Number(form.pricePerM2) * areaNum);
      if (computed > 0) setForm(f => ({ ...f, price: computed })); else setForm(f => ({ ...f, price: '' }));
    }
  }, [form.price, form.pricePerM2, form.area]);

  // Same for rent fields
  useEffect(() => {
    const areaNum = Number(form.area) || 0;
    if (!areaNum) return;
    if (lastEdited === 'deposit' && form.deposit) {
      const computed = Math.round(Number(form.deposit) / areaNum);
      if (computed > 0) setForm(f => ({ ...f, depositPerM2: computed })); else setForm(f => ({ ...f, depositPerM2: '' }));
    } else if (lastEdited === 'depositPerM2' && form.depositPerM2) {
      const computed = Math.round(Number(form.depositPerM2) * areaNum);
      if (computed > 0) setForm(f => ({ ...f, deposit: computed })); else setForm(f => ({ ...f, deposit: '' }));
    }
  }, [form.deposit, form.depositPerM2, form.area]);

  useEffect(() => {
    const areaNum = Number(form.area) || 0;
    if (!areaNum) return;
    if (lastEdited === 'monthlyRent' && form.monthlyRent) {
      const computed = Math.round(Number(form.monthlyRent) / areaNum);
      if (computed > 0) setForm(f => ({ ...f, rentPerM2: computed })); else setForm(f => ({ ...f, rentPerM2: '' }));
    } else if (lastEdited === 'rentPerM2' && form.rentPerM2) {
      const computed = Math.round(Number(form.rentPerM2) * areaNum);
      if (computed > 0) setForm(f => ({ ...f, monthlyRent: computed })); else setForm(f => ({ ...f, monthlyRent: '' }));
    }
  }, [form.monthlyRent, form.rentPerM2, form.area]);

  // Auto-generate property code for new properties
  useEffect(() => {
    if (initial) return; // editing existing property
    if (form.code) return; // already has a code
    if (existingProperties.length === 0) return; // no properties yet

    // Find the highest numeric code among existing properties
    let maxNum = 0;
    for (const p of existingProperties) {
      const match = p.code?.toString().match(/(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
    const next = (maxNum + 1).toString().padStart(3, '0');
    setForm(prev => ({ ...prev, code: next }));
  }, [initial, existingProperties]);

  // Duplicate detection
  useEffect(() => {
    if (initial || !form.title || !form.ownerName) { setDuplicates([]); return; }
    const timer = setTimeout(() => {
      setDuplicates(findDuplicateProperties({
        title: form.title,
        ownerName: form.ownerName,
        ownerPhone: form.ownerPhone,
        neighborhood: form.neighborhood,
        area: Number(form.area) || 0,
      }));
    }, 500);
    return () => clearTimeout(timer);
  }, [form.title, form.ownerName, form.ownerPhone, form.neighborhood, form.area, initial]);

  const handleChange = (key: string, value: any) => setForm({ ...form, [key]: value });

  const toggleFeature = (f: string) => {
    setForm({ ...form, features: form.features.includes(f) ? form.features.filter((x: string) => x !== f) : [...form.features, f] });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = { ...form };
    if (data.price) data.price = Number(data.price);
    if (data.deposit) data.deposit = Number(data.deposit);
    if (data.monthlyRent) data.monthlyRent = Number(data.monthlyRent);
    data.area = Number(data.area);
    data.bedrooms = Number(data.bedrooms);
    if (data.yearBuilt) data.yearBuilt = Number(data.yearBuilt);
    if (initial?.id) data.id = initial.id;
    onSave(data);
  };

  const fmtPrice = (val: string | number): string => {
    const n = Number(val);
    if (!n) return '';
    const b = Math.floor(n / 1_000_000_000);
    const m = Math.floor((n % 1_000_000_000) / 1_000_000);
    const t = Math.floor((n % 1_000_000) / 1_000);
    let parts: string[] = [];
    if (b > 0) parts.push(`${b} میلیارد`);
    if (m > 0) parts.push(`${m} میلیون`);
    if (t > 0) parts.push(`${t} هزار`);
    if (parts.length === 0 && n > 0) parts.push(toPersianNum(n));
    return parts.join(' و ') + ' تومان';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className={`w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border p-6 m-4 ${bg}`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">{initial ? 'ویرایش ملک' : 'ملک جدید'}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="text-xs font-bold block mb-1">کد فایل</label><input value={form.code} onChange={e => handleChange('code', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div className="md:col-span-2"><label className="text-xs font-bold block mb-1">عنوان ملک</label><input value={form.title} onChange={e => handleChange('title', e.target.value)} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="text-xs font-bold block mb-1">نوع معامله</label>
              <select value={form.dealType} onChange={e => handleChange('dealType', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                <option value="SALE">فروش</option><option value="RENT">رهن و اجاره</option>
              </select>
            </div>
            <div><label className="text-xs font-bold block mb-1">نوع ملک</label>
              <select value={form.propertyType} onChange={e => handleChange('propertyType', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                <option value="APARTMENT">آپارتمان</option><option value="VILLA">ویلایی</option><option value="LAND">زمین</option><option value="COMMERCIAL">تجاری</option><option value="INDUSTRIAL">صنعتی</option>
              </select>
            </div>
            <div><label className="text-xs font-bold block mb-1">وضعیت</label>
              <select value={form.status} onChange={e => handleChange('status', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                <option value="AVAILABLE">موجود</option><option value="PENDING">در انتظار</option><option value="SOLD">فروخته</option><option value="RENTED">اجاره رفته</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold block mb-1">محله / منطقه</label><input value={form.neighborhood} onChange={e => handleChange('neighborhood', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">آدرس</label><input value={form.address} onChange={e => handleChange('address', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div><label className="text-xs font-bold block mb-1">متراژ (m²)</label><input type="number" value={form.area} onChange={e => handleChange('area', e.target.value)} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">اتاق خواب</label><input type="number" min={0} value={form.bedrooms} onChange={e => handleChange('bedrooms', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">سال ساخت</label><input type="number" value={form.yearBuilt} onChange={e => handleChange('yearBuilt', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">سند</label>
              <select value={form.documentType} onChange={e => handleChange('documentType', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                <option value="SINGLE_PAGE">تک برگ</option><option value="AGREEMENT">قولنامه‌ای</option><option value="ENDOWMENT">اوقافی</option><option value="SHARED">مشاع</option><option value="NONE">بدون سند</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="text-xs font-bold block mb-1">نام مالک</label><input value={form.ownerName} onChange={e => handleChange('ownerName', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
            <div><label className="text-xs font-bold block mb-1">تلفن مالک</label><input value={form.ownerPhone} onChange={e => handleChange('ownerPhone', e.target.value)} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
          </div>

          {/* Duplicate Warning */}
          {duplicates.length > 0 && (
            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-700 dark:text-amber-400">⚠️ ملک مشابه پیدا شد!</p>
                <div className="mt-1 space-y-1">
                  {duplicates.slice(0, 3).map(d => (
                    <p key={d.id} className="text-[10px] text-amber-600 dark:text-amber-300">{d.title} — {d.neighborhood} ({d.area}m²) — {d.ownerPhone}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Price Section */}
          <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-slate-200 bg-slate-50'}`}>
            <p className="text-xs font-bold mb-3">💰 قیمت‌گذاری</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {form.dealType === 'SALE' ? (
                <>
                  <div>
                    <label className="text-xs block mb-1">قیمت فروش (تومان)</label>
                    <input type="number" value={form.price} onFocus={() => setLastEdited('price')} onChange={e => { setLastEdited('price'); handleChange('price', e.target.value); }} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.price && Number(form.price) > 0 && (
                      <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.price)}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs block mb-1">قیمت هر متر مربع (تومان)</label>
                    <input type="number" value={form.pricePerM2} onFocus={() => setLastEdited('pricePerM2')} onChange={e => { setLastEdited('pricePerM2'); handleChange('pricePerM2', e.target.value); }} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} placeholder={form.area && Number(form.area) > 0 ? Number(form.price || 0) / Number(form.area) > 0 ? fmtPrice(Number(form.price) / Number(form.area)) : '' : ''} />
                    {form.pricePerM2 && Number(form.pricePerM2) > 0 && (
                      <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.pricePerM2)} /m²</p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-xs block mb-1">ودیعه / رهن (تومان)</label>
                    <input type="number" value={form.deposit} onFocus={() => setLastEdited('deposit')} onChange={e => { setLastEdited('deposit'); handleChange('deposit', e.target.value); }} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.deposit && Number(form.deposit) > 0 && (
                      <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.deposit)}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs block mb-1">ودیعه هر متر مربع (تومان)</label>
                    <input type="number" value={form.depositPerM2} onFocus={() => setLastEdited('depositPerM2')} onChange={e => { setLastEdited('depositPerM2'); handleChange('depositPerM2', e.target.value); }} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.depositPerM2 && Number(form.depositPerM2) > 0 && (
                      <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.depositPerM2)} /m²</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs block mb-1">اجاره ماهیانه (تومان)</label>
                    <input type="number" value={form.monthlyRent} onFocus={() => setLastEdited('monthlyRent')} onChange={e => { setLastEdited('monthlyRent'); handleChange('monthlyRent', e.target.value); }} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.monthlyRent && Number(form.monthlyRent) > 0 && (
                      <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.monthlyRent)}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs block mb-1">اجاره هر متر مربع (تومان)</label>
                    <input type="number" value={form.rentPerM2} onFocus={() => setLastEdited('rentPerM2')} onChange={e => { setLastEdited('rentPerM2'); handleChange('rentPerM2', e.target.value); }} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
                    {form.rentPerM2 && Number(form.rentPerM2) > 0 && (
                      <p className="text-[9px] mt-1 text-slate-500">👈 {fmtPrice(form.rentPerM2)} /m²</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Features */}
          <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-slate-200 bg-slate-50'}`}>
            <p className="text-xs font-bold mb-3">✅ امکانات</p>
            <div className="flex flex-wrap gap-2">
              {FEATURES_LIST.map(f => (
                <button key={f} type="button" onClick={() => toggleFeature(f)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                    form.features.includes(f) ? 'bg-blue-600 text-white border-blue-600' : (theme === 'dark' ? 'border-gray-700 text-gray-400 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100')
                  }`}>
                  {f === 'PARKING' ? 'پارکینگ' : f === 'ELEVATOR' ? 'آسانسور' : f === 'WAREHOUSE' ? 'انباری' : f === 'BALCONY' ? 'بالکن' : f === 'POOL' ? 'استخر' : f === 'SAUNA' ? 'سونا' : f === 'JACUZZI' ? 'جکوزی' : f === 'SECURITY' ? 'نگهبانی' : f === 'ROOF_GARDEN' ? 'باغ‌بام' : f === 'GYM' ? 'باشگاه' : f === 'PLAYGROUND' ? 'بازی کودکان' : f === 'VISITOR_PARKING' ? 'پارکینگ مهمان' : f === 'CENTRAL_COOLING' ? 'سرمایش مرکزی' : f === 'CENTRAL_HEATING' ? 'گرمایش مرکزی' : f === 'SMART_SYSTEM' ? 'هوشمند' : 'دوربین'}
                </button>
              ))}
            </div>
          </div>

          <div><label className="text-xs font-bold block mb-1">توضیحات</label><textarea value={form.description} onChange={e => handleChange('description', e.target.value)} rows={3} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none resize-none ${inputBg}`} /></div>

          {/* Submit */}
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={onClose} className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${theme === 'dark' ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>انصراف</button>
            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-all cursor-pointer">
              {initial ? 'ویرایش ملک' : 'افزودن ملک'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
