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

const COLLECTION = 'tasks';
const priorityRank = { High: 0, Medium: 1, Low: 2 };

export async function getTasks(userId) {
  const q = query(collection(db, COLLECTION), where('userId', '==', userId));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return items.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const p = (priorityRank[a.priority] ?? 3) - (priorityRank[b.priority] ?? 3);
    if (p !== 0) return p;
    return String(a.dueDate || '').localeCompare(String(b.dueDate || ''));
  });
}

export async function getPendingTasks(userId) {
  const all = await getTasks(userId);
  return all.filter((t) => !t.completed);
}

export async function createTask(userId, data) {
  const ref = await addDoc(collection(db, COLLECTION), {
    userId,
    title: data.title.trim(),
    description: (data.description || '').trim(),
    dueDate: data.dueDate || '',
    priority: data.priority || 'Medium',
    completed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTask(id, data) {
  await updateDoc(doc(db, COLLECTION, id), {
    title: data.title.trim(),
    description: (data.description || '').trim(),
    dueDate: data.dueDate || '',
    priority: data.priority || 'Medium',
    completed: !!data.completed,
    updatedAt: serverTimestamp(),
  });
}

export async function toggleTaskComplete(id, completed) {
  await updateDoc(doc(db, COLLECTION, id), {
    completed: !!completed,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTask(id) {
  await deleteDoc(doc(db, COLLECTION, id));
}
