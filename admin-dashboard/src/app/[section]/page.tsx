'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { SECTION_CONFIG } from '@/lib/admin-data';

export default function DynamicAdminSectionPage() {
  const { section } = useParams<{ section: string }>();
  const cfg = SECTION_CONFIG[section];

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
          type="button"
          disabled
          className="rounded-lg bg-[#D8E0EA] text-[#5B6573] px-4 py-2 text-xs font-semibold cursor-not-allowed"
        >
          {cfg.actionLabelEn} (Not Connected)
        </button>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-[#B7791F]">
        Specification preview only: the backend API for this module is not yet implemented. Table rows below are static illustrative examples and changes are not saved.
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
