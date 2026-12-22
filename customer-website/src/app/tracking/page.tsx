'use client';

import React from 'react';
import { useStore } from '@/context/StoreContext';

const STEPS = [
  { key: 'received', en: 'Received', ar: 'تم الاستلام', done: true },
  { key: 'confirmed', en: 'Confirmed', ar: 'تم التأكيد', done: true },
  { key: 'picking', en: 'Picking at Warehouse', ar: 'جاري التجهيز في المستودع', done: true },
  { key: 'packed', en: 'Packed & QC Passed', ar: 'تم التغليف وفحص الجودة', done: false },
  { key: 'assigned', en: 'Rider Assigned', ar: 'تم تعيين المندوب', done: false },
  { key: 'delivered', en: 'Delivered', ar: 'تم التوصيل', done: false },
];

export default function TrackingPage() {
  const { lang, lastOrderId } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'تتبع الطلب المباشر' : 'Live Order Tracking'}</h1>
        <span className="font-mono text-sm font-semibold text-[#2563EB]">{lastOrderId}</span>
      </div>

      <div className="rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-[#5B6573]">{ar ? 'الوقت المتوقع للوصول' : 'Estimated Arrival'}</span>
          <span className="font-bold text-[#16845B]">{ar ? '٣٢ دقيقة' : '32 mins'}</span>
        </div>

        <div className="space-y-3 pt-2">
          {STEPS.map((s, idx) => (
            <div key={s.key} className="flex items-center gap-3">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  s.done ? 'bg-[#16845B] text-white' : 'bg-[#F7F9FC] border border-[#D8E0EA] text-[#5B6573]'
                }`}
              >
                {idx + 1}
              </div>
              <span className={`text-sm ${s.done ? 'font-semibold text-[#17365D]' : 'text-[#5B6573]'}`}>
                {ar ? s.ar : s.en}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
