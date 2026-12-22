import { Tabs } from 'expo-router';
import { COLORS } from '../../src/theme';
import { useApp } from '../../src/AppContext';

export default function TabsLayout() {
  const { lang } = useApp();
  const ar = lang === 'ar';

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: '#FFF',
        tabBarActiveTintColor: COLORS.action,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border },
      }}
    >
      <Tabs.Screen name="home" options={{ title: ar ? 'الرئيسية' : 'Home' }} />
      <Tabs.Screen name="categories" options={{ title: ar ? 'الأقسام' : 'Categories' }} />
      <Tabs.Screen name="search" options={{ title: ar ? 'بحث' : 'Search' }} />
      <Tabs.Screen name="cart" options={{ title: ar ? 'السلة' : 'Cart' }} />
      <Tabs.Screen name="profile" options={{ title: ar ? 'حسابي' : 'Profile' }} />
    </Tabs>
  );
}
