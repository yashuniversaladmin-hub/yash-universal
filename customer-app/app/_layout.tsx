import { Stack } from 'expo-router';
import { AppProvider } from '../src/AppContext';
import { COLORS } from '../src/theme';

export default function RootLayout() {
  return (
    <AppProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.canvas },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="flow/[screen]" options={{ title: 'Yash Universal' }} />
      </Stack>
    </AppProvider>
  );
}
