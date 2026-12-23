import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';
import { MembershipSection } from '../../src/MembershipSection';
import { CustomerAuthSection } from '../../src/CustomerAuthSection';
import { CustomerOrdersSection } from '../../src/CustomerOrdersSection';
import { customerGet, customerPost } from '../../src/customer-api';

type PendingDiscount = { id: string; discountAmount: string; reward: { nameEn: string; nameAr: string } };
type LoyaltyHistoryEntry = { redemption?: { id: string; status: string; discountAmount: string | null; expiresAt: string | null; reward: { type: string; nameEn: string; nameAr: string } } | null };

export default function CustomerFlowScreen() {
  const { screen } = useLocalSearchParams<{ screen: string }>();
  const router = useRouter();
  const { lang, setLang, setZone, clearCart, cart, customer, zone, setLastOrder, lastOrder, selectedRedemptionId, setSelectedRedemptionId, replacementStatus, setReplacementStatus } = useApp();
  const ar = lang === 'ar';
  const [paymentMethod, setPaymentMethod] = useState<'COD'>('COD');
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderKey, setOrderKey] = useState('');
  const [pendingDiscounts, setPendingDiscounts] = useState<PendingDiscount[]>([]);

  useEffect(() => {
    if (!customer) return;
    let active = true;
    customerGet<LoyaltyHistoryEntry[]>('/loyalty/history')
      .then((history) => {
        if (!active) return;
        const now = Date.now();
        setPendingDiscounts(history
          .map((entry) => entry.redemption)
          .filter((entry): entry is NonNullable<LoyaltyHistoryEntry['redemption']> & { discountAmount: string } => Boolean(
            entry &&
            entry.status === 'PENDING' &&
            entry.reward.type === 'DISCOUNT' &&
            entry.discountAmount &&
            (!entry.expiresAt || new Date(entry.expiresAt).getTime() > now),
          ))
          .map((entry) => ({ id: entry.id, discountAmount: entry.discountAmount, reward: entry.reward })));
      })
      .catch((reason: unknown) => {
        if (active) setOrderError(reason instanceof Error ? reason.message : 'Unable to load point redemptions.');
      });
    return () => { active = false; };
  }, [customer]);

  useEffect(() => {
    setOrderKey('');
  }, [cart, zone, selectedRedemptionId]);

  const placeOrder = async () => {
    if (!customer) {
      router.push('/flow/04-login');
      return;
    }
    if (cart.length === 0) {
      setOrderError(ar ? 'السلة فارغة.' : 'Your cart is empty.');
      return;
    }
    setOrderBusy(true);
    setOrderError('');
    const key = orderKey || `expo-${Date.now()}-${Math.random().toString(36).slice(2, 20)}`;
    setOrderKey(key);
    try {
      const order = await customerPost<{ orderNumber: string; total: string; paymentStatus: string }>('/orders', {
        items: cart.map((item) => ({ sku: item.sku, quantity: item.qty })),
        deliveryAddress: zone,
        paymentMethod,
        idempotencyKey: key,
        ...(selectedRedemptionId ? { redemptionId: selectedRedemptionId } : {}),
      });
      setLastOrder(order);
      setSelectedRedemptionId(null);
      clearCart();
      router.push('/flow/17-confirmation');
    } catch (reason) {
      setOrderError(reason instanceof Error ? reason.message : 'Unable to place order.');
    } finally {
      setOrderBusy(false);
    }
  };

  const screenManifest: Record<string, { titleEn: string; titleAr: string; detailEn: string; detailAr: string }> = {
    '08-home': { titleEn: 'Customer Home', titleAr: 'الصفحة الرئيسية', detailEn: 'Recommended products, categories and nearby stock.', detailAr: 'المنتجات المقترحة والأقسام والمخزون القريب.' },
    '09-category': { titleEn: 'Category Browse', titleAr: 'تصفح الأقسام', detailEn: 'Dairy, bakery, produce, pantry, beverages and essentials.', detailAr: 'الألبان والمخبوزات والفواكه والمؤونة والمشروبات والاحتياجات.' },
    '10-product-list': { titleEn: 'Product Listing', titleAr: 'قائمة المنتجات', detailEn: 'Filter by stock, category, price and availability.', detailAr: 'تصفية حسب المخزون والفئة والسعر والتوفر.' },
    '11-search': { titleEn: 'Search', titleAr: 'البحث', detailEn: 'Search by Arabic name, English name, SKU or barcode.', detailAr: 'البحث بالاسم العربي أو الإنجليزي أو SKU أو الباركود.' },
    '12-product-detail': { titleEn: 'Product Detail', titleAr: 'تفاصيل المنتج', detailEn: 'Unit, SAR price, stock, batch, expiry and substitute state.', detailAr: 'الوحدة والسعر بالريال والمخزون والدفعة والانتهاء والبديل.' },
    '13-wishlist': { titleEn: 'Wishlist', titleAr: 'قائمة الرغبات', detailEn: 'Saved products and out-of-stock alerts.', detailAr: 'المنتجات المحفوظة وتنبيهات نفاد المخزون.' },
    '14-offers': { titleEn: 'Offers & Coupons', titleAr: 'العروض والكوبونات', detailEn: 'YASH10 gives 10% off; exclude prohibited discounts.', detailAr: 'كوبون YASH10 يوفر خصماً ١٠٪ مع تطبيق قواعد الخصم.' },
    '20-order-history': { titleEn: 'Order History', titleAr: 'سجل الطلبات', detailEn: 'View received, packing, assigned and delivered orders.', detailAr: 'عرض الطلبات المستلمة والجاري تجهيزها والمعينة والموصلة.' },
    '20-orders': { titleEn: 'Order History', titleAr: 'سجل الطلبات', detailEn: 'Orders from your customer account.', detailAr: 'طلبات حساب العميل.' },
    '21-order-detail': { titleEn: 'Order Detail', titleAr: 'تفاصيل الطلب', detailEn: 'Line items, SAR totals, VAT, payment and status timeline.', detailAr: 'الأصناف والإجماليات والضريبة والدفع وتسلسل الحالات.' },
    '22-notifications': { titleEn: 'Notifications', titleAr: 'الإشعارات', detailEn: 'Replacement, delivery, refund and offer alerts.', detailAr: 'تنبيهات البديل والتوصيل والاسترداد والعروض.' },
    '23-account': { titleEn: 'Account', titleAr: 'الحساب', detailEn: 'Profile, addresses, preferences and support.', detailAr: 'الملف والعناوين والتفضيلات والدعم.' },
    '24-profile': { titleEn: 'Profile', titleAr: 'الملف الشخصي', detailEn: 'Name, phone and contact preferences.', detailAr: 'الاسم ورقم الهاتف وتفضيلات التواصل.' },
    '25-saved-addresses': { titleEn: 'Saved Addresses', titleAr: 'العناوين المحفوظة', detailEn: 'Manage home and work delivery locations.', detailAr: 'إدارة عنواني المنزل والعمل للتوصيل.' },
    '26-support': { titleEn: 'Support', titleAr: 'الدعم', detailEn: 'Create a ticket or call the support queue.', detailAr: 'إنشاء تذكرة أو التواصل مع فريق الدعم.' },
    '27-faq': { titleEn: 'FAQs', titleAr: 'الأسئلة الشائعة', detailEn: 'Delivery, replacements, refunds and stock questions.', detailAr: 'أسئلة التوصيل والبدائل والاسترداد والمخزون.' },
    '28-settings': { titleEn: 'Settings', titleAr: 'الإعدادات', detailEn: 'English/Arabic, notification and location preferences.', detailAr: 'اللغة العربية/الإنجليزية والإشعارات والموقع.' },
    '29-refund': { titleEn: 'Refund / Cancellation', titleAr: 'الاسترداد والإلغاء', detailEn: 'Cancellation eligibility and refund timeline in SAR.', detailAr: 'أهلية الإلغاء ومدد الاسترداد بالريال.' },
    '30-session-expired': { titleEn: 'Session Expired', titleAr: 'انتهت الجلسة', detailEn: 'Sign in again. Unsaved actions remain in the offline queue.', detailAr: 'سجل الدخول مجدداً. تبقى الإجراءات غير المحفوظة في قائمة الانتظار.' },
  };

  const renderScreen = () => {
    switch (screen) {
      case '31-membership':
        return <MembershipSection />;
      case '32-auth':
        return <CustomerAuthSection />;
      case '20-orders':
      case '20-order-history':
        return <CustomerOrdersSection />;
      case '02-language':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-02 Language Selection</Text>
            <Text style={styles.desc}>Choose Arabic (RTL) or English (LTR) across the entire app.</Text>
            <TouchableOpacity style={styles.btn} onPress={() => { setLang('en'); router.push('/flow/03-onboarding'); }}>
              <Text style={styles.btnText}>English (LTR)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnPrimary} onPress={() => { setLang('ar'); router.push('/flow/03-onboarding'); }}>
              <Text style={styles.btnText}>العربية (RTL)</Text>
            </TouchableOpacity>
          </View>
        );
      case '03-onboarding':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-03 Onboarding</Text>
            <Text style={styles.desc}>Own stock from our central warehouse • 30–45 min delivery in Abha, Khamis Mushait & Sarat Abidah.</Text>
            <TouchableOpacity style={styles.btn} onPress={() => router.push('/flow/04-login')}>
              <Text style={styles.btnText}>Next: Login (CA-04)</Text>
            </TouchableOpacity>
          </View>
        );
      case '04-login':
        return <CustomerAuthSection />;
      case '05-otp':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>{ar ? 'التحقق' : 'Verification'}</Text>
            <Text style={styles.desc}>{ar ? 'التحقق عبر OTP غير متصل بالخادم. استخدم البريد أو الهاتف وكلمة المرور.' : 'OTP verification is not configured. Sign in with your email or phone and password instead.'}</Text>
            <TouchableOpacity style={styles.btnSuccess} onPress={() => router.replace('/flow/04-login')}>
              <Text style={styles.btnText}>{ar ? 'فتح تسجيل الدخول' : 'Open sign in'}</Text>
            </TouchableOpacity>
          </View>
        );
      case '06-location':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-06 Location Permission</Text>
            <Text style={styles.desc}>Allow location access to verify delivery serviceability and 30–45 min ETA.</Text>
            <TouchableOpacity style={styles.btn} onPress={() => router.push('/flow/07-address')}>
              <Text style={styles.btnText}>Allow & Select Address (CA-07)</Text>
            </TouchableOpacity>
          </View>
        );
      case '07-address':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-07 Address Selection</Text>
            {['Abha (30–45 min)', 'Khamis Mushait (30–45 min)', 'Sarat Abidah (35–45 min)'].map((z) => (
              <TouchableOpacity key={z} style={styles.outlineBtn} onPress={() => { setZone(z); router.replace('/(tabs)/home'); }}>
                <Text style={styles.outlineText}>{z}</Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      case '15-checkout':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-15 Checkout</Text>
            <Text style={styles.desc}>The backend validates live prices, inventory and VAT when you submit the order.</Text>
            {pendingDiscounts.map((redemption) => (
              <TouchableOpacity key={redemption.id} style={selectedRedemptionId === redemption.id ? styles.btnPrimary : styles.outlineBtn} onPress={() => setSelectedRedemptionId(selectedRedemptionId === redemption.id ? null : redemption.id)}>
                <Text style={selectedRedemptionId === redemption.id ? styles.btnText : styles.outlineText}>{redemption.reward.nameEn} — SAR {Number(redemption.discountAmount).toFixed(2)}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.btn} onPress={() => router.push('/flow/16-payment')}>
              <Text style={styles.btnText}>Continue to Payment (CA-16)</Text>
            </TouchableOpacity>
          </View>
        );
      case '16-payment':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-16 Payment</Text>
            <Text style={styles.desc}>Server prices and stock are validated when the order is placed. Cash on delivery is the only currently enabled payment method.</Text>
            {(['COD'] as const).map((method) => (
              <TouchableOpacity key={method} style={paymentMethod === method ? styles.btnPrimary : styles.outlineBtn} onPress={() => setPaymentMethod(method)}>
                <Text style={paymentMethod === method ? styles.btnText : styles.outlineText}>{method}</Text>
              </TouchableOpacity>
            ))}
            {orderError ? <Text style={{ color: COLORS.danger }}>{orderError}</Text> : null}
            <TouchableOpacity disabled={orderBusy || cart.length === 0} style={[styles.btnSuccess, (orderBusy || cart.length === 0) && { opacity: 0.5 }]} onPress={() => void placeOrder()}>
              <Text style={styles.btnText}>{orderBusy ? 'Placing order…' : 'Place Order (CA-17)'}</Text>
            </TouchableOpacity>
          </View>
        );
      case '17-confirmation':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-17 Order Placed</Text>
            <Text style={styles.desc}>{lastOrder ? `Order #${lastOrder.orderNumber} • ${Number(lastOrder.total).toFixed(2)} SAR • Payment: ${lastOrder.paymentStatus}` : 'Order details will appear after placing an order.'}</Text>
            <TouchableOpacity style={styles.btn} onPress={() => router.push('/flow/18-tracking')}>
              <Text style={styles.btnText}>Open Live Tracking (CA-18)</Text>
            </TouchableOpacity>
          </View>
        );
      case '18-tracking':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>CA-18 Live Tracking</Text>
            <Text style={styles.desc}>Live rider tracking is not connected yet. Check the order status in Order History.</Text>
          </View>
        );
      case '19-replacement':
        return (
          <View style={styles.card}>
            <Text style={styles.title}>{ar ? 'موافقة البديل (معاينة)' : 'CA-19 Replacement Approval (Preview)'}</Text>
            <Text style={styles.desc}>
              {ar
                ? 'معاينة للواجهة فقط — لا يتم تحديث أي طلب فعلي على الخادم.'
                : 'UI workflow preview only — no live order is modified on the server.'}
            </Text>
            <Text style={styles.desc}>
              Unavailable: Fresh Red Apples (8.75 SAR){'\n'}
              Substitute: Fresh Gala Apples (9.25 SAR, +0.50 SAR)
            </Text>
            <Text style={styles.status}>Preview decision: {replacementStatus.toUpperCase()}</Text>
            <TouchableOpacity style={styles.btnSuccess} onPress={() => setReplacementStatus('approved')}>
              <Text style={styles.btnText}>Preview Approve</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnDanger} onPress={() => setReplacementStatus('rejected')}>
              <Text style={styles.btnText}>Preview Reject & Remove</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.outlineBtn} onPress={() => setReplacementStatus('timeout')}>
              <Text style={styles.outlineText}>Simulate Approval Timeout</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        {
          const manifest = screenManifest[screen ?? ''];
          if (manifest) {
            return (
              <View style={styles.card}>
                <Text style={styles.title}>{ar ? manifest.titleAr : manifest.titleEn}</Text>
                <Text style={styles.desc}>{ar ? manifest.detailAr : manifest.detailEn}</Text>
                <View style={{ marginTop: 4, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12 }}>
                  <Text style={styles.desc}>Screen ID: CA-{screen}</Text>
                  <Text style={styles.desc}>{ar ? 'حالة محلية: متصل • لا توجد واجهات خلفية حية' : 'Prototype state: connected locally • no live backend'}</Text>
                </View>
              </View>
            );
          }
        }
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Screen: {screen}</Text>
            <Text style={styles.desc}>Implemented per Yash Universal Phase 2 Specification (SAR, EN/AR, shared states).</Text>
          </View>
        );
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.canvas }} contentContainerStyle={{ padding: 16 }}>
      {renderScreen()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 18, gap: 12 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  desc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
  status: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  btn: { backgroundColor: COLORS.action, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnPrimary: { backgroundColor: COLORS.primary, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnSuccess: { backgroundColor: COLORS.success, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnDanger: { backgroundColor: COLORS.danger, padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  outlineBtn: { borderWidth: 1, borderColor: COLORS.border, padding: 14, borderRadius: 8 },
  outlineText: { color: COLORS.text, fontWeight: '600', fontSize: 14 },
});
