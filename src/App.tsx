import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { BankSoalJsonView } from './components/BankSoalJsonView';
import { HomeView } from './components/HomeView';
import { LeaderboardFirebaseView } from './components/LeaderboardFirebaseView';
import { MateriView } from './components/MateriView';
import { MiniTryOutView } from './components/MiniTryOutView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar, type AppRoute } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TryOutCatView } from './components/TryOutCatView';
import { initNativeShell } from './utils/mobilePlatform';
import type {
  AuthUserProfile,
  BankSoalDataset,
  BankSoalMetadata,
  HasilTryOut,
  LeaderboardEntry,
  SoalCPNS,
} from './types/cpns';
import {
  fetchGlobalLeaderboard,
  googleSignIn,
  initAuth,
  logout,
  syncScoreToFirestore,
} from './utils/firebaseService';

const HISTORY_STORAGE_KEY = 'satsetcat_tryout_history_v1';
const LEGACY_HISTORY_STORAGE_KEY = 'nusaabdi_tryout_history_v1';

function readStoredHistory(): HasilTryOut[] {
  try {
    const raw =
      window.localStorage.getItem(HISTORY_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'mini';
    const v = params.get('view');
    if (v === 'materi' || v === 'mini' || v === 'cat' || v === 'bank' || v === 'leaderboard') {
      return v;
    }
    if (v === 'login') return 'leaderboard';
    return 'beranda';
  });

  const [autoStartMini, setAutoStartMini] = useState<boolean>(() => {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  const [allSoal, setAllSoal] = useState<SoalCPNS[]>([]);
  const [metadata, setMetadata] = useState<BankSoalMetadata | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [history, setHistory] = useState<HasilTryOut[]>(() => readStoredHistory());
  const [examLocked, setExamLocked] = useState<boolean>(false);

  // Firebase Auth & Firestore Leaderboard state
  const [user, setUser] = useState<AuthUserProfile | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    void initNativeShell();
    const unsub = initAuth(
      (profile) => {
        setUser(profile);
        setNeedsAuth(false);
        setAuthError(null);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  const loadLeaderboard = useCallback(async () => {
    try {
      const entries = await fetchGlobalLeaderboard();
      setLeaderboard(entries);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadLeaderboard();
    } else {
      setLeaderboard([]);
    }
  }, [user, loadLeaderboard]);

  const loadBankSoal = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/data/soal_cpns_hots_2000.json');
      if (!res.ok) {
        throw new Error(`Gagal memuat data soal (HTTP ${res.status})`);
      }
      const data = (await res.json()) as BankSoalDataset;
      setMetadata(data.metadata);
      setAllSoal(data.soal);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat bank soal.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBankSoal();
  }, [loadBankSoal]);

  const handleLogin = useCallback(async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const profile = await googleSignIn();
      setUser(profile);
      setNeedsAuth(false);
      void loadLeaderboard();
      // If user was trying to access tryout, navigate to leaderboards or back
      setRoute('beranda');
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk dengan Google. Pastikan pop-up tidak diblokir peramban.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  }, [loadLeaderboard]);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setRoute('beranda');
  }, []);

  const handleSyncScore = useCallback(async () => {
    if (!user) return;
    const updated = await syncScoreToFirestore(user, history);
    setLeaderboard(updated);
  }, [user, history]);

  const handleSaveResult = useCallback(
    (hasil: HasilTryOut) => {
      setHistory((prev) => {
        const next = [hasil, ...prev].slice(0, 30);
        try {
          window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (user) {
          void syncScoreToFirestore(user, next).then((entries) => setLeaderboard(entries));
        }
        return next;
      });
    },
    [user]
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const handleNavigate = useCallback(
    (target: AppRoute) => {
      if (examLocked && target !== route) return;
      if ((target === 'cat' || target === 'mini') && !user) {
        setRoute('leaderboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setAutoStartMini(false);
      setRoute(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [examLocked, route, user]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#0F1613] text-[#F2F4EF] pb-20 md:pb-0">
        <Navbar activeRoute={route} onNavigate={handleNavigate} examLocked={examLocked} />

        <main className="flex-1">
          {loading ? (
            <div className="mx-auto max-w-[960px] px-4 py-20 text-center space-y-4">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#D4AF37] border-t-transparent" />
              <p className="text-sm text-[#C7D4CB]">Memuat 2.040 butir soal CPNS HOTS dari berkas JSON...</p>
            </div>
          ) : loadError ? (
            <div className="mx-auto max-w-[640px] px-4 py-20 text-center">
              <div className="rounded-2xl border border-[#F87171]/35 bg-[#16201C] p-8 space-y-4">
                <h1 className="font-display text-xl font-bold text-[#F2F4EF]">
                  Gagal Memuat Bank Soal JSON
                </h1>
                <p className="text-sm text-[#C7D4CB]">{loadError}</p>
                <button
                  type="button"
                  onClick={() => void loadBankSoal()}
                  className="rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
                >
                  Muat Ulang Data Soal
                </button>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={route}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                {route === 'beranda' && (
                  <HomeView
                    metadata={metadata}
                    history={history}
                    user={user}
                    onNavigate={handleNavigate}
                    onClearHistory={handleClearHistory}
                    onOpenLoginModal={() => handleNavigate('leaderboard')}
                  />
                )}
                {route === 'materi' && <MateriView onNavigate={handleNavigate} />}
                {route === 'mini' && (
                  <MiniTryOutView
                    allSoal={allSoal}
                    onSaveResult={handleSaveResult}
                    autoStart={autoStartMini}
                  />
                )}
                {route === 'cat' && (
                  <TryOutCatView
                    allSoal={allSoal}
                    onSaveResult={handleSaveResult}
                    onExamLockChange={setExamLocked}
                  />
                )}
                {route === 'bank' && <BankSoalJsonView allSoal={allSoal} metadata={metadata} />}
                {route === 'leaderboard' && (
                  <LeaderboardFirebaseView
                    user={user}
                    needsAuth={needsAuth}
                    isLoggingIn={isLoggingIn}
                    authError={authError}
                    history={history}
                    leaderboard={leaderboard}
                    onLogin={handleLogin}
                    onLogout={handleLogout}
                    onSyncScore={handleSyncScore}
                    onRefreshLeaderboard={loadLeaderboard}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        <footer className="border-t border-[#A4B8AA]/12 bg-[#0F1613] py-6 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 text-xs text-[#7F9486]">
            <span>
              SAT-SET-CAT · Persiapan SKD CPNS HOTS sesuai KepmenPAN-RB No. 321/2024
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/data/soal_cpns_hots_2000.json"
                download="soal_cpns_hots_2000.json"
                className="text-[#E6CB7A] hover:underline"
              >
                Unduh Dataset JSON ({(allSoal.length || 2040).toLocaleString('id-ID')} Soal)
              </a>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => handleNavigate('leaderboard')}
                className="text-[#E6CB7A] hover:underline cursor-pointer"
              >
                Leaderboard Global
              </button>
            </div>
          </div>
        </footer>

        <MobileBottomNav
          activeRoute={route}
          isAuthenticated={Boolean(user && !needsAuth)}
          examLocked={examLocked}
          onNavigate={handleNavigate}
        />
        <OfflineIndicator />
      </div>
    </MotionConfig>
  );
}
