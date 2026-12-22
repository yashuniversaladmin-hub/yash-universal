'use client';

import React, { useState } from 'react';
import { useStore } from '@/context/StoreContext';

export default function SupportPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'الدعم والمساعدة' : 'Customer Support'}</h1>
      <div className="rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
        <h2 className="font-semibold text-base text-[#17365D]">{ar ? 'فتح تذكرة دعم' : 'Create Support Ticket'}</h2>
        {submitted ? (
          <div className="text-sm text-[#16845B] font-medium">
            {ar ? 'تم استلام تذكرتك وسيتواصل معك فريق الدعم قريباً.' : 'Your support ticket has been submitted.'}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-3"
          >
            <select className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm">
              <option>{ar ? 'مشكلة في الطلب أو التوصيل' : 'Order / Delivery Issue'}</option>
              <option>{ar ? 'استبدال أو منتج مفقود' : 'Replacement / Missing Item'}</option>
              <option>{ar ? 'الدفع أو الاسترداد' : 'Payment / Refund'}</option>
            </select>
            <textarea
              rows={4}
              placeholder={ar ? 'اكتب تفاصيل المشكلة...' : 'Describe your issue...'}
              className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm"
              required
            />
            <button type="submit" className="rounded-lg bg-[#2563EB] text-white px-5 py-2 text-sm font-semibold cursor-pointer">
              {ar ? 'إرسال التذكرة' : 'Submit Ticket'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
