'use client';

import React from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/data';
import { useStore } from '@/context/StoreContext';

export default function CategoriesPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'أقسام المتجر' : 'Categories'}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map((cat) => (
          <div key={cat.slug} className="rounded-xl border border-[#D8E0EA] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#17365D]">{ar ? cat.nameAr : cat.nameEn}</h2>
              <span className="text-xs text-[#5B6573]">{cat.count} {ar ? 'منتج' : 'items'}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(ar ? cat.subAr : cat.subEn).map((sub) => (
                <Link
                  key={sub}
                  href={`/products?category=${cat.slug}`}
                  className="rounded-lg bg-[#F7F9FC] border border-[#D8E0EA] px-2.5 py-1 text-xs text-[#182230] hover:border-[#2563EB]"
                >
                  {sub}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
