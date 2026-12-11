import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Fab } from '../../components/Fab';
import { FormModal } from '../../components/FormModal';
import { Input } from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
} from '../../utils/announcements';

const emptyForm = { title: '', description: '' };

export default function AnnouncementsScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await getAnnouncements());
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not load announcements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onSave = async () => {
    if (!form.title.trim()) {
      Alert.alert('Missing title', 'Enter an announcement title.');
      return;
    }
    setSaving(true);
    try {
      await createAnnouncement(user, form);
      setModalOpen(false);
      setForm(emptyForm);
      await load();
    } catch (error) {
      Alert.alert('Post failed', error.message || 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = (item) => {
    const canDelete = item.createdBy === user?.uid || item.createdBy === 'system';
    if (!canDelete) {
      Alert.alert('Not allowed', 'You can only delete your own announcements.');
      return;
    }

    Alert.alert('Delete announcement', `Remove "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAnnouncement(item.id);
            await load();
          } catch (error) {
            Alert.alert('Delete failed', error.message);
          }
        },
      },
    ]);
  };

  const formatDate = (createdAt) => {
    if (!createdAt?.toDate) return 'Just now';
    try {
      return createdAt.toDate().toLocaleDateString();
    } catch {
      return '';
    }
  };

  return (
    <View className="flex-1">
      <Screen title="Announcements" subtitle="Campus notices & updates" loading={loading}>
        {items.length === 0 ? (
          <EmptyState
            icon="megaphone-outline"
            title="No announcements yet"
            subtitle="Post a campus notice with the + button. First login also seeds sample notices."
          />
        ) : (
          items.map((item) => (
            <Card key={item.id} className="mb-3">
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-sansMedium text-xs uppercase text-teal-600">
                    {item.createdByName || 'Campus'} · {formatDate(item.createdAt)}
                  </Text>
                  <Text className="mt-1 font-sansBold text-lg text-ink-900">{item.title}</Text>
                  <Text className="mt-2 font-sans text-sm leading-5 text-ink-700">
                    {item.description}
                  </Text>
                </View>
                {(item.createdBy === user?.uid || item.createdBy === 'system') && (
                  <Pressable onPress={() => onDelete(item)}>
                    <Text className="font-sansMedium text-sm text-coral-500">Delete</Text>
                  </Pressable>
                )}
              </View>
            </Card>
          ))
        )}
      </Screen>

      <Fab
        onPress={() => {
          setForm(emptyForm);
          setModalOpen(true);
        }}
      />

      <FormModal
        visible={modalOpen}
        title="Post announcement"
        onClose={() => setModalOpen(false)}
        onSubmit={onSave}
        loading={saving}
        submitLabel="Publish">
        <Input
          label="Title"
          value={form.title}
          onChangeText={(title) => setForm((f) => ({ ...f, title }))}
          placeholder="Exam schedule update"
        />
        <Input
          label="Description"
          value={form.description}
          onChangeText={(description) => setForm((f) => ({ ...f, description }))}
          placeholder="Share details for other students…"
          multiline
        />
      </FormModal>
    </View>
  );
}
