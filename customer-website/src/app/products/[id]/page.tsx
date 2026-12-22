'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { PRODUCTS } from '@/lib/data';
import { useStore } from '@/context/StoreContext';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { lang, addToCart } = useStore();
  const ar = lang === 'ar';
  const [qty, setQty] = useState(1);

  const product = PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];

  return (
    <div className="max-w-4xl mx-auto rounded-2xl border border-[#D8E0EA] bg-white p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="h-72 rounded-xl bg-[#F7F9FC] border border-[#D8E0EA] flex flex-col items-center justify-center overflow-hidden text-[#5B6573]">
        {product.imageUrl
          ? <img src={product.imageUrl} alt={ar ? product.nameAr : product.nameEn} className="h-full w-full object-contain" />
          : <>
              <span className="font-mono text-sm">{product.sku}</span>
              <span className="text-xs mt-1">{ar ? product.categoryAr : product.categoryEn}</span>
            </>}
      </div>

      <div className="space-y-4">
        <div className="text-xs font-semibold text-[#2563EB]">{ar ? product.categoryAr : product.categoryEn}</div>
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? product.nameAr : product.nameEn}</h1>
        <p className="text-sm text-[#5B6573]">{ar ? product.descAr : product.descEn}</p>

        <div className="text-2xl font-bold text-[#17365D]">
          {product.priceSar.toFixed(2)} <span className="text-sm font-normal">SAR</span>
          <span className="text-xs text-[#5B6573] font-normal ms-2">/ {ar ? product.unitAr : product.unitEn}</span>
        </div>

        <div className="text-xs text-[#5B6573]">
          {ar ? `المخزون المتاح: ${product.stockQty}` : `Sellable stock: ${product.stockQty}`}
        </div>

        {product.status === 'unavailable' ? (
          <Link
            href="/replacement"
            className="inline-block rounded-lg bg-[#B7791F] text-white px-5 py-2.5 text-sm font-semibold"
          >
            {ar ? 'المنتج غير متوفر — عرض البديل المقترح' : 'Out of Stock — Review Substitute'}
          </Link>
        ) : (
          <div className="flex items-center gap-3 pt-2">
            <input
              type="number"
              min={1}
              max={product.stockQty}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm text-center"
            />
            <button
              onClick={() => addToCart(product, qty)}
              className="rounded-lg bg-[#2563EB] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {ar ? 'إضافة إلى السلة' : 'Add to Cart'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
