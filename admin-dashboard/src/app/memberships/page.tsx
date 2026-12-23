'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { apiGet, apiPost } from '@/lib/api';

type Tab = 'overview' | 'members' | 'tiers' | 'rewards' | 'redemptions' | 'transactions';
type Member = {
  id: string;
  membershipId: string;
  serialNumber: string;
  barcodeNumber: string;
  status: string;
  kind: string;
  expiresAt: string | null;
  tier: { id: string; code: string; nameEn: string; nameAr: string };
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: string;
    wallet: { id: string; availablePoints: number; totalEarned: number; totalRedeemed: number; lifetimeSpend: string } | null;
  };
};
type Tier = {
  id: string;
  code: string;
  nameEn: string;
  nameAr: string;
  minimumLifetimeSpend: string;
  minimumPoints: number;
  validityDays: number | null;
  sortOrder: number;
  active: boolean;
};
type Reward = {
  id: string;
  code: string;
  type: 'DISCOUNT' | 'FREE_PRODUCT';
  nameEn: string;
  nameAr: string;
  pointsCost: number;
  discountAmount: string | null;
  productId: string | null;
  stockQuantity: number | null;
  reservedQuantity: number;
  perCustomerLimit: number | null;
  requiredTierId: string | null;
  startsAt: string;
  endsAt: string | null;
  active: boolean;
};
type Redemption = {
  id: string;
  status: string;
  pointsSpent: number;
  createdAt: string;
  customer: { id: string; name: string; email: string; phone: string };
  reward: { code: string; nameEn: string; nameAr: string; type: string };
};
type Transaction = {
  id: string;
  type: string;
  pointsDelta: number;
  reason: string;
  createdAt: string;
  wallet: { customer: { name: string; email: string } };
};
type Report = {
  totalMembers: number;
  activeMembers: number;
  tiers: Record<string, number>;
  totalPointsIssued: number;
  totalPointsRedeemed: number;
  outstandingPoints: number;
  totalRewardsRedeemed: number;
};
type ProgramSettings = { spendAmount: string; pointsPerSpend: number; reviewPoints: number };
type Product = { id: string; sku: string; unit: string; translations: Array<{ locale: string; name: string }> };
type Identity = { role: string };

const TABS: Array<{ id: Tab; title: string }> = [
  { id: 'overview', title: 'Overview' },
  { id: 'members', title: 'Members' },
  { id: 'tiers', title: 'Tiers & rules' },
  { id: 'rewards', title: 'Rewards' },
  { id: 'redemptions', title: 'Redemptions' },
  { id: 'transactions', title: 'Points ledger' },
];

