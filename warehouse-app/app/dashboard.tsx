import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { clearWarehouseToken, warehouseRequest } from '../src/warehouse-api';

const WH_SCREENS = [
  { id: '09-stock-overview', title: '09 Stock Overview (Live Inventory API)' },
  { id: 'membership', title: 'Membership Barcode Lookup (Live API)' },
  { id: '03-context', title: '03 Warehouse Context & Zones' },
  { id: '12-order-queue', title: '12 Order Queue (Preview)' },
  { id: '13-picking-list', title: '13 Picking List (Preview)' },
  { id: '06-scanner', title: '06 Barcode Scanner / Manual Fallback (Preview)' },
  { id: '14-item-verify', title: '14 Item Verification (Preview)' },
  { id: '15-out-of-stock', title: '15 Out-of-Stock Trigger (Preview)' },
  { id: '16-replacement', title: '16 Replacement Approval Wait (Preview)' },
  { id: '17-packing', title: '17 Packing Checklist (Preview)' },
  { id: '18-quality-check', title: '18 Quality Check (Preview)' },
  { id: '19-dispatch', title: '19 Dispatch Ready (Preview)' },
  { id: '20-handover', title: '20 Rider Handover Confirmation (Preview)' },
  { id: '04-purchase-orders', title: '04 Purchase Orders (Preview)' },
  { id: '05-goods-receiving', title: '05 Goods Receiving (Preview)' },
  { id: '07-product-verify', title: '07 Product Verification (Preview)' },
  { id: '08-batch-expiry', title: '08 Batch / Expiry FEFO (Preview)' },
  { id: '10-stock-adjust', title: '10 Stock Adjustment (Preview)' },
  { id: '11-low-stock', title: '11 Low Stock Alerts (Preview)' },
  { id: '21-stock-transfer', title: '21 Stock Transfer (Preview)' },
  { id: '22-damaged', title: '22 Damaged Goods Quarantine (Preview)' },
  { id: '23-stock-audit', title: '23 Stock Audit & Variance (Preview)' },
  { id: '24-notifications', title: '24 Order & Stock Alerts (Preview)' },
];

export default function WarehouseDashboard() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await warehouseRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Always clear local credentials even if server logout fails offline.
    } finally {
      await clearWarehouseToken();
      setSigningOut(false);
      router.replace('/');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F7F9FC' }} contentContainerStyle={{ padding: 16, gap: 10 }}>
      <View style={styles.summary}>
        <View style={styles.summaryText}>
          <Text style={styles.sumTitle}>Central Warehouse — Abha</Text>
          <Text style={styles.sumSub}>Live: Stock Overview & Membership Lookup • Other screens are previews</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} disabled={signingOut} onPress={() => void signOut()}>
          <Text style={styles.logoutText}>{signingOut ? '…' : 'Sign out'}</Text>
        </TouchableOpacity>
      </View>

      {WH_SCREENS.map((s) => (
        <TouchableOpacity key={s.id} style={styles.row} onPress={() => router.push(`/screen/${s.id}`)}>
          <Text style={styles.rowText}>{s.title}</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  summary: { backgroundColor: '#17365D', padding: 16, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  summaryText: { flex: 1 },
  sumTitle: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  sumSub: { color: '#CBD5E1', fontSize: 12, marginTop: 4 },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  logoutText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  row: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowText: { fontSize: 13, fontWeight: '600', color: '#182230', flex: 1 },
  arrow: { color: '#2563EB', fontWeight: '700' },
});
