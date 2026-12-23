import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import {
  clearCustomerToken,
  CustomerApiError,
  customerGet,
  customerPost,
  savedCustomerToken,
  saveCustomerToken,
} from './customer-api';

export interface CartItem {
  id: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  priceSar: number;
  stockQty?: number;
  qty: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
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

export interface CustomerOrderSummary {
  orderNumber: string;
  total: string;
  paymentStatus: string;
}

interface AppContextValue {
  lang: 'en' | 'ar';
  setLang: (l: 'en' | 'ar') => void;
  zone: string;
  setZone: (z: string) => void;
  phone: string;
  setPhone: (p: string) => void;
  customer: CustomerProfile | null;
  accessToken: string | null;
  authReady: boolean;
  authError: string;
  login: (identifier: string, password: string) => Promise<void>;
  register: (details: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshCustomer: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'qty'>) => void;
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  lastOrder: CustomerOrderSummary | null;
  setLastOrder: (order: CustomerOrderSummary) => void;
  selectedRedemptionId: string | null;
  setSelectedRedemptionId: (id: string | null) => void;
  replacementStatus: 'pending' | 'approved' | 'rejected' | 'timeout';
  setReplacementStatus: (s: 'pending' | 'approved' | 'rejected' | 'timeout') => void;
  isOffline: boolean;
  setOffline: (value: boolean) => void;
  queuedActions: number;
  membership: MembershipProfile | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<'en' | 'ar'>('en');
  const [zone, setZone] = useState('Abha (30–45 min)');
  const [phone, setPhone] = useState('');
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastOrder, setLastOrder] = useState<CustomerOrderSummary | null>(null);
  const [selectedRedemptionId, setSelectedRedemptionId] = useState<string | null>(null);
  const [replacementStatus, setReplacementStatus] = useState<'pending' | 'approved' | 'rejected' | 'timeout'>('pending');
  const [isOffline, setOffline] = useState(false);
  const [queuedActions, setQueuedActions] = useState(0);
  const [membership, setMembership] = useState<MembershipProfile | null>(null);

  const setLang = (value: 'en' | 'ar') => {
    setLangState(value);
    I18nManager.allowRTL(value === 'ar');
  };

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
    const user = { id: profile.id, name: profile.name, email: profile.email, phone: profile.phone };
    setCustomer(user);
    setPhone(user.phone);
    setMembership(profile.membershipCard
      ? {
          ...user,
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
    const restore = async () => {
      try {
        if (Platform.OS !== 'web') {
          const token = await savedCustomerToken();
          if (!token) return;
          if (active) setAccessToken(token);
        }
        await refreshCustomer();
      } catch (error) {
        if (active && !(error instanceof CustomerApiError && error.status === 401)) {
          setAuthError(error instanceof Error ? error.message : 'Unable to load your account.');
        }
      } finally {
        if (active) setAuthReady(true);
      }
    };
    void restore();
    return () => { active = false; };
  }, [refreshCustomer]);

  const acceptSession = async (result: { accessToken?: string }) => {
    if (result.accessToken) {
      await saveCustomerToken(result.accessToken);
      setAccessToken(result.accessToken);
    }
    await refreshCustomer();
  };

  const login = async (identifier: string, password: string) => {
    const result = await customerPost<{ accessToken?: string }>('/customers/auth/login', { identifier, password });
    await acceptSession(result);
  };

  const register = async (details: { name: string; email: string; phone: string; password: string }) => {
    const result = await customerPost<{ accessToken?: string }>('/customers/auth/register', details);
    await acceptSession(result);
  };

  const logout = async () => {
    await customerPost('/customers/auth/logout', {});
    await clearCustomerToken();
    setAccessToken(null);
    setCustomer(null);
    setPhone('');
    setMembership(null);
    setSelectedRedemptionId(null);
    setLastOrder(null);
  };

  const addToCart = (item: Omit<CartItem, 'qty'>) => {
    const maxQty = item.stockQty !== undefined ? Math.max(0, item.stockQty) : 100;
    if (maxQty <= 0) return;
    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id ? { ...entry, qty: Math.min(entry.qty + 1, maxQty, 100) } : entry,
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
    if (isOffline) setQueuedActions((value) => value + 1);
  };

  const updateCartQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((entry) => entry.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((entry) => {
        if (entry.id !== id) return entry;
        const maxQty = entry.stockQty !== undefined ? Math.min(entry.stockQty, 100) : 100;
        return { ...entry, qty: Math.min(qty, maxQty) };
      }),
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.id !== id));
  };

  const clearCart = () => setCart([]);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        zone,
        setZone,
        phone,
        setPhone,
        customer,
        accessToken,
        authReady,
        authError,
        login,
        register,
        logout,
        refreshCustomer,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        lastOrder,
        setLastOrder,
        selectedRedemptionId,
        setSelectedRedemptionId,
        replacementStatus,
        setReplacementStatus,
        isOffline,
        setOffline,
        queuedActions,
        membership,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
