'use client';

import React from 'react';

export default function FinancePage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#17365D]">AD-22 Payments & COD Settlement</h1>
        <p className="text-xs text-[#5B6573]">Gateway references, COD handover reconciliation, and settlement</p>
      </div>
      <div className="rounded-xl border border-[#D8E0EA] bg-white overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#F7F9FC] text-[#5B6573]">
            <tr>
              <th className="p-3 text-start">Order</th>
              <th className="p-3 text-start">Method</th>
              <th className="p-3 text-start">Gateway / Handover Ref</th>
              <th className="p-3 text-start">Amount (SAR)</th>
              <th className="p-3 text-start">State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8E0EA]">
            <tr>
              <td className="p-3 font-mono font-semibold">YU-2026-8841</td>
              <td className="p-3">Online (Mada)</td>
              <td className="p-3 font-mono">GW-992104-SA</td>
              <td className="p-3 font-semibold">164.40 SAR</td>
              <td className="p-3 text-[#16845B] font-semibold">Captured</td>
            </tr>
            <tr>
              <td className="p-3 font-mono font-semibold">YU-2026-8838</td>
              <td className="p-3">COD</td>
              <td className="p-3 font-mono">COD-KHALID-1213</td>
              <td className="p-3 font-semibold">45.00 SAR</td>
              <td className="p-3 text-[#16845B] font-semibold">Reconciled</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
