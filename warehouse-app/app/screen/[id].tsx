import { useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SAMPLE_PRODUCTS } from '../../../design-system/sample-data';

export default function WarehouseScreenDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [verified, setVerified] = useState(false);
  const [productQuery, setProductQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const query = productQuery.trim().toLowerCase();
    if (!query) return SAMPLE_PRODUCTS;

    return SAMPLE_PRODUCTS.filter((product) =>
      [product.sku, product.barcode, product.nameEn, product.nameAr, product.binLocation ?? '']
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [productQuery]);

  const flowNext: Record<string, string> = {
    '12-order-queue': '/screen/13-picking-list',
    '13-picking-list': '/screen/06-scanner',
    '06-scanner': '/screen/14-item-verify',
    '14-item-verify': '/screen/17-packing',
    '15-out-of-stock': '/screen/16-replacement',
    '17-packing': '/screen/18-quality-check',
    '18-quality-check': '/screen/19-dispatch',
    '19-dispatch': '/screen/20-handover',
    '20-handover': '/dashboard',
  };

  const nextRoute = flowNext[id ?? ''];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F7F9FC' }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <Text style={styles.badge}>WH-{id}</Text>
        <Text style={styles.offline}>OFFLINE QUEUE: 3 ACTIONS • Permission: Picker / Read-only fallback</Text>
        <Text style={styles.title}>Warehouse Operation: {id}</Text>
        {id === '09-stock-overview' && (
          <View style={styles.stockSection}>
            <TextInput
              value={productQuery}
              onChangeText={setProductQuery}
              placeholder="Search SKU, barcode, product or bin"
              placeholderTextColor="#94A3B8"
              style={styles.search}
            />
            <Text style={styles.resultCount}>
              {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
            </Text>
            {filteredProducts.map((product) => {
              const statusStyle =
                product.status === 'unavailable'
                  ? styles.statusUnavailable
                  : product.status === 'low_stock'
                  ? styles.statusLow
                  : styles.statusAvailable;

              return (
                <View key={product.id} style={styles.productRow}>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>{product.nameEn}</Text>
                    <Text style={styles.productMeta}>{product.sku} • {product.nameAr}</Text>
                    <Text style={styles.productMeta}>
                      {product.binLocation ? `Bin ${product.binLocation}` : 'Bin not assigned'} •{' '}
                      {product.batchCode ? `Batch ${product.batchCode}` : 'Batch / expiry not recorded'}
                    </Text>
                  </View>
                  <View style={styles.stockInfo}>
                    <Text style={styles.stockQty}>{product.stockQty}</Text>
                    <Text style={statusStyle}>{product.status.replace('_', ' ')}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <Text style={styles.desc}>
          {id === '14-item-verify'
            ? 'Expected SKU: YU-DRY-101 • Scanned Barcode: 6281000010101 • Wrong SKU is automatically blocked.'
            : id === '16-replacement'
            ? 'Waiting for explicit customer approval before substituting Fresh Red Apples with Fresh Gala Apples.'
            : 'Stock and order states remain consistent with Central Warehouse inventory.'}
        </Text>

        {verified && <Text style={styles.success}>✓ Step verified and synced with Admin & Customer tracking.</Text>}

        <TouchableOpacity style={styles.btn} onPress={() => setVerified(true)}>
          <Text style={styles.btnText}>Verify / Confirm Action</Text>
        </TouchableOpacity>

        {nextRoute && (
          <TouchableOpacity style={styles.nextBtn} onPress={() => router.push(nextRoute as never)}>
            <Text style={styles.btnText}>Next Fulfilment Step →</Text>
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
  stockSection: { gap: 8 },
  search: { borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, color: '#182230', backgroundColor: '#FFF' },
  resultCount: { fontSize: 12, color: '#5B6573', fontWeight: '600' },
  productRow: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  productInfo: { flex: 1, gap: 3 },
  productName: { color: '#182230', fontSize: 13, fontWeight: '700' },
  productMeta: { color: '#5B6573', fontSize: 11 },
  stockInfo: { alignItems: 'flex-end', justifyContent: 'center', gap: 4 },
  stockQty: { color: '#17365D', fontSize: 16, fontWeight: '800' },
  statusAvailable: { color: '#16845B', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  statusLow: { color: '#B7791F', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  statusUnavailable: { color: '#C43D3D', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  desc: { fontSize: 13, color: '#5B6573', lineHeight: 20 },
  success: { fontSize: 13, fontWeight: '700', color: '#16845B' },
  btn: { backgroundColor: '#16845B', padding: 14, borderRadius: 8, alignItems: 'center' },
  nextBtn: { backgroundColor: '#2563EB', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});
