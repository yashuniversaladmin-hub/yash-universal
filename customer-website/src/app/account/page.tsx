'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { useState } from 'react';

export default function AccountPage() {
  const { lang, phone, customer, isLoggedIn, logout, toggleLang, membership } = useStore();
  const [error, setError] = useState('');
  const ar = lang === 'ar';

  const handleLogout = async () => {
    setError('');
    try {
      await logout();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to sign out.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'حسابي' : 'My Account'}</h1>
      <div className="rounded-2xl border border-[#D8E0EA] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-base text-[#17365D]">{customer?.name ?? (ar ? 'عميل ياش يونيفرسال' : 'Yash Universal Customer')}</div>
            <div className="text-sm text-[#5B6573]">{phone}</div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-[#16845B] font-semibold">
            {isLoggedIn ? (ar ? 'مسجل الدخول' : 'Signed In') : (ar ? 'ضيف' : 'Guest')}
          </span>
        </div>

        <div className="flex flex-wrap gap-3 pt-2 border-t border-[#D8E0EA]">
          <Link href="/membership" className="rounded-lg border border-[#D8E0EA] px-4 py-2 text-sm hover:bg-[#F7F9FC]">
            {membership ? (ar ? `بطاقة العضوية • ${membership.points} نقطة` : `Membership • ${membership.points} pts`) : (ar ? 'العضوية والمكافآت' : 'Membership & Rewards')}
          </Link>
          <Link href="/orders" className="rounded-lg border border-[#D8E0EA] px-4 py-2 text-sm hover:bg-[#F7F9FC]">
            {ar ? 'سجل الطلبات' : 'Order History'}
          </Link>
          <Link href="/location" className="rounded-lg border border-[#D8E0EA] px-4 py-2 text-sm hover:bg-[#F7F9FC]">
            {ar ? 'العناوين المحفوظة' : 'Saved Addresses'}
          </Link>
          <button onClick={toggleLang} className="rounded-lg border border-[#D8E0EA] px-4 py-2 text-sm cursor-pointer">
            {ar ? 'Switch to English' : 'التبديل للعربية'}
          </button>
          {!isLoggedIn && <Link href="/login" className="rounded-lg border border-[#2563EB] text-[#2563EB] px-4 py-2 text-sm">{ar ? 'تسجيل الدخول' : 'Sign in'}</Link>}
          {isLoggedIn && (
            <button onClick={() => void handleLogout()} className="rounded-lg border border-[#C43D3D] text-[#C43D3D] px-4 py-2 text-sm cursor-pointer">
              {ar ? 'تسجيل الخروج' : 'Logout'}
            </button>
          )}
        </div>
        {error && <p role="alert" className="text-sm text-[#C43D3D]">{error}</p>}
      </div>
    </div>
  );
}
