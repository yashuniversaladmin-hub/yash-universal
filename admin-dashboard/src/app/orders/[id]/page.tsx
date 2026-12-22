'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { apiGet, apiPost } from '@/lib/api';

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: string;
  discount: string;
  deliveryFee: string;
  vatAmount: string;
  total: string;
  currency: string;
  deliveryAddress: string;
  createdAt: string;
  deliveredAt: string | null;
  customer: { name: string; email: string; phone: string };
  items: Array<{ sku: string; productName: string; quantity: number; unitPrice: string }>;
};

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PICKING', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet<Order>(`/admin/orders/${id}`)
      .then((result) => {
        if (!active) return;
        setOrder(result);
        setStatus(result.status);
        setPaymentStatus(result.paymentStatus);
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load order.'); });
    return () => { active = false; };
  }, [id]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!order) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const updated = await apiPost<Order>(`/admin/orders/${id}/status`, {
        status,
        ...(paymentStatus !== order.paymentStatus ? { paymentStatus } : {}),
        reason,
      });
      setOrder(updated);
      setStatus(updated.status);
      setPaymentStatus(updated.paymentStatus);
      setNotice('Order status saved and recorded in the audit log.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to update order.');
    } finally {
      setBusy(false);
    }
  };

  if (!order) {
    return <div role={error ? 'alert' : 'status'} className="text-sm text-[#5B6573]">{error || 'Loading order…'}</div>;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <div className="font-mono text-xs text-[#2563EB]">AD-05 Order Detail</div>
        <h1 className="text-2xl font-bold text-[#17365D]">{order.orderNumber}</h1>
      </header>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#16845B]">{notice}</p>}

      <section className="grid gap-4 rounded-xl border border-[#D8E0EA] bg-white p-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div><span className="text-[#5B6573]">Customer</span><div className="mt-1 font-semibold">{order.customer.name}</div><div>{order.customer.phone}</div></div>
        <div><span className="text-[#5B6573]">Created</span><div className="mt-1 font-semibold">{new Date(order.createdAt).toLocaleString()}</div></div>
        <div><span className="text-[#5B6573]">Payment</span><div className="mt-1 font-semibold">{order.paymentMethod} / {order.paymentStatus}</div></div>
        <div><span className="text-[#5B6573]">Status</span><div className="mt-1 font-semibold">{order.status}</div></div>
        <div className="sm:col-span-2 lg:col-span-4"><span className="text-[#5B6573]">Delivery address</span><div className="mt-1 font-semibold">{order.deliveryAddress}</div></div>
      </section>

      <section className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
        <table className="w-full text-xs">
          <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>{['SKU', 'Product', 'Qty', 'Unit price', 'Line total'].map((head) => <th key={head} className="p-3 text-start">{head}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#D8E0EA]">{order.items.map((item) => <tr key={item.sku}><td className="p-3 font-mono">{item.sku}</td><td className="p-3">{item.productName}</td><td className="p-3">{item.quantity}</td><td className="p-3">{Number(item.unitPrice).toFixed(2)}</td><td className="p-3">{(Number(item.unitPrice) * item.quantity).toFixed(2)}</td></tr>)}</tbody>
        </table>
        <dl className="ml-auto max-w-xs space-y-1 p-4 text-xs">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{Number(order.subtotal).toFixed(2)} SAR</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>-{Number(order.discount).toFixed(2)} SAR</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{Number(order.deliveryFee).toFixed(2)} SAR</dd></div>
          <div className="flex justify-between"><dt>VAT</dt><dd>{Number(order.vatAmount).toFixed(2)} SAR</dd></div>
          <div className="flex justify-between border-t border-[#D8E0EA] pt-2 font-bold text-[#17365D]"><dt>Total</dt><dd>{Number(order.total).toFixed(2)} {order.currency}</dd></div>
        </dl>
      </section>

      <form onSubmit={save} className="space-y-4 rounded-xl border border-[#D8E0EA] bg-white p-5">
        <h2 className="font-bold text-sm text-[#17365D]">Update order state (audited)</h2>
        <p className="text-xs text-[#5B6573]">Points are issued only after the order is delivered and payment is confirmed. No payment gateway is connected.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-[#5B6573]">Order status
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm">
              {ORDER_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Payment status
            <select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm">
              {PAYMENT_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>
        <label className="block text-xs font-semibold text-[#5B6573]">Reason (required)
          <input value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} required className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
        </label>
        <button disabled={busy || reason.trim().length < 5} className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
          {busy ? 'Saving…' : 'Save status and audit'}
        </button>
      </form>
    </div>
  );
}
