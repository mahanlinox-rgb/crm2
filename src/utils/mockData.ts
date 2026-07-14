import { Property, Customer, DealType, PropertyType, DocumentType, PropertyStatus, CustomerStatus } from '../types';

export const SAMPLE_PROPERTIES: Property[] = [
  {
    id: 'prop-sample-1', code: 'AR-1403-001', title: 'آپارتمان ۱۰۰ متری ساری', ownerName: 'رضا محمدی', ownerPhone: '09111111111',
    dealType: DealType.Sale, propertyType: PropertyType.Apartment, neighborhood: 'ساری - میدان امام', address: 'ساری، میدان امام، خیابان ۱۲ متری',
    area: 100, areaUnit: 'متر مربع', bedrooms: 2, documentType: DocumentType.SinglePage, status: PropertyStatus.Available,
    images: [], features: ['PARKING', 'ELEVATOR', 'WAREHOUSE'], floor: 3, totalFloors: 5, parking: true, elevator: true, warehouse: true, balcony: true,
    price: 3500000000, pricePerMeter: 35000000, paymentTerms: 'نقدی', documentDesc: 'سند تک برگ', yearBuilt: 1398,
    priceHistory: [{ date: '1403/01/15', price: 3500000000, note: 'قیمت روز' }],
    description: 'آپارتمان نوساز با سند تک برگ، نزدیک به مرکز شهر', createdAt: '1403/01/15', visitCount: 12,
  },
  {
    id: 'prop-sample-2', code: 'AR-1403-002', title: 'ویلایی ۲۰۰ متری قائمشهر', ownerName: 'سارا احمدی', ownerPhone: '09112222222',
    dealType: DealType.Sale, propertyType: PropertyType.Villa, neighborhood: 'قائمشهر - شهرک شیرگاه', address: 'شهرک شیرگاه، بلوار اصلی',
    area: 200, areaUnit: 'متر مربع', bedrooms: 3, documentType: DocumentType.SinglePage, status: PropertyStatus.Available,
    images: [], features: ['PARKING', 'WAREHOUSE', 'POOL', 'BALCONY'], parking: true, elevator: false, warehouse: true, balcony: true,
    price: 5800000000, pricePerMeter: 29000000, paymentTerms: 'نقدی و اقساط',
    priceHistory: [{ date: '1403/02/01', price: 6200000000 }, { date: '1403/03/10', price: 5800000000, note: 'تخفیف ویژه' }],
    description: 'ویلای دوبلکس با استخر، حیاط ۵۰ متری', createdAt: '1403/02/01', updatedAt: '1403/03/10', visitCount: 25,
  },
  {
    id: 'prop-sample-3', code: 'AR-1403-003', title: 'مغازه تجاری ۴۰ متری', ownerName: 'علی کریمی', ownerPhone: '09113333333',
    dealType: DealType.Rent, propertyType: PropertyType.Commercial, neighborhood: 'ساری - بازار', address: 'بازار ساری، راسته اصلی',
    area: 40, areaUnit: 'متر مربع', bedrooms: 0, documentType: DocumentType.Agreement, status: PropertyStatus.Available,
    images: [], features: ['SHOWCASE', 'TOILET'], parking: false, elevator: false, warehouse: false, balcony: false,
    deposit: 500000000, monthlyRent: 35000000,
    priceHistory: [],
    description: 'مغازه در راسته اصلی بازار، پررفتوآمد', createdAt: '1403/02/15', visitCount: 8,
  },
  {
    id: 'prop-sample-4', code: 'AR-1403-004', title: 'زمین ۵۰۰ متری', ownerName: 'مریم حسینی', ownerPhone: '09114444444',
    dealType: DealType.Sale, propertyType: PropertyType.Land, neighborhood: 'نکا - جاده گلوگاه', address: 'نکا، کیلومتر ۵ جاده گلوگاه',
    area: 500, areaUnit: 'متر مربع', bedrooms: 0, documentType: DocumentType.SinglePage, status: PropertyStatus.Pending,
    images: [], features: ['WATER', 'ELECTRICITY', 'GAS'], parking: false, elevator: false, warehouse: false, balcony: false,
    price: 1500000000, pricePerMeter: 3000000, paymentTerms: 'نقدی',
    priceHistory: [{ date: '1403/03/01', price: 1500000000 }],
    description: 'زمین با دسترسی به جاده اصلی، مناسب ساخت ویلایی', createdAt: '1403/03/01', visitCount: 5,
  },
  {
    id: 'prop-sample-5', code: 'AR-1403-005', title: 'آپارتمان ۷۰ متری اجاره‌ای', ownerName: 'حسن رضایی', ownerPhone: '09115555555',
    dealType: DealType.Rent, propertyType: PropertyType.Apartment, neighborhood: 'قائمشهر - کپوچال', address: 'قائمشهر، کپوچال، کوچه ۷',
    area: 70, areaUnit: 'متر مربع', bedrooms: 2, documentType: DocumentType.SinglePage, status: PropertyStatus.Available,
    images: [], features: ['PARKING', 'ELEVATOR'], floor: 2, totalFloors: 4, parking: true, elevator: true, warehouse: false, balcony: true,
    deposit: 200000000, monthlyRent: 12000000,
    priceHistory: [],
    description: 'آپارتمان نقلی و مناسب، نزدیک به دانشگاه', createdAt: '1403/03/15', visitCount: 18,
  },
];

