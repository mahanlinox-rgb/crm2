import React from 'react';
import { LayoutDashboard, Building2, Users, CheckSquare, Calendar, Calculator, Map, Globe, CreditCard, Settings, ChevronLeft, ChevronRight, Crown } from 'lucide-react';
import { UserProfile } from '../types';

type Tab = 'dashboard' | 'properties' | 'customers' | 'matching' | 'visits' | 'calculator' | 'neighborhoods' | 'map' | 'commission' | 'backup';

interface Props {
  tabs: { id: Tab; label: string; icon: React.ReactNode }[];
  currentTab: Tab; theme: 'dark' | 'light'; userProfile: UserProfile;
  collapsed: boolean; onToggleCollapse: () => void;
  onTabChange: (tab: Tab) => void; onProfileClick: () => void;
}

export default function Sidebar({ tabs, currentTab, theme, userProfile, collapsed, onToggleCollapse, onTabChange, onProfileClick }: Props) {
  return (
    <aside className={`hidden lg:flex flex-col shrink-0 relative my-3 mr-3 rounded-2xl border overflow-hidden transition-all duration-300 h-[calc(100vh-24px)] ${
      collapsed ? 'w-16' : 'w-64'
    } ${
      theme === 'dark'
        ? 'bg-[var(--color-card)]/90 border-[var(--color-glass-border)] backdrop-blur-xl shadow-2xl shadow-black/40'
        : 'bg-white/90 border-slate-200/60 backdrop-blur-xl shadow-xl'
    }`}>

      {/* Logo + Toggle */}
      <div className={`flex items-center gap-3 ${collapsed ? 'p-3 justify-center' : 'p-4'} border-b ${
        theme === 'dark' ? 'border-white/5' : 'border-slate-200/60'
      }`}>
        <img src="/logo.png" alt="لوگو" className={`rounded-xl shrink-0 shadow-lg ${collapsed ? 'w-9 h-9' : 'w-10 h-10'}`} />
        {!collapsed && (
          <div className="min-w-0">
            <h1 className="text-xs font-extrabold tracking-tight text-[var(--color-text)]">CRM<span className="text-[var(--color-accent)]">2</span></h1>
            <p className="text-[8px] tracking-wider truncate text-[var(--color-text-muted)]">سامانه مدیریت املاک</p>
          </div>
        )}
        <button onClick={onToggleCollapse} className={`p-1 rounded-lg transition-colors cursor-pointer ${collapsed ? 'hidden' : ''} ${
          theme === 'dark' ? 'hover:bg-white/5 text-gray-500' : 'hover:bg-slate-100 text-slate-400'
        }`}>
          <ChevronRight size={14} />
        </button>
      </div>

      {collapsed && (
        <button onClick={onToggleCollapse} className={`p-2 flex justify-center cursor-pointer ${
          theme === 'dark' ? 'hover:bg-white/5 text-gray-500' : 'hover:bg-slate-100 text-slate-400'
        }`}>
          <ChevronLeft size={14} />
        </button>
      )}

      {/* Nav */}
      <nav className={`flex-1 overflow-y-auto ${collapsed ? 'p-2 space-y-1' : 'p-3 space-y-1'}`}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => onTabChange(tab.id)}
            className={`w-full flex items-center gap-3 transition-all duration-200 cursor-pointer group rounded-xl ${
              collapsed ? 'p-2.5 justify-center' : 'p-2.5 text-right'
            } ${
              currentTab === tab.id
                ? `bg-gradient-to-r from-[var(--color-accent)]/15 to-transparent text-[var(--color-accent)] font-bold ${collapsed ? '' : 'border-r-2 border-[var(--color-accent)]'}`
                : `${theme === 'dark' ? 'text-gray-400 hover:text-gray-200 hover:bg-white/5' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'}`
            }`}
            title={collapsed ? tab.label : undefined}>
            <span className={`${currentTab === tab.id ? 'scale-110' : ''} transition-transform shrink-0`}>{tab.icon}</span>
            {!collapsed && <span className="text-xs">{tab.label}</span>}
          </button>
        ))}
      </nav>

      {/* Profile */}
      <div className={`${collapsed ? 'p-2' : 'p-4'} border-t ${
        theme === 'dark' ? 'border-white/5' : 'border-slate-200/60'
      } shrink-0`}>
        <button onClick={onProfileClick}
          className={`w-full flex items-center gap-3 transition-all cursor-pointer rounded-xl ${
            collapsed ? 'p-1.5 justify-center' : 'p-2 text-right'
          } ${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-slate-100/50'}`}
          title={collapsed ? userProfile.name : undefined}>
          <div className={`rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-green)] flex items-center justify-center text-white font-black shrink-0 ${
            collapsed ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-xs'
          } shadow-lg`}>
            {userProfile.name.charAt(0)}
          </div>
          {!collapsed && (
            <div className="text-xs min-w-0">
              <p className="font-black truncate text-[var(--color-text)]">{userProfile.name}</p>
              <p className="text-[9px] text-[var(--color-text-muted)] truncate">{userProfile.title}</p>
            </div>
          )}
          {!collapsed && <Crown size={12} className="text-[var(--color-accent)] shrink-0 mr-auto" />}
        </button>
      </div>
    </aside>
  );
}
