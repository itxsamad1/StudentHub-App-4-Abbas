import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { colors } from '../constants/theme';

function Bone({ height = 16, width = '100%', radius = 12, style }) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          height,
          width,
          borderRadius: radius,
          backgroundColor: colors.line,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function SkeletonList({ rows = 3 }) {
  return (
    <View style={{ gap: 14, paddingHorizontal: 20 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <View
          key={i}
          style={{
            backgroundColor: colors.white,
            borderRadius: 24,
            padding: 18,
            gap: 12,
          }}>
          <Bone height={18} width="38%" radius={999} />
          <Bone height={22} width="86%" />
          <Bone height={14} width="55%" />
          <Bone height={10} width="100%" radius={999} />
        </View>
      ))}
    </View>
  );
}
