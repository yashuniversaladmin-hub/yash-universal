import { useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useApp } from './AppContext';
import { CUSTOMER_API_URL, customerGet, customerPost } from './customer-api';
import { COLORS } from './theme';

type MembershipTab = 'card' | 'rewards' | 'history' | 'leaderboard' | 'rules';
type Reward = {
  id: string;
  type: 'DISCOUNT' | 'FREE_PRODUCT';
  nameEn: string;
  nameAr: string;
  pointsCost: number;
  discountAmount: string | null;
  availableQuantity: number | null;
  canRedeem: boolean;
};
type MembershipData = {
  membership: {
    membershipId: string;
    serialNumber: string;
    barcodeNumber: string;
    status: string;
    expiresAt: string | null;
    tier: { nameEn: string; nameAr: string; color: string };
  };
  wallet: { availablePoints: number; totalEarned: number; totalRedeemed: number };
};
type HistoryEntry = {
  id: string;
  pointsDelta: number;
  reason: string;
  createdAt: string;
  redemption?: { id: string; status: string } | null;
};
type LeaderboardEntry = { rank: number; displayName: string; points: number; tier: string };
type Settings = { spendAmount: string; pointsPerSpend: number; reviewPoints: number; currency: string };

export function MembershipSection() {
  const { lang, customer, membership, accessToken, login, register, refreshCustomer } = useApp();
  const ar = lang === 'ar';
  const [activeTab, setActiveTab] = useState<MembershipTab>('card');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [data, setData] = useState<MembershipData | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyReward, setBusyReward] = useState('');
  const [busyCancel, setBusyCancel] = useState('');

  const loadData = useCallback(async () => {
    if (!customer) return;
    setLoading(true);
    setError('');
    try {
      const [profile, rewardRows, historyRows, leaders, program] = await Promise.all([
        customerGet<MembershipData>('/membership/me'),
        customerGet<Reward[]>('/loyalty/rewards'),
        customerGet<HistoryEntry[]>('/loyalty/history'),
        customerGet<LeaderboardEntry[]>('/loyalty/leaderboard'),
        customerGet<Settings>('/loyalty/settings'),
      ]);
      setData(profile);
      setRewards(rewardRows);
      setHistory(historyRows);
      setLeaderboard(leaders);
      setSettings(program);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to load membership information.');
    } finally {
      setLoading(false);
    }
  }, [customer]);

  useEffect(() => { void loadData(); }, [loadData]);

  const submitAuth = async () => {
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        if (!consent) throw new Error(ar ? 'يرجى الموافقة على الشروط.' : 'Please accept the terms.');
        await register({ name, email, phone, password });
      } else {
        await login(identifier, password);
      }
      await refreshCustomer();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const redeem = async (reward: Reward) => {
    setError('');
    setNotice('');
    setBusyReward(reward.id);
    try {
      await customerPost('/loyalty/redeem', {
        rewardId: reward.id,
        idempotencyKey: `expo-${Date.now()}-${Math.random().toString(36).slice(2, 20)}`,
      });
      await Promise.all([loadData(), refreshCustomer()]);
      setNotice(ar ? 'تم تأكيد الاستبدال من الخادم.' : 'Redemption confirmed by the server.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to redeem this reward.');
    } finally {
      setBusyReward('');
    }
  };

  const cancelRedemption = async (redemptionId: string) => {
    setError('');
    setNotice('');
    setBusyCancel(redemptionId);
    try {
      await customerPost(`/loyalty/redemptions/${redemptionId}/cancel`, {});
      await Promise.all([loadData(), refreshCustomer()]);
      setNotice(ar ? 'تم إلغاء الاستبدال وإعادة النقاط.' : 'Redemption cancelled and points returned.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to cancel this redemption.');
    } finally {
      setBusyCancel('');
    }
  };

  if (!customer) {
    return (
      <View style={styles.section}>
        <Text style={styles.title}>{ar ? 'العضوية والمكافآت' : 'Membership & Rewards'}</Text>
        <Text style={styles.body}>{ar ? 'سجّل الدخول أو أنشئ حساباً للحصول على بطاقة العضوية.' : 'Sign in or create an account to access your membership card.'}</Text>
        {mode === 'register' && (
          <>
            <TextInput value={name} onChangeText={setName} placeholder={ar ? 'الاسم الكامل' : 'Full name'} style={styles.input} />
            <TextInput value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" autoCapitalize="none" style={styles.input} />
            <TextInput value={phone} onChangeText={setPhone} placeholder={ar ? 'رقم الهاتف' : 'Phone'} keyboardType="phone-pad" style={styles.input} />
          </>
        )}
        {mode === 'login' && <TextInput value={identifier} onChangeText={setIdentifier} placeholder={ar ? 'البريد الإلكتروني أو الهاتف' : 'Email or phone'} autoCapitalize="none" style={styles.input} />}
        <TextInput value={password} onChangeText={setPassword} placeholder={ar ? 'كلمة المرور (12 حرفاً على الأقل)' : 'Password (12+ characters)'} secureTextEntry style={styles.input} />
        {mode === 'register' && (
          <TouchableOpacity onPress={() => setConsent((value) => !value)} style={styles.checkRow}>
            <Text style={styles.body}>{consent ? '☑' : '□'} {ar ? 'أوافق على الشروط وسياسة الخصوصية' : 'I agree to the terms and privacy notice'}</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity disabled={submitting || (mode === 'register' && !consent)} style={[styles.primaryButton, (submitting || (mode === 'register' && !consent)) && styles.disabled]} onPress={() => void submitAuth()}>
          <Text style={styles.buttonText}>{submitting ? '…' : mode === 'login' ? (ar ? 'تسجيل الدخول' : 'Sign in') : (ar ? 'إنشاء الحساب' : 'Create account')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
          <Text style={styles.linkText}>{mode === 'login' ? (ar ? 'إنشاء حساب جديد' : 'Create a new account') : (ar ? 'لديك حساب؟ تسجيل الدخول' : 'Already registered? Sign in')}</Text>
        </TouchableOpacity>
        {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      </View>
    );
  }

  const tabs: MembershipTab[] = ['card', 'rewards', 'history', 'leaderboard', 'rules'];
  const labels: Record<MembershipTab, string> = {
    card: ar ? 'بطاقتي' : 'My card',
    rewards: ar ? 'المكافآت' : 'Rewards',
    history: ar ? 'السجل' : 'History',
    leaderboard: ar ? 'أفضل ١٠' : 'Top 10',
    rules: ar ? 'القواعد' : 'Rules',
  };
  const points = data?.wallet.availablePoints ?? membership?.points ?? 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{ar ? 'العضوية والمكافآت' : 'Membership & Rewards'}</Text>
      <Text style={styles.points}>{ar ? `نقاطك المتاحة: ${points}` : `Available points: ${points}`}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={[styles.tab, activeTab === tab && styles.activeTab]}>
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{labels[tab]}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {loading ? <Text style={styles.body}>{ar ? 'جارٍ التحميل...' : 'Loading…'}</Text> : null}
      {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
      {notice ? <Text style={styles.success} accessibilityRole="alert">{notice}</Text> : null}

      {activeTab === 'card' && (
        <View style={styles.memberCard}>
          <Text style={styles.cardBrand}>YASH UNIVERSAL • REWARDS</Text>
          <Text style={styles.memberName}>{customer.name}</Text>
          <Text style={styles.cardMeta}>{data?.membership.tier.nameEn ?? membership?.tier} • {data?.membership.membershipId ?? membership?.cardId}</Text>
          <Text style={styles.cardMeta}>{data?.membership.serialNumber ?? membership?.serialNumber}</Text>
          <Text style={styles.cardPoints}>{points} {ar ? 'نقطة' : 'points'}</Text>
          <Image
            source={{
              uri: `${CUSTOMER_API_URL}/membership/me/barcode.png`,
              headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
            }}
            style={styles.barcode}
            resizeMode="contain"
            accessibilityLabel={ar ? 'الرمز الشريطي للعضوية' : 'Membership barcode'}
          />
        </View>
      )}

      {activeTab === 'rewards' && rewards.map((reward) => (
        <View key={reward.id} style={styles.section}>
          <Text style={styles.sectionTitle}>{ar ? reward.nameAr : reward.nameEn} • {reward.pointsCost} pts</Text>
          {reward.discountAmount ? <Text style={styles.body}>SAR {Number(reward.discountAmount).toFixed(2)} off</Text> : null}
          <TouchableOpacity disabled={!reward.canRedeem || busyReward === reward.id} style={[styles.primaryButton, (!reward.canRedeem || busyReward === reward.id) && styles.disabled]} onPress={() => void redeem(reward)}>
            <Text style={styles.buttonText}>{busyReward === reward.id ? '…' : reward.canRedeem ? (ar ? 'استبدال' : 'Redeem') : (ar ? 'غير متاح' : 'Unavailable')}</Text>
          </TouchableOpacity>
        </View>
      ))}

      {activeTab === 'history' && history.map((entry) => {
        const pendingRedemptionId = entry.redemption?.status === 'PENDING' ? entry.redemption.id : null;
        return (
          <View key={entry.id} style={styles.historyRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.body}>{entry.reason}</Text>
              <Text style={styles.small}>{new Date(entry.createdAt).toLocaleDateString()}</Text>
              {pendingRedemptionId ? (
                <TouchableOpacity disabled={busyCancel === pendingRedemptionId} onPress={() => void cancelRedemption(pendingRedemptionId)}>
                  <Text style={styles.error}>{busyCancel === pendingRedemptionId ? '…' : (ar ? 'إلغاء الاستبدال' : 'Cancel redemption')}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <Text style={[styles.sectionTitle, entry.pointsDelta < 0 && styles.errorText]}>{entry.pointsDelta > 0 ? '+' : ''}{entry.pointsDelta}</Text>
          </View>
        );
      })}

      {activeTab === 'leaderboard' && leaderboard.map((item) => (
        <View key={item.rank} style={styles.historyRow}>
          <Text style={styles.sectionTitle}>#{item.rank} {item.displayName}</Text>
          <Text style={styles.body}>{item.tier} • {item.points} pts</Text>
        </View>
      ))}

      {activeTab === 'rules' && settings && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{ar ? 'نقاط الطلبات' : 'Order points'}</Text>
          <Text style={styles.body}>{settings.pointsPerSpend} pt(s) per SAR {settings.spendAmount}, after delivery and payment.</Text>
          <Text style={styles.sectionTitle}>{ar ? 'نقاط التقييم' : 'Review points'}</Text>
          <Text style={styles.body}>{settings.reviewPoints} pt(s) for an eligible verified review.</Text>
        </View>
      )}
      <TouchableOpacity style={styles.outlineButton} onPress={() => void loadData()}>
        <Text style={styles.body}>{ar ? 'تحديث البيانات' : 'Refresh membership'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  title: { color: COLORS.primary, fontSize: 20, fontWeight: '700' },
  points: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  tabs: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  tab: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: COLORS.surface },
  activeTab: { backgroundColor: COLORS.action, borderColor: COLORS.action },
  tabText: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
  activeTabText: { color: '#FFF' },
  section: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, gap: 10 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 11, color: COLORS.text, backgroundColor: '#FFF' },
  checkRow: { paddingVertical: 4 },
  primaryButton: { backgroundColor: COLORS.action, borderRadius: 8, padding: 13, alignItems: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: '#FFF', fontWeight: '700' },
  linkText: { color: COLORS.action, fontSize: 13, fontWeight: '600', textAlign: 'center' },
  error: { color: COLORS.danger, fontSize: 12 },
  errorText: { color: COLORS.danger },
  success: { color: COLORS.success, fontSize: 12 },
  memberCard: { backgroundColor: COLORS.primary, borderWidth: 1, borderColor: '#D6B35A', borderRadius: 12, minHeight: 180, padding: 16, justifyContent: 'space-between', gap: 8 },
  cardBrand: { color: '#CBD5E1', fontSize: 10, fontWeight: '700' },
  memberName: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  cardMeta: { color: '#CBD5E1', fontSize: 12 },
  cardPoints: { color: '#FDE68A', fontSize: 13, fontWeight: '700' },
  barcode: { backgroundColor: '#FFF', width: '100%', height: 70, marginTop: 6 },
  sectionTitle: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  body: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  small: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
  historyRow: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  outlineButton: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, padding: 12, alignItems: 'center' },
});
