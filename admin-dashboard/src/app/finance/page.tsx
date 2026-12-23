'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError, apiGet } from '@/lib/api';

type OrderPaymentRow = {
  id: string;
  orderNumber: string;
  paymentMethod: string;
  paymentStatus: string;
  total: string;
  currency: string;
  status: string;
};

export default function FinancePage() {
  const [orders, setOrders] = useState<OrderPaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiGet<OrderPaymentRow[]>('/admin/orders')
      .then((rows) => {
        if (active) setOrders(rows);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof ApiError ? reason.message : 'Unable to load payment records.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#17365D]">AD-22 Payments & COD Settlement</h1>
        <p className="text-xs text-[#5B6573]">Live order payment statuses from the database. No external online payment gateway is connected.</p>
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}
      <div className="rounded-xl border border-[#D8E0EA] bg-white overflow-x-auto">
        {loading ? (
          <p className="p-6 text-sm text-[#5B6573]">Loading payment records…</p>
        ) : (
          <table className="w-full text-xs">
            <thead className="bg-[#F7F9FC] text-[#5B6573]">
              <tr>
                <th className="p-3 text-start">Order</th>
                <th className="p-3 text-start">Method</th>
                <th className="p-3 text-start">Order State</th>
                <th className="p-3 text-start">Amount</th>
                <th className="p-3 text-start">Payment State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8E0EA]">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="p-3 font-mono font-semibold text-[#2563EB]">
                    <Link href={`/orders/${order.id}`}>{order.orderNumber}</Link>
                  </td>
                  <td className="p-3">{order.paymentMethod}</td>
                  <td className="p-3">{order.status}</td>
                  <td className="p-3 font-semibold">{Number(order.total).toFixed(2)} {order.currency}</td>
                  <td className={`p-3 font-semibold ${order.paymentStatus === 'PAID' ? 'text-[#16845B]' : order.paymentStatus === 'FAILED' ? 'text-[#C43D3D]' : 'text-[#B7791F]'}`}>
                    {order.paymentStatus}
                  </td>
                </tr>
              ))}
              {!orders.length && !error && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-[#5B6573]">No order payment records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
