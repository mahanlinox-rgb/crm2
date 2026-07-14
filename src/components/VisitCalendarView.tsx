import React, { useState } from 'react';
import { Property, Customer, Visit } from '../types';
import { Calendar, Plus, X, Check, Clock, MapPin, Phone, User } from 'lucide-react';
import { generateId } from '../utils/dataStore';

interface Props { visits: Visit[]; properties: Property[]; customers: Customer[]; theme: 'dark' | 'light'; onAddVisit: (v: Visit) => void; onUpdateVisit: (id: string, d: Partial<Visit>) => void; }

export default function VisitCalendarView({ visits, properties, customers, theme, onAddVisit, onUpdateVisit }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ propertyId: '', customerName: '', customerPhone: '', visitDate: '', visitTime: '', notes: '' });
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const bg = theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' : 'bg-white border-slate-200 text-slate-800';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const filtered = visits.filter(v => filterStatus === 'ALL' || v.status === filterStatus)
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  const getProperty = (id: string) => properties.find(p => p.id === id);
  const getStatusColor = (s: string) => s === 'SCHEDULED' ? 'text-blue-600 bg-blue-100' : s === 'COMPLETED' ? 'text-green-600 bg-green-100' : s === 'CANCELLED' ? 'text-red-600 bg-red-100' : 'text-amber-600 bg-amber-100';
  const getStatusLabel = (s: string) => s === 'SCHEDULED' ? 'برنامه‌ریزی' : s === 'COMPLETED' ? 'انجام شد' : s === 'CANCELLED' ? 'لغو شد' : 'عدم حضور';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prop = getProperty(form.propertyId);
    const visit: Visit = { id: generateId('visit'), ...form, customerId: '', status: 'SCHEDULED', createdAt: new Date().toISOString() };
    onAddVisit(visit);
    setForm({ propertyId: '', customerName: '', customerPhone: '', visitDate: '', visitTime: '', notes: '' });
    setShowForm(false);
  };

  const today = new Date().toISOString().split('T')[0];
  const upcoming = visits.filter(v => v.status === 'SCHEDULED' && v.visitDate >= today).length;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className={`text-lg font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>📅 تقویم بازدیدها</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-blue-600">{upcoming} بازدید پیش رو</span>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition-all cursor-pointer"><Plus size={14} /> بازدید جدید</button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {[
          { label: 'برنامه‌ریزی', count: visits.filter(v => v.status === 'SCHEDULED').length, color: 'text-blue-600 bg-blue-100' },
          { label: 'انجام شده', count: visits.filter(v => v.status === 'COMPLETED').length, color: 'text-green-600 bg-green-100' },
          { label: 'لغو شده', count: visits.filter(v => v.status === 'CANCELLED').length, color: 'text-red-600 bg-red-100' },
          { label: 'عدم حضور', count: visits.filter(v => v.status === 'NO_SHOW').length, color: 'text-amber-600 bg-amber-100' },
        ].map((item, i) => (
          <div key={i} className={`rounded-xl border p-3 text-center ${bg}`}>
            <p className={`text-2xl font-black ${item.color.split(' ')[0]}`}>{item.count}</p>
            <p className={`text-[10px] ${theme === 'dark' ? 'text-gray-400' : 'text-slate-500'}`}>{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto">
        {['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${filterStatus === s ? 'bg-blue-600 text-white' : theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-600'}`}>
            {s === 'ALL' ? 'همه' : getStatusLabel(s)}
          </button>
        ))}
      </div>

      {/* Visit List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
            <Calendar size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-bold">بازدیدی ثبت نشده</p>
          </div>
        ) : filtered.map(v => {
          const prop = getProperty(v.propertyId);
          return (
            <div key={v.id} className={`rounded-xl border p-4 animate-fade-in ${bg}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${prop?.dealType === 'SALE' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                    <Calendar size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{prop?.title || 'حذف شده'}</p>
                    <p className="text-xs mt-1 flex items-center gap-2">
                      <User size={12} className="text-slate-400" /> {v.customerName}
                      <Phone size={12} className="text-slate-400 mr-2" /> {v.customerPhone}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-2">
                      <Calendar size={10} /> {new Date(v.visitDate).toLocaleDateString('fa-IR')}
                      {v.visitTime && <><Clock size={10} /> {v.visitTime}</>}
                      <MapPin size={10} /> {prop?.neighborhood || '---'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(v.status)}`}>{getStatusLabel(v.status)}</span>
                  <div className="flex gap-1">
                    {v.status === 'SCHEDULED' && (
                      <>
                        <button onClick={() => onUpdateVisit(v.id, { status: 'COMPLETED' })} className="p-1 text-green-600 hover:bg-green-50 rounded cursor-pointer" title="انجام شد"><Check size={14} /></button>
                        <button onClick={() => onUpdateVisit(v.id, { status: 'CANCELLED' })} className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer" title="لغو"><X size={14} /></button>
                        <button onClick={() => onUpdateVisit(v.id, { status: 'NO_SHOW' })} className="p-1 text-amber-600 hover:bg-amber-50 rounded cursor-pointer" title="عدم حضور"><X size={14} /></button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {v.notes && <p className="text-[10px] mt-2 text-slate-500">{v.notes}</p>}
            </div>
          );
        })}
      </div>

      {/* New Visit Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <div className={`w-full max-w-lg rounded-xl border p-6 m-4 ${bg}`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">برنامه‌ریزی بازدید جدید</h3>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="text-xs font-bold block mb-1">ملک</label>
                <select value={form.propertyId} onChange={e => setForm({ ...form, propertyId: e.target.value })} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`}>
                  <option value="">انتخاب ملک...</option>
                  {properties.filter(p => p.status === 'AVAILABLE').map(p => (
                    <option key={p.id} value={p.id}>[{p.code}] {p.title} - {p.neighborhood}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold block mb-1">نام بازدیدکننده</label><input value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
                <div><label className="text-xs font-bold block mb-1">تلفن</label><input value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold block mb-1">تاریخ بازدید</label><input type="date" value={form.visitDate} onChange={e => setForm({ ...form, visitDate: e.target.value })} required className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
                <div><label className="text-xs font-bold block mb-1">ساعت</label><input type="time" value={form.visitTime} onChange={e => setForm({ ...form, visitTime: e.target.value })} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none ${inputBg}`} /></div>
              </div>
              <div><label className="text-xs font-bold block mb-1">یادداشت</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={`w-full px-3 py-2 rounded-lg text-xs border outline-none resize-none ${inputBg}`} /></div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${theme === 'dark' ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>انصراف</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-all cursor-pointer">ثبت بازدید</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
