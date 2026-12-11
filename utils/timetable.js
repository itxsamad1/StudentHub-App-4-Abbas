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
import { cacheGet, cacheSet, cacheClear } from './cache';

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

/** Display "09:00" / "14:30" as "9:00 AM" / "2:30 PM". Passes through if already has AM/PM. */
export function formatTime12h(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/am|pm/i.test(raw)) return raw.toUpperCase().replace(/\s+/g, ' ');

  const match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return raw;

  let hour = Number(match[1]);
  const minutes = match[2];
  if (Number.isNaN(hour) || hour < 0 || hour > 23) return raw;

  const period = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  if (hour === 0) hour = 12;
  return `${hour}:${minutes} ${period}`;
}

export async function getTimetable(userId) {
  const cacheKey = `timetable:${userId}`;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const q = query(collection(db, COLLECTION), where('userId', '==', userId));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

  const sorted = items.sort((a, b) => {
    const dayDiff = (dayOrder[a.day] || 99) - (dayOrder[b.day] || 99);
    if (dayDiff !== 0) return dayDiff;
    return String(a.startTime || '').localeCompare(String(b.startTime || ''));
  });
  cacheSet(cacheKey, sorted);
  return sorted;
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
  cacheClear('timetable:');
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
  cacheClear('timetable:');
}

export async function deleteClass(id) {
  await deleteDoc(doc(db, COLLECTION, id));
  cacheClear('timetable:');
}
