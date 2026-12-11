import { Redirect } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../constants/theme';

export default function Index() {
  const { user, loading, bootstrapping, configured } = useAuth();

  if (loading || bootstrapping) {
    return (
      <View className="flex-1 items-center justify-center bg-ink-900">
        <ActivityIndicator size="large" color={colors.teal400} />
        <Text className="mt-4 font-sansMedium text-base text-teal-100">
          {bootstrapping ? 'Preparing your workspace…' : 'Starting StudentHub…'}
        </Text>
      </View>
    );
  }

  if (configured && user) return <Redirect href="/(tabs)" />;
  return <Redirect href="/(auth)/login" />;
}
