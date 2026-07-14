/* ===== دیتابیس جامع محله‌ها و نقاط شهری قائم‌شهر ===== */

export interface QaemshahrNeighborhood {
  id: string;
  name: string;
  aliases: string[];
  district: 'مرکز' | 'شرق' | 'غرب' | 'شمال' | 'جنوب' | 'حومه';
  areaType: 'مسکونی' | 'تجاری' | 'مسکونی-تجاری' | 'مسکونی-صنعتی' | 'صنعتی' | 'کشاورزی' | '混合';
  avgPricePerMeter: { min: number; max: number };
  avgRentPerMeter: { min: number; max: number };
  populationDensity: 'کم' | 'متوسط' | 'زیاد' | 'خیلی زیاد';
  accessScore: number; // 1-10
  amenities: string[];
  nearbyLandmarks: string[];
  transportScore: number; // 1-10
  greenSpaceScore: number; // 1-10
  description: string;
}

export interface CityAmenity {
  id: string;
  name: string;
  type: 'بیمارستان' | 'دانشگاه' | 'مدرسه' | 'بانک' | 'فروشگاه' | 'پارک' | 'ورزشی' | 'فرهنگی' | 'اداری' | 'بازار';
  neighborhoodId: string;
  address: string;
  phone?: string;
}

