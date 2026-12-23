'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen, Search, Globe, ShieldAlert, LogOut, Menu, X } from 'lucide-react';
import { ADMIN_NAV_GROUPS } from '@/lib/admin-data';
import { ApiError, apiGet, apiPost } from '@/lib/api';

type AdminIdentity = { email: string; role: string };

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [globalSearch, setGlobalSearch] = useState('');
  const [identity, setIdentity] = useState<AdminIdentity | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const ar = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname === '/login') {
      setAuthReady(true);
      return;
    }

    let active = true;
    setAuthReady(false);
    setAuthError('');
    apiGet<AdminIdentity>('/auth/me')
      .then((user) => {
        if (!active) return;
        setIdentity(user);
        setAuthReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          router.replace('/login');
          return;
        }
        setAuthError(
          error instanceof ApiError && error.status > 0
            ? error.message
            : 'Cannot reach the API. Start the backend and try again.',
        );
        setAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, [pathname, router]);

  if (pathname === '/login') {
    return <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-4">{children}</div>;
  }

  if (!authReady || !identity) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] p-8 text-sm text-[#5B6573]" role={authError ? 'alert' : undefined}>
        {authError || 'Verifying administrator session…'}
      </div>
    );
  }

  const logout = async () => {
    setAuthError('');
    try {
      await apiPost('/auth/logout', {});
      setIdentity(null);
      router.replace('/login');
    } catch {
      setAuthError('Sign out failed. The server session is still active; try again.');
    }
  };

  const handleGlobalSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = globalSearch.trim();
    router.push(term ? `/products?search=${encodeURIComponent(term)}` : '/products');
  };

  const sidebarContent = (isMobileDrawer: boolean) => (
    <>
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        {(!collapsed || isMobileDrawer) && (
          <div>
            <div className="font-bold text-sm tracking-wide">YASH UNIVERSAL</div>
            <div className="text-[11px] text-blue-200">{ar ? 'لوحة التحكم الإدارية' : 'Admin Control'}</div>
          </div>
        )}
        {isMobileDrawer ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.groupEn}>
            {(!collapsed || isMobileDrawer) && (
              <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                {ar ? group.groupAr : group.groupEn}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition ${
                      active ? 'bg-[#2563EB] text-white' : 'text-slate-200 hover:bg-white/10'
                    }`}
                    title={ar ? item.ar : item.en}
                  >
                    <span className="font-mono text-[10px] opacity-75 w-5 shrink-0">{item.id}</span>
                    {(!collapsed || isMobileDrawer) && <span className="truncate">{ar ? item.ar : item.en}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9FC] text-[#182230]">
      <aside
        className={`hidden md:flex border-e border-[#D8E0EA] bg-[#17365D] text-white flex-col transition-all shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-64 max-w-[85vw] bg-[#17365D] text-white flex flex-col shadow-xl">
            {sidebarContent(true)}
          </div>
          <button
            type="button"
            aria-label="Close menu backdrop"
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[#D8E0EA] bg-white px-3 sm:px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden rounded-lg border border-[#D8E0EA] p-2 hover:bg-[#F7F9FC]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <form onSubmit={handleGlobalSearch} className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#5B6573] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={ar ? 'بحث في المنتجات (SKU / باركود)...' : 'Search products (SKU, barcode, name)...'}
                className="w-full rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] ps-9 pe-3 py-1.5 text-xs"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden lg:inline-flex items-center rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] px-2.5 py-1.5 text-xs font-medium text-[#5B6573]">
              {ar ? 'المستودع المركزي — أبها' : 'Central Warehouse — Abha'}
            </span>

            <span className="hidden md:inline-flex items-center gap-1 text-[11px] bg-amber-50 text-[#B7791F] border border-amber-200 px-2 py-1 rounded-md font-medium">
              <ShieldAlert className="w-3.5 h-3.5" />
              {ar ? `الصلاحية: ${identity.role}` : `Role: ${identity.role}`}
            </span>

            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 rounded-lg border border-[#D8E0EA] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F7F9FC] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{ar ? 'EN' : 'العربية'}</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center gap-1 rounded-lg border border-[#D8E0EA] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F7F9FC] cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{ar ? 'خروج' : 'Sign out'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {authError && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{authError}</p>}
          {children}
        </main>
      </div>
    </div>
  );
}
