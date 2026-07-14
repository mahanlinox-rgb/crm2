import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Property, DealType } from '../types';
import { Search, X, MapPin, Bed, Maximize2, DollarSign, Sliders, Sparkles, Filter, ChevronDown, ChevronUp, Building2, Home, Users, Eye, Star, TrendingUp, ExternalLink } from 'lucide-react';
import { formatPrice } from '../utils/persianCalendar';

interface FilterState {
  neighborhoods: string[];
  minArea: number | null;
  maxArea: number | null;
  bedrooms: number | null;
  maxPrice: number | null;
  minPrice: number | null;
  dealType: 'SALE' | 'RENT' | null;
}

interface Props {
  properties: Property[];
  theme: 'dark' | 'light';
  onFilter: (filtered: Property[], query: string, chips: string[]) => void;
  onEditProperty?: (p: Property) => void;
  showResults?: boolean;
}

/** Parse Persian natural language */
function parsePersianQuery(q: string): { chips: string[]; filter: Partial<FilterState> } {
  const chips: string[] = [];
  const filter: Partial<FilterState> = {};
  let text = q.trim();
  if (!text) return { chips, filter };

  const priceUnderMatch = text.match(/(?:زیر|تا|حداکثر|کمتر از)\s*(\d+[\d.]*)\s*(میلیارد|میلیون|مگام|مگ)?/);
  if (priceUnderMatch) {
    let val = parseFloat(priceUnderMatch[1]);
    const unit = priceUnderMatch[2] || 'میلیون';
    if (unit.includes('میلیارد') || unit.includes('مگام')) val *= 1_000_000_000;
    else val *= 1_000_000;
    filter.maxPrice = val;
    chips.push(`💰 زیر ${priceUnderMatch[1]} ${unit}`);
    text = text.replace(priceUnderMatch[0], '');
  }
  const priceOverMatch = text.match(/(?:بالای|از|حداقل|بیشتر از)\s*(\d+[\d.]*)\s*(میلیارد|میلیون|مگام|مگ)?/);
  if (priceOverMatch && !priceOverMatch[0].includes('تا')) {
    let val = parseFloat(priceOverMatch[1]);
    const unit = priceOverMatch[2] || 'میلیون';
    if (unit.includes('میلیارد') || unit.includes('مگام')) val *= 1_000_000_000;
    else val *= 1_000_000;
    filter.minPrice = val;
    chips.push(`💰 بالای ${priceOverMatch[1]} ${unit}`);
    text = text.replace(priceOverMatch[0], '');
  }
  const areaRangeMatch = text.match(/(\d+)\s*(?:تا|الی|تا)\s*(\d+)\s*(?:متر|متراژ)?/);
  if (areaRangeMatch) {
    filter.minArea = parseInt(areaRangeMatch[1]);
    filter.maxArea = parseInt(areaRangeMatch[2]);
    chips.push(`📐 ${areaRangeMatch[1]} تا ${areaRangeMatch[2]} متر`);
    text = text.replace(areaRangeMatch[0], '');
  }
  const areaSingleMatch = text.match(/(\d+)\s*(?:متری|متر)(?!\s*(?:مربع|م))/);
  if (areaSingleMatch && !areaRangeMatch) {
    const val = parseInt(areaSingleMatch[1]);
    filter.maxArea = val + 10; filter.minArea = Math.max(0, val - 10);
    chips.push(`📐 حدود ${val} متر`);
    text = text.replace(areaSingleMatch[0], '');
  }
  const bedroomMap: Record<string, number> = {
    'یک': 1, '۱': 1, '1': 1, 'ی': 1, 'تک': 1,
    'دو': 2, '۲': 2, '2': 2, 'د': 2,
    'سه': 3, '۳': 3, '3': 3, 'س': 3,
    'چهار': 4, '۴': 4, '4': 4, 'چ': 4,
    'پنج': 5, '۵': 5, '5': 5,
  };
  const bedroomMatch = text.match(/(یک|دو|سه|چهار|پنج|۱|۲|۳|۴|۵|1|2|3|4|5|ی|د|س|چ)\s*(خواب|خوابه|اتاق)/);
  if (bedroomMatch) {
    filter.bedrooms = bedroomMap[bedroomMatch[1]] || parseInt(bedroomMatch[1]) || 0;
    chips.push(`🛏️ ${bedroomMatch[1]} خوابه`);
    text = text.replace(bedroomMatch[0], '');
  }
  const nhoodMatch = text.match(/(?:منطقه|محله)\s*(\S+)/);
  if (nhoodMatch) {
    filter.neighborhoods = [nhoodMatch[1].trim()];
    chips.push(`📍 ${nhoodMatch[1].trim()}`);
    text = text.replace(nhoodMatch[0], '');
  }
  if (text.includes('فروش') || text.includes('خرید')) {
    filter.dealType = 'SALE';
    if (!chips.some(c => c.includes('فروش'))) chips.push('🏠 فروش');
  }
  if (text.includes('رهن') || text.includes('اجاره')) {
    filter.dealType = 'RENT';
    if (!chips.some(c => c.includes('رهن'))) chips.push('🔑 رهن/اجاره');
  }
  return { chips, filter };
}

