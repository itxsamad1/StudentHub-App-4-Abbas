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
import { useToast } from '../../context/ToastContext';
import {
  createTask,
  deleteTask,
  getTasks,
  toggleTaskComplete,
  updateTask,
} from '../../utils/tasks';
import { colors, priorities } from '../../constants/theme';

const emptyForm = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  completed: false,
};

const FILTERS = [
  { key: 'All', label: 'All task' },
  { key: 'Pending', label: 'To do' },
  { key: 'High', label: 'In progress' },
  { key: 'Completed', label: 'Done' },
];

export default function TasksScreen() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async (soft = false) => {
    if (!user?.uid) return;
    if (!soft) setLoading(true);
    try {
      setItems(await getTasks(user.uid));
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useFocusEffect(
    useCallback(() => {
      load(items.length > 0);
    }, [load])
  );

  const filtered = useMemo(() => {
    if (filter === 'Pending') return items.filter((t) => !t.completed);
    if (filter === 'Completed') return items.filter((t) => t.completed);
    if (filter === 'High') return items.filter((t) => !t.completed && t.priority === 'High');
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
      toast.show('Please enter a task title.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateTask(editing.id, form);
      else await createTask(user.uid, form);
      setModalOpen(false);
      toast.show(editing ? 'Task updated' : 'Task added', 'success');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onToggle = async (item) => {
    try {
      await toggleTaskComplete(item.id, !item.completed);
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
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
            toast.show('Task removed', 'info');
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
      <Screen title="My tasks" loading={loading} onSearch={() => {}}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setFilter(item.key)}
                style={{
                  borderRadius: 999,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  backgroundColor: active ? colors.ink : colors.white,
                }}>
                <Text
                  style={{
                    fontFamily: 'DMSans_500Medium',
                    fontSize: 13,
                    color: active ? colors.white : colors.inkSoft,
                  }}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}>
          <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.inkSoft }}>
            Filters
          </Text>
          <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.inkSoft }}>
            {filtered.length} shown
          </Text>
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="checkbox-outline"
            title="No tasks here yet"
            subtitle="Tap + to create an assignment. You can set priority and due dates."
          />
        ) : (
          filtered.map((item) => {
            const progress = item.completed ? 100 : item.priority === 'High' ? 65 : item.priority === 'Medium' ? 35 : 15;
            return (
              <Card key={item.id} style={{ marginBottom: 14 }} onPress={() => openEdit(item)}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <PriorityBadge priority={item.priority} completed={item.completed} />
                  <Pressable onPress={() => onToggle(item)} hitSlop={10}>
                    <Ionicons
                      name={item.completed ? 'checkmark-circle' : 'ellipse-outline'}
                      size={24}
                      color={item.completed ? colors.success : colors.muted}
                    />
                  </Pressable>
                </View>
                <Text
                  style={{
                    marginTop: 12,
                    fontFamily: 'DMSans_700Bold',
                    fontSize: 20,
                    color: colors.ink,
                    textDecorationLine: item.completed ? 'line-through' : 'none',
                  }}>
                  {item.title}
                </Text>
                <Text
                  style={{
                    marginTop: 6,
                    fontFamily: 'DMSans_400Regular',
                    fontSize: 13,
                    color: colors.inkSoft,
                  }}>
                  {item.description || 'General assignment'}
                </Text>
                <View
                  style={{
                    marginTop: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="calendar-outline" size={14} color={colors.muted} />
                    <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted }}>
                      {item.dueDate || 'No due date'}
                    </Text>
                  </View>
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
                <View
                  style={{
                    marginTop: 14,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: colors.line,
                    overflow: 'hidden',
                  }}>
                  <View
                    style={{
                      width: `${progress}%`,
                      height: '100%',
                      borderRadius: 999,
                      backgroundColor: item.completed ? colors.success : colors.purple,
                    }}
                  />
                </View>
              </Card>
            );
          })
        )}
      </Screen>

      <Fab onPress={openCreate} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit task' : 'New task'}
        onClose={() => setModalOpen(false)}
        onSubmit={onSave}
        loading={saving}
        submitLabel={editing ? 'Update task' : 'Create task'}>
        <Input
          label="Title"
          value={form.title}
          onChangeText={(title) => setForm((f) => ({ ...f, title }))}
          placeholder="Read poem & answer questions"
        />
        <Input
          label="Subject / description"
          value={form.description}
          onChangeText={(description) => setForm((f) => ({ ...f, description }))}
          placeholder="English Literature"
          multiline
        />
        <Input
          label="Due date (YYYY-MM-DD)"
          value={form.dueDate}
          onChangeText={(dueDate) => setForm((f) => ({ ...f, dueDate }))}
          placeholder="2026-12-15"
          autoCapitalize="none"
        />
        <Text
          style={{
            marginBottom: 8,
            fontFamily: 'DMSans_500Medium',
            fontSize: 13,
            color: colors.inkSoft,
          }}>
          Priority
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          {priorities.map((priority) => {
            const active = form.priority === priority;
            return (
              <Pressable
                key={priority}
                onPress={() => setForm((f) => ({ ...f, priority }))}
                style={{
                  borderRadius: 999,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  backgroundColor: active ? colors.purple : colors.white,
                }}>
                <Text
                  style={{
                    fontFamily: 'DMSans_500Medium',
                    fontSize: 13,
                    color: active ? colors.white : colors.inkSoft,
                  }}>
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
