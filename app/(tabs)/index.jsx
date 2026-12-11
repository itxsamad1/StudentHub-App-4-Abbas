import { useCallback, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { PriorityBadge } from '../../components/PriorityBadge';
import { Avatar } from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { formatTime12h, getTodayClasses } from '../../utils/timetable';
import { getPendingTasks } from '../../utils/tasks';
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
  const hasLoadedOnce = useRef(false);

  const load = useCallback(async () => {
    if (!user?.uid || !configured) {
      setLoading(false);
      return;
    }
    if (!hasLoadedOnce.current) setLoading(true);
    try {
      const [classes, tasks] = await Promise.all([
        getTodayClasses(user.uid),
        getPendingTasks(user.uid),
      ]);
      setTodayClasses(classes);
      setPendingTasks(tasks);
      hasLoadedOnce.current = true;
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
  const photo = profile?.photoURL || user?.photoURL || '';

  return (
    <Screen
      title={`${greeting()}!`}
      subtitle={`Welcome back, ${name}`}
      loading={loading}
      right={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            onPress={() => router.push('/(tabs)/announcements')}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: colors.white,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="notifications-outline" size={20} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => router.push('/(tabs)/profile')}>
            <Avatar uri={photo} name={name} size={42} />
          </Pressable>
        </View>
      }>
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 18 }}>
        <Card color={colors.purpleSoft} style={{ flex: 1 }}>
          <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.inkSoft }}>
            Today&apos;s classes
          </Text>
          <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 32, color: colors.ink }}>
            {String(todayClasses.length).padStart(2, '0')}
          </Text>
        </Card>
        <Card color={colors.mint} style={{ flex: 1 }}>
          <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.inkSoft }}>
            Pending tasks
          </Text>
          <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 32, color: colors.ink }}>
            {String(pendingTasks.length).padStart(2, '0')}
          </Text>
        </Card>
      </View>

      {(profile?.semester || profile?.section) && (
        <Card style={{ marginBottom: 16 }} color={colors.lilac}>
          <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.inkSoft }}>
            Academic info
          </Text>
          <Text style={{ marginTop: 6, fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink }}>
            {[profile?.semester, profile?.section].filter(Boolean).join(' · ')}
          </Text>
        </Card>
      )}

      <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 18, color: colors.ink, marginBottom: 10 }}>
        Quick access
      </Text>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          marginBottom: 18,
        }}>
        {[
          { label: 'Schedule', icon: 'calendar', href: '/(tabs)/timetable', color: colors.lilac },
          { label: 'Tasks', icon: 'checkbox', href: '/(tabs)/tasks', color: colors.peach },
          { label: 'Notes', icon: 'document-text', href: '/(tabs)/notes', color: colors.mint },
          { label: 'Groups', icon: 'people', href: '/(tabs)/groups', color: colors.purpleSoft },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => router.push(item.href)}
            style={{
              width: '48%',
              marginBottom: 10,
              borderRadius: 20,
              backgroundColor: colors.white,
              padding: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: item.color,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Ionicons name={item.icon} size={18} color={colors.ink} />
            </View>
            <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 14, color: colors.ink }}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
        <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 18, color: colors.ink }}>
          Upcoming tasks
        </Text>
        <Pressable onPress={() => router.push('/(tabs)/tasks')}>
          <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 13, color: colors.purpleDeep }}>
            See all
          </Text>
        </Pressable>
      </View>
      {pendingTasks.length === 0 ? (
        <EmptyState
          icon="checkbox-outline"
          title="No pending tasks"
          subtitle="Create your first assignment from the Tasks tab."
        />
      ) : (
        pendingTasks.slice(0, 3).map((task) => (
          <Card key={task.id} style={{ marginBottom: 12 }} onPress={() => router.push('/(tabs)/tasks')}>
            <PriorityBadge priority={task.priority} />
            <Text style={{ marginTop: 10, fontFamily: 'DMSans_700Bold', fontSize: 17, color: colors.ink }}>
              {task.title}
            </Text>
            <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted }}>
              {task.dueDate ? `Due ${task.dueDate}` : 'No due date'}
            </Text>
          </Card>
        ))
      )}

      <Text
        style={{
          marginTop: 18,
          fontFamily: 'DMSans_700Bold',
          fontSize: 18,
          color: colors.ink,
          marginBottom: 10,
        }}>
        Today&apos;s classes
      </Text>
      {todayClasses.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No classes today"
          subtitle="Add your weekly timetable to see today’s schedule here."
        />
      ) : (
        todayClasses.map((item, index) => (
          <View
            key={item.id}
            style={{
              flexDirection: 'row',
              marginBottom: 12,
              backgroundColor: [colors.mint, colors.lilac, colors.peach][index % 3],
              borderRadius: 20,
              padding: 14,
              alignItems: 'center',
              gap: 12,
            }}>
            <View style={{ width: 62 }}>
              <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 12, color: colors.ink }}>
                {formatTime12h(item.startTime)}
              </Text>
              <Text style={{ marginTop: 2, fontFamily: 'DMSans_400Regular', fontSize: 11, color: colors.muted }}>
                {formatTime12h(item.endTime)}
              </Text>
            </View>
            <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: 'rgba(28,27,46,0.08)' }} />
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontFamily: 'DMSans_700Bold', fontSize: 15, color: colors.ink }}
                numberOfLines={1}
                ellipsizeMode="tail">
                {item.subject}
              </Text>
              <Text
                style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.inkSoft }}
                numberOfLines={1}>
                {item.room ? `Room ${item.room}` : 'Room TBA'}
                {item.teacher ? ` · ${item.teacher}` : ''}
              </Text>
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}
