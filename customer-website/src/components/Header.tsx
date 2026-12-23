'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Search, ShoppingCart, Heart, User, Globe, Menu, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { SERVICE_ZONES } from '@/lib/data';

export function Header() {
  const { lang, toggleLang, zoneId, cart, isLoggedIn, wishlist } = useStore();
  const [query, setQuery] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const router = useRouter();
  const ar = lang === 'ar';

  const zone = SERVICE_ZONES.find((z) => z.id === zoneId) ?? SERVICE_ZONES[0];
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  const navItems = [
    { href: '/', label: ar ? 'الرئيسية' : 'Home' },
    { href: '/categories', label: ar ? 'الأقسام' : 'Categories' },
    { href: '/products', label: ar ? 'جميع المنتجات' : 'All Products' },
    { href: '/offers', label: ar ? 'العروض والكوبونات' : 'Offers & Coupons', accent: true },
    { href: '/membership', label: ar ? 'العضوية والمكافآت' : 'Membership & Rewards' },
    { href: '/orders', label: ar ? 'طلباتي' : 'Order History' },
    { href: '/support', label: ar ? 'الدعم والمساعدة' : 'Support' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8E0EA]/80 bg-white/95 shadow-[0_8px_24px_-22px_rgba(23,54,93,0.65)] backdrop-blur-xl">
      <div className="bg-gradient-to-r from-[#102b4d] via-[#17365D] to-[#1e4777] px-4 py-2 text-xs text-white">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-blue-300" />
            <span>
              {ar ? `التوصيل إلى: ${zone.nameAr} (${zone.etaAr})` : `Delivering to: ${zone.nameEn} (${zone.etaEn})`}
            </span>
            <Link href="/location" className="ms-2 rounded-full px-2 py-1 text-blue-200 underline underline-offset-2 transition hover:bg-white/10 hover:text-white">
              {ar ? 'تغيير الموقع' : 'Change'}
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/tracking" className="hover:underline">
              {ar ? 'تتبع الطلب' : 'Track Order'}
            </Link>
            <Link href="/replacement" className="text-amber-300 hover:underline">
              {ar ? 'معاينة البدائل' : 'Replacements'}
            </Link>
            <button
              onClick={toggleLang}
              aria-label={ar ? 'Switch language to English' : 'تبديل اللغة إلى العربية'}
              className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 transition hover:bg-white/20 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{ar ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:gap-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#17365D] text-lg font-bold text-white shadow-md transition duration-300 group-hover:-rotate-3 group-hover:scale-105">
            Y
          </div>
          <div className="leading-tight">
            <div className="font-bold text-[#17365D] text-base tracking-tight">YASH UNIVERSAL</div>
            <div className="text-[11px] text-[#5B6573]">
              {ar ? 'الاحتياجات اليومية • عسير' : 'Daily Essentials • Asir'}
            </div>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="relative hidden max-w-xl flex-1 md:flex">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? 'ابحث عن الحليب، الخبز، العسل، المياه...' : 'Search milk, bread, honey, water...'}
            className="w-full rounded-xl border border-[#D8E0EA] bg-[#F7F9FC] px-4 py-2.5 pe-12 text-sm text-[#182230] transition placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#2563EB] p-2 text-white shadow-sm transition hover:scale-105 hover:bg-blue-700 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/wishlist"
            className="relative rounded-xl border border-[#D8E0EA] p-2.5 text-[#182230] transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:text-[#2563EB]"
            title={ar ? 'المفضلة' : 'Wishlist'}
          >
            <Heart className="h-4 w-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -end-1 bg-[#17365D] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href={isLoggedIn ? '/account' : '/login'}
            className="flex items-center gap-1.5 rounded-xl border border-[#D8E0EA] px-3 py-2.5 text-sm font-medium text-[#182230] transition hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">
              {isLoggedIn ? (ar ? 'حسابي' : 'Account') : (ar ? 'دخول' : 'Sign In')}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label={ar ? `السلة، ${cartCount} عناصر` : `Cart, ${cartCount} items`}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1d4ed8] px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-900/10 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{cartCount}</span>
          </Link>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="rounded-xl border border-[#D8E0EA] p-2.5 transition hover:bg-[#F7F9FC] md:hidden"
            aria-label="Menu"
            aria-expanded={mobileMenu}
            aria-controls="mobile-store-nav"
          >
            {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <form onSubmit={handleSearch} className="relative border-t border-[#E9EEF5] px-4 py-2.5 md:hidden">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ar ? 'ابحث عن المنتجات...' : 'Search products...'}
          className="w-full rounded-xl border border-[#D8E0EA] bg-[#F7F9FC] px-4 py-2.5 pe-12 text-sm text-[#182230] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute end-5 top-1/2 -translate-y-1/2 rounded-lg bg-[#2563EB] p-2 text-white transition hover:bg-blue-700"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      <nav className="hidden border-t border-[#E9EEF5] bg-white/70 md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 text-sm font-medium text-[#5B6573]">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 transition hover:bg-blue-50 hover:text-[#17365D] ${item.accent ? 'text-[#16845B]' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <nav
        id="mobile-store-nav"
        className={`${mobileMenu ? 'grid' : 'hidden'} gap-1 border-t border-[#E9EEF5] bg-white px-4 py-3 shadow-lg md:hidden`}
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileMenu(false)}
            className="rounded-xl px-4 py-3 text-sm font-semibold text-[#17365D] transition hover:bg-blue-50"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