export const QAEMSHAHR_NEIGHBORHOODS: QaemshahrNeighborhood[] = [
  {
    id: 'q-ghasabeh', name: 'قصبه', aliases: ['قصبه محله'],
    district: 'مرکز', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 28000000, max: 45000000 },
    avgRentPerMeter: { min: 800000, max: 1500000 },
    populationDensity: 'زیاد', accessScore: 9,
    amenities: ['بانک', 'فروشگاه', 'نانوایی', 'داروخانه', 'مدرسه', 'پارک', 'بیمارستان'],
    nearbyLandmarks: ['میدان طالقانی', 'بیمارستان رازی', 'دانشگاه آزاد قائمشهر'],
    transportScore: 9, greenSpaceScore: 5,
    description: 'مرکز شهر قائمشهر، دسترسی عالی به همه امکانات شهری'
  },
  {
    id: 'q-kapuchal', name: 'کپوچال', aliases: ['کپوچال محله'],
    district: 'شمال', areaType: 'مسکونی',
    avgPricePerMeter: { min: 22000000, max: 35000000 },
    avgRentPerMeter: { min: 600000, max: 1200000 },
    populationDensity: 'متوسط', accessScore: 7,
    amenities: ['مدرسه', 'فروشگاه', 'نانوایی', 'مسجد', 'پارک'],
    nearbyLandmarks: ['پارک جنگلی', 'جاده ساری'],
    transportScore: 7, greenSpaceScore: 7,
    description: 'محله آرام و خوش آب و هوا در شمال شهر، نزدیک به فضای سبز'
  },
  {
    id: 'q-sibestan', name: 'سیبستان', aliases: ['سیبستون'],
    district: 'مرکز', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 25000000, max: 40000000 },
    avgRentPerMeter: { min: 700000, max: 1400000 },
    populationDensity: 'زیاد', accessScore: 8,
    amenities: ['بازار', 'بانک', 'فروشگاه', 'مدرسه', 'داروخانه', 'نانوایی'],
    nearbyLandmarks: ['میدان ولیعصر', 'بازار روز قائمشهر'],
    transportScore: 8, greenSpaceScore: 4,
    description: 'محله مرکزی و پرجنب‌وجوش، نزدیک به بازار اصلی شهر'
  },
  {
    id: 'q-chenarbon', name: 'چناربن', aliases: ['چناربان'],
    district: 'شرق', areaType: 'مسکونی',
    avgPricePerMeter: { min: 20000000, max: 32000000 },
    avgRentPerMeter: { min: 550000, max: 1000000 },
    populationDensity: 'متوسط', accessScore: 6,
    amenities: ['مدرسه', 'فروشگاه', 'مسجد', 'نانوایی', 'پارک'],
    nearbyLandmarks: ['دانشگاه پیام نور', 'کمربندی شرق'],
    transportScore: 6, greenSpaceScore: 6,
    description: 'محله آرام شرقی با دسترسی مناسب به کمربندی'
  },
  {
    id: 'q-taleghani', name: 'بلوار طالقانی', aliases: ['طالقانی', 'بلوار طالقانی شمالی'],
    district: 'شمال', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 30000000, max: 50000000 },
    avgRentPerMeter: { min: 900000, max: 1800000 },
    populationDensity: 'زیاد', accessScore: 9,
    amenities: ['بانک', 'فروشگاه', 'رستوران', 'کافی‌شاپ', 'داروخانه', 'بیمارستان', 'مدرسه', 'پارک'],
    nearbyLandmarks: ['بیمارستان رازی', 'پارک ملت', 'دانشگاه آزاد'],
    transportScore: 9, greenSpaceScore: 6,
    description: 'یکی از بهترین و خوش‌نام‌ترین محله‌های قائمشهر'
  },
  {
    id: 'q-beheshti', name: 'شهید بهشتی', aliases: ['بهشتی', 'بلوار بهشتی'],
    district: 'غرب', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 26000000, max: 42000000 },
    avgRentPerMeter: { min: 750000, max: 1400000 },
    populationDensity: 'زیاد', accessScore: 8,
    amenities: ['بانک', 'فروشگاه', 'مدرسه', 'داروخانه', 'نانوایی', 'پارک', 'فست‌فود'],
    nearbyLandmarks: ['میدان شهید بهشتی', 'پارک شورا'],
    transportScore: 8, greenSpaceScore: 5,
    description: 'محله غربی با دسترسی عالی به مراکز خرید و اداری'
  },
  {
    id: 'q-kalagar', name: 'کلاگرمحله', aliases: ['کلاگر'],
    district: 'جنوب', areaType: 'مسکونی',
    avgPricePerMeter: { min: 18000000, max: 28000000 },
    avgRentPerMeter: { min: 500000, max: 900000 },
    populationDensity: 'متوسط', accessScore: 5,
    amenities: ['مدرسه', 'فروشگاه', 'مسجد', 'نانوایی'],
    nearbyLandmarks: ['کمربندی جنوب', 'پایانه مسافربری جنوب'],
    transportScore: 5, greenSpaceScore: 6,
    description: 'محله جنوبی با قیمت مناسب و دسترسی به کمربندی'
  },
  {
    id: 'q-karkhaneh', name: 'کارخانه', aliases: ['محله کارخانه', 'کارخانه قند'],
    district: 'غرب', areaType: 'مسکونی-صنعتی',
    avgPricePerMeter: { min: 15000000, max: 25000000 },
    avgRentPerMeter: { min: 400000, max: 800000 },
    populationDensity: 'متوسط', accessScore: 5,
    amenities: ['فروشگاه', 'نانوایی', 'مسجد', 'مدرسه'],
    nearbyLandmarks: ['کارخانه قند قائمشهر', 'ایستگاه راه‌آهن'],
    transportScore: 6, greenSpaceScore: 4,
    description: 'محله کارگری با قیمت مناسب، نزدیک به ایستگاه قطار'
  },
  {
    id: 'q-rahband', name: 'راهبند', aliases: ['راه بند'],
    district: 'شرق', areaType: 'مسکونی',
    avgPricePerMeter: { min: 19000000, max: 30000000 },
    avgRentPerMeter: { min: 500000, max: 950000 },
    populationDensity: 'متوسط', accessScore: 6,
    amenities: ['مدرسه', 'فروشگاه', 'نانوایی', 'پارک'],
    nearbyLandmarks: ['کمربندی شرق', 'پل راهبند'],
    transportScore: 6, greenSpaceScore: 6,
    description: 'محله شرقی نسبتاً آرام با دسترسی مناسب'
  },
  {
    id: 'q-variji', name: 'وریجی', aliases: ['وریجی محله'],
    district: 'جنوب', areaType: 'مسکونی',
    avgPricePerMeter: { min: 17000000, max: 26000000 },
    avgRentPerMeter: { min: 450000, max: 850000 },
    populationDensity: 'کم', accessScore: 4,
    amenities: ['فروشگاه', 'مسجد', 'مدرسه'],
    nearbyLandmarks: ['جاده گلوگاه', 'باغ‌های کشاورزی'],
    transportScore: 4, greenSpaceScore: 8,
    description: 'محله جنوبی با باغ‌های زیاد، مناسب برای آرامش'
  },
  {
    id: 'q-emamali', name: 'بلوار امام علی', aliases: ['امام علی', 'بلوار امام'],
    district: 'شمال', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 28000000, max: 48000000 },
    avgRentPerMeter: { min: 800000, max: 1600000 },
    populationDensity: 'زیاد', accessScore: 8,
    amenities: ['بانک', 'فروشگاه', 'رستوران', 'داروخانه', 'مدرسه', 'پارک', 'بیمارستان'],
    nearbyLandmarks: ['میدان امام علی', 'بیمارستان ولیعصر', 'دانشگاه علمی کاربردی'],
    transportScore: 8, greenSpaceScore: 5,
    description: 'بلوار اصلی شمالی-جنوبی با مراکز خرید و درمانی'
  },
  {
    id: 'q-velayat', name: 'ولایت', aliases: ['ولایت محله'],
    district: 'شمال', areaType: 'مسکونی',
    avgPricePerMeter: { min: 24000000, max: 38000000 },
    avgRentPerMeter: { min: 650000, max: 1300000 },
    populationDensity: 'متوسط', accessScore: 7,
    amenities: ['مدرسه', 'فروشگاه', 'پارک', 'نانوایی', 'داروخانه'],
    nearbyLandmarks: ['پارک ولایت', 'مجتمع مسکونی ولایت'],
    transportScore: 7, greenSpaceScore: 8,
    description: 'محله نوساز و مدرن با فضای سبز عالی'
  },
  {
    id: 'q-mianmahalleh', name: 'میان محله', aliases: ['میانمحله'],
    district: 'مرکز', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 23000000, max: 36000000 },
    avgRentPerMeter: { min: 650000, max: 1200000 },
    populationDensity: 'زیاد', accessScore: 8,
    amenities: ['بازار', 'فروشگاه', 'بانک', 'نانوایی', 'داروخانه', 'مدرسه'],
    nearbyLandmarks: ['بازار سرپوش', 'میدان اصلی شهر'],
    transportScore: 8, greenSpaceScore: 4,
    description: 'بافت تاریخی و مرکزی شهر با دسترسی عالی'
  },
  {
    id: 'q-hassanabad', name: 'حسن‌آباد', aliases: ['حسن آباد'],
    district: 'جنوب', areaType: 'مسکونی',
    avgPricePerMeter: { min: 16000000, max: 24000000 },
    avgRentPerMeter: { min: 400000, max: 750000 },
    populationDensity: 'کم', accessScore: 3,
    amenities: ['فروشگاه', 'مسجد', 'مدرسه'],
    nearbyLandmarks: ['جاده حسن‌آباد', 'اراضی کشاورزی'],
    transportScore: 3, greenSpaceScore: 9,
    description: 'محله حاشیه‌ای و روستایی با باغ‌های فراوان'
  },
  {
    id: 'q-piluseh', name: 'پیلوسه', aliases: ['پیلوسه محله'],
    district: 'شرق', areaType: 'مسکونی',
    avgPricePerMeter: { min: 18000000, max: 27000000 },
    avgRentPerMeter: { min: 480000, max: 880000 },
    populationDensity: 'کم', accessScore: 4,
    amenities: ['فروشگاه', 'مسجد', 'مدرسه'],
    nearbyLandmarks: ['کمربندی شرقی', 'باغ‌های مرکبات'],
    transportScore: 4, greenSpaceScore: 7,
    description: 'محله شرقی با باغ‌های مرکبات و فضای سبز'
  },
  {
    id: 'q-valiasr', name: 'میدان ولیعصر', aliases: ['میدان ولی عصر', 'فلکه ولیعصر'],
    district: 'مرکز', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 30000000, max: 55000000 },
    avgRentPerMeter: { min: 900000, max: 2000000 },
    populationDensity: 'خیلی زیاد', accessScore: 10,
    amenities: ['بانک', 'فروشگاه', 'رستوران', 'کافی‌شاپ', 'داروخانه', 'بیمارستان', 'مدرسه', 'پارک', 'بازار', 'فست‌فود'],
    nearbyLandmarks: ['میدان ولیعصر', 'بیمارستان ولیعصر', 'بانک ملی', 'بازار بزرگ'],
    transportScore: 10, greenSpaceScore: 4,
    description: 'میدان اصلی و مرکز تجاری شهر، بالاترین قیمت منطقه'
  },
  {
    id: 'q-kamarbandi', name: 'کمربندی', aliases: ['کمربندی قائمشهر', 'جاده کمربندی'],
    district: 'حومه', areaType: 'مسکونی',
    avgPricePerMeter: { min: 22000000, max: 35000000 },
    avgRentPerMeter: { min: 600000, max: 1100000 },
    populationDensity: 'متوسط', accessScore: 7,
    amenities: ['فروشگاه', 'مدرسه', 'پارک', 'نانوایی'],
    nearbyLandmarks: ['کمربندی اصلی', 'دانشگاه پیام نور', 'شهرک صنعتی'],
    transportScore: 8, greenSpaceScore: 6,
    description: 'حاشیه کمربندی با دسترسی عالی به جاده‌های اصلی'
  },
  {
    id: 'q-mokateb', name: 'مکتب', aliases: ['مکتب محله', 'کتیبه'],
    district: 'جنوب', areaType: 'مسکونی',
    avgPricePerMeter: { min: 17000000, max: 27000000 },
    avgRentPerMeter: { min: 450000, max: 850000 },
    populationDensity: 'متوسط', accessScore: 5,
    amenities: ['مدرسه', 'فروشگاه', 'مسجد', 'نانوایی'],
    nearbyLandmarks: ['کمربندی جنوب', 'پایانه مسافربری'],
    transportScore: 5, greenSpaceScore: 6,
    description: 'محله جنوبی با قیمت مناسب و دسترسی متوسط'
  },
  {
    id: 'q-shahrak-sanati', name: 'شهرک صنعتی', aliases: ['شهرک صنعتی قائمشهر'],
    district: 'حومه', areaType: 'صنعتی',
    avgPricePerMeter: { min: 8000000, max: 15000000 },
    avgRentPerMeter: { min: 200000, max: 500000 },
    populationDensity: 'کم', accessScore: 6,
    amenities: ['بانک', 'رستوران', 'تعمیرگاه', 'فروشگاه'],
    nearbyLandmarks: ['شهرک صنعتی', 'جاده ساری-قائمشهر'],
    transportScore: 8, greenSpaceScore: 3,
    description: 'منطقه صنعتی و کارگاهی، مناسب برای سرمایه‌گذاری تجاری'
  },
  {
    id: 'q-ghaemshahr-sadr', name: 'بلوار صدر', aliases: ['صدر', 'شهید صدر'],
    district: 'غرب', areaType: 'مسکونی-تجاری',
    avgPricePerMeter: { min: 26000000, max: 40000000 },
    avgRentPerMeter: { min: 700000, max: 1400000 },
    populationDensity: 'زیاد', accessScore: 8,
    amenities: ['بانک', 'فروشگاه', 'رستوران', 'داروخانه', 'مدرسه', 'پارک'],
    nearbyLandmarks: ['فرهنگسرا', 'پارک شورا', 'میدان شهید صدر'],
    transportScore: 8, greenSpaceScore: 6,
    description: 'بلوار غربی با امکانات رفاهی عالی'
  },
];

