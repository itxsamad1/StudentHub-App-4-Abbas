import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { SCHEMA_VERSION } from '../constants/theme';
import { cacheClear } from './cache';

async function seedUserDemoData(userId) {
  const profileRef = doc(db, 'users', userId);
  const profileSnap = await getDoc(profileRef);
  if (!profileSnap.exists() || profileSnap.data()?.seededDemo) return;

  // Don't duplicate if user already has real data
  const existing = await getDocs(
    query(collection(db, 'tasks'), where('userId', '==', userId))
  );
  if (!existing.empty) {
    await updateDoc(profileRef, { seededDemo: true, updatedAt: serverTimestamp() });
    return;
  }

  const today = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ][new Date().getDay()];

  const classes = [
    {
      subject: 'Mobile App Development',
      teacher: 'Sir Ahmed',
      room: 'Lab 3',
      day: today,
      startTime: '09:00',
      endTime: '10:30',
    },
    {
      subject: 'Database Systems',
      teacher: 'Madam Sara',
      room: 'B2-158',
      day: 'Monday',
      startTime: '11:00',
      endTime: '12:30',
    },
    {
      subject: 'Software Engineering',
      teacher: 'Dr. Bilal',
      room: 'A1-12',
      day: 'Wednesday',
      startTime: '14:00',
      endTime: '15:30',
    },
  ];

  for (const item of classes) {
    await addDoc(collection(db, 'timetables'), {
      ...item,
      userId,
      createdAt: serverTimestamp(),
    });
  }

  const tasks = [
    {
      title: 'Submit MAD assignment',
      description: 'React Native StudentHub project',
      dueDate: '2026-12-12',
      priority: 'High',
      completed: false,
    },
    {
      title: 'Prepare DBMS quiz',
      description: 'Normalization + ERD',
      dueDate: '2026-12-14',
      priority: 'Medium',
      completed: false,
    },
    {
      title: 'Read SE chapter 4',
      description: 'Software process models',
      dueDate: '2026-12-16',
      priority: 'Low',
      completed: true,
    },
  ];

  for (const item of tasks) {
    await addDoc(collection(db, 'tasks'), {
      ...item,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  const notes = [
    {
      title: 'Expo Router notes',
      subject: 'Mobile App Dev',
      content: 'File-based routing, tabs layout, and auth redirects.',
    },
    {
      title: 'Firestore indexes',
      subject: 'Database',
      content: 'Composite indexes needed for multi-field where + orderBy.',
    },
  ];

  for (const item of notes) {
    await addDoc(collection(db, 'notes'), {
      ...item,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await updateDoc(profileRef, { seededDemo: true, updatedAt: serverTimestamp() });
  cacheClear();
}

export async function bootstrapFirestore(user) {
  if (!db || !user?.uid) return { seeded: false };

  const profileRef = doc(db, 'users', user.uid);
  const profileSnap = await getDoc(profileRef);

  if (!profileSnap.exists()) {
    await setDoc(profileRef, {
      name: user.displayName || user.email?.split('@')[0] || 'Student',
      email: user.email || '',
      university: '',
      semester: '',
      section: '',
      photoURL: user.photoURL || '',
      seededDemo: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await seedUserDemoData(user.uid);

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
      users: [
        'name',
        'email',
        'university',
        'semester',
        'section',
        'photoURL',
        'createdAt',
        'updatedAt',
      ],
      timetables: ['userId', 'subject', 'teacher', 'room', 'day', 'startTime', 'endTime'],
      tasks: ['userId', 'title', 'description', 'dueDate', 'priority', 'completed'],
      notes: ['userId', 'title', 'content', 'subject'],
      announcements: ['title', 'description', 'createdBy', 'createdByName'],
      groups: ['name', 'createdBy', 'members', 'memberEmails'],
      groupPosts: ['groupId', 'type', 'title', 'content', 'createdBy', 'createdByName'],
    },
    seededAt: serverTimestamp(),
  });

  return { seeded: true, version: SCHEMA_VERSION };
}
