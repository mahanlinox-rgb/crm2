import React, { useState } from 'react';
import { Property, Commission, DealType } from '../types';
import { toPersianNum, formatPrice } from '../utils/persianCalendar';
import { generateId, loadCommissions, saveCommissions } from '../utils/dataStore';
import { X, Copy, Check, DollarSign, Percent, Calendar, Phone, User, Building2, Clock, Download, TrendingUp, CreditCard } from 'lucide-react';

interface Props {
  properties: Property[];
  theme: 'dark' | 'light';
}

export default function CommissionView({ properties, theme }: Props) {
  const [commissions, setCommissions] = useState<Commission[]>(loadCommissions);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<any>({ propertyId: '', customerName: '', customerPhone: '', amount: '', percent: '1', paidAmount: '0', status: 'PENDING', notes: '' });
  const [filter, setFilter] = useState<string>('ALL');

  const bg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800/60 backdrop-blur-xl text-gray-100' : 'bg-white/80 border-slate-200/60 backdrop-blur-xl text-slate-800';
  const cardBg = theme === 'dark' ? 'bg-gray-800/50 border-gray-800/60' : 'bg-slate-50 border-slate-200/60';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const filtered = filter === 'ALL' ? commissions : commissions.filter(c => c.status === filter);
  const totalPending = commissions.filter(c => c.status === 'PENDING').reduce((s, c) => s + c.amount - c.paidAmount, 0);
  const totalPaid = commissions.filter(c => c.status === 'PAID' || c.status === 'PARTIAL').reduce((s, c) => s + c.paidAmount, 0);

  const selectProperty = (id: string) => {
    const p = properties.find(p => p.id === id);
    if (!p) return;
    const pct = Number(form.percent) || 1;
    setForm({ ...form, propertyId: id, customerName: '', customerPhone: '', amount: String(Math.round((p.price || p.deposit || 0) * pct / 100)), paidAmount: '0' });
  };

  const calcAmount = (pct: string) => {
    const p = properties.find(p => p.id === form.propertyId);
    if (!p) return;
    const percent = Number(pct) || 0;
    const base = p.price || p.deposit || 0;
    setForm({ ...form, percent: pct, amount: String(Math.round(base * percent / 100)) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const list = loadCommissions();
    const data: Commission = {
      id: editId || generateId('comm'),
      propertyId: form.propertyId,
      propertyTitle: properties.find(p => p.id === form.propertyId)?.title || '',
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      dealType: properties.find(p => p.id === form.propertyId)?.dealType || DealType.Sale,
      amount: Number(form.amount),
      percent: Number(form.percent),
      paidAmount: Number(form.paidAmount),
      status: form.status,
      notes: form.notes,
      createdAt: editId ? (list.find(c => c.id === editId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = editId ? list.map(c => c.id === editId ? data : c) : [data, ...list];
    saveCommissions(updated);
    setCommissions(updated);
    setShowForm(false);
    setEditId(null);
    setForm({ propertyId: '', customerName: '', customerPhone: '', amount: '', percent: '1', paidAmount: '0', status: 'PENDING', notes: '' });
  };

  const statusColor = (s: string) => {
    switch (s) {
      case 'PAID': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'PENDING': return 'text-amber-600 bg-amber-100 dark:bg-amber-900/20';
      case 'PARTIAL': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20';
      case 'CANCELLED': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  const statusLabel = (s: string) => s === 'PAID' ? 'پرداخت شده' : s === 'PENDING' ? 'در انتظار' : s === 'PARTIAL' ? 'پرداخت جزئی' : 'لغو شده';

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className={`text-xl font-black flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          💰 مدیریت کمیسیون
        </h2>
        <button onClick={() => { setEditId(null); setForm({ propertyId: '', customerName: '', customerPhone: '', amount: '', percent: '1', paidAmount: '0', status: 'PENDING', notes: '' }); setShowForm(true); }}
          className="px-4 py-2 bg-gradient-to-l from-amber-500 to-orange-500 text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-2">
          <CreditCard size={14} /> کمیسیون جدید
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`rounded-2xl border p-4 ${bg}`}>
          <p className="text-[10px] text-slate-500">کل وصولی</p>
          <p className="text-xl font-black text-green-600">{Math.round(totalPaid / 1000000).toLocaleString('fa-IR')} <span className="text-xs text-slate-500">میلیون</span></p>
        </div>
        <div className={`rounded-2xl border p-4 ${bg}`}>
          <p className="text-[10px] text-slate-500">دریافتنی</p>
          <p className="text-xl font-black text-amber-600">{Math.round(totalPending / 1000000).toLocaleString('fa-IR')} <span className="text-xs text-slate-500">میلیون</span></p>
        </div>
        <div className={`rounded-2xl border p-4 ${bg}`}>
          <p className="text-[10px] text-slate-500">تعداد کل</p>
          <p className="text-xl font-black">{commissions.length} <span className="text-xs text-slate-500">مورد</span></p>
        </div>
      </div>

      {/* Filter */}
      <div className={`rounded-2xl border p-3 ${bg}`}>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['ALL', 'PENDING', 'PAID', 'PARTIAL', 'CANCELLED'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                filter === s ? 'bg-gradient-to-l from-amber-500 to-orange-500 text-white shadow-lg' : theme === 'dark' ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}>
              {s === 'ALL' ? 'همه' : statusLabel(s)}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map(c => (
          <div key={c.id} className={`rounded-2xl border p-4 animate-fade-in ${bg}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg ${statusColor(c.status)}`}>💰</div>
                <div>
                  <p className="text-sm font-black">{c.propertyTitle || 'بدون عنوان'}</p>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1"><User size={10} /> {c.customerName} | <Phone size={10} /> {c.customerPhone}</p>
                </div>
              </div>
              <div className="text-left">
                <p className="text-lg font-black">{formatPrice(c.amount)}</p>
                <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${statusColor(c.status)}`}>{statusLabel(c.status)}</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[10px] text-slate-500">
              <span><Percent size={10} className="inline" /> {c.percent}%</span>
              <span><DollarSign size={10} className="inline" /> پرداخت شده: {formatPrice(c.paidAmount)}</span>
              {c.dueDate && <span><Calendar size={10} className="inline" /> {c.dueDate}</span>}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className={`text-center py-12 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
            <DollarSign size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-bold">کمیسیونی ثبت نشده</p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" onClick={() => setShowForm(false)}>
          <div className={`w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border p-6 m-4 shadow-2xl animate-scale-in ${bg}`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-black">💰 کمیسیون جدید</h3>
              <button onClick={() => setShowForm(false)} className={`p-2 rounded-xl transition-all cursor-pointer ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-slate-100'}`}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold block mb-1">ملک</label>
                <select value={form.propertyId} onChange={e => selectProperty(e.target.value)} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`} required>
                  <option value="">انتخاب ملک...</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.title} - {p.neighborhood} ({formatPrice(p.price || p.deposit || 0)})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold block mb-1">نام مشتری</label>
                  <input value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`} required />
                </div>
                <div>
                  <label className="text-[10px] font-bold block mb-1">تلفن مشتری</label>
                  <input value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold block mb-1">درصد کمیسیون</label>
                  <input type="number" step="0.1" value={form.percent} onChange={e => calcAmount(e.target.value)} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`} />
                </div>
                <div>
                  <label className="text-[10px] font-bold block mb-1">مبلغ کل (تومان)</label>
                  <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold block mb-1">مبلغ پرداخت شده</label>
                  <input type="number" value={form.paidAmount} onChange={e => setForm({ ...form, paidAmount: e.target.value })} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`} />
                </div>
                <div>
                  <label className="text-[10px] font-bold block mb-1">وضعیت</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none ${inputBg}`}>
                    <option value="PENDING">در انتظار</option>
                    <option value="PAID">پرداخت شده</option>
                    <option value="PARTIAL">پرداخت جزئی</option>
                    <option value="CANCELLED">لغو شده</option>
                  </select>
                </div>
              </div>
              <div><label className="text-[10px] font-bold block mb-1">یادداشت</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none resize-none ${inputBg}`} /></div>
              <button type="submit" className="w-full py-3 bg-gradient-to-l from-amber-500 to-orange-500 text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-amber-500/20 cursor-pointer">
                {editId ? 'ویرایش کمیسیون' : 'ثبت کمیسیون'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
