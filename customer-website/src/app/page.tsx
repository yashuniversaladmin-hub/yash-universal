'use client';

import React from 'react';
import Link from 'next/link';
import { Truck, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import { CATEGORIES, PRODUCTS, SERVICE_ZONES } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/context/StoreContext';

export default function HomePage() {
  const { lang, zoneId } = useStore();
  const ar = lang === 'ar';
  const zone = SERVICE_ZONES.find((z) => z.id === zoneId) ?? SERVICE_ZONES[0];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-[#17365D] text-white p-6 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-3">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            {ar
              ? `مستودعنا المركزي • التوصيل إلى ${zone.nameAr} خلال ${zone.etaAr}`
              : `Central Warehouse • Delivery to ${zone.nameEn} in ${zone.etaEn}`}
          </span>
          <h1 className="text-2xl md:text-3xl font-bold leading-snug">
            {ar
              ? 'جميع احتياجاتك اليومية من مخزوننا مباشرة إلى بابك'
              : 'All Daily Essentials, Own Stock, Delivered Fresh to Your Door'}
          </h1>
          <p className="text-sm text-slate-200">
            {ar
              ? 'أسعار واضحة بالريال السعودي، موظفون ومناديب خاصون، وموافقة فورية للبدائل عند نفاد أي منتج.'
              : 'Transparent SAR pricing, dedicated Yash Universal riders, and explicit customer approval for any out-of-stock substitution.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {ar ? 'تسوق الآن' : 'Shop Essentials'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/offers"
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              {ar ? 'تصفح العروض' : 'View Offers'}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-3 w-full md:w-72">
          <div className="rounded-xl bg-white/10 p-3 flex items-center gap-3">
            <Clock className="w-5 h-5 text-blue-300 shrink-0" />
            <div className="text-xs">
              <div className="font-semibold">{ar ? '٣٠–٤٥ دقيقة' : '30–45 Min Target'}</div>
              <div className="text-slate-300">{ar ? 'عند توفر التغطية' : 'When serviceable'}</div>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-3 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0" />
            <div className="text-xs">
              <div className="font-semibold">{ar ? 'مخزون مضمون ١٠٠٪' : '100% Own Stock'}</div>
              <div className="text-slate-300">{ar ? 'فحص جودة وتاريخ صلاحية' : 'Batch & FEFO verified'}</div>
            </div>
          </div>
          <div className="rounded-xl bg-white/10 p-3 flex items-center gap-3">
            <Truck className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="text-xs">
              <div className="font-semibold">{ar ? 'دفع إلكتروني أو عند الاستلام' : 'Online & COD'}</div>
              <div className="text-slate-300">{ar ? 'وسائل دفع معتمدة' : 'Approved payment methods'}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-bold text-[#182230]">
            {ar ? 'تسوق حسب القسم' : 'Shop by Category'}
          </h2>
          <Link href="/categories" className="text-sm font-medium text-[#2563EB] hover:underline">
            {ar ? 'عرض الكل' : 'View all'}
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="rounded-xl border border-[#D8E0EA] bg-white p-4 hover:border-[#2563EB] transition text-center"
            >
              <div className="font-semibold text-sm text-[#17365D]">
                {ar ? cat.nameAr : cat.nameEn}
              </div>
              <div className="text-xs text-[#5B6573] mt-1">
                {cat.count} {ar ? 'منتج' : 'items'}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-bold text-[#182230]">
            {ar ? 'منتجات مميزة' : 'Featured Products'}
          </h2>
          <Link href="/products" className="text-sm font-medium text-[#2563EB] hover:underline">
            {ar ? 'كل المنتجات' : 'Browse all'}
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
