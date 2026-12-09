import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AuthUserProfile } from '../types/cpns';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
] as const;

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of WORKSPACE_SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
// Store access token strictly in JS memory (never in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;

export function toAuthUserProfile(user: User): AuthUserProfile {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Peserta CAT',
    photoURL: user.photoURL,
  };
}

export function initAuth(
  onAuthSuccess?: (user: AuthUserProfile, token: string) => void,
  onAuthFailure?: (signedInUserWithoutToken?: AuthUserProfile) => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      const profile = toAuthUserProfile(user);
      if (cachedAccessToken) {
        onAuthSuccess?.(profile, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(profile);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(undefined);
    }
  });
}

export async function googleSignIn(): Promise<{
  user: AuthUserProfile;
  accessToken: string;
} | null> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Token akses Google Sheets belum diperoleh. Silakan setujui izin Google Sheets & Drive.');
    }
    cachedAccessToken = credential.accessToken;
    return {
      user: toAuthUserProfile(result.user),
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export async function logout(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}
