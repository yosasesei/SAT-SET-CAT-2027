import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Clock, Flag, RotateCcw, AlertTriangle, Bot } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { HasilTryOut, KategoriSubtes, KodeOpsi, SoalCPNS } from '../types/cpns';
import { formatTimer, hitungSkorTryOut, seleksiPaketMini } from '../utils/examEngine';
import { AiExplanationModal } from './AiExplanationModal';
import { FiguralDiagram } from './FiguralDiagram';

interface MiniTryOutViewProps {
  allSoal: SoalCPNS[];
  onSaveResult: (hasil: HasilTryOut) => void;
  autoStart?: boolean;
}

type MiniPhase = 'setup' | 'playing' | 'result';

export function MiniTryOutView({ allSoal, onSaveResult, autoStart = false }: MiniTryOutViewProps) {
  const [phase, setPhase] = useState<MiniPhase>('setup');
  const [fokus, setFokus] = useState<'CAMPURAN' | KategoriSubtes>('CAMPURAN');
  const [jumlah, setJumlah] = useState<10 | 15 | 25>(15);
  const [instantExplain, setInstantExplain] = useState<boolean>(true);

  const [soalList, setSoalList] = useState<SoalCPNS[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [jawaban, setJawaban] = useState<Record<string, KodeOpsi>>({});
  const [raguIds, setRaguIds] = useState<string[]>([]);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [totalSecondsLimit, setTotalSecondsLimit] = useState<number>(900);
  const [hasil, setHasil] = useState<HasilTryOut | null>(null);
  const [aiModalSoal, setAiModalSoal] = useState<SoalCPNS | null>(null);

  const startMini = useCallback(
    (customFokus = fokus, customJumlah = jumlah) => {
      const picked = seleksiPaketMini(allSoal, customFokus, customJumlah, Date.now());
      const limit = customJumlah * 60;
      setSoalList(picked);
      setCurrentIdx(0);
      setJawaban({});
      setRaguIds([]);
      setRevealedIds({});
      setSecondsLeft(limit);
      setTotalSecondsLimit(limit);
      setHasil(null);
      setPhase('playing');
    },
    [allSoal, fokus, jumlah]
  );

  useEffect(() => {
    if (autoStart && phase === 'setup' && allSoal.length > 0) {
      startMini('CAMPURAN', 15);
    }
  }, [autoStart, phase, allSoal.length, startMini]);

  const finishMini = useCallback(() => {
    if (soalList.length === 0) return;
    const focusLabel = fokus === 'CAMPURAN' ? 'Campuran SKD' : fokus;
    const res = hitungSkorTryOut({
      id: `mini-${Date.now()}`,
      mode: 'mini',
      judulPaket: `Mini Try Out ${focusLabel} (${soalList.length} Soal)`,
      formasi: 'umum',
      soalList,
      jawaban,
      raguIds,
      durasiDetikTerpakai: Math.max(1, totalSecondsLimit - secondsLeft),
      durasiDetikBatas: totalSecondsLimit,
    });
    setHasil(res);
    onSaveResult(res);
    setPhase('result');
  }, [fokus, jawaban, onSaveResult, raguIds, secondsLeft, soalList, totalSecondsLimit]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing' && secondsLeft === 0) {
      finishMini();
    }
  }, [phase, secondsLeft, finishMini]);

  const currentSoal = soalList[currentIdx];

  const handleSelectOption = useCallback(
    (kode: KodeOpsi) => {
      if (!currentSoal) return;
      setJawaban((prev) => ({ ...prev, [currentSoal.id]: kode }));
      if (instantExplain) {
        setRevealedIds((prev) => ({ ...prev, [currentSoal.id]: true }));
      }
    },
    [currentSoal, instantExplain]
  );

  const toggleRagu = useCallback(() => {
    if (!currentSoal) return;
    setRaguIds((prev) =>
      prev.includes(currentSoal.id)
        ? prev.filter((id) => id !== currentSoal.id)
        : [...prev, currentSoal.id]
    );
  }, [currentSoal]);

  useEffect(() => {
    if (phase !== 'playing' || !currentSoal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const upper = e.key.toUpperCase();
      if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D' || upper === 'E') {
        handleSelectOption(upper as KodeOpsi);
      } else if (e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(soalList.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentSoal, handleSelectOption, soalList.length]);

  if (phase === 'setup') {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-10 space-y-8">
          <div className="border-b border-[#A4B8AA]/12 pb-6">
            <p className="text-xs font-medium text-[#E6CB7A]">Latihan Terfokus · Waktu Fleksibel</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#F2F4EF]">
              Mini Try Out CPNS HOTS
            </h1>
            <p className="mt-2 text-sm text-[#B8C7BC]">
              Asah ketepatan analisis pada subtes pilihan atau paket campuran singkat sebelum menghadapi simulasi CAT 110 soal.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <span className="block text-xs font-semibold text-[#E5ECE7] mb-3">
                1. Pilih Fokus Materi Uji
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    { id: 'CAMPURAN', label: 'Campuran SKD', desc: 'Proporsi TWK, TIU & TKP' },
                    { id: 'TWK', label: 'Fokus TWK', desc: 'Kebangsaan & EYD V' },
                    { id: 'TIU', label: 'Fokus TIU', desc: 'Verbal, Numerik, Figural' },
                    { id: 'TKP', label: 'Fokus TKP', desc: 'Skala Bobot 1–5' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFokus(item.id)}
                    className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      fokus === item.id
                        ? 'border-[#D4AF37] bg-[#1E2B25]'
                        : 'border-[#A4B8AA]/15 bg-[#0F1613]/60 hover:border-[#A4B8AA]/35'
                    }`}
                  >
                    <div className={`text-sm font-semibold ${fokus === item.id ? 'text-[#E6CB7A]' : 'text-[#F2F4EF]'}`}>
                      {item.label}
                    </div>
                    <div className="mt-1 text-xs text-[#7F9486]">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold text-[#E5ECE7] mb-3">
                  2. Jumlah Butir Soal (1 Menit/Soal)
                </span>
                <div className="flex items-center gap-2">
                  {([10, 15, 25] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setJumlah(cnt)}
                      className={`flex-1 rounded-lg border py-2.5 font-mono text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                        jumlah === cnt
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0F1613]'
                          : 'border-[#A4B8AA]/20 bg-[#0F1613]/60 text-[#C7D4CB] hover:border-[#D4AF37]/40'
                      }`}
                    >
                      {cnt} Soal
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#E5ECE7] mb-3">
                  3. Mode Umpan Balik
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInstantExplain(true)}
                    className={`flex-1 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      instantExplain
                        ? 'border-[#D4AF37] bg-[#1E2B25] text-[#E6CB7A]'
                        : 'border-[#A4B8AA]/20 bg-[#0F1613]/60 text-[#B8C7BC]'
                    }`}
                  >
                    Pembahasan Instan
                  </button>
                  <button
                    type="button"
                    onClick={() => setInstantExplain(false)}
                    className={`flex-1 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      !instantExplain
                        ? 'border-[#D4AF37] bg-[#1E2B25] text-[#E6CB7A]'
                        : 'border-[#A4B8AA]/20 bg-[#0F1613]/60 text-[#B8C7BC]'
                    }`}
                  >
                    Pembahasan di Akhir
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#A4B8AA]/12 pt-6">
            <p className="text-xs text-[#7F9486]">
              Mendukung pintasan papan ketik: tombol A–E untuk memilih jawaban, panah kiri/kanan untuk berpindah soal.
            </p>
            <button
              type="button"
              onClick={() => startMini()}
              className="rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors cursor-pointer"
            >
              Mulai Mini Try Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'playing' && currentSoal) {
    const selectedCode = jawaban[currentSoal.id];
    const isRevealed = Boolean(revealedIds[currentSoal.id]);
    const isRagu = raguIds.includes(currentSoal.id);
    const answeredCount = Object.keys(jawaban).length;
    const hasSvgOptions = currentSoal.opsi.some((o) => Boolean(o.svg));

    return (
      <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 space-y-6">
        {/* Top Exam Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] px-5 py-3.5">
          <div className="flex items-center gap-3 text-xs text-[#B8C7BC]">
            <span className="font-semibold text-[#E6CB7A]">
              Mini Try Out · {fokus === 'CAMPURAN' ? 'Campuran SKD' : fokus}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Soal {currentIdx + 1}/{soalList.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Terjawab {answeredCount}</span>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 font-mono text-sm font-semibold tabular-nums ${
                secondsLeft <= 60 ? 'text-[#F87171]' : 'text-[#E6CB7A]'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={finishMini}
              className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors cursor-pointer"
            >
              Selesai & Nilai
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Question Stage */}
          <div className="lg:col-span-8 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A4B8AA]/12 pb-4">
              <div className="text-xs font-medium text-[#A4B8AA]">
                <span className="text-[#E6CB7A] font-semibold">{currentSoal.kategori}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{currentSoal.subMateri}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono text-[#7F9486]">{currentSoal.id}</span>
              </div>

              <button
                type="button"
                onClick={toggleRagu}
                aria-pressed={isRagu}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isRagu
                    ? 'border-[#FBBF24] bg-[#FBBF24]/15 text-[#FBBF24]'
                    : 'border-[#A4B8AA]/20 text-[#B8C7BC] hover:border-[#FBBF24]/50'
                }`}
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isRagu ? 'Ditandai Ragu' : 'Tandai Ragu'}</span>
              </button>
            </div>

            <p className="text-base leading-relaxed text-[#F2F4EF]">{currentSoal.pertanyaan}</p>

            {currentSoal.figuralSvg && (
              <div className="rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-4 flex justify-center">
                <FiguralDiagram
                  svg={currentSoal.figuralSvg}
                  alt={`Diagram figural untuk soal ${currentSoal.id}`}
                  className="max-h-36 w-auto"
                />
              </div>
            )}

            <div
              className={hasSvgOptions ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : 'space-y-3'}
              role="radiogroup"
              aria-label={`Pilihan jawaban soal ${currentIdx + 1}`}
            >
              {currentSoal.opsi.map((opt) => {
                const isSelected = selectedCode === opt.kode;
                const showResultStyle = isRevealed;
                const isBest = opt.kode === currentSoal.kunci;

                let stateClass =
                  'border-[#A4B8AA]/20 bg-[#0F1613]/60 text-[#E5ECE7] hover:border-[#D4AF37]/50';
                if (showResultStyle) {
                  if (isBest) {
                    stateClass = 'border-[#34D399] bg-[#34D399]/10 text-[#F2F4EF]';
                  } else if (isSelected && !isBest) {
                    stateClass = 'border-[#F87171] bg-[#F87171]/10 text-[#F2F4EF]';
                  }
                } else if (isSelected) {
                  stateClass = 'border-[#D4AF37] bg-[#1E2B25] text-[#F2F4EF]';
                }

                return (
                  <button
                    key={opt.kode}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(opt.kode)}
                    className={`w-full rounded-xl border text-left transition-colors flex items-start gap-3 cursor-pointer ${
                      hasSvgOptions ? 'p-3' : 'p-4 gap-3.5'
                    } ${stateClass}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#0F1613]'
                          : 'bg-[#1E2B25] text-[#E6CB7A]'
                      }`}
                    >
                      {opt.kode}
                    </span>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      {opt.svg && (
                        <FiguralDiagram
                          svg={opt.svg}
                          alt={`Pilihan gambar ${opt.kode}`}
                          className="h-16 w-16 rounded-md"
                        />
                      )}
                      <div className={hasSvgOptions ? 'text-xs leading-snug' : 'text-sm leading-relaxed'}>
                        {opt.teks}
                      </div>
                      {showResultStyle && (
                        <div className="text-xs font-mono text-[#A4B8AA] tabular-nums">
                          {currentSoal.kategori === 'TKP'
                            ? `Bobot TKP: ${opt.skor} poin`
                            : opt.skor === 5
                            ? '✓ Jawaban Benar (+5)'
                            : 'Skor: 0'}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {isRevealed && (
              <div className="rounded-xl border border-[#D4AF37]/30 bg-[#1A2621] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-[#E6CB7A]">
                    Pembahasan HOTS · Kunci Terbaik: {currentSoal.kunci}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiModalSoal(currentSoal)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#0F1613] px-3 py-1.5 text-xs font-semibold text-[#E6CB7A] hover:bg-[#1E2B25] cursor-pointer"
                  >
                    <Bot className="h-3.5 w-3.5 text-[#D4AF37]" />
                    <span>Tanya AI Tutor</span>
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-[#E5ECE7]">{currentSoal.pembahasan}</p>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#A4B8AA]/12 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-lg border border-[#A4B8AA]/20 px-4 py-2 text-xs font-medium text-[#E5ECE7] hover:border-[#D4AF37]/50 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>

              {currentIdx < soalList.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(soalList.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1E2B25] border border-[#D4AF37]/40 px-4 py-2 text-xs font-semibold text-[#E6CB7A] hover:bg-[#293A32] cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishMini}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
                >
                  <span>Selesai & Lihat Hasil</span>
                </button>
              )}
            </div>
          </div>

          {/* Mini Navigator Panel */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 h-fit space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-[#F2F4EF]">Navigasi Soal</h2>
              <p className="mt-1 text-xs text-[#7F9486]">
                Klik nomor untuk melompat langsung ke soal terkait.
              </p>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {soalList.map((s, idx) => {
                const answered = Boolean(jawaban[s.id]);
                const ragu = raguIds.includes(s.id);
                const active = idx === currentIdx;
                let cls = 'border-[#A4B8AA]/20 bg-[#0F1613] text-[#B8C7BC]';
                if (active) cls = 'border-[#E6CB7A] bg-[#D4AF37] text-[#0F1613] font-bold';
                else if (ragu) cls = 'border-[#FBBF24]/60 bg-[#FBBF24]/15 text-[#FBBF24]';
                else if (answered) cls = 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]';

                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Soal nomor ${idx + 1}${answered ? ', sudah dijawab' : ''}${ragu ? ', ragu-ragu' : ''}`}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-lg border font-mono text-xs tabular-nums transition-colors cursor-pointer ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 border-t border-[#A4B8AA]/12 pt-4 text-xs text-[#B8C7BC]">
              <div className="flex items-center justify-between">
                <span>Hijau · Sudah Dijawab</span>
                <span className="font-mono tabular-nums text-[#34D399]">{answeredCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Kuning · Ragu-ragu</span>
                <span className="font-mono tabular-nums text-[#FBBF24]">{raguIds.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Abu · Belum Dijawab</span>
                <span className="font-mono tabular-nums text-[#7F9486]">
                  {soalList.length - answeredCount}
                </span>
              </div>
            </div>
          </aside>
        </div>
        {aiModalSoal && <AiExplanationModal soal={aiModalSoal} onClose={() => setAiModalSoal(null)} />}
      </div>
    );
  }

  // Result phase
  if (phase === 'result' && hasil) {
    return (
      <div className="mx-auto max-w-[1060px] px-4 py-8 sm:px-6 space-y-8">
        <div className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#A4B8AA]/12 pb-6">
            <div>
              <div className="text-xs font-medium text-[#E6CB7A]">{hasil.judulPaket}</div>
              <h1 className="mt-1 font-display text-3xl font-semibold text-[#F2F4EF]">
                Hasil Evaluasi Mini Try Out
              </h1>
              <p className="mt-2 text-sm text-[#C7D4CB]">{hasil.alasanKelulusan}</p>
            </div>

            <div className="text-right">
              <div className="text-xs text-[#7F9486]">Total Skor</div>
              <div className="font-mono text-4xl font-semibold text-[#E6CB7A] tabular-nums">
                {hasil.totalSkor}
                <span className="text-base font-normal text-[#7F9486]">/{hasil.totalSkorMaksimal}</span>
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold">
                {hasil.lulusNab ? (
                  <span className="inline-flex items-center gap-1 text-[#34D399]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Capaian Baik (≥ 65%)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#F87171]">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Perlu Penguatan (&lt; 65%)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {(['TWK', 'TIU', 'TKP'] as const).map((kat) => {
              const s = hasil.perSubtes[kat];
              if (s.totalSoal === 0) return null;
              return (
                <div key={kat} className="rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] p-4">
                  <div className="flex items-center justify-between text-xs text-[#7F9486]">
                    <span className="font-semibold text-[#E6CB7A]">{kat}</span>
                    <span className="font-mono tabular-nums">{s.totalSoal} soal</span>
                  </div>
                  <div className="mt-2 font-mono text-2xl font-semibold text-[#F2F4EF] tabular-nums">
                    {s.skor} <span className="text-xs font-normal text-[#7F9486]">/ {s.skorMaksimal}</span>
                  </div>
                  <div className="mt-1 text-xs text-[#B8C7BC]">
                    {kat === 'TKP'
                      ? `Skor 5: ${s.benar} · Lainnya: ${s.salah} · Kosong: ${s.kosong}`
                      : `Benar: ${s.benar} · Salah: ${s.salah} · Kosong: ${s.kosong}`}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => startMini()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Ulangi Paket Baru</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-lg border border-[#A4B8AA]/25 px-4 py-2.5 text-sm font-medium text-[#E5ECE7] hover:border-[#D4AF37]/50 cursor-pointer"
            >
              Ubah Konfigurasi
            </button>
          </div>
        </div>

        {/* Full Discussion Review */}
        <div className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#F2F4EF]">
            Pembahasan Lengkap ({soalList.length} Soal)
          </h2>

          {soalList.map((s, idx) => {
            const ans = hasil.jawaban[s.id];
            const optObj = s.opsi.find((o) => o.kode === ans);
            const score = optObj ? optObj.skor : 0;
            return (
              <article
                key={s.id}
                className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#A4B8AA]">
                    No. {idx + 1} · <strong className="text-[#E6CB7A]">{s.kategori}</strong> · {s.subMateri}
                  </span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      score === 5 ? 'text-[#34D399]' : score > 0 ? 'text-[#FBBF24]' : 'text-[#F87171]'
                    }`}
                  >
                    Jawaban Anda: {ans ?? 'Kosong'} ({score} poin) · Kunci Optimal: {s.kunci}
                  </span>
                </div>

                <p className="text-sm font-medium text-[#F2F4EF]">{s.pertanyaan}</p>

                {s.figuralSvg && (
                  <div className="rounded-lg bg-[#0F1613] p-3 flex justify-center">
                    <FiguralDiagram svg={s.figuralSvg} alt={`Diagram ${s.id}`} className="max-h-28 w-auto" />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  {s.opsi.map((o) => (
                    <div
                      key={o.kode}
                      className={`rounded-lg border px-3 py-2 ${
                        o.kode === s.kunci
                          ? 'border-[#34D399]/50 bg-[#34D399]/10 text-[#F2F4EF]'
                          : o.kode === ans
                          ? 'border-[#D4AF37]/50 bg-[#1E2B25] text-[#E5ECE7]'
                          : 'border-[#A4B8AA]/10 bg-[#0F1613]/50 text-[#B8C7BC]'
                      }`}
                    >
                      <span className="font-mono font-semibold text-[#E6CB7A] mr-2">{o.kode}.</span>
                      <span>{o.teks}</span>
                      <span className="ml-2 font-mono text-[#7F9486]">({o.skor}p)</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-[#A4B8AA]/12 pt-3 gap-3">
                  <p className="text-xs leading-relaxed text-[#C7D4CB] flex-1">
                    <strong className="text-[#E6CB7A]">Pembahasan:</strong> {s.pembahasan}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAiModalSoal(s)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#0F1613] px-2.5 py-1.5 text-[11px] font-semibold text-[#E6CB7A] hover:bg-[#1E2B25] cursor-pointer shrink-0"
                  >
                    <Bot className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Tanya AI</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {aiModalSoal && <AiExplanationModal soal={aiModalSoal} onClose={() => setAiModalSoal(null)} />}
      </div>
    );
  }

  return null;
}
