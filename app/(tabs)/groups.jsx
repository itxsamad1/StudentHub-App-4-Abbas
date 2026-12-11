import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { FormModal } from '../../components/FormModal';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  acceptInvite,
  createGroup,
  getIncomingInvites,
  getMyGroups,
  rejectInvite,
  requestJoinByCode,
} from '../../utils/groups';
import { colors } from '../../constants/theme';

export default function GroupsScreen() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(
    async (soft = false) => {
      if (!user?.uid) return;
      if (!soft) setLoading(true);
      try {
        const [groups, incoming] = await Promise.all([
          getMyGroups(user.uid),
          getIncomingInvites(user.uid),
        ]);
        setItems(groups);
        setInvites(incoming);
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

  const onCreate = async () => {
    if (!name.trim()) {
      toast.show('Please enter a group name.', 'error');
      return;
    }
    setSaving(true);
    try {
      const created = await createGroup(user, { name });
      setCreateOpen(false);
      setName('');
      toast.show(`Group created · ID ${created.joinCode}`, 'success');
      router.push(`/(tabs)/group/${created.id}`);
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onJoinRequest = async () => {
    if (!joinCode.trim()) {
      toast.show('Please enter the Group ID.', 'error');
      return;
    }
    setSaving(true);
    try {
      const group = await requestJoinByCode(user, joinCode);
      setJoinOpen(false);
      setJoinCode('');
      toast.show(`Request sent to ${group.name} admin`, 'success');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onAccept = async (invite) => {
    try {
      await acceptInvite(invite.id, user);
      toast.show(
        invite.type === 'join_request' ? 'Join request accepted' : 'Invite accepted',
        'success'
      );
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    }
  };

  const onReject = async (invite) => {
    try {
      await rejectInvite(invite.id, user);
      toast.show('Request rejected', 'info');
      await load(true);
    } catch (error) {
      toast.show(error, 'error');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Study groups" subtitle="Create, invite & approve joins" loading={loading}>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
          <Pressable
            onPress={() => setCreateOpen(true)}
            style={{
              flex: 1,
              backgroundColor: colors.ink,
              borderRadius: 20,
              paddingVertical: 16,
              paddingHorizontal: 14,
            }}>
            <Ionicons name="add-circle" size={22} color={colors.white} />
            <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 15, color: colors.white }}>
              Create group
            </Text>
            <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 11, color: '#C8C6D6' }}>
              You become admin
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setJoinOpen(true)}
            style={{
              flex: 1,
              backgroundColor: colors.purpleSoft,
              borderRadius: 20,
              paddingVertical: 16,
              paddingHorizontal: 14,
            }}>
            <Ionicons name="enter" size={22} color={colors.purpleDeep} />
            <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 15, color: colors.ink }}>
              Request join
            </Text>
            <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 11, color: colors.inkSoft }}>
              Enter Group ID
            </Text>
          </Pressable>
        </View>

        {invites.length > 0 ? (
          <>
            <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink, marginBottom: 10 }}>
              Pending requests
            </Text>
            {invites.map((invite) => (
              <Card key={invite.id} style={{ marginBottom: 12 }} color={colors.peach}>
                <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 11, color: colors.peachText }}>
                  {invite.type === 'join_request' ? 'JOIN REQUEST' : 'EMAIL INVITE'}
                </Text>
                <Text style={{ marginTop: 6, fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink }}>
                  {invite.groupName}
                </Text>
                <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.inkSoft }}>
                  {invite.type === 'join_request'
                    ? `${invite.fromUserName} wants to join`
                    : `${invite.fromUserName} invited you`}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <Button
                    title="Accept"
                    variant="purple"
                    onPress={() => onAccept(invite)}
                    style={{ flex: 1, minHeight: 44, paddingVertical: 10 }}
                  />
                  <Button
                    title="Reject"
                    variant="ghost"
                    onPress={() => onReject(invite)}
                    style={{ flex: 1, minHeight: 44, paddingVertical: 10 }}
                  />
                </View>
              </Card>
            ))}
          </>
        ) : null}

        <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink, marginBottom: 10 }}>
          My groups
        </Text>
        {items.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No groups yet"
            subtitle="Create a group or request to join with a Group ID."
          />
        ) : (
          items.map((item) => (
            <Card
              key={item.id}
              style={{ marginBottom: 12 }}
              onPress={() => router.push(`/(tabs)/group/${item.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 16,
                    backgroundColor: colors.purpleSoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Ionicons name="people" size={20} color={colors.purpleDeep} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 17, color: colors.ink }}>
                    {item.name}
                  </Text>
                  <Text style={{ marginTop: 3, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted }}>
                    ID {item.joinCode || item.id.slice(0, 8).toUpperCase()} · {(item.members || []).length} members
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </View>
            </Card>
          ))
        )}
      </Screen>

      <FormModal
        visible={createOpen}
        title="Create group"
        onClose={() => setCreateOpen(false)}
        onSubmit={onCreate}
        loading={saving}
        submitLabel="Create">
        <Input label="Group name" value={name} onChangeText={setName} placeholder="MAD Project Team" />
      </FormModal>

      <FormModal
        visible={joinOpen}
        title="Request to join"
        onClose={() => setJoinOpen(false)}
        onSubmit={onJoinRequest}
        loading={saving}
        submitLabel="Send request">
        <Input
          label="Group ID / code"
          value={joinCode}
          onChangeText={setJoinCode}
          placeholder="e.g. A1B2C3D4"
          autoCapitalize="characters"
        />
        <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted }}>
          Admin will get your request and can Accept or Reject.
        </Text>
      </FormModal>
    </View>
  );
}
