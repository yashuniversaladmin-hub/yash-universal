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
type PreviewTier = 'VIP' | 'GOLD' | 'SILVER';

const previewCardDesigns: Record<PreviewTier, {
  label: string;
  nameAr: string;
  accent: string;
  buttonText: string;
  ink: string;
  background: string;
}> = {
  VIP: {
    label: 'VIP',
    nameAr: 'كبار الشخصيات',
    accent: '#F3D27B',
    buttonText: '#2A1D45',
    ink: '#FFFFFF',
    background: 'radial-gradient(circle at 82% 18%, rgb(243 210 123 / 30%), transparent 28%), linear-gradient(135deg, #111126 0%, #30224F 54%, #111126 100%)',
  },
  GOLD: {
    label: 'Gold',
    nameAr: 'ذهبي',
    accent: '#725318',
    buttonText: '#5A3F0D',
    ink: '#302411',
    background: 'radial-gradient(circle at 82% 18%, rgb(255 255 255 / 54%), transparent 26%), linear-gradient(135deg, #E9C66F 0%, #F8E7B2 48%, #C69A3A 100%)',
  },
  SILVER: {
    label: 'Silver',
    nameAr: 'فضي',
    accent: '#35516C',
    buttonText: '#1F3A56',
    ink: '#172B40',
    background: 'radial-gradient(circle at 82% 18%, rgb(255 255 255 / 90%), transparent 28%), linear-gradient(135deg, #F8FAFC 0%, #CFD8E3 48%, #EDF2F7 100%)',
  },
};