/** Convert filter to chips for slider-based filters */
function filterToChips(f: Partial<FilterState>): string[] {
  const chips: string[] = [];
  if (f.minPrice || f.maxPrice) {
    const min = f.minPrice ? (f.minPrice / 1_000_000_000 >= 1 ? (f.minPrice / 1_000_000_000).toFixed(1) + ' میلیارد' : (f.minPrice / 1_000_000).toFixed(0) + ' میلیون') : '';
    const max = f.maxPrice ? (f.maxPrice / 1_000_000_000 >= 1 ? (f.maxPrice / 1_000_000_000).toFixed(1) + ' میلیارد' : (f.maxPrice / 1_000_000).toFixed(0) + ' میلیون') : '';
    if (min && max) chips.push(`💰 ${min} تا ${max}`);
    else if (min) chips.push(`💰 از ${min}`);
    else if (max) chips.push(`💰 تا ${max}`);
  }
  if (f.minArea) chips.push(`📐 از ${f.minArea} متر`);
  if (f.maxArea) chips.push(`📐 تا ${f.maxArea} متر`);
  if (f.bedrooms) chips.push(`🛏️ ${f.bedrooms} خواب`);
  if (f.dealType) chips.push(f.dealType === 'SALE' ? '🏠 فروش' : '🔑 رهن');
  return chips;
}

