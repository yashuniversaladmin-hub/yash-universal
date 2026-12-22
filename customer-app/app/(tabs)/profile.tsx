import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

const PROFILE_LINKS = [
  { slug: '02-language', label: '02 Language (AR / EN RTL)' },
  { slug: '18-tracking', label: '18 Live Order Tracking' },
  { slug: '19-replacement', label: '19 Replacement Approval' },
  { slug: '20-orders', label: '20 Order History' },
  { slug: '21-order-detail', label: '21 Order Details & Invoice' },
  { slug: '22-offers', label: '22 Offers & Coupons' },
  { slug: '23-wishlist', label: '23 Wishlist' },
  { slug: '25-address-book', label: '25 Address Book' },
  { slug: '26-notifications', label: '26 Notifications' },
  { slug: '27-support', label: '27 Support & Tickets' },
  { slug: '28-refund-status', label: '28 Refund Status' },
  { slug: '29-ratings', label: '29 Product / Order Ratings' },
  { slug: '30-legal', label: '30 Legal Pages (Terms / Privacy)' },
  { slug: '31-membership', label: '31 Membership & Rewards' },
  { slug: '32-auth', label: '32 Sign in / Account' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { phone, lang, customer } = useApp();
  const ar = lang === 'ar';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.canvas }} contentContainerStyle={{ padding: 16, gap: 10 }}>
      <Text style={styles.header}>{customer ? `${customer.name} • ${phone}` : (ar ? 'الملف الشخصي • زائر' : 'CA-24 Profile • Guest')}</Text>
      {PROFILE_LINKS.map((item) => (
        <TouchableOpacity key={item.slug} style={styles.item} onPress={() => router.push(`/flow/${item.slug}`)}>
          <Text style={styles.itemText}>{item.slug === '31-membership' && ar ? '٣١ العضوية والمكافآت' : item.label}</Text>
          <Text style={styles.arrow}>→</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  item: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between' },
  itemText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  arrow: { color: COLORS.action, fontWeight: '700' },
});
