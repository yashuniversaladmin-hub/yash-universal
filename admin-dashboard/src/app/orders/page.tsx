'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiGet } from '@/lib/api';

type AdminOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: string;
  currency: string;
  createdAt: string;
  customer: { name: string; phone: string; email: string };
  items: Array<{ sku: string; quantity: number }>;
};

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PICKING', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

export default function OrdersManagementPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const query = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
    apiGet<AdminOrder[]>(`/admin/orders${query}`)
      .then((result) => { if (active) setOrders(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load orders.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17365D]">AD-04 Order Management</h1>
          <p className="text-xs text-[#5B6573]">Live orders, audited fulfilment status and payment confirmation.</p>
        </div>
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs">
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      {loading && <p role="status" className="text-sm text-[#5B6573]">Loading live orders…</p>}
      <div className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
        <table className="w-full text-xs">
          <thead className="bg-[#F7F9FC] text-[#5B6573]">
            <tr>{['Order', 'Customer', 'Items', 'Payment', 'Total', 'Status', 'Actions'].map((head) => <th key={head} className="p-3 text-start">{head}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-[#D8E0EA]">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="p-3 font-mono font-bold text-[#2563EB]">{order.orderNumber}<span className="block font-sans font-normal text-[#5B6573]">{new Date(order.createdAt).toLocaleString()}</span></td>
                <td className="p-3">{order.customer.name}<span className="block text-[#5B6573]">{order.customer.phone}</span></td>
                <td className="p-3">{order.items.length}</td>
                <td className="p-3">{order.paymentMethod}<span className="block font-semibold">{order.paymentStatus}</span></td>
                <td className="p-3 font-semibold">{Number(order.total).toFixed(2)} {order.currency}</td>
                <td className="p-3 font-semibold">{order.status}</td>
                <td className="p-3"><Link href={`/orders/${order.id}`} className="rounded border border-[#D8E0EA] px-2 py-1 hover:bg-[#F7F9FC]">Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && orders.length === 0 && <p className="p-5 text-sm text-[#5B6573]">No orders found.</p>}
      </div>
    </div>
  );
}
