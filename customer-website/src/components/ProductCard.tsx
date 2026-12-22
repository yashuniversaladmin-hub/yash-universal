'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Plus, Minus, AlertTriangle } from 'lucide-react';
import { Product } from '@/lib/data';
import { useStore } from '@/context/StoreContext';

export function ProductCard({ product }: { product: Product }) {
  const { lang, cart, addToCart, updateQty, wishlist, toggleWishlist } = useStore();
  const ar = lang === 'ar';
  const inCart = cart.find((i) => i.product.id === product.id);
  const isFav = wishlist.includes(product.id);
  const unavailable = product.status === 'unavailable';

  return (
    <div className="rounded-xl border border-[#D8E0EA] bg-white p-4 flex flex-col justify-between transition hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span
            className="text-[11px] font-medium px-2 py-0.5 rounded-md text-white"
            style={{ backgroundColor: product.badgeColor }}
          >
            {product.status === 'available' && (ar ? 'متوفر' : 'Available')}
            {product.status === 'low_stock' && (ar ? 'كمية محدودة' : 'Low Stock')}
            {product.status === 'unavailable' && (ar ? 'غير متوفر' : 'Unavailable')}
          </span>
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label="Wishlist"
            className={`p-1.5 rounded-lg border cursor-pointer ${
              isFav ? 'border-[#C43D3D] text-[#C43D3D] bg-red-50' : 'border-[#D8E0EA] text-[#5B6573]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <Link href={`/products/${product.id}`} className="block group">
          <div className="h-28 rounded-lg bg-[#F7F9FC] border border-[#D8E0EA] flex items-center justify-center overflow-hidden mb-3 text-xs font-mono text-[#5B6573]">
            {product.imageUrl
              ? <img src={product.imageUrl} alt={ar ? product.nameAr : product.nameEn} className="h-full w-full object-contain" />
              : product.sku}
          </div>
          <h3 className="font-semibold text-sm text-[#182230] group-hover:text-[#2563EB] line-clamp-2">
            {ar ? product.nameAr : product.nameEn}
          </h3>
        </Link>
        <p className="text-xs text-[#5B6573] mt-1">
          {ar ? product.unitAr : product.unitEn}
          {product.isWeighted ? (ar ? ' • بالوزن' : ' • Weighted') : ''}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-[#D8E0EA] flex items-center justify-between gap-2">
        <div>
          <div className="font-bold text-[#17365D] text-base">
            {product.priceSar.toFixed(2)} <span className="text-xs font-normal">SAR</span>
          </div>
          {product.oldPriceSar && (
            <div className="text-xs text-[#5B6573] line-through">{product.oldPriceSar.toFixed(2)} SAR</div>
          )}
        </div>

        {unavailable ? (
          <Link
            href="/replacement"
            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-[#B7791F] text-[#B7791F] px-2.5 py-1.5 text-xs font-medium"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            {ar ? 'بديل' : 'Substitute'}
          </Link>
        ) : inCart ? (
          <div className="flex items-center gap-1.5 bg-[#F7F9FC] border border-[#D8E0EA] rounded-lg p-1">
            <button
              onClick={() => updateQty(product.id, inCart.quantity - 1)}
              className="p-1 rounded hover:bg-white cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-semibold px-1.5">{inCart.quantity}</span>
            <button
              onClick={() => updateQty(product.id, inCart.quantity + 1)}
              className="p-1 rounded hover:bg-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => addToCart(product)}
            className="rounded-lg bg-[#2563EB] text-white px-3 py-1.5 text-xs font-medium hover:bg-blue-700 transition cursor-pointer"
          >
            {ar ? 'أضف للسلة' : 'Add'}
          </button>
        )}
      </div>
    </div>
  );
}
