import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RiderSplash() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.badge}>RA-01 SPLASH</Text>
      <Text style={styles.title}>YASH UNIVERSAL RIDER</Text>
      <Text style={styles.sub}>Own Fleet • Abha, Khamis Mushait & Sarat Abidah</Text>
      <TouchableOpacity style={styles.btn} onPress={() => router.replace('/screen/02-login')}>
        <Text style={styles.btnText}>Rider Sign In (RA-02)</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#17365D', justifyContent: 'center', alignItems: 'center', padding: 24, gap: 14 },
  badge: { color: '#93C5FD', fontSize: 12, fontWeight: '700' },
  title: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  sub: { color: '#CBD5E1', fontSize: 12, textAlign: 'center', marginBottom: 16 },
  btn: { width: '100%', backgroundColor: '#2563EB', padding: 14, borderRadius: 10, alignItems: 'center' },
  btnAlt: { width: '100%', backgroundColor: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
});
