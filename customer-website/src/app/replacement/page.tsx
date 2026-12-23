'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { PRODUCTS } from '@/lib/data';
import { useStore } from '@/context/StoreContext';

export default function ReplacementPage() {
  const { lang, replacementDecision, setReplacementDecision } = useStore();
  const ar = lang === 'ar';
  const original = PRODUCTS[3];
  const substitute = PRODUCTS[4];
  const diff = substitute.priceSar - original.priceSar;

  useEffect(() => {
    if (replacementDecision !== 'pending') return;
    const timeout = window.setTimeout(() => setReplacementDecision('timeout'), 300000);
    return () => window.clearTimeout(timeout);
  }, [replacementDecision, setReplacementDecision]);

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-5">
      <div className="flex items-center gap-2 text-[#B7791F] font-semibold text-sm">
        <AlertTriangle className="w-5 h-5" />
        <span>{ar ? 'موافقة العميل مطلوبة لاستبدال منتج' : 'Customer Approval Required for Substitution'}</span>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-[#B7791F]">
        {ar
          ? 'معاينة لواجهة موافقة البدائل فقط — لا يتم تعديل أي طلب فعلي على الخادم.'
          : 'UI workflow preview only — no live order is connected or updated on the server.'}
      </div>

      <p className="text-xs text-[#5B6573]">
        {ar
          ? 'لن يتم استبدال أي منتج غير متوفر دون موافقتك الصريحة.'
          : 'Yash Universal never substitutes an unavailable item without your explicit approval.'}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl border border-[#D8E0EA] bg-[#F7F9FC] p-4">
          <div className="text-xs text-[#C43D3D] font-semibold mb-1">{ar ? 'غير متوفر' : 'Unavailable'}</div>
          <div className="font-semibold text-[#182230]">{ar ? original.nameAr : original.nameEn}</div>
          <div className="text-xs text-[#5B6573] mt-1">{original.priceSar.toFixed(2)} SAR</div>
        </div>
        <div className="rounded-xl border border-[#2563EB] bg-blue-50/40 p-4">
          <div className="text-xs text-[#2563EB] font-semibold mb-1">{ar ? 'البديل المقترح' : 'Suggested Substitute'}</div>
          <div className="font-semibold text-[#182230]">{ar ? substitute.nameAr : substitute.nameEn}</div>
          <div className="text-xs text-[#17365D] mt-1">
            {substitute.priceSar.toFixed(2)} SAR (+{diff.toFixed(2)} SAR)
          </div>
        </div>
      </div>

      {replacementDecision === 'pending' ? (
        <div className="flex gap-3">
          <button
            onClick={() => setReplacementDecision('approved')}
            className="flex-1 rounded-lg bg-[#16845B] text-white py-2.5 text-sm font-semibold cursor-pointer"
          >
            {ar ? 'موافقة على البديل' : 'Approve Substitute'}
          </button>
          <button
            onClick={() => setReplacementDecision('rejected')}
            className="flex-1 rounded-lg border border-[#C43D3D] text-[#C43D3D] py-2.5 text-sm font-semibold cursor-pointer"
          >
            {ar ? 'رفض وإزالة المنتج' : 'Reject & Remove Item'}
          </button>
        </div>
      ) : replacementDecision === 'timeout' ? (
        <div className="flex items-center gap-2 text-sm font-semibold text-[#B7791F]">
          <AlertTriangle className="w-4 h-4" />
          {ar ? 'معاينة: انتهت مهلة الموافقة (لن يتم تطبيق البديل).' : 'Preview: Approval timed out (substitute not applied).'}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm font-semibold">
          {replacementDecision === 'approved' ? (
            <span className="text-[#16845B] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {ar ? 'معاينة محلية: تمت الموافقة على البديل (لم يتغير أي طلب).' : 'Local preview: substitute approved (no live order updated).'}
            </span>
          ) : (
            <span className="text-[#C43D3D] flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              {ar ? 'معاينة محلية: تم رفض البديل (لم يتغير أي طلب).' : 'Local preview: substitute rejected (no live order updated).'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
