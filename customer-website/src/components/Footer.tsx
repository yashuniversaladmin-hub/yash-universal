'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';

export function Footer() {
  const { lang } = useStore();
  const ar = lang === 'ar';

  return (
    <footer className="mt-16 border-t border-[#D8E0EA] bg-[#17365D] text-white">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="font-bold text-base mb-2">YASH UNIVERSAL</h3>
          <p className="text-slate-300 text-xs leading-relaxed">
            {ar
              ? 'متجر الاحتياجات اليومية بمخزون خاص ومستودع مركزي وتوصيل خلال ٣٠–٤٥ دقيقة في أبها وخميس مشيط وسراة عبيدة.'
              : 'Own-stock daily essentials from our central warehouse with 30–45 minute delivery across Abha, Khamis Mushait, and Sarat Abidah.'}
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{ar ? 'التسوق' : 'Shop'}</h4>
          <ul className="space-y-2 text-slate-300 text-xs">
            <li><Link href="/categories" className="hover:text-white">{ar ? 'الأقسام' : 'Categories'}</Link></li>
            <li><Link href="/products" className="hover:text-white">{ar ? 'المنتجات' : 'All Products'}</Link></li>
            <li><Link href="/offers" className="hover:text-white">{ar ? 'العروض' : 'Offers'}</Link></li>
            <li><Link href="/location" className="hover:text-white">{ar ? 'مناطق التوصيل' : 'Service Areas'}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{ar ? 'الحساب والطلبات' : 'Account & Orders'}</h4>
          <ul className="space-y-2 text-slate-300 text-xs">
            <li><Link href="/orders" className="hover:text-white">{ar ? 'سجل الطلبات' : 'Order History'}</Link></li>
            <li><Link href="/tracking" className="hover:text-white">{ar ? 'تتبع الطلب' : 'Live Tracking'}</Link></li>
            <li><Link href="/replacement" className="hover:text-white">{ar ? 'موافقة البدائل' : 'Replacement Approval'}</Link></li>
            <li><Link href="/support" className="hover:text-white">{ar ? 'الدعم' : 'Support & FAQs'}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">{ar ? 'السياسات القانونية' : 'Legal'}</h4>
          <ul className="space-y-2 text-slate-300 text-xs">
            <li><Link href="/terms" className="hover:text-white">{ar ? 'الشروط والأحكام' : 'Terms & Conditions'}</Link></li>
            <li><Link href="/privacy" className="hover:text-white">{ar ? 'سياسة الخصوصية' : 'Privacy Notice'}</Link></li>
            <li><Link href="/refund-policy" className="hover:text-white">{ar ? 'سياسة الاسترجاع والاسترداد' : 'Refund & Cancellation Policy'}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-300">
        {ar ? '© ٢٠٢٦ ياش يونيفرسال — جميع الحقوق محفوظة | العملة: ريال سعودي (SAR)' : '© 2026 Yash Universal — All rights reserved | Currency: SAR'}
      </div>
    </footer>
  );
}
