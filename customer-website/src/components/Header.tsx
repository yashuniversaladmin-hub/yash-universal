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

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8E0EA] bg-white">
      <div className="bg-[#17365D] text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-blue-300" />
            <span>
              {ar ? `التوصيل إلى: ${zone.nameAr} (${zone.etaAr})` : `Delivering to: ${zone.nameEn} (${zone.etaEn})`}
            </span>
            <Link href="/location" className="underline text-blue-200 hover:text-white ms-2">
              {ar ? 'تغيير الموقع' : 'Change'}
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/tracking" className="hover:underline">
              {ar ? 'تتبع الطلب' : 'Track Order'}
            </Link>
            <Link href="/replacement" className="text-amber-300 hover:underline">
              {ar ? 'موافقة البديل (1)' : 'Replacement Alert (1)'}
            </Link>
            <button
              onClick={toggleLang}
              className="flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 hover:bg-white/20 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{ar ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[#17365D] flex items-center justify-center text-white font-bold text-lg">
            Y
          </div>
          <div className="leading-tight">
            <div className="font-bold text-[#17365D] text-base tracking-tight">YASH UNIVERSAL</div>
            <div className="text-[11px] text-[#5B6573]">
              {ar ? 'الاحتياجات اليومية • عسير' : 'Daily Essentials • Asir'}
            </div>
          </div>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? 'ابحث عن الحليب، الخبز، العسل، المياه...' : 'Search milk, bread, honey, water...'}
            className="w-full rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] px-4 py-2 text-sm text-[#182230] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute end-1.5 top-1/2 -translate-y-1/2 rounded-md bg-[#2563EB] p-1.5 text-white hover:bg-blue-700 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/wishlist"
            className="relative p-2 rounded-lg border border-[#D8E0EA] hover:bg-[#F7F9FC] text-[#182230]"
            title={ar ? 'المفضلة' : 'Wishlist'}
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -end-1 bg-[#17365D] text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href={isLoggedIn ? '/account' : '/login'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8E0EA] hover:bg-[#F7F9FC] text-sm font-medium text-[#182230]"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isLoggedIn ? (ar ? 'حسابي' : 'Account') : (ar ? 'دخول' : 'Sign In')}
            </span>
          </Link>

          <Link
            href="/cart"
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-blue-700 transition"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{cartCount}</span>
          </Link>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-lg border border-[#D8E0EA]"
            aria-label="Menu"
          >
            {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <nav className="border-t border-[#D8E0EA] bg-[#F7F9FC]">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-6 overflow-x-auto text-sm font-medium text-[#5B6573]">
          <Link href="/" className="hover:text-[#17365D] whitespace-nowrap">{ar ? 'الرئيسية' : 'Home'}</Link>
          <Link href="/categories" className="hover:text-[#17365D] whitespace-nowrap">{ar ? 'الأقسام' : 'Categories'}</Link>
          <Link href="/products" className="hover:text-[#17365D] whitespace-nowrap">{ar ? 'جميع المنتجات' : 'All Products'}</Link>
          <Link href="/offers" className="hover:text-[#17365D] whitespace-nowrap text-[#16845B]">{ar ? 'العروض والكوبونات' : 'Offers & Coupons'}</Link>
          <Link href="/membership" className="hover:text-[#17365D] whitespace-nowrap">{ar ? 'العضوية والمكافآت' : 'Membership & Rewards'}</Link>
          <Link href="/orders" className="hover:text-[#17365D] whitespace-nowrap">{ar ? 'طلباتي' : 'Order History'}</Link>
          <Link href="/support" className="hover:text-[#17365D] whitespace-nowrap">{ar ? 'الدعم والمساعدة' : 'Support'}</Link>
        </div>
      </nav>
    </header>
  );
}
