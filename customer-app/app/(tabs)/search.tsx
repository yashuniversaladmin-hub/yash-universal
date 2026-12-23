import { useEffect, useState } from 'react';
import { View, Text, Image, TextInput, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';
import { customerGet, resolveCustomerMediaUrl } from '../../src/customer-api';

type CatalogProduct = {
  id: string;
  sku: string;
  imageUrl: string | null;
  translations: Array<{ locale: 'EN' | 'AR'; name: string }>;
  price: { amount: string; currency: string };
  stockQty: number;
};

export default function SearchScreen() {
  const { lang, addToCart } = useApp();
  const router = useRouter();
  const params = useLocalSearchParams<{ categoryId?: string; categoryName?: string }>();
  const ar = lang === 'ar';
  const [q, setQ] = useState('');
  const [results, setResults] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const qs = new URLSearchParams();
      if (q.trim()) qs.set('search', q.trim());
      if (params.categoryId) qs.set('categoryId', params.categoryId);
      const query = qs.toString() ? `?${qs.toString()}` : '';
      setLoading(true);
      setError('');
      customerGet<CatalogProduct[]>(`/catalog/products${query}`)
        .then((data) => {
          if (active) setResults(data.slice(0, 50));
        })
        .catch((reason: unknown) => {
          if (active) setError(reason instanceof Error ? reason.message : 'Unable to search products.');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, params.categoryId]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={ar ? 'ابحث عن منتج أو رمز SKU...' : 'Search products or SKU...'}
        accessibilityLabel={ar ? 'البحث عن المنتجات' : 'Search products'}
        style={styles.input}
      />
      {params.categoryId ? (
        <View style={styles.filterBanner}>
          <Text style={styles.filterText}>
            {ar ? `القسم: ${params.categoryName ?? ''}` : `Category: ${params.categoryName ?? ''}`}
          </Text>
          <TouchableOpacity onPress={() => router.setParams({ categoryId: undefined, categoryName: undefined })}>
            <Text style={styles.clearText}>{ar ? 'إلغاء' : 'Clear'}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {loading ? <ActivityIndicator color={COLORS.action} /> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {!loading && !error && results.length === 0 ? (
        <Text style={styles.emptyText}>{ar ? 'لا توجد نتائج مطابقة.' : 'No matching products found.'}</Text>
      ) : null}
      {results.map((p) => {
        const nameEn = p.translations.find((t) => t.locale === 'EN')?.name ?? p.sku;
        const nameAr = p.translations.find((t) => t.locale === 'AR')?.name ?? p.sku;
        const priceSar = Number(p.price.amount);
        const mediaUrl = resolveCustomerMediaUrl(p.imageUrl);
        return (
          <View key={p.id} style={styles.row}>
            {mediaUrl ? <Image source={{ uri: mediaUrl }} style={styles.productImage} /> : null}
            <View style={styles.rowInfo}>
              <Text style={styles.name}>{ar ? nameAr : nameEn}</Text>
              <Text style={styles.price}>{priceSar.toFixed(2)} SAR</Text>
            </View>
            {p.stockQty > 0 ? (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => addToCart({ id: p.id, sku: p.sku, nameEn, nameAr, priceSar, stockQty: p.stockQty })}
              >
                <Text style={styles.addBtnText}>{ar ? 'أضف' : 'Add'}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.outText}>{ar ? 'نفد' : 'Out'}</Text>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, gap: 12 },
  input: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, fontSize: 14, color: COLORS.text },
  filterBanner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  clearText: { fontSize: 12, fontWeight: '700', color: COLORS.action },
  errorText: { fontSize: 13, color: COLORS.danger },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  row: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  productImage: { width: 42, height: 42, borderRadius: 6 },
  rowInfo: { flex: 1, gap: 2 },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  price: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  addBtn: { backgroundColor: COLORS.action, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  outText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
});
