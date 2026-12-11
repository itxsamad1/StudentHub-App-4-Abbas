import { ActivityIndicator, Pressable, Text } from 'react-native';
import { colors } from '../constants/theme';

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
}) {
  const base = 'items-center justify-center rounded-2xl px-5 py-4';
  const variants = {
    primary: 'bg-teal-600',
    danger: 'bg-coral-500',
    ghost: 'border border-ink-700/15 bg-transparent',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      className={`${base} ${variants[variant] || variants.primary} ${
        disabled || loading ? 'opacity-60' : ''
      } ${className}`}
      style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}>
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? colors.ink900 : colors.white} />
      ) : (
        <Text
          className={`font-sansBold text-base ${
            variant === 'ghost' ? 'text-ink-900' : 'text-white'
          }`}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
