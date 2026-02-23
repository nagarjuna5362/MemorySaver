import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';

interface User {
  id: number;
  email: string;
  firebaseUid?: string;
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  needsVerification: boolean;
  verificationEmail: string | null;
  error: string | null;
  login: (user: User) => void;
  logout: () => void;
  setNeedsVerification: (email: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsVerification, setNeedsVerificationState] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setNeedsVerification = (email: string | null) => {
    setVerificationEmail(email);
    setNeedsVerificationState(!!email);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fUser) => {
      setLoading(true);
      setFirebaseUser(fUser);
      
      if (fUser) {
        if (!fUser.emailVerified) {
          setUser(null);
          setNeedsVerification(fUser.email);
          await signOut(auth);
          setLoading(false);
          return;
        }

        setNeedsVerification(null);
        // Sync with backend to get local user ID and session cookie
        try {
          setError(null);
          const res = await fetch('/api/auth/firebase-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: fUser.email, uid: fUser.uid }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              setUser(data.user);
            }
          } else {
            console.error('Backend sync failed with status', res.status);
            setError('Failed to synchronize with the server. Please try logging in again.');
            await signOut(auth);
          }
        } catch (err) {
          console.error('Backend sync network error', err);
          setError('Network error during server synchronization.');
          await signOut(auth);
        }
      } else {
        setUser(null);
        // Clear backend session
        try {
          await fetch('/api/auth/logout', { method: 'POST' });
        } catch (err) {
          // Ignore logout errors
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = (userData: User) => setUser(userData);
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
    } catch (err) {
      console.error('Sign out failed', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, firebaseUser, loading, needsVerification, verificationEmail, error, login, logout, setNeedsVerification }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
