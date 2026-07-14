import React, { useState } from 'react';
import { Property, Customer, MatchResult, DealType, MatchCriteriaItem } from '../types';
import { getMatchesForProperty, getMatchesForCustomer, getMatchLabel } from '../utils/matchmaker';
import { Search, Target, Star, CheckCircle, XCircle, AlertCircle, DollarSign, MapPin, Maximize, Bed, ListChecks, Home, Calendar, Layers } from 'lucide-react';

interface Props { properties: Property[]; customers: Customer[]; theme: 'dark' | 'light'; }

const CRITERIA_META: Record<string, { label: string; icon: React.ReactNode }> = {
  budget: { label: 'بودجه', icon: <DollarSign size={12} /> },
  location: { label: 'موقعیت', icon: <MapPin size={12} /> },
  area: { label: 'متراژ', icon: <Maximize size={12} /> },
  bedrooms: { label: 'تعداد خواب', icon: <Bed size={12} /> },
  features: { label: 'امکانات', icon: <ListChecks size={12} /> },
  propertyType: { label: 'نوع ملک', icon: <Home size={12} /> },
  yearBuilt: { label: 'سال ساخت', icon: <Calendar size={12} /> },
  floorLevel: { label: 'طبقه', icon: <Layers size={12} /> },
};

export default function SmartMatchingView({ properties, customers, theme }: Props) {
  const [mode, setMode] = useState<'property' | 'customer'>('property');
  const [selectedId, setSelectedId] = useState<string>('');
  const [minScore, setMinScore] = useState(0);
  const [results, setResults] = useState<MatchResult[]>([]);

  const bg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800/60 backdrop-blur-xl text-gray-100' : 'bg-white/80 border-slate-200/60 backdrop-blur-xl text-slate-800';
  const cardBg = theme === 'dark' ? 'bg-gray-800/50 border-gray-800/60' : 'bg-slate-50 border-slate-200/60';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const items = mode === 'property' ? properties : customers;

  const runMatching = () => {
    if (!selectedId) return;
    if (mode === 'property') {
      const prop = properties.find(p => p.id === selectedId);
      if (!prop) return;
      const matches = getMatchesForProperty(prop, customers);
      setResults(matches.filter(m => m.score >= minScore));
    } else {
      const cust = customers.find(c => c.id === selectedId);
      if (!cust) return;
      const matches = getMatchesForCustomer(cust, properties);
      setResults(matches.filter(m => m.score >= minScore));
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className={`text-xl font-black flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          🎯 تطبیق هوشمند پیشرفته
        </h2>
        <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-500'}`}>
          {results.length} نتیجه
        </span>
      </div>

      {/* Controls */}
      <div className={`rounded-2xl border p-4 ${bg}`}>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="text-[10px] font-bold block mb-1">حالت تطبیق</label>
            <div className="flex rounded-xl overflow-hidden border">
              <button onClick={() => { setMode('property'); setResults([]); }} 
                className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer ${mode === 'property' ? 'bg-gradient-to-l from-blue-600 to-blue-500 text-white shadow-lg' : theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-600'}`}>
                ملک → متقاضی
              </button>
              <button onClick={() => { setMode('customer'); setResults([]); }} 
                className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer ${mode === 'customer' ? 'bg-gradient-to-l from-amber-500 to-orange-500 text-white shadow-lg' : theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-600'}`}>
                متقاضی → ملک
              </button>
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-[10px] font-bold block mb-1">{mode === 'property' ? '🏠 ملک مورد نظر' : '👤 متقاضی مورد نظر'}</label>
            <select value={selectedId} onChange={e => setSelectedId(e.target.value)} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/30 ${inputBg}`}>
              <option value="">انتخاب کنید...</option>
              {items.map(item => (
                <option key={item.id} value={item.id}>
                  {mode === 'property' ? `[${(item as Property).code}] ${(item as Property).title} - ${(item as Property).neighborhood}` : `👤 ${(item as Customer).name} - ${(item as Customer).phone}`}
                </option>
              ))}
            </select>
          </div>
          <div className="w-24">
            <label className="text-[10px] font-bold block mb-1">حداقل امتیاز</label>
            <input type="number" min={0} max={100} value={minScore} onChange={e => setMinScore(Number(e.target.value))} className={`w-full px-3 py-2 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/30 ${inputBg}`} />
          </div>
          <button onClick={runMatching} disabled={!selectedId} 
            className="px-6 py-2.5 bg-gradient-to-l from-blue-600 to-amber-500 text-white rounded-xl text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50 flex items-center gap-2">
            <Target size={14} /> اجرای تطبیق
          </button>
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <p className={`text-xs font-bold ${theme === 'dark' ? 'text-gray-400' : 'text-slate-500'}`}>
            {results.length} نتیجه یافت شد (مرتب‌سازی بر اساس امتیاز)
          </p>
          {results.slice(0, 20).map((r, i) => {
            const matchInfo = getMatchLabel(r.score, 100);
            const criteriaEntries = Object.entries(r.criteria).filter(([key]) => key !== 'dealType') as [string, MatchCriteriaItem][];

            return (
              <div key={i} className={`rounded-2xl border p-5 animate-fade-in ${bg}`} style={{ animationDelay: `${i * 50}ms` }}>
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center text-lg font-black shadow-lg ${
                      r.score >= 80 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      r.score >= 60 ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      r.score >= 40 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      <span>{r.score}%</span>
                      <span className={`text-[8px] font-bold ${r.score >= 80 ? 'text-green-600 dark:text-green-400' : r.score >= 60 ? 'text-blue-600' : 'text-amber-600'}`}>
                        {matchInfo.icon} {matchInfo.label}
                      </span>
                    </div>
                    <div>
                      <p className="text-base font-black">{r.property.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {r.property.neighborhood} | {r.property.area}m² | {r.property.bedrooms} خواب | {r.property.dealType === 'SALE' ? (r.property.price ? `${Math.round(r.property.price / 1000000)} میلیون` : '') : `${Math.round((r.property.deposit || 0) / 1000000)} میلیون + ${Math.round((r.property.monthlyRent || 0) / 10000)} هزار`}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px]">
                        <span className="text-slate-500">👤 {r.customer.name}</span>
                        <span className="text-slate-400">|</span>
                        <span className="text-slate-500">{r.customer.phone}</span>
                        {r.customer.neighborhoods.length > 0 && (
                          <>
                            <span className="text-slate-400">|</span>
                            <span className="text-slate-500">📍 {r.customer.neighborhoods.join('، ')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {criteriaEntries.filter(([, v]) => v.matched).length >= 5 && <Star size={16} className="text-amber-500 fill-amber-500" />}
                  </div>
                </div>

                {/* Criteria bars with weights */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                  {criteriaEntries.map(([key, val]) => {
                    const meta = CRITERIA_META[key] || { label: key, icon: null };
                    return (
                      <div key={key} className={`flex items-center gap-2 p-2 rounded-xl ${cardBg}`}>
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] ${
                          val.matched ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-slate-100 text-slate-500 dark:bg-gray-800'
                        }`}>
                          {meta.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-[10px] font-bold">{meta.label}</span>
                            <span className={`text-[10px] font-bold ${val.score >= 60 ? 'text-green-600' : val.score >= 30 ? 'text-amber-600' : 'text-red-600'}`}>
                              {val.score}/100
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-gray-800 overflow-hidden">
                            <div className={`h-full rounded-full transition-all duration-500 ${
                              val.score >= 60 ? 'bg-green-500' : val.score >= 30 ? 'bg-amber-500' : 'bg-red-500'
                            }`} style={{ width: `${val.score}%` }}></div>
                          </div>
                          <p className="text-[8px] text-slate-500 mt-0.5 truncate">{val.details}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {results.length === 0 && selectedId && (
        <div className={`text-center py-16 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
          <Target size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg font-bold">نتیجه‌ای یافت نشد</p>
          <p className="text-xs mt-2">حداقل امتیاز را کاهش دهید یا گزینه دیگری انتخاب کنید</p>
        </div>
      )}

      {!selectedId && (
        <div className={`text-center py-16 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
          <Star size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg font-bold">یک گزینه انتخاب کنید</p>
          <p className="text-xs mt-2">ملک یا متقاضی را انتخاب کنید تا تطبیق هوشمند اجرا شود</p>
        </div>
      )}
    </div>
  );
}
