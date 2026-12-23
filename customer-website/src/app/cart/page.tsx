'use client';

import React from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function CartPage() {
  const { lang, cart, updateQty, removeFromCart } = useStore();
  const ar = lang === 'ar';

  const subtotal = cart.reduce((acc, i) => acc + i.product.priceSar * i.quantity, 0);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سلة التسوق' : 'Shopping Cart'}</h1>

      {cart.length === 0 ? (
        <div className="rounded-xl border border-[#D8E0EA] bg-white p-10 text-center space-y-3">
          <p className="text-sm text-[#5B6573]">{ar ? 'سلة التسوق فارغة.' : 'Your cart is empty.'}</p>
          <Link href="/products" className="inline-block rounded-lg bg-[#2563EB] text-white px-5 py-2 text-sm font-semibold">
            {ar ? 'تصفح المنتجات' : 'Browse Products'}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="rounded-xl border border-[#D8E0EA] bg-white p-4 flex items-center justify-between gap-4">
                <div>
                  <Link href={`/products/${product.id}`} className="font-semibold text-sm text-[#17365D] hover:text-[#2563EB]">
                    {ar ? product.nameAr : product.nameEn}
                  </Link>
                  <p className="text-xs text-[#5B6573]">
                    {product.priceSar.toFixed(2)} SAR / {ar ? product.unitAr : product.unitEn}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 border border-[#D8E0EA] rounded-lg px-2 py-1">
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, quantity - 1)}
                      aria-label={ar ? 'تقليل الكمية' : `Decrease quantity of ${product.nameEn}`}
                      className="cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      disabled={quantity >= product.stockQty}
                      onClick={() => updateQty(product.id, quantity + 1)}
                      aria-label={ar ? 'زيادة الكمية' : `Increase quantity of ${product.nameEn}`}
                      className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="font-bold text-sm text-[#17365D] w-24 text-end">
                    {(product.priceSar * quantity).toFixed(2)} SAR
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={ar ? `إزالة ${product.nameAr}` : `Remove ${product.nameEn}`}
                    className="text-[#C43D3D] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#D8E0EA] bg-white p-5 space-y-4 h-fit">
            <h2 className="font-bold text-base text-[#17365D]">{ar ? 'ملخص السلة' : 'Order Summary'}</h2>
            <p className="text-xs text-[#5B6573]">
              {ar ? 'يمكنك اختيار خصم نقاط مؤهل عند إتمام الطلب.' : 'Eligible points discounts can be selected at checkout.'}
            </p>
            <div className="space-y-2 text-sm border-t border-[#D8E0EA] pt-3">
              <div className="flex justify-between">
                <span className="text-[#5B6573]">{ar ? 'المجموع الفرعي' : 'Subtotal'}</span>
                <span>{subtotal.toFixed(2)} SAR</span>
              </div>
              <div className="flex justify-between font-bold text-[#17365D] pt-2 border-t border-[#D8E0EA]">
                <span>{ar ? 'الإجمالي التقديري' : 'Estimated Total'}</span>
                <span>{subtotal.toFixed(2)} SAR</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className="block text-center rounded-lg bg-[#2563EB] text-white py-2.5 text-sm font-semibold hover:bg-blue-700"
            >
              {ar ? 'إتمام الطلب' : 'Proceed to Checkout'}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
