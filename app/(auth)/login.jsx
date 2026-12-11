import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../constants/theme';

export default function LoginScreen() {
  const { login, configured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!configured) {
      Alert.alert(
        'Firebase not configured',
        'Paste your Firebase Web config into .env, then restart with: npx expo start -c'
      );
      return;
    }
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Enter email and password.');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
    } catch (error) {
      Alert.alert('Login failed', error.message || 'Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[colors.ink950, colors.ink800, colors.teal700]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}>
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1">
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
            keyboardShouldPersistTaps="handled">
            <View className="mb-10">
              <Text className="font-sansMedium text-sm uppercase tracking-[3px] text-teal-100">
                StudentHub
              </Text>
              <Text className="mt-3 font-displayBold text-4xl text-white">Welcome back</Text>
              <Text className="mt-3 max-w-[280px] font-sans text-base leading-6 text-teal-100/80">
                Sign in to manage classes, assignments, notes, and campus updates.
              </Text>
            </View>

            <View className="rounded-[28px] bg-paper-50 p-5">
              {!configured ? (
                <View className="mb-4 rounded-2xl bg-coral-500/15 p-3">
                  <Text className="font-sansMedium text-sm text-coral-600">
                    Firebase keys are placeholders. Update `.env` before demo.
                  </Text>
                </View>
              ) : null}

              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@university.edu"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
                autoCapitalize="none"
              />
              <Button title="Sign in" onPress={onSubmit} loading={loading} />

              <View className="mt-5 flex-row justify-center">
                <Text className="font-sans text-sm text-mist">New here? </Text>
                <Link href="/(auth)/register" asChild>
                  <Pressable>
                    <Text className="font-sansBold text-sm text-teal-600">Create account</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
