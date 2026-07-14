import React, { useState } from 'react';
import { Customer, Property, DealType, PropertyType, CustomerStatus } from '../types';
import { Plus, Download, Edit2, Trash2, Search, Phone, MapPin, X } from 'lucide-react';
import SmartSearchBar from './SmartSearchBar';
import { toPersianNum, formatPrice } from '../utils/persianCalendar';

interface Props {
  customers: Customer[]; properties: Property[]; theme: 'dark' | 'light';
  onAdd: () => void; onEdit: (c: Customer) => void; onDelete: (id: string) => void; onExport: () => void;
}

export default function CustomersView({ customers, properties, theme, onAdd, onEdit, onDelete, onExport }: Props) {
  const [search, setSearch] = useState('');
  const [filterDeal, setFilterDeal] = useState<string>('ALL');
  const [viewCust, setViewCust] = useState<Customer | null>(null);

  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-slate-200 text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const filtered = customers.filter(c => {
    if (search) {
      const s = search.toLowerCase();
      if (!c.name.toLowerCase().includes(s) && !c.phone.includes(s)) return false;
    }
    if (filterDeal !== 'ALL' && c.dealType !== filterDeal) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className={`text-lg font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>👥 مدیریت متقاضیان</h2>
        <div className="flex gap-2">
          <button onClick={onExport} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${theme === 'dark' ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}><Download size={14} /> خروجی</button>
          <button onClick={onAdd} className="flex items-center gap-1.5 bg-amber-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-amber-600 transition-all cursor-pointer"><Plus size={14} /> مشتری جدید</button>
        </div>
      </div>

      {/* جستجوی هوشمند */}
      <SmartSearchBar properties={[]} customers={customers} theme={theme}
        onSelectCustomer={(c) => onEdit(c)}
        placeholder="🔍 جستجوی هوشمند در نام، تلفن، محله، بودجه..." />

      <div className={`rounded-xl border p-3 mb-4 ${bg}`}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="جستجوی نام، تلفن..." value={search} onChange={e => setSearch(e.target.value)} className={`w-full pr-9 pl-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} />
          </div>
          <select value={filterDeal} onChange={e => setFilterDeal(e.target.value)} className={`text-xs px-3 py-2 rounded-lg border outline-none ${inputBg}`}>
            <option value="ALL">همه</option><option value="SALE">خرید</option><option value="RENT">رهن و اجاره</option>
          </select>
        </div>
      </div>

      <div className={`rounded-xl border overflow-hidden ${bg}`}>
        <div className="overflow-x-auto">
          <table className={`w-full text-xs ${theme === 'dark' ? 'text-gray-300' : 'text-slate-700'}`}>
            <thead className={`${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-600'} font-bold`}>
              <tr>
                <th className="p-3 text-right">نام و نام خانوادگی</th>
                <th className="p-3 text-right">تلفن</th>
                <th className="p-3 text-right">نوع</th>
                <th className="p-3 text-right">محله‌ها</th>
                <th className="p-3 text-right">متراژ</th>
                <th className="p-3 text-right">بودجه</th>
                <th className="p-3 text-right">وضعیت</th>
                <th className="p-3 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-gray-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className={`p-8 text-center ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>متقاضی یافت نشد</td></tr>
              ) : filtered.map(c => (
                <tr key={c.id} className={`${theme === 'dark' ? 'hover:bg-gray-800/50' : 'hover:bg-slate-50'} transition-colors`}>
                  <td className="p-3 font-bold">{c.name}</td>
                  <td className="p-3 font-mono text-[10px]">{c.phone}</td>
                  <td className="p-3"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.dealType === 'SALE' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{c.dealType === 'SALE' ? 'خرید' : 'رهن و اجاره'}</span></td>
                  <td className="p-3 max-w-[150px] truncate">{c.neighborhoods.join(', ')}</td>
                  <td className="p-3">{c.minArea}-{c.maxArea || '不限'}m²</td>
                  <td className="p-3 font-bold">{c.maxBudget ? formatPrice(c.maxBudget) : c.maxDeposit ? formatPrice(c.maxDeposit) : '---'}</td>
                  <td className="p-3"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : c.status === 'CONVERTED' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>{c.status === 'ACTIVE' ? '✅ فعال' : c.status === 'CONVERTED' ? '✔️ موفق' : '⏸️ غیرفعال'}</span></td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => setViewCust(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors cursor-pointer" title="مشاهده"><Search size={14} /></button>
                      <button onClick={() => onEdit(c)} className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 rounded-lg transition-colors cursor-pointer" title="ویرایش"><Edit2 size={14} /></button>
                      <button onClick={() => { if (confirm('حذف شود؟')) onDelete(c.id); }} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer" title="حذف"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {viewCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setViewCust(null)}>
          <div className={`w-full max-w-xl rounded-xl border p-6 m-4 ${bg}`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{viewCust.name}</h3>
              <button onClick={() => setViewCust(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg"><X size={20} /></button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-slate-400">تلفن:</span> <span className="font-bold font-mono">{viewCust.phone}</span></div>
              <div><span className="text-slate-400">نوع:</span> <span className="font-bold">{viewCust.dealType === 'SALE' ? 'خرید' : 'رهن و اجاره'}</span></div>
              <div><span className="text-slate-400">محله‌ها:</span> <span className="font-bold">{viewCust.neighborhoods.join(', ')}</span></div>
              <div><span className="text-slate-400">متراژ:</span> <span className="font-bold">{viewCust.minArea}-{viewCust.maxArea || '不限'} m²</span></div>
              <div><span className="text-slate-400">اتاق خواب:</span> <span className="font-bold">{viewCust.minBedrooms}+</span></div>
              <div><span className="text-slate-400">بودجه:</span> <span className="font-bold">{viewCust.maxBudget ? viewCust.maxBudget.toLocaleString('fa-IR') + ' تومان' : viewCust.maxDeposit ? viewCust.maxDeposit.toLocaleString('fa-IR') + ' رهن' : '不限'}</span></div>
              {viewCust.notes && <div className="col-span-2"><span className="text-slate-400">یادداشت:</span> <p className="mt-1 text-xs">{viewCust.notes}</p></div>}
            </div>

            {/* Matching Properties */}
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-gray-800">
              <p className="text-xs font-bold mb-3">🏠 املاک تطبیق داده شده</p>
              {properties.filter(p => {
                if (p.dealType !== viewCust.dealType) return false;
                if (viewCust.minArea && p.area < viewCust.minArea) return false;
                if (viewCust.maxArea && p.area > viewCust.maxArea) return false;
                if (viewCust.neighborhoods.length && !viewCust.neighborhoods.some(n => p.neighborhood.includes(n))) return false;
                return true;
              }).slice(0, 5).map(p => (
                <div key={p.id} className={`flex items-center justify-between p-2 rounded-lg mb-1 ${theme === 'dark' ? 'bg-gray-800' : 'bg-slate-50'}`}>
                  <div><p className="text-xs font-bold">{p.title}</p><p className="text-[10px] text-slate-500">{p.neighborhood} | {p.area}m²</p></div>
                  <span className={`text-[10px] font-bold ${p.dealType === 'SALE' ? 'text-blue-600' : 'text-amber-600'}`}>{p.price ? formatPrice(p.price) : formatPrice(p.deposit)}</span>
                </div>
              ))}
              {properties.filter(p => p.dealType === viewCust.dealType).length === 0 && <p className="text-xs text-slate-400 text-center py-2">ملک مشابهی یافت نشد</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