export const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: 'cust-sample-1', name: 'احمد نوری', phone: '09121111111', dealType: DealType.Sale,
    propertyTypePreference: PropertyType.Apartment, minArea: 80, maxArea: 130, minBedrooms: 2,
    neighborhoods: ['ساری', 'قائمشهر'], maxBudget: 4000000000, requiredFeatures: ['PARKING', 'ELEVATOR'],
    status: CustomerStatus.Active, contactCount: 3, createdAt: '1403/01/20',
  },
  {
    id: 'cust-sample-2', name: 'فاطمه موسوی', phone: '09122222222', dealType: DealType.Sale,
    propertyTypePreference: PropertyType.Villa, minArea: 150, maxArea: 300, minBedrooms: 3,
    neighborhoods: ['قائمشهر', 'شیرگاه'], maxBudget: 7000000000, requiredFeatures: ['PARKING', 'POOL'],
    status: CustomerStatus.Active, contactCount: 5, createdAt: '1403/02/10',
  },
  {
    id: 'cust-sample-3', name: 'محمد طاهری', phone: '09123333333', dealType: DealType.Rent,
    propertyTypePreference: PropertyType.Commercial, minArea: 30, maxArea: 60, minBedrooms: 0,
    neighborhoods: ['ساری', 'بازار'], maxDeposit: 600000000, maxRent: 50000000, requiredFeatures: [],
    status: CustomerStatus.Active, contactCount: 2, createdAt: '1403/02/20',
  },
  {
    id: 'cust-sample-4', name: 'زهرا علیپور', phone: '09124444444', dealType: DealType.Sale,
    minArea: 200, maxArea: 600, minBedrooms: 1,
    neighborhoods: ['نکا', 'بهشهر'], maxBudget: 2000000000, requiredFeatures: ['WATER', 'ELECTRICITY'],
    status: CustomerStatus.Active, contactCount: 1, createdAt: '1403/03/05',
  },
  {
    id: 'cust-sample-5', name: 'امیر حسینی', phone: '09125555555', dealType: DealType.Rent,
    propertyTypePreference: PropertyType.Apartment, minArea: 60, maxArea: 85, minBedrooms: 2,
    neighborhoods: ['قائمشهر', 'ساری'], maxDeposit: 250000000, maxRent: 15000000, requiredFeatures: ['PARKING'],
    status: CustomerStatus.Active, contactCount: 0, createdAt: '1403/03/20',
  },
];
