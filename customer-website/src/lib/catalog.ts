import type { Product } from './data';
import { CUSTOMER_API_URL } from './customer-api';

export function resolveCatalogImageUrl(imageUrl?: string | null): string | undefined {
  if (!imageUrl) return undefined;
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  const origin = CUSTOMER_API_URL.replace(/\/api\/v1\/?$/, '');
  return `${origin}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

export type CatalogTranslation = {
  locale: 'EN' | 'AR';
  name: string;
  description?: string | null;
};

export type PublicCategory = {
  id: string;
  slug: string;
  translations: CatalogTranslation[];
  _count: { products: number; children: number };
};

export type CatalogProduct = {
  id: string;
  sku: string;
  barcode: string | null;
  unit: string;
  imageUrl: string | null;
  vatClass: 'STANDARD' | 'ZERO_RATED' | 'EXEMPT';
  vatRate: string;
  category: Pick<PublicCategory, 'id' | 'slug' | 'translations'>;
  translations: CatalogTranslation[];
  price: { amount: string; currency: string };
  stockQty: number;
};

export function catalogName(translations: CatalogTranslation[], lang: 'en' | 'ar') {
  return translations.find((translation) => translation.locale === (lang === 'ar' ? 'AR' : 'EN'))?.name
    ?? translations[0]?.name
    ?? '';
}

export function toStoreProduct(product: CatalogProduct): Product {
  const stockQty = product.stockQty;
  const status = stockQty === 0 ? 'unavailable' : stockQty <= 10 ? 'low_stock' : 'available';
  return {
    id: product.id,
    sku: product.sku,
    nameEn: product.translations.find((translation) => translation.locale === 'EN')?.name ?? product.sku,
    nameAr: product.translations.find((translation) => translation.locale === 'AR')?.name ?? product.sku,
    descEn: product.translations.find((translation) => translation.locale === 'EN')?.description ?? '',
    descAr: product.translations.find((translation) => translation.locale === 'AR')?.description ?? '',
    categorySlug: product.category.slug,
    categoryEn: product.category.translations.find((translation) => translation.locale === 'EN')?.name ?? product.category.slug,
    categoryAr: product.category.translations.find((translation) => translation.locale === 'AR')?.name ?? product.category.slug,
    unitEn: product.unit,
    unitAr: product.unit,
    priceSar: Number(product.price.amount),
    stockQty,
    status,
    badgeColor: status === 'unavailable' ? '#C43D3D' : status === 'low_stock' ? '#B7791F' : '#16845B',
    imageUrl: resolveCatalogImageUrl(product.imageUrl),
  };
}