export const QAEMSHAHR_AMENITIES: CityAmenity[] = [
  // Hospitals
  { id: 'a1', name: 'بیمارستان رازی', type: 'بیمارستان', neighborhoodId: 'q-ghasabeh', address: 'بلوار طالقانی شمالی، جنب میدان طالقانی', phone: '۰۱۱۴۲۲۲۳۰۰۱' },
  { id: 'a2', name: 'بیمارستان ولیعصر', type: 'بیمارستان', neighborhoodId: 'q-valiasr', address: 'میدان ولیعصر، بلوار امام علی', phone: '۰۱۱۴۲۲۴۴۰۰۱' },
  { id: 'a3', name: 'بیمارستان تأمین اجتماعی', type: 'بیمارستان', neighborhoodId: 'q-beheshti', address: 'بلوار شهید بهشتی', phone: '۰۱۱۴۲۲۵۵۰۰۱' },
  // Universities
  { id: 'a4', name: 'دانشگاه آزاد اسلامی قائمشهر', type: 'دانشگاه', neighborhoodId: 'q-taleghani', address: 'بلوار طالقانی شمالی، دانشگاه آزاد', phone: '۰۱۱۴۲۲۳۳۳۳۳' },
  { id: 'a5', name: 'دانشگاه پیام نور قائمشهر', type: 'دانشگاه', neighborhoodId: 'q-chenarbon', address: 'کمربندی شرق، روبروی چناربن', phone: '۰۱۱۴۲۲۶۶۶۶۶' },
  { id: 'a6', name: 'دانشگاه علمی کاربردی', type: 'دانشگاه', neighborhoodId: 'q-emamali', address: 'بلوار امام علی شمالی', phone: '۰۱۱۴۲۲۷۷۷۷۷' },
  // Parks
  { id: 'a7', name: 'پارک ملت', type: 'پارک', neighborhoodId: 'q-taleghani', address: 'بلوار طالقانی، پارک ملت' },
  { id: 'a8', name: 'پارک شورا', type: 'پارک', neighborhoodId: 'q-beheshti', address: 'بلوار شهید بهشتی، پارک شورا' },
  { id: 'a9', name: 'پارک ولایت', type: 'پارک', neighborhoodId: 'q-velayat', address: 'محله ولایت' },
  { id: 'a10', name: 'پارک جنگلی قائمشهر', type: 'پارک', neighborhoodId: 'q-kapuchal', address: 'شمال شهر، جاده پارک جنگلی' },
  // Banks
  { id: 'a11', name: 'بانک ملی مرکزی', type: 'بانک', neighborhoodId: 'q-valiasr', address: 'میدان ولیعصر, ساختمان بانک ملی', phone: '۰۱۱۴۲۲۲۰۰۰۱' },
  { id: 'a12', name: 'بانک صادرات', type: 'بانک', neighborhoodId: 'q-ghasabeh', address: 'بلوار طالقانی', phone: '۰۱۱۴۲۲۸۸۰۰۱' },
  { id: 'a13', name: 'بانک تجارت', type: 'بانک', neighborhoodId: 'q-sibestan', address: 'سیبستان، میدان ولیعصر' },
  // Markets
  { id: 'a14', name: 'بازار روز قائمشهر', type: 'بازار', neighborhoodId: 'q-sibestan', address: 'سیبستان، خیابان بازار' },
  { id: 'a15', name: 'بازار سرپوش', type: 'بازار', neighborhoodId: 'q-mianmahalleh', address: 'میان محله' },
  // Shopping
  { id: 'a16', name: 'مرکز خرید کوروش', type: 'فروشگاه', neighborhoodId: 'q-valiasr', address: 'میدان ولیعصر' },
  { id: 'a17', name: 'هایپراستار قائمشهر', type: 'فروشگاه', neighborhoodId: 'q-taleghani', address: 'بلوار طالقانی شمالی' },
  // Cultural
  { id: 'a18', name: 'فرهنگسرای قائمشهر', type: 'فرهنگی', neighborhoodId: 'q-ghaemshahr-sadr', address: 'بلوار صدر' },
  { id: 'a19', name: 'سینما بهمن', type: 'فرهنگی', neighborhoodId: 'q-ghasabeh', address: 'بلوار طالقانی' },
  // Sports
  { id: 'a20', name: 'ورزشگاه شهدای قائمشهر', type: 'ورزشی', neighborhoodId: 'q-beheshti', address: 'بلوار شهید بهشتی' },
  { id: 'a21', name: 'مجتمع ورزشی تختی', type: 'ورزشی', neighborhoodId: 'q-kapuchal', address: 'بلوار طالقانی شمالی' },
];

