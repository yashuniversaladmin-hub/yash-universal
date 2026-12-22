export const YASH_TOKENS = {
  colors: {
    primary: '#17365D',
    primaryLight: '#214A7E',
    action: '#2563EB',
    actionHover: '#1D4ED8',
    success: '#16845B',
    successBg: '#ECFDF5',
    warning: '#B7791F',
    warningBg: '#FFFBEB',
    danger: '#C43D3D',
    dangerBg: '#FEF2F2',
    canvas: '#F7F9FC',
    surface: '#FFFFFF',
    textPrimary: '#182230',
    textSecondary: '#5B6573',
    border: '#D8E0EA',
  },
  radius: {
    input: 8,
    card: 12,
    dialog: 16,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },
  typography: {
    display: { min: 24, max: 32 },
    h1: { min: 22, max: 24 },
    h2: { min: 18, max: 20 },
    body: { min: 14, max: 16 },
    label: { min: 12, max: 14 },
    caption: { min: 11, max: 12 },
  },
  serviceAreas: ['Abha', 'Khamis Mushait', 'Sarat Abidah'] as const,
  currency: 'SAR',
  deliveryTargetMinutes: '30–45',
} as const;

export const LOCALES = {
  en: { direction: 'ltr' as const, locale: 'en-SA', currency: 'SAR' },
  ar: { direction: 'rtl' as const, locale: 'ar-SA', currency: 'SAR' },
} as const;

export function formatSar(value: number): string {
  return `${Number.isFinite(value) ? value.toFixed(2) : '0.00'} SAR`;
}

export function getCartTotal(subtotal: number, discount = 0, deliveryFee = 0, vatRate = 0.15): number {
  const taxable = Math.max(0, subtotal - discount + deliveryFee);
  return Math.round((taxable + taxable * vatRate) * 100) / 100;
}

export type OrderStatus =
  | 'received'
  | 'confirmed'
  | 'picking'
  | 'packed'
  | 'assigned'
  | 'picked_up'
  | 'delivered'
  | 'cancelled';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { en: string; ar: string; tone: 'info' | 'warning' | 'success' | 'danger' }
> = {
  received: { en: 'Received', ar: 'تم الاستلام', tone: 'info' },
  confirmed: { en: 'Confirmed', ar: 'تم التأكيد', tone: 'info' },
  picking: { en: 'Picking', ar: 'جاري التجهيز', tone: 'warning' },
  packed: { en: 'Packed', ar: 'تم التغليف', tone: 'info' },
  assigned: { en: 'Assigned', ar: 'تم تعيين المندوب', tone: 'info' },
  picked_up: { en: 'Picked Up', ar: 'تم الاستلام للتوصيل', tone: 'warning' },
  delivered: { en: 'Delivered', ar: 'تم التوصيل', tone: 'success' },
  cancelled: { en: 'Cancelled', ar: 'ملغي', tone: 'danger' },
};
