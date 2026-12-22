'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { INITIAL_ORDERS } from '@/lib/admin-data';

export default function AdminOverviewPage() {
  const [zoneFilter, setZoneFilter] = useState('All');

  const orders = INITIAL_ORDERS.filter((o) => zoneFilter === 'All' || o.zone === zoneFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#17365D]">AD-02 Operational Overview</h1>
          <p className="text-xs text-[#5B6573]">Central Warehouse • Abha, Khamis Mushait & Sarat Abidah</p>
        </div>
        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs font-medium"
        >
          <option value="All">All Service Zones</option>
          <option value="Abha">Abha</option>
          <option value="Khamis Mushait">Khamis Mushait</option>
          <option value="Sarat Abidah">Sarat Abidah</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Today Sales (SAR)', value: '24,610.00 SAR', sub: '+12.4% vs yesterday', tone: 'text-[#17365D]' },
          { label: 'Active Orders', value: String(orders.length), sub: '30–45 min target SLA', tone: 'text-[#2563EB]' },
          { label: 'Average Order Value', value: '117.45 SAR', sub: 'VAT included', tone: 'text-[#16845B]' },
          { label: 'Operational Alerts', value: '3', sub: '1 Low stock • 1 Sub pending • 1 Refund', tone: 'text-[#B7791F]' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#D8E0EA] bg-white p-5">
            <div className="text-xs text-[#5B6573] font-medium">{kpi.label}</div>
            <div className={`text-2xl font-bold mt-1 ${kpi.tone}`}>{kpi.value}</div>
            <div className="text-[11px] text-[#5B6573] mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#D8E0EA] bg-white overflow-hidden">
        <div className="p-4 border-b border-[#D8E0EA] flex items-center justify-between">
          <h2 className="font-bold text-sm text-[#17365D]">Live Fulfilment Queue</h2>
          <Link href="/orders" className="text-xs font-semibold text-[#2563EB] hover:underline">
            Open Order Management →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead className="bg-[#F7F9FC] text-xs text-[#5B6573]">
              <tr>
                <th className="p-3 text-start">Order ID</th>
                <th className="p-3 text-start">Customer</th>
                <th className="p-3 text-start">Zone</th>
                <th className="p-3 text-start">Total</th>
                <th className="p-3 text-start">Rider</th>
                <th className="p-3 text-start">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8E0EA] text-xs">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F7F9FC]">
                  <td className="p-3 font-mono font-semibold text-[#2563EB]">
                    <Link href={`/orders/${o.id}`}>{o.id}</Link>
                  </td>
                  <td className="p-3">{o.customer}</td>
                  <td className="p-3">{o.zone}</td>
                  <td className="p-3 font-semibold">{o.totalSar.toFixed(2)} SAR</td>
                  <td className="p-3">{o.rider ?? 'Unassigned'}</td>
                  <td className="p-3 uppercase font-semibold text-[#17365D]">{o.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
