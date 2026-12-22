import { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { customerGet, customerPost } from './customer-api';
import { COLORS } from './theme';

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  total: string;
  currency: string;
  createdAt: string;
  items: Array<{ sku: string; productName: string; quantity: number }>;
};

export function CustomerOrdersSection() {
  const { customer, lang } = useApp();
  const ar = lang === 'ar';
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [canceling, setCanceling] = useState('');

  const loadOrders = useCallback(async () => {
    if (!customer) return;
    setError('');
    try {
      setOrders(await customerGet<Order[]>('/orders'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load orders.');
    }
  }, [customer]);

  useEffect(() => { void loadOrders(); }, [loadOrders, refresh]);

  const cancel = async (id: string) => {
    setCanceling(id);
    setError('');
    try {
      await customerPost(`/orders/${id}/cancel`, {});
      setRefresh((value) => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to cancel order.');
    } finally {
      setCanceling('');
    }
  };

  if (!customer) {
    return <View style={styles.card}><Text style={styles.title}>{ar ? 'سجّل الدخول لمشاهدة الطلبات.' : 'Sign in to view your orders.'}</Text></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{ar ? 'سجل الطلبات' : 'Order history'}</Text>
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      {orders.map((order) => (
        <View key={order.id} style={styles.card}>
          <Text style={styles.sectionTitle}>{order.orderNumber}</Text>
          <Text style={styles.body}>{new Date(order.createdAt).toLocaleDateString()} • {Number(order.total).toFixed(2)} {order.currency}</Text>
          <Text style={styles.body}>{order.status} • Payment: {order.paymentStatus}</Text>
          {order.items.map((item) => <Text key={`${order.id}-${item.sku}`} style={styles.small}>{item.quantity} × {item.productName} ({item.sku})</Text>)}
          {(order.status === 'PENDING' || order.status === 'CONFIRMED') && order.paymentStatus !== 'PAID' ? (
            <TouchableOpacity disabled={canceling === order.id} style={styles.cancel} onPress={() => void cancel(order.id)}>
              <Text style={styles.cancelText}>{canceling === order.id ? '…' : (ar ? 'إلغاء الطلب' : 'Cancel order')}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ))}
      {orders.length === 0 && !error ? <Text style={styles.body}>{ar ? 'لا توجد طلبات بعد.' : 'No orders yet.'}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  card: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, gap: 6 },
  title: { color: COLORS.primary, fontSize: 18, fontWeight: '700' },
  sectionTitle: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  body: { color: COLORS.textSecondary, fontSize: 12 },
  small: { color: COLORS.textSecondary, fontSize: 11 },
  error: { color: COLORS.danger, fontSize: 12 },
  cancel: { alignSelf: 'flex-start', borderWidth: 1, borderColor: COLORS.danger, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6, marginTop: 4 },
  cancelText: { color: COLORS.danger, fontSize: 12, fontWeight: '600' },
});
