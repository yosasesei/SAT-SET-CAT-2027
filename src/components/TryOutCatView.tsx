import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormasiType, HasilTryOut, KodeOpsi, SoalCPNS } from '../types/cpns';
import {
  PASSING_GRADE_RULES,
  formatTimer,
  hitungSkorTryOut,
  seleksiPaketCat,
} from '../utils/examEngine';
import { AiExplanationModal } from './AiExplanationModal';
import { FiguralDiagram } from './FiguralDiagram';

interface TryOutCatViewProps {
  allSoal: SoalCPNS[];
  onSaveResult: (hasil: HasilTryOut) => void;
  onExamLockChange: (locked: boolean) => void;
}

type CatPhase = 'briefing' | 'exam' | 'result';
type ReviewFilter = 'SEMUA' | 'KURANG' | 'RAGU' | 'TWK' | 'TIU' | 'TKP';

export function TryOutCatView({
  allSoal,
  onSaveResult,
  onExamLockChange,
}: TryOutCatViewProps) {
  const [phase, setPhase] = useState<CatPhase>('briefing');
  const [paketNomor, setPaketNomor] = useState<number>(1);
  const [formasi, setFormasi] = useState<FormasiType>('umum');

  const [soalList, setSoalList] = useState<SoalCPNS[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [jawaban, setJawaban] = useState<Record<string, KodeOpsi>>({});
  const [raguIds, setRaguIds] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number>(6000);
  const [totalSecondsLimit, setTotalSecondsLimit] = useState<number>(6000);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState<boolean>(false);
  const [matrixTab, setMatrixTab] = useState<'ALL' | 'TWK' | 'TIU' | 'TKP'>('ALL');
  const [hasil, setHasil] = useState<HasilTryOut | null>(null);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('KURANG');

  const activeRule = PASSING_GRADE_RULES[formasi];

  const startCatExam = useCallback(() => {
    const picked = seleksiPaketCat(allSoal, paketNomor);
    const limitSec = activeRule.durasiMenit * 60;
    setSoalList(picked);
    setCurrentIdx(0);
    setJawaban({});
    setRaguIds([]);
    setSecondsLeft(limitSec);
    setTotalSecondsLimit(limitSec);
    setConfirmFinishOpen(false);
    setMatrixTab('ALL');
    setHasil(null);
    setPhase('exam');
    onExamLockChange(true);
  }, [activeRule.durasiMenit, allSoal, onExamLockChange, paketNomor]);

  const finishCatExam = useCallback(() => {
    if (soalList.length === 0) return;
    const res = hitungSkorTryOut({
      id: `cat-${Date.now()}`,
      mode: 'cat',
      judulPaket: `Simulasi CAT BKN — Paket ${paketNomor}`,
      formasi,
      soalList,
      jawaban,
      raguIds,
      durasiDetikTerpakai: Math.max(1, totalSecondsLimit - secondsLeft),
      durasiDetikBatas: totalSecondsLimit,
    });
    setHasil(res);
    onSaveResult(res);
    setConfirmFinishOpen(false);
    setPhase('result');
    onExamLockChange(false);
  }, [
    formasi,
    jawaban,
    onExamLockChange,
    onSaveResult,
    paketNomor,
    raguIds,
    secondsLeft,
    soalList,
    totalSecondsLimit,
  ]);

  useEffect(() => {
    return () => {
      onExamLockChange(false);
    };
  }, [onExamLockChange]);

  useEffect(() => {
    if (phase !== 'exam') return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    if (phase === 'exam' && secondsLeft === 0) {
      finishCatExam();
    }
  }, [phase, secondsLeft, finishCatExam]);

  const currentSoal = soalList[currentIdx];

  const handleSelectOption = (kode: KodeOpsi) => {
    if (!currentSoal) return;
    setJawaban((prev) => ({ ...prev, [currentSoal.id]: kode }));
  };

  const handleSaveAndNext = () => {
    if (currentIdx < soalList.length - 1) {
      setCurrentIdx((i) => i + 1);
    }
  };

  const toggleRagu = () => {
    if (!currentSoal) return;
    setRaguIds((prev) =>
      prev.includes(currentSoal.id)
        ? prev.filter((id) => id !== currentSoal.id)
        : [...prev, currentSoal.id]
    );
  };

  const matrixIndices = useMemo(() => {
    const out: number[] = [];
    soalList.forEach((s, idx) => {
      if (matrixTab === 'ALL' || s.kategori === matrixTab) {
        out.push(idx);
      }
    });
    return out;
  }, [matrixTab, soalList]);

  const reviewItems = useMemo(() => {
    if (!hasil) return [];
    return soalList
      .map((soal, index) => {
        const chosen = hasil.jawaban[soal.id];
        const opt = soal.opsi.find((o) => o.kode === chosen);
        const score = opt ? opt.skor : 0;
        const isRagu = hasil.raguIds.includes(soal.id);
        return { soal, index, chosen, score, isRagu };
      })
      .filter((item) => {
        if (reviewFilter === 'SEMUA') return true;
        if (reviewFilter === 'KURANG') return item.score < 5;
        if (reviewFilter === 'RAGU') return item.isRagu;
        return item.soal.kategori === reviewFilter;
      });
  }, [hasil, reviewFilter, soalList]);

  if (phase === 'briefing') {
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-10 space-y-8">
          <div className="border-b border-[#A4B8AA]/12 pb-6">
            <div className="text-xs font-medium text-[#E6CB7A]">
              Simulasi Resmi SKD CPNS · Standar CAT BKN
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold text-[#F2F4EF]">
              Try Out CAT Sesungguhnya (110 Soal · {activeRule.durasiMenit} Menit)
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C7BC]">
              Uji kesiapan Anda dengan komposisi tepat 30 soal TWK, 35 soal TIU, dan 45 soal TKP dari bank soal HOTS terkurasi, lengkap dengan penghitung mundur real-time dan evaluasi kelulusan Nilai Ambang Batas (NAB).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="select-paket-cat" className="block text-xs font-semibold text-[#E5ECE7] mb-2">
                Pilih Paket Simulasi (18 Paket Tersedia)
              </label>
              <select
                id="select-paket-cat"
                value={paketNomor}
                onChange={(e) => setPaketNomor(Number(e.target.value))}
                className="w-full rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-4 py-3 text-sm font-medium text-[#F2F4EF] focus:border-[#D4AF37] focus:outline-none"
              >
                {Array.from({ length: 18 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    Paket Simulasi CAT #{String(num).padStart(2, '0')} (110 Soal HOTS)
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-[#7F9486]">
                Setiap paket menarik kombinasi soal proporsional dari seluruh 21 sub-materi resmi.
              </p>
            </div>

            <div>
              <label htmlFor="select-formasi-cat" className="block text-xs font-semibold text-[#E5ECE7] mb-2">
                Pilih Kategori Formasi (Nilai Ambang Batas)
              </label>
              <select
                id="select-formasi-cat"
                value={formasi}
                onChange={(e) => setFormasi(e.target.value as FormasiType)}
                className="w-full rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-4 py-3 text-sm font-medium text-[#F2F4EF] focus:border-[#D4AF37] focus:outline-none"
              >
                {Object.values(PASSING_GRADE_RULES).map((rule) => (
                  <option key={rule.id} value={rule.id}>
                    {rule.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-[#E6CB7A]">{activeRule.deskripsi}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] p-5">
            <div>
              <div className="text-xs text-[#7F9486]">Nomor 1 – 30 · TWK</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#F2F4EF] tabular-nums">
                30 Soal <span className="text-xs font-normal text-[#B8C7BC]">(Maks 150)</span>
              </div>
              <div className="mt-0.5 text-xs text-[#B8C7BC]">
                {activeRule.twkMin !== null ? `NAB: ${activeRule.twkMin}` : 'Mengikuti NAB Kumulatif'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#7F9486]">Nomor 31 – 65 · TIU</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#F2F4EF] tabular-nums">
                35 Soal <span className="text-xs font-normal text-[#B8C7BC]">(Maks 175)</span>
              </div>
              <div className="mt-0.5 text-xs text-[#B8C7BC]">NAB: {activeRule.tiuMin}</div>
            </div>
            <div>
              <div className="text-xs text-[#7F9486]">Nomor 66 – 110 · TKP</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#F2F4EF] tabular-nums">
                45 Soal <span className="text-xs font-normal text-[#B8C7BC]">(Maks 225)</span>
              </div>
              <div className="mt-0.5 text-xs text-[#B8C7BC]">
                {activeRule.tkpMin !== null ? `NAB: ${activeRule.tkpMin}` : 'Mengikuti NAB Kumulatif'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#A4B8AA]/12 pt-6">
            <p className="text-xs text-[#7F9486]">
              Selama simulasi berlangsung, gunakan tombol Simpan &amp; Lanjutkan atau matriks 110 nomor di panel kanan.
            </p>
            <button
              type="button"
              onClick={startCatExam}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Mulai Ujian CAT Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'exam' && currentSoal) {
    const answeredCount = Object.keys(jawaban).length;
    const selectedCode = jawaban[currentSoal.id];
    const isRagu = raguIds.includes(currentSoal.id);
    const hasSvgOptions = currentSoal.opsi.some((o) => Boolean(o.svg));

    return (
      <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 space-y-5">
        {/* Top CAT Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#A4B8AA]/20 bg-[#16201C] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-[#E6CB7A]">CAT SKD · Paket #{paketNomor}</span>
            <span aria-hidden="true" className="text-[#7F9486]">·</span>
            <span className="text-[#C7D4CB]">{activeRule.label}</span>
            <span aria-hidden="true" className="text-[#7F9486]">·</span>
            <span className="font-mono tabular-nums text-[#F2F4EF]">
              Terjawab {answeredCount}/110
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${
                secondsLeft <= 300
                  ? 'border-[#F87171]/50 bg-[#F87171]/10 text-[#F87171]'
                  : 'border-[#D4AF37]/30 bg-[#0F1613] text-[#E6CB7A]'
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmFinishOpen(true)}
              className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors cursor-pointer"
            >
              Selesai Ujian
            </button>
          </div>
        </div>

        {/* Main Workspace Split */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Question Canvas */}
          <div className="lg:col-span-8 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A4B8AA]/12 pb-4">
                <div className="text-xs font-medium text-[#A4B8AA]">
                  <span className="font-mono font-semibold text-[#F2F4EF] tabular-nums">
                    Soal No. {currentIdx + 1} / 110
                  </span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="font-semibold text-[#E6CB7A]">{currentSoal.kategori}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{currentSoal.subMateri}</span>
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
                  <span>{isRagu ? 'Ragu-ragu Aktif' : 'Ragu-ragu'}</span>
                </button>
              </div>

              <p className="text-base leading-relaxed text-[#F2F4EF]">{currentSoal.pertanyaan}</p>

              {currentSoal.figuralSvg && (
                <div className="rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-4 flex justify-center">
                  <FiguralDiagram
                    svg={currentSoal.figuralSvg}
                    alt={`Diagram figural nomor ${currentIdx + 1}`}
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
                  return (
                    <button
                      key={opt.kode}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(opt.kode)}
                      className={`w-full rounded-xl border text-left transition-colors flex items-start gap-3 cursor-pointer ${
                        hasSvgOptions ? 'p-3' : 'p-4 gap-3.5'
                      } ${
                        isSelected
                          ? 'border-[#D4AF37] bg-[#1E2B25] text-[#F2F4EF]'
                          : 'border-[#A4B8AA]/20 bg-[#0F1613]/60 text-[#E5ECE7] hover:border-[#D4AF37]/45'
                      }`}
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
                            alt={`Opsi figural ${opt.kode}`}
                            className="h-16 w-16 rounded-md"
                          />
                        )}
                        <div className={hasSvgOptions ? 'text-xs leading-snug' : 'text-sm leading-relaxed'}>
                          {opt.teks}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom CAT BKN Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#A4B8AA]/12 pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-lg border border-[#A4B8AA]/20 px-4 py-2.5 text-xs font-medium text-[#E5ECE7] hover:border-[#D4AF37]/50 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={currentIdx >= soalList.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(soalList.length - 1, i + 1))}
                  className="rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-4 py-2.5 text-xs font-medium text-[#C7D4CB] hover:border-[#A4B8AA]/50 disabled:opacity-40 cursor-pointer"
                >
                  Lewatkan Soal
                </button>

                {currentIdx < soalList.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleSaveAndNext}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
                  >
                    <span>Simpan &amp; Lanjutkan</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmFinishOpen(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
                  >
                    <span>Selesaikan Ujian</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 110-Number CAT Matrix Panel */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-5 h-fit space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F2F4EF]">Matriks 110 Soal</h2>
              <span className="font-mono text-xs text-[#7F9486] tabular-nums">
                {110 - answeredCount} belum dijawab
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#A4B8AA]/15 bg-[#0F1613] p-1">
              {(['ALL', 'TWK', 'TIU', 'TKP'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMatrixTab(tab)}
                  className={`rounded py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    matrixTab === tab
                      ? 'bg-[#D4AF37] text-[#0F1613]'
                      : 'text-[#B8C7BC] hover:text-[#F2F4EF]'
                  }`}
                >
                  {tab === 'ALL' ? 'Semua' : tab}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-7 sm:grid-cols-10 lg:grid-cols-6 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
              {matrixIndices.map((idx) => {
                const s = soalList[idx];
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
                    aria-label={`Nomor ${idx + 1} (${s.kategori})${answered ? ', terjawab' : ''}${ragu ? ', ragu-ragu' : ''}`}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-8 rounded border font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${cls}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 border-t border-[#A4B8AA]/12 pt-3 text-xs text-[#B8C7BC]">
              <div className="flex items-center justify-between">
                <span>Terjawab (Hijau)</span>
                <span className="font-mono tabular-nums text-[#34D399]">{answeredCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Ragu-ragu (Kuning)</span>
                <span className="font-mono tabular-nums text-[#FBBF24]">{raguIds.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Belum Dijawab (Abu)</span>
                <span className="font-mono tabular-nums text-[#7F9486]">{110 - answeredCount}</span>
              </div>
            </div>
          </aside>
        </div>

        {/* Confirmation Modal */}
        {confirmFinishOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-selesai-cat"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
          >
            <div className="w-full max-w-md rounded-2xl border border-[#A4B8AA]/25 bg-[#16201C] p-6 space-y-5">
              <h2 id="modal-selesai-cat" className="font-display text-xl font-semibold text-[#F2F4EF]">
                Akhiri Simulasi CAT BKN?
              </h2>
              <p className="text-sm leading-relaxed text-[#C7D4CB]">
                Anda telah menjawab <strong className="font-mono text-[#E6CB7A]">{answeredCount} dari 110 soal</strong>
                {raguIds.length > 0 ? ` dengan ${raguIds.length} soal bertanda ragu-ragu` : ''}. Setelah diakhiri, skor SKD akan dihitung dan dibandingkan dengan Nilai Ambang Batas formasi pilihan Anda.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmFinishOpen(false)}
                  className="rounded-lg border border-[#A4B8AA]/25 px-4 py-2 text-xs font-medium text-[#E5ECE7] hover:border-[#D4AF37]/50 cursor-pointer"
                >
                  Lanjutkan Mengerjakan
                </button>
                <button
                  type="button"
                  onClick={finishCatExam}
                  className="rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
                >
                  Ya, Selesai &amp; Nilai
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Result Phase
  if (phase === 'result' && hasil) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 space-y-8">
        {/* Official NAB Score Card */}
        <section className="rounded-2xl border border-[#A4B8AA]/20 bg-[#16201C] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#A4B8AA]/12 pb-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#E6CB7A]">
                {hasil.judulPaket} · {PASSING_GRADE_RULES[hasil.formasi].label}
              </div>
              <h1 className="font-display text-3xl font-semibold text-[#F2F4EF]">
                Laporan Hasil Simulasi CAT SKD
              </h1>
              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                  hasil.lulusNab
                    ? 'border-[#34D399]/40 bg-[#34D399]/10 text-[#34D399]'
                    : 'border-[#F87171]/40 bg-[#F87171]/10 text-[#F87171]'
                }`}
              >
                {hasil.lulusNab ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>MEMENUHI AMBANG BATAS (LULUS NAB)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>BELUM MEMENUHI AMBANG BATAS</span>
                  </>
                )}
              </div>
              <p className="text-sm text-[#C7D4CB]">{hasil.alasanKelulusan}</p>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] px-6 py-4 text-right">
              <div className="text-xs text-[#7F9486]">Skor Kumulatif SKD</div>
              <div className="mt-1 font-mono text-4xl font-semibold text-[#E6CB7A] tabular-nums">
                {hasil.totalSkor}
                <span className="text-base font-normal text-[#7F9486]"> / 550</span>
              </div>
              <div className="mt-1 font-mono text-xs text-[#B8C7BC] tabular-nums">
                Waktu terpakai: {formatTimer(hasil.durasiDetikTerpakai)}
              </div>
            </div>
          </div>

          {/* Per Subtes Breakdown */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {(['TWK', 'TIU', 'TKP'] as const).map((kat) => {
              const s = hasil.perSubtes[kat];
              const pct = Math.round((s.skor / s.skorMaksimal) * 100);
              return (
                <div key={kat} className="rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#E6CB7A]">{kat}</span>
                    {s.ambangBatas !== null ? (
                      <span
                        className={`text-xs font-semibold ${
                          s.memenuhiNab ? 'text-[#34D399]' : 'text-[#F87171]'
                        }`}
                      >
                        {s.memenuhiNab ? '✓ Lulus NAB' : '✕ Di bawah NAB'} ({s.ambangBatas})
                      </span>
                    ) : (
                      <span className="text-xs text-[#7F9486]">Formasi Khusus</span>
                    )}
                  </div>

                  <div className="font-mono text-2xl font-semibold text-[#F2F4EF] tabular-nums">
                    {s.skor} <span className="text-xs font-normal text-[#7F9486]">/ {s.skorMaksimal}</span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#1E2B25]">
                    <div
                      className={`h-full rounded-full ${s.memenuhiNab ? 'bg-[#D4AF37]' : 'bg-[#F87171]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="text-xs text-[#B8C7BC]">
                    {kat === 'TKP'
                      ? `Skor 5: ${s.benar} · Skor 1–4: ${s.salah} · Kosong: ${s.kosong}`
                      : `Benar: ${s.benar} · Salah: ${s.salah} · Kosong: ${s.kosong}`}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPhase('briefing')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Pilih Paket CAT Lainnya</span>
            </button>
          </div>
        </section>

        {/* Diagnostic Sub-materi Table */}
        <section className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#F2F4EF]">
            Diagnostik Akurasi per Sub-Materi
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hasil.perSubMateri.map((sub) => (
              <div
                key={sub.subMateri}
                className="flex items-center justify-between rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] px-4 py-3"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-[11px] font-semibold text-[#E6CB7A]">{sub.kategori}</div>
                  <div className="truncate text-xs font-medium text-[#F2F4EF]">{sub.subMateri}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-semibold tabular-nums text-[#F2F4EF]">
                    {sub.persentase}%
                  </div>
                  <div className="font-mono text-[11px] text-[#7F9486] tabular-nums">
                    {sub.skorDiperoleh}/{sub.skorMaksimal}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Filterable Pembahasan */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-[#F2F4EF]">
              Review Pembahasan ({reviewItems.length} Soal)
            </h2>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#A4B8AA]/15 bg-[#16201C] p-1">
              {(
                [
                  { id: 'KURANG', label: 'Belum Skor 5' },
                  { id: 'SEMUA', label: 'Semua (110)' },
                  { id: 'RAGU', label: 'Ragu-ragu' },
                  { id: 'TWK', label: 'TWK' },
                  { id: 'TIU', label: 'TIU' },
                  { id: 'TKP', label: 'TKP' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    reviewFilter === tab.id
                      ? 'bg-[#D4AF37] text-[#0F1613]'
                      : 'text-[#B8C7BC] hover:text-[#F2F4EF]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {reviewItems.length === 0 ? (
            <div className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-8 text-center text-sm text-[#B8C7BC]">
              Tidak ada soal pada filter ini.
            </div>
          ) : (
            <div className="space-y-4">
              {reviewItems.slice(0, 60).map(({ soal, index, chosen, score }) => (
                <article
                  key={soal.id}
                  className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#A4B8AA]">
                      No. {index + 1} · <strong className="text-[#E6CB7A]">{soal.kategori}</strong> · {soal.subMateri}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        score === 5 ? 'text-[#34D399]' : score > 0 ? 'text-[#FBBF24]' : 'text-[#F87171]'
                      }`}
                    >
                      Jawaban Anda: {chosen ?? 'Kosong'} ({score} poin) · Kunci Optimal: {soal.kunci}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#F2F4EF]">{soal.pertanyaan}</p>
                  {soal.figuralSvg && (
                    <div className="rounded-lg bg-[#0F1613] p-3 flex justify-center">
                      <FiguralDiagram svg={soal.figuralSvg} alt={`Diagram ${soal.id}`} className="max-h-28 w-auto" />
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-[#C7D4CB] border-t border-[#A4B8AA]/12 pt-3">
                    <strong className="text-[#E6CB7A]">Pembahasan:</strong> {soal.pembahasan}
                  </p>
                </article>
              ))}
              {reviewItems.length > 60 && (
                <p className="text-center text-xs text-[#7F9486]">
                  Menampilkan 60 butir pertama pada filter ini. Gunakan tab subtes (TWK/TIU/TKP) untuk meninjau keseluruhan butir secara spesifik.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    );
  }

  return null;
}
