// src/app/lib/firebase.ts
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
} from 'firebase/auth';

const env = (import.meta as any).env || {};
const apiKey = env.VITE_FIREBASE_API_KEY || '';
const projectId = env.VITE_FIREBASE_PROJECT_ID || 'authx-40b8d';
const authDomain = env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`;

export function isFirebaseConfigured(): boolean {
  return Boolean(apiKey);
}

export async function signInWithFirebaseProvider(
  providerName: 'google' | 'github'
): Promise<string> {
  if (!apiKey) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }

  const app =
    getApps().length > 0
      ? getApps()[0]!
      : initializeApp({ apiKey, authDomain, projectId });

  const auth = getAuth(app);
  const provider =
    providerName === 'google'
      ? new GoogleAuthProvider()
      : new GithubAuthProvider();

  const cred = await signInWithPopup(auth, provider);
  return cred.user.getIdToken();
}
