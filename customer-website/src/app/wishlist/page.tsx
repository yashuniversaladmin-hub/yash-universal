'use client';

import React from 'react';
import { PRODUCTS } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function WishlistPage() {
  const { lang, wishlist } = useStore();
  const ar = lang === 'ar';
  const items = PRODUCTS.filter((p) => wishlist.includes(p.id));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'المفضلة' : 'Wishlist'}</h1>
      {items.length === 0 ? (
        <div className="rounded-xl border border-[#D8E0EA] bg-white p-10 text-center text-sm text-[#5B6573]">
          {ar ? 'قائمة المفضلة فارغة.' : 'No saved products yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
