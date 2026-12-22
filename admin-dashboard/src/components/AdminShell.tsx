'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen, Search, Globe, ShieldAlert, LogOut } from 'lucide-react';
import { ADMIN_NAV_GROUPS } from '@/lib/admin-data';
import { API_BASE_URL } from '@/lib/api';

type AdminIdentity = { email: string; role: string };

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [contextZone, setContextZone] = useState('Central Warehouse — Abha');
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
    if (pathname === '/login') {
      setAuthReady(true);
      return;
    }

    let active = true;
    setAuthReady(false);
    setAuthError('');
    fetch(`${API_BASE_URL}/auth/me`, { credentials: 'include' })
      .then(async (response) => {
        if (response.status === 401) {
          router.replace('/login');
          return null;
        }
        if (!response.ok) throw new Error('Unable to verify your session.');
        return (await response.json()) as AdminIdentity;
      })
      .then((user) => {
        if (!active) return;
        if (user) setIdentity(user);
        setAuthReady(true);
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Cannot reach the API. Start the backend and try again.');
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
      const response = await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
      if (!response.ok) throw new Error('The server did not confirm sign out.');
      setIdentity(null);
      router.replace('/login');
    } catch {
      setAuthError('Sign out failed. The server session is still active; try again.');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F9FC] text-[#182230]">
      <aside
        className={`border-e border-[#D8E0EA] bg-[#17365D] text-white flex flex-col transition-all shrink-0 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          {!collapsed && (
            <div>
              <div className="font-bold text-sm tracking-wide">YASH UNIVERSAL</div>
              <div className="text-[11px] text-blue-200">{ar ? 'لوحة التحكم الإدارية' : 'Admin Control'}</div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-4">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.groupEn}>
              {!collapsed && (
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
                      {!collapsed && <span className="truncate">{ar ? item.ar : item.en}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-[#D8E0EA] bg-white px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5B6573] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={ar ? 'بحث شامل (طلب، منتج، مندوب)...' : 'Global search (Order, SKU, Rider)...'}
                className="w-full rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] ps-9 pe-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={contextZone}
              onChange={(e) => setContextZone(e.target.value)}
              className="rounded-lg border border-[#D8E0EA] bg-[#F7F9FC] px-2.5 py-1.5 text-xs font-medium"
            >
              <option>Central Warehouse — Abha</option>
              <option>Zone: Abha</option>
              <option>Zone: Khamis Mushait</option>
              <option>Zone: Sarat Abidah</option>
            </select>

            <span className="hidden md:inline-flex items-center gap-1 text-[11px] bg-amber-50 text-[#B7791F] border border-amber-200 px-2 py-1 rounded-md font-medium">
              <ShieldAlert className="w-3.5 h-3.5" />
              {ar ? `الصلاحية: ${identity.role}` : `Role: ${identity.role}`}
            </span>

            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 rounded-lg border border-[#D8E0EA] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F7F9FC] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{ar ? 'EN' : 'العربية'}</span>
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-1 rounded-lg border border-[#D8E0EA] px-2.5 py-1.5 text-xs font-medium hover:bg-[#F7F9FC] cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{ar ? 'خروج' : 'Sign out'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          {authError && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{authError}</p>}
          {children}
        </main>
      </div>
    </div>
  );
}
