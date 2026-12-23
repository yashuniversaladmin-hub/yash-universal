'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { customerPost } from '@/lib/customer-api';

type PaymentMethod = 'COD';
type CreatedOrder = {
  orderNumber: string;
  total: string;
  currency: string;
  paymentStatus: string;
};

function createRequestKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 18)}`;
}

export default function PaymentPage() {
  const { lang, customer, cart, address, selectedRedemptionId, setSelectedRedemptionId, clearCart, setLastOrderId, setLastOrderTotal, setLastOrderPaymentStatus } = useStore();
  const ar = lang === 'ar';
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>('COD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');

  useEffect(() => {
    setIdempotencyKey('');
  }, [cart, address, selectedRedemptionId]);

  const handlePlaceOrder = async () => {
    if (!customer) return;
    if (cart.length === 0) {
      setError(ar ? 'السلة فارغة.' : 'Your cart is empty.');
      return;
    }
    setError('');
    setSubmitting(true);
    const requestKey = idempotencyKey || createRequestKey();
    setIdempotencyKey(requestKey);
    try {
      const order = await customerPost<CreatedOrder>('/orders', {
        items: cart.map(({ product, quantity }) => ({ sku: product.sku, quantity })),
        deliveryAddress: address,
        paymentMethod: method,
        idempotencyKey: requestKey,
        ...(selectedRedemptionId ? { redemptionId: selectedRedemptionId } : {}),
      });
      setLastOrderId(order.orderNumber);
      setLastOrderTotal(order.total);
      setLastOrderPaymentStatus(order.paymentStatus);
      setSelectedRedemptionId(null);
      clearCart();
      router.push('/confirmation');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : (ar ? 'تعذر إنشاء الطلب.' : 'Unable to place the order.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-[#D8E0EA] bg-white p-6 text-center">
        <p className="text-sm text-[#5B6573]">{ar ? 'سجّل الدخول قبل إتمام الطلب.' : 'Sign in before placing your order.'}</p>
        <Link href="/login" className="mt-4 inline-block rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-5 rounded-2xl border border-[#D8E0EA] bg-white p-6">
      <h1 className="text-xl font-bold text-[#17365D]">{ar ? 'اختيار وسيلة الدفع' : 'Payment Method'}</h1>
      <p className="text-sm text-[#5B6573]">
        {ar
          ? 'سيتم احتساب الأسعار والمخزون والضريبة من الخادم. لا يوجد اتصال ببوابة دفع حالياً؛ ستبقى حالة الدفع معلقة حتى التأكيد.'
          : 'Prices, stock, and tax are validated by the server. No payment gateway is connected yet; payment remains pending until confirmed.'}
      </p>

      <div className="space-y-3 text-sm">
        {[
          { id: 'COD' as const, en: 'Cash on delivery', ar: 'الدفع عند الاستلام' },
        ].map((option) => (
          <label
            key={option.id}
            className={`flex items-center gap-3 rounded-xl border p-3.5 ${method === option.id ? 'border-[#2563EB] bg-blue-50/40' : 'border-[#D8E0EA]'}`}
          >
            <input type="radio" name="payment" checked={method === option.id} onChange={() => setMethod(option.id)} />
            <span className="font-medium">{ar ? option.ar : option.en}</span>
          </label>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-lg bg-[#F7F9FC] p-3 text-xs text-[#5B6573]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#16845B]" />
        <span>{ar ? 'لن يتم جمع أو تخزين بيانات البطاقة هنا.' : 'Payment card details are not collected or stored here.'}</span>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      <button
        onClick={() => void handlePlaceOrder()}
        disabled={submitting || cart.length === 0}
        className="w-full rounded-lg bg-[#16845B] py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? (ar ? 'جارٍ إرسال الطلب...' : 'Placing order…') : (ar ? 'تأكيد الطلب' : 'Place order')}
      </button>
    </div>
  );
}
