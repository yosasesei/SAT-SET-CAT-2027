import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  setDoc,
  collection,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AuthUserProfile, HasilTryOut, LeaderboardEntry } from '../types/cpns';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;

// Test Firestore connection on boot
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Koneksi Firestore offline. Periksa konfigurasi Firebase.');
    }
  }
}
void testConnection();

export function toAuthUserProfile(user: User): AuthUserProfile {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Peserta CAT',
    photoURL: user.photoURL,
  };
}

export function initAuth(
  onAuthSuccess?: (user: AuthUserProfile) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      onAuthSuccess?.(toAuthUserProfile(user));
    } else {
      onAuthFailure?.();
    }
  });
}

export async function googleSignIn(): Promise<AuthUserProfile> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    return toAuthUserProfile(result.user);
  } finally {
    isSigningIn = false;
  }
}

export async function logout(): Promise<void> {
  await auth.signOut();
}

/**
 * Menyinkronkan rekor skor terbaik peserta ke Firestore Leaderboard global
 */
export async function syncScoreToFirestore(
  user: AuthUserProfile,
  history: HasilTryOut[]
): Promise<LeaderboardEntry[]> {
  if (!user.uid || history.length === 0) {
    return fetchGlobalLeaderboard();
  }

  // Find user's best try out session
  const best = history.reduce((prev, curr) => (curr.totalSkor > prev.totalSkor ? curr : prev), history[0]);

  const entry: LeaderboardEntry = {
    uid: user.uid,
    nama: user.displayName,
    email: user.email,
    paketTerbaik: best.judulPaket,
    twk: best.perSubtes.TWK.skor,
    tiu: best.perSubtes.TIU.skor,
    tkp: best.perSubtes.TKP.skor,
    totalSkor: best.totalSkor,
    lulusNab: best.lulusNab,
    jumlahSesi: history.length,
    updatedAt: new Date().toISOString(),
  };

  const userDocRef = doc(db, 'leaderboard', user.uid);
  await setDoc(userDocRef, entry, { merge: true });

  return fetchGlobalLeaderboard();
}

/**
 * Mengambil seluruh peringkat global dari Firestore Leaderboard (dapat dilihat semua user yang install)
 */
export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const q = query(collection(db, 'leaderboard'), orderBy('totalSkor', 'desc'), limit(50));
    const snap = await getDocs(q);
    const raw: LeaderboardEntry[] = [];
    snap.forEach((d) => {
      const data = d.data() as LeaderboardEntry;
      if (data && data.uid && typeof data.totalSkor === 'number') {
        raw.push(data);
      }
    });

    // Sort descending by totalScore, then TKP, then TIU
    raw.sort((a, b) => {
      if (b.totalSkor !== a.totalSkor) return b.totalSkor - a.totalSkor;
      if (b.tkp !== a.tkp) return b.tkp - a.tkp;
      return b.tiu - a.tiu;
    });

    return raw.map((item, idx) => ({
      ...item,
      peringkat: idx + 1,
    }));
  } catch (err) {
    console.error('Gagal memuat global leaderboard dari Firestore:', err);
    return [];
  }
}
