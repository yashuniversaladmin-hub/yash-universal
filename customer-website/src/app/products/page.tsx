'use client';

import React, { useEffect, useMemo, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';
import { CatalogProduct, catalogName, PublicCategory, toStoreProduct } from '@/lib/catalog';

function ProductsContent() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedCat(searchParams.get('category') || 'all');
  }, [searchParams]);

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

  const mappedProducts = useMemo(() => {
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
    return filtered.map(toStoreProduct);
  }, [products, selectedCat, sortBy]);

  const handleCategoryChange = (value: string) => {
    setSelectedCat(value);
    router.replace(value === 'all' ? '/products' : `/products?category=${encodeURIComponent(value)}`, { scroll: false });
  };

  return (
    <div className="page-enter space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#2563EB]">
            {ar ? 'اكتشف المتجر' : 'Discover the store'}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#17365D] md:text-4xl">
            {ar ? 'قائمة المنتجات' : 'Product Listing'}
          </h1>
          <p className="mt-2 text-sm text-[#5B6573]">
            {ar ? 'تصفح الأقسام ورتب المنتجات حسب السعر.' : 'Explore categories and sort products by price.'}
          </p>
        </div>
        {!loading && !error && (
          <div className="rounded-2xl border border-blue-100 bg-white px-4 py-3 shadow-sm">
            <span className="text-xl font-extrabold text-[#17365D]">{mappedProducts.length}</span>
            <span className="ms-2 text-xs font-medium text-[#5B6573]">{ar ? 'منتج' : 'products'}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#E5ECF5] bg-white/90 p-4 shadow-sm md:p-5">
        <label className="grid min-w-[220px] flex-1 gap-1.5 text-xs font-semibold text-[#5B6573]">
          {ar ? 'القسم' : 'Category'}
          <select
            value={selectedCat}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="rounded-xl border border-[#D8E0EA] bg-[#F8FAFC] px-3.5 py-3 text-sm text-[#182230] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-blue-100"
          >
            <option value="all">{ar ? 'كل الأقسام' : 'All Categories'}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {catalogName(category.translations, lang)} ({category._count.products})
              </option>
            ))}
          </select>
        </label>
        <label className="grid min-w-[220px] flex-1 gap-1.5 text-xs font-semibold text-[#5B6573]">
          {ar ? 'ترتيب حسب السعر' : 'Sort by price'}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
            className="rounded-xl border border-[#D8E0EA] bg-[#F8FAFC] px-3.5 py-3 text-sm text-[#182230] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-blue-100"
          >
            <option value="default">{ar ? 'الترتيب الافتراضي' : 'Sort: Featured'}</option>
            <option value="price_asc">{ar ? 'السعر: الأقل أولاً' : 'Price: Low to High'}</option>
            <option value="price_desc">{ar ? 'السعر: الأعلى أولاً' : 'Price: High to Low'}</option>
          </select>
        </label>
      </div>

      {loading && <div className="rounded-2xl border border-[#E5ECF5] bg-white p-6 text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل الكتالوج المباشر...' : 'Loading live catalog...'}</div>}
      {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-[#C43D3D]">{error}</div>}
      <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs text-[#5B6573] shadow-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
        {ar ? 'الكتالوج المباشر' : 'Live catalog'}
      </div>
      {!loading && !error && mappedProducts.length === 0 && (
        <div className="rounded-2xl border border-[#E5ECF5] bg-white p-8 text-center text-sm text-[#5B6573] shadow-sm">
          {ar ? 'لا توجد منتجات متاحة حالياً.' : 'No active products are available.'}
        </div>
      )}
      <div className="product-grid grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
