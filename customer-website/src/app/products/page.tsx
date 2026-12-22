'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Product } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';

type CatalogTranslation = { locale: 'EN' | 'AR'; name: string };
type CatalogCategory = { id: string; slug: string; translations: CatalogTranslation[] };
type CatalogProduct = {
  id: string;
  sku: string;
  barcode: string | null;
  unit: string;
  imageUrl: string | null;
  vatClass: 'STANDARD' | 'EXEMPT';
  vatRate: string;
  category: CatalogCategory;
  translations: CatalogTranslation[];
  price: { amount: string };
  stockQty: number;
};
type PublicCategory = { id: string; slug: string; translations: CatalogTranslation[] };

function ProductsContent() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      customerGet<CatalogProduct[]>('/catalog/products'),
      customerGet<PublicCategory[]>('/catalog/categories'),
    ]).then(([nextProducts, nextCategories]) => {
      if (!active) return;
      setProducts(nextProducts);
      setCategories(nextCategories);
      setError('');
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Unable to load the live catalog.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = products.filter((product) =>
    selectedCat === 'all' ||
    product.category.id === selectedCat ||
    product.category.slug === selectedCat
  ).sort((a, b) => {
    const priceA = Number(a.price.amount);
    const priceB = Number(b.price.amount);
    if (sortBy === 'price_asc') return priceA - priceB;
    if (sortBy === 'price_desc') return priceB - priceA;
    return 0;
  });

  const nameFor = (translations: CatalogTranslation[]) =>
    translations.find((translation) => translation.locale === (ar ? 'AR' : 'EN'))?.name ??
    translations[0]?.name ??
    '';

  const mappedProducts: Product[] = filtered.map((product) => {
    const stockQty = product.stockQty;
    return {
      id: product.id,
      sku: product.sku,
      nameEn: product.translations.find((translation) => translation.locale === 'EN')?.name ?? product.sku,
      nameAr: product.translations.find((translation) => translation.locale === 'AR')?.name ?? product.sku,
      descEn: '',
      descAr: '',
      categorySlug: product.category.slug,
      categoryEn: product.category.translations.find((translation) => translation.locale === 'EN')?.name ?? product.category.slug,
      categoryAr: product.category.translations.find((translation) => translation.locale === 'AR')?.name ?? product.category.slug,
      unitEn: product.unit,
      unitAr: product.unit,
      priceSar: Number(product.price.amount),
      stockQty,
      status: stockQty === 0 ? 'unavailable' : stockQty <= 10 ? 'low_stock' : 'available',
      badgeColor: stockQty === 0 ? '#C43D3D' : stockQty <= 10 ? '#B7791F' : '#16845B',
      imageUrl: product.imageUrl ?? undefined,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'قائمة المنتجات' : 'Product Listing'}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm"
          >
            <option value="all">{ar ? 'كل الأقسام' : 'All Categories'}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>{nameFor(category.translations)}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
            className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm"
          >
            <option value="default">{ar ? 'الترتيب الافتراضي' : 'Sort: Featured'}</option>
            <option value="price_asc">{ar ? 'السعر: الأقل أولاً' : 'Price: Low to High'}</option>
            <option value="price_desc">{ar ? 'السعر: الأعلى أولاً' : 'Price: High to Low'}</option>
          </select>
        </div>
      </div>

      {loading && <div className="rounded-lg border border-[#D8E0EA] bg-white p-6 text-sm text-[#5B6573]">Loading live catalog...</div>}
      {error && <div className="rounded-lg border border-[#C43D3D] bg-[#FEF2F2] p-4 text-sm text-[#C43D3D]">{error}</div>}
      {!loading && !error && mappedProducts.length === 0 && (
        <div className="rounded-lg border border-[#D8E0EA] bg-white p-6 text-sm text-[#5B6573]">
          {ar ? 'لا توجد منتجات متاحة حالياً.' : 'No active products are available.'}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {mappedProducts.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#5B6573]">Loading...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
