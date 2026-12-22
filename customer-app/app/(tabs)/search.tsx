import { useState } from 'react';
import { View, Text, Image, TextInput, ScrollView, StyleSheet } from 'react-native';
import { COLORS, PRODUCTS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

export default function SearchScreen() {
  const { lang } = useApp();
  const ar = lang === 'ar';
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const filtered = PRODUCTS.filter((p) =>
    !query || [p.nameEn, p.nameAr, p.sku].some((value) => value.toLowerCase().includes(query))
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.canvas }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={ar ? 'ابحث عن منتج أو رمز SKU...' : 'Search products or SKU...'}
        accessibilityLabel={ar ? 'البحث عن المنتجات' : 'Search products'}
        style={styles.input}
      />
      {filtered.map((p) => (
        <View key={p.id} style={styles.row}>
          {p.imageUrl && <Image source={{ uri: p.imageUrl }} style={styles.productImage} />}
          <Text style={styles.name}>{ar ? p.nameAr : p.nameEn}</Text>
          <Text style={styles.price}>{p.priceSar.toFixed(2)} SAR</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, fontSize: 14 },
  row: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between' },
  productImage: { width: 40, height: 40, borderRadius: 6, marginRight: 10 },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  price: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
});
