'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Package } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';
import { catalogName, PublicCategory } from '@/lib/catalog';

const categoryGradients = [
  'from-sky-50 to-blue-100',
  'from-orange-50 to-amber-100',
  'from-emerald-50 to-lime-100',
  'from-amber-50 to-yellow-100',
  'from-cyan-50 to-sky-100',
  'from-violet-50 to-fuchsia-100',
  'from-indigo-50 to-blue-100',
  'from-rose-50 to-pink-100',
  'from-teal-50 to-emerald-100',
];

export default function CategoriesPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    customerGet<PublicCategory[]>('/catalog/categories')
      .then((result) => {
        if (active) setCategories(result);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load categories.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="page-enter space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#2563EB]">
            {ar ? 'تسوق بسهولة' : 'Find your favorites'}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#17365D] md:text-4xl">
            {ar ? 'أقسام المتجر' : 'Shop by Category'}
          </h1>
          <p className="mt-2 text-sm text-[#5B6573]">
            {ar ? 'اختر قسماً لاستكشاف المنتجات والأسعار.' : 'Choose a category to explore products and prices.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-[#5B6573] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {ar ? 'الكتالوج المباشر' : 'Live catalog'}
        </div>
      </div>
      {loading && <p className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل الأقسام...' : 'Loading categories...'}</p>}
      {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#C43D3D]">{error}</p>}
      <div className="category-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <Link
            key={category.id}
            href={`/products?category=${category.slug}`}
            className="group relative isolate overflow-hidden rounded-3xl border border-[#E5ECF5] bg-white p-5 shadow-[0_12px_30px_-26px_rgba(23,54,93,0.65)] transition duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${categoryGradients[index % categoryGradients.length]} text-[#2563EB] transition duration-300 group-hover:rotate-3 group-hover:scale-110`}>
                <Package className="h-7 w-7" strokeWidth={1.6} />
              </span>
              <span className="rounded-full border border-[#E5ECF5] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#5B6573]">
                {category._count.products} {ar ? 'منتج' : 'items'}
              </span>
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#17365D] transition-colors group-hover:text-[#2563EB]">
                  {catalogName(category.translations, lang)}
                </h2>
                <p className="mt-1 text-xs text-[#5B6573]">
                  {ar ? 'عرض المنتجات والأسعار' : 'Explore products and prices'}
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#2563EB] transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
