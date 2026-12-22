import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../src/theme';

export default function SplashScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoBox}>
        <Text style={styles.logoLetter}>Y</Text>
      </View>
      <Text style={styles.title}>YASH UNIVERSAL</Text>
      <Text style={styles.subtitle}>CA-01 Splash • Daily Essentials (Abha • Khamis Mushait • Sarat Abidah)</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace('/flow/02-language')}>
          <Text style={styles.primaryBtnText}>Start Journey (Language → Login → Shop)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.replace('/(tabs)/home')}>
          <Text style={styles.secondaryBtnText}>Skip to Home (CA-08)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', padding: 24 },
  logoBox: { width: 72, height: 72, borderRadius: 16, backgroundColor: COLORS.action, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  logoLetter: { color: '#FFF', fontSize: 36, fontWeight: '800' },
  title: { color: '#FFF', fontSize: 24, fontWeight: '800', letterSpacing: 1 },
  subtitle: { color: '#CBD5E1', fontSize: 12, textAlign: 'center', marginTop: 8, marginBottom: 32 },
  actions: { width: '100%', gap: 12 },
  primaryBtn: { backgroundColor: COLORS.action, padding: 14, borderRadius: 12, alignItems: 'center' },
  primaryBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  secondaryBtn: { backgroundColor: 'rgba(255,255,255,0.12)', padding: 14, borderRadius: 12, alignItems: 'center' },
  secondaryBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});
