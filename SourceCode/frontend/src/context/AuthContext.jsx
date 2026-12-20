import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const syncInFlight = useRef(null);
  const registering = useRef(false);

  const syncProfile = useCallback(() => {
    if (!syncInFlight.current) {
      syncInFlight.current = api.post('/api/auth/sync').finally(() => {
        syncInFlight.current = null;
      });
    }
    return syncInFlight.current;
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (registering.current) return;
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        setProfile(await syncProfile());
      } catch {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });
  }, [syncProfile]);

  const login = useCallback(
    async (email, password) => {
      await signInWithEmailAndPassword(auth, email, password);
      const user = await syncProfile();
      setProfile(user);
      return user;
    },
    [syncProfile],
  );

  const register = useCallback(async ({ email, password, fullName, phone, address }) => {
    registering.current = true;
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: fullName });
      const user = await api.post('/api/auth/sync', { fullName, phone, address });
      setProfile(user);
      return user;
    } finally {
      registering.current = false;
      setLoading(false);
    }
  }, []);

  const updateMyProfile = useCallback(async (data) => {
    const user = await api.post('/api/auth/sync', data);
    setProfile(user);
    return user;
  }, []);

  const logout = useCallback(() => signOut(auth), []);
  const resetPassword = useCallback((email) => sendPasswordResetEmail(auth, email), []);

  const value = useMemo(
    () => ({
      profile,
      loading,
      isLoggedIn: Boolean(profile),
      isAdmin: profile?.role === 'ADMIN',
      login,
      register,
      logout,
      resetPassword,
      updateMyProfile,
    }),
    [profile, loading, login, register, logout, resetPassword, updateMyProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function firebaseErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail or password is incorrect.';
    case 'auth/email-already-in-use':
      return 'An account with this e-mail already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid e-mail address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection.';
    default:
      return error?.message || 'Something went wrong.';
  }
}
