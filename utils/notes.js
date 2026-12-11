import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const COLLECTION = 'notes';

export async function getNotes(userId) {
  const q = query(collection(db, COLLECTION), where('userId', '==', userId));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return items.sort((a, b) => {
    const aTime = a.updatedAt?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
    const bTime = b.updatedAt?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
    return bTime - aTime;
  });
}

export async function getRecentNotes(userId, limitCount = 3) {
  const all = await getNotes(userId);
  return all.slice(0, limitCount);
}

export async function createNote(userId, data) {
  const ref = await addDoc(collection(db, COLLECTION), {
    userId,
    title: data.title.trim(),
    content: (data.content || '').trim(),
    subject: (data.subject || 'General').trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateNote(id, data) {
  await updateDoc(doc(db, COLLECTION, id), {
    title: data.title.trim(),
    content: (data.content || '').trim(),
    subject: (data.subject || 'General').trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteNote(id) {
  await deleteDoc(doc(db, COLLECTION, id));
}
