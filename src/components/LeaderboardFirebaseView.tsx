import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  Globe,
  Lock,
  LogOut,
  Medal,
  RefreshCw,
  Send,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { AuthUserProfile, HasilTryOut, LeaderboardEntry } from '../types/cpns';
import { maskEmail } from '../utils/sheetsService';
import { BrandMark } from './BrandMark';

interface LeaderboardFirebaseViewProps {
  user: AuthUserProfile | null;
  needsAuth: boolean;
  isLoggingIn: boolean;
  authError: string | null;
  history: HasilTryOut[];
  leaderboard: LeaderboardEntry[];
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onSyncScore: () => Promise<void>;
  onRefreshLeaderboard: () => Promise<void>;
}

export function LeaderboardFirebaseView({
  user,
  needsAuth,
  isLoggingIn,
  authError,
  history,
  leaderboard,
  onLogin,
  onLogout,
  onSyncScore,
  onRefreshLeaderboard,
}: LeaderboardFirebaseViewProps) {
  const [busy, setBusy] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const isAuthenticated = Boolean(user && !needsAuth);

  const handleSync = async () => {
    setErrMsg(null);
    setStatusMsg(null);
    setBusy(true);
    try {
      await onSyncScore();
      setStatusMsg('Skor rekor terbaik Anda berhasil dikirim ke Leaderboard Global Cloud!');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Gagal mengirim skor ke database cloud.');
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    setErrMsg(null);
    setStatusMsg(null);
    setBusy(true);
    try {
      await onRefreshLeaderboard();
      setStatusMsg('Leaderboard global berhasil diperbarui.');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Gagal memuat leaderboard.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-[#A4B8AA]/12 pb-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E6CB7A]">
              <Globe className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Leaderboard Global Cloud (Firebase Firestore)</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#F2F4EF] sm:text-3xl">
              Peringkat Nasional SAT-SET-CAT
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-[#C7D4CB]">
              Semua peserta yang menginstal atau membuka aplikasi dapat melihat peringkat global ini secara real-time. Masuk dengan Akun Google untuk mengirim rekor skor try out Anda ke papan skor nasional.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] px-4 py-2.5">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E2B25] font-bold text-[#E6CB7A]">
                    {user?.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-xs font-semibold text-[#F2F4EF]">{user?.displayName}</div>
                  <div className="text-[11px] text-[#34D399]">Terhubung ke Cloud</div>
                </div>
                <button
                  type="button"
                  onClick={() => void onLogout()}
                  title="Keluar"
                  className="ml-2 text-[#7F9486] hover:text-[#F87171] transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void onLogin()}
                disabled={isLoggingIn}
                className="gsi-material-button !h-11"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span>{isLoggingIn ? 'Memproses Masuk...' : 'Sign in with Google'}</span>
                </div>
              </button>
            )}
          </div>
        </div>

        {isAuthenticated && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] p-4">
            <div className="flex items-center gap-3 text-xs text-[#C7D4CB]">
              <Cloud className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>
                Anda memiliki <strong className="font-mono text-[#E6CB7A]">{history.length} sesi try out</strong> tersimpan di peramban. Kirim rekor terbaik Anda ke Leaderboard Nasional.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void handleSync()}
              disabled={busy || history.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kirim Rekor Skor Saya</span>
            </button>
          </div>
        )}

        {authError && (
          <div role="alert" className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 p-4 text-xs text-[#F2F4EF]">
            {authError}
          </div>
        )}
        {errMsg && (
          <div role="alert" className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 p-4 text-xs text-[#F2F4EF]">
            {errMsg}
          </div>
        )}
        {statusMsg && (
          <div className="rounded-xl border border-[#34D399]/40 bg-[#34D399]/10 p-4 text-xs text-[#E5ECE7]">
            {statusMsg}
          </div>
        )}
      </motion.div>

      {/* Global Leaderboard Table */}
      <div className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A4B8AA]/12 pb-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F2F4EF]">
                Daftar Peringkat Nasional
              </h2>
              <p className="text-xs text-[#B8C7BC]">
                Diperbarui langsung dari cloud Firestore untuk seluruh pengguna.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-3.5 py-2 text-xs font-semibold text-[#E5ECE7] hover:border-[#D4AF37]/50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Muat Ulang Leaderboard</span>
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] p-8 sm:p-10 text-center space-y-4">
            <Lock className="mx-auto h-8 w-8 text-[#D4AF37]" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-[#F2F4EF]">
                Masuk dengan Google untuk Membuka Leaderboard &amp; Try Out
              </p>
              <p className="mx-auto max-w-md text-xs text-[#B8C7BC]">
                Peringkat nasional dan fitur Try Out CAT BKN serta Mini Try Out terhubung langsung dengan akun Google Anda.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onLogin()}
              disabled={isLoggingIn}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoggingIn ? 'Memproses Masuk...' : 'Masuk dengan Google Sekarang'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : leaderboard.length === 0 ? (
          <div className="rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] p-10 text-center space-y-3">
            <Users className="mx-auto h-8 w-8 text-[#7F9486]" aria-hidden="true" />
            <p className="text-sm text-[#C7D4CB]">Belum ada peserta yang mengirimkan skor ke Leaderboard Cloud.</p>
            <p className="text-xs text-[#7F9486]">
              Jadilah yang pertama masuk dan mengirimkan skor SKD CPNS Anda!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#A4B8AA]/15 text-xs font-semibold text-[#7F9486]">
                  <th className="py-3 pr-3">Rank</th>
                  <th className="py-3 px-3">Nama Peserta</th>
                  <th className="py-3 px-3 text-right">TWK</th>
                  <th className="py-3 px-3 text-right">TIU</th>
                  <th className="py-3 px-3 text-right">TKP</th>
                  <th className="py-3 px-3 text-right">Total Skor</th>
                  <th className="py-3 pl-3">Status Kelulusan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A4B8AA]/10">
                {leaderboard.map((row) => {
                  const isSelf = user && row.uid === user.uid;
                  return (
                    <tr
                      key={row.uid}
                      className={isSelf ? 'bg-[#1E2B25]/80' : 'hover:bg-[#1E2B25]/35'}
                    >
                      <td className="py-3 pr-3 font-mono font-bold tabular-nums">
                        {row.peringkat === 1 ? (
                          <span className="inline-flex items-center gap-1 text-[#E6CB7A]">
                            <Trophy className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                            <span>#1</span>
                          </span>
                        ) : row.peringkat === 2 ? (
                          <span className="inline-flex items-center gap-1 text-[#E5ECE7]">
                            <Medal className="h-4 w-4 text-[#C7D4CB]" aria-hidden="true" />
                            <span>#2</span>
                          </span>
                        ) : row.peringkat === 3 ? (
                          <span className="inline-flex items-center gap-1 text-[#C9A24B]">
                            <Award className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
                            <span>#3</span>
                          </span>
                        ) : (
                          <span className="text-[#B8C7BC]">#{row.peringkat}</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#F2F4EF]">
                          {row.nama} {isSelf && <span className="text-xs text-[#E6CB7A]">(Anda)</span>}
                        </div>
                        <div className="text-[11px] text-[#7F9486]">
                          {maskEmail(row.email)} · {row.paketTerbaik}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#E5ECE7]">{row.twk}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#E5ECE7]">{row.tiu}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-[#E5ECE7]">{row.tkp}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[#E6CB7A]">
                        {row.totalSkor}
                      </td>
                      <td className="py-3 pl-3">
                        <span
                          className={`text-xs font-semibold ${
                            row.lulusNab ? 'text-[#34D399]' : 'text-[#F87171]'
                          }`}
                        >
                          {row.lulusNab ? 'LULUS NAB' : 'BELUM NAB'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
