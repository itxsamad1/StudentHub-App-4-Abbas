import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';

export function EmptyState({ icon = 'file-tray-outline', title, subtitle }) {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 24,
        backgroundColor: colors.white,
        paddingHorizontal: 22,
        paddingVertical: 36,
      }}>
      <View
        style={{
          width: 58,
          height: 58,
          borderRadius: 29,
          backgroundColor: colors.purpleSoft,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 14,
        }}>
        <Ionicons name={icon} size={26} color={colors.purpleDeep} />
      </View>
      <Text
        style={{
          fontFamily: 'DMSans_700Bold',
          fontSize: 17,
          color: colors.ink,
          textAlign: 'center',
        }}>
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={{
            marginTop: 8,
            fontFamily: 'DMSans_400Regular',
            fontSize: 13,
            lineHeight: 20,
            color: colors.inkSoft,
            textAlign: 'center',
          }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
