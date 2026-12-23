'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { apiGet, apiPatch, apiPost, apiDelete, ApiError } from '@/lib/api';

type Translation = { locale: 'EN' | 'AR'; name: string };
type Category = {
  id: string;
  slug: string;
  active: boolean;
  sortOrder: number;
  parentId: string | null;
  translations: Translation[];
  _count?: { products: number; children: number };
};
type CategoryForm = { slug: string; nameEn: string; nameAr: string; sortOrder: string; parentId: string };
const initialForm: CategoryForm = { slug: '', nameEn: '', nameAr: '', sortOrder: '0', parentId: '' };

function messageFrom(error: unknown) {
  return error instanceof ApiError ? error.message : 'The API is unavailable. Check the backend connection.';
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryForm>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCategories(await apiGet<Category[]>('/categories'));
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const setField = (name: keyof CategoryForm, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const edit = (category: Category) => {
    setEditingId(category.id);
    setForm({
      slug: category.slug,
      nameEn: category.translations.find((item) => item.locale === 'EN')?.name ?? '',
      nameAr: category.translations.find((item) => item.locale === 'AR')?.name ?? '',
      sortOrder: String(category.sortOrder),
      parentId: category.parentId ?? '',
    });
    setNotice('');
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    const data = {
      slug: form.slug.trim().toLowerCase(),
      sortOrder: Number(form.sortOrder),
      ...(form.parentId ? { parentId: form.parentId } : editingId ? { parentId: null } : {}),
      translations: [
        { locale: 'EN', name: form.nameEn.trim() },
        { locale: 'AR', name: form.nameAr.trim() },
      ],
    };
    try {
      if (editingId) {
        await apiPatch(`/categories/${editingId}`, data);
        setNotice('Category updated.');
      } else {
        await apiPost('/categories', data);
        setNotice('Category created.');
      }
      setForm(initialForm);
      setEditingId(null);
      await load();
    } catch (requestError) {
      setError(messageFrom(requestError));
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (category: Category) => {
    setError('');
    setNotice('');
    try {
      await apiDelete(`/categories/${category.id}`);
      setNotice('Category deactivated; existing product records were kept.');
      await load();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  };

  const activate = async (category: Category) => {
    setError('');
    setNotice('');
    try {
      await apiPatch(`/categories/${category.id}/activation`, { active: true });
      setNotice('Category activated.');
      await load();
    } catch (requestError) {
      setError(messageFrom(requestError));
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <div className="text-xs font-mono text-[#2563EB]">AD-08</div>
        <h1 className="text-2xl font-bold text-[#17365D]">Category Management</h1>
        <p className="mt-1 text-xs text-[#5B6573]">Manage active catalog categories with required English and Arabic names.</p>
      </header>

      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#C43D3D]">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-[#16845B]">{notice}</p>}

      <form onSubmit={save} className="grid gap-3 rounded-xl border border-[#D8E0EA] bg-white p-5 md:grid-cols-2 xl:grid-cols-3">
        <h2 className="font-bold text-[#17365D] md:col-span-2 xl:col-span-3">{editingId ? 'Edit category' : 'Add category'}</h2>
        <label className="text-xs font-semibold text-[#5B6573]">Category slug
          <input required minLength={2} maxLength={120} value={form.slug} onChange={(event) => setField('slug', event.target.value)} placeholder="dairy-eggs" className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Name in English
          <input required maxLength={120} value={form.nameEn} onChange={(event) => setField('nameEn', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Name in Arabic
          <input required maxLength={120} dir="rtl" value={form.nameAr} onChange={(event) => setField('nameAr', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2 text-right" />
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Display order
          <input type="number" min="0" max="2147483647" value={form.sortOrder} onChange={(event) => setField('sortOrder', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] px-3 py-2" />
        </label>
        <label className="text-xs font-semibold text-[#5B6573]">Parent category (optional)
          <select value={form.parentId} onChange={(event) => setField('parentId', event.target.value)} className="mt-1 block w-full rounded-lg border border-[#D8E0EA] bg-white px-3 py-2">
            <option value="">No parent</option>
            {categories.filter((category) => category.active && category.id !== editingId).map((category) => (
              <option key={category.id} value={category.id}>{category.translations.find((item) => item.locale === 'EN')?.name ?? category.slug}</option>
            ))}
          </select>
        </label>
        <div className="flex items-end gap-2">
          <button disabled={saving} className="rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Saving…' : editingId ? 'Save changes' : 'Create category'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(initialForm); }} className="rounded-lg border border-[#D8E0EA] px-4 py-2.5 text-sm">Cancel</button>}
        </div>
      </form>

      <section className="overflow-hidden rounded-xl border border-[#D8E0EA] bg-white">
        <div className="border-b border-[#D8E0EA] p-4 font-bold text-[#17365D]">Categories</div>
        {loading ? <p className="p-6 text-sm text-[#5B6573]">Loading categories from API…</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#F7F9FC] text-[#5B6573]"><tr>
                <th className="p-3 text-start">Order</th><th className="p-3 text-start">Slug</th><th className="p-3 text-start">English</th><th className="p-3 text-start">Arabic</th><th className="p-3 text-start">Products</th><th className="p-3 text-start">Status</th><th className="p-3 text-start">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-[#D8E0EA]">
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="p-3">{category.sortOrder}</td>
                    <td className="p-3 font-mono">{category.slug}</td>
                    <td className="p-3">{category.translations.find((item) => item.locale === 'EN')?.name}</td>
                    <td dir="rtl" className="p-3 text-right">{category.translations.find((item) => item.locale === 'AR')?.name}</td>
                    <td className="p-3">{category._count?.products ?? 0}</td>
                    <td className={category.active ? 'p-3 font-bold text-[#16845B]' : 'p-3 font-bold text-[#B7791F]'}>{category.active ? 'Active' : 'Inactive'}</td>
                    <td className="p-3"><div className="flex gap-2">
                      <button onClick={() => edit(category)} className="rounded border border-[#D8E0EA] px-2 py-1 font-semibold">Edit</button>
                      {category.active
                        ? <button onClick={() => void deactivate(category)} className="rounded border border-[#D8E0EA] px-2 py-1 font-semibold text-[#C43D3D]">Deactivate</button>
                        : <button onClick={() => void activate(category)} className="rounded border border-[#D8E0EA] px-2 py-1 font-semibold text-[#16845B]">Activate</button>}
                    </div></td>
                  </tr>
                ))}
                {!categories.length && <tr><td colSpan={7} className="p-6 text-center text-[#5B6573]">No categories in the database.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
