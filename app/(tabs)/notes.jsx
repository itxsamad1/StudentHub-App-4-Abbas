import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Fab } from '../../components/Fab';
import { FormModal } from '../../components/FormModal';
import { Input } from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { createNote, deleteNote, getNotes, updateNote } from '../../utils/notes';

const emptyForm = { title: '', content: '', subject: 'General' };

export default function NotesScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      setItems(await getNotes(user.uid));
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not load notes.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (n) =>
        n.title?.toLowerCase().includes(q) ||
        n.content?.toLowerCase().includes(q) ||
        n.subject?.toLowerCase().includes(q)
    );
  }, [items, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      content: item.content || '',
      subject: item.subject || 'General',
    });
    setModalOpen(true);
  };

  const onSave = async () => {
    if (!form.title.trim()) {
      Alert.alert('Missing title', 'Enter a note title.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateNote(editing.id, form);
      else await createNote(user.uid, form);
      setModalOpen(false);
      await load();
    } catch (error) {
      Alert.alert('Save failed', error.message || 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = (item) => {
    Alert.alert('Delete note', `Remove "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteNote(item.id);
            await load();
          } catch (error) {
            Alert.alert('Delete failed', error.message);
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1">
      <Screen title="Notes" subtitle="Digital study notebook" loading={loading}>
        <Input
          label="Search"
          value={search}
          onChangeText={setSearch}
          placeholder="Search by title, subject, or content"
          autoCapitalize="none"
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon="document-text-outline"
            title={search ? 'No matching notes' : 'No notes yet'}
            subtitle="Tap + to capture a study note."
          />
        ) : (
          filtered.map((item) => (
            <Card key={item.id} className="mb-3" onPress={() => openEdit(item)}>
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-sansMedium text-xs uppercase text-teal-600">
                    {item.subject}
                  </Text>
                  <Text className="mt-1 font-sansBold text-lg text-ink-900">{item.title}</Text>
                  {item.content ? (
                    <Text className="mt-1 font-sans text-sm leading-5 text-mist" numberOfLines={3}>
                      {item.content}
                    </Text>
                  ) : null}
                </View>
                <Pressable onPress={() => onDelete(item)}>
                  <Text className="font-sansMedium text-sm text-coral-500">Delete</Text>
                </Pressable>
              </View>
            </Card>
          ))
        )}
      </Screen>

      <Fab onPress={openCreate} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit note' : 'New note'}
        onClose={() => setModalOpen(false)}
        onSubmit={onSave}
        loading={saving}
        submitLabel={editing ? 'Update' : 'Save note'}>
        <Input
          label="Title"
          value={form.title}
          onChangeText={(title) => setForm((f) => ({ ...f, title }))}
          placeholder="Lecture 4 summary"
        />
        <Input
          label="Subject"
          value={form.subject}
          onChangeText={(subject) => setForm((f) => ({ ...f, subject }))}
          placeholder="Algorithms"
        />
        <Input
          label="Content"
          value={form.content}
          onChangeText={(content) => setForm((f) => ({ ...f, content }))}
          placeholder="Write your notes…"
          multiline
        />
      </FormModal>
    </View>
  );
}
