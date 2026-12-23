import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

export default function CartScreen() {
  const router = useRouter();
  const { lang, cart, updateCartQty, removeFromCart } = useApp();
  const ar = lang === 'ar';
  const subtotal = cart.reduce((acc, i) => acc + i.priceSar * i.qty, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.canvas }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={styles.title}>{ar ? 'سلة التسوق' : 'Shopping Cart'}</Text>
      {cart.length === 0 ? (
        <View style={styles.summary}>
          <Text style={styles.emptyText}>{ar ? 'سلة التسوق فارغة.' : 'Your cart is empty.'}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => router.push('/(tabs)/home')}>
            <Text style={styles.btnText}>{ar ? 'تصفح المنتجات' : 'Browse Products'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {cart.map((i) => (
            <View key={i.id} style={styles.row}>
              <View style={styles.itemInfo}>
                <Text style={styles.name}>{ar ? i.nameAr : i.nameEn}</Text>
                <Text style={styles.unitPrice}>{i.priceSar.toFixed(2)} SAR</Text>
                <View style={styles.controls}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateCartQty(i.id, i.qty - 1)}
                    accessibilityLabel={ar ? 'تقليل الكمية' : 'Decrease quantity'}
                  >
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{i.qty}</Text>
                  <TouchableOpacity
                    style={[
                      styles.qtyBtn,
                      i.stockQty !== undefined && i.qty >= i.stockQty && styles.disabled,
                    ]}
                    disabled={i.stockQty !== undefined && i.qty >= i.stockQty}
                    onPress={() => updateCartQty(i.id, i.qty + 1)}
                    accessibilityLabel={ar ? 'زيادة الكمية' : 'Increase quantity'}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => removeFromCart(i.id)}>
                    <Text style={styles.removeText}>{ar ? 'حذف' : 'Remove'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.price}>{(i.priceSar * i.qty).toFixed(2)} SAR</Text>
            </View>
          ))}
          <View style={styles.summary}>
            <Text style={styles.total}>
              {ar ? `المجموع الفرعي التقديري: ${subtotal.toFixed(2)} SAR` : `Estimated Subtotal: ${subtotal.toFixed(2)} SAR`}
            </Text>
            <TouchableOpacity style={styles.btn} onPress={() => router.push('/flow/15-checkout')}>
              <Text style={styles.btnText}>{ar ? 'إتمام الطلب' : 'Proceed to Checkout'}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  row: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  itemInfo: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  unitPrice: { fontSize: 12, color: COLORS.textSecondary },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  qtyBtn: { width: 30, height: 30, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.canvas },
  qtyBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  qtyText: { fontSize: 14, fontWeight: '700', minWidth: 18, textAlign: 'center', color: COLORS.text },
  disabled: { opacity: 0.4 },
  removeText: { fontSize: 12, fontWeight: '600', color: COLORS.danger, marginLeft: 6 },
  price: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  summary: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 16, gap: 12, marginTop: 8 },
  total: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  btn: { backgroundColor: COLORS.action, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
});
