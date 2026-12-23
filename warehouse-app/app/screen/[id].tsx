import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { warehouseGet } from '../../src/warehouse-api';

type InventoryRow = {
  id: string;
  onHand: number;
  reserved: number;
  damaged: number;
  warehouse: { code: string; name: string };
  product: {
    sku: string;
    barcode: string;
    unit: string;
    translations: Array<{ locale: 'EN' | 'AR'; name: string }>;
  };
};

export default function WarehouseScreenDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [verified, setVerified] = useState(false);
  const [productQuery, setProductQuery] = useState('');
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isStockOverview = id === '09-stock-overview';

  const loadInventory = useCallback(async () => {
    if (!isStockOverview) return;
    setLoading(true);
    setError('');
    try {
      setInventory(await warehouseGet<InventoryRow[]>('/inventory'));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load warehouse inventory.');
    } finally {
      setLoading(false);
    }
  }, [isStockOverview]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const filteredProducts = useMemo(() => {
    const query = productQuery.trim().toLowerCase();
    if (!query) return inventory;

    return inventory.filter((row) => {
      const nameEn = row.product.translations.find((t) => t.locale === 'EN')?.name ?? '';
      const nameAr = row.product.translations.find((t) => t.locale === 'AR')?.name ?? '';
      return [row.product.sku, row.product.barcode, nameEn, nameAr, row.warehouse.code, row.warehouse.name]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [productQuery, inventory]);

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
        {!isStockOverview && (
          <Text style={styles.offline}>SPECIFICATION PREVIEW • Actions are not saved to the server</Text>
        )}
        <Text style={styles.title}>{isStockOverview ? 'Live Warehouse Stock Overview' : `Warehouse Screen: ${id}`}</Text>
        {isStockOverview ? (
          <View style={styles.stockSection}>
            <TextInput
              value={productQuery}
              onChangeText={setProductQuery}
              placeholder="Search SKU, barcode, product or warehouse"
              placeholderTextColor="#94A3B8"
              style={styles.search}
            />
            {loading && <ActivityIndicator color="#2563EB" />}
            {!!error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={() => void loadInventory()}>
                  <Text style={styles.retryLink}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
            {!loading && !error && (
              <Text style={styles.resultCount}>
                {filteredProducts.length} stock record{filteredProducts.length === 1 ? '' : 's'}
              </Text>
            )}
            {filteredProducts.map((row) => {
              const available = Math.max(0, row.onHand - row.reserved - row.damaged);
              const nameEn = row.product.translations.find((t) => t.locale === 'EN')?.name ?? row.product.sku;
              const nameAr = row.product.translations.find((t) => t.locale === 'AR')?.name ?? '';
              const status = available <= 0 ? 'unavailable' : available <= 6 ? 'low_stock' : 'available';
              const statusStyle =
                status === 'unavailable'
                  ? styles.statusUnavailable
                  : status === 'low_stock'
                  ? styles.statusLow
                  : styles.statusAvailable;

              return (
                <View key={row.id} style={styles.productRow}>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName}>{nameEn}</Text>
                    <Text style={styles.productMeta}>{row.product.sku} • {nameAr}</Text>
                    <Text style={styles.productMeta}>
                      {row.warehouse.code} • On hand {row.onHand} • Reserved {row.reserved} • Damaged {row.damaged}
                    </Text>
                  </View>
                  <View style={styles.stockInfo}>
                    <Text style={styles.stockQty}>{available}</Text>
                    <Text style={statusStyle}>{status.replace('_', ' ')}</Text>
                  </View>
                </View>
              );
            })}
            <TouchableOpacity style={styles.nextBtn} onPress={() => void loadInventory()}>
              <Text style={styles.btnText}>Refresh Live Inventory</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.desc}>
              {id === '14-item-verify'
                ? 'Workflow preview: verifies expected SKU against scanned barcode. Live picking API is not yet connected.'
                : id === '16-replacement'
                ? 'Workflow preview: waits for explicit customer approval before substituting an unavailable item.'
                : 'This warehouse screen is a specification preview. Use Live Stock Overview or Membership Barcode Lookup for connected operations.'}
            </Text>

            {verified && <Text style={styles.success}>Preview only — no server action was recorded.</Text>}

            <TouchableOpacity style={styles.btn} onPress={() => setVerified(true)}>
              <Text style={styles.btnText}>Preview Step Confirmation</Text>
            </TouchableOpacity>

            {nextRoute && (
              <TouchableOpacity style={styles.nextBtn} onPress={() => router.push(nextRoute as never)}>
                <Text style={styles.btnText}>Next Preview Step →</Text>
              </TouchableOpacity>
            )}
          </>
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
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 8, padding: 12, gap: 6 },
  errorText: { color: '#C43D3D', fontSize: 12 },
  retryLink: { color: '#2563EB', fontSize: 12, fontWeight: '700' },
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
  success: { fontSize: 13, fontWeight: '700', color: '#B7791F' },
  btn: { backgroundColor: '#16845B', padding: 14, borderRadius: 8, alignItems: 'center' },
  nextBtn: { backgroundColor: '#2563EB', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});
