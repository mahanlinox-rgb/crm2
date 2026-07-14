import React, { useState, useEffect, useCallback } from 'react';
import { Property, Customer, Visit, AppNotification, UserProfile, DealType, PropertyStatus, PropertyFormData, CustomerFormData, MATCH_THRESHOLD, AUTO_SAVE_INTERVAL_MS } from './types';
import { SAMPLE_PROPERTIES, SAMPLE_CUSTOMERS } from './utils/mockData';
import { getMatchesForProperty, getMatchesForCustomer } from './utils/matchmaker';
import { loadProperties, saveProperties, loadCustomers, saveCustomers, loadVisits, saveVisits, loadNotifications, saveNotifications, loadUserProfile, saveUserProfile, loadFavorites, toggleFavorite, generateId, exportToCSV, migrateIfNeeded, syncToServer } from './utils/dataStore';
import { getTodayPersian, formatPersian } from './utils/persianCalendar';
import { LayoutDashboard, Building2, Users, CheckSquare, Calendar, Calculator, Map, MapPin, CreditCard, Settings, Star, Menu, X, Bell, Plus, Sun, Moon, Crown, TrendingUp, DollarSign, Eye, Search, Sparkles, Printer, FileText, Save, CheckCircle, Globe } from 'lucide-react';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import PropertiesView from './components/PropertiesView';
import PropertyForm from './components/PropertyForm';
import CustomersView from './components/CustomersView';
import CustomerForm from './components/CustomerForm';
import SmartMatchingView from './components/SmartMatchingView';
import VisitCalendarView from './components/VisitCalendarView';
import CalculatorView from './components/CalculatorView';
import BackupSettingsView from './components/BackupSettingsView';
import NeighborhoodsView from './components/NeighborhoodsView';
import ProfileSettingsModal from './components/ProfileSettingsModal';
import PropertyMap from './components/PropertyMap';
import CommissionView from './components/CommissionView';
import AdGenerator from './components/AdGenerator';
import DocumentManager from './components/DocumentManager';
import { printPropertyPdf } from './utils/pdfExport';
import SmartSearchBar from './components/SmartSearchBar';

type Tab = 'dashboard' | 'properties' | 'customers' | 'matching' | 'visits' | 'calculator' | 'neighborhoods' | 'map' | 'commission' | 'backup';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'داشبورد', icon: <LayoutDashboard size={18} /> },
  { id: 'properties', label: 'املاک', icon: <Building2 size={18} /> },
  { id: 'customers', label: 'متقاضیان', icon: <Users size={18} /> },
  { id: 'matching', label: 'تطبیق', icon: <CheckSquare size={18} /> },
  { id: 'visits', label: 'بازدیدها', icon: <Calendar size={18} /> },
  { id: 'calculator', label: 'محاسبات', icon: <Calculator size={18} /> },
  { id: 'neighborhoods', label: 'محله‌ها', icon: <Map size={18} /> },
  { id: 'map', label: 'نقشه', icon: <Globe size={18} /> },
  { id: 'commission', label: 'کمیسیون', icon: <CreditCard size={18} /> },
  { id: 'backup', label: 'تنظیمات', icon: <Settings size={18} /> },
];

/** Generic Save: هم property هم customer */
function useSaveHandler<T, F>(
  items: T[], setItems: (v: T[]) => void,
  saveFn: (v: T[]) => void,
  factory: (data: F, id: string) => T,
  getMatches: ((data: F) => { score: number; title: string; message: string }[]) | null,
  addNotifs: (n: AppNotification[]) => void,
  markModified: () => void,
) {
  return useCallback((data: F & { id?: string }) => {
    if (data.id) {
      const updated = items.map(i => (i as any).id === data.id ? { ...(i as any), ...data, updatedAt: new Date().toISOString() } as unknown as T : i);
      setItems(updated); saveFn(updated); markModified();
    } else {
      const newItem = factory(data, generateId('item'));
      const updated = [newItem, ...items];
      setItems(updated); saveFn(updated); markModified();
      if (getMatches) {
        const matches = getMatches(data).filter(m => m.score >= MATCH_THRESHOLD);
        if (matches.length) {
          addNotifs(matches.slice(0, 5).map((m, i) => ({
            id: generateId('notif'), type: 'MATCH' as const,
            title: `🎯 تطابق ${m.score}%`,
            message: m.message,
            propertyId: '', customerId: '', score: m.score, read: false,
            createdAt: new Date().toISOString()
          })));
        }
      }
    }
  }, [items, setItems, saveFn, factory, getMatches, addNotifs, markModified]);
}

