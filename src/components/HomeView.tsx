import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileJson2,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { AuthUserProfile, BankSoalMetadata, HasilTryOut } from '../types/cpns';
import { formatTimer } from '../utils/examEngine';
import type { AppRoute } from './Navbar';

interface HomeViewProps {
  metadata: BankSoalMetadata | null;
  history: HasilTryOut[];
  user: AuthUserProfile | null;
  onNavigate: (route: AppRoute) => void;
  onClearHistory: () => void;
  onOpenLoginModal: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function HomeView({
  metadata,
  history,
  user,
  onNavigate,
  onClearHistory,
  onOpenLoginModal,
}: HomeViewProps) {
  const totalQuestions = metadata?.totalSoal ?? 2040;
  const bestScore = history.reduce((max, h) => (h.totalSkor > max ? h.totalSkor : max), 0);
  const isAuthenticated = Boolean(user);

  const handleGuardedNavigate = (route: AppRoute) => {
    if (route === 'cat' || route === 'mini') {
      if (!isAuthenticated) {
        onOpenLoginModal();
        return;
      }
    }
    onNavigate(route);
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12 space-y-12">
      {/* Hero Split */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch"
      >
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-10">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#A4B8AA]">
              <span className="inline-flex items-center gap-1.5 text-[#E6CB7A] whitespace-nowrap">
                <Zap className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>SAT-SET-CAT</span>
              </span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <span aria-hidden="true">·</span>
                <span>KepmenPAN-RB No. 321/2024</span>
              </span>
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{totalQuestions.toLocaleString('id-ID')} Soal JSON</span>
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-[#F2F4EF] sm:text-5xl [text-wrap:balance]">
              Persiapan SKD CPNS HOTS yang Cepat, Presisi, dan Siap CAT BKN
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#C7D4CB]">
              Kuasai Tes Wawasan Kebangsaan, Tes Inteligensi Umum, dan Tes Karakteristik Pribadi melalui bank soal JSON berjumlah {totalQuestions.toLocaleString('id-ID')} butir HOTS terverifikasi—lengkap dengan materi kisi-kisi terbaru, mini try out cepat, simulasi CAT BKN 110 soal, serta leaderboard nasional terintegrasi Cloud.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3.5 pt-6 border-t border-[#A4B8AA]/12">
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              onClick={() => handleGuardedNavigate('cat')}
              className="inline-flex items-center gap-2.5 rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#0F1613] transition-colors hover:bg-[#E6CB7A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6CB7A]"
            >
              {!isAuthenticated && <Lock className="h-4 w-4" aria-hidden="true" />}
              <span>Mulai Try Out CAT 110 Soal</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              onClick={() => handleGuardedNavigate('mini')}
              className="inline-flex items-center gap-2 rounded-lg border border-[#A4B8AA]/25 bg-[#1E2B25] px-5 py-3 text-sm font-medium text-[#F2F4EF] transition-colors hover:border-[#D4AF37]/60 hover:text-[#E6CB7A] cursor-pointer"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />}
              <Clock className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Latihan Mini Try Out</span>
            </motion.button>

            {!isAuthenticated && (
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-4 py-3 text-sm font-semibold text-[#E6CB7A] hover:bg-[#D4AF37]/20 cursor-pointer"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Masuk Google untuk Buka Try Out</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] min-h-[280px]">
          <img
            src="/src/assets/images/materi_archipelago_gold_1796811459416.jpg"
            alt="Relief topografi kepulauan Indonesia bernuansa dark sage dan emas"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center scale-[1.28]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0F1613] via-[#0F1613]/40 to-[#0F1613]/25"
          />
          <div className="absolute inset-x-0 bottom-0 p-6">
            <p className="text-xs font-semibold text-[#E6CB7A]">Kurikulum Terpadu ASN BerAKHLAK</p>
            <p className="mt-1 text-sm text-[#E5ECE7]">
              600 soal TWK · 720 soal TIU (Verbal, Numerik, Figural SVG) · 720 soal TKP bobot 1–5
            </p>
          </div>
        </div>
      </motion.section>

      {/* 4-Column KPI Strip */}
      <section aria-label="Ringkasan standar SKD CPNS" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Bank Soal JSON',
            value: totalQuestions.toLocaleString('id-ID'),
            desc: 'Butir HOTS siap unduh & uji',
            icon: FileJson2,
            accent: false,
          },
          {
            label: 'Format CAT BKN',
            value: '110 Soal',
            desc: '30 TWK · 35 TIU · 45 TKP',
            icon: Layers,
            accent: false,
          },
          {
            label: 'Waktu & NAB Umum',
            value: '100 Menit',
            desc: 'Ambang Batas 65 · 80 · 166',
            icon: Timer,
            accent: false,
          },
          {
            label: 'Rekor Skor Anda',
            value: history.length > 0 ? String(bestScore) : '—',
            desc: history.length > 0 ? `${history.length} riwayat sesi tersimpan` : 'Belum ada riwayat ujian',
            icon: ShieldCheck,
            accent: true,
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.22, delay: idx * 0.04, ease: EASE_OUT_EXPO }}
              className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-5 transition-colors hover:border-[#D4AF37]/35"
            >
              <div className="flex items-center justify-between text-xs text-[#7F9486]">
                <span>{kpi.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/25 bg-[#1E2B25] text-[#D4AF37]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p
                className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
                  kpi.accent ? 'text-[#E6CB7A]' : 'text-[#F2F4EF]'
                }`}
              >
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[#B8C7BC]">{kpi.desc}</p>
            </motion.div>
          );
        })}
      </section>

      {/* Primary Learning & Leaderboard Modes */}
      <section aria-labelledby="heading-mode-belajar" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="heading-mode-belajar" className="font-display text-2xl font-bold text-[#F2F4EF]">
              Empat Pilar Persiapan SAT-SET-CAT
            </h2>
            <p className="mt-1 text-sm text-[#B8C7BC]">
              Pahami konsep inti, asah kecepatan di mini try out, uji ketahanan simulasi CAT 110 soal, lalu pantau peringkat Anda di Leaderboard Nasional.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="flex flex-col justify-between rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 transition-colors hover:border-[#D4AF37]/40"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#7F9486]">
                <span>01 · Fondasi Konsep</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/25 bg-[#1E2B25] text-[#D4AF37]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F2F4EF]">
                Materi &amp; Kisi-Kisi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8C7BC]">
                Ringkasan pasal UUD 1945, UU ASN &amp; Tipikor, kaidah EYD V, rumus cepat TIU, strategi TKP skor 5, dan kalkulator ambang batas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E6CB7A] hover:underline cursor-pointer"
            >
              <span>Buka Modul Materi</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
              isAuthenticated
                ? 'border-[#A4B8AA]/15 bg-[#16201C] hover:border-[#D4AF37]/40'
                : 'border-[#D4AF37]/30 bg-[#16201C]/90'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#7F9486]">
                <span>02 · Latihan Terfokus</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/25 bg-[#1E2B25] text-[#D4AF37]">
                  {isAuthenticated ? <Zap className="h-4 w-4" /> : <Lock className="h-4 w-4 text-[#D4AF37]" />}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F2F4EF]">
                Mini Try Out Cepat
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8C7BC]">
                Sesi ringkas 10, 15, atau 25 soal HOTS fokus Campuran, TWK, TIU, atau TKP dilengkapi pembahasan instan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleGuardedNavigate('mini')}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E6CB7A] hover:underline cursor-pointer"
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{isAuthenticated ? 'Mulai Mini Try Out' : 'Masuk untuk Membuka'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className={`flex flex-col justify-between rounded-xl border p-6 ${
              isAuthenticated ? 'border-[#D4AF37]/40 bg-[#1A2621]' : 'border-[#A4B8AA]/20 bg-[#16201C]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#E6CB7A]">
                <span>03 · Simulasi Resmi</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#0F1613] text-[#E6CB7A]">
                  {isAuthenticated ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4 text-[#D4AF37]" />}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F2F4EF]">
                Try Out CAT BKN
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C7D4CB]">
                18 paket simulasi penuh 110 soal dalam 100 menit lengkap dengan matriks navigasi 110 nomor, Ragu-ragu, dan vonis NAB resmi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleGuardedNavigate('cat')}
              className={`mt-6 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                isAuthenticated
                  ? 'bg-[#D4AF37] text-[#0F1613] hover:bg-[#E6CB7A]'
                  : 'border border-[#D4AF37]/60 bg-[#1E2B25] text-[#E6CB7A] hover:bg-[#293A32]'
              }`}
            >
              {!isAuthenticated && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{isAuthenticated ? 'Masuk Ruang CAT' : 'Masuk untuk Membuka CAT'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="flex flex-col justify-between rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 transition-colors hover:border-[#D4AF37]/40"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-[#7F9486]">
                <span>04 · Peringkat Nasional</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/25 bg-[#1E2B25] text-[#D4AF37]">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#F2F4EF]">
                Leaderboard Cloud
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8C7BC]">
                Pantau peringkat skor terbaik Anda bersaing dengan seluruh peserta di seluruh Indonesia secara real-time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E6CB7A] hover:underline cursor-pointer"
            >
              <span>{isAuthenticated ? 'Buka Leaderboard' : 'Lihat Leaderboard'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Persisted Local History */}
      <section aria-labelledby="heading-riwayat" className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#A4B8AA]/12">
          <div>
            <h2 id="heading-riwayat" className="font-display text-xl font-bold text-[#F2F4EF]">
              Riwayat Evaluasi Try Out
            </h2>
            <p className="mt-1 text-xs text-[#B8C7BC]">
              Catatan hasil Mini Try Out dan Try Out CAT tersimpan otomatis di peramban Anda.
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-[#B8C7BC] hover:text-[#F87171] transition-colors cursor-pointer"
            >
              Hapus Riwayat
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-[#B8C7BC]">
              Belum ada sesi try out yang diselesaikan. Masuk dengan Google lalu mulai Try Out CAT atau Mini Try Out untuk merekam skor Anda.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#A4B8AA]/15 text-xs font-medium text-[#7F9486]">
                  <th className="py-3 pr-4">Paket Ujian</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4 text-right">TWK</th>
                  <th className="py-3 px-4 text-right">TIU</th>
                  <th className="py-3 px-4 text-right">TKP</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Durasi</th>
                  <th className="py-3 pl-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A4B8AA]/10">
                {history.slice(0, 8).map((item) => (
                  <tr key={item.id} className="hover:bg-[#1E2B25]/40">
                    <td className="py-3 pr-4 font-medium text-[#F2F4EF]">
                      <div>{item.judulPaket}</div>
                      <div className="text-xs text-[#7F9486]">
                        {new Date(item.tanggalIso).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#C7D4CB]">
                      {item.mode === 'cat' ? 'CAT Resmi' : 'Mini Try Out'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#E5ECE7]">
                      {item.perSubtes.TWK.totalSoal > 0 ? item.perSubtes.TWK.skor : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#E5ECE7]">
                      {item.perSubtes.TIU.totalSoal > 0 ? item.perSubtes.TIU.skor : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#E5ECE7]">
                      {item.perSubtes.TKP.totalSoal > 0 ? item.perSubtes.TKP.skor : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#E6CB7A]">
                      {item.totalSkor}
                      <span className="text-xs font-normal text-[#7F9486]">/{item.totalSkorMaksimal}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#B8C7BC]">
                      {formatTimer(item.durasiDetikTerpakai)}
                    </td>
                    <td className="py-3 pl-4">
                      {item.lulusNab ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.mode === 'cat' ? 'LULUS NAB' : 'OPTIMAL'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F87171]">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.mode === 'cat' ? 'BELUM NAB' : 'PERLU LATIHAN'}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
