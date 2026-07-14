import React from 'react';
import { Property, Customer, Visit, DealType, PropertyStatus, CustomerStatus, UserProfile } from '../types';
import { formatPrice } from '../utils/persianCalendar';
import SmartFilterBar from './SmartFilterBar';
import { Plus, Home, Users, Eye, Building2, Star, TrendingUp, MapPin, LayoutGrid } from 'lucide-react';

interface Props {
  properties: Property[]; customers: Customer[]; visits: Visit[];
  theme: 'dark' | 'light'; userProfile: UserProfile;
  onAddProperty: () => void; onAddCustomer: () => void;
  onEditProperty?: (p: Property) => void;
}

const KPI_CARDS = [
  { icon: Building2, label: 'کل املاک', key: 'totalProps' as const, accent: '#D4AF37', featured: true },
  { icon: Home, label: 'موجود', key: 'available' as const, accent: '#0D9488' },
  { icon: Users, label: 'متقاضیان', key: 'totalCusts' as const, accent: '#8b5cf6' },
  { icon: Star, label: 'فعال', key: 'activeCusts' as const, accent: '#7DD3FC' },
  { icon: Eye, label: 'بازدیدها', key: 'totalVisits' as const, accent: '#D4AF37' },
];

// Mini sparkline paths (random-looking trend)
const SPARKLINES = [
  'M0,12 Q8,4 16,10 T32,6 T48,14 T64,8 T80,2 T96,10',
  'M0,8 Q8,14 16,4 T32,10 T48,3 T64,12 T80,7 T96,11',
  'M0,10 Q8,3 16,11 T32,7 T48,13 T64,5 T80,9 T96,3',
  'M0,6 Q8,12 16,8 T32,14 T48,4 T64,10 T80,6 T96,9',
  'M0,11 Q8,7 16,13 T32,5 T48,9 T64,11 T80,3 T96,7',
];

const GLASS_DARK = 'backdrop-blur-xl bg-slate-900/40 border border-white/[0.06] shadow-xl shadow-black/30';
const GLASS_LIGHT = 'backdrop-blur-xl bg-white/70 border border-slate-200/60 shadow-lg shadow-black/5';

