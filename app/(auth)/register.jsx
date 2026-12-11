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

export default function RegisterScreen() {
  const { register, configured } = useAuth();
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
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
    if (!name.trim() || !email.trim() || password.length < 6) {
      Alert.alert(
        'Check your details',
        'Name, email, and a password of at least 6 characters are required.'
      );
      return;
    }

    setLoading(true);
    try {
      await register({ name, email, password, university });
    } catch (error) {
      Alert.alert('Registration failed', error.message || 'Try again.');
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
            <View className="mb-8">
              <Text className="font-sansMedium text-sm uppercase tracking-[3px] text-teal-100">
                StudentHub
              </Text>
              <Text className="mt-3 font-displayBold text-4xl text-white">Join campus</Text>
              <Text className="mt-3 max-w-[300px] font-sans text-base leading-6 text-teal-100/80">
                Create your academic workspace in under a minute.
              </Text>
            </View>

            <View className="rounded-[28px] bg-paper-50 p-5">
              <Input label="Full name" value={name} onChangeText={setName} placeholder="Alex Rivera" />
              <Input
                label="University"
                value={university}
                onChangeText={setUniversity}
                placeholder="Your university"
              />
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
                placeholder="At least 6 characters"
                secureTextEntry
                autoCapitalize="none"
              />
              <Button title="Create account" onPress={onSubmit} loading={loading} />

              <View className="mt-5 flex-row justify-center">
                <Text className="font-sans text-sm text-mist">Already enrolled? </Text>
                <Link href="/(auth)/login" asChild>
                  <Pressable>
                    <Text className="font-sansBold text-sm text-teal-600">Sign in</Text>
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
