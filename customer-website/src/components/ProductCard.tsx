'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Plus, Minus, AlertTriangle, Package } from 'lucide-react';
import { Product } from '@/lib/data';
import { useStore } from '@/context/StoreContext';
import { resolveCatalogImageUrl } from '@/lib/catalog';

export function ProductCard({ product }: { product: Product }) {
  const { lang, cart, addToCart, updateQty, wishlist, toggleWishlist } = useStore();
  const [imgFailed, setImgFailed] = useState(false);
  const ar = lang === 'ar';
  const inCart = cart.find((i) => i.product.id === product.id);
  const isFav = wishlist.includes(product.id);
  const unavailable = product.status === 'unavailable';
  const imageSrc = !imgFailed ? resolveCatalogImageUrl(product.imageUrl) : undefined;

  return (
    <article className="product-card group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#D8E0EA] bg-white/95 p-4 shadow-[0_8px_24px_-22px_rgba(23,54,93,0.5)]">
      <div>
        <div className="relative mb-4">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-[#E5ECF5] bg-gradient-to-br from-blue-50 via-slate-50 to-emerald-50">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={ar ? product.nameAr : product.nameEn}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105"
              />
            ) : (
              <>
                <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/70 blur-2xl" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/80 bg-white/75 text-[#2563EB] shadow-sm transition duration-300 group-hover:rotate-3 group-hover:scale-110">
                  <Package className="h-8 w-8" strokeWidth={1.6} />
                </div>
                <span className="absolute bottom-3 left-3 right-3 truncate rounded-lg bg-white/75 px-2.5 py-1.5 text-center font-mono text-[10px] tracking-wide text-[#5B6573] backdrop-blur">
                  {product.sku}
                </span>
              </>
            )}
          </div>
          <span
            className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm"
            style={{ backgroundColor: product.badgeColor }}
          >
            {product.status === 'available' && (ar ? 'متوفر' : 'Available')}
            {product.status === 'low_stock' && (ar ? 'كمية محدودة' : 'Low Stock')}
            {product.status === 'unavailable' && (ar ? 'غير متوفر' : 'Unavailable')}
          </span>
          <button
            onClick={() => toggleWishlist(product.id)}
            aria-label={ar ? 'أضف إلى المفضلة' : `Add ${product.nameEn} to wishlist`}
            className={`absolute right-2 top-2 rounded-full border p-2 shadow-sm backdrop-blur transition duration-200 hover:scale-110 cursor-pointer ${
              isFav ? 'border-red-200 bg-red-50 text-[#C43D3D]' : 'border-white/80 bg-white/85 text-[#5B6573] hover:text-[#C43D3D]'
            }`}
          >
            <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <Link href={`/products/${product.id}`} className="block group">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#2563EB]">
            {ar ? product.categoryAr : product.categoryEn}
          </p>
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#182230] transition-colors group-hover:text-[#2563EB]">
            {ar ? product.nameAr : product.nameEn}
          </h3>
        </Link>
        <p className="mt-1 text-xs text-[#5B6573]">
          {ar ? product.unitAr : product.unitEn}
          {product.isWeighted ? (ar ? ' • بالوزن' : ' • Weighted') : ''}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E9EEF5] pt-3">
        <div>
          <div className="text-lg font-extrabold tracking-tight text-[#17365D]">
            {product.priceSar.toFixed(2)} <span className="text-[11px] font-semibold text-[#5B6573]">SAR</span>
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
              aria-label={ar ? 'تقليل الكمية' : 'Decrease quantity'}
              className="rounded-md p-1.5 transition hover:bg-white cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-semibold px-1.5">{inCart.quantity}</span>
            <button
              onClick={() => updateQty(product.id, inCart.quantity + 1)}
              disabled={inCart.quantity >= product.stockQty}
              aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'}
              className="rounded-md p-1.5 transition hover:bg-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => addToCart(product)}
            className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md cursor-pointer"
          >
            {ar ? 'أضف للسلة' : 'Add'}
          </button>
        )}
      </div>
    </article>
  );
}
