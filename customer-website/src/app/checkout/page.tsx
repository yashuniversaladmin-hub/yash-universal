'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { SERVICE_ZONES } from '@/lib/data';
import { customerGet } from '@/lib/customer-api';

type PendingRewardRedemption = {
  id: string;
  status: string;
  discountAmount: string | null;
  expiresAt: string | null;
  reward: { nameEn: string; nameAr: string; type: string };
};
type LoyaltyHistoryEntry = { redemption?: PendingRewardRedemption | null };

export default function CheckoutPage() {
  const { lang, cart, zoneId, address, customer, selectedRedemptionId, setSelectedRedemptionId } = useStore();
  const ar = lang === 'ar';
  const zone = SERVICE_ZONES.find((z) => z.id === zoneId) ?? SERVICE_ZONES[0];
  const [redemptions, setRedemptions] = useState<PendingRewardRedemption[]>([]);
  const [loadError, setLoadError] = useState('');

  const subtotal = cart.reduce((acc, i) => acc + i.product.priceSar * i.quantity, 0);
  const selectedReward = redemptions.find((entry) => entry.id === selectedRedemptionId);
  const discount = selectedReward?.discountAmount ? Number(selectedReward.discountAmount) : 0;

  useEffect(() => {
    if (!customer) {
      setRedemptions([]);
      return;
    }
    let active = true;
    customerGet<LoyaltyHistoryEntry[]>('/loyalty/history')
      .then((history) => {
        if (!active) return;
        const now = Date.now();
        const available = history
          .map((entry) => entry.redemption)
          .filter((entry): entry is PendingRewardRedemption => Boolean(
            entry &&
            entry.status === 'PENDING' &&
            entry.reward.type === 'DISCOUNT' &&
            entry.discountAmount &&
            (!entry.expiresAt || new Date(entry.expiresAt).getTime() > now),
          ));
        setRedemptions(available);
        if (selectedRedemptionId && !available.some((entry) => entry.id === selectedRedemptionId)) {
          setSelectedRedemptionId(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) setLoadError(reason instanceof Error ? reason.message : 'Unable to load your reward redemptions.');
      });
    return () => { active = false; };
  }, [customer, selectedRedemptionId, setSelectedRedemptionId]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'مراجعة وتأكيد الطلب' : 'Checkout'}</h1>

      <div className="rounded-xl border border-[#D8E0EA] bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm text-[#17365D]">{ar ? 'عنوان التوصيل' : 'Delivery Address'}</h2>
          <Link href="/location" className="text-xs text-[#2563EB] hover:underline">{ar ? 'تعديل' : 'Edit'}</Link>
        </div>
        <p className="text-sm text-[#182230]">{address}</p>
        <p className="text-xs text-[#16845B]">
          {ar ? `النطاق: ${zone.nameAr} • الوصول المتوقع: ${zone.etaAr}` : `Zone: ${zone.nameEn} • Estimated ETA: ${zone.etaEn}`}
        </p>
      </div>

      <div className="rounded-xl border border-[#D8E0EA] bg-white p-5 space-y-3 text-sm">
        <h2 className="font-semibold text-[#17365D]">{ar ? 'تقدير السلة' : 'Cart estimate'}</h2>
        <div className="flex justify-between"><span className="text-[#5B6573]">{ar ? 'المنتجات (تقديري)' : 'Items subtotal (estimate)'}</span><span>{subtotal.toFixed(2)} SAR</span></div>
        {selectedReward && (
          <div className="flex justify-between text-[#16845B]"><span>{ar ? selectedReward.reward.nameAr : selectedReward.reward.nameEn}</span><span>-{discount.toFixed(2)} SAR</span></div>
        )}
        {redemptions.length > 0 && (
          <label className="block text-xs font-semibold text-[#5B6573]">
            {ar ? 'خصم نقاط معلق' : 'Pending points discount'}
            <select value={selectedRedemptionId ?? ''} onChange={(event) => setSelectedRedemptionId(event.target.value || null)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm">
              <option value="">{ar ? 'بدون خصم' : 'No discount'}</option>
              {redemptions.map((redemption) => <option key={redemption.id} value={redemption.id}>{ar ? redemption.reward.nameAr : redemption.reward.nameEn} — SAR {Number(redemption.discountAmount).toFixed(2)}</option>)}
            </select>
          </label>
        )}
        {loadError && <p role="alert" className="text-xs text-[#C43D3D]">{loadError}</p>}
        <p className="text-xs text-[#5B6573]">
          {ar
            ? 'هذا تقدير من كتالوج التطبيق. سيحسب الخادم السعر النهائي والضريبة ورسوم التوصيل بعد التحقق من المخزون.'
            : 'This is a catalog estimate. The server calculates the final price, tax, and delivery charge after checking stock.'}
        </p>
        <div className="flex justify-between font-bold text-base text-[#17365D] border-t border-[#D8E0EA] pt-3">
          <span>{ar ? 'الإجمالي النهائي' : 'Final total'}</span>
          <span>{ar ? 'يحسب عند إرسال الطلب' : 'Calculated on order submission'}</span>
        </div>
        {cart.length === 0 ? (
          <div className="mt-4 space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-center text-xs text-[#B7791F]">
            <p>{ar ? 'سلة التسوق فارغة. أضف منتجات قبل المتابعة للدفع.' : 'Your cart is empty. Add items before proceeding to payment.'}</p>
            <Link href="/products" className="inline-block rounded-lg bg-[#2563EB] px-4 py-2 font-semibold text-white">
              {ar ? 'تصفح المنتجات' : 'Browse Products'}
            </Link>
          </div>
        ) : (
          <Link
            href="/payment"
            className="block text-center rounded-lg bg-[#2563EB] text-white py-2.5 font-semibold mt-4 hover:bg-blue-700"
          >
            {ar ? 'المتابعة للدفع' : 'Continue to Payment'}
          </Link>
        )}
      </div>
    </div>
  );
}
