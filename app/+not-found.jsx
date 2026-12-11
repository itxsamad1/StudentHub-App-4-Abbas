import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center bg-paper-50 px-6">
        <Text className="font-displayBold text-3xl text-ink-900">Oops</Text>
        <Text className="mt-2 font-sans text-base text-mist">This screen does not exist.</Text>
        <Link href="/" className="mt-6">
          <Text className="font-sansBold text-teal-600">Go home</Text>
        </Link>
      </View>
    </>
  );
}
