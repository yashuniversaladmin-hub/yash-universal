'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { apiGet, apiPost, ApiError } from '@/lib/api';

type Translation = { locale: 'EN' | 'AR'; name: string };
type Product = { id: string; sku: string; translations: Translation[]; unit: string };
type Warehouse = { id: string; code: string; name: string };
type Inventory = {
  id: string;
  onHand: number;
  reserved: number;
  damaged: number;
  product: Product;
  warehouse: Warehouse;
};
type InventoryMovement = {
  id: string;
  type: string;
  quantity: number;
  beforeQty: number;
  afterQty: number;
  reason: string;
  createdAt: string;
  inventory: { product: Product; warehouse: Warehouse };
};
type ProductPage = { data: Product[] };

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : 'The API is unavailable. Check the backend connection.';
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [productId, setProductId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [quantityDelta, setQuantityDelta] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [stock, productPage, locationList, history] = await Promise.all([
        apiGet<Inventory[]>('/inventory'),
        apiGet<ProductPage>('/products?limit=100'),
        apiGet<Warehouse[]>('/warehouses'),
        apiGet<InventoryMovement[]>('/inventory/movements?limit=50'),
      ]);
      setInventory(stock);
      setProducts(productPage.data);
      setWarehouses(locationList);
      setMovements(history);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submitAdjustment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await apiPost('/inventory/adjustments', {
        productId,
        warehouseId,
        quantityDelta: Number(quantityDelta),
        reason: reason.trim(),
      });
      setNotice('Stock adjustment recorded and added to the audit trail.');
      setQuantityDelta('');
      setReason('');
      await load();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#2563EB]">AD-11</div>
          <h1 className="text-2xl font-bold text-[#17365D]">Warehouse Inventory</h1>
          <p className="mt-1 text-xs text-[#5B6573]">On-hand, reserved, damaged and audited stock movements.</p>
        </div>
        <Link href="/warehouse" className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs font-semibold">Manage warehouses</Link>
      </header>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-[#16845B]">{notice}</p>}

      <form onSubmit={submitAdjustment} className="grid gap-3 rounded-xl border border-[#D8E0EA] bg-white p-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="xl:col-span-4">
          <h2 className="font-bold text-[#17365D]">Record stock adjustment</h2>
          <p className="mt-1 text-xs text-[#5B6573]">A reason is required; stock cannot be adjusted below reserved and damaged quantities.</p>
        </div>
        <label className="text-xs font-semibold text-[#5B6573]">Product
          <select required value={productId} onChange={(event) => setProductId(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2">
            <option value="">Select product</option>
            {products.map((product) => <option key={product.id} value={product.id}>{product.sku} — {product.translations.find((item) => item.locale === 'EN')?.name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Warehouse
          <select required value={warehouseId} onChange={(event) => setWarehouseId(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2">
            <option value="">Select warehouse</option>
            {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.code} — {warehouse.name}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Quantity change (+ / −)
          <input required type="number" step="1" min="-100000000" max="100000000" value={quantityDelta} onChange={(event) => setQuantityDelta(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Reason
          <input required minLength={5} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <button disabled={saving || !products.length || !warehouses.length} className="rounded-lg bg-[#16845B] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : 'Confirm audited adjustment'}</button>
      </form>

      <section className="overflow-hidden rounded-xl border border-[#D8E0EA] bg-white">
        <div className="border-b border-[#D8E0EA] p-4 font-bold text-[#17365D]">Stock by warehouse</div>
        {loading ? <p className="p-6 text-sm text-[#5B6573]">Loading inventory from API…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>
                <th className="p-3 text-start">SKU</th><th className="p-3 text-start">Product</th><th className="p-3 text-start">Warehouse</th><th className="p-3 text-start">On hand</th><th className="p-3 text-start">Reserved</th><th className="p-3 text-start">Available</th><th className="p-3 text-start">Damaged</th>
              </tr></thead>
              <tbody className="divide-y divide-[#D8E0EA]">
                {inventory.map((entry) => {
                  const available = entry.onHand - entry.reserved - entry.damaged;
                  return <tr key={entry.id}>
                    <td className="p-3 font-mono font-semibold">{entry.product.sku}</td>
                    <td className="p-3">{entry.product.translations.find((item) => item.locale === 'EN')?.name}</td>
                    <td className="p-3">{entry.warehouse.code} — {entry.warehouse.name}</td>
                    <td className="p-3">{entry.onHand} {entry.product.unit}</td>
                    <td className="p-3">{entry.reserved}</td>
                    <td className={`p-3 font-bold ${available <= 0 ? 'text-[#C43D3D]' : available <= 6 ? 'text-[#B7791F]' : 'text-[#16845B]'}`}>{available}</td>
                    <td className="p-3">{entry.damaged}</td>
                  </tr>;
                })}
                {!inventory.length && <tr><td colSpan={7} className="p-6 text-center text-[#5B6573]">No inventory records yet. Opening stock is recorded when a product is created.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-[#D8E0EA] bg-white">
        <div className="border-b border-[#D8E0EA] p-4 font-bold text-[#17365D]">Recent stock movement history</div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>
              <th className="p-3 text-start">Time</th><th className="p-3 text-start">SKU</th><th className="p-3 text-start">Warehouse</th><th className="p-3 text-start">Movement</th><th className="p-3 text-start">Before → After</th><th className="p-3 text-start">Reason</th>
            </tr></thead>
            <tbody className="divide-y divide-[#D8E0EA]">
              {movements.map((movement) => <tr key={movement.id}>
                <td className="p-3">{new Date(movement.createdAt).toLocaleString()}</td>
                <td className="p-3 font-mono">{movement.inventory.product.sku}</td>
                <td className="p-3">{movement.inventory.warehouse.code}</td>
                <td className="p-3">{movement.type} ({movement.quantity > 0 ? '+' : ''}{movement.quantity})</td>
                <td className="p-3">{movement.beforeQty} → {movement.afterQty}</td>
                <td className="p-3">{movement.reason}</td>
              </tr>)}
              {!movements.length && <tr><td colSpan={6} className="p-6 text-center text-[#5B6573]">No inventory movements recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
