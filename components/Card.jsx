import { Pressable, View } from 'react-native';
import { colors } from '../constants/theme';

export function Card({ children, onPress, style, color = colors.white, className = '' }) {
  const baseClass = `rounded-3xl p-[18px] ${className}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={baseClass}
        style={({ pressed }) => [
          {
            backgroundColor: color,
            shadowColor: '#1C1B2E',
            shadowOpacity: 0.05,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 2,
            opacity: pressed ? 0.94 : 1,
          },
          style,
        ]}>
        {children}
      </Pressable>
    );
  }

  return (
    <View
      className={baseClass}
      style={[
        {
          backgroundColor: color,
          shadowColor: '#1C1B2E',
          shadowOpacity: 0.05,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        },
        style,
      ]}>
      {children}
    </View>
  );
}