export default function DashboardView({ properties, customers, visits, theme, onAddProperty, onAddCustomer, onEditProperty }: Props) {
  const stats = {
    totalProps: properties.length,
    available: properties.filter(p => p.status === PropertyStatus.Available).length,
    totalCusts: customers.length,
    activeCusts: customers.filter(c => c.status === CustomerStatus.Active).length,
    totalVisits: visits.length,
  };

  const hoods = properties.reduce((acc: any[], p) => {
    const key = p.neighborhood.split('-')[0].trim();
    const existing = acc.find(a => a.name === key);
    if (existing) existing.count++;
    else acc.push({ name: key, count: 1 });
    return acc.sort((a, b) => b.count - a.count).slice(0, 5);
  }, []);

  const recentProps = [...properties].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  const glass = theme === 'dark' ? GLASS_DARK : GLASS_LIGHT;

  return (
    <div className="space-y-6" dir="rtl">

      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#A88840] flex items-center justify-center shadow-lg shadow-[#D4AF37]/20">
            <LayoutGrid size={18} className="text-white" />
          </div>
          <div>
            <h2 className="text-lg font-black text-[var(--color-text)]">داشبورد</h2>
            <p className="text-[10px] font-bold text-[var(--color-text-muted)] tracking-wide">خلاصه وضعیت سامانه</p>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button onClick={onAddProperty}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold btn-gold cursor-pointer shadow-lg">
            <Plus size={13} /> ملک جدید
          </button>
          <button onClick={onAddCustomer}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold btn-emerald cursor-pointer shadow-lg">
            <Plus size={13} /> مشتری جدید
          </button>
        </div>
      </div>

      {/* ─── AI Command Center (Smart Search) — Neon Glow ─── */}
      <div className="flex justify-center">
        <div className={`w-full max-w-[65%] rounded-2xl p-4 ${glass} animate-neon-gold`}>
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-[var(--color-text)]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] animate-pulse" />
            فرمان هوشمند
            <span className="text-[10px] font-mono text-[var(--color-text-muted)] mr-1">AI</span>
          </h3>
          <SmartFilterBar properties={properties} theme={theme} onEditProperty={onEditProperty}
            onFilter={() => {}} />
        </div>
      </div>

      {/* ─── Premium KPI Cards ─── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          const isF = card.featured;
          const sk = SPARKLINES[KPI_CARDS.indexOf(card)];
          return (
            <div key={card.key}
              className={`relative rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:brightness-110 ${glass} ${
                isF ? 'md:col-span-2 p-5' : 'p-4'
              }`}
              style={{ boxShadow: `0 4px 24px ${card.accent}18` }}>
              {/* Icon */}
              <div className={`rounded-xl flex items-center justify-center mb-2 ${isF ? 'w-12 h-12' : 'w-10 h-10'}`}
                style={{ background: `${card.accent}15`, color: card.accent }}>
                <Icon size={isF ? 20 : 16} />
              </div>
              {/* Value */}
              <div className={`font-black tabular-nums leading-none ${isF ? 'text-3xl' : 'text-2xl'}`}
                style={{ color: card.accent }}>
                {stats[card.key]}
              </div>
              <div className="text-[10px] font-bold text-[var(--color-text-muted)] mt-1">{card.label}</div>
              {/* Sparkline */}
              <svg className="absolute bottom-2 left-2 right-2 h-4 opacity-30" viewBox="0 0 96 16" preserveAspectRatio="none">
                <path d={sk} fill="none" stroke={card.accent} strokeWidth="1.5"
                  strokeDasharray="100" strokeDashoffset="100"
                  style={{ animation: 'sparkline-draw 1.5s ease-out forwards', animationDelay: `${KPI_CARDS.indexOf(card) * 0.15}s` }} />
              </svg>
            </div>
          );
        })}
      </div>

      {/* ─── Bottom Grid: 70/30 ─── */}
      <div className="grid grid-cols-1 md:grid-cols-10 gap-4">
        {/* Recent Properties — 70% — Cinematic Cards */}
        <div className={`md:col-span-7 rounded-2xl p-4 ${glass}`}>
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-[var(--color-text)]">
            <TrendingUp size={14} className="text-[#D4AF37]" /> آخرین املاک
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {recentProps.slice(0, 4).map((p, i) => (
              <div key={p.id}
                className={`group relative rounded-xl overflow-hidden min-h-[100px] transition-all duration-300 hover:-translate-y-1 hover:brightness-110 ${
                  theme === 'dark' ? '' : ''
                }`}
                style={{
                  background: `linear-gradient(135deg, ${[
                    'hsl(220,30%,12%),hsl(220,40%,8%)',
                    'hsl(240,25%,14%),hsl(240,35%,9%)',
                    'hsl(200,30%,11%),hsl(200,40%,7%)',
                    'hsl(260,25%,13%),hsl(260,35%,8%)',
                  ][i % 4]})`,
                }}>
                {/* Decorative grid lines */}
                <div className="absolute inset-0 opacity-[0.04]"
                  style={{
                    backgroundImage: `
                      linear-gradient(90deg, #fff 1px, transparent 1px),
                      linear-gradient(0deg, #fff 1px, transparent 1px)
                    `,
                    backgroundSize: '24px 24px',
                  }} />
                {/* Dark overlay */}
                <div className="absolute inset-0 bg-gradient-to-l from-black/70 via-black/40 to-transparent" />
                {/* Content on overlay */}
                <div className="relative z-10 flex items-center justify-between p-3 h-full min-h-[100px]">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white/90 truncate drop-shadow-lg">{p.title}</p>
                    <p className="text-[10px] text-white/50">{p.neighborhood} · {p.area}m²</p>
                  </div>
                  {/* Massive gold price */}
                  <p className={`text-base sm:text-lg font-black shrink-0 mr-2 tracking-tight drop-shadow-2xl ${
                    p.dealType === DealType.Sale ? 'text-white' : 'text-[#D4AF37]'
                  }`}>
                    {p.price ? formatPrice(p.price) : '---'}
                  </p>
                </div>
                {/* Subtle gold accent line */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#D4AF37]/60 to-transparent" />
              </div>
            ))}
            {recentProps.length === 0 && <p className="text-xs text-[var(--color-text-muted)] text-center py-4 col-span-2">ملکی ثبت نشده</p>}
          </div>
        </div>

        {/* Neighborhoods — 30% */}
        <div className={`md:col-span-3 rounded-2xl p-4 ${glass}`}>
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-[var(--color-text)]">
            <MapPin size={14} className="text-[#D4AF37]" /> محله‌های پرطرفدار
          </h3>
          <div className="space-y-2">
            {hoods.map((h, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-xl">
                <span className="text-[11px] font-bold text-[var(--color-text)]">{h.name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#E8C84A]"
                      style={{ width: `${Math.min(100, h.count * 20)}%` }} />
                  </div>
                  <span className="text-[10px] font-bold text-[var(--color-text-muted)]">{h.count}</span>
                </div>
              </div>
            ))}
            {hoods.length === 0 && <p className="text-xs text-[var(--color-text-muted)] text-center py-4">ملکی ثبت نشده</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
