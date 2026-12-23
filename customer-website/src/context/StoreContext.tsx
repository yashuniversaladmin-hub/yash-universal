'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Product } from '@/lib/data';
import { CustomerApiError, customerGet, customerPost } from '@/lib/customer-api';

export type Lang = 'en' | 'ar';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface MembershipProfile {
  name: string;
  email: string;
  phone: string;
  cardId: string;
  serialNumber: string;
  barcodeNumber: string;
  tier: string;
  status: string;
  expiresAt: string | null;
  points: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface StoreContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  zoneId: string;
  setZoneId: (id: string) => void;
  address: string;
  setAddress: (addr: string) => void;
  isLoggedIn: boolean;
  phone: string;
  customer: CustomerProfile | null;
  authReady: boolean;
  authError: string;
  login: (identifier: string, password: string) => Promise<void>;
  register: (details: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshCustomer: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  selectedRedemptionId: string | null;
  setSelectedRedemptionId: (id: string | null) => void;
  replacementDecision: 'pending' | 'approved' | 'rejected' | 'timeout';
  setReplacementDecision: (d: 'pending' | 'approved' | 'rejected' | 'timeout') => void;
  lastOrderId: string;
  setLastOrderId: (id: string) => void;
  lastOrderTotal: string;
  setLastOrderTotal: (total: string) => void;
  lastOrderPaymentStatus: string;
  setLastOrderPaymentStatus: (status: string) => void;
  membership: MembershipProfile | null;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [zoneId, setZoneId] = useState<string>('abha');
  const [address, setAddress] = useState<string>('Al Manhal District, King Abdulaziz Rd, Abha');
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [phone, setPhone] = useState<string>('');
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [selectedRedemptionId, setSelectedRedemptionId] = useState<string | null>(null);
  const [replacementDecision, setReplacementDecision] = useState<'pending' | 'approved' | 'rejected' | 'timeout'>('pending');
  const [lastOrderId, setLastOrderId] = useState<string>('');
  const [lastOrderTotal, setLastOrderTotal] = useState<string>('');
  const [lastOrderPaymentStatus, setLastOrderPaymentStatus] = useState<string>('');
  const [membership, setMembership] = useState<MembershipProfile | null>(null);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const savedCart = window.localStorage.getItem('yash_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
      const savedWishlist = window.localStorage.getItem('yash_wishlist');
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as string[];
        if (Array.isArray(parsed)) setWishlist(parsed);
      }
    } catch {
      // Ignore invalid or blocked localStorage entries.
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem('yash_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [cart, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem('yash_wishlist', JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [wishlist, storageReady]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ar' : 'en'));

  const refreshCustomer = useCallback(async () => {
    const profile = await customerGet<{
      id: string;
      name: string;
      email: string;
      phone: string;
      membershipCard: {
        membershipId: string;
        serialNumber: string;
        barcodeNumber: string;
        status: string;
        expiresAt: string | null;
        tier: { nameEn: string };
      } | null;
      wallet: { availablePoints: number } | null;
    }>('/customers/auth/me');
    const nextCustomer = { id: profile.id, name: profile.name, email: profile.email, phone: profile.phone };
    setCustomer(nextCustomer);
    setPhone(profile.phone);
    setMembership(profile.membershipCard
      ? {
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          cardId: profile.membershipCard.membershipId,
          serialNumber: profile.membershipCard.serialNumber,
          barcodeNumber: profile.membershipCard.barcodeNumber,
          tier: profile.membershipCard.tier.nameEn,
          status: profile.membershipCard.status,
          expiresAt: profile.membershipCard.expiresAt,
          points: profile.wallet?.availablePoints ?? 0,
        }
      : null);
    setAuthError('');
  }, []);

  useEffect(() => {
    let active = true;
    refreshCustomer()
      .catch((error: unknown) => {
        if (!active) return;
        if (!(error instanceof CustomerApiError && error.status === 401)) {
          setAuthError(error instanceof Error ? error.message : 'Unable to load your account.');
        }
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, [refreshCustomer]);

  const login = async (identifier: string, password: string) => {
    await customerPost('/customers/auth/login', { identifier, password });
    await refreshCustomer();
  };

  const register = async (details: { name: string; email: string; phone: string; password: string }) => {
    await customerPost('/customers/auth/register', details);
    await refreshCustomer();
  };

  const logout = async () => {
    await customerPost('/customers/auth/logout', {});
    setCustomer(null);
    setPhone('');
    setMembership(null);
    setSelectedRedemptionId(null);
    setLastOrderId('');
    setLastOrderTotal('');
    setLastOrderPaymentStatus('');
  };

  const addToCart = (product: Product, qty = 1) => {
    const safeQty = Number.isFinite(qty) ? Math.max(1, Math.trunc(qty)) : 1;
    if (product.status === 'unavailable' || product.stockQty <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + safeQty, product.stockQty);
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, product, quantity: nextQty } : i
        );
      }
      return [...prev, { product, quantity: Math.min(safeQty, product.stockQty) }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    if (!Number.isFinite(qty) || qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(Math.trunc(qty), Math.max(1, i.product.stockQty)) }
          : i
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        zoneId,
        setZoneId,
        address,
        setAddress,
        isLoggedIn: Boolean(customer),
        phone,
        customer,
        authReady,
        authError,
        login,
        register,
        logout,
        refreshCustomer,
        cart,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        selectedRedemptionId,
        setSelectedRedemptionId,
        replacementDecision,
        setReplacementDecision,
        lastOrderId,
        setLastOrderId,
        lastOrderTotal,
        setLastOrderTotal,
        lastOrderPaymentStatus,
        setLastOrderPaymentStatus,
        membership,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
