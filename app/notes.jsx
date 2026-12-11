import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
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
import { createNote, deleteNote, getNotes, updateNote } from '../utils/notes';
import { colors } from '../constants/theme';

const emptyForm = { title: '', content: '', subject: 'General' };

export default function NotesScreen() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(
    async (soft = false) => {
      if (!user?.uid) return;
      if (!soft) setLoading(true);
      try {
        setItems(await getNotes(user.uid));
      } catch (error) {
        toast.show(error, 'error');
      } finally {
        setLoading(false);
      }
    },
    [user?.uid]
  );

  useFocusEffect(
    useCallback(() => {
      load(items.length > 0);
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
      toast.show('Please enter a note title.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateNote(editing.id, form);
      else await createNote(user.uid, form);
      setModalOpen(false);
      toast.show(editing ? 'Note updated' : 'Note saved', 'success');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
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
            toast.show('Note removed', 'info');
            await load(true);
          } catch (error) {
            toast.show(error, 'error');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen
        title="My notes"
        subtitle="Study notebook"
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
        <Input
          label="Search notes"
          value={search}
          onChangeText={setSearch}
          placeholder="Search by title, subject, or content"
          autoCapitalize="none"
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon="document-text-outline"
            title={search ? 'No matching notes' : 'No notes yet'}
            subtitle="Tap + to capture lecture notes by subject."
          />
        ) : (
          filtered.map((item, index) => (
            <Card
              key={item.id}
              color={[colors.white, colors.lilac, colors.mint, colors.peach][index % 4]}
              style={{ marginBottom: 12 }}
              onPress={() => openEdit(item)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text
                  style={{
                    fontFamily: 'DMSans_500Medium',
                    fontSize: 11,
                    color: colors.purpleDeep,
                    textTransform: 'uppercase',
                  }}>
                  {item.subject}
                </Text>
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
              </View>
              <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 18, color: colors.ink }}>
                {item.title}
              </Text>
              {item.content ? (
                <Text
                  numberOfLines={3}
                  style={{
                    marginTop: 6,
                    fontFamily: 'DMSans_400Regular',
                    fontSize: 13,
                    lineHeight: 20,
                    color: colors.inkSoft,
                  }}>
                  {item.content}
                </Text>
              ) : null}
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
        submitLabel={editing ? 'Update note' : 'Save note'}>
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
