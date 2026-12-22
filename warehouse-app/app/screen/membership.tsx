import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { warehouseGet } from '../../src/warehouse-api';

type MembershipLookup = {
  membershipId: string;
  serialNumber: string;
  status: string;
  customerStatus: string;
  memberName: string;
  tier: { code: string; nameEn: string; nameAr: string };
  expiresAt: string | null;
};

export default function WarehouseMembershipLookup() {
  const router = useRouter();
  const [barcode, setBarcode] = useState('');
  const [member, setMember] = useState<MembershipLookup | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lookup = async () => {
    const value = barcode.trim();
    if (!value) {
      setError('Enter or scan a membership barcode.');
      setMember(null);
      return;
    }
    setBusy(true);
    setError('');
    setMember(null);
    try {
      const result = await warehouseGet<MembershipLookup>(
        `/admin/membership-barcode/${encodeURIComponent(value)}`,
      );
      setMember(result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to look up this membership.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>WAREHOUSE • MEMBER CHECK</Text>
        <Text style={styles.title}>Membership barcode lookup</Text>
        <Text style={styles.description}>
          Enter a scanned barcode to verify card status and tier. Points history and personal contact details are not shown.
        </Text>
        <TextInput
          value={barcode}
          onChangeText={setBarcode}
          autoCapitalize="characters"
          placeholder="Membership barcode"
          placeholderTextColor="#94A3B8"
          style={styles.input}
          returnKeyType="search"
          onSubmitEditing={() => void lookup()}
        />
        <TouchableOpacity style={[styles.button, busy && styles.disabled]} onPress={() => void lookup()} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? 'Looking up…' : 'Verify membership'}</Text>
        </TouchableOpacity>
        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{error}</Text>
            {error.includes('Sign in') && (
              <TouchableOpacity onPress={() => router.replace('/')}>
                <Text style={styles.signInLink}>Sign in again</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        {member && (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>{member.memberName}</Text>
            <Text style={styles.resultText}>{member.tier.nameEn} ({member.tier.nameAr})</Text>
            <Text style={styles.resultText}>Card: {member.status} • Customer: {member.customerStatus}</Text>
            <Text style={styles.resultText}>Membership ID: {member.membershipId}</Text>
            {member.expiresAt && (
              <Text style={styles.resultText}>Expires: {new Date(member.expiresAt).toLocaleDateString()}</Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#F7F9FC' },
  card: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 12, padding: 18, gap: 12 },
  kicker: { color: '#2563EB', fontSize: 11, fontWeight: '800' },
  title: { color: '#17365D', fontSize: 20, fontWeight: '800' },
  description: { color: '#5B6573', fontSize: 13, lineHeight: 19 },
  input: { borderWidth: 1, borderColor: '#D8E0EA', borderRadius: 8, padding: 12, color: '#182230' },
  button: { backgroundColor: '#2563EB', padding: 14, borderRadius: 8, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontWeight: '700' },
  errorBox: { backgroundColor: '#FEF2F2', borderRadius: 8, padding: 12, gap: 8 },
  error: { color: '#B42318', fontSize: 13 },
  signInLink: { color: '#175CD3', fontSize: 13, fontWeight: '700' },
  result: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', borderWidth: 1, borderRadius: 10, padding: 14, gap: 5 },
  resultTitle: { color: '#166534', fontSize: 17, fontWeight: '800' },
  resultText: { color: '#344054', fontSize: 13 },
});
