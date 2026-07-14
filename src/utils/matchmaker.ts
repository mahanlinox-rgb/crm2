import { Property, Customer, MatchResult, MatchCriteria, MatchCriteriaItem, DealType, PropertyType, MATCH_THRESHOLD } from '../types';
import { toPersianNum } from './persianCalendar';

/* ===== وزن‌دهی پیشرفته ===== */
const WEIGHTS = {
  budget: 0.20,
  location: 0.25,
  area: 0.15,
  bedrooms: 0.10,
  features: 0.12,
  propertyType: 0.10,
  yearBuilt: 0.05,
  floorLevel: 0.03,
};

/* ===== امکانات مهم (وزن بیشتر) ===== */
const PREMIUM_FEATURES = ['PARKING', 'ELEVATOR', 'WAREHOUSE', 'BALCONY', 'POOL', 'ROOF_GARDEN', 'SECURITY'];
const BASIC_FEATURES = ['FULL_KITCHEN', 'BUILT_IN', 'AIR_CONDITION', 'WATER_HEATER', 'INTERCOM'];

export function getMatchLabel(score: number, totalScore: number): { label: string; color: string; icon: string } {
  const ratio = score / totalScore;
  if (ratio >= 0.85) return { label: 'عالی', color: 'text-green-600 bg-green-100 dark:bg-green-900/20', icon: '🌟' };
  if (ratio >= 0.70) return { label: 'خوب', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20', icon: '✅' };
  if (ratio >= 0.50) return { label: 'متوسط', color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/20', icon: '⚠️' };
  return { label: 'ضعیف', color: 'text-red-600 bg-red-100 dark:bg-red-900/20', icon: '❌' };
}

export function getMatchesForProperty(property: Property, customers: Customer[]): MatchResult[] {
  const MAX_TOTAL = 100;
  const results: MatchResult[] = [];

  for (const customer of customers) {
    if (customer.status === 'INACTIVE') continue;

    const criteria: MatchCriteria = {
      dealType: property.dealType === customer.dealType,
      budget: { matched: false, score: 0, details: '', weight: WEIGHTS.budget },
      location: { matched: false, score: 0, details: '', weight: WEIGHTS.location },
      area: { matched: false, score: 0, details: '', weight: WEIGHTS.area },
      bedrooms: { matched: false, score: 0, details: '', weight: WEIGHTS.bedrooms },
      features: { matched: false, score: 0, details: '', weight: WEIGHTS.features },
      propertyType: { matched: false, score: 0, details: '', weight: WEIGHTS.propertyType },
      yearBuilt: { matched: false, score: 0, details: '', weight: WEIGHTS.yearBuilt },
      floorLevel: { matched: false, score: 0, details: '', weight: WEIGHTS.floorLevel },
    };

    // شرط اصلی: نوع معامله باید یکی باشه
    if (!criteria.dealType) continue;

    // ─── تطابق بودجه ───
    if (property.dealType === DealType.Sale) {
      if (property.price && customer.maxBudget) {
        const ratio = property.price / customer.maxBudget;
        if (ratio <= 0.6) {
          criteria.budget = { matched: true, score: 100, details: `✅ قیمت ${property.price.toLocaleString('fa-IR')} تومان — کاملاً در محدوده بودجه (${customer.maxBudget.toLocaleString('fa-IR')})`, weight: WEIGHTS.budget };
        } else if (ratio <= 0.85) {
          criteria.budget = { matched: true, score: 90, details: `✅ قیمت ${property.price.toLocaleString('fa-IR')} تومان — مناسب بودجه (${customer.maxBudget.toLocaleString('fa-IR')})`, weight: WEIGHTS.budget };
        } else if (ratio <= 1.0) {
          criteria.budget = { matched: true, score: 75, details: `👍 قیمت ${property.price.toLocaleString('fa-IR')} تومان — نزدیک به حداکثر بودجه`, weight: WEIGHTS.budget };
        } else if (ratio <= 1.1) {
          criteria.budget = { matched: false, score: 40, details: `⚠️ کمی بالاتر از بودجه (${Math.round((ratio - 1) * 100)}% گران‌تر)`, weight: WEIGHTS.budget };
        } else {
          criteria.budget = { matched: false, score: 10, details: `❌ خارج از بودجه (${Math.round((ratio - 1) * 100)}% گران‌تر از حداکثر)`, weight: WEIGHTS.budget };
        }
      } else if (property.price && !customer.maxBudget) {
        criteria.budget = { matched: true, score: 50, details: `💰 قیمت ${property.price.toLocaleString('fa-IR')} تومان — بودجه متقاضی مشخص نشده`, weight: WEIGHTS.budget };
      } else {
        criteria.budget = { matched: true, score: 30, details: `💰 قیمت مشخص نشده`, weight: WEIGHTS.budget };
      }
    } else {
      // رهن و اجاره
      let rentScore = 0;
      let details: string[] = [];
      
      if (customer.maxDeposit && property.deposit) {
        const depRatio = property.deposit / customer.maxDeposit;
        if (depRatio <= 0.8) { rentScore += 50; details.push(`✅ رهن ${property.deposit.toLocaleString('fa-IR')} متناسب با بودجه`); }
        else if (depRatio <= 1.0) { rentScore += 40; details.push(`👍 رهن ${property.deposit.toLocaleString('fa-IR')} در محدوده`); }
        else if (depRatio <= 1.15) { rentScore += 20; details.push(`⚠️ رهن ${Math.round((depRatio - 1) * 100)}% بیشتر`); }
        else { details.push(`❌ رهن خیلی بالا`); }
      } else if (customer.maxDeposit && !property.deposit) {
        rentScore += 15; details.push(`💰 رهن مشخص نشده`);
      }

      if (customer.maxRent && property.monthlyRent) {
        const rRatio = property.monthlyRent / customer.maxRent;
        if (rRatio <= 0.8) { rentScore += 50; details.push(`✅ اجاره ${property.monthlyRent.toLocaleString('fa-IR')} متناسب`); }
        else if (rRatio <= 1.0) { rentScore += 40; details.push(`👍 اجاره ${property.monthlyRent.toLocaleString('fa-IR')} در محدوده`); }
        else if (rRatio <= 1.15) { rentScore += 20; details.push(`⚠️ اجاره ${Math.round((rRatio - 1) * 100)}% بیشتر`); }
        else { details.push(`❌ اجاره خیلی بالا`); }
      } else if (customer.maxRent && !property.monthlyRent) {
        rentScore += 15; details.push(`💰 اجاره مشخص نشده`);
      }

      criteria.budget = {
        matched: rentScore >= 40,
        score: Math.min(rentScore, 100),
        details: details.length ? details.join(' | ') : '💰 اطلاعات کافی نیست',
        weight: WEIGHTS.budget
      };
    }

    // ─── تطابق محله ───
    const locMatch = customer.neighborhoods.some(n => 
      property.neighborhood.includes(n) || n.includes(property.neighborhood)
    );
    if (locMatch) {
      criteria.location = {
        matched: true,
        score: 100,
        details: `📍 ${property.neighborhood} — دقیقاً در محله‌های درخواستی`,
        weight: WEIGHTS.location
      };
    } else {
      // بررسی تشابه اسمی محله
      const similar = customer.neighborhoods.filter(n => {
        const parts = property.neighborhood.split(/[ /\-_]/);
        const custParts = n.split(/[ /\-_]/);
        return parts.some(p => custParts.some(cp => p.includes(cp) || cp.includes(p)));
      });
      if (similar.length > 0) {
        criteria.location = {
          matched: true,
          score: 60,
          details: `📍 ${property.neighborhood} — نزدیک به ${similar.join('، ')}`,
          weight: WEIGHTS.location
        };
      } else {
        criteria.location = {
          matched: false,
          score: 15,
          details: `📍 ${property.neighborhood} — در لیست محله‌های درخواستی نیست`,
          weight: WEIGHTS.location
        };
      }
    }

    // ─── تطابق متراژ ───
    if (customer.minArea && property.area) {
      if (customer.maxArea && property.area >= customer.minArea && property.area <= customer.maxArea) {
        const mid = (customer.minArea + customer.maxArea) / 2;
        const diff = Math.abs(property.area - mid) / (customer.maxArea - customer.minArea || 1);
        const aScore = Math.max(60, Math.round(100 - diff * 40));
        criteria.area = { matched: true, score: aScore, details: `📐 ${property.area}m² — دقیقاً در محدوده (${customer.minArea}-${customer.maxArea}m²)`, weight: WEIGHTS.area };
      } else if (!customer.maxArea && property.area >= customer.minArea) {
        criteria.area = { matched: true, score: 80, details: `📐 ${property.area}m² — بزرگ‌تر از ${customer.minArea}m²`, weight: WEIGHTS.area };
      } else if (customer.maxArea && property.area > customer.maxArea) {
        const overPct = Math.round(((property.area - customer.maxArea) / customer.maxArea) * 100);
        if (overPct <= 20) {
          criteria.area = { matched: true, score: 50, details: `📐 ${property.area}m² — ${overPct}% بزرگ‌تر از محدوده`, weight: WEIGHTS.area };
        } else {
          criteria.area = { matched: false, score: 15, details: `📐 ${property.area}m² — ${overPct}% بزرگ‌تر از ${customer.maxArea}m²`, weight: WEIGHTS.area };
        }
      } else {
        criteria.area = { matched: false, score: 5, details: `📐 ${property.area}m² — کمتر از ${customer.minArea}m²`, weight: WEIGHTS.area };
      }
    } else {
      criteria.area = { matched: true, score: 40, details: `📐 ${property.area}m² — محدوده متقاضی مشخص نشده`, weight: WEIGHTS.area };
    }

    // ─── تطابق تعداد خواب ───
    if (customer.minBedrooms && property.bedrooms) {
      if (customer.maxBedrooms) {
        if (property.bedrooms >= customer.minBedrooms && property.bedrooms <= customer.maxBedrooms) {
          criteria.bedrooms = { matched: true, score: 100, details: `🛏️ ${property.bedrooms} خواب — دقیقاً در محدوده`, weight: WEIGHTS.bedrooms };
        } else {
          criteria.bedrooms = { matched: false, score: 5, details: `🛏️ ${property.bedrooms} خواب — خارج از محدوده ${customer.minBedrooms}-${customer.maxBedrooms}`, weight: WEIGHTS.bedrooms };
        }
      } else {
        if (property.bedrooms >= customer.minBedrooms) {
          criteria.bedrooms = { matched: true, score: 80, details: `🛏️ ${property.bedrooms} خواب ≥ ${customer.minBedrooms}`, weight: WEIGHTS.bedrooms };
        } else {
          criteria.bedrooms = { matched: false, score: 20, details: `🛏️ ${property.bedrooms} خواب — کمتر از ${customer.minBedrooms}`, weight: WEIGHTS.bedrooms };
        }
      }
    } else {
      criteria.bedrooms = { matched: true, score: 40, details: `🛏️ ${property.bedrooms || '?'} خواب — تعداد خواب درخواستی مشخص نشده`, weight: WEIGHTS.bedrooms };
    }

    // ─── تطابق نوع ملک ───
    if (customer.propertyType) {
      const matched = property.propertyType === customer.propertyType;
      criteria.propertyType = {
        matched,
        score: matched ? 100 : 30,
        details: matched ? `🏠 ${property.propertyType} — دقیقاً مطابق نوع درخواستی` : `🏠 ${property.propertyType} — نوع درخواستی: ${customer.propertyType}`,
        weight: WEIGHTS.propertyType
      };
    } else {
      criteria.propertyType = { matched: true, score: 60, details: `🏠 ${property.propertyType} — نوع ملک مشخص نشده`, weight: WEIGHTS.propertyType };
    }

    // ─── تطابق امکانات ───
    if (customer.requiredFeatures.length > 0) {
      const matched = customer.requiredFeatures.filter(f => property.features.includes(f));
      const ratio = matched.length / customer.requiredFeatures.length;
      
      // امتیاز وزنی برای امکانات مهم
      let weightedScore = 0;
      let premiumMatched = 0;
      let basicMatched = 0;
      let premiumTotal = 0;
      let basicTotal = 0;
      
      for (const f of customer.requiredFeatures) {
        if (PREMIUM_FEATURES.includes(f)) {
          premiumTotal++;
          if (property.features.includes(f)) {
            premiumMatched++;
            weightedScore += 15;
          }
        } else if (BASIC_FEATURES.includes(f)) {
          basicTotal++;
          if (property.features.includes(f)) {
            basicMatched++;
            weightedScore += 10;
          }
        } else {
          if (property.features.includes(f)) weightedScore += 8;
        }
      }
      
      const maxWeight = premiumTotal * 15 + basicTotal * 10 + (customer.requiredFeatures.length - premiumTotal - basicTotal) * 8;
      const finalScore = maxWeight > 0 ? Math.round((weightedScore / maxWeight) * 100) : 0;

      criteria.features = {
        matched: ratio >= 0.4,
        score: finalScore,
        details: `${matched.length} از ${customer.requiredFeatures.length} امکانات ✓`,
        weight: WEIGHTS.features
      };
    } else {
      criteria.features = { matched: true, score: 50, details: 'امکانات خاصی درخواست نشده', weight: WEIGHTS.features };
    }

    // ─── تطابق سال ساخت ───
    if (customer.minYearBuilt && property.yearBuilt) {
      const yMatch = property.yearBuilt >= customer.minYearBuilt;
      const yDiff = customer.minYearBuilt ? property.yearBuilt - customer.minYearBuilt : 0;
      criteria.yearBuilt = {
        matched: yMatch,
        score: yMatch ? (yDiff > 10 ? 100 : 70 + Math.round(yDiff / 10 * 30)) : Math.max(0, 50 + Math.round(yDiff / 5 * 10)),
        details: yMatch ? `📅 ${property.yearBuilt} — ${property.yearBuilt - customer.minYearBuilt!} سال جدیدتر از حداقل` : `📅 ${property.yearBuilt} — قدیمی‌تر از ${customer.minYearBuilt}`,
        weight: WEIGHTS.yearBuilt
      };
    } else {
      criteria.yearBuilt = { matched: true, score: 50, details: `📅 ${property.yearBuilt || 'نامشخص'} — سال ساخت درخواستی مشخص نشده`, weight: WEIGHTS.yearBuilt };
    }

    // ─── تطابق طبقه ───
    if (customer.maxFloor && property.floor !== undefined && property.floor !== null) {
      const fMatch = property.floor <= customer.maxFloor;
      criteria.floorLevel = {
        matched: fMatch,
        score: fMatch ? (customer.maxFloor > 3 ? 80 : 100) : 20,
        details: fMatch ? `🏢 طبقه ${property.floor} — مناسب` : `🏢 طبقه ${property.floor} — بالاتر از ${customer.maxFloor}`,
        weight: WEIGHTS.floorLevel
      };
    } else if (customer.maxFloor && !property.floor) {
      criteria.floorLevel = { matched: true, score: 40, details: '🏢 طبقه ملک مشخص نشده', weight: WEIGHTS.floorLevel };
    } else {
      criteria.floorLevel = { matched: true, score: 60, details: '🏢 طبقه درخواستی مشخص نشده', weight: WEIGHTS.floorLevel };
    }

    // ─── امتیاز نهایی ───
    const totalScore = Math.round(
      (criteria.budget.score * WEIGHTS.budget +
      criteria.location.score * WEIGHTS.location +
      criteria.area.score * WEIGHTS.area +
      criteria.bedrooms.score * WEIGHTS.bedrooms +
      criteria.features.score * WEIGHTS.features +
      criteria.propertyType.score * WEIGHTS.propertyType +
      criteria.yearBuilt.score * WEIGHTS.yearBuilt +
      criteria.floorLevel.score * WEIGHTS.floorLevel) / 
      (WEIGHTS.budget + WEIGHTS.location + WEIGHTS.area + WEIGHTS.bedrooms + WEIGHTS.features + WEIGHTS.propertyType + WEIGHTS.yearBuilt + WEIGHTS.floorLevel)
    );

    results.push({ property, customer, score: Math.min(totalScore, 100), criteria });
  }

  return results.sort((a, b) => b.score - a.score);
}

/* ===== تطابق معکوس (برای وقتی مشتری ثبت می‌شه) ===== */
export function getMatchesForCustomer(customer: Customer, properties: Property[]): MatchResult[] {
  const results: MatchResult[] = [];

  for (const property of properties) {
    if (property.status === 'SOLD' || property.status === 'RENTED') continue;
    
    const matchedResults = getMatchesForProperty(property, [customer]);
    if (matchedResults.length > 0) {
      results.push(matchedResults[0]);
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

/* ===== توصیه هوشمند برای قیمت‌گذاری ===== */
export function getPriceRecommendation(neighborhood: string, area: number, type: PropertyType): { min: number; max: number; avg: number; confidence: string } | null {
  const priceDB: Record<string, Record<string, { minPerMeter: number; maxPerMeter: number }>> = {
    'طالقانی': { 'APARTMENT': { minPerMeter: 25000000, maxPerMeter: 40000000 }, 'VILLA': { minPerMeter: 20000000, maxPerMeter: 35000000 }, 'LAND': { minPerMeter: 15000000, maxPerMeter: 30000000 } },
    'کپوچال': { 'APARTMENT': { minPerMeter: 18000000, maxPerMeter: 28000000 }, 'VILLA': { minPerMeter: 15000000, maxPerMeter: 25000000 }, 'LAND': { minPerMeter: 12000000, maxPerMeter: 22000000 } },
    'چناربن': { 'APARTMENT': { minPerMeter: 22000000, maxPerMeter: 35000000 }, 'VILLA': { minPerMeter: 18000000, maxPerMeter: 30000000 }, 'LAND': { minPerMeter: 14000000, maxPerMeter: 25000000 } },
    'سیبستان': { 'APARTMENT': { minPerMeter: 20000000, maxPerMeter: 32000000 }, 'VILLA': { minPerMeter: 17000000, maxPerMeter: 28000000 }, 'LAND': { minPerMeter: 13000000, maxPerMeter: 23000000 } },
    'قصبه': { 'APARTMENT': { minPerMeter: 15000000, maxPerMeter: 25000000 }, 'VILLA': { minPerMeter: 12000000, maxPerMeter: 20000000 }, 'LAND': { minPerMeter: 10000000, maxPerMeter: 18000000 } },
    'کتیبه': { 'APARTMENT': { minPerMeter: 28000000, maxPerMeter: 45000000 }, 'VILLA': { minPerMeter: 25000000, maxPerMeter: 40000000 }, 'LAND': { minPerMeter: 20000000, maxPerMeter: 35000000 } },
    'میان محله': { 'APARTMENT': { minPerMeter: 17000000, maxPerMeter: 27000000 }, 'VILLA': { minPerMeter: 14000000, maxPerMeter: 22000000 }, 'LAND': { minPerMeter: 11000000, maxPerMeter: 20000000 } },
    'کمربندی': { 'APARTMENT': { minPerMeter: 16000000, maxPerMeter: 26000000 }, 'VILLA': { minPerMeter: 13000000, maxPerMeter: 21000000 }, 'LAND': { minPerMeter: 9000000, maxPerMeter: 18000000 } },
  };

  const hoodData = Object.entries(priceDB).find(([key]) => neighborhood.includes(key) || key.includes(neighborhood))?.[1];
  if (!hoodData || !hoodData[type]) return null;

  const data = hoodData[type];
  const min = data.minPerMeter * area;
  const max = data.maxPerMeter * area;

  return {
    min,
    max,
    avg: Math.round((min + max) / 2 / 1000000) * 1000000,
    confidence: area > 0 && neighborhood.length > 0 ? 'متوسط' : 'پایین'
  };
}
