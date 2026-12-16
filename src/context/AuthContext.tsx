import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'jafarislam329@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  checkingAdmin: boolean;
  isAdmin: boolean;
  isBootstrappedSuperAdmin: boolean;
  adminRole: 'super_admin' | 'editor' | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrappedSuperAdmin, setIsBootstrappedSuperAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<'super_admin' | 'editor' | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setIsAdmin(false);
        setIsBootstrappedSuperAdmin(false);
        setAdminRole(null);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setIsBootstrappedSuperAdmin(false);
        setAdminRole(null);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setIsBootstrappedSuperAdmin(true);
        setAdminRole('super_admin');
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      try {
        const adminPath = `admins/${nextUser.uid}`;
        const snap = await getDoc(doc(db, 'admins', nextUser.uid));
        if (snap.exists()) {
          const data = snap.data() as { role?: 'super_admin' | 'editor' };
          setIsAdmin(true);
          setIsBootstrappedSuperAdmin(false);
          setAdminRole(data.role === 'super_admin' ? 'super_admin' : 'editor');
        } else {
          setIsAdmin(false);
          setIsBootstrappedSuperAdmin(false);
          setAdminRole(null);
        }
        // Keep handleFirestoreError referenced cleanly if read fails
        void adminPath;
      } catch (err) {
        // Non-admins reading their own missing doc return exists()===false,
        // so only unexpected permission/network failures reach here
        setIsAdmin(false);
        setIsBootstrappedSuperAdmin(false);
        setAdminRole(null);
        try {
          handleFirestoreError(err, OperationType.GET, `admins/${nextUser.uid}`);
        } catch (wrapped) {
          setAuthError(wrapped instanceof Error ? wrapped.message : 'Admin verification failed');
        }
      } finally {
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to sign in with Google.';
      setAuthError(msg);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        checkingAdmin,
        isAdmin,
        isBootstrappedSuperAdmin,
        adminRole,
        authError,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
