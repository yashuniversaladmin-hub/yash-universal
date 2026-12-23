'use client';

import React, { useState } from 'react';

const INITIAL_RIDERS = [
  { id: 'RDR-01', name: 'Khalid M.', zone: 'Abha', vehicle: 'Van #A-12', shift: 'Preview', docs: 'Sample' },
  { id: 'RDR-02', name: 'Tariq A.', zone: 'Sarat Abidah', vehicle: 'Bike #B-04', shift: 'Preview', docs: 'Sample' },
  { id: 'RDR-03', name: 'Fahad R.', zone: 'Khamis Mushait', vehicle: 'Van #A-09', shift: 'Preview', docs: 'Sample' },
];

export default function RidersPage() {
  const [riders] = useState(INITIAL_RIDERS);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#17365D]">AD-19 Fleet & Riders</h1>
        <p className="text-xs text-[#5B6573]">Own employed riders, vehicle records, and shift availability</p>
      </div>
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-[#B7791F]">
        Specification preview only: rider authentication, assignments, and live fleet APIs are not yet connected. Rows below are illustrative samples.
      </div>
      <div className="rounded-xl border border-[#D8E0EA] bg-white overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#F7F9FC] text-[#5B6573]">
            <tr>
              <th className="p-3 text-start">ID</th>
              <th className="p-3 text-start">Rider Name</th>
              <th className="p-3 text-start">Zone</th>
              <th className="p-3 text-start">Vehicle</th>
              <th className="p-3 text-start">Documents</th>
              <th className="p-3 text-start">Shift Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8E0EA]">
            {riders.map((r) => (
              <tr key={r.id}>
                <td className="p-3 font-mono font-semibold">{r.id}</td>
                <td className="p-3">{r.name}</td>
                <td className="p-3">{r.zone}</td>
                <td className="p-3">{r.vehicle}</td>
                <td className="p-3 text-[#5B6573] font-medium">{r.docs}</td>
                <td className="p-3 font-semibold text-[#5B6573]">{r.shift}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
