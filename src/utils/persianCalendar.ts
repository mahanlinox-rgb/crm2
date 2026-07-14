/* ===== ابزار تاریخ شمسی (Jalali Calendar) ===== */

const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];

const JALALI_DAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];

// Gregorian to Jalali
export function toJalali(gy: number, gm: number, gd: number): { year: number; month: number; day: number } {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy: number, jm: number, jd: number;

  let gyAdj = gy;
  if (gyAdj > 1600) {
    jy = 979;
    gyAdj -= 1600;
  } else {
    jy = 0;
    gyAdj -= 621;
  }

  const gy2 = (gm > 2) ? (gyAdj + 1) : gyAdj;
  let days = (365 * gyAdj) + (Math.floor((gy2 + 3) / 4)) - (Math.floor((gy2 + 99) / 100)) + (Math.floor((gy2 + 399) / 400)) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));

  return { year: jy, month: jm, day: jd };
}

// Jalali to Gregorian
export function toGregorian(jy: number, jm: number, jd: number): { year: number; month: number; day: number } {
  let yearAdj = jy + 1595;
  let days = -355668 + (365 * yearAdj) + (Math.floor(yearAdj / 33) * 8) + (Math.floor(((yearAdj % 33) + 3) / 4));
  days += (jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30) + 186;
  days += jd;

  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;

  let leap = Math.floor(days / 36524);
  if (leap > 3) leap = 3;
  days -= 36524 * leap;
  gy += 100 * leap;

  leap = Math.floor(days / 1461);
  days %= 1461;
  gy += 4 * leap;

  leap = Math.floor(days / 365);
  if (leap > 3) leap = 3;
  days -= 365 * leap;
  gy += leap;

  let gm: number;
  if (days < 31) gm = 1;
  else if (days < 59 + (leap > 0 ? 1 : 0)) gm = 2;
  else if (days < 90 + (leap > 0 ? 1 : 0)) gm = 3;
  else if (days < 120 + (leap > 0 ? 1 : 0)) gm = 4;
  else if (days < 151 + (leap > 0 ? 1 : 0)) gm = 5;
  else if (days < 181 + (leap > 0 ? 1 : 0)) gm = 6;
  else if (days < 212 + (leap > 0 ? 1 : 0)) gm = 7;
  else if (days < 243 + (leap > 0 ? 1 : 0)) gm = 8;
  else if (days < 273 + (leap > 0 ? 1 : 0)) gm = 9;
  else if (days < 304 + (leap > 0 ? 1 : 0)) gm = 10;
  else if (days < 334 + (leap > 0 ? 1 : 0)) gm = 11;
  else gm = 12;

  const monthLengths = gm === 2 ? (28 + (leap > 0 ? 1 : 0)) :
    [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][gm];
  const gd = 1 + (gm === 1 ? days : days - [0, 31, 59 + (leap > 0 ? 1 : 0), 90 + (leap > 0 ? 1 : 0), 120 + (leap > 0 ? 1 : 0), 151 + (leap > 0 ? 1 : 0), 181 + (leap > 0 ? 1 : 0), 212 + (leap > 0 ? 1 : 0), 243 + (leap > 0 ? 1 : 0), 273 + (leap > 0 ? 1 : 0), 304 + (leap > 0 ? 1 : 0), 334 + (leap > 0 ? 1 : 0)][gm - 1]);

  return { year: gy, month: gm, day: gd };
}

// Format a date string to Persian
export function formatPersian(dateStr: string, format: 'full' | 'short' | 'numeric' = 'full'): string {
  if (!dateStr) return '---';
  const d = new Date(dateStr);
  const j = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());

  if (format === 'numeric') {
    return `${j.year}/${String(j.month).padStart(2, '0')}/${String(j.day).padStart(2, '0')}`;
  }
  if (format === 'short') {
    return `${j.day} ${JALALI_MONTHS[j.month - 1]}`;
  }
  return `${j.day} ${JALALI_MONTHS[j.month - 1]} ${j.year}`;
}

export function formatPersianTime(dateStr: string): string {
  if (!dateStr) return '---';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
}

export function formatPersianDateTime(dateStr: string): string {
  return `${formatPersian(dateStr, 'full')} ساعت ${formatPersianTime(dateStr)}`;
}

// Get today in Jalali
export function getTodayPersian(): string {
  const now = new Date();
  const j = toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  return `${j.day} ${JALALI_MONTHS[j.month - 1]} ${j.year}`;
}

// Get Jalali month days
export function getJalaliMonthDays(year: number, month: number): number {
  if (month <= 6) return 31;
  if (month <= 10) return 30;
  // Check if it's a leap year
  const isLeap = (year * 4) % 33 === 0;
  return isLeap ? 30 : 29;
}

// Get the day of week for a Jalali date
export function getJalaliDayOfWeek(jy: number, jm: number, jd: number): number {
  const g = toGregorian(jy, jm, jd);
  const d = new Date(g.year, g.month - 1, g.day);
  // Saturday = 0, Friday = 6
  return (d.getDay() + 1) % 7;
}

// Get month name in Persian
export function getMonthName(month: number): string {
  return JALALI_MONTHS[month - 1] || '';
}

// Get day name in Persian
export function getDayName(dayIndex: number): string {
  return JALALI_DAYS[dayIndex] || '';
}

export function getAllMonths(): string[] {
  return [...JALALI_MONTHS];
}

export function getCurrentJalaliYear(): number {
  const now = new Date();
  return toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate()).year;
}

export function getCurrentJalaliMonth(): number {
  const now = new Date();
  return toJalali(now.getFullYear(), now.getMonth() + 1, now.getDate()).month;
}

/** تبدیل عدد به فارسی (مثلاً ۸٬۵۰۰٬۰۰۰٬۰۰۰) */
export function toPersianNum(n: number | undefined | null): string {
  if (n == null) return '---';
  try { return n.toLocaleString('fa-IR'); }
  catch { return n.toLocaleString(); }
}

/** نمایش قیمت: میلیون / میلیارد هوشمند */
export function formatPrice(price: number | null | undefined): string {
  if (!price || price <= 0) return '---';
  const b = price / 1_000_000_000;
  if (b >= 1) return (b % 1 === 0 ? b.toFixed(0) : b.toFixed(1)) + ' میلیارد';
  const m = price / 1_000_000;
  return m.toFixed(0) + ' میلیون';
}
