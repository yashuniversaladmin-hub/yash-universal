import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

const WH_SCREENS = [
  { id: '03-context', title: '03 Warehouse Context & Zones' },
  { id: '12-order-queue', title: '12 Order Queue (By Priority / Promised Time)' },
  { id: '13-picking-list', title: '13 Picking List (Pick Path, Bin, SKU)' },
  { id: '06-scanner', title: '06 Barcode Scanner / Manual Fallback' },
  { id: '14-item-verify', title: '14 Item Verification (Block Wrong SKU)' },
  { id: '15-out-of-stock', title: '15 Out-of-Stock Trigger' },
  { id: '16-replacement', title: '16 Replacement (Wait for Customer Approval)' },
  { id: '17-packing', title: '17 Packing Checklist' },
  { id: '18-quality-check', title: '18 Quality Check (Pass / Fail)' },
  { id: '19-dispatch', title: '19 Dispatch Ready (Sealed & Assigned)' },
  { id: '20-handover', title: '20 Rider Handover Confirmation' },
  { id: 'membership', title: 'Membership Barcode Lookup' },
  { id: '04-purchase-orders', title: '04 Purchase Orders' },
  { id: '05-goods-receiving', title: '05 Goods Receiving' },
  { id: '07-product-verify', title: '07 Product Verification' },
  { id: '08-batch-expiry', title: '08 Batch / Expiry (FEFO)' },
  { id: '09-stock-overview', title: '09 Stock Overview' },
  { id: '10-stock-adjust', title: '10 Stock Adjustment (Supervisor Approval)' },
  { id: '11-low-stock', title: '11 Low Stock Alerts' },
  { id: '21-stock-transfer', title: '21 Stock Transfer' },
  { id: '22-damaged', title: '22 Damaged Goods Quarantine' },
  { id: '23-stock-audit', title: '23 Stock Audit & Variance' },
  { id: '24-notifications', title: '24 Order & Stock Alerts' },
];

export default function WarehouseDashboard() {
  const router = useRouter();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F7F9FC' }} contentContainerStyle={{ padding: 16, gap: 10 }}>
      <View style={styles.summary}>
        <Text style={styles.sumTitle}>Central Warehouse — Abha</Text>
        <Text style={styles.sumSub}>Pick Queue: 4 Orders • PO Receiving: 2 • Exceptions: 1 Out-of-Stock</Text>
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
  summary: { backgroundColor: '#17365D', padding: 16, borderRadius: 12 },
  sumTitle: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  sumSub: { color: '#CBD5E1', fontSize: 12, marginTop: 4 },
  row: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between' },
  rowText: { fontSize: 13, fontWeight: '600', color: '#182230', flex: 1 },
  arrow: { color: '#2563EB', fontWeight: '700' },
});
