'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { SECTION_CONFIG } from '@/lib/admin-data';

export default function DynamicAdminSectionPage() {
  const { section } = useParams<{ section: string }>();
  const cfg = SECTION_CONFIG[section];
  const [actionDone, setActionDone] = useState(false);
  const [reason, setReason] = useState('');
  const [roleAllowed, setRoleAllowed] = useState(true);

  if (!cfg) {
    return (
      <div className="rounded-xl border border-[#D8E0EA] bg-white p-8 text-sm text-[#5B6573]">
        Module not found. Select an operational screen from the sidebar.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#2563EB]">{cfg.code}</div>
          <h1 className="text-2xl font-bold text-[#17365D]">{cfg.titleEn}</h1>
          <p className="text-xs text-[#5B6573] mt-0.5">{cfg.descEn}</p>
        </div>
        <button
          onClick={() => roleAllowed && setActionDone(true)}
          disabled={!roleAllowed}
          className="rounded-lg bg-[#2563EB] disabled:bg-[#D8E0EA] disabled:text-[#5B6573] text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
        >
          {cfg.actionLabelEn}
        </button>
      </div>

      {actionDone && (
        <div className="rounded-lg bg-emerald-50 border border-[#16845B] px-4 py-2 text-xs text-[#16845B] font-medium">
          AUD-{cfg.code}-8841 • Action executed by Super Admin at 2026-12-17 21:17 • reason: {reason || 'Approved operational change'} • before/after recorded.
        </div>
      )}

      <div className="rounded-xl border border-[#D8E0EA] bg-white p-4 grid gap-3 md:grid-cols-[1fr_2fr_auto] items-end">
        <label className="text-xs font-semibold text-[#5B6573]">
          Permission state
          <select value={roleAllowed ? 'allowed' : 'denied'} onChange={(e) => setRoleAllowed(e.target.value === 'allowed')} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2">
            <option value="allowed">Allowed — Super Admin</option>
            <option value="denied">Denied — Read-only / Session expired</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">
          Mutation reason
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Required for privileged action" className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <button
          onClick={() => roleAllowed && setActionDone(true)}
          disabled={!roleAllowed}
          className="rounded-lg bg-[#16845B] disabled:bg-[#D8E0EA] disabled:text-[#5B6573] text-white px-4 py-2 text-xs font-semibold"
        >
          Confirm with Audit
        </button>
      </div>

      <div className="rounded-xl border border-[#D8E0EA] bg-white overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#F7F9FC] text-[#5B6573]">
            <tr>
              {cfg.columns.map((col) => (
                <th key={col} className="p-3 text-start">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8E0EA]">
            {cfg.rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-[#F7F9FC]">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="p-3">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
