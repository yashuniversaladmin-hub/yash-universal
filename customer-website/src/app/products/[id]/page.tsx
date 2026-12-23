'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import type { Product } from '@/lib/data';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';
import { CatalogProduct, resolveCatalogImageUrl, toStoreProduct } from '@/lib/catalog';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { lang, addToCart } = useStore();
  const ar = lang === 'ar';
  const [qty, setQty] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedNotice, setAddedNotice] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setImgFailed(false);
    setQty(1);
    customerGet<CatalogProduct>(`/catalog/products/${encodeURIComponent(id)}`)
      .then((catalogProduct) => {
        if (active) setProduct(toStoreProduct(catalogProduct));
      })
      .catch((reason: unknown) => {
        if (active) {
          setProduct(null);
          setError(reason instanceof Error ? reason.message : (ar ? 'تعذر تحميل هذا المنتج.' : 'Unable to load this product.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id, ar]);

  if (loading) {
    return (
      <div className="rounded-lg border border-[#D8E0EA] bg-white p-6 text-sm text-[#5B6573]">
        {ar ? 'جارٍ تحميل المنتج...' : 'Loading product...'}
      </div>
    );
  }
  if (error || !product) {
    return (
      <div className="space-y-4 rounded-lg border border-[#C43D3D] bg-[#FEF2F2] p-6 text-sm text-[#C43D3D]">
        <p>{error || (ar ? 'المنتج غير موجود.' : 'Product not found.')}</p>
        <Link href="/products" className="font-semibold underline">{ar ? 'العودة إلى المنتجات' : 'Back to products'}</Link>
      </div>
    );
  }

  const imageSrc = !imgFailed ? resolveCatalogImageUrl(product.imageUrl) : undefined;
  const clampedQty = Math.min(Math.max(1, qty), Math.max(1, product.stockQty));

  return (
    <div className="page-enter mx-auto grid max-w-4xl grid-cols-1 gap-8 rounded-3xl border border-[#E5ECF5] bg-white p-6 shadow-[0_20px_60px_-40px_rgba(23,54,93,0.5)] md:grid-cols-2 md:p-8">
      <div className="h-72 rounded-xl bg-[#F7F9FC] border border-[#D8E0EA] flex flex-col items-center justify-center overflow-hidden text-[#5B6573]">
        {imageSrc
          ? <img src={imageSrc} alt={ar ? product.nameAr : product.nameEn} onError={() => setImgFailed(true)} className="h-full w-full object-contain p-3" />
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
            {ar ? 'المنتج غير متوفر — معاينة البدائل' : 'Out of Stock — Preview Substitutes'}
          </Link>
        ) : (
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-3">
              <label htmlFor="product-qty" className="sr-only">{ar ? 'الكمية' : 'Quantity'}</label>
              <input
                id="product-qty"
                type="number"
                min={1}
                max={product.stockQty}
                value={clampedQty}
                onChange={(e) => {
                  const next = Number.parseInt(e.target.value, 10);
                  setQty(Number.isFinite(next) ? Math.min(Math.max(1, next), product.stockQty) : 1);
                  setAddedNotice(false);
                }}
                className="w-20 rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm text-center"
              />
              <button
                onClick={() => {
                  addToCart(product, clampedQty);
                  setAddedNotice(true);
                }}
                className="rounded-lg bg-[#2563EB] text-white px-6 py-2.5 text-sm font-semibold hover:bg-blue-700 cursor-pointer"
              >
                {ar ? 'إضافة إلى السلة' : 'Add to Cart'}
              </button>
            </div>
            {addedNotice && (
              <p role="status" className="text-xs font-semibold text-[#16845B]">
                {ar ? 'تمت إضافة المنتج إلى السلة.' : 'Added to your cart.'}{' '}
                <Link href="/cart" className="underline">{ar ? 'عرض السلة' : 'View cart'}</Link>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
