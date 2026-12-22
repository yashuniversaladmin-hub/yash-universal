'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function ConfirmationPage() {
  const { lang, lastOrderId, lastOrderTotal, lastOrderPaymentStatus } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="max-w-lg mx-auto rounded-2xl border border-[#D8E0EA] bg-white p-8 text-center space-y-4">
      <CheckCircle2 className="w-12 h-12 text-[#16845B] mx-auto" />
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'تم تسجيل طلبك' : 'Order placed'}</h1>
      <p className="text-sm text-[#5B6573]">
        {ar ? `رقم الطلب: ${lastOrderId}` : `Order: ${lastOrderId}`}
      </p>
      {lastOrderTotal && <p className="font-semibold text-[#17365D]">{Number(lastOrderTotal).toFixed(2)} SAR</p>}
      <p className="text-xs text-[#5B6573]">
        {ar ? `حالة الدفع: ${lastOrderPaymentStatus || 'PENDING'}` : `Payment status: ${lastOrderPaymentStatus || 'PENDING'}`}
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/tracking" className="rounded-lg bg-[#2563EB] text-white px-5 py-2.5 text-sm font-semibold">
          {ar ? 'تتبع الطلب مباشرة' : 'Track Live Order'}
        </Link>
        <Link href="/products" className="rounded-lg border border-[#D8E0EA] px-5 py-2.5 text-sm font-semibold">
          {ar ? 'مواصلة التسوق' : 'Continue Shopping'}
        </Link>
      </div>
    </div>
  );
}
