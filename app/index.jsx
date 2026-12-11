import { Redirect } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../constants/theme';

export default function Index() {
  const { user, loading, configured } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.purpleSoft,
        }}>
        <ActivityIndicator size="large" color={colors.purpleDeep} />
        <Text
          style={{
            marginTop: 14,
            fontFamily: 'DMSans_500Medium',
            fontSize: 14,
            color: colors.inkSoft,
          }}>
          Opening StudentHub…
        </Text>
      </View>
    );
  }

  if (configured && user) return <Redirect href="/(tabs)" />;
  return <Redirect href="/(auth)/login" />;
}
