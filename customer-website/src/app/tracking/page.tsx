'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { customerGet } from '@/lib/customer-api';

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
};

const STEPS = [
  { key: 'PENDING', en: 'Received', ar: 'تم الاستلام' },
  { key: 'CONFIRMED', en: 'Confirmed', ar: 'تم التأكيد' },
  { key: 'PICKING', en: 'Picking at Warehouse', ar: 'جاري التجهيز في المستودع' },
  { key: 'PACKED', en: 'Packed & Ready', ar: 'تم التغليف وجاهز' },
  { key: 'DISPATCHED', en: 'Dispatched', ar: 'خرج للتوصيل' },
  { key: 'DELIVERED', en: 'Delivered', ar: 'تم التوصيل' },
];

export default function TrackingPage() {
  const { lang, customer, lastOrderId } = useStore();
  const ar = lang === 'ar';
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderNumber, setSelectedOrderNumber] = useState(lastOrderId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!customer) return;
    let active = true;
    setLoading(true);
    setError('');
    customerGet<Order[]>('/orders')
      .then((list) => {
        if (!active) return;
        setOrders(list);
        if (!selectedOrderNumber && list[0]) {
          setSelectedOrderNumber(list[0].orderNumber);
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : (ar ? 'تعذر تحميل حالة الطلب.' : 'Unable to load order status.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [customer, ar, selectedOrderNumber]);

  if (!customer) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#D8E0EA] bg-white p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'تتبع الطلب' : 'Order Tracking'}</h1>
        <p className="text-sm text-[#5B6573]">
          {ar ? 'سجّل الدخول لعرض الحالة الفعلية لطلباتك.' : 'Sign in to view the live status of your orders.'}
        </p>
        <Link href="/login" className="inline-block rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white">
          {ar ? 'تسجيل الدخول' : 'Sign in'}
        </Link>
      </div>
    );
  }

  const activeOrder = orders.find((o) => o.orderNumber === selectedOrderNumber) ?? orders[0] ?? null;
  const currentStepIdx = activeOrder ? STEPS.findIndex((s) => s.key === activeOrder.status) : -1;
  const terminalState = activeOrder && (activeOrder.status === 'CANCELLED' || activeOrder.status === 'REFUNDED');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'تتبع الطلب' : 'Order Tracking'}</h1>
        {orders.length > 1 && (
          <select
            value={activeOrder?.orderNumber ?? ''}
            onChange={(e) => setSelectedOrderNumber(e.target.value)}
            className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 font-mono text-xs"
          >
            {orders.map((order) => (
              <option key={order.id} value={order.orderNumber}>{order.orderNumber}</option>
            ))}
          </select>
        )}
      </div>

      <p className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-[#17365D]">
        {ar
          ? 'يتم تحديث حالة الطلب من المستودع والإدارة. تتبع موقع المندوب المباشر عبر GPS غير متصل حالياً.'
          : 'Order stages reflect server-verified fulfilment updates. Live GPS rider tracking is not connected yet.'}
      </p>

      {loading && <p className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل حالة الطلب...' : 'Loading order status...'}</p>}
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#C43D3D]">{error}</p>}

      {!loading && !error && !activeOrder && (
        <div className="rounded-2xl border border-[#D8E0EA] bg-white p-8 text-center text-sm text-[#5B6573] space-y-3">
          <p>{ar ? 'لا توجد طلبات لتتبعها حالياً.' : 'You have no orders to track yet.'}</p>
          <Link href="/products" className="inline-block rounded-lg bg-[#2563EB] px-4 py-2 font-semibold text-white">
            {ar ? 'تسوق الآن' : 'Shop Essentials'}
          </Link>
        </div>
      )}

      {activeOrder && (
        <div className="rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-[#D8E0EA] pb-3">
            <span className="font-mono font-bold text-[#17365D]">{activeOrder.orderNumber}</span>
            <span className="font-semibold text-[#2563EB]">
              {activeOrder.status} • {activeOrder.paymentStatus}
            </span>
          </div>

          {terminalState ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-[#B7791F]">
              {ar ? `حالة الطلب الحالية: ${activeOrder.status}` : `This order is currently marked ${activeOrder.status}.`}
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {STEPS.map((s, idx) => {
                const done = currentStepIdx >= idx;
                return (
                  <div key={s.key} className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        done ? 'bg-[#16845B] text-white' : 'bg-[#F7F9FC] border border-[#D8E0EA] text-[#5B6573]'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span className={`text-sm ${done ? 'font-semibold text-[#17365D]' : 'text-[#5B6573]'}`}>
                      {ar ? s.ar : s.en}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
