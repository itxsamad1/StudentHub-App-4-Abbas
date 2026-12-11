import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../constants/theme';

export default function ProfileScreen() {
  const { user, profile, updateProfile, logout, configured } = useAuth();
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(profile?.name || user?.displayName || '');
    setUniversity(profile?.university || '');
  }, [profile, user]);

  const onSave = async () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Enter your name.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), university: university.trim() });
      Alert.alert('Saved', 'Profile updated.');
    } catch (error) {
      Alert.alert('Update failed', error.message || 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const onLogout = () => {
    Alert.alert('Sign out', 'Leave StudentHub on this device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch (error) {
            Alert.alert('Logout failed', error.message);
          }
        },
      },
    ]);
  };

  const initial = (name || user?.email || 'S').charAt(0).toUpperCase();

  return (
    <Screen title="Profile" subtitle="Your student account">
      <LinearGradient
        colors={[colors.ink900, colors.teal700]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 28, padding: 20, marginBottom: 18 }}>
        <View className="h-16 w-16 items-center justify-center rounded-full bg-white/15">
          <Text className="font-displayBold text-3xl text-white">{initial}</Text>
        </View>
        <Text className="mt-4 font-display text-2xl text-white">{name || 'Student'}</Text>
        <Text className="mt-1 font-sans text-sm text-teal-100">{user?.email || 'No email'}</Text>
        {!configured ? (
          <Text className="mt-3 font-sansMedium text-xs text-coral-400">
            Firebase keys are still placeholders.
          </Text>
        ) : null}
      </LinearGradient>

      <Card className="mb-4">
        <Input label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
        <Input
          label="University"
          value={university}
          onChangeText={setUniversity}
          placeholder="University name"
        />
        <Input
          label="Email"
          value={user?.email || ''}
          onChangeText={() => {}}
          placeholder="Email"
          editable={false}
        />
        <Text className="mb-4 -mt-2 font-sans text-xs text-mist">
          Email is managed by Firebase Authentication and cannot be edited here.
        </Text>
        <Button title="Save profile" onPress={onSave} loading={saving} />
      </Card>

      <Button title="Sign out" variant="danger" onPress={onLogout} />
    </Screen>
  );
}
