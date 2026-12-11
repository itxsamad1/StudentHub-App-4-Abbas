import { Redirect, Tabs } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { FloatingTabBar } from '../../components/FloatingTabBar';
import { colors } from '../../constants/theme';

export default function TabsLayout() {
  const { user, loading, configured } = useAuth();

  if (!loading && configured && !user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="timetable" options={{ title: 'Schedule' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="groups" options={{ title: 'Groups' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      <Tabs.Screen name="notes" options={{ href: null }} />
      <Tabs.Screen name="announcements" options={{ href: null }} />
      <Tabs.Screen name="group/[id]" options={{ href: null }} />
    </Tabs>
  );
}
