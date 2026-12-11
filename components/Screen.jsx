import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';

export function Screen({ title, subtitle, children, loading = false, right }) {
  return (
    <SafeAreaView className="flex-1 bg-paper-50" edges={['top']}>
      <View className="flex-row items-start justify-between px-5 pb-2 pt-2">
        <View className="flex-1 pr-3">
          {title ? (
            <Text className="font-displayBold text-3xl text-ink-900">{title}</Text>
          ) : null}
          {subtitle ? (
            <Text className="mt-1 font-sans text-sm text-mist">{subtitle}</Text>
          ) : null}
        </View>
        {right}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.teal600} />
          <Text className="mt-3 font-sans text-sm text-mist">Loading…</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
