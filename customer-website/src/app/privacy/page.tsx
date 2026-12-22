'use client';

import React from 'react';
import { useStore } from '@/context/StoreContext';

export default function PrivacyPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="max-w-3xl mx-auto rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
      <div className="text-xs text-[#5B6573]">Version 2.0 • 2026</div>
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سياسة الخصوصية وحقوق البيانات' : 'Privacy Notice & Data Rights'}</h1>
      <p className="text-sm text-[#5B6573] leading-relaxed">
        {ar
          ? 'نلتزم بحماية بياناتك الشخصية؛ لا يطلع المندوب إلا على الحد الأدنى من بيانات التواصل اللازمة للتوصيل، ولا يتم تخزين بيانات البطاقات البنكية.'
          : 'We protect your personal data; riders receive only minimum necessary contact details for delivery, and full payment card details are never stored.'}
      </p>
    </div>
  );
}
