import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

export function EmptyState({ icon = 'file-tray-outline', title, subtitle }) {
  return (
    <View className="items-center justify-center rounded-3xl border border-dashed border-paper-200 bg-paper-50 px-6 py-12">
      <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-teal-50">
        <Ionicons name={icon} size={28} color={colors.teal600} />
      </View>
      <Text className="text-center font-display text-xl text-ink-900">{title}</Text>
      {subtitle ? (
        <Text className="mt-2 text-center font-sans text-sm leading-5 text-mist">{subtitle}</Text>
      ) : null}
    </View>
  );
}
