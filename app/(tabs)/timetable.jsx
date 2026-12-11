import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/EmptyState';
import { Fab } from '../../components/Fab';
import { FormModal } from '../../components/FormModal';
import { Input } from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  createClass,
  deleteClass,
  formatTime12h,
  getTimetable,
  updateClass,
} from '../../utils/timetable';
import { colors, daysOfWeek } from '../../constants/theme';

const emptyForm = {
  subject: '',
  teacher: '',
  room: '',
  day: 'Monday',
  startTime: '09:00',
  endTime: '10:00',
};

const CARD_COLORS = [colors.mint, colors.lilac, colors.peach, colors.purpleSoft];

function getWeekDays(baseDate = new Date()) {
  const date = new Date(baseDate);
  const day = date.getDay(); // 0 Sun ... 6 Sat
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);
  monday.setHours(12, 0, 0, 0);

  return daysOfWeek.map((name, index) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + index);
    return {
      name,
      short: name.slice(0, 3),
      dateNum: d.getDate(),
      month: d.toLocaleString('en-US', { month: 'short' }),
      fullDate: d,
      key: d.toISOString().slice(0, 10),
      isToday: d.toDateString() === new Date().toDateString(),
    };
  });
}

export default function TimetableScreen() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [weekOffset, setWeekOffset] = useState(0);

  const weekDays = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + weekOffset * 7);
    return getWeekDays(base);
  }, [weekOffset]);

  const todayName = daysOfWeek[(new Date().getDay() + 6) % 7];
  const [selectedDay, setSelectedDay] = useState(todayName);

  const selectedMeta = weekDays.find((d) => d.name === selectedDay) || weekDays[0];

  const load = useCallback(
    async (soft = false) => {
      if (!user?.uid) return;
      if (!soft) setLoading(true);
      try {
        setItems(await getTimetable(user.uid));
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

  const filtered = useMemo(
    () => items.filter((i) => i.day === selectedDay),
    [items, selectedDay]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, day: selectedDay });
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
      toast.show('Please enter the subject name.', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing) await updateClass(editing.id, form);
      else await createClass(user.uid, form);
      setModalOpen(false);
      toast.show(editing ? 'Class updated' : 'Class added', 'success');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (item) => {
    try {
      await deleteClass(item.id);
      toast.show('Class removed', 'info');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen
        title="My schedule"
        subtitle={`${selectedMeta.short} ${selectedMeta.dateNum} ${selectedMeta.month}`}
        loading={loading}
        right={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              onPress={() => setWeekOffset((w) => w - 1)}
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: colors.white,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Ionicons name="chevron-back" size={18} color={colors.ink} />
            </Pressable>
            <Pressable
              onPress={() => setWeekOffset((w) => w + 1)}
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: colors.white,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Ionicons name="chevron-forward" size={18} color={colors.ink} />
            </Pressable>
          </View>
        }>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingBottom: 18 }}>
          {weekDays.map((day) => {
            const active = selectedDay === day.name;
            return (
              <Pressable
                key={day.key}
                onPress={() => setSelectedDay(day.name)}
                style={{
                  width: 64,
                  borderRadius: 20,
                  paddingVertical: 12,
                  alignItems: 'center',
                  backgroundColor: active ? colors.purple : colors.white,
                  borderWidth: day.isToday && !active ? 1.5 : 0,
                  borderColor: colors.purple,
                }}>
                <Text
                  style={{
                    fontFamily: 'DMSans_500Medium',
                    fontSize: 12,
                    color: active ? colors.white : colors.muted,
                  }}>
                  {day.short}
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    fontFamily: 'DMSans_700Bold',
                    fontSize: 18,
                    color: active ? colors.white : colors.ink,
                  }}>
                  {day.dateNum}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {weekOffset !== 0 ? (
          <Pressable onPress={() => setWeekOffset(0)} style={{ marginBottom: 12 }}>
            <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.purpleDeep }}>
              Jump to this week
            </Text>
          </Pressable>
        ) : null}

        {filtered.length === 0 ? (
          <EmptyState
            icon="calendar-outline"
            title={`No classes on ${selectedDay}`}
            subtitle="Tap + to add a class for this day."
          />
        ) : (
          filtered.map((item, index) => {
            const accent = CARD_COLORS[index % CARD_COLORS.length];
            return (
              <Pressable
                key={item.id}
                onPress={() => openEdit(item)}
                style={{ flexDirection: 'row', marginBottom: 16, alignItems: 'stretch' }}>
                <View style={{ width: 64, alignItems: 'center' }}>
                  <Text
                    style={{
                      fontFamily: 'DMSans_700Bold',
                      fontSize: 12,
                      color: colors.ink,
                      textAlign: 'center',
                    }}>
                    {formatTime12h(item.startTime)}
                  </Text>
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      minHeight: 28,
                      marginVertical: 6,
                      backgroundColor: colors.line,
                      borderRadius: 2,
                    }}
                  />
                  <Text
                    style={{
                      fontFamily: 'DMSans_400Regular',
                      fontSize: 11,
                      color: colors.muted,
                      textAlign: 'center',
                    }}>
                    {formatTime12h(item.endTime)}
                  </Text>
                </View>

                <View
                  style={{
                    flex: 1,
                    marginLeft: 10,
                    backgroundColor: accent,
                    borderRadius: 22,
                    paddingVertical: 16,
                    paddingHorizontal: 16,
                    overflow: 'hidden',
                  }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text
                      style={{
                        flex: 1,
                        flexShrink: 1,
                        fontFamily: 'DMSans_700Bold',
                        fontSize: 16,
                        color: colors.ink,
                      }}
                      numberOfLines={1}
                      ellipsizeMode="tail">
                      {item.subject}
                    </Text>
                    <Ionicons name="create-outline" size={16} color={colors.inkSoft} />
                  </View>

                  <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="location-outline" size={14} color={colors.inkSoft} />
                    <Text
                      style={{ fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.inkSoft }}
                      numberOfLines={1}>
                      {item.room ? `Room ${item.room}` : 'Room TBA'}
                    </Text>
                  </View>

                  <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 15,
                        backgroundColor: colors.white,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 12, color: colors.purpleDeep }}>
                        {(item.teacher || 'T').charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={{ flex: 1, fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.ink }}
                      numberOfLines={1}>
                      {item.teacher || 'Teacher TBA'}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </Screen>

      <Fab onPress={openCreate} />

      <FormModal
        visible={modalOpen}
        title={editing ? 'Edit class' : 'Add class'}
        onClose={() => setModalOpen(false)}
        onSubmit={onSave}
        loading={saving}
        submitLabel={editing ? 'Update class' : 'Add class'}>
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
          placeholder="Sir Ahmed"
        />
        <Input
          label="Room"
          value={form.room}
          onChangeText={(room) => setForm((f) => ({ ...f, room }))}
          placeholder="Lab 3"
        />
        <Text style={{ marginBottom: 8, fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.inkSoft }}>
          Day
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          {daysOfWeek.map((day) => {
            const active = form.day === day;
            return (
              <Pressable
                key={day}
                onPress={() => setForm((f) => ({ ...f, day }))}
                style={{
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  backgroundColor: active ? colors.purple : colors.white,
                }}>
                <Text
                  style={{
                    fontFamily: 'DMSans_500Medium',
                    fontSize: 12,
                    color: active ? colors.white : colors.inkSoft,
                  }}>
                  {day.slice(0, 3)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Input
          label="Start time"
          value={form.startTime}
          onChangeText={(startTime) => setForm((f) => ({ ...f, startTime }))}
          placeholder="09:00"
          autoCapitalize="none"
        />
        <Input
          label="End time"
          value={form.endTime}
          onChangeText={(endTime) => setForm((f) => ({ ...f, endTime }))}
          placeholder="10:30"
          autoCapitalize="none"
        />
        {editing ? (
          <Pressable
            onPress={async () => {
              setModalOpen(false);
              await onDelete(editing);
            }}
            style={{
              marginTop: 8,
              marginBottom: 4,
              alignItems: 'center',
              paddingVertical: 12,
            }}>
            <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 14, color: colors.danger }}>
              Delete class
            </Text>
          </Pressable>
        ) : null}
      </FormModal>
    </View>
  );
}
