'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export default function OffersPage() {
  const { lang } = useStore();
  const ar = lang === 'ar';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'العروض والكوبونات' : 'Offers & Coupons'}</h1>
      <div className="rounded-xl border border-[#D8E0EA] bg-white p-5">
        <h2 className="font-bold text-base text-[#17365D]">{ar ? 'مكافآت العضوية' : 'Membership rewards'}</h2>
        <p className="mt-2 text-sm text-[#5B6573]">
          {ar ? 'استبدل نقاطك بمكافآت الخصم المتاحة من صفحة العضوية.' : 'Redeem points for currently available discounts and product rewards from your membership page.'}
        </p>
        <Link href="/membership" className="mt-4 inline-block rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white">
          {ar ? 'عرض المكافآت' : 'View rewards'}
        </Link>
      </div>
    </div>
  );
}
