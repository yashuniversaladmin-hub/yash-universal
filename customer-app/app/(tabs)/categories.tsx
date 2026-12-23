import { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';
import { customerGet } from '../../src/customer-api';

type PublicCategory = {
  id: string;
  slug: string;
  translations: Array<{ locale: 'EN' | 'AR'; name: string }>;
  _count: { products: number };
};

export default function CategoriesScreen() {
  const router = useRouter();
  const { lang } = useApp();
  const ar = lang === 'ar';
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCategories(await customerGet<PublicCategory[]>('/catalog/categories'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{ar ? 'الأقسام' : 'Categories'}</Text>
      {loading ? <ActivityIndicator color={COLORS.action} /> : null}
      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => void load()}>
            <Text style={styles.retryText}>{ar ? 'إعادة المحاولة' : 'Retry'}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {categories.map((c) => {
        const label = c.translations.find((t) => t.locale === (ar ? 'AR' : 'EN'))?.name ?? c.slug;
        return (
          <TouchableOpacity
            key={c.id}
            style={styles.tile}
            onPress={() => router.push({ pathname: '/(tabs)/search', params: { categoryId: c.id, categoryName: label } })}
          >
            <View>
              <Text style={styles.tileText}>{label}</Text>
              <Text style={styles.countText}>{c._count.products} {ar ? 'منتج' : 'items'}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, gap: 10 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  errorCard: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: COLORS.danger, borderRadius: 12, padding: 14, gap: 8 },
  errorText: { color: COLORS.danger, fontSize: 13 },
  retryBtn: { alignSelf: 'flex-start', backgroundColor: COLORS.action, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  retryText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  tile: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tileText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  countText: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  arrow: { color: COLORS.action, fontWeight: '700' },
});
