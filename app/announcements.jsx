import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Fab } from '../components/Fab';
import { FormModal } from '../components/FormModal';
import { Input } from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
} from '../utils/announcements';
import { colors } from '../constants/theme';

const emptyForm = { title: '', description: '' };

export default function AnnouncementsScreen() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async (soft = false) => {
    if (!soft) setLoading(true);
    try {
      setItems(await getAnnouncements());
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(items.length > 0);
    }, [load])
  );

  const onSave = async () => {
    if (!form.title.trim()) {
      toast.show('Please enter a notice title.', 'error');
      return;
    }
    setSaving(true);
    try {
      await createAnnouncement(user, form);
      setModalOpen(false);
      setForm(emptyForm);
      toast.show('Notice published', 'success');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (item) => {
    const canDelete = item.createdBy === user?.uid || item.createdBy === 'system';
    if (!canDelete) {
      toast.show('You can only delete your own notices.', 'error');
      return;
    }
    try {
      await deleteAnnouncement(item.id);
      toast.show('Notice deleted', 'info');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    }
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
    <View style={{ flex: 1 }}>
      <Screen
        title="Notifications"
        subtitle="Campus notices"
        loading={loading}
        right={
          <Pressable
            onPress={() => router.back()}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: colors.white,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="arrow-back" size={18} color={colors.ink} />
          </Pressable>
        }>
        {items.length === 0 ? (
          <EmptyState
            icon="megaphone-outline"
            title="No notices yet"
            subtitle="Tap + to post a campus notice for other students."
          />
        ) : (
          items.map((item, index) => (
            <Card
              key={item.id}
              color={[colors.white, colors.purpleSoft, colors.mint][index % 3]}
              style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text
                  style={{
                    fontFamily: 'DMSans_500Medium',
                    fontSize: 11,
                    color: colors.purpleDeep,
                    textTransform: 'uppercase',
                  }}>
                  {item.createdByName || 'Campus'} · {formatDate(item.createdAt)}
                </Text>
                {(item.createdBy === user?.uid || item.createdBy === 'system') && (
                  <Pressable
                    onPress={() => onDelete(item)}
                    hitSlop={8}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 12,
                      backgroundColor: '#FDECEC',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </Pressable>
                )}
              </View>
              <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 18, color: colors.ink }}>
                {item.title}
              </Text>
              <Text
                style={{
                  marginTop: 8,
                  fontFamily: 'DMSans_400Regular',
                  fontSize: 13,
                  lineHeight: 20,
                  color: colors.inkSoft,
                }}>
                {item.description}
              </Text>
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
        title="Post notice"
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
