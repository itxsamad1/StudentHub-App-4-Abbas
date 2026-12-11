import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

export function Fab({ onPress, icon = 'add' }) {
  return (
    <Pressable
      onPress={onPress}
      className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full bg-teal-600 shadow-lg"
      style={({ pressed }) => [
        { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
      ]}>
      <Ionicons name={icon} size={28} color={colors.white} />
    </Pressable>
  );
}
