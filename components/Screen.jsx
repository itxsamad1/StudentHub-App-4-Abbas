import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/theme';
import { SkeletonList } from './Skeleton';

export function Screen({
  title,
  subtitle,
  children,
  loading = false,
  right,
  onSearch,
  scroll = true,
  headerTint = 'light',
}) {
  const isPurple = headerTint === 'purple';

  return (
    <SafeAreaView
      className={`flex-1 ${isPurple ? 'bg-portal-purpleSoft' : 'bg-portal-bg'}`}
      edges={['top']}>
      <KeyboardAvoidingView
        className="flex-1 bg-portal-bg"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <View
          className={`px-5 pb-3.5 pt-2 ${isPurple ? 'bg-portal-purpleSoft' : 'bg-portal-bg'}`}>
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              {title ? (
                <Text className="font-sansBold text-[30px] tracking-tight text-portal-ink">
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text className="mt-1 font-sans text-sm text-portal-soft">{subtitle}</Text>
              ) : null}
            </View>
            <View className="flex-row gap-2">
              {onSearch ? (
                <Pressable
                  onPress={onSearch}
                  className="h-[42px] w-[42px] items-center justify-center rounded-full bg-white">
                  <Ionicons name="search" size={18} color={colors.ink} />
                </Pressable>
              ) : null}
              {right}
            </View>
          </View>
        </View>

        <View className="flex-1 bg-portal-bg">
          {loading ? (
            <View className="pt-2">
              <SkeletonList rows={4} />
            </View>
          ) : scroll ? (
            <ScrollView
              className="flex-1"
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 130 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag">
              {children}
            </ScrollView>
          ) : (
            <View className="flex-1 px-5 pb-[110px]">{children}</View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
