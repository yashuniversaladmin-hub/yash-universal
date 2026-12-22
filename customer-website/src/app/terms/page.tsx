'use client';

import React from 'react';
import { useStore } from '@/context/StoreContext';

export default function TermsPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="max-w-3xl mx-auto rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
      <div className="text-xs text-[#5B6573]">Version 2.0 • 2026</div>
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'الشروط والأحكام' : 'Terms & Conditions'}</h1>
      <p className="text-sm text-[#5B6573] leading-relaxed">
        {ar
          ? 'تخضع جميع الطلبات عبر ياش يونيفرسال لتوفر المخزون في المستودع المركزي ونطاقات التغطية المعتمدة في أبها وخميس مشيط وسراة عبيدة.'
          : 'All orders placed on Yash Universal are fulfilled from our central warehouse subject to sellable inventory and serviceability in Abha, Khamis Mushait, and Sarat Abidah.'}
      </p>
    </div>
  );
}