/* ===== ابزارهای کمکی ===== */

export function getNeighborhoodById(id: string): QaemshahrNeighborhood | undefined {
  return QAEMSHAHR_NEIGHBORHOODS.find(n => n.id === id);
}

export function getNeighborhoodByName(name: string): QaemshahrNeighborhood | undefined {
  return QAEMSHAHR_NEIGHBORHOODS.find(n =>
    n.name.includes(name) || n.aliases.some(a => a.includes(name))
  );
}

export function getAmenitiesByNeighborhood(neighborhoodId: string): CityAmenity[] {
  return QAEMSHAHR_AMENITIES.filter(a => a.neighborhoodId === neighborhoodId);
}

export function searchNeighborhoods(query: string): QaemshahrNeighborhood[] {
  const q = query.toLowerCase();
  return QAEMSHAHR_NEIGHBORHOODS.filter(n =>
    n.name.includes(q) || n.aliases.some(a => a.includes(q)) || n.district.includes(q)
  );
}

export function getNeighborhoodsByDistrict(district: string): QaemshahrNeighborhood[] {
  return QAEMSHAHR_NEIGHBORHOODS.filter(n => n.district === district);
}

export function estimatePropertyValue(
  neighborhoodId: string,
  area: number,
  bedrooms: number,
  yearBuilt: number,
  features: string[]
): { min: number; max: number; avg: number; confidence: 'کم' | 'متوسط' | 'زیاد' } {
  const hood = getNeighborhoodById(neighborhoodId);
  if (!hood) return { min: 0, max: 0, avg: 0, confidence: 'کم' };

  const basePrice = (hood.avgPricePerMeter.min + hood.avgPricePerMeter.max) / 2;
  let multiplier = 1;

  // Area bonus
  if (area > 150) multiplier += 0.1;
  else if (area > 100) multiplier += 0.05;

  // Bedroom bonus
  if (bedrooms >= 3) multiplier += 0.1;
  else if (bedrooms >= 2) multiplier += 0.05;

  // Year built bonus
  if (yearBuilt >= 1400) multiplier += 0.15;
  else if (yearBuilt >= 1390) multiplier += 0.08;

  // Features bonus
  const featureBonus = features.length * 0.02;
  multiplier += Math.min(featureBonus, 0.15);

  const avg = Math.round(basePrice * area * multiplier);
  const min = Math.round(hood.avgPricePerMeter.min * area * multiplier);
  const max = Math.round(hood.avgPricePerMeter.max * area * multiplier);

  const confidence: 'کم' | 'متوسط' | 'زیاد' =
    features.length >= 3 && area > 50 ? 'زیاد' :
    features.length >= 1 ? 'متوسط' : 'کم';

  return { min, max, avg, confidence };
}

export function getNeighborhoodScore(neighborhoodId: string): {
  totalScore: number;
  categories: { name: string; score: number; maxScore: number }[];
} {
  const hood = getNeighborhoodById(neighborhoodId);
  if (!hood) return { totalScore: 0, categories: [] };

  const categories = [
    { name: 'دسترسی', score: hood.accessScore, maxScore: 10 },
    { name: 'حمل و نقل', score: hood.transportScore, maxScore: 10 },
    { name: 'فضای سبز', score: hood.greenSpaceScore, maxScore: 10 },
    { name: 'امکانات', score: Math.min(10, hood.amenities.length), maxScore: 10 },
    { name: 'امنیت سرمایه‌گذاری', score: Math.min(10, Math.round((hood.avgPricePerMeter.min / 10000000) + 3)), maxScore: 10 },
  ];

  const totalScore = Math.round(categories.reduce((sum, c) => sum + c.score, 0) / categories.length * 10);

  return { totalScore, categories };
}
