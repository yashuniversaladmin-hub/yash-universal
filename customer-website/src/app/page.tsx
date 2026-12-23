'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Truck, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import { SERVICE_ZONES } from '@/lib/data';
import type { Product } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';
import { CatalogProduct, catalogName, PublicCategory, toStoreProduct } from '@/lib/catalog';

export default function HomePage() {
  const { lang, zoneId } = useStore();
  const ar = lang === 'ar';
  const zone = SERVICE_ZONES.find((z) => z.id === zoneId) ?? SERVICE_ZONES[0];
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogError, setCatalogError] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      customerGet<CatalogProduct[]>('/catalog/products'),
      customerGet<PublicCategory[]>('/catalog/categories'),
    ]).then(([catalogProducts, catalogCategories]) => {
      if (!active) return;
      setProducts(catalogProducts.slice(0, 4).map(toStoreProduct));
      setCategories(catalogCategories);
    }).catch((reason: unknown) => {
      if (active) setCatalogError(reason instanceof Error ? reason.message : 'Unable to load the live catalog.');
    }).finally(() => {
      if (active) setCatalogLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <div className="page-enter space-y-8">
      <section className="hero-panel relative isolate flex flex-col items-start justify-between gap-7 overflow-hidden rounded-[2rem] p-6 text-white md:flex-row md:items-center md:p-10">
        <div className="hero-float pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/10 bg-blue-300/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />
        <div className="relative z-10 max-w-xl space-y-4">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            {ar
              ? `مستودعنا المركزي • التوصيل إلى ${zone.nameAr} خلال ${zone.etaAr}`
              : `Central Warehouse • Delivery to ${zone.nameEn} in ${zone.etaEn}`}
          </span>
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
            {ar
              ? 'جميع احتياجاتك اليومية من مخزوننا مباشرة إلى بابك'
              : 'All Daily Essentials, Own Stock, Delivered Fresh to Your Door'}
          </h1>
          <p className="max-w-xl text-sm leading-6 text-slate-200 md:text-base">
            {ar
              ? 'أسعار واضحة بالريال السعودي، موظفون ومناديب خاصون، وموافقة فورية للبدائل عند نفاد أي منتج.'
              : 'Transparent SAR pricing, dedicated Yash Universal riders, and explicit customer approval for any out-of-stock substitution.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#17365D] shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:shadow-xl"
            >
              {ar ? 'تسوق الآن' : 'Shop Essentials'}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/offers"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-1 hover:bg-white/15"
            >
              {ar ? 'تصفح العروض' : 'View Offers'}
            </Link>
          </div>
        </div>

        <div className="relative z-10 grid w-full grid-cols-1 gap-3 sm:grid-cols-3 md:w-80 md:grid-cols-1">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur transition hover:bg-white/15">
            <Clock className="h-5 w-5 shrink-0 text-blue-300" />
            <div className="text-xs">
              <div className="font-semibold">{ar ? '٣٠–٤٥ دقيقة' : '30–45 Min Target'}</div>
              <div className="text-slate-300">{ar ? 'عند توفر التغطية' : 'When serviceable'}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur transition hover:bg-white/15">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-300" />
            <div className="text-xs">
              <div className="font-semibold">{ar ? 'مخزون مضمون ١٠٠٪' : '100% Own Stock'}</div>
              <div className="text-slate-300">{ar ? 'فحص جودة وتاريخ صلاحية' : 'Batch & FEFO verified'}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur transition hover:bg-white/15">
            <Truck className="h-5 w-5 shrink-0 text-amber-300" />
            <div className="text-xs">
              <div className="font-semibold">{ar ? 'الدفع عند الاستلام' : 'Cash on Delivery'}</div>
              <div className="text-slate-300">{ar ? 'وسيلة الدفع المفعلة حالياً' : 'Currently enabled payment method'}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-bold text-[#182230]">
            {ar ? 'تسوق حسب القسم' : 'Shop by Category'}
          </h2>
          <Link href="/categories" className="text-sm font-medium text-[#2563EB] hover:underline">
            {ar ? 'عرض الكل' : 'View all'}
          </Link>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs text-[#5B6573] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          {ar ? 'الكتالوج المباشر' : 'Live catalog'}
        </div>
        {catalogLoading && <p className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل الأقسام...' : 'Loading categories...'}</p>}
        {catalogError && <p className="text-sm text-[#C43D3D]">{catalogError}</p>}
        <div className="category-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-[#E3EAF3] bg-white/90 p-4 text-center shadow-[0_8px_24px_-22px_rgba(23,54,93,0.5)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-50 to-emerald-50 text-sm font-bold text-[#2563EB] transition duration-300 group-hover:rotate-3 group-hover:scale-110">
                {catalogName(cat.translations, lang).slice(0, 1)}
              </span>
              <div className="font-semibold text-sm text-[#17365D] transition-colors group-hover:text-[#2563EB]">
                {catalogName(cat.translations, lang)}
              </div>
              <div className="mt-1 text-xs text-[#5B6573]">
                {cat._count.products} {ar ? 'منتج' : 'items'}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-bold text-[#182230]">
            {ar ? 'منتجات مميزة' : 'Featured Products'}
          </h2>
          <Link href="/products" className="text-sm font-medium text-[#2563EB] hover:underline">
            {ar ? 'كل المنتجات' : 'Browse all'}
          </Link>
        </div>
        <div className="product-grid grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
          {products.length === 0 && !catalogError && (
            <p className="text-sm text-[#5B6573]">
              {catalogLoading
                ? (ar ? 'جارٍ تحميل المنتجات...' : 'Loading products...')
                : (ar ? 'لا توجد منتجات متاحة حالياً.' : 'No products are available yet.')}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
