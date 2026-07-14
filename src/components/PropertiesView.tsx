import React, { useState } from 'react';
import { Property, DealType, PropertyType, PropertyStatus } from '../types';
import { Plus, Search, SlidersHorizontal, Download, Edit2, Trash2, Eye, X, Star, Sparkles, Printer, FileText, User } from 'lucide-react';
import SmartSearchBar from './SmartSearchBar';
import SmartFilterBar from './SmartFilterBar';
import { toPersianNum, formatPrice } from '../utils/persianCalendar';

interface Props {
  properties: Property[]; theme: 'dark' | 'light'; favorites: string[];
  onToggleFavorite: (id: string) => void;
  onAdd: () => void; onEdit: (p: Property) => void; onDelete: (id: string) => void;
  onExport: () => void;
  onGenerateAd?: (p: Property) => void; onPrintPdf?: (p: Property) => void; onManageDocs?: (p: Property) => void;
  onMarkSold?: (id: string) => void;
}

export default function PropertiesView({ properties, theme, favorites, onToggleFavorite, onAdd, onEdit, onDelete, onExport, onGenerateAd, onPrintPdf, onManageDocs, onMarkSold }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDeal, setFilterDeal] = useState('ALL');
  const [filterNhood, setFilterNhood] = useState('ALL');
  const [viewProp, setViewProp] = useState<Property | null>(null);
  const [smartFiltered, setSmartFiltered] = useState<Property[] | null>(null);
  const [smartQuery, setSmartQuery] = useState('');
  const [smartChips, setSmartChips] = useState<string[]>([]);

  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-200' : 'bg-white border-slate-200 text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200 placeholder-gray-500' : 'bg-slate-50 border-slate-200 text-slate-800';

  const hoods = [...new Set(properties.map(p => p.neighborhood))].sort();

  // Use smart filter base if active, otherwise fallback to all properties
  const baseList = smartFiltered !== null && smartChips.length > 0 ? smartFiltered : properties;

  const filtered = baseList.filter(p => {
    if (filterStatus !== 'ALL' && p.status !== filterStatus) return false;
    if (filterDeal !== 'ALL' && p.dealType !== filterDeal) return false;
    if (filterNhood !== 'ALL' && p.neighborhood !== filterNhood) return false;
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return p.title.toLowerCase().includes(q) || p.code?.toLowerCase().includes(q) || p.ownerName?.toLowerCase().includes(q) || p.ownerPhone?.includes(q) || p.neighborhood?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-black">🏠 املاک</h2>
        <div className="flex items-center gap-2">
          <button onClick={onExport} className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-bold transition-all cursor-pointer ${theme === 'dark' ? 'border-gray-700 text-gray-400 hover:bg-gray-800' : 'border-slate-200 text-slate-500 hover:bg-slate-100'}`}><Download size={12} className="inline" /> خروجی</button>
          <button onClick={onAdd} className="flex items-center gap-1 bg-[var(--color-primary)] text-white px-3 py-1.5 rounded-lg text-[10px] font-bold hover:opacity-90 transition-all cursor-pointer shadow-lg"><Plus size={12} /> ملک جدید</button>
        </div>
      </div>

      {/* جستجوی هوشمند طبیعی */}
      <SmartFilterBar properties={properties} theme={theme}
        onFilter={(filtered, query, chips) => {
          setSmartFiltered(chips.length > 0 ? filtered : null);
          setSmartQuery(query);
          setSmartChips(chips);
        }} />

      {/* Search & Filters (fallback) */}
      <div className={`rounded-xl border p-3 ${bg}`}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="جستجو..." className={`w-full text-xs pr-8 py-2 rounded-lg border outline-none ${inputBg}`} />
          </div>
          <select value={filterDeal} onChange={e => setFilterDeal(e.target.value)} className={`text-xs px-3 py-2 rounded-lg border outline-none ${inputBg}`}>
            <option value="ALL">همه معاملات</option><option value="SALE">فروش</option><option value="RENT">رهن و اجاره</option>
          </select>
          <select value={filterNhood} onChange={e => setFilterNhood(e.target.value)} className={`text-xs px-3 py-2 rounded-lg border outline-none ${inputBg}`}>
            <option value="ALL">همه محله‌ها</option>
            {hoods.map(h => <option key={h} value={h}>{h}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className={`text-xs px-3 py-2 rounded-lg border outline-none ${inputBg}`}>
            <option value="ALL">همه وضعیت‌ها</option>
            {Object.values(PropertyStatus).map(s => <option key={s} value={s}>{s === 'AVAILABLE' ? 'موجود' : s === 'PENDING' ? 'در انتظار' : s === 'SOLD' ? 'فروخته' : s === 'RENTED' ? 'اجاره رفته' : 'حذف شده'}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className={`rounded-xl border overflow-hidden ${bg}`}>
        <div className="overflow-x-auto">
          <table className={`w-full text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-slate-700'}`}>
            <thead className={`${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-600'} font-bold`}>
              <tr>
                <th className="p-3 text-right">کد</th>
                <th className="p-3 text-right">عنوان</th>
                <th className="p-3 text-right">نوع</th>
                <th className="p-3 text-right">محله</th>
                <th className="p-3 text-right">متراژ</th>
                <th className="p-3 text-right">قیمت</th>
                <th className="p-3 text-right">وضعیت</th>
                <th className="p-3 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-gray-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className={`p-8 text-center ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>هیچ ملکی یافت نشد</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className={`${theme === 'dark' ? 'hover:bg-gray-800/50' : 'hover:bg-slate-50'} transition-colors`}>
                  <td className="p-3 font-mono text-[10px]">{p.code}</td>
                  <td className="p-3 font-bold">{p.title}</td>
                  <td className="p-3">{p.propertyType === 'APARTMENT' ? 'آپارتمان' : p.propertyType === 'VILLA' ? 'ویلایی' : p.propertyType === 'LAND' ? 'زمین' : p.propertyType === 'COMMERCIAL' ? 'تجاری' : 'صنعتی'}</td>
                  <td className="p-3">{p.neighborhood}</td>
                  <td className="p-3">{p.area}m²</td>
                  <td className="p-3 font-bold">
                    {p.price ? formatPrice(p.price) : p.deposit ? formatPrice(p.deposit) : '---'}
                  </td>
                  <td className="p-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      p.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' :
                      p.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                      p.status === 'SOLD' ? 'bg-red-100 text-red-700' :
                      p.status === 'RENTED' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {p.status === 'AVAILABLE' ? '🟢 موجود' : p.status === 'PENDING' ? '⏳ در انتظار' : p.status === 'SOLD' ? '🔴 فروخته شده' : p.status === 'RENTED' ? '🔑 اجاره رفته' : '🗑️ حذف شده'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-0.5">
                      {onMarkSold && p.status !== 'SOLD' && p.status !== 'RENTED' && p.status !== 'REMOVED' && (
                        <button onClick={() => { if (confirm('این ملک فروخته شد؟')) onMarkSold(p.id); }}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-lg transition-all cursor-pointer font-bold text-[10px] gap-1 flex items-center" title="فروخته شد">
                          <span className="text-red-600">🔴</span>
                        </button>
                      )}
                      <button onClick={() => setViewProp(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors cursor-pointer" title="مشاهده"><Eye size={13} /></button>
                      <button onClick={() => onEdit(p)} className="p-1.5 text-[var(--color-accent)] hover:bg-amber-50 dark:hover:bg-amber-500/10 rounded-lg transition-colors cursor-pointer" title="ویرایش"><Edit2 size={13} /></button>
                      <button onClick={() => { if (confirm('حذف شود؟')) onDelete(p.id); }} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer" title="حذف"><Trash2 size={13} /></button>
                      {onGenerateAd && <button onClick={() => onGenerateAd(p)} className="p-1.5 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-500/10 rounded-lg transition-colors cursor-pointer" title="آگهی"><Sparkles size={13} /></button>}
                      {onPrintPdf && <button onClick={() => onPrintPdf(p)} className="p-1.5 text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-500/10 rounded-lg transition-colors cursor-pointer" title="PDF"><Printer size={13} /></button>}
                      {onManageDocs && <button onClick={() => onManageDocs(p)} className="p-1.5 text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-500/10 rounded-lg transition-colors cursor-pointer" title="اسناد"><FileText size={13} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Property Detail Modal */}
      {viewProp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setViewProp(null)}>
          <div className={`w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-xl border p-6 m-4 ${bg}`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{viewProp.title}</h3>
              <button onClick={() => setViewProp(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-slate-400">کد فایل:</span> <span className="font-bold">{viewProp.code}</span></div>
              <div><span className="text-slate-400">نوع معامله:</span> <span className="font-bold">{viewProp.dealType === 'SALE' ? 'فروش' : 'رهن و اجاره'}</span></div>
              <div><span className="text-slate-400">محله:</span> <span className="font-bold">{viewProp.neighborhood}</span></div>
              <div><span className="text-slate-400">متراژ:</span> <span className="font-bold">{viewProp.area}m²</span></div>
              <div><span className="text-slate-400">اتاق خواب:</span> <span className="font-bold">{viewProp.bedrooms}</span></div>
              <div><span className="text-slate-400">مالک:</span> <span className="font-bold">{viewProp.ownerName}</span></div>
              <div><span className="text-slate-400">تلفن:</span> <span className="font-bold">{viewProp.ownerPhone}</span></div>
              <div><span className="text-slate-400">وضعیت:</span> <span className={`font-bold ${viewProp.status === 'AVAILABLE' ? 'text-green-600' : viewProp.status === 'SOLD' ? 'text-red-600' : 'text-amber-600'}`}>{viewProp.status === 'AVAILABLE' ? 'موجود' : viewProp.status === 'PENDING' ? 'در انتظار' : viewProp.status === 'SOLD' ? 'فروخته' : 'اجاره رفته'}</span></div>
              {viewProp.price && <div><span className="text-slate-400">قیمت:</span> <span className="font-bold text-blue-600">{toPersianNum(viewProp.price)} تومان</span></div>}
              {viewProp.deposit && <div><span className="text-slate-400">ودیعه:</span> <span className="font-bold">{toPersianNum(viewProp.deposit)} تومان</span></div>}
              {viewProp.monthlyRent && <div><span className="text-slate-400">اجاره:</span> <span className="font-bold">{toPersianNum(viewProp.monthlyRent)} تومان</span></div>}
              <div className="col-span-2"><span className="text-slate-400">آدرس:</span> <span>{viewProp.address}</span></div>
              <div className="col-span-2"><span className="text-slate-400">توضیحات:</span> <p className="mt-1 text-xs">{viewProp.description}</p></div>
              {viewProp.features.length > 0 && (
                <div className="col-span-2">
                  <span className="text-slate-400">امکانات:</span>
                  <div className="flex flex-wrap gap-1 mt-1">{viewProp.features.map((f, i) => <span key={i} className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${theme === 'dark' ? 'bg-gray-800 text-gray-200' : 'bg-slate-100 text-slate-700'}`}>{f}</span>)}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
