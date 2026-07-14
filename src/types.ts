/* ===== Constants ===== */
export const MATCH_THRESHOLD = 60;
export const AUTO_SAVE_INTERVAL_MS = 15000;
export const APP_NAME = 'CRM2';

/* ===== Enums & Types (existing) ===== */

export enum DealType {
  Sale = 'SALE',
  Rent = 'RENT'
}

export enum PropertyType {
  Apartment = 'APARTMENT',
  Villa = 'VILLA',
  Land = 'LAND',
  Commercial = 'COMMERCIAL',
  Industrial = 'INDUSTRIAL'
}

export enum DocumentType {
  SinglePage = 'SINGLE_PAGE',
  Agreement = 'AGREEMENT',
  Endowment = 'ENDOWMENT',
  Shared = 'SHARED',
  None = 'NONE'
}

export enum PropertyStatus {
  Available = 'AVAILABLE',
  Pending = 'PENDING',
  Sold = 'SOLD',
  Rented = 'RENTED',
  Removed = 'REMOVED'
}

export enum CustomerStatus {
  Active = 'ACTIVE',
  Inactive = 'INACTIVE',
  Converted = 'CONVERTED'  // خرید/اجاره انجام شده
}

/* ===== Core Interfaces ===== */

export interface PriceRecord {
  date: string;
  price: number;
  note?: string;
}

export interface PropertyImage {
  id: string;
  url: string;
  title: string;
  isMain: boolean;
}

export interface Property {
  id: string;
  code: string;
  title: string;
  ownerName: string;
  ownerPhone: string;
  dealType: DealType;
  propertyType: PropertyType;
  neighborhood: string;
  address: string;
  area: number;
  areaUnit: 'متر مربع' | 'هکتار' | 'جریب';
  bedrooms: number;
  documentType: DocumentType;
  status: PropertyStatus;
  // تصاویر ملک
  images: PropertyImage[];
  // قیمت
  price?: number;
  pricePerMeter?: number;
  paymentTerms?: string;
  // رهن و اجاره
  deposit?: number;
  monthlyRent?: number;
  // امکانات
  features: string[];
  floor?: number;
  totalFloors?: number;
  parking: boolean;
  elevator: boolean;
  warehouse: boolean;
  balcony: boolean;
  documentDesc?: string;
  // ساخت
  yearBuilt?: number;
  renovationYear?: number;
  // موقعیت
  latitude?: number;
  longitude?: number;
  floorPlan?: string;
  // قیمت‌گذاری
  priceHistory: PriceRecord[];
  // توضیحات
  description: string;
  // تاریخچه
  createdAt: string;
  updatedAt?: string;
  // بازدیدها
  visitCount: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  dealType: DealType;
  propertyType?: PropertyType;
  propertyTypePreference?: PropertyType;
  minArea: number;
  maxArea?: number;
  minBedrooms: number;
  maxBedrooms?: number;
  minYearBuilt?: number;
  maxFloor?: number;
  neighborhoods: string[];
  // خرید
  maxBudget?: number;
  minBudget?: number;
  // رهن و اجاره
  maxDeposit?: number;
  maxRent?: number;
  minDeposit?: number;
  // امکانات مورد نیاز
  requiredFeatures: string[];
  // اطلاعات تماس
  notes?: string;
  status: CustomerStatus;
  // تاریخچه تعامل
  lastContactDate?: string;
  contactCount: number;
  // بودجه
  createdAt: string;
  updatedAt?: string;
}

export interface Visit {
  id: string;
  propertyId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  visitDate: string;
  visitTime?: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  notes?: string;
  feedback?: string;
  createdAt: string;
}

export interface ContractTemplate {
  id: string;
  title: string;
  type: 'SALE' | 'RENT';
  content: string;
  createdAt: string;
}

/* ===== Matching ===== */

export interface MatchCriteriaItem {
  matched: boolean;
  score: number;
  details: string;
  weight: number;
}

