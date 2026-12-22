import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function RiderScreenDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [done, setDone] = useState(false);

  const flowNext: Record<string, string> = {
    '02-login': '/screen/03-otp',
    '03-otp': '/home',
    '08-assignment': '/screen/09-order-detail',
    '09-order-detail': '/screen/10-pickup',
    '10-pickup': '/screen/11-navigation',
    '11-navigation': '/screen/13-delivery-otp',
    '13-delivery-otp': '/screen/14-pod',
    '14-pod': '/screen/15-completed',
    '15-completed': '/home',
  };

  const nextRoute = flowNext[id ?? ''];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F7F9FC' }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.badge}>RA-{id}</Text>
        <Text style={styles.offline}>RIDER API NOT CONNECTED • Actions are not persisted</Text>
        <Text style={styles.title}>
          {id === '12-customer'
            ? 'Customer Contact (Minimum Necessary Info)'
            : id === '18-cod'
            ? 'COD Reconciliation: 82.00 SAR Collected'
            : `Rider Screen: ${id}`}
        </Text>
        <Text style={styles.desc}>
          {id === '12-customer'
            ? 'Customer: Noura Al-Shehri • Masked Call Channel Enabled • District: Khamis Mushait.'
            : 'This rider screen is a specification preview; no delivery or tracking API is connected.'}
        </Text>

        {done && <Text style={styles.success}>Preview only — no server action was recorded.</Text>}

        <TouchableOpacity style={styles.btn} onPress={() => setDone(true)}>
          <Text style={styles.btnText}>Confirm Step Action</Text>
        </TouchableOpacity>

        {nextRoute && (
          <TouchableOpacity style={styles.nextBtn} onPress={() => router.push(nextRoute as never)}>
            <Text style={styles.btnText}>Continue Delivery Flow →</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 12, padding: 18, gap: 12 },
  badge: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
  offline: { fontSize: 11, fontWeight: '700', color: '#B7791F', backgroundColor: '#FFFBEB', borderRadius: 8, padding: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#17365D' },
  desc: { fontSize: 13, color: '#5B6573', lineHeight: 20 },
  success: { fontSize: 13, fontWeight: '700', color: '#16845B' },
  btn: { backgroundColor: '#16845B', padding: 14, borderRadius: 8, alignItems: 'center' },
  nextBtn: { backgroundColor: '#2563EB', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});
