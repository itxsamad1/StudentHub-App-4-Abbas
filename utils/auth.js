import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';

export async function registerUser({
  name,
  email,
  password,
  university,
  semester,
  section,
  photoURL,
}) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, {
    displayName: name.trim(),
    photoURL: photoURL || undefined,
  });

  await setDoc(doc(db, 'users', credential.user.uid), {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    university: (university || '').trim(),
    semester: (semester || '').trim(),
    section: (section || '').trim(),
    photoURL: photoURL || '',
    seededDemo: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return credential.user;
}

export async function loginUser({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });

  if (auth.currentUser) {
    const patch = {};
    if (data.name) patch.displayName = data.name;
    if (data.photoURL !== undefined) patch.photoURL = data.photoURL || null;
    if (Object.keys(patch).length) await updateProfile(auth.currentUser, patch);
  }

  return getUserProfile(uid);
}

export async function findUserByEmail(email) {
  const q = query(collection(db, 'users'), where('email', '==', email.trim().toLowerCase()));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
}