export default function MembershipsAdminPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const [members, setMembers] = useState<Member[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [settings, setSettings] = useState<ProgramSettings | null>(null);
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [search, setSearch] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [createCustomerId, setCreateCustomerId] = useState('');
  const [pointDelta, setPointDelta] = useState('');
  const [adjustmentKey, setAdjustmentKey] = useState('');
  const [reason, setReason] = useState('');
  const [barcode, setBarcode] = useState('');
  const [barcodeResult, setBarcodeResult] = useState<unknown>(null);
  const [settingsForm, setSettingsForm] = useState({ spendAmount: '', pointsPerSpend: '', reviewPoints: '' });
  const [tierEdits, setTierEdits] = useState<Record<string, { minimumLifetimeSpend: string; minimumPoints: string; active: boolean }>>({});
  const [rewardForm, setRewardForm] = useState({
    id: '',
    code: '',
    type: 'DISCOUNT' as 'DISCOUNT' | 'FREE_PRODUCT',
    nameEn: '',
    nameAr: '',
    pointsCost: '',
    discountAmount: '',
    productId: '',
    stockQuantity: '',
    perCustomerLimit: '',
    requiredTierId: '',
    active: false,
  });
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scannerRef = useRef<IScannerControls | null>(null);

  const load = useCallback(async (query = search) => {
    setLoading(true);
    setError('');
    try {
      const user = await apiGet<Identity>('/auth/me');
      setIdentity(user);
      if (!['SUPER_ADMIN', 'CATALOG_MANAGER'].includes(user.role)) {
        setMembers([]);
        setTiers([]);
        setRewards([]);
        setRedemptions([]);
        setTransactions([]);
        setProducts([]);
        setReport(null);
        setSettings(null);
        return;
      }
      const encodedQuery = query.trim() ? `?search=${encodeURIComponent(query.trim())}` : '';
      const [memberRows, tierRows, rewardRows, redemptionRows, transactionRows, summary, program, productRows] = await Promise.all([
        apiGet<Member[]>(`/admin/memberships${encodedQuery}`),
        apiGet<Tier[]>('/admin/membership-tiers'),
        apiGet<Reward[]>('/admin/loyalty/rewards'),
        apiGet<Redemption[]>('/admin/loyalty/redemptions?limit=200'),
        apiGet<Transaction[]>('/admin/loyalty/transactions?limit=200'),
        apiGet<Report>('/admin/loyalty/reports'),
        apiGet<ProgramSettings>('/admin/loyalty/settings'),
        apiGet<Product[]>('/admin/loyalty/products'),
      ]);
      setMembers(memberRows);
      setTiers(tierRows);
      setRewards(rewardRows);
      setRedemptions(redemptionRows);
      setTransactions(transactionRows);
      setReport(summary);
      setSettings(program);
      setProducts(productRows);
      setSettingsForm({
        spendAmount: String(program?.spendAmount ?? ''),
        pointsPerSpend: String(program?.pointsPerSpend ?? ''),
        reviewPoints: String(program?.reviewPoints ?? ''),
      });
      setTierEdits(Object.fromEntries(tierRows.map((tier) => [tier.id, {
        minimumLifetimeSpend: String(tier.minimumLifetimeSpend),
        minimumPoints: String(tier.minimumPoints),
        active: tier.active,
      }])));
      if (selectedMember) {
        const fresh = memberRows.find((member) => member.id === selectedMember.id);
        if (fresh) setSelectedMember(fresh);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load membership operations.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedMember]);

  useEffect(() => { void load(''); }, []);

  useEffect(() => { setAdjustmentKey(''); }, [pointDelta, reason]);

  useEffect(() => () => { scannerRef.current?.stop(); }, []);

  const mutate = async (action: () => Promise<unknown>, message: string): Promise<boolean> => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(message);
      await load();
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The action failed.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const selectMember = async (member: Member) => {
    setSelectedMember(member);
    try {
      const full = await apiGet<Member & { transactions: Transaction[] }>(`/admin/memberships/${member.id}`);
      setSelectedMember(full);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load member details.');
    }
  };

  const lookupBarcode = async (code = barcode) => {
    setError('');
    setBarcodeResult(null);
    try {
      const result = await apiGet<unknown>(`/admin/membership-barcode/${encodeURIComponent(code.trim())}`);
      setBarcodeResult(result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Barcode lookup failed.');
    }
  };

  const startCamera = async () => {
    if (!videoRef.current) return;
    setError('');
    try {
      scannerRef.current?.stop();
      const reader = new BrowserMultiFormatReader();
      scannerRef.current = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result, _error, controls) => {
        if (!result) return;
        const value = result.getText();
        setBarcode(value);
        controls.stop();
        scannerRef.current = null;
        void lookupBarcode(value);
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Camera scanner could not start.');
    }
  };

  const saveReward = async () => {
    const body = {
      code: rewardForm.code,
      type: rewardForm.type,
      nameEn: rewardForm.nameEn,
      nameAr: rewardForm.nameAr,
      pointsCost: Number(rewardForm.pointsCost),
      ...(rewardForm.type === 'DISCOUNT'
        ? { discountAmount: Number(rewardForm.discountAmount) }
        : { productId: rewardForm.productId, stockQuantity: Number(rewardForm.stockQuantity) }),
      perCustomerLimit: rewardForm.perCustomerLimit ? Number(rewardForm.perCustomerLimit) : null,
      requiredTierId: rewardForm.requiredTierId || null,
      active: rewardForm.active,
    };
    const ok = await mutate(
      () => rewardForm.id ? apiPost(`/admin/loyalty/rewards/${rewardForm.id}`, body) : apiPost('/admin/loyalty/rewards', body),
      rewardForm.id ? 'Reward updated.' : 'Reward created.',
    );
    if (ok) {
      setRewardForm({
        id: '', code: '', type: 'DISCOUNT', nameEn: '', nameAr: '', pointsCost: '',
        discountAmount: '', productId: '', stockQuantity: '', perCustomerLimit: '',
        requiredTierId: '', active: false,
      });
    }
  };

  const canConfigure = identity?.role === 'SUPER_ADMIN';
  const canManageMembers = canConfigure || identity?.role === 'CATALOG_MANAGER';

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-[#2563EB]">AD-34</p>
          <h1 className="text-2xl font-bold text-[#17365D]">Membership & Rewards</h1>
          <p className="mt-1 text-sm text-[#5B6573]">Customer cards, tiers, points ledger, rewards and redemption fulfilment.</p>
        </div>
        <button onClick={() => void load()} className="rounded-lg border border-[#D8E0EA] bg-white px-4 py-2 text-sm font-semibold">Refresh</button>
      </header>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-[#16845B]">{notice}</p>}
      {loading && <p role="status" className="text-sm text-[#5B6573]">Loading live membership data…</p>}

      <nav className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button key={item.id} onClick={() => setTab(item.id)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === item.id ? 'bg-[#2563EB] text-white' : 'border border-[#D8E0EA] bg-white text-[#17365D]'}`}>
            {item.title}
          </button>
        ))}
      </nav>

      {tab === 'overview' && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Members', report?.totalMembers ?? 0],
              ['Active cards', report?.activeMembers ?? 0],
              ['Points outstanding', report?.outstandingPoints ?? 0],
              ['Rewards redeemed', report?.totalRewardsRedeemed ?? 0],
            ].map(([label, value]) => (
              <article key={label} className="rounded-xl border border-[#D8E0EA] bg-white p-4">
                <p className="text-xs text-[#5B6573]">{label}</p><p className="mt-1 text-2xl font-bold text-[#17365D]">{value}</p>
              </article>
            ))}
          </section>
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#D8E0EA] bg-white p-5">
              <h2 className="font-bold text-[#17365D]">Barcode scanner</h2>
              <p className="text-xs text-[#5B6573]">Scan a printed Code 128 barcode or enter the value manually. Member details returned are limited for warehouse-role scans.</p>
              <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void lookupBarcode(); }}>
                <input value={barcode} onChange={(event) => setBarcode(event.target.value)} placeholder="Barcode value" className="min-w-0 flex-1 rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
                <button className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">Lookup</button>
              </form>
              <button onClick={() => void startCamera()} className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-xs font-semibold">Start camera scanner</button>
              <video ref={videoRef} className="max-h-64 w-full rounded-lg bg-black" muted playsInline />
              {barcodeResult !== null && <pre className="overflow-auto rounded-lg bg-[#F7F9FC] p-3 text-xs">{JSON.stringify(barcodeResult, null, 2)}</pre>}
            </div>
            <div className="rounded-xl border border-[#D8E0EA] bg-white p-5">
              <h2 className="font-bold text-[#17365D]">Program summary</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3"><dt>Total points issued</dt><dd className="font-semibold">{report?.totalPointsIssued ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt>Total points redeemed</dt><dd className="font-semibold">{report?.totalPointsRedeemed ?? 0}</dd></div>
                <div className="flex justify-between gap-3"><dt>Spend threshold</dt><dd className="font-semibold">SAR {settings?.spendAmount ?? '—'}</dd></div>
                <div className="flex justify-between gap-3"><dt>Points per threshold</dt><dd className="font-semibold">{settings?.pointsPerSpend ?? '—'}</dd></div>
                {Object.entries(report?.tiers ?? {}).map(([tier, count]) => <div key={tier} className="flex justify-between gap-3"><dt>{tier} members</dt><dd className="font-semibold">{count}</dd></div>)}
              </dl>
            </div>
          </section>
        </>
      )}

      {tab === 'members' && (
        <section className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
            <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void load(search); }}>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, phone, card, serial" className="min-w-0 flex-1 rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm" />
              <button className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">Search</button>
            </form>
            <form className="flex gap-2" onSubmit={(event) => {
              event.preventDefault();
              void mutate(() => apiPost('/admin/memberships', { customerId: createCustomerId }), 'Membership created.')
                .then((ok) => { if (ok) setCreateCustomerId(''); });
            }}>
              <input value={createCustomerId} onChange={(event) => setCreateCustomerId(event.target.value)} placeholder="Existing customer UUID" className="min-w-0 flex-1 rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm" />
              <button disabled={!canManageMembers || busy} className="rounded-lg bg-[#16845B] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Issue card</button>
            </form>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>{['Member', 'Phone', 'Membership ID', 'Tier', 'Points', 'Status'].map((head) => <th key={head} className="p-3 text-start">{head}</th>)}</tr></thead>
              <tbody className="divide-y divide-[#D8E0EA]">
                {members.map((member) => (
                  <tr key={member.id} className="cursor-pointer hover:bg-[#F7F9FC]" onClick={() => void selectMember(member)}>
                    <td className="p-3"><span className="font-semibold">{member.customer.name}</span><span className="block text-[#5B6573]">{member.customer.email}</span></td>
                    <td className="p-3">{member.customer.phone}</td>
                    <td className="p-3 font-mono">{member.membershipId}</td>
                    <td className="p-3">{member.tier.nameEn}</td>
                    <td className="p-3">{member.customer.wallet?.availablePoints ?? 0}</td>
                    <td className="p-3">{member.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedMember && (
            <div className="grid gap-4 lg:grid-cols-2">
              <article className="space-y-3 rounded-xl border border-[#D8E0EA] bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 className="font-bold text-[#17365D]">{selectedMember.customer.name}</h2><p className="font-mono text-xs text-[#5B6573]">{selectedMember.membershipId} • {selectedMember.serialNumber}</p></div>
                  <button onClick={() => setSelectedMember(null)} className="text-xs text-[#2563EB]">Close</button>
                </div>
                <p className="text-sm">Tier: {selectedMember.tier.nameEn} • Available points: {selectedMember.customer.wallet?.availablePoints ?? 0}</p>
                <div className="flex flex-wrap gap-2">
                  {(['ACTIVE', 'SUSPENDED', 'EXPIRED'] as const).map((status) => (
                    <button key={status} disabled={!canManageMembers || busy || reason.trim().length < 5} onClick={() => void mutate(
                      () => apiPost(`/admin/memberships/${selectedMember.id}/status`, { status, reason }),
                      `Membership status set to ${status}.`,
                    )} className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-xs font-semibold disabled:opacity-50">{status}</button>
                  ))}
                  <button disabled={!canManageMembers || busy || reason.trim().length < 5} onClick={() => void mutate(
                    () => apiPost(`/admin/memberships/${selectedMember.id}/reissue`, { kind: 'PHYSICAL', reason }),
                    'Physical card reissued with a new serial and barcode.',
                  )} className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-xs font-semibold disabled:opacity-50">Reissue physical card</button>
                </div>
                <label className="block text-xs font-semibold text-[#5B6573]">Audit reason (min 5 characters)
                  <input value={reason} onChange={(event) => setReason(event.target.value)} className="mt-1 w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
                </label>
              </article>
              <form className="space-y-3 rounded-xl border border-[#D8E0EA] bg-white p-5" onSubmit={(event) => {
                event.preventDefault();
                const idempotencyKey = adjustmentKey || crypto.randomUUID();
                setAdjustmentKey(idempotencyKey);
                void mutate(
                  () => apiPost('/admin/loyalty/adjustments', {
                    customerId: selectedMember.customer.id,
                    pointsDelta: Number(pointDelta),
                    idempotencyKey,
                    reason,
                  }),
                  'Points adjustment recorded in the ledger.',
                ).then((ok) => {
                  if (ok) {
                    setAdjustmentKey('');
                    setPointDelta('');
                  }
                });
              }}>
                <h2 className="font-bold text-[#17365D]">Manual points adjustment</h2>
                <p className="text-xs text-[#5B6573]">Super Admin only. Every adjustment requires an audit reason.</p>
                <input type="number" step="1" value={pointDelta} onChange={(event) => setPointDelta(event.target.value)} placeholder="+/- points" className="w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
                <button disabled={!canConfigure || busy || !reason.trim() || !pointDelta || Number(pointDelta) === 0} className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Apply adjustment</button>
              </form>
            </div>
          )}
        </section>
      )}

      {tab === 'tiers' && (
        <section className="space-y-4">
          <div className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
            <table className="w-full text-sm">
              <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr><th className="p-3 text-start">Tier</th><th className="p-3 text-start">Minimum lifetime spend (SAR)</th><th className="p-3 text-start">Minimum lifetime points</th><th className="p-3 text-start">Active</th><th className="p-3"></th></tr></thead>
              <tbody className="divide-y divide-[#D8E0EA]">
                {tiers.map((tier) => {
                  const edit = tierEdits[tier.id] ?? { minimumLifetimeSpend: String(tier.minimumLifetimeSpend), minimumPoints: String(tier.minimumPoints), active: tier.active };
                  return (
                    <tr key={tier.id}>
                      <td className="p-3 font-semibold">{tier.nameEn}<span className="block text-xs text-[#5B6573]">{tier.code}</span></td>
                      <td className="p-3"><input type="number" min="0" step="0.01" value={edit.minimumLifetimeSpend} onChange={(event) => setTierEdits((rows) => ({ ...rows, [tier.id]: { ...edit, minimumLifetimeSpend: event.target.value } }))} className="w-32 rounded border border-[#D8E0EA] px-2 py-1" /></td>
                      <td className="p-3"><input type="number" min="0" step="1" value={edit.minimumPoints} onChange={(event) => setTierEdits((rows) => ({ ...rows, [tier.id]: { ...edit, minimumPoints: event.target.value } }))} className="w-28 rounded border border-[#D8E0EA] px-2 py-1" /></td>
                      <td className="p-3"><input type="checkbox" checked={edit.active} disabled={tier.code === 'SILVER'} onChange={(event) => setTierEdits((rows) => ({ ...rows, [tier.id]: { ...edit, active: event.target.checked } }))} /></td>
                      <td className="p-3"><button disabled={!canConfigure || busy} onClick={() => void mutate(
                        () => apiPost(`/admin/membership-tiers/${tier.id}`, { minimumLifetimeSpend: Number(edit.minimumLifetimeSpend), minimumPoints: Number(edit.minimumPoints), active: edit.active }),
                        `${tier.nameEn} updated.`,
                      )} className="rounded bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">Save</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <form className="flex flex-wrap items-end gap-3 rounded-xl border border-[#D8E0EA] bg-white p-5" onSubmit={(event) => {
            event.preventDefault();
            void mutate(
              () => apiPost('/admin/loyalty/settings', {
                spendAmount: Number(settingsForm.spendAmount),
                pointsPerSpend: Number(settingsForm.pointsPerSpend),
                reviewPoints: Number(settingsForm.reviewPoints),
              }),
              'Loyalty earning rules saved.',
            );
          }}>
            <label className="text-xs font-semibold">SAR per points threshold<input type="number" min="0.01" step="0.01" value={settingsForm.spendAmount} onChange={(event) => setSettingsForm((form) => ({ ...form, spendAmount: event.target.value }))} className="mt-1 block w-36 rounded border border-[#D8E0EA] px-2 py-2" /></label>
            <label className="text-xs font-semibold">Points earned per threshold<input type="number" min="0" step="1" value={settingsForm.pointsPerSpend} onChange={(event) => setSettingsForm((form) => ({ ...form, pointsPerSpend: event.target.value }))} className="mt-1 block w-36 rounded border border-[#D8E0EA] px-2 py-2" /></label>
            <label className="text-xs font-semibold">Verified review points<input type="number" min="0" step="1" value={settingsForm.reviewPoints} onChange={(event) => setSettingsForm((form) => ({ ...form, reviewPoints: event.target.value }))} className="mt-1 block w-36 rounded border border-[#D8E0EA] px-2 py-2" /></label>
            <button disabled={!canConfigure || busy} className="rounded-lg bg-[#16845B] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Save program rules</button>
          </form>
        </section>
      )}

      {tab === 'rewards' && (
        <section className="grid gap-4 xl:grid-cols-[1fr_1.4fr]">
          <form className="space-y-3 rounded-xl border border-[#D8E0EA] bg-white p-5" onSubmit={(event) => { event.preventDefault(); void saveReward(); }}>
            <h2 className="font-bold text-[#17365D]">{rewardForm.id ? 'Edit reward' : 'Create reward'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={rewardForm.code} onChange={(event) => setRewardForm((form) => ({ ...form, code: event.target.value }))} placeholder="Code" required className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
              <select value={rewardForm.type} onChange={(event) => setRewardForm((form) => ({ ...form, type: event.target.value as Reward['type'], discountAmount: '', productId: '', stockQuantity: '' }))} className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm"><option value="DISCOUNT">Discount</option><option value="FREE_PRODUCT">Free product</option></select>
              <input value={rewardForm.nameEn} onChange={(event) => setRewardForm((form) => ({ ...form, nameEn: event.target.value }))} placeholder="English name" required className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
              <input value={rewardForm.nameAr} onChange={(event) => setRewardForm((form) => ({ ...form, nameAr: event.target.value }))} placeholder="Arabic name" required className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
              <input type="number" min="1" value={rewardForm.pointsCost} onChange={(event) => setRewardForm((form) => ({ ...form, pointsCost: event.target.value }))} placeholder="Points cost" required className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
              {rewardForm.type === 'DISCOUNT' ? (
                <input type="number" min="0.01" step="0.01" value={rewardForm.discountAmount} onChange={(event) => setRewardForm((form) => ({ ...form, discountAmount: event.target.value }))} placeholder="Discount SAR" required className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
              ) : (
                <>
                  <select value={rewardForm.productId} onChange={(event) => setRewardForm((form) => ({ ...form, productId: event.target.value }))} required className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm"><option value="">Select product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.sku} — {product.translations.find((item) => item.locale === 'EN')?.name ?? product.unit}</option>)}</select>
                  <input type="number" min="0" step="1" value={rewardForm.stockQuantity} onChange={(event) => setRewardForm((form) => ({ ...form, stockQuantity: event.target.value }))} placeholder="Reward stock" required className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
                </>
              )}
              <input type="number" min="1" step="1" value={rewardForm.perCustomerLimit} onChange={(event) => setRewardForm((form) => ({ ...form, perCustomerLimit: event.target.value }))} placeholder="Per-customer limit (optional)" className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-sm" />
              <select value={rewardForm.requiredTierId} onChange={(event) => setRewardForm((form) => ({ ...form, requiredTierId: event.target.value }))} className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-sm"><option value="">Any membership tier</option>{tiers.map((tier) => <option key={tier.id} value={tier.id}>{tier.nameEn}</option>)}</select>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={rewardForm.active} onChange={(event) => setRewardForm((form) => ({ ...form, active: event.target.checked }))} />Active</label>
            <div className="flex gap-2">
              <button disabled={!canConfigure || busy} className="rounded-lg bg-[#16845B] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{rewardForm.id ? 'Save reward' : 'Create reward'}</button>
              {rewardForm.id && (
                <button
                  type="button"
                  onClick={() => setRewardForm({
                    id: '', code: '', type: 'DISCOUNT', nameEn: '', nameAr: '', pointsCost: '',
                    discountAmount: '', productId: '', stockQuantity: '', perCustomerLimit: '',
                    requiredTierId: '', active: false,
                  })}
                  className="rounded-lg border border-[#D8E0EA] px-4 py-2 text-sm font-semibold text-[#5B6573]"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
          <div className="space-y-2">
            {rewards.map((reward) => (
              <article key={reward.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8E0EA] bg-white p-4">
                <div><p className="font-semibold text-[#17365D]">{reward.nameEn} <span className="font-mono text-xs">({reward.code})</span></p><p className="text-xs text-[#5B6573]">{reward.type} • {reward.pointsCost} pts • {reward.active ? 'Active' : 'Inactive'}{reward.stockQuantity !== null ? ` • stock ${reward.stockQuantity} (${reward.reservedQuantity} reserved)` : ''}</p></div>
                <button onClick={() => setRewardForm({
                  id: reward.id, code: reward.code, type: reward.type, nameEn: reward.nameEn, nameAr: reward.nameAr,
                  pointsCost: String(reward.pointsCost), discountAmount: reward.discountAmount ?? '',
                  productId: reward.productId ?? '', stockQuantity: reward.stockQuantity === null ? '' : String(reward.stockQuantity),
                  perCustomerLimit: reward.perCustomerLimit === null ? '' : String(reward.perCustomerLimit),
                  requiredTierId: reward.requiredTierId ?? '', active: reward.active,
                })} className="rounded-lg border border-[#D8E0EA] px-3 py-2 text-xs font-semibold">Edit</button>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'redemptions' && (
        <div className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
          <table className="w-full text-xs">
            <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>{['Created', 'Customer', 'Reward', 'Points', 'Status', 'Action'].map((head) => <th key={head} className="p-3 text-start">{head}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#D8E0EA]">
              {redemptions.map((redemption) => (
                <tr key={redemption.id}>
                  <td className="p-3 whitespace-nowrap">{new Date(redemption.createdAt).toLocaleString()}</td><td className="p-3">{redemption.customer.name}<span className="block text-[#5B6573]">{redemption.customer.phone}</span></td><td className="p-3">{redemption.reward.nameEn}</td><td className="p-3">{redemption.pointsSpent}</td><td className="p-3">{redemption.status}</td>
                  <td className="p-3">
                    {redemption.status === 'PENDING' && redemption.reward.type === 'FREE_PRODUCT' ? (
                      <div className="flex gap-2">
                        <button disabled={busy} onClick={() => {
                          const reason = window.prompt('Reason for fulfilment (min 5 characters):');
                          if (reason && reason.trim().length >= 5) void mutate(() => apiPost(`/admin/loyalty/redemptions/${redemption.id}/status`, { status: 'COMPLETED', reason }), 'Reward fulfilment completed.');
                        }} className="rounded bg-[#16845B] px-2 py-1 text-white disabled:opacity-50">Fulfil</button>
                        <button disabled={busy} onClick={() => {
                          const reason = window.prompt('Reason for cancellation (min 5 characters):');
                          if (reason && reason.trim().length >= 5) void mutate(() => apiPost(`/admin/loyalty/redemptions/${redemption.id}/status`, { status: 'CANCELLED', reason }), 'Redemption cancelled and points returned.');
                        }} className="rounded bg-[#C43D3D] px-2 py-1 text-white disabled:opacity-50">Cancel</button>
                      </div>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'transactions' && (
        <div className="overflow-x-auto rounded-xl border border-[#D8E0EA] bg-white">
          <table className="w-full text-xs">
            <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>{['Date', 'Customer', 'Type', 'Points', 'Reason'].map((head) => <th key={head} className="p-3 text-start">{head}</th>)}</tr></thead>
            <tbody className="divide-y divide-[#D8E0EA]">{transactions.map((entry) => <tr key={entry.id}><td className="p-3 whitespace-nowrap">{new Date(entry.createdAt).toLocaleString()}</td><td className="p-3">{entry.wallet.customer.name}<span className="block text-[#5B6573]">{entry.wallet.customer.email}</span></td><td className="p-3">{entry.type}</td><td className="p-3">{entry.pointsDelta > 0 ? '+' : ''}{entry.pointsDelta}</td><td className="p-3">{entry.reason}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {identity && identity.role !== 'SUPER_ADMIN' && <p className="text-xs text-[#5B6573]">Role: {identity.role}. Configuration, card issue and point adjustments are restricted by server permissions.</p>}
      {busy && <p role="status" className="text-xs text-[#5B6573]">Saving audited change…</p>}
    </div>
  );
}
