import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { PriorityBadge } from '../../components/PriorityBadge';
import { useAuth } from '../../context/AuthContext';
import { getTodayClasses } from '../../utils/timetable';
import { getPendingTasks } from '../../utils/tasks';
import { getRecentNotes } from '../../utils/notes';
import { getAnnouncements } from '../../utils/announcements';
import { colors } from '../../constants/theme';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen() {
  const { user, profile, configured } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [todayClasses, setTodayClasses] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const load = useCallback(async () => {
    if (!user?.uid || !configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [classes, tasks, recentNotes, notices] = await Promise.all([
        getTodayClasses(user.uid),
        getPendingTasks(user.uid),
        getRecentNotes(user.uid, 3),
        getAnnouncements(3),
      ]);
      setTodayClasses(classes);
      setPendingTasks(tasks);
      setNotes(recentNotes);
      setAnnouncements(notices);
    } catch (error) {
      console.warn(error);
    } finally {
      setLoading(false);
    }
  }, [user?.uid, configured]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const name = profile?.name || user?.displayName || 'Student';

  return (
    <Screen title={`${greeting()}!`} subtitle={`Welcome back, ${name}`} loading={loading}>
      <LinearGradient
        colors={[colors.ink900, colors.teal700]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 28, padding: 20, marginBottom: 18 }}>
        <Text className="font-sansMedium text-sm text-teal-100">Today at a glance</Text>
        <View className="mt-4 flex-row">
          <View className="mr-3 flex-1 rounded-2xl bg-white/10 p-4">
            <Text className="font-displayBold text-3xl text-white">
              {String(todayClasses.length).padStart(2, '0')}
            </Text>
            <Text className="mt-1 font-sans text-sm text-teal-100">Today&apos;s classes</Text>
          </View>
          <View className="flex-1 rounded-2xl bg-white/10 p-4">
            <Text className="font-displayBold text-3xl text-white">
              {String(pendingTasks.length).padStart(2, '0')}
            </Text>
            <Text className="mt-1 font-sans text-sm text-teal-100">Pending tasks</Text>
          </View>
        </View>
      </LinearGradient>

      <Text className="mb-3 font-display text-xl text-ink-900">Quick access</Text>
      <View className="mb-6 flex-row flex-wrap justify-between">
        {[
          { label: 'Timetable', icon: 'calendar', href: '/(tabs)/timetable' },
          { label: 'Tasks', icon: 'checkbox', href: '/(tabs)/tasks' },
          { label: 'Notes', icon: 'document-text', href: '/(tabs)/notes' },
          { label: 'Notices', icon: 'megaphone', href: '/(tabs)/announcements' },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => router.push(item.href)}
            className="mb-3 w-[48%] flex-row items-center rounded-2xl border border-paper-200 bg-white px-4 py-4">
            <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-teal-50">
              <Ionicons name={item.icon} size={18} color={colors.teal600} />
            </View>
            <Text className="font-sansMedium text-sm text-ink-900">{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <View className="mb-3 flex-row items-center justify-between">
        <Text className="font-display text-xl text-ink-900">Upcoming assignments</Text>
        <Pressable onPress={() => router.push('/(tabs)/tasks')}>
          <Text className="font-sansMedium text-sm text-teal-600">See all</Text>
        </Pressable>
      </View>

      {pendingTasks.length === 0 ? (
        <EmptyState
          icon="checkbox-outline"
          title="No pending tasks"
          subtitle="Add an assignment to track deadlines."
        />
      ) : (
        pendingTasks.slice(0, 3).map((task) => (
          <Card key={task.id} className="mb-3">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text className="font-sansBold text-base text-ink-900">{task.title}</Text>
                <Text className="mt-1 font-sans text-sm text-mist">
                  {task.dueDate ? `Due ${task.dueDate}` : 'No due date'}
                </Text>
              </View>
              <PriorityBadge priority={task.priority} />
            </View>
          </Card>
        ))
      )}

      <Text className="mb-3 mt-6 font-display text-xl text-ink-900">Today&apos;s classes</Text>
      {todayClasses.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No classes today"
          subtitle="Add your weekly timetable to see today’s schedule."
        />
      ) : (
        todayClasses.map((item) => (
          <Card key={item.id} className="mb-3">
            <Text className="font-sansBold text-base text-ink-900">{item.subject}</Text>
            <Text className="mt-1 font-sans text-sm text-mist">
              {item.startTime} – {item.endTime}
              {item.room ? ` · Room ${item.room}` : ''}
            </Text>
          </Card>
        ))
      )}

      <Text className="mb-3 mt-6 font-display text-xl text-ink-900">Recent notes</Text>
      {notes.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No notes yet"
          subtitle="Capture lecture notes as you study."
        />
      ) : (
        notes.map((note) => (
          <Card key={note.id} className="mb-3" onPress={() => router.push('/(tabs)/notes')}>
            <Text className="font-sansMedium text-xs uppercase text-teal-600">{note.subject}</Text>
            <Text className="mt-1 font-sansBold text-base text-ink-900">{note.title}</Text>
          </Card>
        ))
      )}

      <Text className="mb-3 mt-6 font-display text-xl text-ink-900">Latest announcements</Text>
      {announcements.length === 0 ? (
        <EmptyState
          icon="megaphone-outline"
          title="No announcements"
          subtitle="Campus notices will appear here after Firebase setup."
        />
      ) : (
        announcements.map((item) => (
          <Card key={item.id} className="mb-3">
            <Text className="font-sansBold text-base text-ink-900">{item.title}</Text>
            <Text className="mt-1 font-sans text-sm leading-5 text-mist" numberOfLines={2}>
              {item.description}
            </Text>
          </Card>
        ))
      )}
    </Screen>
  );
}
