import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../utils/firebase';
import {
  loginUser,
  logoutUser,
  registerUser,
  getUserProfile,
  updateUserProfile,
} from '../utils/auth';
import { bootstrapFirestore } from '../utils/bootstrap';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapping, setBootstrapping] = useState(false);
  const configured = isFirebaseConfigured();

  useEffect(() => {
    if (!configured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        setBootstrapping(true);
        try {
          await bootstrapFirestore(firebaseUser);
          const nextProfile = await getUserProfile(firebaseUser.uid);
          setProfile(nextProfile);
        } catch (error) {
          console.warn('Bootstrap error:', error?.message || error);
          setProfile(null);
        } finally {
          setBootstrapping(false);
        }
      } else {
        setProfile(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, [configured]);

  const refreshProfile = useCallback(async () => {
    if (!user?.uid) return;
    const nextProfile = await getUserProfile(user.uid);
    setProfile(nextProfile);
  }, [user?.uid]);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      bootstrapping,
      configured,
      login: loginUser,
      register: registerUser,
      logout: logoutUser,
      updateProfile: async (data) => {
        if (!user?.uid) return null;
        const updated = await updateUserProfile(user.uid, data);
        setProfile(updated);
        return updated;
      },
      refreshProfile,
    }),
    [user, profile, loading, bootstrapping, configured, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