export default function App() {
  migrateIfNeeded();

  // ─── State ───
  const [properties, setPropertiesState] = useState<Property[]>([]);
  const setProperties = useCallback((v: Property[]) => { setPropertiesState(v); saveProperties(v); }, []);
  const [customers, setCustomersState] = useState<Customer[]>([]);
  const setCustomers = useCallback((v: Customer[]) => { setCustomersState(v); saveCustomers(v); }, []);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [notifications, setNotificationsState] = useState<AppNotification[]>([]);
  const setNotifications = useCallback((v: AppNotification[]) => { setNotificationsState(v); saveNotifications(v); }, []);
  const [userProfile, setUserProfileState] = useState<UserProfile>(loadUserProfile);
  const setUserProfile = useCallback((v: UserProfile) => { setUserProfileState(v); saveUserProfile(v); }, []);
  const [favorites, setFavorites] = useState<string[]>(loadFavorites);
  const [currentTab, setCurrentTab] = useState<Tab>('dashboard');
  const [isMobileMenu, setIsMobileMenu] = useState(false);
  const [isNotifPanel, setIsNotifPanel] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(userProfile.theme);
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [adGenProperty, setAdGenProperty] = useState<Property | null>(null);
  const [docManagerProperty, setDocManagerProperty] = useState<Property | null>(null);
  const [saveIndicator, setSaveIndicator] = useState<'saved' | 'saving' | 'modified'>('saved');
  const [modCount, setModCount] = useState(0);
  const [isPropertyFormOpen, setIsPropertyFormOpen] = useState(false);
  const [isCustomerFormOpen, setIsCustomerFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const markModified = () => { setModCount(p => p + 1); setSaveIndicator('modified'); };

  // ─── Auto-save: beforeunload ───
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (modCount > 0) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [modCount]);

  // ─── Auto-save: ۱۵ ثانیه ───
  useEffect(() => {
    if (modCount === 0) return;
    const t = setInterval(() => {
      setSaveIndicator('saving');
      setTimeout(() => { setSaveIndicator('saved'); setModCount(0); }, 800);
    }, AUTO_SAVE_INTERVAL_MS);
    return () => clearInterval(t);
  }, [modCount]);

  // ─── Theme ───
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);

  const handleThemeToggle = () => {
    const nt = theme === 'dark' ? 'light' : 'dark';
    setTheme(nt);
    setUserProfile({ ...userProfile, theme: nt });
  };

  // ─── Load data ───
  useEffect(() => {
    let p = loadProperties(), c = loadCustomers(), v = loadVisits(), n = loadNotifications();
    // Only seed sample data if absolutely first-ever run (no data AND no flag)
    const hasRun = localStorage.getItem('crm2_has_loaded');
    if (!hasRun) {
      // Existing user with data? Mark as already loaded
      if (p.length || c.length) {
        localStorage.setItem('crm2_has_loaded', 'true');
      } else {
        // First-ever run: seed samples
        p = SAMPLE_PROPERTIES; saveProperties(p);
        c = SAMPLE_CUSTOMERS; saveCustomers(c);
        localStorage.setItem('crm2_has_loaded', 'true');
      }
    }
    setPropertiesState(p); setCustomersState(c); setVisits(v); setNotificationsState(n);

    // Also try to sync from server backup (OCR imports land there)
    fetch('http://localhost:3001/api/sync')
      .then(r => r.ok ? r.json() : null)
      .then(serverData => {
        if (!serverData) return;
        let changed = false;

        // Merge properties: add server-only ones
        if (serverData.properties?.length) {
          const localIds = new Set(p.map(x => x.id));
          const newOnes = serverData.properties.filter((sp: any) => !localIds.has(sp.id));
          if (newOnes.length) {
            const merged = [...p, ...newOnes];
            saveProperties(merged);
            setPropertiesState(merged);
            p = merged;
            changed = true;
          }
        }

        // Merge customers
        if (serverData.customers?.length) {
          const localIds = new Set(c.map(x => x.id));
          const newOnes = serverData.customers.filter((sc: any) => !localIds.has(sc.id));
          if (newOnes.length) {
            const merged = [...c, ...newOnes];
            saveCustomers(merged);
            setCustomersState(merged);
            c = merged;
            changed = true;
          }
        }

        // Merge visits
        if (serverData.visits?.length) {
          const localIds = new Set(v.map(x => x.id));
          const newOnes = serverData.visits.filter((sv: any) => !localIds.has(sv.id));
          if (newOnes.length) {
            const merged = [...v, ...newOnes];
            saveVisits(merged);
            setVisits(merged);
            changed = true;
          }
        }

        if (changed) console.log('📥 Synced from server backup');
      })
      .catch(() => {/* server not running */});
  }, []);

  // ─── Toast ───
  useEffect(() => { if (activeToast) { const t = setTimeout(() => setActiveToast(null), 8000); return () => clearTimeout(t); } }, [activeToast]);

  // ─── Notifications ───
  const addNotifications = (newNotifs: AppNotification[]) => {
    const all = [...newNotifs, ...notifications];
    setNotificationsState(all); saveNotifications(all);
    if (newNotifs.length) setActiveToast(newNotifs[0]);
  };
  const markNotifAsRead = (id: string) => { const u = notifications.map(n => n.id === id ? { ...n, read: true } : n); setNotificationsState(u); saveNotifications(u); };
  const markAllNotifsAsRead = () => { const u = notifications.map(n => ({ ...n, read: true })); setNotificationsState(u); saveNotifications(u); };
  const clearAllNotifs = () => { setNotificationsState([]); saveNotifications([]); };

  // ─── Generic Save Handlers ───
  const handleSaveProperty = useSaveHandler<Property, PropertyFormData>(
    properties, setPropertiesState,
    saveProperties,
    (data, id) => ({ ...data, id, createdAt: new Date().toISOString(), images: [], priceHistory: [], visitCount: 0, updatedAt: new Date().toISOString() } as Property),
    (data) => getMatchesForProperty({ ...data, id: '', createdAt: '', images: [], priceHistory: [], visitCount: 0 } as Property, customers)
      .map(m => ({ score: m.score, title: m.property.title, message: `ملک "${m.property.title}" با "${m.customer.name}" تطابق دارد.` })),
    addNotifications, markModified
  );

  const handleSaveCustomer = useSaveHandler<Customer, CustomerFormData>(
    customers, setCustomersState,
    saveCustomers,
    (data, id) => ({ ...data, id, createdAt: new Date().toISOString(), contactCount: 0, updatedAt: new Date().toISOString() } as Customer),
    (data) => getMatchesForCustomer({ ...data, id: '', createdAt: '', contactCount: 0 } as Customer, properties)
      .map(m => ({ score: m.score, title: m.customer.name, message: `متقاضی "${m.customer.name}" با ملک "${m.property.title}" تطابق دارد.` })),
    addNotifications, markModified
  );

  const handleDeleteProperty = (id: string) => { const u = properties.filter(p => p.id !== id); setPropertiesState(u); saveProperties(u); markModified(); };
  const handleMarkSold = (id: string) => {
    const u = properties.map(p => p.id === id ? { ...p, status: PropertyStatus.Sold, updatedAt: new Date().toISOString() } : p);
    setPropertiesState(u); saveProperties(u); markModified();
  };
  const handleDeleteCustomer = (id: string) => { const u = customers.filter(c => c.id !== id); setCustomersState(u); saveCustomers(u); markModified(); };
  const handleAddVisit = (visit: Visit) => { const u = [visit, ...visits]; setVisits(u); saveVisits(u); markModified(); };
  const handleUpdateVisit = (id: string, data: Partial<Visit>) => { setVisits(v => v.map(x => x.id === id ? { ...x, ...data } as Visit : x)); };
  const handleToggleFavorite = (id: string) => setFavorites(toggleFavorite(id));

  const handleExport = (type: 'properties' | 'customers') => {
    if (type === 'properties') exportToCSV(properties.map(p => ({
      'کد': p.code, 'عنوان': p.title, 'مالک': p.ownerName, 'تلفن': p.ownerPhone,
      'نوع معامله': p.dealType === DealType.Sale ? 'فروش' : 'رهن و اجاره',
      'نوع ملک': p.propertyType, 'محله': p.neighborhood, 'متراژ': p.area,
      'قیمت': p.price || 0, 'وضعیت': p.status, 'تاریخ': formatPersian(p.createdAt, 'numeric')
    })), 'املاک');
    else exportToCSV(customers.map(c => ({
      'نام': c.name, 'تلفن': c.phone, 'نوع معامله': c.dealType === DealType.Sale ? 'خرید' : 'رهن و اجاره',
      'محله‌ها': c.neighborhoods.join('; '), 'حداقل متراژ': c.minArea,
      'حداکثر بودجه': c.maxBudget || 0, 'وضعیت': c.status, 'تاریخ': formatPersian(c.createdAt, 'numeric')
    })), 'متقاضیان');
  };

  const handleSaveProfile = (profile: UserProfile) => { setUserProfile(profile); setTheme(profile.theme); setShowProfileModal(false); };

  const handleResetToSample = () => {
    setPropertiesState(SAMPLE_PROPERTIES); saveProperties(SAMPLE_PROPERTIES);
    setCustomersState(SAMPLE_CUSTOMERS); saveCustomers(SAMPLE_CUSTOMERS);
    setVisits([]); saveVisits([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const todayPersian = getTodayPersian();

  // ─── Render ───
  return (
    <div className={`flex h-screen w-full overflow-hidden ${theme === 'dark' ? 'bg-[var(--color-bg)] text-[var(--color-text)]' : 'bg-[var(--color-bg)] text-[var(--color-text)]'}`} dir="rtl">

      <Sidebar tabs={TABS} currentTab={currentTab} theme={theme} userProfile={userProfile}
        collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed(p => !p)}
        onTabChange={(t) => { setCurrentTab(t); setIsMobileMenu(false); }}
        onProfileClick={() => setShowProfileModal(true)} />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header theme={theme} currentTab={currentTab} tabs={TABS}
          todayPersian={todayPersian}
          saveIndicator={saveIndicator} unreadCount={unreadCount}
          notifications={notifications} isNotifPanel={isNotifPanel}
          showMobileMenu={isMobileMenu}
          onToggleTheme={handleThemeToggle}
          onToggleNotifPanel={() => setIsNotifPanel(!isNotifPanel)}
          onToggleMobileMenu={() => setIsMobileMenu(!isMobileMenu)}
          onQuickAdd={() => { setEditingProperty(null); setIsPropertyFormOpen(true); }}
          onMarkNotifRead={markNotifAsRead}
          onMarkAllNotifRead={markAllNotifsAsRead}
          onClearAllNotif={clearAllNotifs} />

        <div className="flex-1 overflow-y-auto p-3 md:p-5 animate-fade-in">
          {activeToast && (
            <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl text-sm font-bold animate-slide-in border flex items-center gap-3 backdrop-blur-xl ${
              theme === 'dark' ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 'bg-white border-blue-200 text-blue-700 shadow-lg'
            }`}>
              <span className="text-lg">🎯</span> {activeToast.title}
              <button onClick={() => setActiveToast(null)} className="mr-3 opacity-50 hover:opacity-100 cursor-pointer">✕</button>
            </div>
          )}

          {currentTab === 'dashboard' && (
            <DashboardView properties={properties} customers={customers} visits={visits} theme={theme} userProfile={userProfile}
              onAddProperty={() => { setEditingProperty(null); setIsPropertyFormOpen(true); }}
              onAddCustomer={() => { setEditingCustomer(null); setIsCustomerFormOpen(true); }} onEditProperty={(p) => { setEditingProperty(p); setIsPropertyFormOpen(true); setCurrentTab('properties'); }} />
          )}
          {currentTab === 'properties' && (
            <PropertiesView properties={properties} theme={theme} favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onAdd={() => { setEditingProperty(null); setIsPropertyFormOpen(true); }}
              onEdit={(p) => { setEditingProperty(p); setIsPropertyFormOpen(true); }}
              onDelete={handleDeleteProperty} onExport={() => handleExport('properties')}
              onGenerateAd={(p) => setAdGenProperty(p)}
              onPrintPdf={(p) => printPropertyPdf(p)}
              onManageDocs={(p) => setDocManagerProperty(p)} onMarkSold={handleMarkSold} />
          )}
          {currentTab === 'customers' && (
            <CustomersView customers={customers} properties={properties} theme={theme}
              onAdd={() => { setEditingCustomer(null); setIsCustomerFormOpen(true); }}
              onEdit={(c) => { setEditingCustomer(c); setIsCustomerFormOpen(true); }}
              onDelete={handleDeleteCustomer} onExport={() => handleExport('customers')} />
          )}
          {currentTab === 'matching' && (
            <SmartMatchingView properties={properties} customers={customers} theme={theme} />
          )}
          {currentTab === 'visits' && (
            <VisitCalendarView visits={visits} properties={properties} customers={customers} theme={theme}
              onAddVisit={handleAddVisit} onUpdateVisit={handleUpdateVisit} />
          )}
          {currentTab === 'calculator' && <CalculatorView theme={theme} />}
          {currentTab === 'neighborhoods' && (
            <NeighborhoodsView properties={properties} theme={theme} userProfile={userProfile}
              onSelectNeighborhood={() => setCurrentTab('properties')} />
          )}
          {currentTab === 'map' && <PropertyMap properties={properties} theme={theme} />}
          {currentTab === 'commission' && <CommissionView properties={properties} theme={theme} />}
          {currentTab === 'backup' && (
            <BackupSettingsView properties={properties} customers={customers} theme={theme} userProfile={userProfile}
              onSaveUserProfile={handleSaveProfile}
              onResetToSample={handleResetToSample}
              onImport={(p, c) => { setPropertiesState(p); saveProperties(p); setCustomersState(c); saveCustomers(c); }} />
          )}
        </div>
      </main>

      {/* Mobile Menu */}
      {isMobileMenu && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md" onClick={() => setIsMobileMenu(false)}></div>
          <div className={`relative flex flex-col w-72 max-w-xs h-full p-5 animate-slide-in ${
            theme === 'dark' ? 'bg-gray-950 text-gray-100' : 'bg-white text-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[var(--color-primary)] flex items-center justify-center">
                  <Star size={14} className="text-white fill-white" />
                </div>
                <span className="text-sm font-black">CRM2</span>
              </div>
              <button onClick={() => setIsMobileMenu(false)} className="p-1"><X size={18} /></button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => { setCurrentTab(tab.id); setIsMobileMenu(false); }}
                  className={`w-full text-right p-3 rounded-xl flex items-center gap-3 text-sm transition-all cursor-pointer ${
                    currentTab === tab.id
                      ? 'bg-gradient-to-r from-[var(--color-accent)]/15 to-transparent text-[var(--color-accent)] font-bold border-r-2 border-[var(--color-accent)]'
                      : `${theme === 'dark' ? 'text-gray-400 hover:bg-gray-800/50' : 'text-slate-500 hover:bg-slate-100'}`
                  }`}>
                  <span className={`${currentTab === tab.id ? 'scale-110' : ''} transition-transform`}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Modals */}
      {isPropertyFormOpen && (
        <PropertyForm initial={editingProperty} theme={theme} existingProperties={properties}
          onSave={(data: PropertyFormData) => { handleSaveProperty({ ...data, id: editingProperty?.id }); setIsPropertyFormOpen(false); setEditingProperty(null); }}
          onClose={() => { setIsPropertyFormOpen(false); setEditingProperty(null); }} />
      )}
      {isCustomerFormOpen && (
        <CustomerForm initial={editingCustomer} theme={theme}
          onSave={(data: CustomerFormData) => { handleSaveCustomer({ ...data, id: editingCustomer?.id }); setIsCustomerFormOpen(false); setEditingCustomer(null); }}
          onClose={() => { setIsCustomerFormOpen(false); setEditingCustomer(null); }} />
      )}
      {showProfileModal && (
        <ProfileSettingsModal profile={userProfile} theme={theme}
          onSave={handleSaveProfile} onClose={() => setShowProfileModal(false)} />
      )}
      {adGenProperty && (
        <AdGenerator property={adGenProperty} theme={theme} onClose={() => setAdGenProperty(null)} />
      )}
      {docManagerProperty && (
        <DocumentManager property={docManagerProperty} theme={theme} onClose={() => setDocManagerProperty(null)} />
      )}
    </div>
  );
}
