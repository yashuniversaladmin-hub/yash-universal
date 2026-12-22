'use client';

import React from 'react';
import { useStore } from '@/context/StoreContext';

export default function RefundPolicyPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="max-w-3xl mx-auto rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
      <div className="text-xs text-[#5B6573]">Version 2.0 • 2026</div>
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سياسة الإلغاء والاسترجاع والاسترداد' : 'Cancellation, Returns & Refund Policy'}</h1>
      <p className="text-sm text-[#5B6573] leading-relaxed">
        {ar
          ? 'تتم معالجة طلبات الإلغاء والاسترداد وفق الأنظمة السعودية، مع مراعاة طبيعة المنتجات الطازجة وسريعة التلف وموافقة العميل المسبقة على البدائل.'
          : 'Cancellations, returns, and refunds follow Saudi compliance standards, accounting for perishable goods and explicit customer replacement approval rules.'}
      </p>
    </div>
  );
}
