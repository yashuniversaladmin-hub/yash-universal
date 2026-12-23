import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

const RIDER_SCREENS = [
  { id: '08-assignment', title: '08 New Assignment (YU-2026-8840 • Khamis Mushait)' },
  { id: '09-order-detail', title: '09 Order Detail (Pickup & Drop Ref)' },
  { id: '10-pickup', title: '10 Warehouse Pickup Handover' },
  { id: '11-navigation', title: '11 Navigation & Route' },
  { id: '12-customer', title: '12 Customer Detail (Minimum Contact Info)' },
  { id: '13-delivery-otp', title: '13 Delivery OTP Validation' },
  { id: '14-pod', title: '14 Proof of Delivery' },
  { id: '15-completed', title: '15 Order Completed & COD State' },
  { id: '16-history', title: '16 Job History' },
  { id: '17-attendance', title: '17 Shift Attendance (Clock In / Out)' },
  { id: '18-cod', title: '18 COD Cash Handover & Reconciliation' },
  { id: '04-profile', title: '04 Rider Profile' },
  { id: '05-documents', title: '05 ID, Driving & Vehicle Docs' },
  { id: '19-support', title: '19 Incident Support' },
  { id: '20-notifications', title: '20 Assignment & Shift Alerts' },
];

export default function RiderHome() {
  const router = useRouter();
  const [online, setOnline] = useState(true);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F7F9FC' }} contentContainerStyle={{ padding: 16, gap: 10 }}>
      <View style={styles.shiftCard}>
        <View>
          <Text style={styles.shiftTitle}>RA-06 Availability & Shift (Preview)</Text>
          <Text style={styles.shiftSub}>Rider API not connected • Local toggle only</Text>
        </View>
        <TouchableOpacity
          style={[styles.toggle, { backgroundColor: online ? '#16845B' : '#C43D3D' }]}
          onPress={() => setOnline(!online)}
        >
          <Text style={styles.toggleText}>{online ? 'ONLINE' : 'OFFLINE'}</Text>
        </TouchableOpacity>
      </View>

      {RIDER_SCREENS.map((s) => (
        <TouchableOpacity key={s.id} style={styles.row} onPress={() => router.push(`/screen/${s.id}`)}>
          <Text style={styles.rowText}>{s.title}</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shiftCard: { backgroundColor: '#17365D', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shiftTitle: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  shiftSub: { color: '#CBD5E1', fontSize: 12, marginTop: 2 },
  toggle: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  toggleText: { color: '#FFF', fontWeight: '800', fontSize: 12 },
  row: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between' },
  rowText: { fontSize: 13, fontWeight: '600', color: '#182230', flex: 1 },
  arrow: { color: '#2563EB', fontWeight: '700' },
});
