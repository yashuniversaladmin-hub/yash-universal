'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';
import { CatalogProduct, toStoreProduct } from '@/lib/catalog';
import type { Product } from '@/lib/data';

export default function WishlistPage() {
  const { lang, wishlist } = useStore();
  const ar = lang === 'ar';
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    customerGet<CatalogProduct[]>('/catalog/products')
      .then((catalog) => {
        if (!active) return;
        setProducts(catalog.filter((item) => wishlist.includes(item.id)).map(toStoreProduct));
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : (ar ? 'تعذر تحميل المفضلة.' : 'Unable to load wishlist items.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [wishlist, ar]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'المفضلة' : 'Wishlist'}</h1>
      {loading && <p className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل المفضلة...' : 'Loading saved items...'}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#C43D3D]">{error}</p>}
      {!loading && !error && products.length === 0 ? (
        <div className="rounded-xl border border-[#D8E0EA] bg-white p-10 text-center space-y-3 text-sm text-[#5B6573]">
          <p>{ar ? 'قائمة المفضلة فارغة.' : 'No saved products yet.'}</p>
          <Link href="/products" className="inline-block rounded-lg bg-[#2563EB] px-5 py-2 font-semibold text-white">
            {ar ? 'تصفح المنتجات' : 'Browse Products'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
