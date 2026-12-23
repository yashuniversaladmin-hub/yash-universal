import { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';
import { customerGet, resolveCustomerMediaUrl } from '../../src/customer-api';

type CatalogTranslation = { locale: 'EN' | 'AR'; name: string };
type CatalogProduct = {
  id: string;
  sku: string;
  unit: string;
  imageUrl: string | null;
  translations: CatalogTranslation[];
  price: { amount: string; currency: string };
  stockQty: number;
};

export default function HomeScreen() {
  const router = useRouter();
  const { lang, zone, addToCart } = useApp();
  const ar = lang === 'ar';
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await customerGet<CatalogProduct[]>('/catalog/products');
      setProducts(data.slice(0, 20));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.locationBanner} onPress={() => router.push('/flow/07-address')}>
        <Text style={styles.locationLabel}>{ar ? 'التوصيل إلى:' : 'Delivering to:'}</Text>
        <Text style={styles.locationValue}>{zone}</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>{ar ? 'المنتجات المتوفرة' : 'Daily Essentials (Live Catalog)'}</Text>
      {loading ? <ActivityIndicator color={COLORS.action} /> : null}
      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => void loadProducts()}>
            <Text style={styles.addBtnText}>{ar ? 'إعادة المحاولة' : 'Retry'}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {!loading && !error && products.length === 0 ? (
        <Text style={styles.emptyText}>{ar ? 'لا توجد منتجات متاحة حالياً.' : 'No active products available yet.'}</Text>
      ) : null}
      {products.map((p) => {
        const nameEn = p.translations.find((t) => t.locale === 'EN')?.name ?? p.sku;
        const nameAr = p.translations.find((t) => t.locale === 'AR')?.name ?? p.sku;
        const priceSar = Number(p.price.amount);
        const mediaUrl = resolveCustomerMediaUrl(p.imageUrl);
        return (
          <View key={p.id} style={styles.card}>
            {mediaUrl ? <Image source={{ uri: mediaUrl }} style={styles.productImage} /> : null}
            <View style={styles.cardInfo}>
              <Text style={styles.sku}>{p.sku}</Text>
              <Text style={styles.name}>{ar ? nameAr : nameEn}</Text>
              <Text style={styles.price}>{priceSar.toFixed(2)} SAR / {p.unit}</Text>
              <Text style={styles.stockText}>
                {p.stockQty === 0
                  ? (ar ? 'غير متوفر' : 'Out of stock')
                  : (ar ? `المتاح: ${p.stockQty}` : `In stock: ${p.stockQty}`)}
              </Text>
            </View>
            {p.stockQty === 0 ? (
              <TouchableOpacity style={styles.subBtn} onPress={() => router.push('/flow/19-replacement')}>
                <Text style={styles.subBtnText}>{ar ? 'بديل' : 'Preview'}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => addToCart({ id: p.id, sku: p.sku, nameEn, nameAr, priceSar, stockQty: p.stockQty })}
              >
                <Text style={styles.addBtnText}>{ar ? 'أضف' : 'Add'}</Text>
              </TouchableOpacity>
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
  locationBanner: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 12 },
  locationLabel: { color: '#CBD5E1', fontSize: 11 },
  locationValue: { color: '#FFF', fontSize: 15, fontWeight: '700', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  errorCard: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: COLORS.danger, borderRadius: 12, padding: 14, gap: 10 },
  errorText: { color: COLORS.danger, fontSize: 13 },
  retryBtn: { alignSelf: 'flex-start', backgroundColor: COLORS.action, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  emptyText: { color: COLORS.textSecondary, fontSize: 13 },
  card: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  productImage: { width: 52, height: 52, borderRadius: 8, marginRight: 12 },
  cardInfo: { flex: 1, paddingRight: 12 },
  sku: { fontSize: 10, color: COLORS.textSecondary },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  price: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  stockText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  addBtn: { backgroundColor: COLORS.action, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  subBtn: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: COLORS.warning, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  subBtnText: { color: COLORS.warning, fontWeight: '700', fontSize: 12 },
});
