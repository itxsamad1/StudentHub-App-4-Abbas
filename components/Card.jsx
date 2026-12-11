import { Pressable, View } from 'react-native';

export function Card({ children, onPress, className = '' }) {
  const classes = `rounded-3xl border border-paper-200 bg-white p-4 ${className}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={classes}
        style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}>
        {children}
      </Pressable>
    );
  }

  return <View className={classes}>{children}</View>;
}
