import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  arrayUnion,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import { findUserByEmail, getUserProfile } from './auth';

function shortCode(id = '') {
  return String(id).slice(0, 8).toUpperCase();
}

export async function getMyGroups(userId) {
  const q = query(collection(db, 'groups'), where('members', 'array-contains', userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getGroup(groupId) {
  const snap = await getDoc(doc(db, 'groups', groupId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function findGroupByCodeOrId(codeOrId) {
  const raw = String(codeOrId || '').trim();
  if (!raw) return null;

  const byId = await getDoc(doc(db, 'groups', raw));
  if (byId.exists()) return { id: byId.id, ...byId.data() };

  const q = query(collection(db, 'groups'), where('joinCode', '==', raw.toUpperCase()));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
}

export async function createGroup(user, { name }) {
  const ref = await addDoc(collection(db, 'groups'), {
    name: name.trim(),
    createdBy: user.uid,
    createdByName: user.displayName || user.email || 'Student',
    members: [user.uid],
    memberEmails: [user.email?.toLowerCase()].filter(Boolean),
    joinCode: '',
    createdAt: serverTimestamp(),
  });

  const joinCode = shortCode(ref.id);
  await updateDoc(ref, { joinCode });
  return { id: ref.id, joinCode };
}

export async function inviteMemberByEmail(group, fromUser, email) {
  const found = await findUserByEmail(email);
  if (!found) {
    throw new Error('No StudentHub account found for this email. Ask them to sign up first.');
  }
  if ((group.members || []).includes(found.id)) {
    throw new Error('This classmate is already in the group.');
  }

  const existing = await getDocs(
    query(
      collection(db, 'groupInvites'),
      where('groupId', '==', group.id),
      where('toUserId', '==', found.id),
      where('status', '==', 'pending')
    )
  );
  if (!existing.empty) {
    throw new Error('An invite is already waiting for this classmate.');
  }

  await addDoc(collection(db, 'groupInvites'), {
    groupId: group.id,
    groupName: group.name,
    joinCode: group.joinCode || shortCode(group.id),
    type: 'email_invite',
    status: 'pending',
    fromUserId: fromUser.uid,
    fromUserName: fromUser.displayName || fromUser.email || 'Student',
    toUserId: found.id,
    toEmail: found.email,
    toName: found.name || 'Student',
    createdAt: serverTimestamp(),
  });

  return found;
}

export async function requestJoinByCode(user, codeOrId) {
  const group = await findGroupByCodeOrId(codeOrId);
  if (!group) throw new Error('Group not found. Please check the Group ID and try again.');
  if ((group.members || []).includes(user.uid)) {
    throw new Error('You are already a member of this group.');
  }

  const existing = await getDocs(
    query(
      collection(db, 'groupInvites'),
      where('groupId', '==', group.id),
      where('fromUserId', '==', user.uid),
      where('type', '==', 'join_request'),
      where('status', '==', 'pending')
    )
  );
  if (!existing.empty) {
    throw new Error('Join request already sent. Please wait for the admin to respond.');
  }

  await addDoc(collection(db, 'groupInvites'), {
    groupId: group.id,
    groupName: group.name,
    joinCode: group.joinCode || shortCode(group.id),
    type: 'join_request',
    status: 'pending',
    fromUserId: user.uid,
    fromUserName: user.displayName || user.email || 'Student',
    fromUserEmail: user.email || '',
    toUserId: group.createdBy,
    createdAt: serverTimestamp(),
  });

  return group;
}

export async function getIncomingInvites(userId) {
  const q = query(
    collection(db, 'groupInvites'),
    where('toUserId', '==', userId),
    where('status', '==', 'pending')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function acceptInvite(inviteId, user) {
  const ref = doc(db, 'groupInvites', inviteId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('This invite is no longer available.');
  const invite = snap.data();
  if (invite.status !== 'pending') throw new Error('This invite was already handled.');
  if (invite.toUserId !== user.uid) throw new Error("You can't respond to this invite.");

  if (invite.type === 'email_invite') {
    const patch = { members: arrayUnion(user.uid) };
    if (user.email || invite.toEmail) {
      patch.memberEmails = arrayUnion((user.email || invite.toEmail).toLowerCase());
    }
    await updateDoc(doc(db, 'groups', invite.groupId), patch);
  } else if (invite.type === 'join_request') {
    const patch = { members: arrayUnion(invite.fromUserId) };
    if (invite.fromUserEmail) {
      patch.memberEmails = arrayUnion(String(invite.fromUserEmail).toLowerCase());
    }
    await updateDoc(doc(db, 'groups', invite.groupId), patch);
  } else {
    throw new Error('Something went wrong with this invite.');
  }

  await updateDoc(ref, {
    status: 'accepted',
    handledAt: serverTimestamp(),
    handledBy: user.uid,
  });

  return invite;
}

export async function rejectInvite(inviteId, user) {
  const ref = doc(db, 'groupInvites', inviteId);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error('This invite is no longer available.');
  const invite = snap.data();
  if (invite.toUserId !== user.uid) throw new Error("You can't respond to this invite.");
  await updateDoc(ref, {
    status: 'rejected',
    handledAt: serverTimestamp(),
    handledBy: user.uid,
  });
}

export async function getMemberProfiles(memberIds = []) {
  const profiles = await Promise.all(memberIds.map((id) => getUserProfile(id)));
  return profiles.filter(Boolean);
}

export async function getGroupPosts(groupId) {
  try {
    const q = query(
      collection(db, 'groupPosts'),
      where('groupId', '==', groupId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    const q = query(collection(db, 'groupPosts'), where('groupId', '==', groupId));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  }
}

export async function createGroupPost(user, groupId, { type, title, content }) {
  const ref = await addDoc(collection(db, 'groupPosts'), {
    groupId,
    type: type || 'text',
    title: (title || '').trim(),
    content: (content || '').trim(),
    createdBy: user.uid,
    createdByName: user.displayName || user.email || 'Student',
    createdByPhoto: user.photoURL || '',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteGroupPost(id) {
  await deleteDoc(doc(db, 'groupPosts', id));
}
