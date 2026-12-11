import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Fab } from '../../components/Fab';
import { FormModal } from '../../components/FormModal';
import { Input } from '../../components/Input';
import { PriorityBadge } from '../../components/PriorityBadge';
import { useAuth } from '../../context/AuthContext';
import {
  createTask,
  deleteTask,
  getTasks,
  toggleTaskComplete,
  updateTask,
} from '../../utils/tasks';
import { priorities, colors } from '../../constants/theme';

const emptyForm = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  completed: false,
};

export default function TasksScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      setItems(await getTasks(user.uid));
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not load tasks.');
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
    if (filter === 'Pending') return items.filter((t) => !t.completed);
    if (filter === 'Completed') return items.filter((t) => t.completed);
    return items;
  }, [items, filter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || '',
      description: item.description || '',
      dueDate: item.dueDate || '',
      priority: item.priority || 'Medium',
      completed: !!item.completed,
    });
    setModalOpen(true);
  };

  const onSave = async () => {
    if (!form.title.trim()) {
      Alert.alert('Missing title', 'Enter a task title.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateTask(editing.id, form);
      else await createTask(user.uid, form);
      setModalOpen(false);
      await load();
    } catch (error) {
      Alert.alert('Save failed', error.message || 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const onToggle = async (item) => {
    try {
      await toggleTaskComplete(item.id, !item.completed);
      await load();
    } catch (error) {
      Alert.alert('Update failed', error.message);
    }
  };

  const onDelete = (item) => {
    Alert.alert('Delete task', `Remove "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(item.id);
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
      <Screen title="Tasks" subtitle="Assignments & deadlines" loading={loading}>
        <View className="mb-4 flex-row">
          {['All', 'Pending', 'Completed'].map((key) => {
            const active = filter === key;
            return (
              <Pressable
                key={key}
                onPress={() => setFilter(key)}
                className={`mr-2 rounded-full px-4 py-2 ${
                  active ? 'bg-ink-900' : 'bg-paper-100'
                }`}>
                <Text
                  className={`font-sansMedium text-sm ${
                    active ? 'text-white' : 'text-ink-700'
                  }`}>
                  {key}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="checkbox-outline"
            title="No tasks here"
            subtitle="Tap + to create an assignment."
          />
        ) : (
          filtered.map((item) => (
            <Card key={item.id} className="mb-3" onPress={() => openEdit(item)}>
              <View className="flex-row items-start">
                <Pressable onPress={() => onToggle(item)} className="mr-3 mt-0.5" hitSlop={8}>
                  <Ionicons
                    name={item.completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={26}
                    color={item.completed ? colors.success : colors.mist}
                  />
                </Pressable>
                <View className="flex-1">
                  <View className="flex-row items-start justify-between">
                    <Text
                      className={`flex-1 pr-2 font-sansBold text-base ${
                        item.completed ? 'text-mist line-through' : 'text-ink-900'
                      }`}>
                      {item.title}
                    </Text>
                    <PriorityBadge priority={item.priority} />
                  </View>
                  {item.description ? (
                    <Text className="mt-1 font-sans text-sm text-mist" numberOfLines={2}>
                      {item.description}
                    </Text>
                  ) : null}
                  <View className="mt-2 flex-row items-center justify-between">
                    <Text className="font-sans text-xs text-ink-700">
                      {item.dueDate ? `Due ${item.dueDate}` : 'No due date'}
                    </Text>
                    <Pressable onPress={() => onDelete(item)}>
                      <Text className="font-sansMedium text-xs text-coral-500">Delete</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </Card>
          ))
        )}
      </Screen>

      <Fab onPress={openCreate} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit task' : 'New task'}
        onClose={() => setModalOpen(false)}
        onSubmit={onSave}
        loading={saving}
        submitLabel={editing ? 'Update' : 'Create task'}>
        <Input
          label="Title"
          value={form.title}
          onChangeText={(title) => setForm((f) => ({ ...f, title }))}
          placeholder="Project submission"
        />
        <Input
          label="Description"
          value={form.description}
          onChangeText={(description) => setForm((f) => ({ ...f, description }))}
          placeholder="Details…"
          multiline
        />
        <Input
          label="Due date (YYYY-MM-DD)"
          value={form.dueDate}
          onChangeText={(dueDate) => setForm((f) => ({ ...f, dueDate }))}
          placeholder="2026-12-15"
          autoCapitalize="none"
        />
        <Text className="mb-2 font-sansMedium text-sm text-ink-700">Priority</Text>
        <View className="mb-4 flex-row">
          {priorities.map((priority) => {
            const active = form.priority === priority;
            return (
              <Pressable
                key={priority}
                onPress={() => setForm((f) => ({ ...f, priority }))}
                className={`mr-2 rounded-full px-4 py-2 ${
                  active ? 'bg-teal-600' : 'bg-paper-100'
                }`}>
                <Text
                  className={`font-sansMedium text-sm ${
                    active ? 'text-white' : 'text-ink-700'
                  }`}>
                  {priority}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </FormModal>
    </View>
  );
}
