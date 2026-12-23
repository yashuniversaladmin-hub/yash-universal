'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';
import { CatalogProduct, toStoreProduct } from '@/lib/catalog';
import type { Product } from '@/lib/data';

function SearchContent() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const params = useSearchParams();
  const q = (params.get('q') || '').trim();
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const query = q ? `?search=${encodeURIComponent(q)}` : '';
    customerGet<CatalogProduct[]>(`/catalog/products${query}`)
      .then((data) => {
        if (active) setResults(data.map(toStoreProduct));
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : (ar ? 'تعذر البحث حالياً.' : 'Unable to search live catalog.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [q, ar]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">
        {ar ? `نتائج البحث${q ? `: "${q}"` : ''}` : `Search Results${q ? `: "${q}"` : ''}`}
      </h1>
      {loading && <p className="text-sm text-[#5B6573]">{ar ? 'جارٍ البحث...' : 'Searching live catalog...'}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#C43D3D]">{error}</p>}
      {!loading && !error && results.length === 0 ? (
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
