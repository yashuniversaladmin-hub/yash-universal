'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';

export default function SupportPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const [message, setMessage] = useState('');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'الدعم والمساعدة' : 'Customer Support'}</h1>
      <div className="rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-[#B7791F]">
          {ar
            ? 'خدمة تذاكر الدعم الإلكتروني غير متصلة بالخادم حالياً. لن يتم إرسال أو حفظ أي تذكرة.'
            : 'Online support ticketing is not connected to a backend service yet. No ticket will be sent or stored.'}
        </div>
        <h2 className="font-semibold text-base text-[#17365D]">{ar ? 'نموذج تذكرة دعم (معاينة)' : 'Support Ticket Form (Preview)'}</h2>
        <div className="space-y-3">
          <select className="w-full rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] px-3 py-2 text-sm" disabled>
            <option>{ar ? 'مشكلة في الطلب أو التوصيل' : 'Order / Delivery Issue'}</option>
            <option>{ar ? 'استبدال أو منتج مفقود' : 'Replacement / Missing Item'}</option>
            <option>{ar ? 'الدفع أو الاسترداد' : 'Payment / Refund'}</option>
          </select>
          <textarea
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={ar ? 'اكتب تفاصيل المشكلة (معاينة فقط)...' : 'Describe your issue (preview only)...'}
            className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm"
            disabled
          />
          <button
            type="button"
            disabled
            className="rounded-lg bg-slate-300 text-slate-600 px-5 py-2 text-sm font-semibold cursor-not-allowed"
          >
            {ar ? 'إرسال التذكرة (غير مفعل)' : 'Submit Ticket (Not Connected)'}
          </button>
        </div>
      </div>
    </div>
  );
}
