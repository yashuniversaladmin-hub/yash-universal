import { useCallback, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ResizeMode, Video } from 'expo-av';
import { useRouter } from 'expo-router';

export default function SplashScreen() {
  const router = useRouter();
  const hasOpenedHome = useRef(false);

  const openHome = useCallback(() => {
    if (hasOpenedHome.current) return;
    hasOpenedHome.current = true;
    router.replace('/(tabs)/home');
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(openHome, 12000);
    return () => clearTimeout(timer);
  }, [openHome]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <Video
        source={require('../assets/yash-universal-intro.mp4')}
        style={StyleSheet.absoluteFill}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isMuted
        isLooping={false}
        useNativeControls={false}
        onPlaybackStatusUpdate={(status) => {
          if (status.isLoaded && status.didJustFinish) openHome();
        }}
        onError={openHome}
      />
      <TouchableOpacity
        style={styles.skipBtn}
        onPress={openHome}
        accessibilityRole="button"
        accessibilityLabel="Skip intro video"
      >
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  skipBtn: {
    position: 'absolute',
    right: 20,
    bottom: 32,
    backgroundColor: 'rgba(16, 43, 77, 0.78)',
    borderColor: 'rgba(255, 255, 255, 0.35)',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  skipText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
