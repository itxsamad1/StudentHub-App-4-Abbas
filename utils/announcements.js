import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

const COLLECTION = 'announcements';

export async function getAnnouncements(max = 50) {
  try {
    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'), limit(max));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    const snap = await getDocs(collection(db, COLLECTION));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
  }
}

export async function createAnnouncement(user, data) {
  const ref = await addDoc(collection(db, COLLECTION), {
    title: data.title.trim(),
    description: (data.description || '').trim(),
    createdBy: user.uid,
    createdByName: user.displayName || user.email || 'Student',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteAnnouncement(id) {
  await deleteDoc(doc(db, COLLECTION, id));
}
