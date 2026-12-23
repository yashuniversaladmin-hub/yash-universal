'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError, apiGet } from '@/lib/api';

type AdminOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
  customer: { name: string; phone: string };
};

type ProductPage = { total: number };
type InventoryRow = { onHand: number; reserved: number; damaged: number };

export default function AdminOverviewPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [productCount, setProductCount] = useState<number | null>(null);
  const [lowStockCount, setLowStockCount] = useState<number | null>(null);
  const [ordersRestricted, setOrdersRestricted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.allSettled([
      apiGet<AdminOrder[]>('/admin/orders'),
      apiGet<ProductPage>('/products?page=1&limit=1'),
      apiGet<InventoryRow[]>('/inventory'),
    ])
      .then(([ordersRes, productsRes, inventoryRes]) => {
        if (!active) return;
        if (ordersRes.status === 'fulfilled') {
          setOrders(ordersRes.value);
          setOrdersRestricted(false);
        } else if (ordersRes.reason instanceof ApiError && ordersRes.reason.status === 403) {
          setOrdersRestricted(true);
        } else {
          setError(ordersRes.reason instanceof Error ? ordersRes.reason.message : 'Unable to load orders.');
        }

        if (productsRes.status === 'fulfilled') {
          setProductCount(productsRes.value.total);
        }
        if (inventoryRes.status === 'fulfilled') {
          const low = inventoryRes.value.filter(
            (row) => row.onHand - row.reserved - row.damaged <= 6,
          ).length;
          setLowStockCount(low);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const paidRevenue = orders
    .filter((order) => order.paymentStatus === 'PAID')
    .reduce((sum, order) => sum + Number(order.total), 0);
  const activeOrders = orders.filter(
    (order) => !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(order.status),
  );
  const pendingOrders = orders.filter((order) => order.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17365D]">AD-02 Operational Overview</h1>
          <p className="text-xs text-[#5B6573]">Live metrics from PostgreSQL — Central Warehouse, Abha</p>
        </div>
        <Link
          href="/products"
          className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Manage Catalog
        </Link>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Confirmed Paid Revenue',
            value: ordersRestricted ? 'Restricted' : `${paidRevenue.toFixed(2)} SAR`,
            sub: ordersRestricted ? 'Requires order access role' : 'Orders with paymentStatus=PAID',
            tone: 'text-[#17365D]',
          },
          {
            label: 'Active Orders',
            value: ordersRestricted ? 'Restricted' : String(activeOrders.length),
            sub: ordersRestricted ? 'Viewer role cannot read orders' : `${pendingOrders} pending confirmation`,
            tone: 'text-[#2563EB]',
          },
          {
            label: 'Total Catalog Products',
            value: productCount === null ? '—' : String(productCount),
            sub: 'Active & inactive SKUs in DB',
            tone: 'text-[#16845B]',
          },
          {
            label: 'Low / Out-of-Stock Rows',
            value: lowStockCount === null ? '—' : String(lowStockCount),
            sub: 'Available stock ≤ 6 units',
            tone: 'text-[#B7791F]',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#D8E0EA] bg-white p-5">
            <div className="text-xs text-[#5B6573] font-medium">{kpi.label}</div>
            <div className={`text-2xl font-bold mt-1 ${kpi.tone}`}>{loading ? '…' : kpi.value}</div>
            <div className="text-[11px] text-[#5B6573] mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#D8E0EA] bg-white overflow-hidden">
        <div className="p-4 border-b border-[#D8E0EA] flex items-center justify-between">
          <h2 className="font-bold text-sm text-[#17365D]">Recent Orders</h2>
          <Link href="/orders" className="text-xs font-semibold text-[#2563EB] hover:underline">
            Open Order Management →
          </Link>
        </div>
        {ordersRestricted ? (
          <p className="p-5 text-xs text-[#5B6573]">Your role does not have permission to view customer orders.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="bg-[#F7F9FC] text-xs text-[#5B6573]">
                <tr>
                  <th className="p-3 text-start">Order #</th>
                  <th className="p-3 text-start">Customer</th>
                  <th className="p-3 text-start">Date</th>
                  <th className="p-3 text-start">Total</th>
                  <th className="p-3 text-start">Payment</th>
                  <th className="p-3 text-start">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8E0EA] text-xs">
                {orders.slice(0, 10).map((o) => (
                  <tr key={o.id} className="hover:bg-[#F7F9FC]">
                    <td className="p-3 font-mono font-semibold text-[#2563EB]">
                      <Link href={`/orders/${o.id}`}>{o.orderNumber}</Link>
                    </td>
                    <td className="p-3">{o.customer.name}</td>
                    <td className="p-3 whitespace-nowrap">{new Date(o.createdAt).toLocaleString()}</td>
                    <td className="p-3 font-semibold">{Number(o.total).toFixed(2)} {o.currency}</td>
                    <td className="p-3">{o.paymentStatus}</td>
                    <td className="p-3 uppercase font-semibold text-[#17365D]">{o.status}</td>
                  </tr>
                ))}
                {!loading && orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-[#5B6573]">No customer orders have been placed yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
