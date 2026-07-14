import { Property, Customer, Visit, AppNotification, UserProfile, Commission, PropertyDocument, DealType, PropertyStatus } from '../types';
import { toPersianNum } from './persianCalendar';

const KEYS = {
  PROPERTIES: 'crm2_properties',
  CUSTOMERS: 'crm2_customers',
  VISITS: 'crm2_visits',
  NOTIFICATIONS: 'crm2_notifications',
  USER_PROFILE: 'crm2_user_profile',
  FAVORITES: 'crm2_favorites',
  COMMISSIONS: 'crm2_commissions',
  DOCUMENTS: 'crm2_documents',
};

function safeGet<T>(key: string, fallback: T): T {
  try { const d = localStorage.getItem(key); return d ? JSON.parse(d) : fallback; }
  catch { return fallback; }
}
function safeSet(key: string, data: any) {
  try { localStorage.setItem(key, JSON.stringify(data)); return true; }
  catch (e) { console.warn(`⚠️ localStorage پر شد یا خطا: ${key}`, e); return false; }
}

// ─── Properties ───
export function loadProperties(): Property[] { return safeGet<Property[]>(KEYS.PROPERTIES, []); }
export function saveProperties(data: Property[]) { safeSet(KEYS.PROPERTIES, data); }

// ─── Customers ───
export function loadCustomers(): Customer[] { return safeGet<Customer[]>(KEYS.CUSTOMERS, []); }
export function saveCustomers(data: Customer[]) { safeSet(KEYS.CUSTOMERS, data); }

// ─── Visits ───
export function loadVisits(): Visit[] { return safeGet<Visit[]>(KEYS.VISITS, []); }
export function saveVisits(data: Visit[]) { safeSet(KEYS.VISITS, data); }

// ─── Notifications ───
export function loadNotifications(): AppNotification[] { return safeGet<AppNotification[]>(KEYS.NOTIFICATIONS, []); }
export function saveNotifications(data: AppNotification[]) { safeSet(KEYS.NOTIFICATIONS, data); }

// ─── User Profile ───
export function loadUserProfile(): UserProfile {
  return safeGet<UserProfile>(KEYS.USER_PROFILE, { name: 'ماهانه', title: 'مشاور املاک', phone: '', agencyName: '', theme: 'dark', favoriteNeighborhoods: [], notificationsEnabled: true });
}
export function saveUserProfile(data: UserProfile) { safeSet(KEYS.USER_PROFILE, data); }

// ─── Favorites ───
export function loadFavorites(): string[] { return safeGet<string[]>(KEYS.FAVORITES, []); }
export function toggleFavorite(id: string): string[] {
  const favs = loadFavorites();
  const idx = favs.indexOf(id);
  const updated = idx >= 0 ? favs.filter(f => f !== id) : [...favs, id];
  safeSet(KEYS.FAVORITES, updated);
  return updated;
}

// ─── Commissions ───
export function loadCommissions(): Commission[] { return safeGet<Commission[]>(KEYS.COMMISSIONS, []); }
export function saveCommissions(data: Commission[]) { safeSet(KEYS.COMMISSIONS, data); }

// ─── Documents ───
export function loadDocuments(): PropertyDocument[] { return safeGet<PropertyDocument[]>(KEYS.DOCUMENTS, []); }
export function saveDocuments(data: PropertyDocument[]) { safeSet(KEYS.DOCUMENTS, data); }

// ─── Duplicate Detection ───
export function findDuplicateProperties(newProp: { title?: string; ownerName?: string; ownerPhone?: string; neighborhood?: string; area?: number }): Property[] {
  const props = loadProperties();
  return props.filter(p => {
    let score = 0;
    if (newProp.title && p.title.includes(newProp.title) || newProp.title?.includes(p.title)) score += 30;
    if (newProp.ownerPhone && p.ownerPhone === newProp.ownerPhone) score += 40;
    if (newProp.ownerName && p.ownerName === newProp.ownerName) score += 20;
    if (newProp.neighborhood && p.neighborhood === newProp.neighborhood && newProp.area && Math.abs(p.area - newProp.area) < 10) score += 30;
    return score >= 40;
  });
}
export function findDuplicateCustomers(newCust: { name?: string; phone?: string }): Customer[] {
  const custs = loadCustomers();
  return custs.filter(c => {
    let score = 0;
    if (newCust.phone && c.phone === newCust.phone) score += 60;
    if (newCust.name && c.name.includes(newCust.name) || newCust.name?.includes(c.name)) score += 30;
    return score >= 40;
  });
}

