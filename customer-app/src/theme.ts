export const COLORS = {
  primary: '#17365D',
  action: '#2563EB',
  success: '#16845B',
  warning: '#B7791F',
  danger: '#C43D3D',
  canvas: '#F7F9FC',
  surface: '#FFFFFF',
  text: '#182230',
  textSecondary: '#5B6573',
  border: '#D8E0EA',
} as const;

export const PRODUCTS: Array<{
  id: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  priceSar: number;
  stock: number;
  unit: string;
  imageUrl?: string;
}> = [
  { id: 'PRD-001', sku: 'YU-DRY-101', nameEn: 'Almarai Fresh Milk 2L', nameAr: 'حليب المراعي ٢ لتر', priceSar: 11.5, stock: 48, unit: '2 L' },
  { id: 'PRD-002', sku: 'YU-BAK-204', nameEn: 'Fresh Arabic Khobz (6 pcs)', nameAr: 'خبز عربي طازج', priceSar: 3.0, stock: 6, unit: 'Pack' },
  { id: 'PRD-003', sku: 'YU-PRD-309', nameEn: 'Abha Sidr Honey 500g', nameAr: 'عسل سدر أبها ٥٠٠ جم', priceSar: 145.0, stock: 14, unit: '500 g' },
  { id: 'PRD-004', sku: 'YU-FRT-412', nameEn: 'Fresh Red Apples', nameAr: 'تفاح أحمر طازج', priceSar: 8.75, stock: 0, unit: '1 kg' },
  { id: 'PRD-005', sku: 'YU-FRT-413', nameEn: 'Fresh Gala Apples (Substitute)', nameAr: 'تفاح جالا (بديل)', priceSar: 9.25, stock: 32, unit: '1 kg' },
  { id: 'PRD-006', sku: 'YU-BEV-501', nameEn: 'Berain Water 24x330ml', nameAr: 'مياه بيرين ٢٤ عبوة', priceSar: 16.0, stock: 120, unit: 'Case' },
  { id: 'PRD-007', sku: 'ALF-ELC-101', nameEn: 'Wireless Earbuds Pro', nameAr: 'سماعات أذن لاسلكية برو', priceSar: 149.0, stock: 25, unit: '1 Pair', imageUrl: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=700&q=80' },
  { id: 'PRD-008', sku: 'ALF-ELC-102', nameEn: 'Smart Watch Series 8', nameAr: 'ساعة ذكية سيريس 8', priceSar: 229.0, stock: 18, unit: '1 Piece', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80' },
  { id: 'PRD-009', sku: 'ALF-FAS-201', nameEn: 'Premium Cotton T-Shirt', nameAr: 'قميص قطني فاخر', priceSar: 59.0, stock: 60, unit: '1 Piece', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80' },
  { id: 'PRD-010', sku: 'ALF-GRC-301', nameEn: 'Arabian Dates 1kg', nameAr: 'تمور عربية ١ كجم', priceSar: 35.0, stock: 40, unit: '1 kg Pack', imageUrl: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=700&q=80' },
];
