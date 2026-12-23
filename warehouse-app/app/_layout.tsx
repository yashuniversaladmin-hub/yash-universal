import { Stack } from 'expo-router';

export default function WarehouseRootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#17365D' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#F7F9FC' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'WH-01 Staff Login' }} />
      <Stack.Screen name="dashboard" options={{ title: 'WH-02 Warehouse Dashboard' }} />
      <Stack.Screen name="screen/membership" options={{ title: 'Membership Barcode Lookup' }} />
      <Stack.Screen name="screen/[id]" options={{ title: 'Yash Warehouse' }} />
    </Stack>
  );
}
