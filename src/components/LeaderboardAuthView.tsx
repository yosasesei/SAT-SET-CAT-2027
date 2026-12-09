import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  LogOut,
  Medal,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type {
  AuthUserProfile,
  HasilTryOut,
  LeaderboardEntry,
  SpreadsheetConnection,
} from '../types/cpns';
import { SAT_SET_CAT_APPS_SCRIPT } from '../utils/appsScriptTemplate';
import {
  appendScoreToSheet,
  createSatSetCatSpreadsheet,
  extractSpreadsheetId,
  fetchLeaderboardFromAppsScript,
  fetchLeaderboardFromSheet,
  getSpreadsheetMetadata,
  maskEmail,
  validateAppsScriptUrl,
} from '../utils/sheetsService';
import { BrandMark } from './BrandMark';

interface LeaderboardAuthViewProps {
  user: AuthUserProfile | null;
  needsAuth: boolean;
  accessToken: string | null;
  isLoggingIn: boolean;
  authError: string | null;
  history: HasilTryOut[];
  connection: SpreadsheetConnection | null;
  leaderboard: LeaderboardEntry[];
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onConnectionChange: (conn: SpreadsheetConnection | null) => void;
  onLeaderboardChange: (entries: LeaderboardEntry[]) => void;
}

type ConfirmModalState =
  | null
  | { type: 'create_sheet' }
  | { type: 'sync_scores'; count: number };