function MembershipDesignPreview({ ar }: { ar: boolean }) {
  const [selectedTier, setSelectedTier] = useState<PreviewTier>('VIP');
  const design = previewCardDesigns[selectedTier];
  const tierNames: PreviewTier[] = ['VIP', 'GOLD', 'SILVER'];

  return (
    <section className="grid gap-7 overflow-hidden rounded-3xl border border-[#D8E0EA] bg-white p-5 shadow-sm md:grid-cols-[minmax(0,0.85fr)_minmax(340px,1.15fr)] md:p-8">
      <div className="flex flex-col justify-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563EB]">
          {ar ? 'معاينة تصميم البطاقة' : 'MEMBERSHIP CARD PREVIEW'}
        </p>
        <h2 className="mt-2 text-2xl font-bold text-[#17365D]">
          {ar ? 'اختر تصميمك المفضل' : 'Choose your favourite card'}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#5B6573]">
          {ar
            ? 'اختر فئة لمشاهدة معاينة منفصلة لتصميم البطاقة.'
            : 'Select a tier to preview its individual premium card design.'}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-2" role="group" aria-label={ar ? 'فئة البطاقة' : 'Card tier'}>
          {tierNames.map((tier) => {
            const option = previewCardDesigns[tier];
            const selected = selectedTier === tier;
            return (
              <button
                key={tier}
                type="button"
                aria-pressed={selected}
                aria-controls="membership-card-preview"
                onClick={() => setSelectedTier(tier)}
                className={`rounded-xl border px-3 py-3 text-sm font-bold transition duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  selected
                    ? 'border-[#2563EB] bg-blue-50 text-[#17365D] shadow-sm'
                    : 'border-[#D8E0EA] bg-white text-[#5B6573] hover:border-[#9CB7D8]'
                }`}
              >
                <span className="inline-flex items-center justify-center gap-1.5" style={{ color: option.buttonText }}>
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-black/15" style={{ backgroundColor: option.accent }} />
                  {ar ? option.nameAr : option.label}
                </span>
                {selected && <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wide text-[#2563EB]">{ar ? 'محدد' : 'Selected'}</span>}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs leading-5 text-[#5B6573]">
          {ar
            ? 'هذه معاينة للتصميم فقط. تُحدد عضويتك الفعلية من حسابك.'
            : 'Design preview only. Your actual membership tier is assigned to your account.'}
        </p>
      </div>

      <article
        key={selectedTier}
        id="membership-card-preview"
        aria-label={`${ar ? previewCardDesigns[selectedTier].nameAr : design.label} ${ar ? 'معاينة البطاقة' : 'card preview'}`}
        className="membership-preview-card relative isolate flex aspect-[1.58] min-h-[260px] w-full self-center flex-col justify-between overflow-hidden rounded-[26px] border p-6 shadow-2xl sm:min-h-[300px] sm:p-8"
        style={{ color: design.ink, background: design.background, borderColor: `${design.accent}88` }}
      >
        <span aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full border opacity-30" style={{ borderColor: design.accent }} />
        <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-8 h-36 w-36 rounded-full border opacity-25" style={{ borderColor: design.accent }} />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl border text-sm font-black tracking-tight" style={{ color: design.accent, borderColor: `${design.accent}88`, backgroundColor: 'rgb(255 255 255 / 14%)' }}>
              YU
            </span>
            <div>
              <p className="text-xs font-black tracking-[0.16em]">YASH UNIVERSAL</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.2em] opacity-75">{ar ? 'عضوية مميزة' : 'PREMIUM MEMBERSHIP'}</p>
            </div>
          </div>
          <span className="rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider" style={{ color: design.accent, borderColor: `${design.accent}99`, backgroundColor: 'rgb(255 255 255 / 12%)' }}>
            {ar ? previewCardDesigns[selectedTier].nameAr : design.label}
          </span>
        </div>

        <div className="relative mt-8">
          <div className="mb-5 flex h-10 w-12 items-center justify-center rounded-lg border" style={{ borderColor: `${design.accent}88`, backgroundColor: 'rgb(255 255 255 / 17%)' }}>
            <span aria-hidden="true" className="h-5 w-7 rounded border" style={{ borderColor: `${design.accent}bb`, background: `linear-gradient(90deg, transparent 31%, ${design.accent}88 32%, transparent 36%, transparent 64%, ${design.accent}88 65%, transparent 69%)` }} />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] opacity-70">{ar ? 'بطاقة عضوية رقمية' : 'DIGITAL MEMBERSHIP CARD'}</p>
          <p className="mt-2 text-xl font-bold tracking-[0.12em] sm:text-2xl">{ar ? 'عضو ياش' : 'YASH MEMBER'}</p>
        </div>

        <div className="relative mt-6 flex items-end justify-between gap-3 border-t pt-4" style={{ borderColor: `${design.accent}66` }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-75">{ar ? 'معاينة التصميم' : 'CARD DESIGN PREVIEW'}</p>
          <span aria-hidden="true" className="text-2xl" style={{ color: design.accent }}>✦</span>
        </div>
      </article>
      <style jsx>{`
        @keyframes membership-card-in {
          from { opacity: 0; transform: translateY(10px) scale(.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .membership-preview-card { animation: membership-card-in 320ms cubic-bezier(.2,.8,.2,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .membership-preview-card { animation: none !important; }
        }
      `}</style>
    </section>
  );
}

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
  const [busyRedemption, setBusyRedemption] = useState('');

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
    const requestKey =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `web-${Date.now()}-${Math.random().toString(36).slice(2, 18)}`;
    try {
      await customerPost('/loyalty/redeem', {
        rewardId: reward.id,
        idempotencyKey: requestKey,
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
    setBusyRedemption(id);
    try {
      await customerPost(`/loyalty/redemptions/${id}/cancel`, {});
      await Promise.all([loadMembership(), refreshCustomer()]);
      setNotice(ar ? 'تم إلغاء الاستبدال وإعادة النقاط.' : 'Redemption cancelled and points returned.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to cancel this redemption.');
    } finally {
      setBusyRedemption('');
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
      <div className="page-enter mx-auto max-w-5xl space-y-6">
        <header className="hero-panel rounded-3xl p-6 text-white sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">YASH UNIVERSAL</p>
          <h1 className="mt-2 text-3xl font-bold">{ar ? 'العضوية والمكافآت' : 'Membership & Rewards'}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
            {ar ? 'شاهد تصاميم بطاقات العضوية واختر معاينتك المفضلة.' : 'Explore our membership card designs and preview your favourite.'}
          </p>
        </header>
        <MembershipDesignPreview ar={ar} />
        <section className="rounded-2xl border border-[#D8E0EA] bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-bold text-[#17365D]">{ar ? 'جاهز للانضمام؟' : 'Ready to join?'}</h2>
          <p className="mt-2 text-sm text-[#5B6573]">
            {ar ? 'سجّل الدخول أو أنشئ حساباً لعرض بطاقة عضويتك الفعلية والنقاط.' : 'Sign in or create an account to view your issued membership card and points.'}
          </p>
          <Link href="/login" className="mt-5 inline-block rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
            {ar ? 'تسجيل الدخول' : 'Sign in'}
          </Link>
        </section>
      </div>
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

      <MembershipDesignPreview ar={ar} />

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
                      {pendingRedemptionId && (
                        <button
                          disabled={busyRedemption === pendingRedemptionId}
                          onClick={() => void cancelRedemption(pendingRedemptionId)}
                          className="mt-1 block text-xs font-semibold text-[#C43D3D] disabled:opacity-50"
                        >
                          {busyRedemption === pendingRedemptionId
                            ? (ar ? 'جارٍ الإلغاء...' : 'Cancelling…')
                            : (ar ? 'إلغاء الاستبدال' : 'Cancel redemption')}
                        </button>
                      )}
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
              <p className="mt-2 text-sm text-[#5B6573]">{settings ? (ar ? `${settings.reviewPoints} نقطة للتقييم المؤهل.` : `${settings.reviewPoints} point(s) for an eligible verified-purchase review.`) : (ar ? 'جارٍ التحميل...' : 'Loading…')}</p>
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
