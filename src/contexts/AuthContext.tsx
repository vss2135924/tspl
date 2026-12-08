import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampStr } from '../lib/validation';
import type { UserProfile, UserRole } from '../types/cms';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  authReady: boolean;
  isAdmin: boolean;
  isEditor: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string, company?: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  updateOwnProfile: (data: {
    displayName: string;
    phone?: string;
    company?: string;
    designation?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadOrCreateUserProfile = async (firebaseUser: User): Promise<UserProfile> => {
    const path = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
      const isBootstrap =
        firebaseUser.emailVerified &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
      const assignedRole: UserRole = isBootstrap ? 'admin' : 'user';
      const newProfile: UserProfile = {
        uid: firebaseUser.uid,
        email: clampStr(firebaseUser.email || '', 200),
        displayName: clampStr(firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'TSPL User', 120),
        role: assignedRole,
        phone: '',
        company: '',
        designation: '',
        photoURL: clampStr(firebaseUser.photoURL || '', 500),
      };
      await setDoc(userRef, {
        ...newProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newProfile;
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, path);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const prof = await loadOrCreateUserProfile(firebaseUser);
          setProfile(prof);
        } catch (err) {
          console.error('Failed to load user profile:', err);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const refreshProfile = async () => {
    if (!auth.currentUser) return;
    const prof = await loadOrCreateUserProfile(auth.currentUser);
    setProfile(prof);
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const prof = await loadOrCreateUserProfile(cred.user);
    setProfile(prof);
  };

  const loginWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const prof = await loadOrCreateUserProfile(cred.user);
    setProfile(prof);
  };

  const registerWithEmail = async (name: string, email: string, password: string, company = '') => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: clampStr(name, 120) });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email best-effort
    }
    const path = `users/${cred.user.uid}`;
    const newProfile: UserProfile = {
      uid: cred.user.uid,
      email: clampStr(email.trim(), 200),
      displayName: clampStr(name, 120),
      role: 'user',
      phone: '',
      company: clampStr(company, 160),
      designation: '',
      photoURL: '',
    };
    try {
      await setDoc(doc(db, 'users', cred.user.uid), {
        ...newProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile(newProfile);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const updateOwnProfile = async (data: {
    displayName: string;
    phone?: string;
    company?: string;
    designation?: string;
  }) => {
    if (!auth.currentUser || !profile) throw new Error('Not authenticated');
    if (!auth.currentUser.emailVerified) {
      throw new Error('Please verify your email address before updating your account profile.');
    }
    const path = `users/${auth.currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        displayName: clampStr(data.displayName, 120),
        phone: clampStr(data.phone || '', 40),
        company: clampStr(data.company || '', 160),
        designation: clampStr(data.designation || '', 120),
        updatedAt: serverTimestamp(),
      });
      await updateProfile(auth.currentUser, { displayName: clampStr(data.displayName, 120) });
      setProfile({
        ...profile,
        displayName: clampStr(data.displayName, 120),
        phone: clampStr(data.phone || '', 40),
        company: clampStr(data.company || '', 160),
        designation: clampStr(data.designation || '', 120),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const isBootstrapAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
  const effectiveRole: UserRole | null = user
    ? isBootstrapAdmin
      ? 'admin'
      : profile?.role || 'user'
    : null;
  const isAdmin = Boolean(user?.emailVerified) && effectiveRole === 'admin';
  const isEditor = isAdmin || (Boolean(user?.emailVerified) && effectiveRole === 'editor');

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role: effectiveRole,
        authReady,
        isAdmin,
        isEditor,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        updateOwnProfile,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
