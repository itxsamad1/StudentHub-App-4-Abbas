import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

export function Avatar({ uri, name = 'S', size = 64, onPress, editable = false }) {
  const initial = (name || 'S').charAt(0).toUpperCase();
  const radius = size * 0.32;

  const body = (
    <View style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden' }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : (
        <View
          style={{
            width: size,
            height: size,
            backgroundColor: colors.purpleSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text
            style={{
              fontFamily: 'DMSans_700Bold',
              fontSize: size * 0.38,
              color: colors.purpleDeep,
            }}>
            {initial}
          </Text>
        </View>
      )}
      {editable ? (
        <View
          style={{
            position: 'absolute',
            right: 2,
            bottom: 2,
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: colors.ink,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Ionicons name="camera" size={12} color={colors.white} />
        </View>
      ) : null}
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{body}</Pressable>;
  }
  return body;
}
