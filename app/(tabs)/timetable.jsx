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
import {
  createClass,
  deleteClass,
  getTimetable,
  updateClass,
} from '../../utils/timetable';
import { daysOfWeek } from '../../constants/theme';

const emptyForm = {
  subject: '',
  teacher: '',
  room: '',
  day: 'Monday',
  startTime: '09:00',
  endTime: '10:00',
};

export default function TimetableScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filterDay, setFilterDay] = useState('All');

  const load = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      setItems(await getTimetable(user.uid));
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not load timetable.');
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
    if (filterDay === 'All') return items;
    return items.filter((i) => i.day === filterDay);
  }, [items, filterDay]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      subject: item.subject || '',
      teacher: item.teacher || '',
      room: item.room || '',
      day: item.day || 'Monday',
      startTime: item.startTime || '09:00',
      endTime: item.endTime || '10:00',
    });
    setModalOpen(true);
  };

  const onSave = async () => {
    if (!form.subject.trim()) {
      Alert.alert('Missing subject', 'Enter a subject name.');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateClass(editing.id, form);
      else await createClass(user.uid, form);
      setModalOpen(false);
      await load();
    } catch (error) {
      Alert.alert('Save failed', error.message || 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = (item) => {
    Alert.alert('Delete class', `Remove ${item.subject}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteClass(item.id);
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
      <Screen title="Timetable" subtitle="Weekly class schedule" loading={loading}>
        <View className="mb-4 flex-row flex-wrap">
          {['All', ...daysOfWeek.slice(0, 5)].map((day) => {
            const active = filterDay === day;
            return (
              <Pressable
                key={day}
                onPress={() => setFilterDay(day)}
                className={`mb-2 mr-2 rounded-full px-3 py-2 ${
                  active ? 'bg-ink-900' : 'bg-paper-100'
                }`}>
                <Text
                  className={`font-sansMedium text-xs ${
                    active ? 'text-white' : 'text-ink-700'
                  }`}>
                  {day === 'All' ? 'All' : day.slice(0, 3)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {filtered.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title="No classes yet"
            subtitle="Tap + to add your first class."
          />
        ) : (
          filtered.map((item) => (
            <Card key={item.id} className="mb-3" onPress={() => openEdit(item)}>
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-sansMedium text-xs uppercase text-teal-600">
                    {item.day}
                  </Text>
                  <Text className="mt-1 font-sansBold text-lg text-ink-900">{item.subject}</Text>
                  <Text className="mt-1 font-sans text-sm text-mist">
                    {item.startTime} – {item.endTime}
                    {item.room ? ` · ${item.room}` : ''}
                  </Text>
                  {item.teacher ? (
                    <Text className="mt-1 font-sans text-sm text-ink-700">{item.teacher}</Text>
                  ) : null}
                </View>
                <Pressable onPress={() => onDelete(item)} hitSlop={8}>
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
        title={editing ? 'Edit class' : 'Add class'}
        onClose={() => setModalOpen(false)}
        onSubmit={onSave}
        loading={saving}
        submitLabel={editing ? 'Update' : 'Add class'}>
        <Input
          label="Subject"
          value={form.subject}
          onChangeText={(subject) => setForm((f) => ({ ...f, subject }))}
          placeholder="Mobile App Development"
        />
        <Input
          label="Teacher"
          value={form.teacher}
          onChangeText={(teacher) => setForm((f) => ({ ...f, teacher }))}
          placeholder="Dr. Khan"
        />
        <Input
          label="Classroom"
          value={form.room}
          onChangeText={(room) => setForm((f) => ({ ...f, room }))}
          placeholder="Lab 3"
        />
        <Text className="mb-2 font-sansMedium text-sm text-ink-700">Day</Text>
        <View className="mb-4 flex-row flex-wrap">
          {daysOfWeek.map((day) => {
            const active = form.day === day;
            return (
              <Pressable
                key={day}
                onPress={() => setForm((f) => ({ ...f, day }))}
                className={`mb-2 mr-2 rounded-full px-3 py-2 ${
                  active ? 'bg-teal-600' : 'bg-paper-100'
                }`}>
                <Text
                  className={`font-sansMedium text-xs ${
                    active ? 'text-white' : 'text-ink-700'
                  }`}>
                  {day.slice(0, 3)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Input
          label="Start time (HH:MM)"
          value={form.startTime}
          onChangeText={(startTime) => setForm((f) => ({ ...f, startTime }))}
          placeholder="09:00"
          autoCapitalize="none"
        />
        <Input
          label="End time (HH:MM)"
          value={form.endTime}
          onChangeText={(endTime) => setForm((f) => ({ ...f, endTime }))}
          placeholder="10:00"
          autoCapitalize="none"
        />
      </FormModal>
    </View>
  );
}
