import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Property, Customer, DealType, PropertyType } from '../types';
import { Search, X, Building2, Users, TrendingUp, MapPin, Hash, Sparkles } from 'lucide-react';
import { toPersianNum } from '../utils/persianCalendar';

interface Props {
  properties: Property[];
  customers: Customer[];
  theme: 'dark' | 'light';
  onSelectProperty?: (p: Property) => void;
  onSelectCustomer?: (c: Customer) => void;
  /** اگه true باشه، خودش results رو inline نشون میده */
  inlineResults?: boolean;
  placeholder?: string;
}

type SearchResult = {
  type: 'property' | 'customer';
  item: Property | Customer;
  score: number;
  matchedField: string;
};

/** امتیازدهی فازی ساده */
function fuzzyScore(query: string, text: string): number {
  if (!query || !text) return 0;
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase().trim();
  if (t === q) return 100;
  if (t.startsWith(q)) return 90;
  if (t.includes(q)) return 70;
  // امتیاز برای تطابق کلمات جدا
  const qWords = q.split(/\s+/).filter(Boolean);
  const tWords = t.split(/\s+/).filter(Boolean);
  let matched = 0;
  for (const qw of qWords) {
    if (qw.length < 2) continue;
    if (tWords.some(tw => tw.includes(qw))) matched++;
  }
  if (matched > 0 && qWords.length > 0) return Math.round((matched / qWords.length) * 50);
  // تطابق حروف
  if (q.length >= 2 && t.includes(q)) return 40;
  return 0;
}