export interface MatchCriteria {
  dealType: boolean;
  budget: MatchCriteriaItem;
  location: MatchCriteriaItem;
  area: MatchCriteriaItem;
  bedrooms: MatchCriteriaItem;
  features: MatchCriteriaItem;
  propertyType: MatchCriteriaItem;
  yearBuilt: MatchCriteriaItem;
  floorLevel: MatchCriteriaItem;
}

export interface MatchResult {
  property: Property;
  customer: Customer;
  score: number;
  criteria: MatchCriteria;
}

/* ===== Notifications ===== */

export interface AppNotification {
  id: string;
  type: 'MATCH' | 'VISIT_REMINDER' | 'STATUS_CHANGE' | 'SYSTEM';
  title: string;
  message: string;
  propertyId?: string;
  customerId?: string;
  score?: number;
  read: boolean;
  createdAt: string;
}

/* ===== Dashboard Stats ===== */

export interface DashboardStats {
  totalProperties: number;
  availableProperties: number;
  soldProperties: number;
  rentedProperties: number;
  totalCustomers: number;
  activeCustomers: number;
  convertedCustomers: number;
  totalVisits: number;
  upcomingVisits: number;
  averagePrice: number;
  averagePricePerMeter: number;
  topNeighborhoods: { name: string; count: number }[];
  propertyTypeDistribution: { type: string; count: number }[];
  monthlyActivity: { month: string; properties: number; customers: number; visits: number }[];
  recentMatches: MatchResult[];
  upcomingVisitsList: Visit[];
}

/* ===== Commission Management ===== */

export interface Commission {
  id: string;
  propertyId: string;
  propertyTitle: string;
  customerName: string;
  customerPhone: string;
  dealType: DealType;
  amount: number;
  percent: number;
  status: 'PENDING' | 'PAID' | 'PARTIAL' | 'CANCELLED';
  paidAmount: number;
  dueDate?: string;
  paidDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

/* ===== Document Management ===== */

export interface PropertyDocument {
  id: string;
  propertyId: string;
  type: 'DEED' | 'CONTRACT' | 'PHOTO' | 'MAP' | 'OTHER';
  title: string;
  data: string; // base64
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

/* ===== User Profile ===== */

export interface UserProfile {
  name: string;
  title: string;
  phone: string;
  agencyName: string;
  theme: 'dark' | 'light';
  favoriteNeighborhoods: string[];
  notificationsEnabled: boolean;
}

/* ===== Form Data Interfaces (جایگزین any در فرم‌ها) ===== */

export interface PropertyFormData {
  id?: string;
  code: string;
  title: string;
  ownerName: string;
  ownerPhone: string;
  dealType: DealType;
  propertyType: PropertyType;
  neighborhood: string;
  address: string;
  area: number | string;
  areaUnit: 'متر مربع' | 'هکتار' | 'جریب';
  bedrooms: number | string;
  documentType: DocumentType;
  status: PropertyStatus;
  price?: number | string;
  deposit?: number | string;
  monthlyRent?: number | string;
  pricePerM2?: number | string;
  depositPerM2?: number | string;
  rentPerM2?: number | string;
  features: string[];
  floor?: number | string;
  totalFloors?: number | string;
  parking: boolean;
  elevator: boolean;
  warehouse: boolean;
  balcony: boolean;
  yearBuilt?: number | string;
  description: string;
  images?: PropertyImage[];
}

export interface CustomerFormData {
  id?: string;
  name: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  dealType: DealType;
  propertyType: PropertyType;
  minArea: number | string;
  maxArea?: number | string;
  minBedrooms: number | string;
  maxBedrooms?: number | string;
  minYearBuilt?: number | string;
  maxFloor?: number | string;
  neighborhoods: string[];
  maxBudget?: number | string;
  minBudget?: number | string;
  maxDeposit?: number | string;
  maxRent?: number | string;
  requiredFeatures: string[];
  notes?: string;
  status: CustomerStatus;
}

/* ===== Calculator Results ===== */

export interface MortgageResult {
  loanAmount: number;
  interestRate: number;
  loanTermMonths: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export interface CommissionResult {
  propertyPrice: number;
  commissionPercent: number;
  commissionAmount: number;
  taxPercent: number;
  taxAmount: number;
  totalAmount: number;
  description: string;
}
