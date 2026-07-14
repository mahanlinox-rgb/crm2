import React from 'react';
import { Menu, X, Sun, Moon, Bell, Plus, CheckCircle, Save } from 'lucide-react';
import { AppNotification } from '../types';
import { formatPersian } from '../utils/persianCalendar';

type Tab = 'dashboard' | 'properties' | 'customers' | 'matching' | 'visits' | 'calculator' | 'neighborhoods' | 'map' | 'commission' | 'backup';

interface Props {
  theme: 'dark' | 'light'; currentTab: Tab; tabs: { id: Tab; label: string }[];
  saveIndicator: 'saved' | 'saving' | 'modified';
  todayPersian: string;
  unreadCount: number; notifications: AppNotification[];
  isNotifPanel: boolean; showMobileMenu: boolean;
  onToggleTheme: () => void; onToggleNotifPanel: () => void; onToggleMobileMenu: () => void;
  onQuickAdd: () => void;
  onMarkNotifRead: (id: string) => void; onMarkAllNotifRead: () => void; onClearAllNotif: () => void;
}

export default function Header({
  theme, currentTab, tabs, saveIndicator, todayPersian,
  unreadCount, notifications, isNotifPanel, showMobileMenu,
  onToggleTheme, onToggleNotifPanel, onToggleMobileMenu, onQuickAdd,
  onMarkNotifRead, onMarkAllNotifRead, onClearAllNotif
}: Props) {
  return (
    <header className="h-14 flex items-center justify-between px-4 shrink-0">

      {/* Left */}
      <div className="flex items-center gap-3">
        <button onClick={onToggleMobileMenu}
          className={`lg:hidden p-2 rounded-xl transition-all cursor-pointer ${
            theme === 'dark' ? 'hover:bg-white/5 text-gray-300' : 'hover:bg-slate-100 text-slate-600'
          }`}>
          {showMobileMenu ? <X size={18} /> : <Menu size={18} />}
        </button>

        <span className={`text-[10px] font-bold tracking-wider ${
          theme === 'dark' ? 'text-[var(--color-text-muted)]' : 'text-slate-500'
        }`}>
          {todayPersian}
        </span>
        <span className={`hidden sm:block text-xs font-black opacity-40 ${
          theme === 'dark' ? 'text-gray-500' : 'text-slate-400'
        }`}>{tabs.find(t => t.id === currentTab)?.label}</span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Save */}
        <span className={`text-[9px] font-mono flex items-center gap-1 ${
          saveIndicator === 'saved' ? 'text-emerald-400' : saveIndicator === 'saving' ? 'text-amber-400' : 'text-red-400'
        }`}>
          {saveIndicator === 'saved' ? <CheckCircle size={10} /> : saveIndicator === 'saving' ? <Save size={10} className="animate-spin" /> : <Save size={10} />}
          <span className="hidden sm:inline">{saveIndicator === 'saved' ? 'ذخیره' : saveIndicator === 'saving' ? '...' : '⚠️'}</span>
        </span>

        {/* Theme */}
        <button onClick={onToggleTheme}
          className={`p-2 rounded-xl transition-all cursor-pointer ${
            theme === 'dark' ? 'hover:bg-white/5 text-amber-400' : 'hover:bg-slate-100 text-slate-500'
          }`}>
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        {/* Notif */}
        <div className="relative">
          <button onClick={onToggleNotifPanel}
            className={`p-2 rounded-xl transition-all cursor-pointer relative ${
              theme === 'dark' ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-slate-100 text-slate-500'
            }`}>
            <Bell size={14} />
            {unreadCount > 0 && (
              <><span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span><span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full"></span></>
            )}
          </button>
          {isNotifPanel && (
            <div className={`absolute left-0 mt-2 w-72 rounded-2xl shadow-2xl z-50 p-3 border ${
              theme === 'dark' ? 'bg-[var(--color-card)]/95 border-[var(--color-glass-border)] backdrop-blur-2xl text-[var(--color-text)]' : 'bg-white/95 border-slate-200/60 backdrop-blur-2xl text-slate-800'
            }`}>
              <div className="flex items-center justify-between border-b pb-1.5 mb-2">
                <span className="text-[10px] font-bold flex items-center gap-1"><Bell size={12} /> اعلان‌ها</span>
                <div className="flex gap-1.5 text-[9px]">
                  <button onClick={onMarkAllNotifRead} className="text-[var(--color-accent)] hover:opacity-80 cursor-pointer">خواندن همه</button>
                  <span className="text-slate-500">|</span>
                  <button onClick={onClearAllNotif} className="text-red-500 hover:opacity-80 cursor-pointer">حذف همه</button>
                </div>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1.5">
                {notifications.length === 0 ? (
                  <div className="py-6 text-center text-[10px] text-slate-500">🔔 اعلانی وجود ندارد</div>
                ) : notifications.map(n => (
                  <div key={n.id} className={`p-2 rounded-xl border text-right transition-all ${
                    n.read
                      ? (theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100')
                      : (theme === 'dark' ? 'bg-[var(--color-accent)]/5 border-[var(--color-accent)]/15' : 'bg-blue-50 border-blue-100')
                  }`}>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className={`text-[9px] font-bold px-1 py-0.5 rounded-sm ${n.type === 'MATCH' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {n.score ? `${n.score}%` : '🔔'}
                      </span>
                      <span className="text-[8px] text-slate-500">{formatPersian(n.createdAt, 'short')}</span>
                    </div>
                    <p className="text-[10px] font-bold text-[var(--color-text)]">{n.title}</p>
                    <p className="text-[9px] text-[var(--color-text-muted)] mt-0.5">{n.message}</p>
                    {!n.read && <button onClick={() => onMarkNotifRead(n.id)} className="text-[8px] text-slate-400 hover:text-slate-600 cursor-pointer mt-1">✓ خوانده شد</button>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CTA */}
        <button onClick={onQuickAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] font-bold btn-gold cursor-pointer shadow-lg">
          <Plus size={12} /> ملک جدید
        </button>
      </div>
    </header>
  );
}
