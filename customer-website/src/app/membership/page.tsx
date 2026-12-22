'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { CUSTOMER_API_URL, customerGet, customerPost } from '@/lib/customer-api';

type MembershipTab = 'card' | 'rewards' | 'history' | 'leaderboard' | 'rules';
type Reward = {
  id: string;
  code: string;
  type: 'DISCOUNT' | 'FREE_PRODUCT';
  nameEn: string;
  nameAr: string;
  pointsCost: number;
  discountAmount: string | null;
  pointsBalance?: number;
  availableQuantity: number | null;
  canRedeem: boolean;
  product?: { translations: Array<{ locale: string; name: string }> } | null;
};
type MembershipData = {
  membership: {
    membershipId: string;
    serialNumber: string;
    barcodeNumber: string;
    status: string;
    kind: string;
    expiresAt: string | null;
    tier: {
      nameEn: string;
      nameAr: string;
      color: string;
      benefitsEn: string;
      benefitsAr: string;
    };
  };
  wallet: {
    availablePoints: number;
    totalEarned: number;
    totalRedeemed: number;
    lifetimeSpend: string;
  };
};
type HistoryEntry = {
  id: string;
  type: string;
  pointsDelta: number;
  reason: string;
  createdAt: string;
  order?: { orderNumber: string } | null;
  redemption?: { id: string; status: string; reward: { nameEn: string; nameAr: string } } | null;
};
type LeaderboardEntry = { rank: number; displayName: string; points: number; tier: string };
type ProgramSettings = { spendAmount: string; pointsPerSpend: number; reviewPoints: number; currency: string };
type Tier = { id: string; code: string; nameEn: string; nameAr: string; color: string; benefitsEn: string; benefitsAr: string };

