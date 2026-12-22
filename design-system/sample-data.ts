export interface BilingualProduct {
  id: string;
  sku: string;
  barcode: string;
  nameEn: string;
  nameAr: string;
  categoryEn: string;
  categoryAr: string;
  unitEn: string;
  unitAr: string;
  priceSar: number;
  oldPriceSar?: number;
  stockQty: number;
  status: 'available' | 'low_stock' | 'unavailable';
  isWeighted?: boolean;
  batchCode?: string;
  expiryDate?: string;
  binLocation?: string;
}

export const SAMPLE_PRODUCTS: BilingualProduct[] = [
  {
    id: 'PRD-001',
    sku: 'YU-DRY-101',
    barcode: '6281000010101',
    nameEn: 'Almarai Fresh Full Fat Milk 2L',
    nameAr: 'حليب المراعي طازج كامل الدسم ٢ لتر',
    categoryEn: 'Dairy & Eggs',
    categoryAr: 'الألبان والبيض',
    unitEn: '2 L Bottle',
    unitAr: 'عبوة ٢ لتر',
    priceSar: 11.5,
    stockQty: 48,
    status: 'available',
    batchCode: 'B26-12A',
    expiryDate: '2026-12-20',
    binLocation: 'A-01-02',
  },
  {
    id: 'PRD-002',
    sku: 'YU-BAK-204',
    barcode: '6281000020402',
    nameEn: 'Fresh Arabic Khobz Pack (6 pcs)',
    nameAr: 'خبز عربي طازج (٦ حبات)',
    categoryEn: 'Bakery',
    categoryAr: 'المخبوزات',
    unitEn: '1 Pack',
    unitAr: 'ربطة ١',
    priceSar: 3.0,
    stockQty: 6,
    status: 'low_stock',
    batchCode: 'B26-12B',
    expiryDate: '2026-12-15',
    binLocation: 'B-02-01',
  },
  {
    id: 'PRD-003',
    sku: 'YU-PRD-309',
    barcode: '6281000030903',
    nameEn: 'Abha Mountain Sidr Honey 500g',
    nameAr: 'عسل سدر جبال أبها ٥٠٠ جم',
    categoryEn: 'Pantry & Honey',
    categoryAr: 'المؤونة والعسل',
    unitEn: '500 g Jar',
    unitAr: 'برطمان ٥٠٠ جم',
    priceSar: 145.0,
    oldPriceSar: 165.0,
    stockQty: 14,
    status: 'available',
    batchCode: 'B26-10H',
    expiryDate: '2028-06-30',
    binLocation: 'C-04-03',
  },
  {
    id: 'PRD-004',
    sku: 'YU-FRT-412',
    barcode: '6281000041204',
    nameEn: 'Fresh Red Apples (Weighted)',
    nameAr: 'تفاح أحمر طازج (بالوزن)',
    categoryEn: 'Fruits & Vegetables',
    categoryAr: 'الفواكه والخضروات',
    unitEn: '1 kg',
    unitAr: '١ كجم',
    priceSar: 8.75,
    stockQty: 0,
    status: 'unavailable',
    isWeighted: true,
    batchCode: 'B26-12F',
    expiryDate: '2026-12-19',
    binLocation: 'D-01-04',
  },
  {
    id: 'PRD-005',
    sku: 'YU-FRT-413',
    barcode: '6281000041305',
    nameEn: 'Fresh Gala Apples (Substitute)',
    nameAr: 'تفاح جالا طازج (بديل مقترح)',
    categoryEn: 'Fruits & Vegetables',
    categoryAr: 'الفواكه والخضروات',
    unitEn: '1 kg',
    unitAr: '١ كجم',
    priceSar: 9.25,
    stockQty: 32,
    status: 'available',
    isWeighted: true,
    batchCode: 'B26-12G',
    expiryDate: '2026-12-21',
    binLocation: 'D-01-05',
  },
  {
    id: 'PRD-006',
    sku: 'YU-BEV-501',
    barcode: '6281000050106',
    nameEn: 'Berain Bottled Water 24x330ml',
    nameAr: 'مياه بيرين ٢٤×٣٣٠ مل',
    categoryEn: 'Beverages',
    categoryAr: 'المشروبات',
    unitEn: 'Case of 24',
    unitAr: 'كرتون ٢٤ عبوة',
    priceSar: 16.0,
    oldPriceSar: 19.5,
    stockQty: 120,
    status: 'available',
    batchCode: 'B26-11W',
    expiryDate: '2027-11-30',
    binLocation: 'E-03-01',
  },
  {
    id: 'PRD-007',
    sku: 'ALF-ELC-101',
    barcode: 'YU-INT-ELC-101',
    nameEn: 'Wireless Earbuds Pro',
    nameAr: 'سماعات أذن لاسلكية برو',
    categoryEn: 'Electronics',
    categoryAr: 'الإلكترونيات',
    unitEn: '1 Pair',
    unitAr: 'زوج واحد',
    priceSar: 149.0,
    stockQty: 25,
    status: 'available',
  },
  {
    id: 'PRD-008',
    sku: 'ALF-ELC-102',
    barcode: 'YU-INT-ELC-102',
    nameEn: 'Smart Watch Series 8',
    nameAr: 'ساعة ذكية سيريس 8',
    categoryEn: 'Electronics',
    categoryAr: 'الإلكترونيات',
    unitEn: '1 Piece',
    unitAr: 'قطعة واحدة',
    priceSar: 229.0,
    stockQty: 18,
    status: 'available',
  },
  {
    id: 'PRD-009',
    sku: 'ALF-FAS-201',
    barcode: 'YU-INT-FAS-201',
    nameEn: 'Premium Cotton T-Shirt',
    nameAr: 'قميص قطني فاخر',
    categoryEn: 'Fashion',
    categoryAr: 'الأزياء',
    unitEn: '1 Piece',
    unitAr: 'قطعة واحدة',
    priceSar: 59.0,
    stockQty: 60,
    status: 'available',
  },
  {
    id: 'PRD-010',
    sku: 'ALF-GRC-301',
    barcode: 'YU-INT-GRC-301',
    nameEn: 'Arabian Dates 1kg',
    nameAr: 'تمور عربية ١ كجم',
    categoryEn: 'Dates & Groceries',
    categoryAr: 'التمور والبقالة',
    unitEn: '1 kg Pack',
    unitAr: 'عبوة ١ كجم',
    priceSar: 35.0,
    stockQty: 40,
    status: 'available',
  },
];

