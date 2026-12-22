import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

const CATS = [
  { en: 'Dairy & Eggs', ar: 'الألبان والبيض' },
  { en: 'Bakery', ar: 'المخبوزات' },
  { en: 'Fruits & Vegetables', ar: 'الفواكه والخضروات' },
  { en: 'Pantry & Honey', ar: 'المؤونة والعسل' },
  { en: 'Beverages', ar: 'المشروبات' },
  { en: 'Daily Essentials', ar: 'الاحتياجات اليومية' },
  { en: 'Electronics', ar: 'الإلكترونيات' },
  { en: 'Fashion', ar: 'الأزياء' },
  { en: 'Dates & Groceries', ar: 'التمور والبقالة' },
];

export default function CategoriesScreen() {
  const router = useRouter();
  const { lang } = useApp();
  const ar = lang === 'ar';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.canvas }} contentContainerStyle={{ padding: 16, gap: 10 }}>
      <Text style={styles.title}>{ar ? 'الأقسام' : 'CA-09 Categories'}</Text>
      {CATS.map((c) => (
        <TouchableOpacity key={c.en} style={styles.tile} onPress={() => router.push('/flow/12-product-detail')}>
          <Text style={styles.tileText}>{ar ? c.ar : c.en}</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  tile: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between' },
  tileText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  arrow: { color: COLORS.action, fontWeight: '700' },
});
