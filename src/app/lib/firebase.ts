// src/app/lib/firebase.ts
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
} from 'firebase/auth';

const env = (import.meta as any).env || {};
const apiKey = env.VITE_FIREBASE_API_KEY || '';
const projectId = env.VITE_FIREBASE_PROJECT_ID || 'authx-40b8d';
const authDomain =
  env.VITE_FIREBASE_AUTH_DOMAIN ||
  (typeof window !== 'undefined'
    ? window.location.host
    : `${projectId}.firebaseapp.com`);

export function isFirebaseConfigured(): boolean {
  return Boolean(apiKey);
}

function getFirebaseAuth() {
  const app =
    getApps().length > 0
      ? getApps()[0]!
      : initializeApp({ apiKey, authDomain, projectId });
  return getAuth(app);
}

export async function signInWithFirebaseProvider(
  providerName: 'google' | 'github'
): Promise<string | null> {
  if (!apiKey) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }

  const auth = getFirebaseAuth();
  const provider =
    providerName === 'google'
      ? new GoogleAuthProvider()
      : new GithubAuthProvider();

  try {
    const cred = await signInWithPopup(auth, provider);
    return await cred.user.getIdToken();
  } catch (err: any) {
    if (
      err?.code === 'auth/popup-blocked' ||
      err?.code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function completeFirebaseRedirect(): Promise<string | null> {
  if (!apiKey) return null;
  const auth = getFirebaseAuth();
  const result = await getRedirectResult(auth);
  if (!result?.user) return null;
  return result.user.getIdToken();
}
