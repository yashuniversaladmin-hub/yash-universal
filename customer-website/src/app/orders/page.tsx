'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { customerGet, customerPost } from '@/lib/customer-api';

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
  items: Array<{ sku: string; productName: string; quantity: number }>;
};

export default function OrdersPage() {
  const { lang, customer } = useStore();
  const ar = lang === 'ar';
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [canceling, setCanceling] = useState('');

  const loadOrders = React.useCallback(async () => {
    if (!customer) return;
    setLoading(true);
    setError('');
    try {
      setOrders(await customerGet<Order[]>('/orders'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load your orders.');
    } finally {
      setLoading(false);
    }
  }, [customer]);

  useEffect(() => {
    if (!customer) return;
    void loadOrders();
  }, [customer, loadOrders]);

  const cancelOrder = async (id: string) => {
    setCanceling(id);
    setError('');
    try {
      await customerPost(`/orders/${id}/cancel`, {});
      await loadOrders();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to cancel this order.');
    } finally {
      setCanceling('');
    }
  };

  if (!customer) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#D8E0EA] bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سجل الطلبات' : 'Order History'}</h1>
        <p className="mt-3 text-sm text-[#5B6573]">{ar ? 'سجّل الدخول لمشاهدة طلباتك.' : 'Sign in to view your orders.'}</p>
        <Link href="/login" className="mt-5 inline-block rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'سجل الطلبات' : 'Order History'}</h1>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      {loading && <p role="status" className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل الطلبات...' : 'Loading orders…'}</p>}
      <div className="space-y-3">
        {orders.map((order) => (
          <article key={order.id} className="rounded-xl border border-[#D8E0EA] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="font-mono text-sm font-bold text-[#17365D]">{order.orderNumber}</div>
                <div className="mt-1 text-xs text-[#5B6573]">{new Date(order.createdAt).toLocaleString()} • {Number(order.total).toFixed(2)} {order.currency}</div>
              </div>
              <div className="flex gap-2">
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]">{order.status}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{order.paymentStatus}</span>
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-xs text-[#5B6573]">
              {order.items.map((item) => <li key={`${order.id}-${item.sku}`}>{item.quantity} × {item.productName} <span className="font-mono">({item.sku})</span></li>)}
            </ul>
            {(order.status === 'PENDING' || order.status === 'CONFIRMED') && order.paymentStatus !== 'PAID' && (
              <button disabled={canceling === order.id} onClick={() => void cancelOrder(order.id)} className="mt-3 rounded-lg border border-[#C43D3D] px-3 py-1.5 text-xs font-semibold text-[#C43D3D] disabled:opacity-50">
                {canceling === order.id ? 'Cancelling…' : (ar ? 'إلغاء الطلب' : 'Cancel order')}
              </button>
            )}
          </article>
        ))}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-xl border border-[#D8E0EA] bg-white p-5 text-sm text-[#5B6573]">{ar ? 'لا توجد طلبات بعد.' : 'No orders yet.'}</div>
        )}
      </div>
    </div>
  );
}
