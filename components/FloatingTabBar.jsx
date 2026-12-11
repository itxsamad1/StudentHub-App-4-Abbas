import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { useOverlay } from '../context/OverlayContext';

const TABS = [
  { name: 'index', href: '/(tabs)', icon: 'grid', iconOutline: 'grid-outline' },
  {
    name: 'timetable',
    href: '/(tabs)/timetable',
    icon: 'calendar',
    iconOutline: 'calendar-outline',
  },
  {
    name: 'tasks',
    href: '/(tabs)/tasks',
    icon: 'document-text',
    iconOutline: 'document-text-outline',
  },
  {
    name: 'groups',
    href: '/(tabs)/groups',
    icon: 'people',
    iconOutline: 'people-outline',
  },
  {
    name: 'profile',
    href: '/(tabs)/profile',
    icon: 'person',
    iconOutline: 'person-outline',
  },
];

export function FloatingTabBar({ state }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isModalOpen } = useOverlay();
  const activeName = state?.routes?.[state.index]?.name;

  if (isModalOpen) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 items-center"
      style={{ bottom: Math.max(insets.bottom, 12) }}>
      <View
        className="flex-row items-center rounded-[28px] px-2 py-2"
        style={{
          backgroundColor: colors.nav,
          gap: 4,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 10,
        }}>
        {TABS.map((tab) => {
          const isFocused = activeName === tab.name;
          return (
            <Pressable
              key={tab.name}
              onPress={() => {
                if (!isFocused) router.push(tab.href);
              }}
              className="h-[48px] w-[48px] items-center justify-center rounded-full"
              style={{ backgroundColor: isFocused ? colors.white : 'transparent' }}>
              <Ionicons
                name={isFocused ? tab.icon : tab.iconOutline}
                size={20}
                color={isFocused ? colors.ink : '#C8C6D6'}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