export default function SmartSearchBar({ properties, customers, theme, onSelectProperty, onSelectCustomer, inlineResults = true, placeholder = '🔍 جستجوی هوشمند در همه فیلدها...' }: Props) {
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // کلیک بیرون
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (resultsRef.current && !resultsRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim() || query.trim().length < 2) return [];
    const q = query.trim();
    const r: SearchResult[] = [];

    // جستجو در املاک
    for (const p of properties) {
      const fields: [string, string][] = [
        ['عنوان', p.title], ['کد', p.code], ['محله', p.neighborhood],
        ['مالک', p.ownerName], ['تلفن', p.ownerPhone], ['آدرس', p.address],
        ['توضیحات', p.description],
        ['قیمت', p.price?.toLocaleString('fa-IR') || ''],
        ['متراژ', String(p.area || '')],
        ['نوع ملک', p.propertyType],
      ];
      // امکانات
      if (p.features?.length) fields.push(['امکانات', p.features.join(' ')]);

      let bestScore = 0;
      let bestField = '';
      for (const [label, val] of fields) {
        const sc = fuzzyScore(q, val);
        if (sc > bestScore) { bestScore = sc; bestField = label; }
      }
      if (bestScore >= 30) r.push({ type: 'property', item: p, score: bestScore, matchedField: bestField });
    }

    // جستجو در مشتریان
    for (const c of customers) {
      const fields: [string, string][] = [
        ['نام', c.name], ['تلفن', c.phone], ['تلفن۲', c.secondaryPhone || ''],
        ['ایمیل', c.email || ''], ['یادداشت', c.notes || ''],
        ['نوع معامله', c.dealType], ['بودجه', c.maxBudget?.toLocaleString('fa-IR') || ''],
      ];
      if (c.neighborhoods?.length) fields.push(['محله', c.neighborhoods.join(' ')]);

      let bestScore = 0;
      let bestField = '';
      for (const [label, val] of fields) {
        const sc = fuzzyScore(q, val);
        if (sc > bestScore) { bestScore = sc; bestField = label; }
      }
      if (bestScore >= 30) r.push({ type: 'customer', item: c, score: bestScore, matchedField: bestField });
    }

    // مرتب‌سازی: امتیاز نزولی
    r.sort((a, b) => b.score - a.score);
    return r.slice(0, 15);
  }, [query, properties, customers]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(p => Math.min(p + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(p => Math.max(p - 1, 0)); }
    else if (e.key === 'Enter' && selectedIdx >= 0 && results[selectedIdx]) {
      selectResult(results[selectedIdx]);
    }
    else if (e.key === 'Escape') { setShowResults(false); inputRef.current?.blur(); }
  };

  const selectResult = (r: SearchResult) => {
    if (r.type === 'property' && onSelectProperty) { onSelectProperty(r.item as Property); }
    else if (r.type === 'customer' && onSelectCustomer) { onSelectCustomer(r.item as Customer); }
    setShowResults(false);
    setQuery('');
  };

  const inputBg = theme === 'dark' ? 'bg-gray-800/80 border-gray-700/50 text-gray-200 placeholder-gray-500' : 'bg-white/80 border-slate-200/50 text-slate-800 placeholder-slate-400';
  const resultsBg = theme === 'dark' ? 'bg-gray-900/95 border-gray-700/50 backdrop-blur-xl' : 'bg-white/95 border-slate-200/50 backdrop-blur-xl shadow-xl';

  return (
    <div className="relative w-full max-w-2xl mx-auto mb-4">
      <div className="relative">
        <div className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 transition-all ${inputBg} ${showResults ? 'ring-2 ring-blue-500/30' : ''}`}>
          <Search size={16} className="text-blue-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setShowResults(true); setSelectedIdx(-1); }}
            onFocus={() => query.trim().length >= 2 && setShowResults(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 bg-transparent border-none outline-none text-sm font-medium"
            dir="rtl"
          />
          {query && (
            <button onClick={() => { setQuery(''); setShowResults(false); inputRef.current?.focus(); }} className="p-1 rounded-lg hover:bg-gray-500/20 transition-all cursor-pointer">
              <X size={14} />
            </button>
          )}
        </div>
        {results.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-50">
            <span className={`px-3 py-1 text-[10px] font-bold rounded-t-xl border-x border-t block ${resultsBg}`}>
              {results.length} نتیجه برای "{query}"
            </span>
          </div>
        )}
      </div>

      {/* نتایج inline */}
      {showResults && query.trim().length >= 2 && (
        <div ref={resultsRef} className={`absolute left-0 right-0 top-full mt-0 z-50 max-h-80 overflow-y-auto rounded-2xl border shadow-2xl animate-fade-in ${resultsBg}`}>
          {results.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              <Search size={24} className="mx-auto mb-2 opacity-30" />
              نتیجه‌ای یافت نشد
            </div>
          ) : (
            results.map((r, i) => {
              const isProp = r.type === 'property';
              const item = r.item;
              const title = isProp ? (item as Property).title : (item as Customer).name;
              const subtitle = isProp
                ? `${(item as Property).neighborhood} | ${(item as Property).area || '---'} متر`
                : `${(item as Customer).phone} | بودجه: ${(item as Customer).maxBudget?.toLocaleString('fa-IR') || '---'}`;

              return (
                <button
                  key={`${r.type}-${item.id}`}
                  onClick={() => selectResult(r)}
                  className={`w-full text-right p-3 flex items-center gap-3 transition-all cursor-pointer border-b last:border-b-0 ${
                    i === selectedIdx
                      ? theme === 'dark' ? 'bg-blue-600/20 border-blue-500/20' : 'bg-blue-50 border-blue-100'
                      : theme === 'dark' ? 'hover:bg-gray-800/50 border-gray-800/20' : 'hover:bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isProp ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20' : 'bg-gradient-to-br from-blue-500/20 to-indigo-500/20'
                  }`}>
                    {isProp ? <Building2 size={16} className="text-amber-500" /> : <Users size={16} className="text-blue-500" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black truncate">{title}</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                        r.score >= 80 ? 'bg-green-500/15 text-green-500' :
                        r.score >= 60 ? 'bg-amber-500/15 text-amber-500' :
                        'bg-slate-500/15 text-slate-400'
                      }`}>{r.score}%</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-slate-500">{subtitle}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-500/10 text-slate-400 flex items-center gap-1">
                        <Hash size={9} /> {r.matchedField}
                      </span>
                    </div>
                  </div>
                  <Sparkles size={12} className={`shrink-0 ${r.score >= 80 ? 'text-amber-500' : 'text-slate-500 opacity-30'}`} />
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
