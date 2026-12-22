import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, PRODUCTS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

export default function HomeScreen() {
  const router = useRouter();
  const { lang, zone, addToCart } = useApp();
  const ar = lang === 'ar';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.locationBanner} onPress={() => router.push('/flow/07-address')}>
        <Text style={styles.locationLabel}>{ar ? 'التوصيل إلى:' : 'Delivering to:'}</Text>
        <Text style={styles.locationValue}>{zone}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.alertBanner} onPress={() => router.push('/flow/19-replacement')}>
        <Text style={styles.alertText}>
          {ar ? '⚠️ تنبيه: منتج غير متوفر يتطلب موافقتك على البديل' : '⚠️ Action Required: Approve substitute for out-of-stock item'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>{ar ? 'المنتجات المتوفرة' : 'Daily Essentials (Own Stock)'}</Text>
      {PRODUCTS.map((p) => (
        <View key={p.id} style={styles.card}>
          {p.imageUrl && <Image source={{ uri: p.imageUrl }} style={styles.productImage} />}
          <View style={styles.cardInfo}>
            <Text style={styles.sku}>{p.sku}</Text>
            <Text style={styles.name}>{ar ? p.nameAr : p.nameEn}</Text>
            <Text style={styles.price}>{p.priceSar.toFixed(2)} SAR / {p.unit}</Text>
          </View>
          {p.stock === 0 ? (
            <TouchableOpacity style={styles.subBtn} onPress={() => router.push('/flow/19-replacement')}>
              <Text style={styles.subBtnText}>{ar ? 'بديل' : 'Substitute'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(p)}>
              <Text style={styles.addBtnText}>{ar ? 'أضف' : 'Add'}</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, gap: 12 },
  locationBanner: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 12 },
  locationLabel: { color: '#CBD5E1', fontSize: 11 },
  locationValue: { color: '#FFF', fontSize: 15, fontWeight: '700', marginTop: 2 },
  alertBanner: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: COLORS.warning, padding: 12, borderRadius: 12 },
  alertText: { color: COLORS.warning, fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginTop: 4 },
  card: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  productImage: { width: 52, height: 52, borderRadius: 8, marginRight: 12 },
  cardInfo: { flex: 1, paddingRight: 12 },
  sku: { fontSize: 10, color: COLORS.textSecondary },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginTop: 2 },
  price: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  addBtn: { backgroundColor: COLORS.action, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  subBtn: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: COLORS.warning, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  subBtnText: { color: COLORS.warning, fontWeight: '700', fontSize: 12 },
});
