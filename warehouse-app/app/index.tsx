import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clearWarehouseToken, warehouseGet, warehouseLogin } from '../src/warehouse-api';

export default function StaffLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void warehouseGet<{ role: string }>('/auth/me')
      .then(({ role }) => {
        if (active && ['SUPER_ADMIN', 'CATALOG_MANAGER', 'WAREHOUSE_MANAGER'].includes(role)) {
          router.replace('/dashboard');
        }
      })
      .catch(() => clearWarehouseToken());
    return () => { active = false; };
  }, [router]);

  const signIn = async () => {
    setBusy(true);
    setError('');
    try {
      const user = await warehouseLogin(email, password);
      if (!['SUPER_ADMIN', 'CATALOG_MANAGER', 'WAREHOUSE_MANAGER'].includes(user.role)) {
        await clearWarehouseToken();
        throw new Error('This staff role cannot access warehouse operations.');
      }
      router.replace('/dashboard');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Staff sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.badge}>WH-01 STAFF AUTHENTICATION</Text>
      <Text style={styles.title}>YASH UNIVERSAL WAREHOUSE</Text>
      <Text style={styles.sub}>Central Warehouse — Abha • Role-Based Zone Access</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="Staff email"
        placeholderTextColor="#CBD5E1"
        style={styles.input}
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoComplete="password"
        secureTextEntry
        placeholder="Password"
        placeholderTextColor="#CBD5E1"
        style={styles.input}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <TouchableOpacity style={[styles.btn, busy && styles.disabled]} disabled={busy} onPress={signIn}>
        <Text style={styles.btnText}>{busy ? 'Signing in…' : 'Sign in securely'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#17365D', justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  badge: { color: '#93C5FD', fontSize: 12, fontWeight: '700' },
  title: { color: '#FFF', fontSize: 21, fontWeight: '800', textAlign: 'center' },
  sub: { color: '#CBD5E1', fontSize: 12, textAlign: 'center', marginBottom: 16 },
  input: { width: '100%', backgroundColor: '#FFF', color: '#182230', padding: 14, borderRadius: 10 },
  error: { width: '100%', color: '#FECACA', fontSize: 13 },
  btn: { width: '100%', backgroundColor: '#2563EB', padding: 14, borderRadius: 10, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  btnText: { color: '#FFF', fontWeight: '700' },
});
