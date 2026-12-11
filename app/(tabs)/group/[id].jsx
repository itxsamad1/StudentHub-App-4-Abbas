import { useCallback, useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Screen } from '../../../components/Screen';
import { Card } from '../../../components/Card';
import { EmptyState } from '../../../components/EmptyState';
import { FormModal } from '../../../components/FormModal';
import { Input } from '../../../components/Input';
import { Avatar } from '../../../components/Avatar';
import { Button } from '../../../components/Button';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import {
  acceptInvite,
  createGroupPost,
  getGroup,
  getGroupPosts,
  getIncomingInvites,
  getMemberProfiles,
  inviteMemberByEmail,
  rejectInvite,
} from '../../../utils/groups';
import { colors } from '../../../constants/theme';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [members, setMembers] = useState([]);
  const [adminRequests, setAdminRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [postType, setPostType] = useState('link');
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [saving, setSaving] = useState(false);

  const isAdmin = group?.createdBy === user?.uid;
  const joinCode = group?.joinCode || String(group?.id || '').slice(0, 8).toUpperCase();

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const g = await getGroup(id);
      setGroup(g);
      const [p, m, incoming] = await Promise.all([
        getGroupPosts(id),
        getMemberProfiles(g?.members || []),
        getIncomingInvites(user.uid),
      ]);
      setPosts(p);
      setMembers(m);
      setAdminRequests(
        incoming.filter((i) => i.groupId === id && i.type === 'join_request')
      );
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, user?.uid]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const copyCode = async () => {
    try {
      await Clipboard.setStringAsync(joinCode);
      toast.show('Group ID copied', 'success');
    } catch {
      toast.show(`Group ID: ${joinCode}`, 'info');
    }
  };

  const onInvite = async () => {
    if (!inviteEmail.trim()) {
      toast.show('Enter classmate email', 'error');
      return;
    }
    setSaving(true);
    try {
      const found = await inviteMemberByEmail(group, user, inviteEmail);
      setInviteOpen(false);
      setInviteEmail('');
      toast.show(`Invite sent to ${found.name || found.email}. They must Accept.`, 'success');
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const onPost = async () => {
    if (!postContent.trim()) {
      toast.show('Add a link, note, or document text', 'error');
      return;
    }
    setSaving(true);
    try {
      await createGroupPost(user, id, {
        type: postType,
        title: postTitle,
        content: postContent,
      });
      setPostOpen(false);
      setPostTitle('');
      setPostContent('');
      toast.show('Shared with group', 'success');
      await load();
    } catch (error) {
      toast.show(error, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openContent = async (item) => {
    if (item.type === 'link' && /^https?:\/\//i.test(item.content)) {
      Linking.openURL(item.content);
      return;
    }
    toast.show(item.content, 'info');
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen
        title={group?.name || 'Group'}
        subtitle={`ID ${joinCode}`}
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
        <Card color={colors.purpleSoft} style={{ marginBottom: 14 }} onPress={copyCode}>
          <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 12, color: colors.purpleDeep }}>
            GROUP ID · tap to copy
          </Text>
          <Text style={{ marginTop: 6, fontFamily: 'DMSans_700Bold', fontSize: 22, color: colors.ink }}>
            {joinCode}
          </Text>
          <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.inkSoft }}>
            Share this ID so classmates can Request Join
          </Text>
        </Card>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          <Button title="Invite email" variant="purple" onPress={() => setInviteOpen(true)} style={{ flex: 1 }} />
          <Button title="Share" variant="primary" onPress={() => setPostOpen(true)} style={{ flex: 1 }} />
        </View>

        {isAdmin && adminRequests.length > 0 ? (
          <>
            <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink, marginBottom: 10 }}>
              Join requests
            </Text>
            {adminRequests.map((req) => (
              <Card key={req.id} style={{ marginBottom: 12 }} color={colors.peach}>
                <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 15, color: colors.ink }}>
                  {req.fromUserName}
                </Text>
                <Text style={{ marginTop: 4, fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.inkSoft }}>
                  wants to join this group
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                  <Button
                    title="Accept"
                    variant="purple"
                    style={{ flex: 1, minHeight: 44, paddingVertical: 10 }}
                    onPress={async () => {
                      try {
                        await acceptInvite(req.id, user);
                        toast.show('Member added', 'success');
                        await load();
                      } catch (error) {
                        toast.show(error, 'error');
                      }
                    }}
                  />
                  <Button
                    title="Reject"
                    variant="ghost"
                    style={{ flex: 1, minHeight: 44, paddingVertical: 10 }}
                    onPress={async () => {
                      try {
                        await rejectInvite(req.id, user);
                        toast.show('Request declined', 'info');
                        await load();
                      } catch (error) {
                        toast.show(error, 'error');
                      }
                    }}
                  />
                </View>
              </Card>
            ))}
          </>
        ) : null}

        <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink, marginBottom: 10 }}>
          Members
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
          {members.map((m) => (
            <View key={m.id} style={{ alignItems: 'center', width: 72 }}>
              <Avatar uri={m.photoURL} name={m.name} size={48} />
              <Text
                numberOfLines={1}
                style={{
                  marginTop: 6,
                  fontFamily: 'DMSans_500Medium',
                  fontSize: 11,
                  color: colors.inkSoft,
                }}>
                {m.name?.split(' ')[0] || 'Student'}
              </Text>
            </View>
          ))}
        </View>

        <Text style={{ fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink, marginBottom: 10 }}>
          Shared
        </Text>
        {posts.length === 0 ? (
          <EmptyState
            icon="link-outline"
            title="Nothing shared yet"
            subtitle="Share a Drive/Docs link, note, or document reference."
          />
        ) : (
          posts.map((item) => (
            <Card key={item.id} style={{ marginBottom: 12 }} onPress={() => openContent(item)}>
              <Text style={{ fontFamily: 'DMSans_500Medium', fontSize: 12, color: colors.purpleDeep }}>
                {(item.type || 'text').toUpperCase()}
              </Text>
              <Text style={{ marginTop: 8, fontFamily: 'DMSans_700Bold', fontSize: 16, color: colors.ink }}>
                {item.title || 'Untitled share'}
              </Text>
              <Text
                numberOfLines={3}
                style={{ marginTop: 6, fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.inkSoft }}>
                {item.content}
              </Text>
            </Card>
          ))
        )}
      </Screen>

      <FormModal
        visible={inviteOpen}
        title="Invite by email"
        onClose={() => setInviteOpen(false)}
        onSubmit={onInvite}
        loading={saving}
        submitLabel="Send invite">
        <Input
          label="Student email"
          value={inviteEmail}
          onChangeText={setInviteEmail}
          placeholder="classmate@gmail.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Text style={{ fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted }}>
          They will get an invite and must Accept before joining.
        </Text>
      </FormModal>

      <FormModal
        visible={postOpen}
        title="Share with group"
        onClose={() => setPostOpen(false)}
        onSubmit={onPost}
        loading={saving}
        submitLabel="Share">
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {[
            { key: 'link', label: 'Link' },
            { key: 'document', label: 'Document' },
            { key: 'text', label: 'Note' },
          ].map((t) => {
            const active = postType === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setPostType(t.key)}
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
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Input label="Title" value={postTitle} onChangeText={setPostTitle} placeholder="Week 5 notes" />
        <Input
          label={postType === 'link' ? 'URL' : 'Content'}
          value={postContent}
          onChangeText={setPostContent}
          placeholder={postType === 'link' ? 'https://docs.google.com/...' : 'Paste notes or details'}
          multiline={postType !== 'link'}
          autoCapitalize="none"
        />
      </FormModal>
    </View>
  );
}
