import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { ADMIN_EMAIL, auth, db, googleProvider } from '../firebase';

export interface AdminAuthState {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<{ success: boolean; isAdmin: boolean }>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

async function resolveIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email === ADMIN_EMAIL) {
    return true;
  }
  try {
    const adminDoc = await getDoc(doc(db, 'admins', user.uid));
    return adminDoc.exists();
  } catch {
    return false;
  }
}

export function useAdminAuth(): AdminAuthState {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      const adminStatus = await resolveIsAdmin(nextUser);
      if (!active) return;
      setIsAdmin(adminStatus);
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const adminStatus = await resolveIsAdmin(credential.user);
      setUser(credential.user);
      setIsAdmin(adminStatus);
      if (!adminStatus) {
        setAuthError(
          `Akun ${credential.user.email || 'ini'} tidak terdaftar sebagai Admin. Akses Anda tetap View Only.`
        );
      }
      return { success: true, isAdmin: adminStatus };
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup login diblokir browser. Izinkan popup lalu coba lagi.');
      } else {
        setAuthError('Gagal masuk dengan Google. Silakan coba lagi.');
      }
      return { success: false, isAdmin: false };
    } finally {
      setSigningIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return {
    user,
    authReady,
    isAdmin,
    signingIn,
    authError,
    loginWithGoogle,
    logout,
    clearAuthError,
  };
}
