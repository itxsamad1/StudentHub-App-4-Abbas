import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { colors } from '../constants/theme';

const VARIANTS = {
  primary: {
    bg: colors.ink,
    text: colors.white,
  },
  purple: {
    bg: colors.purple,
    text: colors.white,
  },
  danger: {
    bg: colors.danger,
    text: colors.white,
  },
  ghost: {
    bg: colors.white,
    text: colors.ink,
    borderWidth: 1,
    borderColor: colors.line,
  },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}) {
  const theme = VARIANTS[variant] || VARIANTS.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          minHeight: 56,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 18,
          paddingVertical: 16,
          paddingHorizontal: 18,
          backgroundColor: theme.bg,
          borderWidth: theme.borderWidth || 0,
          borderColor: theme.borderColor || 'transparent',
          opacity: disabled || loading ? 0.55 : 1,
          marginTop: 4,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={theme.text} />
      ) : (
        <Text
          style={{
            color: theme.text,
            fontFamily: 'DMSans_700Bold',
            fontSize: 16,
            fontWeight: '700',
          }}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
