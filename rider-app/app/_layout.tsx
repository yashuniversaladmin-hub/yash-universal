import { Stack } from 'expo-router';

export default function RiderRootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#17365D' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#F7F9FC' },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="home" options={{ title: 'RA-07 Rider Home' }} />
      <Stack.Screen name="screen/[id]" options={{ title: 'Yash Rider' }} />
    </Stack>
  );
}