export function LeaderboardAuthView({
  user,
  needsAuth,
  accessToken,
  isLoggingIn,
  authError,
  history,
  connection,
  leaderboard,
  onLogin,
  onLogout,
  onConnectionChange,
  onLeaderboardChange,
}: LeaderboardAuthViewProps) {
  const [sheetInput, setSheetInput] = useState<string>(connection?.spreadsheetId ?? '');
  const [scriptUrlInput, setScriptUrlInput] = useState<string>(connection?.appsScriptUrl ?? '');
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [showScriptPanel, setShowScriptPanel] = useState<boolean>(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>(null);

  const isAuthenticated = Boolean(user && accessToken && !needsAuth);

  const handleLinkExistingSheet = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    if (!accessToken) {
      setErrorMessage('Sesi Google Sheets belum aktif. Silakan masuk kembali dengan Google.');
      return;
    }
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMessage('Masukkan ID atau tautan Google Spreadsheet yang valid.');
      return;
    }

    setBusyMessage('Memeriksa struktur Google Spreadsheet...');
    try {
      const meta = await getSpreadsheetMetadata(accessToken, id);
      const sheetLb = meta.sheetTitles.find((t) => t.toLowerCase().includes('leaderboard')) ?? meta.sheetTitles[0] ?? 'Leaderboard';
      const sheetRw = meta.sheetTitles.find((t) => t.toLowerCase().includes('riwayat')) ?? meta.sheetTitles[1] ?? meta.sheetTitles[0] ?? 'Riwayat_Skor';

      const nextConn: SpreadsheetConnection = {
        spreadsheetId: id,
        spreadsheetUrl: meta.spreadsheetUrl,
        judul: meta.title,
        sheetLeaderboard: sheetLb,
        sheetRiwayat: sheetRw,
        appsScriptUrl: connection?.appsScriptUrl,
      };
      onConnectionChange(nextConn);

      const rows = await fetchLeaderboardFromSheet(accessToken, nextConn);
      onLeaderboardChange(rows);
      setStatusMessage(`Berhasil terhubung ke "${meta.title}" (${rows.length} peserta di leaderboard).`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menghubungkan Spreadsheet.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleConfirmCreateSheet = async () => {
    setConfirmModal(null);
    if (!accessToken || !user) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Membuat Google Spreadsheet & rumus Leaderboard...');
    try {
      const created = await createSatSetCatSpreadsheet(accessToken, user);
      const withScript: SpreadsheetConnection = {
        ...created,
        appsScriptUrl: connection?.appsScriptUrl,
      };
      onConnectionChange(withScript);
      setSheetInput(created.spreadsheetId);

      if (history.length > 0) {
        const ranked = await appendScoreToSheet(accessToken, withScript, user, history);
        onLeaderboardChange(ranked);
        setStatusMessage(
          `Spreadsheet "${created.judul}" berhasil dibuat dan ${history.length} riwayat skor Anda langsung disinkronkan.`
        );
      } else {
        onLeaderboardChange([]);
        setStatusMessage(`Spreadsheet "${created.judul}" berhasil dibuat di Google Drive Anda.`);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal membuat Spreadsheet.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleConfirmSyncScores = async () => {
    setConfirmModal(null);
    if (!accessToken || !user || !connection) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Mengirim riwayat skor ke Google Spreadsheet...');
    try {
      const ranked = await appendScoreToSheet(accessToken, connection, user, history);
      onLeaderboardChange(ranked);
      setStatusMessage(
        `${history.length} catatan try out Anda berhasil disinkronkan ke "${connection.judul}".`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menyinkronkan skor.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleRefreshLeaderboard = async () => {
    if (!accessToken) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setBusyMessage('Memuat leaderboard terbaru...');
    try {
      if (scriptUrlInput.trim()) {
        const validUrl = validateAppsScriptUrl(scriptUrlInput);
        if (!validUrl) {
          throw new Error('URL Apps Script harus berasal dari https://script.google.com/macros/s/...');
        }
        const entries = await fetchLeaderboardFromAppsScript(validUrl, accessToken);
        onLeaderboardChange(entries);
        if (connection) {
          onConnectionChange({ ...connection, appsScriptUrl: validUrl });
        }
        setStatusMessage(`Leaderboard berhasil dimuat dari Apps Script (${entries.length} peserta).`);
      } else if (connection) {
        const entries = await fetchLeaderboardFromSheet(accessToken, connection);
        onLeaderboardChange(entries);
        setStatusMessage(`Leaderboard diperbarui dari Google Sheets (${entries.length} peserta).`);
      } else {
        setErrorMessage('Hubungkan atau buat Google Spreadsheet terlebih dahulu.');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memuat leaderboard.');
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(SAT_SET_CAT_APPS_SCRIPT);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2200);
    } catch {
      setErrorMessage('Tidak dapat menyalin otomatis. Silakan unduh file .gs langsung.');
    }
  };

  // GATE 1: Unauthenticated -> Passwordless Personal Login Page (Leaderboard strictly hidden!)
  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-8 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-10 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-7 space-y-6">
            <BrandMark size="lg" showTagline />

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E6CB7A]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Akses Personal Tanpa Kata Sandi · Khusus Pengguna Masuk</span>
              </div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#F2F4EF] sm:text-4xl [text-wrap:balance]">
                Masuk Personal untuk Leaderboard &amp; Sinkronisasi Spreadsheet
              </h1>
              <p className="text-sm leading-relaxed text-[#C7D4CB]">
                Peringkat <strong>Leaderboard SAT-SET-CAT</strong> dan integrasi Google Sheets dilindungi agar hanya pengguna yang terautentikasi yang dapat melihat daftar skor peserta, membuat spreadsheet otomatis di Google Drive, serta mengakses endpoint Apps Script leaderboard.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 p-4 text-xs text-[#F2F4EF]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F87171] mt-0.5" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => void onLogin()}
                disabled={isLoggingIn}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                      aria-hidden="true"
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
                  <span>{isLoggingIn ? 'Menghubungkan Akun Google...' : 'Sign in with Google'}</span>
                </div>
              </button>

              <p className="text-xs text-[#7F9486]">
                Masuk instan satu klik tanpa membuat kata sandi baru. Token sesi dikelola aman di memori peramban.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#E6CB7A]">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Fitur Setelah Masuk</span>
            </div>
            <ul className="space-y-3 text-xs leading-relaxed text-[#C7D4CB]">
              <li className="flex items-start gap-2.5">
                <Trophy className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#F2F4EF]">Leaderboard Khusus User:</strong> Peringkat peserta diurutkan berdasarkan total skor SKD dan nilai TKP tertinggi.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#F2F4EF]">Buat Spreadsheet Otomatis:</strong> Menghasilkan Google Sheets berisi tab <em>Leaderboard</em>, <em>Riwayat_Skor</em>, dan <em>Peserta_Akses</em> langsung di Drive Anda.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Code2 className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[#F2F4EF]">Google Apps Script Terproteksi:</strong> Dapatkan skrip <code>Code.gs</code> lengkap yang memverifikasi email Google sebelum menampilkan leaderboard.
                </span>
              </li>
            </ul>
          </div>
        </motion.div>
      </div>
    );
  }

  // GATE 2: Authenticated User Dashboard + Spreadsheet Integration + Leaderboard + Apps Script
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Authenticated User Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6">
        <div className="flex items-center gap-4">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={`Foto profil ${user.displayName}`}
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-xl border border-[#D4AF37]/40 object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#1E2B25] font-display text-lg font-bold text-[#E6CB7A]">
              {user?.displayName.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#34D399]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Terautentikasi Tanpa Password</span>
            </div>
            <h1 className="font-display text-xl font-bold text-[#F2F4EF] sm:text-2xl">
              {user?.displayName}
            </h1>
            <p className="text-xs text-[#B8C7BC]">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowScriptPanel((s) => !s)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-4 py-2 text-xs font-semibold text-[#E6CB7A] hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            <span>{showScriptPanel ? 'Tutup Script & Template' : 'Script Apps Script & CSV'}</span>
          </button>

          <button
            type="button"
            onClick={() => void onLogout()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#A4B8AA]/25 px-4 py-2 text-xs font-medium text-[#C7D4CB] hover:border-[#F87171]/60 hover:text-[#F87171] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Status & Error Banners */}
      {(busyMessage || statusMessage || errorMessage) && (
        <div className="space-y-2">
          {busyMessage && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#D4AF37]/35 bg-[#1E2B25] px-4 py-3 text-xs text-[#E6CB7A]">
              <RefreshCw className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>{busyMessage}</span>
            </div>
          )}
          {statusMessage && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-3 text-xs text-[#E5ECE7]">
              <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 px-4 py-3 text-xs text-[#F2F4EF]"
            >
              <AlertTriangle className="h-4 w-4 text-[#F87171] shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      )}

      {/* Spreadsheet Connection & Sync Panel */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#A4B8AA]/12 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F2F4EF]">
                Integrasi Google Spreadsheet
              </h2>
              <p className="mt-1 text-xs text-[#B8C7BC]">
                Buat spreadsheet baru otomatis atau tautkan spreadsheet leaderboard yang sudah ada.
              </p>
            </div>
            <FileSpreadsheet className="h-5 w-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
          </div>

          {connection ? (
            <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] p-4 space-y-3">
              <div className="text-xs font-semibold text-[#E6CB7A]">Spreadsheet Terhubung</div>
              <div className="text-sm font-semibold text-[#F2F4EF]">{connection.judul}</div>
              <div className="font-mono text-[11px] text-[#7F9486] break-all">
                ID: {connection.spreadsheetId}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={connection.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E6CB7A] hover:underline"
                >
                  <span>Buka Google Sheets</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmModal({ type: 'sync_scores', count: history.length })}
                  disabled={Boolean(busyMessage) || history.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] disabled:opacity-45 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kirim {history.length} Skor Saya</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmModal({ type: 'create_sheet' })}
              disabled={Boolean(busyMessage)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Buat Spreadsheet Leaderboard Otomatis</span>
            </button>
          )}

          <div className="space-y-3 border-t border-[#A4B8AA]/12 pt-4">
            <div>
              <label htmlFor="input-spreadsheet-id" className="block text-xs font-medium text-[#C7D4CB] mb-1.5">
                Atau Tautkan URL / ID Spreadsheet yang Sudah Ada
              </label>
              <div className="flex gap-2">
                <input
                  id="input-spreadsheet-id"
                  type="text"
                  value={sheetInput}
                  onChange={(e) => setSheetInput(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="flex-1 rounded-lg border border-[#A4B8AA]/20 bg-[#0F1613] px-3 py-2 text-xs text-[#F2F4EF] placeholder:text-[#7F9486] focus:border-[#D4AF37] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleLinkExistingSheet()}
                  disabled={Boolean(busyMessage)}
                  className="rounded-lg border border-[#D4AF37]/40 bg-[#1E2B25] px-3.5 py-2 text-xs font-semibold text-[#E6CB7A] hover:bg-[#293A32] cursor-pointer whitespace-nowrap"
                >
                  Hubungkan
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="input-apps-script-url" className="block text-xs font-medium text-[#C7D4CB] mb-1.5">
                URL Web App Google Apps Script (Opsional untuk Leaderboard Tim)
              </label>
              <input
                id="input-apps-script-url"
                type="url"
                value={scriptUrlInput}
                onChange={(e) => setScriptUrlInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full rounded-lg border border-[#A4B8AA]/20 bg-[#0F1613] px-3 py-2 text-xs text-[#F2F4EF] placeholder:text-[#7F9486] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Leaderboard Table (Strictly Authenticated Only) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A4B8AA]/12 pb-4">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#F2F4EF]">
                  Leaderboard SKD CPNS
                </h2>
                <p className="text-xs text-[#B8C7BC]">
                  Peringkat terbaik peserta dari Google Spreadsheet terhubung (khusus pengguna masuk).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleRefreshLeaderboard()}
              disabled={Boolean(busyMessage)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-3.5 py-2 text-xs font-semibold text-[#E5ECE7] hover:border-[#D4AF37]/50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
          </div>

          {leaderboard.length === 0 ? (
            <div className="rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] p-8 text-center space-y-3">
              <p className="text-sm text-[#C7D4CB]">
                Belum ada baris skor di Leaderboard Spreadsheet.
              </p>
              <p className="text-xs text-[#7F9486]">
                Klik &ldquo;Buat Spreadsheet Leaderboard Otomatis&rdquo; atau selesaikan satu sesi Try Out lalu kirim skor Anda ke Google Sheets.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#A4B8AA]/15 text-xs font-semibold text-[#7F9486]">
                    <th className="py-3 pr-3">Rank</th>
                    <th className="py-3 px-3">Peserta</th>
                    <th className="py-3 px-3 text-right">TWK</th>
                    <th className="py-3 px-3 text-right">TIU</th>
                    <th className="py-3 px-3 text-right">TKP</th>
                    <th className="py-3 px-3 text-right">Total</th>
                    <th className="py-3 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#A4B8AA]/10">
                  {leaderboard.map((row) => {
                    const isSelf = row.email.toLowerCase() === user?.email.toLowerCase();
                    return (
                      <tr
                        key={`${row.peringkat}-${row.email}`}
                        className={isSelf ? 'bg-[#1E2B25]/70' : 'hover:bg-[#1E2B25]/35'}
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
      </section>

      {/* Google Apps Script & CSV Template Drawer */}
      {showScriptPanel && (
        <section className="rounded-2xl border border-[#D4AF37]/30 bg-[#16201C] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#A4B8AA]/12 pb-5">
            <div>
              <div className="text-xs font-semibold text-[#E6CB7A]">
                Google Apps Script (Code.gs) &amp; Template Spreadsheet
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#F2F4EF]">
                Skrip Pengaman Leaderboard Khusus User Terdaftar
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#B8C7BC]">
                Pasang skrip ini pada menu <em>Ekstensi &rarr; Apps Script</em> di Google Spreadsheet Anda. Saat diterbitkan dengan opsi <strong>Execute as: User accessing the web app</strong>, pengunjung anonim otomatis ditolak dan hanya pengguna dengan Akun Google terdaftar yang bisa melihat Leaderboard.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/templates/SAT-SET-CAT_Leaderboard_Template.csv"
                download="SAT-SET-CAT_Leaderboard_Template.csv"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-3.5 py-2 text-xs font-semibold text-[#E5ECE7] hover:border-[#D4AF37]/50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unduh Template .CSV</span>
              </a>

              <a
                href="/templates/SAT-SET-CAT_Leaderboard_Script.gs"
                download="SAT-SET-CAT_Leaderboard_Script.gs"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#1E2B25] px-3.5 py-2 text-xs font-semibold text-[#E6CB7A] hover:bg-[#293A32]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unduh Script .GS</span>
              </a>

              <button
                type="button"
                onClick={() => void handleCopyScript()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
              >
                {copiedScript ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Code.gs</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-4 font-mono text-[11px] leading-relaxed text-[#C7D4CB]">
            {SAT_SET_CAT_APPS_SCRIPT}
          </pre>
        </section>
      )}

      {/* Explicit Confirmation Modal for Spreadsheet Mutations */}
      {confirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-sheets-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#A4B8AA]/25 bg-[#16201C] p-6 space-y-4">
            <h2 id="modal-sheets-confirm-title" className="font-display text-lg font-bold text-[#F2F4EF]">
              {confirmModal.type === 'create_sheet'
                ? 'Buat Spreadsheet Google Sheets Baru?'
                : 'Kirim Skor Try Out ke Google Sheets?'}
            </h2>
            <p className="text-sm leading-relaxed text-[#C7D4CB]">
              {confirmModal.type === 'create_sheet' ? (
                <>
                  Aplikasi akan membuat berkas spreadsheet baru berjudul{' '}
                  <strong className="text-[#E6CB7A]">
                    &ldquo;SAT-SET-CAT — Leaderboard &amp; Rekap Skor&rdquo;
                  </strong>{' '}
                  di Google Drive Anda dengan tab <em>Leaderboard</em>, <em>Riwayat_Skor</em>, dan{' '}
                  <em>Peserta_Akses</em>.
                </>
              ) : (
                <>
                  Aplikasi akan menambahkan{' '}
                  <strong className="font-mono text-[#E6CB7A]">{confirmModal.count} baris skor</strong>{' '}
                  ke tab <em>{connection?.sheetRiwayat ?? 'Riwayat_Skor'}</em> pada spreadsheet{' '}
                  <strong className="text-[#F2F4EF]">{connection?.judul}</strong>.
                </>
              )}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="rounded-lg border border-[#A4B8AA]/25 px-4 py-2 text-xs font-medium text-[#E5ECE7] hover:border-[#D4AF37]/50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() =>
                  void (confirmModal.type === 'create_sheet'
                    ? handleConfirmCreateSheet()
                    : handleConfirmSyncScores())
                }
                className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
              >
                {confirmModal.type === 'create_sheet' ? 'Ya, Buat Spreadsheet' : 'Ya, Kirim Skor'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
