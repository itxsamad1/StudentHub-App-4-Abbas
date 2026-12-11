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

const COLLECTION = 'timetables';
const dayOrder = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
};

export async function getTimetable(userId) {
  const q = query(collection(db, COLLECTION), where('userId', '==', userId));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  return items.sort((a, b) => {
    const dayDiff = (dayOrder[a.day] || 99) - (dayOrder[b.day] || 99);
    if (dayDiff !== 0) return dayDiff;
    return String(a.startTime || '').localeCompare(String(b.startTime || ''));
  });
}

export async function getTodayClasses(userId) {
  const all = await getTimetable(userId);
  const today = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ][new Date().getDay()];
  return all.filter((c) => c.day === today);
}

export async function createClass(userId, data) {
  const ref = await addDoc(collection(db, COLLECTION), {
    userId,
    subject: data.subject.trim(),
    teacher: (data.teacher || '').trim(),
    room: (data.room || '').trim(),
    day: data.day,
    startTime: data.startTime,
    endTime: data.endTime,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateClass(id, data) {
  await updateDoc(doc(db, COLLECTION, id), {
    subject: data.subject.trim(),
    teacher: (data.teacher || '').trim(),
    room: (data.room || '').trim(),
    day: data.day,
    startTime: data.startTime,
    endTime: data.endTime,
  });
}

export async function deleteClass(id) {
  await deleteDoc(doc(db, COLLECTION, id));
}