// ─── ID Generator (ایمن از collision) ───
let _counter = 0;
export function generateId(prefix: string): string {
  _counter++;
  return `${prefix}-${Date.now()}-${_counter}-${Math.random().toString(36).substr(2, 4)}`;
}

// ─── CSV Export (رفع جداکننده) ───
export function exportToCSV(data: Record<string, any>[], fileName: string) {
  if (!data.length) return;
  const keys = Object.keys(data[0]);
  const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${String(row[k] || '').replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `${fileName}.csv`; a.click();
  URL.revokeObjectURL(url);
}

// ─── Server Sync ───
export async function syncToServer(props: Property[], customers: Customer[], visits: Visit[]): Promise<{ success: boolean; message: string }> {
  try {
    const resp = await fetch('http://localhost:3001/api/sync', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ properties: props, customers, visits }),
    });
    if (resp.ok) return { success: true, message: 'بکاپ در سرور ذخیره شد' };
    return { success: false, message: `خطای سرور: ${resp.status}` };
  } catch {
    return { success: false, message: 'سرور در دسترس نیست' };
  }
}

// ─── Ad Text Generator ───
export function generateAdText(prop: Property): string {
  const lines: string[] = [];
  lines.push('🏠 *آگهی فروش/اجاره ملک*');
  lines.push('━'.repeat(20));
  lines.push(`📍 *${prop.title}*`);
  if (prop.neighborhood) lines.push(`   ${prop.neighborhood} — قائمشهر`);
  lines.push('');
  lines.push(`📐 متراژ: ${prop.area} مترمربع`);
  if (prop.bedrooms) lines.push(`🛏️ تعداد خواب: ${prop.bedrooms}`);
  if (prop.floor !== undefined) lines.push(`🏢 طبقه: ${prop.floor} از ${prop.totalFloors || '?'}`);
  if (prop.yearBuilt) lines.push(`📅 سال ساخت: ${prop.yearBuilt}`);
  lines.push('');
  if (prop.features.length) {
    const featureNames: Record<string, string> = { PARKING: 'پارکینگ', ELEVATOR: 'آسانسور', WAREHOUSE: 'انباری', BALCONY: 'بالکن', POOL: 'استخر', AIR_CONDITION: 'کولر گازی', BUILT_IN: 'درب کابینت', FULL_KITCHEN: 'آشپزخانه کامل', INTERCOM: 'آیفون تصویری', SECURITY: 'درب ضدسرقت', ROOF_GARDEN: 'بام باغ' };
    lines.push(`⭐ امکانات: ${prop.features.map(f => featureNames[f] || f).join(' / ')}`);
  }
  lines.push('');
  if (prop.dealType === DealType.Sale && prop.price) {
    lines.push(`💰 *قیمت فروش: ${Math.round(prop.price / 1000000).toLocaleString('fa-IR')} میلیون تومان*`);
    if (prop.pricePerMeter) lines.push(`   (${Math.round(prop.pricePerMeter / 10000).toLocaleString('fa-IR')} هزار تومان هر متر)`);
  } else {
    if (prop.deposit) lines.push(`💰 *ودیعه: ${Math.round(prop.deposit / 1000000).toLocaleString('fa-IR')} میلیون تومان*`);
    if (prop.monthlyRent) lines.push(`💰 *اجاره ماهانه: ${Math.round((prop.monthlyRent || 0) / 100000).toLocaleString('fa-IR')} هزار تومان*`);
  }
  lines.push('');
  if (prop.description) lines.push(`📝 ${prop.description}`);
  lines.push('');
  lines.push('━'.repeat(20));
  lines.push(`📞 ${prop.ownerName} | ${prop.ownerPhone}`);
  return lines.join('\n');
}

// ─── Migration ───
export function migrateIfNeeded() {
  // Future migrations here
}
