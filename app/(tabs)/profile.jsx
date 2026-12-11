import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Card } from '../../components/Card';
import { Avatar } from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { uploadImageAsync } from '../../utils/upload';
import { colors } from '../../constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const toast = useToast();
  const { user, profile, updateProfile, logout, configured, refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [university, setUniversity] = useState('');
  const [semester, setSemester] = useState('');
  const [section, setSection] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(profile?.name || user?.displayName || '');
    setUniversity(profile?.university || '');
    setSemester(profile?.semester || '');
    setSection(profile?.section || '');
    setPhotoURL(profile?.photoURL || user?.photoURL || '');
  }, [profile, user]);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      toast.show('Please allow photo access to update your profile picture.', 'error');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled || !user?.uid) return;

    setSaving(true);
    try {
      const url = await uploadImageAsync(result.assets[0].uri, `avatars/${user.uid}.jpg`);
      setPhotoURL(url);
      await updateProfile({ photoURL: url });
      toast.show('Profile photo updated', 'success');
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onSave = async () => {
    if (!name.trim()) {
      toast.show('Please enter your name.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        university: university.trim(),
        semester: semester.trim(),
        section: section.trim(),
      });
      await refreshProfile?.();
      toast.show('Profile saved', 'success');
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onLogout = async () => {
    try {
      await logout();
      toast.show('Signed out', 'info');
    } catch (error) {
      toast.show(error, 'error');
    }
  };

  return (
    <Screen
      title="My profile"
      headerTint="purple"
      right={
        <Pressable
          onPress={onLogout}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: colors.white,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        </Pressable>
      }>
      <Card style={{ marginBottom: 16 }}>
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <Avatar
            uri={photoURL}
            name={name || 'S'}
            size={96}
            editable
            onPress={pickPhoto}
          />
          <Text style={{ marginTop: 10, fontFamily: 'DMSans_700Bold', fontSize: 22, color: colors.ink }}>
            {name || 'Student'}
          </Text>
          <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.inkSoft }}>
            {user?.email || 'No email'}
          </Text>
          {!configured ? (
            <Text style={{ marginTop: 8, fontFamily: 'DMSans_500Medium', fontSize: 12, color: colors.danger }}>
              Firebase keys missing
            </Text>
          ) : null}
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        <Card
          style={{ flex: 1 }}
          color={colors.mint}
          onPress={() => router.push('/(tabs)/notes')}>
          <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 14, color: colors.ink }}>Notes</Text>
          <Text style={{ marginTop: 4, fontSize: 11, color: colors.inkSoft }}>Open notebook</Text>
        </Card>
        <Card
          style={{ flex: 1 }}
          color={colors.peach}
          onPress={() => router.push('/(tabs)/announcements')}>
          <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 14, color: colors.ink }}>Notices</Text>
          <Text style={{ marginTop: 4, fontSize: 11, color: colors.inkSoft }}>Campus updates</Text>
        </Card>
      </View>

      <Card style={{ marginBottom: 16 }}>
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
          value={user?.email || ''}
          onChangeText={() => {}}
          placeholder="Email"
          editable={false}
        />
        <Button title="Save profile" onPress={onSave} loading={saving} variant="purple" />
      </Card>

      <Button title="Sign out" variant="danger" onPress={onLogout} />
    </Screen>
  );
}