export const SERVICE_ZONES = [
  { id: 'abha', nameEn: 'Abha', nameAr: 'أبها', eta: '30–45 min', serviceable: true },
  { id: 'khamis', nameEn: 'Khamis Mushait', nameAr: 'خميس مشيط', eta: '30–45 min', serviceable: true },
  { id: 'sarat', nameEn: 'Sarat Abidah', nameAr: 'سراة عبيدة', eta: '35–45 min', serviceable: true },
] as const;

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  before: string;
  after: string;
  reason: string;
}

export const AUDIT_ENTRIES: AuditEntry[] = [
  { id: 'AUD-2026-000184', timestamp: '2026-12-17 21:05:18', actor: 'Noura Al-Qahtani / Super Admin', action: 'Replacement approval', entity: 'YU-2026-8841', before: 'pending', after: 'approved', reason: 'Stock substitution within approved price variance' },
  { id: 'AUD-2026-000183', timestamp: '2026-12-17 20:52:44', actor: 'Sultan / Finance', action: 'Refund issued', entity: 'YU-2026-8818', before: 'payment captured', after: 'refund 24.50 SAR', reason: 'Damaged milk bottles removed' },
];

export function canSetQuantity(requested: number, stockQty: number): number {
  if (!Number.isFinite(requested)) return 0;
  return Math.max(0, Math.min(Math.round(requested), stockQty));
}

export function stockState(stockQty: number): 'available' | 'low_stock' | 'unavailable' {
  if (stockQty <= 0) return 'unavailable';
  if (stockQty <= 6) return 'low_stock';
  return 'available';
}
