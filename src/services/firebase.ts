import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth: Auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const firebaseProjectId = firebaseConfig.projectId;
export const firestoreDatabaseId = firebaseConfig.firestoreDatabaseId;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) ?? [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogleWeb(): Promise<{
  ok: boolean;
  uid?: string;
  email?: string;
  displayName?: string;
  needsBrowserPopup?: boolean;
  standaloneUrl?: string;
  error?: string;
}> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return {
      ok: false,
      error: 'Google Sign-In popup is available on Web. Use Demo/Local login on Expo Go or configure native Google Sign-In for standalone builds.',
    };
  }

  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return { ok: false, error: 'Redirecting to localhost for Google Sign-In...' };
  }

  try {
    const cred = await signInWithPopup(auth, googleProvider);
    return {
      ok: true,
      uid: cred.user.uid,
      email: cred.user.email ?? '',
      displayName: cred.user.displayName ?? 'HOUSEE User',
    };
  } catch (err: any) {
    const code = err?.code ?? '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain'
    ) {
      return {
        ok: false,
        needsBrowserPopup: true,
        standaloneUrl: standaloneUrl.toString(),
        error: 'Popup was blocked or unauthorized in this frame. Open in a full browser tab to sign in with Google.',
      };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Google Sign-In failed.',
    };
  }
}

export async function firebaseSignOut(): Promise<void> {
  try {
    if (auth.currentUser) {
      await fbSignOut(auth);
    }
  } catch (e) {
    console.warn('Firebase signOut warning:', e);
  }
}
