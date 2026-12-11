import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { colors } from '../../constants/theme';

export default function LoginScreen() {
  const { login, configured } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!configured) {
      toast.show('App is not connected yet. Ask your teammate to finish setup.', 'error');
      return;
    }
    if (!email.trim() || !password) {
      toast.show('Please enter your email and password.', 'error');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      toast.show('Welcome back!', 'success');
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.purpleSoft }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 22 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag">
          <Text
            style={{
              fontFamily: 'DMSans_500Medium',
              fontSize: 12,
              letterSpacing: 2,
              color: colors.purpleDeep,
              textTransform: 'uppercase',
            }}>
            StudentHub
          </Text>
          <Text
            style={{
              marginTop: 10,
              fontFamily: 'DMSans_700Bold',
              fontSize: 34,
              color: colors.ink,
            }}>
            Welcome back
          </Text>
          <Text
            style={{
              marginTop: 8,
              marginBottom: 22,
              fontFamily: 'DMSans_400Regular',
              fontSize: 14,
              lineHeight: 22,
              color: colors.inkSoft,
            }}>
            Sign in to manage schedule, tasks, notes and campus updates.
          </Text>

          <View style={{ backgroundColor: colors.white, borderRadius: 28, padding: 18 }}>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="ali.khan@gmail.com"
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

            <Button title="Login" onPress={onSubmit} loading={loading} variant="purple" />

            <View style={{ marginTop: 18, flexDirection: 'row', justifyContent: 'center' }}>
              <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.muted }}>
                New here?{' '}
              </Text>
              <Link href="/(auth)/register" asChild>
                <Pressable>
                  <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: colors.purpleDeep }}>
                    Sign up
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
