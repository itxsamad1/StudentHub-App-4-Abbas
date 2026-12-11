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
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Avatar } from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { uploadImageAsync } from '../../utils/upload';
import { colors } from '../../constants/theme';

export default function RegisterScreen() {
  const { register, configured } = useAuth();
  const toast = useToast();
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [semester, setSemester] = useState('');
  const [section, setSection] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localPhoto, setLocalPhoto] = useState('');
  const [loading, setLoading] = useState(false);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      toast.show('Please allow photo access to set your profile picture.', 'error');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) {
      setLocalPhoto(result.assets[0].uri);
    }
  };

  const onSubmit = async () => {
    if (!configured) {
      toast.show('App is not connected yet. Ask your teammate to finish setup.', 'error');
      return;
    }
    if (!name.trim() || !email.trim() || password.length < 6) {
      toast.show('Please fill name, email, and a password of at least 6 characters.', 'error');
      return;
    }
    if (!semester.trim() || !section.trim()) {
      toast.show('Please enter your semester and section.', 'error');
      return;
    }

    setLoading(true);
    try {
      const user = await register({
        name,
        email,
        password,
        university,
        semester,
        section,
        photoURL: '',
      });

      if (localPhoto && user?.uid) {
        try {
          const photoURL = await uploadImageAsync(localPhoto, `avatars/${user.uid}.jpg`);
          const { updateUserProfile } = await import('../../utils/auth');
          await updateUserProfile(user.uid, { photoURL });
          await user.reload?.();
        } catch {
          toast.show('Account created, but photo could not be uploaded. You can add it later in Profile.', 'info');
        }
      }

      toast.show('Account created successfully', 'success');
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
            Join campus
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
            Create your academic workspace in under a minute.
          </Text>

          <View style={{ backgroundColor: colors.white, borderRadius: 28, padding: 18 }}>
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
              <Avatar
                uri={localPhoto}
                name={name || 'A'}
                size={88}
                editable
                onPress={pickPhoto}
              />
              <Text style={{ marginTop: 8, fontFamily: 'DMSans_500Medium', fontSize: 12, color: colors.muted }}>
                Tap to add profile photo
              </Text>
            </View>

            <Input label="Full name" value={name} onChangeText={setName} placeholder="Ali Khan" />
            <Input
              label="University"
              value={university}
              onChangeText={setUniversity}
              placeholder="University of Punjab"
            />
            <Input
              label="Semester"
              value={semester}
              onChangeText={setSemester}
              placeholder="5th Semester"
            />
            <Input
              label="Section"
              value={section}
              onChangeText={setSection}
              placeholder="Section A"
            />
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
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
            />

            <Button title="Sign up" onPress={onSubmit} loading={loading} variant="purple" />

            <View style={{ marginTop: 18, flexDirection: 'row', justifyContent: 'center' }}>
              <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.muted }}>
                Already enrolled?{' '}
              </Text>
              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 13, color: colors.purpleDeep }}>
                    Login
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
