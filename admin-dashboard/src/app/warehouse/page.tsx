'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPost, ApiError } from '@/lib/api';

type Warehouse = { id: string; code: string; name: string; active: boolean; _count?: { inventories: number } };

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : 'The API is unavailable. Check the backend connection.';
}

export default function WarehousePage() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setWarehouses(await apiGet<Warehouse[]>('/warehouses'));
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const createWarehouse = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await apiPost('/warehouses', { code: code.trim(), name: name.trim() });
      setNotice('Warehouse created.');
      setCode('');
      setName('');
      await load();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <div className="text-xs font-mono text-[#2563EB]">AD-12</div>
        <h1 className="text-2xl font-bold text-[#17365D]">Warehouse Locations</h1>
        <p className="mt-1 text-xs text-[#5B6573]">Maintain warehouse records used for product opening stock and stock adjustments.</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-[#16845B]">{notice}</p>}
      <form onSubmit={createWarehouse} className="grid gap-3 rounded-xl border border-[#D8E0EA] bg-white p-5 md:grid-cols-3">
        <label className="text-xs font-semibold text-[#5B6573]">Warehouse code
          <input required minLength={2} maxLength={32} value={code} onChange={(event) => setCode(event.target.value)} placeholder="ABH-01" className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 font-mono" />
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Warehouse name
          <input required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="Central Warehouse — Abha" className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <div className="flex items-end"><button disabled={saving} className="rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Create warehouse'}</button></div>
      </form>
      <section className="overflow-hidden rounded-xl border border-[#D8E0EA] bg-white">
        <div className="border-b border-[#D8E0EA] p-4 font-bold text-[#17365D]">Active warehouses</div>
        {loading ? <p className="p-6 text-sm text-[#5B6573]">Loading warehouses from API…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr><th className="p-3 text-start">Code</th><th className="p-3 text-start">Name</th><th className="p-3 text-start">Inventory items</th><th className="p-3 text-start">Status</th></tr></thead>
              <tbody className="divide-y divide-[#D8E0EA]">
                {warehouses.map((warehouse) => <tr key={warehouse.id}>
                  <td className="p-3 font-mono font-semibold">{warehouse.code}</td><td className="p-3">{warehouse.name}</td><td className="p-3">{warehouse._count?.inventories ?? 0}</td><td className="p-3 font-semibold text-[#16845B]">Active</td>
                </tr>)}
                {!warehouses.length && <tr><td colSpan={4} className="p-6 text-center text-[#5B6573]">No warehouse locations yet.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
