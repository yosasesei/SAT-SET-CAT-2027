import { Bot, Loader2, Send, Sparkles, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { SoalCPNS } from '../types/cpns';

interface AiExplanationModalProps {
  soal: SoalCPNS;
  onClose: () => void;
}

interface FollowUpTurn {
  role: 'user' | 'assistant';
  text: string;
}

export function AiExplanationModal({ soal, onClose }: AiExplanationModalProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [followUpInput, setFollowUpInput] = useState<string>('');
  const [askingFollowUp, setAskingFollowUp] = useState<boolean>(false);
  const [followUpHistory, setFollowUpHistory] = useState<FollowUpTurn[]>([]);

  const fetchAiExplanation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/gemini/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pertanyaan: soal.pertanyaan,
          kategori: soal.kategori,
          subMateri: soal.subMateri,
          opsi: soal.opsi,
          kunci: soal.kunci,
          pembahasan: soal.pembahasan,
        }),
      });

      const data = (await res.json()) as { explanation?: string; error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || `Gagal memuat penjelasan AI (HTTP ${res.status})`);
      }
      setExplanation(data.explanation ?? 'Tidak ada respons dari AI.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  }, [soal]);

  useEffect(() => {
    void fetchAiExplanation();
  }, [fetchAiExplanation]);

  const handleAskFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = followUpInput.trim();
    if (!question || askingFollowUp) return;

    setAskingFollowUp(true);
    setError(null);
    const nextHistory: FollowUpTurn[] = [
      ...(explanation ? [{ role: 'assistant' as const, text: explanation }] : []),
      ...followUpHistory,
    ];

    setFollowUpHistory((prev) => [...prev, { role: 'user', text: question }]);
    setFollowUpInput('');

    try {
      const res = await fetch('/api/gemini/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pertanyaan: soal.pertanyaan,
          kategori: soal.kategori,
          subMateri: soal.subMateri,
          opsi: soal.opsi,
          kunci: soal.kunci,
          pembahasan: soal.pembahasan,
          pertanyaanTambahan: question,
          chatHistory: nextHistory,
        }),
      });

      const data = (await res.json()) as { explanation?: string; error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || `Gagal menjawab pertanyaan tambahan (HTTP ${res.status})`);
      }
      setFollowUpHistory((prev) => [
        ...prev,
        { role: 'assistant', text: data.explanation ?? 'Tidak ada jawaban dari AI.' },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan jaringan.');
    } finally {
      setAskingFollowUp(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#D4AF37]/40 bg-[#16201C] p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#A4B8AA]/15 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#1E2B25] text-[#D4AF37]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="ai-modal-title" className="font-display text-lg font-bold text-[#F2F4EF]">
                Tutor AI CPNS · Pembahasan &amp; Tanya Jawab ({soal.kategori})
              </h2>
              <p className="text-xs text-[#B8C7BC]">
                Pembahasan mendalam dan tanya jawab interaktif soal {soal.subMateri}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal Tutor AI"
            className="rounded-lg p-2 text-[#7F9486] hover:bg-[#1E2B25] hover:text-[#F2F4EF] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#C7D4CB]">
          <div className="rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-4 space-y-2">
            <div className="text-xs font-semibold text-[#E6CB7A]">Ringkasan Soal:</div>
            <p className="text-[#F2F4EF] leading-relaxed">{soal.pertanyaan}</p>
            <div className="text-xs text-[#7F9486] pt-1">
              Kunci Utama: <strong className="text-[#34D399]">{soal.kunci}</strong> · Pembahasan dasar: {soal.pembahasan}
            </div>
          </div>

          {loading && (
            <div className="rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] py-10 text-center space-y-3">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#D4AF37]" aria-hidden="true" />
              <p className="text-xs text-[#B8C7BC]">Tutor AI sedang menyusun pembahasan mendalam...</p>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 p-4 text-xs text-[#F2F4EF] flex flex-wrap items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void fetchAiExplanation()}
                className="rounded-lg bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {explanation && (
            <div className="space-y-3 rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E6CB7A]">
                <Bot className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Pembahasan Mendalam Tutor AI:</span>
              </div>
              <div className="text-xs sm:text-sm leading-relaxed text-[#E5ECE7] whitespace-pre-wrap font-sans">
                {explanation}
              </div>
            </div>
          )}

          {followUpHistory.length > 0 && (
            <div className="space-y-3">
              {followUpHistory.map((turn, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    turn.role === 'user'
                      ? 'border-[#A4B8AA]/25 bg-[#1E2B25] text-[#F2F4EF]'
                      : 'border-[#D4AF37]/30 bg-[#0F1613] text-[#E5ECE7]'
                  }`}
                >
                  <div className="mb-1 text-[11px] font-semibold text-[#E6CB7A]">
                    {turn.role === 'user' ? 'Pertanyaan Anda' : 'Jawaban Tutor AI'}
                  </div>
                  {turn.text}
                </div>
              ))}
            </div>
          )}

          {/* Pertanyaan Tambahan User */}
          <form onSubmit={handleAskFollowUp} className="space-y-2 border-t border-[#A4B8AA]/15 pt-4">
            <label htmlFor="ai-followup-input" className="block text-xs font-semibold text-[#E6CB7A]">
              Ajukan Pertanyaan Tambahan tentang Soal Ini
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="ai-followup-input"
                type="text"
                value={followUpInput}
                onChange={(e) => setFollowUpInput(e.target.value)}
                disabled={askingFollowUp}
                placeholder="Mis. Kenapa opsi B kurang tepat? / Jelaskan rumus cepatnya..."
                className="flex-1 rounded-xl border border-[#A4B8AA]/25 bg-[#0F1613] px-3.5 py-2.5 text-xs sm:text-sm text-[#F2F4EF] placeholder-[#7F9486] focus:border-[#D4AF37] focus:outline-hidden"
              />
              <button
                type="submit"
                disabled={askingFollowUp || !followUpInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-xs font-semibold text-[#0F1613] hover:bg-[#E6CB7A] disabled:opacity-45 cursor-pointer shrink-0"
              >
                {askingFollowUp ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{askingFollowUp ? 'Mengirim...' : 'Tanya AI'}</span>
              </button>
            </div>
          </form>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#A4B8AA]/25 bg-[#1E2B25] px-4 py-2 text-xs font-semibold text-[#F2F4EF] hover:bg-[#293A32] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
