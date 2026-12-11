import {
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { SCHEMA_VERSION } from '../constants/theme';

export async function bootstrapFirestore(user) {
  if (!db || !user?.uid) return { seeded: false };

  const profileRef = doc(db, 'users', user.uid);
  const profileSnap = await getDoc(profileRef);

  if (!profileSnap.exists()) {
    await setDoc(profileRef, {
      name: user.displayName || user.email?.split('@')[0] || 'Student',
      email: user.email || '',
      university: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const metaRef = doc(db, '_meta', 'schema');
  const metaSnap = await getDoc(metaRef);
  const currentVersion = metaSnap.exists() ? metaSnap.data()?.version : 0;

  if (currentVersion >= SCHEMA_VERSION) {
    return { seeded: false, version: currentVersion };
  }

  const announcements = [
    {
      title: 'Welcome to StudentHub',
      description:
        'Your academic companion is ready. Add your timetable, track assignments, and keep study notes in one place.',
      createdBy: 'system',
      createdByName: 'StudentHub',
    },
    {
      title: 'Midterm Exam Week',
      description:
        'Reminder: Midterm exams begin next Monday. Check your timetable and mark assignment deadlines.',
      createdBy: 'system',
      createdByName: 'Campus Office',
    },
    {
      title: 'Library Extended Hours',
      description:
        'The main library will stay open until 11 PM during exam week. Bring your student ID.',
      createdBy: 'system',
      createdByName: 'Library Desk',
    },
  ];

  for (const item of announcements) {
    await addDoc(collection(db, 'announcements'), {
      ...item,
      createdAt: serverTimestamp(),
    });
  }

  await setDoc(metaRef, {
    version: SCHEMA_VERSION,
    app: 'StudentHub',
    collections: {
      users: ['name', 'email', 'university', 'createdAt', 'updatedAt'],
      timetables: [
        'userId',
        'subject',
        'teacher',
        'room',
        'day',
        'startTime',
        'endTime',
        'createdAt',
      ],
      tasks: [
        'userId',
        'title',
        'description',
        'dueDate',
        'priority',
        'completed',
        'createdAt',
        'updatedAt',
      ],
      notes: ['userId', 'title', 'content', 'subject', 'createdAt', 'updatedAt'],
      announcements: [
        'title',
        'description',
        'createdBy',
        'createdByName',
        'createdAt',
      ],
    },
    seededAt: serverTimestamp(),
  });

  return { seeded: true, version: SCHEMA_VERSION };
}
