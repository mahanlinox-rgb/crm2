import React, { useState } from 'react';
import { Property, UserProfile } from '../types';
import { QAEMSHAHR_NEIGHBORHOODS, getNeighborhoodById, getAmenitiesByNeighborhood, getNeighborhoodScore, estimatePropertyValue, QaemshahrNeighborhood } from '../utils/qaemshahrData';
import { formatPrice } from '../utils/persianCalendar';
import { MapPin, Star, Building2, Bus, TreePine, Hospital, School, DollarSign, TrendingUp, Search, Shield, Info, CheckCircle } from 'lucide-react';

interface Props {
  properties: Property[];
  theme: 'dark' | 'light';
  userProfile: UserProfile;
  onSelectNeighborhood: (hoodId: string) => void;
}

export default function NeighborhoodsView({ properties, theme, userProfile, onSelectNeighborhood }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string | null>(null);

  const bg = theme === 'dark' ? 'bg-gray-900/80 border-gray-800/60 backdrop-blur-xl text-gray-100' : 'bg-white/80 border-slate-200/60 backdrop-blur-xl text-slate-800';
  const cardBg = theme === 'dark' ? 'bg-gray-800/50 border-gray-800/60' : 'bg-slate-50 border-slate-200/60';
  const inputBg = theme === 'dark' ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-slate-50 border-slate-200 text-slate-800';

  const districts = ['ALL', ...new Set(QAEMSHAHR_NEIGHBORHOODS.map(n => n.district))];

  const neighborhoods = QAEMSHAHR_NEIGHBORHOODS.filter(n => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!n.name.includes(q) && !n.aliases.some(a => a.includes(q)) && !n.description.includes(q)) return false;
    }
    if (selectedDistrict !== 'ALL' && n.district !== selectedDistrict) return false;
    return true;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-amber-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getPropertiesInNeighborhood = (hoodName: string): Property[] => {
    return properties.filter(p => p.neighborhood.includes(hoodName));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className={`text-xl font-black flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
          <MapPin size={20} className="text-amber-500" /> محله‌های قائمشهر
        </h2>
        <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-500'}`}>
          {QAEMSHAHR_NEIGHBORHOODS.length} محله
        </span>
      </div>

      {/* Search & Filter */}
      <div className={`rounded-2xl border p-3 ${bg}`}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="جستجوی محله، منطقه..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className={`w-full pr-9 pl-3 py-2 rounded-xl text-xs border outline-none transition-all focus:ring-2 focus:ring-blue-500/30 ${inputBg}`} />
          </div>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {districts.map(d => (
              <button key={d} onClick={() => setSelectedDistrict(d)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedDistrict === d ? 'bg-gradient-to-l from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20' : theme === 'dark' ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}>
                {d === 'ALL' ? 'همه' : d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Neighborhood Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {neighborhoods.map(hood => {
          const score = getNeighborhoodScore(hood.id);
          const propsInHood = getPropertiesInNeighborhood(hood.name);
          const isFavorite = userProfile.favoriteNeighborhoods.includes(hood.id);
          const isSelected = selectedNeighborhood === hood.id;

          return (
            <div key={hood.id}
              onClick={() => setSelectedNeighborhood(isSelected ? null : hood.id)}
              className={`rounded-2xl border p-4 transition-all duration-200 cursor-pointer card-hover ${
                isSelected
                  ? theme === 'dark' ? 'border-amber-500/50 bg-amber-500/10 ring-1 ring-amber-500/20' : 'border-blue-500/50 bg-blue-500/5 ring-1 ring-blue-500/20'
                  : bg
              }`}>
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    hood.district === 'مرکز' ? 'bg-blue-100 text-blue-700' :
                    hood.district === 'شمال' ? 'bg-green-100 text-green-700' :
                    hood.district === 'غرب' ? 'bg-amber-100 text-amber-700' :
                    hood.district === 'شرق' ? 'bg-purple-100 text-purple-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-black">{hood.name}</p>
                    <p className="text-[9px] text-slate-500">{hood.district}</p>
                  </div>
                </div>
                {isFavorite && <Star size={14} className="text-amber-500 fill-amber-500" />}
              </div>

              {/* Score */}
              <div className="flex items-center gap-2 mb-3">
                <div className={`flex-1 h-1.5 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-slate-200'} overflow-hidden`}>
                  <div className={`h-full rounded-full ${score.totalScore >= 80 ? 'bg-green-500' : score.totalScore >= 60 ? 'bg-amber-500' : 'bg-orange-500'}`}
                    style={{ width: `${score.totalScore}%` }}></div>
                </div>
                <span className={`text-[10px] font-black ${getScoreColor(score.totalScore)}`}>{score.totalScore}</span>
              </div>

              {/* Info */}
              <div className="space-y-1.5 text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">قیمت هر متر</span>
                  <span className="font-bold">{Math.round(hood.avgPricePerMeter.min / 1000000)}-{Math.round(hood.avgPricePerMeter.max / 1000000)} میلیون</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">نوع بافت</span>
                  <span className="font-bold">{hood.areaType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">تراکم جمعیت</span>
                  <span className="font-bold">{hood.populationDensity}</span>
                </div>
              </div>

              {/* Amenities */}
              <div className="flex flex-wrap gap-1 mt-3">
                {hood.amenities.slice(0, 4).map((a, i) => (
                  <span key={i} className={`px-1.5 py-0.5 rounded-md text-[8px] font-bold ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-slate-100 text-slate-600'}`}>{a}</span>
                ))}
                {hood.amenities.length > 4 && <span className="px-1.5 py-0.5 rounded-md text-[8px] font-bold bg-amber-100 text-amber-700">+{hood.amenities.length - 4}</span>}
              </div>

              {/* Properties count */}
              {propsInHood.length > 0 && (
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-200 dark:border-gray-800">
                  <span className="text-[10px] text-slate-500"><Building2 size={10} className="inline" /> {propsInHood.length} ملک</span>
                  <span className={`text-[10px] font-bold ${propsInHood.length > 0 ? 'text-blue-600' : ''}`}>
                    از {(propsInHood.reduce((s, p) => s + (p.price || 0), 0) / Math.max(propsInHood.length, 1) / 1000000).toFixed(0)} میلیون
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Neighborhood Detail */}
      {selectedNeighborhood && (() => {
        const hood = getNeighborhoodById(selectedNeighborhood);
        if (!hood) return null;
        const score = getNeighborhoodScore(selectedNeighborhood);
        const amenities = getAmenitiesByNeighborhood(selectedNeighborhood);
        const propsInHood = getPropertiesInNeighborhood(hood.name);
        const avgPrice = estimatePropertyValue(selectedNeighborhood, 100, 2, 1398, ['PARKING', 'ELEVATOR']);

        return (
          <div className={`rounded-2xl border p-6 animate-fade-in ${bg}`}>
            {/* Detail Header */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-2xl shadow-xl shadow-amber-500/20">
                <MapPin size={24} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black">{hood.name}</h3>
                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-slate-500'}`}>{hood.description}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">{hood.district}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">{hood.areaType}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">{hood.populationDensity}</span>
                </div>
              </div>
              <div className="text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black ${getScoreColor(score.totalScore)} ${theme === 'dark' ? 'bg-gray-800' : 'bg-slate-100'}`}>
                  {score.totalScore}
                </div>
                <p className="text-[9px] text-slate-500 mt-1">امتیاز</p>
              </div>
            </div>

            {/* Score Categories */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {score.categories.map((c, i) => (
                <div key={i} className={`rounded-xl p-3 text-center ${cardBg}`}>
                  <p className={`text-lg font-black ${getScoreColor(c.score * 10)}`}>{c.score}/10</p>
                  <p className={`text-[9px] ${theme === 'dark' ? 'text-gray-400' : 'text-slate-500'}`}>{c.name}</p>
                </div>
              ))}
            </div>

            {/* Price Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className={`rounded-xl p-4 ${cardBg}`}>
                <p className="text-[10px] text-slate-500">قیمت خرید (هر متر)</p>
                <p className="text-lg font-black gradient-text-gold">{Math.round(hood.avgPricePerMeter.min / 1000000)} - {Math.round(hood.avgPricePerMeter.max / 1000000)} <span className="text-xs text-slate-500">میلیون</span></p>
              </div>
              <div className={`rounded-xl p-4 ${cardBg}`}>
                <p className="text-[10px] text-slate-500">رهن و اجاره (هر متر)</p>
                <p className="text-lg font-black gradient-text-blue">{Math.round(hood.avgRentPerMeter.min / 10000)} - {Math.round(hood.avgRentPerMeter.max / 10000)} <span className="text-xs text-slate-500">هزار</span></p>
              </div>
              <div className={`rounded-xl p-4 ${cardBg}`}>
                <p className="text-[10px] text-slate-500">تخمین قیمت (۱۰۰ متری)</p>
                <p className="text-lg font-black text-green-600">{Math.round(avgPrice.avg / 1000000)} <span className="text-xs text-slate-500">میلیون</span></p>
                <p className={`text-[9px] ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>دقت: {avgPrice.confidence}</p>
              </div>
            </div>

            {/* Nearby Amenities */}
            {amenities.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-3 flex items-center gap-2"><Hospital size={14} /> مراکز مهم اطراف</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {amenities.map(a => (
                    <div key={a.id} className={`flex items-center gap-2 p-2 rounded-xl ${cardBg}`}>
                      <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] ${
                        a.type === 'بیمارستان' ? 'bg-red-100 text-red-700' :
                        a.type === 'دانشگاه' ? 'bg-purple-100 text-purple-700' :
                        a.type === 'پارک' ? 'bg-green-100 text-green-700' :
                        a.type === 'بانک' ? 'bg-blue-100 text-blue-700' :
                        a.type === 'بازار' ? 'bg-amber-100 text-amber-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {a.type === 'بیمارستان' ? '🏥' : a.type === 'دانشگاه' ? '🎓' : a.type === 'پارک' ? '🌳' : a.type === 'بانک' ? '🏦' : a.type === 'بازار' ? '🏪' : '📍'}
                      </span>
                      <div>
                        <p className="text-[10px] font-bold">{a.name}</p>
                        <p className="text-[8px] text-slate-500">{a.type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Properties in this neighborhood */}
            {propsInHood.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-bold mb-3 flex items-center gap-2"><Building2 size={14} /> املاک موجود در این محله</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {propsInHood.slice(0, 4).map(p => (
                    <div key={p.id} className={`flex items-center justify-between p-3 rounded-xl ${cardBg}`}>
                      <div>
                        <p className="text-xs font-bold">{p.title}</p>
                        <p className="text-[9px] text-slate-500">{p.area}m² | {p.bedrooms} خواب</p>
                      </div>
                      <span className={`text-xs font-bold ${p.dealType === 'SALE' ? 'text-blue-600' : 'text-amber-600'}`}>
                        {p.price ? formatPrice(p.price) : formatPrice(p.deposit)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transport & Access */}
            <div className="flex items-center gap-4 text-[10px]">
              <span className="flex items-center gap-1"><Bus size={12} className="text-slate-400" /> حمل و نقل: {hood.transportScore}/10</span>
              <span className="flex items-center gap-1"><TreePine size={12} className="text-slate-400" /> فضای سبز: {hood.greenSpaceScore}/10</span>
              <span className="flex items-center gap-1"><MapPin size={12} className="text-slate-400" /> دسترسی: {hood.accessScore}/10</span>
            </div>
          </div>
        );
      })()}

      {neighborhoods.length === 0 && (
        <div className={`text-center py-16 ${theme === 'dark' ? 'text-gray-500' : 'text-slate-400'}`}>
          <MapPin size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg font-bold">محله‌ای یافت نشد</p>
          <p className="text-xs mt-2">مورد دیگری برای جستجو امتحان کنید</p>
        </div>
      )}
    </div>
  );
}
