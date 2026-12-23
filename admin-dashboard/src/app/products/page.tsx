'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { apiAssetUrl, apiDelete, apiGet, apiPatch, apiPost, apiUpload, ApiError } from '@/lib/api';

type Translation = { locale: 'EN' | 'AR'; name: string; description?: string | null };
type Category = { id: string; slug: string; active: boolean; translations: Translation[] };
type Warehouse = { id: string; code: string; name: string };
type Product = {
  id: string;
  sku: string;
  barcode: string;
  unit: string;
  vatClass: 'STANDARD' | 'ZERO_RATED' | 'EXEMPT';
  active: boolean;
  imageUrl: string | null;
  translations: Translation[];
  category: Category;
  currentPrice: { amount: string } | null;
  inventories: Array<{ warehouse: Warehouse; onHand: number; reserved: number; damaged: number }>;
};
type ProductPage = { data: Product[]; total: number };
type WarehouseResponse = Warehouse[];
type FormFields = {
  sku: string;
  barcode: string;
  categoryId: string;
  unit: string;
  vatClass: Product['vatClass'];
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  price: string;
  openingQuantity: string;
  warehouseId: string;
};

const emptyForm: FormFields = {
  sku: '',
  barcode: '',
  categoryId: '',
  unit: '',
  vatClass: 'STANDARD',
  nameEn: '',
  nameAr: '',
  descriptionEn: '',
  descriptionAr: '',
  price: '',
  openingQuantity: '',
  warehouseId: '',
};

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : 'The API is unavailable. Check the backend connection.';
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') ?? '';
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [form, setForm] = useState<FormFields>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [query, setQuery] = useState(initialSearch);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const suffix = search ? `&search=${encodeURIComponent(search)}` : '';
      const [productResult, categoryResult, warehouseResult] = await Promise.all([
        apiGet<ProductPage>(`/products?page=1&limit=100${suffix}`),
        apiGet<Category[]>('/categories'),
        apiGet<WarehouseResponse>('/warehouses'),
      ]);
      setProducts(productResult.data);
      setCategories(categoryResult);
      setWarehouses(warehouseResult);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setQuery(initialSearch);
    void loadProducts(initialSearch);
  }, [initialSearch, loadProducts]);

  const setField = (name: keyof FormFields, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setImage(null);
  };

  const editProduct = (product: Product) => {
    setEditingId(product.id);
    setForm({
      sku: product.sku,
      barcode: product.barcode,
      categoryId: product.category.id,
      unit: product.unit,
      vatClass: product.vatClass,
      nameEn: product.translations.find((item) => item.locale === 'EN')?.name ?? '',
      nameAr: product.translations.find((item) => item.locale === 'AR')?.name ?? '',
      descriptionEn: product.translations.find((item) => item.locale === 'EN')?.description ?? '',
      descriptionAr: product.translations.find((item) => item.locale === 'AR')?.description ?? '',
      price: product.currentPrice?.amount ?? '',
      openingQuantity: '',
      warehouseId: '',
    });
    setImage(null);
    setNotice('');
  };

  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const translations = [
      { locale: 'EN', name: form.nameEn.trim(), description: form.descriptionEn.trim() || undefined },
      { locale: 'AR', name: form.nameAr.trim(), description: form.descriptionAr.trim() || undefined },
    ];
    const basePayload = {
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      categoryId: form.categoryId,
      unit: form.unit.trim(),
      vatClass: form.vatClass,
      translations,
    };
    const partialFailures: string[] = [];

    try {
      let productId: string;
      if (editingId) {
        await apiPatch(`/products/${editingId}`, basePayload);
        productId = editingId;
        const nextPrice = Number(form.price);
        const existingPrice = products.find((item) => item.id === editingId)?.currentPrice?.amount;
        if (form.price && (existingPrice === undefined || nextPrice !== Number(existingPrice))) {
          try {
            await apiPatch(`/products/${editingId}/price`, { amount: nextPrice });
          } catch (priceError) {
            partialFailures.push(`Price update failed: ${messageFrom(priceError)}`);
          }
        }
      } else {
        const openingQuantity = form.openingQuantity === '' ? undefined : Number(form.openingQuantity);
        const created = await apiPost<{ id: string }>('/products', {
          ...basePayload,
          price: { amount: Number(form.price) },
          ...(openingQuantity === undefined
            ? {}
            : { openingInventory: { warehouseId: form.warehouseId, quantity: openingQuantity } }),
        });
        productId = created.id;
      }
      if (image) {
        try {
          await apiUpload(`/products/${productId}/image`, image);
        } catch (imageError) {
          partialFailures.push(`Image upload failed: ${messageFrom(imageError)}`);
        }
      }
      setNotice(partialFailures.length
        ? `Product was saved, but ${partialFailures.join(' ')}`
        : editingId ? 'Product changes saved.' : 'Product created. It is inactive until explicitly activated.');
      resetForm();
      await loadProducts(query);
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  };

  const changeActivation = async (product: Product) => {
    setError('');
    setNotice('');
    try {
      await apiPatch(`/products/${product.id}/activation`, { active: !product.active });
      setNotice(`Product ${product.active ? 'deactivated' : 'activated'}.`);
      await loadProducts(query);
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  };

  const archiveProduct = async (product: Product) => {
    if (!window.confirm(`Archive ${product.sku}? Product history will be retained.`)) return;
    setError('');
    setNotice('');
    try {
      await apiDelete(`/products/${product.id}`);
      setNotice('Product archived; its history and inventory records were retained.');
      await loadProducts(query);
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  };

  const searchProducts = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadProducts(query);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[#2563EB]">AD-07</div>
          <h1 className="text-2xl font-bold text-[#17365D]">Product Management</h1>
          <p className="mt-1 text-xs text-[#5B6573]">Bilingual catalog, SKU, barcode, pricing, VAT and warehouse stock.</p>
        </div>
        <form onSubmit={searchProducts} className="flex gap-2">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search SKU, barcode or name" className="w-64 rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs" />
          <button className="rounded-lg border border-[#D8E0EA] bg-white px-3 py-2 text-xs font-semibold">Search</button>
        </form>
      </header>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-[#16845B]">{notice}</p>}

      <section className="rounded-xl border border-[#D8E0EA] bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#17365D]">{editingId ? 'Edit product' : 'Add product'}</h2>
            <p className="mt-1 text-xs text-[#5B6573]">New products start inactive; category, price and SKU are checked by the API.</p>
          </div>
          {editingId && <button type="button" onClick={resetForm} className="text-xs font-semibold text-[#2563EB]">Cancel edit</button>}
        </div>

        {categories.length === 0 && (
          <p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-[#B7791F]">
            Create an active category before adding products. <Link className="font-bold underline" href="/categories">Manage categories</Link>
          </p>
        )}

        <form onSubmit={saveProduct} className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <label className="text-xs font-semibold text-[#5B6573]">SKU
            <input required minLength={2} maxLength={64} value={form.sku} onChange={(event) => setField('sku', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 font-mono" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Barcode
            <input required minLength={4} maxLength={64} value={form.barcode} onChange={(event) => setField('barcode', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 font-mono" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Category
            <select required value={form.categoryId} onChange={(event) => setField('categoryId', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2">
              <option value="">Select category</option>
              {categories.filter((category) => category.active).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.translations.find((item) => item.locale === 'EN')?.name ?? category.slug}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">English product name
            <input required maxLength={200} value={form.nameEn} onChange={(event) => setField('nameEn', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Arabic product name
            <input required maxLength={200} dir="rtl" value={form.nameAr} onChange={(event) => setField('nameAr', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-right" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Unit
            <input required maxLength={40} placeholder="1 kg / 2 L Bottle" value={form.unit} onChange={(event) => setField('unit', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">English description
            <textarea maxLength={2000} value={form.descriptionEn} onChange={(event) => setField('descriptionEn', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Arabic description
            <textarea dir="rtl" maxLength={2000} value={form.descriptionAr} onChange={(event) => setField('descriptionAr', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-right" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">Price (SAR)
            <input required type="number" min="0" max="99999999.99" step="0.01" value={form.price} onChange={(event) => setField('price', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
          </label>
          <label className="text-xs font-semibold text-[#5B6573]">VAT classification
            <select value={form.vatClass} onChange={(event) => setField('vatClass', event.target.value as FormFields['vatClass'])} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2">
              <option value="STANDARD">Standard (15%)</option>
              <option value="ZERO_RATED">Zero rated</option>
              <option value="EXEMPT">Exempt</option>
            </select>
          </label>
          {!editingId && <>
            <label className="text-xs font-semibold text-[#5B6573]">Opening stock quantity (optional)
              <input type="number" min="0" max="100000000" step="1" value={form.openingQuantity} onChange={(event) => setField('openingQuantity', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
            </label>
            <label className="text-xs font-semibold text-[#5B6573]">Opening stock warehouse
              <select required={form.openingQuantity !== ''} value={form.warehouseId} onChange={(event) => setField('warehouseId', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2">
                <option value="">Select warehouse if entering stock</option>
                {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.code} — {warehouse.name}</option>)}
              </select>
            </label>
          </>}
          <label className="text-xs font-semibold text-[#5B6573]">Product image (JPEG / PNG / WebP, max 5 MB)
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImage(event.target.files?.[0] ?? null)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-xs" />
          </label>
          <div className="flex items-end">
            <button disabled={saving || categories.length === 0} className="w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              {saving ? 'Saving…' : editingId ? 'Save product changes' : 'Create product'}
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-[#D8E0EA] bg-white">
        <div className="flex items-center justify-between border-b border-[#D8E0EA] p-4">
          <h2 className="font-bold text-[#17365D]">Products <span className="text-xs font-normal text-[#5B6573]">({products.length} loaded)</span></h2>
          <button onClick={() => void loadProducts(query)} className="text-xs font-semibold text-[#2563EB]">Refresh</button>
        </div>
        {loading ? <p className="p-6 text-sm text-[#5B6573]">Loading products from API…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F7F9FC] text-[#5B6573]">
                <tr>
                  <th className="p-3 text-start">SKU / Barcode</th>
                  <th className="p-3 text-start">Product</th>
                  <th className="p-3 text-start">Category</th>
                  <th className="p-3 text-start">Price / VAT</th>
                  <th className="p-3 text-start">Stock</th>
                  <th className="p-3 text-start">State</th>
                  <th className="p-3 text-start">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8E0EA]">
                {products.map((product) => {
                  const english = product.translations.find((item) => item.locale === 'EN')?.name ?? '';
                  const arabic = product.translations.find((item) => item.locale === 'AR')?.name ?? '';
                  const available = product.inventories.reduce(
                    (total, entry) => total + Math.max(0, entry.onHand - entry.reserved - entry.damaged),
                    0,
                  );
                  const onHand = product.inventories.reduce((total, entry) => total + entry.onHand, 0);
                  return (
                    <tr key={product.id}>
                      <td className="p-3 font-mono">
                        <div className="font-semibold">{product.sku}</div>
                        <div className="text-[#5B6573]">{product.barcode}</div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {product.imageUrl && <img src={apiAssetUrl(product.imageUrl) ?? ''} alt="" className="h-9 w-9 rounded object-cover" />}
                          <div><div className="font-semibold">{english}</div><div dir="rtl" className="text-[#5B6573]">{arabic}</div></div>
                        </div>
                      </td>
                      <td className="p-3">{product.category.translations.find((item) => item.locale === 'EN')?.name ?? product.category.slug}</td>
                      <td className="p-3">{product.currentPrice?.amount ?? '—'} SAR<div className="text-[#5B6573]">{product.vatClass.replace('_', ' ')}</div></td>
                      <td className="p-3">{available} avail. <div className="text-[#5B6573]">{onHand} on hand · {product.unit}</div></td>
                      <td className="p-3"><span className={product.active ? 'font-bold text-[#16845B]' : 'font-bold text-[#B7791F]'}>{product.active ? 'Active' : 'Inactive'}</span></td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => editProduct(product)} className="rounded border border-[#D8E0EA] px-2 py-1 font-semibold">Edit</button>
                          <button onClick={() => void changeActivation(product)} className="rounded border border-[#D8E0EA] px-2 py-1 font-semibold">{product.active ? 'Deactivate' : 'Activate'}</button>
                          <button onClick={() => void archiveProduct(product)} className="rounded border border-[#D8E0EA] px-2 py-1 font-semibold text-[#C43D3D]">Archive</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!products.length && <tr><td colSpan={7} className="p-6 text-center text-[#5B6573]">No products in the database.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#5B6573]">Loading products…</div>}>
      <ProductsContent />
    </Suspense>
  );
}
