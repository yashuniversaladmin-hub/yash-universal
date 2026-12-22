import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

export default function CartScreen() {
  const router = useRouter();
  const { cart, lang } = useApp();
  const ar = lang === 'ar';
  const subtotal = cart.reduce((acc, i) => acc + i.priceSar * i.qty, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.canvas }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={styles.title}>{ar ? 'سلة التسوق' : 'CA-13 Shopping Cart'}</Text>
      {cart.map((i) => (
        <View key={i.id} style={styles.row}>
          <Text style={styles.name}>{ar ? i.nameAr : i.nameEn} × {i.qty}</Text>
          <Text style={styles.price}>{(i.priceSar * i.qty).toFixed(2)} SAR</Text>
        </View>
      ))}
      <View style={styles.summary}>
        <Text style={styles.total}>Subtotal: {subtotal.toFixed(2)} SAR</Text>
        <TouchableOpacity style={styles.btn} onPress={() => router.push('/flow/15-checkout')}>
          <Text style={styles.btnText}>{ar ? 'إتمام الطلب' : 'Proceed to Checkout'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  row: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  price: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  summary: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 16, gap: 12, marginTop: 8 },
  total: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  btn: { backgroundColor: COLORS.action, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
});
