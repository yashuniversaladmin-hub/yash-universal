'use client';

import React, { useState } from 'react';
import { MapPin, CheckCircle2 } from 'lucide-react';
import { SERVICE_ZONES } from '@/lib/data';
import { useStore } from '@/context/StoreContext';

export default function LocationPage() {
  const { lang, zoneId, setZoneId, address, setAddress } = useStore();
  const ar = lang === 'ar';
  const [saved, setSaved] = useState(false);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">
        {ar ? 'تحديد موقع التوصيل' : 'Location Selection & Serviceability'}
      </h1>

      <div className="rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-5">
        <div className="h-44 rounded-xl bg-[#F7F9FC] border border-[#D8E0EA] flex flex-col items-center justify-center text-[#5B6573] text-sm gap-2">
          <MapPin className="w-7 h-7 text-[#2563EB]" />
          <span>{ar ? 'خريطة تحديد الموقع — منطقة عسير' : 'Interactive Map Pin — Asir Region'}</span>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#5B6573]">
            {ar ? 'مناطق التغطية الأولية' : 'Initial Serviceable Zones'}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {SERVICE_ZONES.map((z) => (
              <button
                key={z.id}
                onClick={() => {
                  setZoneId(z.id);
                  setSaved(false);
                }}
                className={`rounded-xl border p-3 text-start cursor-pointer transition ${
                  zoneId === z.id
                    ? 'border-[#2563EB] bg-blue-50/50'
                    : 'border-[#D8E0EA] bg-white hover:bg-[#F7F9FC]'
                }`}
              >
                <div className="font-semibold text-sm text-[#17365D]">{ar ? z.nameAr : z.nameEn}</div>
                <div className="text-xs text-[#16845B] mt-1">{ar ? z.etaAr : z.etaEn}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5B6573] mb-1">
            {ar ? 'تفاصيل العنوان والمعلم القريب' : 'Street Address & Landmark'}
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => {
              setAddress(e.target.value);
              setSaved(false);
            }}
            className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm"
          />
        </div>

        <button
          onClick={() => setSaved(address.trim().length >= 5)}
          disabled={address.trim().length < 5}
          className="rounded-lg bg-[#2563EB] text-white px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          {ar ? 'تأكيد العنوان' : 'Confirm Delivery Location'}
        </button>

        {saved && (
          <div className="flex items-center gap-2 text-sm text-[#16845B] font-medium">
            <CheckCircle2 className="w-4 h-4" />
            {ar ? 'العنوان ضمن نطاق التوصيل (٣٠–٤٥ دقيقة)' : 'Address verified within serviceable zone (30–45 min)'}
          </div>
        )}
      </div>
    </div>
  );
}