export default function MembershipPage() {
  const { lang, customer, membership, refreshCustomer } = useStore();
  const ar = lang === 'ar';
  const [activeTab, setActiveTab] = useState<MembershipTab>('card');
  const [data, setData] = useState<MembershipData | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [settings, setSettings] = useState<ProgramSettings | null>(null);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyReward, setBusyReward] = useState('');

  const loadMembership = useCallback(async () => {
    if (!customer) return;
    setLoading(true);
    setError('');
    try {
      const [membershipData, rewardData, historyData, leaderboardData, settingData, tierData] = await Promise.all([
        customerGet<MembershipData>('/membership/me'),
        customerGet<Reward[]>('/loyalty/rewards'),
        customerGet<HistoryEntry[]>('/loyalty/history'),
        customerGet<LeaderboardEntry[]>('/loyalty/leaderboard'),
        customerGet<ProgramSettings>('/loyalty/settings'),
        customerGet<Tier[]>('/membership/tiers'),
      ]);
      setData(membershipData);
      setRewards(rewardData);
      setHistory(historyData);
      setLeaderboard(leaderboardData);
      setSettings(settingData);
      setTiers(tierData);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load membership information.');
    } finally {
      setLoading(false);
    }
  }, [customer]);

  useEffect(() => {
    void loadMembership();
  }, [loadMembership]);

  const redeem = async (reward: Reward) => {
    setError('');
    setNotice('');
    setBusyReward(reward.id);
    try {
      await customerPost('/loyalty/redeem', {
        rewardId: reward.id,
        idempotencyKey: crypto.randomUUID(),
      });
      await Promise.all([loadMembership(), refreshCustomer()]);
      setNotice(ar ? 'تم تأكيد الاستبدال من الخادم.' : 'Redemption confirmed by the server.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to redeem this reward.');
    } finally {
      setBusyReward('');
    }
  };

  const cancelRedemption = async (id: string) => {
    setError('');
    setNotice('');
    try {
      await customerPost(`/loyalty/redemptions/${id}/cancel`, {});
      await Promise.all([loadMembership(), refreshCustomer()]);
      setNotice(ar ? 'تم إلغاء الاستبدال وإعادة النقاط.' : 'Redemption cancelled and points returned.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to cancel this redemption.');
    }
  };

  const tabs: Array<{ id: MembershipTab; label: string }> = [
    { id: 'card', label: ar ? 'بطاقتي' : 'My Card' },
    { id: 'rewards', label: ar ? 'المكافآت' : 'Rewards' },
    { id: 'history', label: ar ? 'سجل النقاط' : 'Points History' },
    { id: 'leaderboard', label: ar ? 'أفضل ١٠ أعضاء' : 'Top 10 Members' },
    { id: 'rules', label: ar ? 'قواعد النقاط' : 'Point Rules' },
  ];

  if (!customer) {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-[#D8E0EA] bg-white p-8 text-center">
        <h1 className="text-2xl font-bold text-[#17365D]">{ar ? 'العضوية والمكافآت' : 'Membership & Rewards'}</h1>
        <p className="mt-3 text-sm text-[#5B6573]">
          {ar ? 'سجّل الدخول أو أنشئ حساباً للحصول على بطاقة العضوية والنقاط.' : 'Sign in or create an account to access your digital membership card and points.'}
        </p>
        <Link href="/login" className="mt-5 inline-block rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white">
          {ar ? 'تسجيل الدخول' : 'Sign in'}
        </Link>
      </section>
    );
  }

  const points = data?.wallet.availablePoints ?? membership?.points ?? 0;
  const activeTier = data?.membership.tier;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="rounded-2xl bg-[#17365D] p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-200">YASH UNIVERSAL</p>
        <h1 className="mt-2 text-2xl font-bold">{ar ? 'العضوية والمكافآت' : 'Membership & Rewards'}</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200">
          {ar ? 'بطاقتك الرقمية ورصيد النقاط والمكافآت المتاحة.' : 'Your digital card, points balance, and redeemable rewards.'}
        </p>
        <div className="mt-4 inline-flex rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold">
          {ar ? `نقاطك المتاحة: ${points}` : `Available points: ${points}`}
        </div>
      </header>

      <nav className="flex flex-wrap gap-2" aria-label={ar ? 'أقسام العضوية' : 'Membership sections'}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === tab.id ? 'bg-[#2563EB] text-white' : 'border border-[#D8E0EA] bg-white text-[#17365D]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#16845B]">{notice}</p>}
      {loading && <p role="status" className="text-sm text-[#5B6573]">{ar ? 'جارٍ تحميل العضوية...' : 'Loading membership…'}</p>}

      {activeTab === 'card' && (
        <section className="membership-print grid gap-5 md:grid-cols-2">
          <article className="membership-print-card flex min-h-64 flex-col justify-between rounded-2xl border border-amber-300 bg-gradient-to-br from-[#17365D] to-[#2563EB] p-6 text-white shadow-sm print:break-inside-avoid">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-blue-100">YASH UNIVERSAL</p>
                <h2 className="mt-2 text-xl font-bold">{ar ? 'بطاقة المكافآت' : 'Rewards Membership'}</h2>
              </div>
              <span className="rounded-full px-3 py-1 text-xs font-bold text-[#17365D]" style={{ backgroundColor: activeTier?.color ?? '#C0C0C0' }}>
                {ar ? activeTier?.nameAr ?? 'فضي' : activeTier?.nameEn ?? 'Silver'}
              </span>
            </div>
            <div className="space-y-1">
              <p className="font-semibold">{customer.name}</p>
              <p className="font-mono text-xs text-blue-100">{data?.membership.membershipId ?? membership?.cardId}</p>
              <p className="text-xs text-blue-100">{data?.membership.serialNumber ?? membership?.serialNumber}</p>
              <p className="pt-2 text-sm font-bold">{points} {ar ? 'نقطة' : 'points'}</p>
            </div>
          </article>
          <article className="membership-print-card flex min-h-64 flex-col justify-between space-y-4 rounded-2xl border border-[#D8E0EA] bg-white p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#17365D]">YASH UNIVERSAL • MEMBERSHIP</p>
              <h2 className="mt-2 font-bold text-[#17365D]">{ar ? 'ظهر البطاقة' : 'Membership card back'}</h2>
              <p className="mt-1 break-all font-mono text-xs text-[#5B6573]">{data?.membership.barcodeNumber ?? membership?.barcodeNumber}</p>
              {data?.membership.status !== 'ACTIVE' && <p className="mt-2 text-sm text-[#C43D3D]">{ar ? 'البطاقة غير نشطة.' : 'This membership card is not active.'}</p>}
              {data?.membership.expiresAt && <p className="mt-2 text-xs text-[#5B6573]">{ar ? 'تاريخ الانتهاء: ' : 'Expires: '}{new Date(data.membership.expiresAt).toLocaleDateString()}</p>}
            </div>
            {data?.membership.status === 'ACTIVE' && (
              <img
                src={`${CUSTOMER_API_URL}/membership/me/barcode.svg`}
                alt={ar ? 'الرمز الشريطي لبطاقة العضوية' : 'Membership Code 128 barcode'}
                className="max-w-full rounded border border-[#D8E0EA] bg-white p-3"
              />
            )}
            <div className="flex flex-wrap gap-2 print:hidden">
              <button onClick={() => window.print()} className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">
                {ar ? 'طباعة البطاقة' : 'Print card'}
              </button>
              <button onClick={() => void loadMembership()} className="rounded-lg border border-[#D8E0EA] px-4 py-2 text-sm font-semibold text-[#17365D]">
                {ar ? 'تحديث البيانات' : 'Refresh'}
              </button>
            </div>
          </article>
        </section>
      )}

      {activeTab === 'rewards' && (
        <section className="grid gap-4 md:grid-cols-2">
          {rewards.map((reward) => (
            <article key={reward.id} className="space-y-3 rounded-xl border border-[#D8E0EA] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-[#17365D]">{ar ? reward.nameAr : reward.nameEn}</h2>
                  {reward.product && <p className="mt-1 text-xs text-[#5B6573]">{reward.product.translations.find((item) => item.locale === (ar ? 'AR' : 'EN'))?.name}</p>}
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">{reward.pointsCost} pts</span>
              </div>
              {reward.discountAmount && <p className="text-sm text-[#16845B]">SAR {Number(reward.discountAmount).toFixed(2)} off</p>}
              {reward.availableQuantity !== null && <p className="text-xs text-[#5B6573]">{ar ? 'المتاح: ' : 'Available: '}{reward.availableQuantity}</p>}
              <button
                disabled={!reward.canRedeem || busyReward === reward.id}
                onClick={() => void redeem(reward)}
                className="w-full rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {busyReward === reward.id ? (ar ? 'جارٍ الاستبدال...' : 'Redeeming…') : reward.canRedeem ? (ar ? 'استبدال النقاط' : 'Redeem points') : (ar ? 'غير متاح حالياً' : 'Not currently available')}
              </button>
            </article>
          ))}
          {!loading && rewards.length === 0 && <p className="rounded-xl border border-[#D8E0EA] bg-white p-5 text-sm text-[#5B6573]">{ar ? 'لا توجد مكافآت متاحة حالياً.' : 'No rewards are currently available.'}</p>}
        </section>
      )}

      {activeTab === 'history' && (
        <section className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F9FC] text-[#5B6573]">
              <tr><th className="p-3 text-start">{ar ? 'التاريخ' : 'Date'}</th><th className="p-3 text-start">{ar ? 'السبب' : 'Description'}</th><th className="p-3 text-end">{ar ? 'النقاط' : 'Points'}</th></tr>
            </thead>
            <tbody className="divide-y divide-[#D8E0EA]">
              {history.map((entry) => {
                const pendingRedemptionId = entry.redemption?.status === 'PENDING' ? entry.redemption.id : null;
                return (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap p-3 text-xs text-[#5B6573]">{new Date(entry.createdAt).toLocaleString()}</td>
                    <td className="p-3">
                      {entry.reason}
                      {entry.order && <span className="block font-mono text-xs text-[#5B6573]">{entry.order.orderNumber}</span>}
                      {pendingRedemptionId && <button onClick={() => void cancelRedemption(pendingRedemptionId)} className="mt-1 block text-xs font-semibold text-[#C43D3D]">{ar ? 'إلغاء الاستبدال' : 'Cancel redemption'}</button>}
                    </td>
                    <td className={`p-3 text-end font-semibold ${entry.pointsDelta >= 0 ? 'text-[#16845B]' : 'text-[#C43D3D]'}`}>{entry.pointsDelta > 0 ? '+' : ''}{entry.pointsDelta}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && history.length === 0 && <p className="p-5 text-sm text-[#5B6573]">{ar ? 'لا يوجد سجل نقاط بعد.' : 'No points activity yet.'}</p>}
        </section>
      )}

      {activeTab === 'leaderboard' && (
        <section className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
          <h2 className="p-5 text-lg font-bold text-[#17365D]">{ar ? 'أفضل ١٠ أعضاء' : 'Top 10 Members'}</h2>
          <table className="w-full text-sm">
            <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr><th className="p-3 text-start">#</th><th className="p-3 text-start">{ar ? 'العضو' : 'Member'}</th><th className="p-3 text-start">{ar ? 'الفئة' : 'Tier'}</th><th className="p-3 text-end">{ar ? 'النقاط المكتسبة' : 'Points earned'}</th></tr></thead>
            <tbody className="divide-y divide-[#D8E0EA]">{leaderboard.map((entry) => <tr key={entry.rank}><td className="p-3">{entry.rank}</td><td className="p-3">{entry.displayName}</td><td className="p-3">{entry.tier}</td><td className="p-3 text-end">{entry.points}</td></tr>)}</tbody>
          </table>
        </section>
      )}

      {activeTab === 'rules' && (
        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-[#D8E0EA] bg-white p-5">
              <h2 className="font-bold text-[#17365D]">{ar ? 'نقاط الطلبات' : 'Order points'}</h2>
              <p className="mt-2 text-sm text-[#5B6573]">
                {settings
                  ? (ar ? `لكل ${settings.spendAmount} ${settings.currency}: ${settings.pointsPerSpend} نقطة، بعد التسليم وتأكيد الدفع.` : `${settings.pointsPerSpend} point(s) per SAR ${settings.spendAmount}, after delivery and payment confirmation.`)
                  : (ar ? 'جارٍ تحميل القواعد...' : 'Loading rules…')}
              </p>
            </article>
            <article className="rounded-xl border border-[#D8E0EA] bg-white p-5">
              <h2 className="font-bold text-[#17365D]">{ar ? 'نقاط التقييم' : 'Review points'}</h2>
              <p className="mt-2 text-sm text-[#5B6573]">{settings ? (ar ? `${settings.reviewPoints} نقطة للتقييم المؤهل.` : `${settings.reviewPoints} point(s) for an eligible verified-purchase review.`) : 'Loading…'}</p>
            </article>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {tiers.map((tier) => (
              <article key={tier.id} className="rounded-xl border border-[#D8E0EA] bg-white p-5">
                <h3 className="font-bold" style={{ color: tier.color }}>{ar ? tier.nameAr : tier.nameEn}</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-[#5B6573]">{ar ? tier.benefitsAr : tier.benefitsEn}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <style jsx global>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          body * { visibility: hidden !important; }
          .membership-print, .membership-print * { visibility: visible !important; }
          .membership-print {
            position: absolute !important;
            inset: 12mm auto auto 12mm !important;
            display: grid !important;
            grid-template-columns: 85mm 85mm !important;
            gap: 8mm !important;
            width: auto !important;
          }
          .membership-print-card {
            width: 85mm !important;
            height: 54mm !important;
            min-height: 54mm !important;
            padding: 5mm !important;
          }
        }
      `}</style>
    </div>
  );
}