export default function SmartFilterBar({ properties, theme, onFilter, onEditProperty, showResults = true }: Props) {
  const [query, setQuery] = useState('');
  const [chips, setChips] = useState<string[]>([]);
  const [activeFilters, setActiveFilters] = useState<Partial<FilterState>>({});
  const [panelOpen, setPanelOpen] = useState(false);
  const [sliderMinPrice, setSliderMinPrice] = useState(0);
  const [sliderMaxPrice, setSliderMaxPrice] = useState(100);
  const [sliderMinArea, setSliderMinArea] = useState(0);
  const [sliderMaxArea, setSliderMaxArea] = useState(500);
  const [manualMinPrice, setManualMinPrice] = useState('');
  const [manualMaxPrice, setManualMaxPrice] = useState('');
  const [selectedBedrooms, setSelectedBedrooms] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const inputBg = theme === 'dark' ? 'bg-slate-800/60 border-slate-600/30 text-white placeholder-[#10B981]/60' : 'bg-white/80 border-slate-200/50 text-slate-800 placeholder-slate-400';
  const panelBg = theme === 'dark' ? 'bg-slate-900/95 border-slate-600/30' : 'bg-white/95 border-slate-200/50';

  // Find max property price for slider scale
  const maxPriceInData = useMemo(() => {
    const prices = properties.map(p => p.price || 0);
    const max = Math.max(...prices, 10_000_000_000);
    return Math.ceil(max / 1_000_000_000); // in billions
  }, [properties]);

  // Apply filters (text + sliders)
  const filtered = useMemo(() => {
    let result = [...properties];

    if (activeFilters.neighborhoods?.length) {
      result = result.filter(p => activeFilters.neighborhoods!.some(n => p.neighborhood.includes(n)));
    }
    if (activeFilters.minArea !== null) result = result.filter(p => p.area >= activeFilters.minArea!);
    if (activeFilters.maxArea !== null) result = result.filter(p => p.area <= activeFilters.maxArea!);
    if (activeFilters.bedrooms !== null) result = result.filter(p => p.bedrooms === activeFilters.bedrooms);
    if (activeFilters.maxPrice !== null) result = result.filter(p => (p.price || 0) <= activeFilters.maxPrice!);
    if (activeFilters.minPrice !== null) result = result.filter(p => (p.price || 0) >= activeFilters.minPrice!);
    if (activeFilters.dealType !== null) result = result.filter(p => p.dealType === activeFilters.dealType);

    // Slider filters (applied regardless of text query)
    if (sliderMinPrice > 0) result = result.filter(p => (p.price || 0) >= sliderMinPrice * 1_000_000_000);
    if (sliderMaxPrice < maxPriceInData) result = result.filter(p => (p.price || 0) <= sliderMaxPrice * 1_000_000_000);
    if (sliderMinArea > 0) result = result.filter(p => p.area >= sliderMinArea);
    if (sliderMaxArea < 500) result = result.filter(p => p.area <= sliderMaxArea);
    if (selectedBedrooms !== null) result = result.filter(p => p.bedrooms === selectedBedrooms);

    return result;
  }, [properties, activeFilters, sliderMinPrice, sliderMaxPrice, sliderMinArea, sliderMaxArea, selectedBedrooms]);

  // Sync slider filters to chips
  const sliderChips = useMemo(() => {
    const state: Partial<FilterState> = {};
    if (sliderMinPrice > 0 || sliderMaxPrice < maxPriceInData) {
      state.minPrice = sliderMinPrice > 0 ? sliderMinPrice * 1_000_000_000 : undefined;
      state.maxPrice = sliderMaxPrice < maxPriceInData ? sliderMaxPrice * 1_000_000_000 : undefined;
    }
    if (sliderMinArea > 0 || sliderMaxArea < 500) {
      state.minArea = sliderMinArea > 0 ? sliderMinArea : undefined;
      state.maxArea = sliderMaxArea < 500 ? sliderMaxArea : undefined;
    }
    if (selectedBedrooms) state.bedrooms = selectedBedrooms;
    return filterToChips(state);
  }, [sliderMinPrice, sliderMaxPrice, sliderMinArea, sliderMaxArea, selectedBedrooms, maxPriceInData]);

  const allChips = [...new Set([...chips, ...sliderChips])];

  useEffect(() => { onFilter(filtered, query, allChips); }, [filtered, query, allChips]);

  const handleClearFilters = () => {
    setSliderMinPrice(0); setSliderMaxPrice(maxPriceInData);
    setSliderMinArea(0); setSliderMaxArea(500);
    setSelectedBedrooms(null);
    setManualMinPrice(''); setManualMaxPrice('');
    setQuery(''); setChips([]); setActiveFilters({});
  };

  const applyManualPrice = () => {
    const min = parseFloat(manualMinPrice) || 0;
    const max = parseFloat(manualMaxPrice) || 0;
    if (min > 0) {
      const val = manualMinPrice.includes('میلیارد') ? min * 1_000_000_000 : manualMinPrice.includes('میلیون') ? min * 1_000_000 : min >= 100 ? min * 1_000_000 : min * 1_000_000_000;
      setSliderMinPrice(val / 1_000_000_000);
    }
    if (max > 0) {
      const val = manualMaxPrice.includes('میلیارد') ? max * 1_000_000_000 : manualMaxPrice.includes('میلیون') ? max * 1_000_000 : max >= 100 ? max * 1_000_000 : max * 1_000_000_000;
      setSliderMaxPrice(val / 1_000_000_000);
    }
  };

  const hasAnyFilter = sliderMinPrice > 0 || sliderMaxPrice < maxPriceInData || sliderMinArea > 0 || sliderMaxArea < 500 || selectedBedrooms !== null || query.trim().length > 0;

  return (
    <div className="w-full">
      {/* ─── Search bar + toggle panel ─── */}
      <div className="flex items-center gap-2">
        <div className={`flex-1 flex items-center gap-2 rounded-2xl border px-4 py-2.5 transition-all ${inputBg} ${allChips.length > 0 ? 'ring-2 ring-[#D4AF37]/30 border-[#D4AF37]/30' : ''}`}>
          <Sparkles size={16} className="text-[#D4AF37] shrink-0" />
          <input ref={inputRef} type="text" value={query}
            onChange={e => {
              const val = e.target.value;
              setQuery(val);
              if (val.trim().length >= 2) {
                const parsed = parsePersianQuery(val);
                setChips(parsed.chips);
                setActiveFilters(parsed.filter);
              } else {
                setChips([]);
                setActiveFilters({});
              }
            }}
            placeholder="🔍 جستجو: «منطقه ۲ دو خواب زیر ۶ میلیارد»"
            className="flex-1 bg-transparent border-none outline-none text-sm font-medium"
            dir="rtl" />
          {query && (
            <button onClick={() => { setQuery(''); setChips([]); setActiveFilters({}); }} className="p-1 rounded-lg hover:bg-gray-500/20 transition-all cursor-pointer text-slate-400 hover:text-red-400">
              <X size={14} />
            </button>
          )}
        </div>
        <button onClick={() => setPanelOpen(!panelOpen)}
          className={`px-3 py-2.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${panelOpen
            ? 'bg-[#D4AF37]/20 border-[#D4AF37]/30 text-[#D4AF37]'
            : theme === 'dark' ? 'bg-gray-800/80 border-gray-700/50 text-gray-300 hover:bg-gray-700/80' : 'bg-white/80 border-slate-200/50 text-slate-600 hover:bg-slate-100'
          }`}>
          <Filter size={14} />
          <span className="hidden sm:inline">فیلتر</span>
          {panelOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>

      {/* ─── Filter panel ─── */}
      {panelOpen && (
        <div className={`mt-2 rounded-2xl border p-4 transition-all animate-fade-in ${panelBg}`}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {/* Price slider */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <DollarSign size={13} className="text-[#D4AF37]" />
                <span className="text-xs font-bold">قیمت (میلیارد)</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <input type="number" placeholder="از" value={manualMinPrice}
                  onChange={e => setManualMinPrice(e.target.value)}
                  className={`w-16 px-2 py-1 rounded-lg border text-center text-xs outline-none ${inputBg}`} />
                <span>تا</span>
                <input type="number" placeholder="تا" value={manualMaxPrice}
                  onChange={e => setManualMaxPrice(e.target.value)}
                  className={`w-16 px-2 py-1 rounded-lg border text-center text-xs outline-none ${inputBg}`} />
                <button onClick={applyManualPrice} className="px-2 py-1 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] text-[10px] font-bold cursor-pointer hover:bg-[#D4AF37]/30">اعمال</button>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>{sliderMinPrice} میلیارد</span>
                  <span>{sliderMaxPrice} میلیارد</span>
                </div>
                <input type="range" min={0} max={maxPriceInData} step={0.5} value={sliderMinPrice}
                  onChange={e => setSliderMinPrice(Math.min(parseFloat(e.target.value), sliderMaxPrice))}
                  className="w-full accent-[#D4AF37] h-1.5 cursor-pointer" />
                <input type="range" min={0} max={maxPriceInData} step={0.5} value={sliderMaxPrice}
                  onChange={e => setSliderMaxPrice(Math.max(parseFloat(e.target.value), sliderMinPrice))}
                  className="w-full accent-[#D4AF37] h-1.5 cursor-pointer" />
              </div>
            </div>

            {/* Area slider */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Maximize2 size={13} className="text-[#10b981]" />
                <span className="text-xs font-bold">متراژ</span>
              </div>
              <div className="flex justify-between text-[9px] text-slate-500">
                <span>{sliderMinArea} متر</span>
                <span>{sliderMaxArea} متر</span>
              </div>
              <input type="range" min={0} max={500} step={5} value={sliderMinArea}
                onChange={e => setSliderMinArea(Math.min(parseInt(e.target.value), sliderMaxArea))}
                className="w-full accent-[#10b981] h-1.5 cursor-pointer" />
              <input type="range" min={0} max={500} step={5} value={sliderMaxArea}
                onChange={e => setSliderMaxArea(Math.max(parseInt(e.target.value), sliderMinArea))}
                className="w-full accent-[#10b981] h-1.5 cursor-pointer" />
            </div>

            {/* Bedrooms */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Bed size={13} className="text-[#8b5cf6]" />
                <span className="text-xs font-bold">خواب</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n}
                    onClick={() => setSelectedBedrooms(selectedBedrooms === n ? null : n)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedBedrooms === n
                        ? 'bg-[#8b5cf6]/30 text-[#8b5cf6] border border-[#8b5cf6]/40 shadow-sm'
                        : theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    } border`}>
                    {n === 5 ? '۵+' : n}
                  </button>
                ))}
                {selectedBedrooms !== null && (
                  <button onClick={() => setSelectedBedrooms(null)}
                    className="px-2 py-1.5 rounded-lg text-[10px] font-bold text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer">
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
            <span className="text-xs text-slate-500">
              <span className="font-bold text-[var(--color-text)]">{filtered.length}</span> ملک منطبق
            </span>
            <button onClick={handleClearFilters}
              className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all cursor-pointer">
              پاک کردن فیلترها
            </button>
          </div>
        </div>
      )}

      {/* ─── Filter chips ─── */}
      {allChips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {allChips.map((chip, i) => (
            <span key={i}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
              {chip}
            </span>
          ))}
          <span className="text-[10px] text-slate-500 self-center mr-1">{filtered.length} نتیجه</span>
        </div>
      )}

      {/* ─── Inline results ─── */}
      {showResults && hasAnyFilter && filtered.length > 0 && (
        <div className="mt-3 space-y-1 max-h-60 overflow-y-auto no-scrollbar">
          {filtered.slice(0, 6).map(p => (
            <div key={p.id}
              className="flex items-center justify-between p-2.5 rounded-xl glass hover:bg-white/5 transition-all cursor-pointer"
              onClick={() => onEditProperty?.(p)}>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold truncate flex items-center gap-1">
                  {p.status === 'AVAILABLE' ? '🟢' : p.status === 'SOLD' ? '🔴' : '⏳'} {p.title}
                </p>
                <p className="text-[9px] text-[var(--color-text-muted)]">{p.neighborhood} · {p.area}m² · {p.bedrooms} خواب · {p.dealType === 'SALE' ? 'فروش' : 'رهن'}</p>
              </div>
              <p className="text-xs font-bold shrink-0 mr-2 flex items-center gap-1">
                {p.price ? formatPrice(p.price) : '---'}
                <ExternalLink size={10} className="text-[var(--color-text-muted)]" />
              </p>
            </div>
          ))}
          {filtered.length > 6 && (
            <p className="text-[10px] text-[var(--color-text-muted)] text-center pt-1">+ {filtered.length - 6} ملک دیگر</p>
          )}
        </div>
      )}
      {showResults && hasAnyFilter && filtered.length === 0 && (
        <p className="text-xs text-[var(--color-text-muted)] text-center py-4 mt-2">هیچ ملکی یافت نشد</p>
      )}
    </div>
  );
}
