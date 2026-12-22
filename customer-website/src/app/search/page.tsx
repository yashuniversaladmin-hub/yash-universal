'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PRODUCTS } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

function SearchContent() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const params = useSearchParams();
  const q = (params.get('q') || '').trim().toLowerCase();

  const results = PRODUCTS.filter(
    (p) =>
      !q ||
      p.nameEn.toLowerCase().includes(q) ||
      p.nameAr.includes(q) ||
      p.sku.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">
        {ar ? `نتائج البحث${q ? `: "${q}"` : ''}` : `Search Results${q ? `: "${q}"` : ''}`}
      </h1>
      {results.length === 0 ? (
        <div className="rounded-xl border border-[#D8E0EA] bg-white p-10 text-center text-sm text-[#5B6573]">
          {ar ? 'لم يتم العثور على منتجات مطابقة.' : 'No matching products found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[#5B6573]">Searching...</div>}>
      <SearchContent />
    </Suspense>
  );
}
