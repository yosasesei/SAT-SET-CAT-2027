import { Bot, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { KategoriSubtes, SoalCPNS } from '../types/cpns';
import { AiExplanationModal } from './AiExplanationModal';

export function AiTutorView() {
  const [kategori, setKategori] = useState<KategoriSubtes>('TIU');
  const [subMateri, setSubMateri] = useState<string>('Analogi & Silogisme');
  const [catatanTambahan, setCatatanTambahan] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [generatedSoal, setGeneratedSoal] = useState<SoalCPNS | null>(null);
  const [selectedOpsi, setSelectedOpsi] = useState<string | null>(null);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setGeneratedSoal(null);
    setSelectedOpsi(null);
    setShowResult(false);

    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kategori, subMateri, catatanTambahan }),
      });
      const data = (await res.json()) as SoalCPNS & { error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || `Gagal menghasilkan soal (HTTP ${res.status})`);
      }
      setGeneratedSoal(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memanggil Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-[#E6CB7A]">
          <Bot className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Gemini AI · Tutor &amp; Generator Soal CPNS HOTS</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-[#F2F4EF] sm:text-3xl">
          Buat Soal Latihan Tambahan &amp; Tanya Tutor AI
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#C7D4CB]">
          Gunakan kecerdasan buatan Gemini untuk membuat butir soal HOTS baru secara real-time sesuai kisi-kisi KepmenPAN-RB 321/2024—lengkap dengan pembahasan otomatis dan ruang tanya jawab tambahan.
        </p>
      </motion.div>

      {/* Generator Form */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-lg font-bold text-[#F2F4EF]">Parameter Soal AI</h2>
          <form onSubmit={handleGenerate} className="space-y-5">
            <div>
              <span className="block text-xs font-semibold text-[#C7D4CB] mb-2">Kategori Subtes</span>
              <div className="grid grid-cols-3 gap-3">
                {(['TWK', 'TIU', 'TKP'] as KategoriSubtes[]).map((kat) => (
                  <button
                    key={kat}
                    type="button"
                    onClick={() => setKategori(kat)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                      kategori === kat
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#0F1613]'
                        : 'border-[#A4B8AA]/20 bg-[#1E2B25] text-[#F2F4EF] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    {kat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="sub-materi-input" className="block text-xs font-semibold text-[#C7D4CB] mb-2">
                Fokus Sub-Materi / Topik
              </label>
              <input
                id="sub-materi-input"
                type="text"
                value={subMateri}
                onChange={(e) => setSubMateri(e.target.value)}
                placeholder="Contoh: Silogisme Kompleks / Integritas Nasional / Pelayanan Publik"
                className="w-full rounded-xl border border-[#A4B8AA]/25 bg-[#0F1613] px-4 py-3 text-sm text-[#F2F4EF] placeholder-[#7F9486] focus:border-[#D4AF37] focus:outline-hidden"
              />
            </div>

            <div>
              <label htmlFor="catatan-tambahan-input" className="block text-xs font-semibold text-[#C7D4CB] mb-2">
                Permintaan / Pertanyaan Tambahan (Opsional)
              </label>
              <textarea
                id="catatan-tambahan-input"
                rows={3}
                value={catatanTambahan}
                onChange={(e) => setCatatanTambahan(e.target.value)}
                placeholder="Contoh: Buat kasus dilema pelayanan digital ASN, atau soal perbandingan berbalik nilai dengan 3 pekerja..."
                className="w-full rounded-xl border border-[#A4B8AA]/25 bg-[#0F1613] px-4 py-3 text-sm text-[#F2F4EF] placeholder-[#7F9486] focus:border-[#D4AF37] focus:outline-hidden resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] py-3 text-sm font-bold text-[#0F1613] hover:bg-[#E6CB7A] disabled:opacity-50 cursor-pointer shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Gemini Sedang Meracik Soal...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Buat Soal HOTS Baru</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div role="alert" className="rounded-xl border border-[#F87171]/40 bg-[#F87171]/10 p-4 text-xs text-[#F2F4EF]">
              {error}
            </div>
          )}
        </div>

        {/* Generated Question Display */}
        <div className="lg:col-span-7 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-lg font-bold text-[#F2F4EF]">Simulasi Butir Soal AI</h2>

          {!generatedSoal && !loading && (
            <div className="rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] p-12 text-center space-y-3">
              <Sparkles className="mx-auto h-8 w-8 text-[#D4AF37]" aria-hidden="true" />
              <p className="text-sm text-[#C7D4CB]">Belum ada soal AI yang dihasilkan.</p>
              <p className="text-xs text-[#7F9486]">
                Pilih kategori, sub-materi, dan catatan tambahan di sebelah kiri, lalu klik &quot;Buat Soal HOTS Baru&quot;.
              </p>
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613] p-16 text-center space-y-4">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#D4AF37]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#F2F4EF]">Gemini sedang merumuskan skenario HOTS...</p>
              <p className="text-xs text-[#7F9486]">Menganalisis kisi-kisi dan bobot standar BKN.</p>
            </div>
          )}

          {generatedSoal && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#A4B8AA] border-b border-[#A4B8AA]/12 pb-3">
                <span className="text-[#E6CB7A]">
                  {generatedSoal.kategori} · {generatedSoal.subMateri}
                </span>
                <span className="font-mono text-xs text-[#34D399]">AI Generated HOTS</span>
              </div>

              <p className="text-sm sm:text-base font-medium text-[#F2F4EF] leading-relaxed">
                {generatedSoal.pertanyaan}
              </p>

              <div className="space-y-3">
                {generatedSoal.opsi.map((opt) => {
                  const isSelected = selectedOpsi === opt.kode;
                  const isKey = opt.kode === generatedSoal.kunci;

                  let borderStyle = 'border-[#A4B8AA]/20 bg-[#1E2B25] hover:border-[#D4AF37]/50';
                  if (showResult) {
                    if (generatedSoal.kategori === 'TKP') {
                      if (opt.skor === 5) borderStyle = 'border-[#34D399] bg-[#34D399]/15 text-[#F2F4EF]';
                      else if (opt.skor >= 3) borderStyle = 'border-[#FBBF24] bg-[#FBBF24]/10 text-[#F2F4EF]';
                      else borderStyle = 'border-[#A4B8AA]/15 bg-[#0F1613] opacity-75';
                    } else {
                      if (isKey) borderStyle = 'border-[#34D399] bg-[#34D399]/15 text-[#F2F4EF]';
                      else if (isSelected && !isKey) borderStyle = 'border-[#F87171] bg-[#F87171]/15 text-[#F2F4EF]';
                      else borderStyle = 'border-[#A4B8AA]/15 bg-[#0F1613] opacity-75';
                    }
                  } else if (isSelected) {
                    borderStyle = 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F2F4EF]';
                  }

                  return (
                    <button
                      key={opt.kode}
                      type="button"
                      disabled={showResult}
                      onClick={() => setSelectedOpsi(opt.kode)}
                      className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer flex items-start gap-3.5 ${borderStyle}`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#0F1613] font-mono text-xs font-bold text-[#E6CB7A]">
                        {opt.kode}
                      </span>
                      <div className="flex-1 text-sm text-[#E5ECE7] leading-relaxed">{opt.teks}</div>
                      {showResult && generatedSoal.kategori === 'TKP' && (
                        <div className="font-mono text-xs text-[#E6CB7A] tabular-nums shrink-0">
                          Poin: {opt.skor}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {!showResult ? (
                <button
                  type="button"
                  disabled={!selectedOpsi}
                  onClick={() => setShowResult(true)}
                  className="w-full rounded-xl bg-[#D4AF37] py-3 text-sm font-bold text-[#0F1613] hover:bg-[#E6CB7A] disabled:opacity-40 cursor-pointer"
                >
                  Periksa Jawaban
                </button>
              ) : (
                <div className="space-y-4 rounded-xl border border-[#D4AF37]/30 bg-[#0F1613] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#E6CB7A]">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                      <span>Pembahasan &amp; Analisis AI (Kunci: {generatedSoal.kunci}):</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#16201C] px-3 py-1.5 text-xs font-semibold text-[#E6CB7A] hover:bg-[#1E2B25] cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span>Tanya Pertanyaan Tambahan</span>
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#E5ECE7]">
                    {generatedSoal.pembahasan}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOpsi(null);
                      setShowResult(false);
                      setGeneratedSoal(null);
                    }}
                    className="w-full rounded-lg border border-[#D4AF37]/40 bg-[#1E2B25] py-2 text-xs font-semibold text-[#E6CB7A] hover:bg-[#293A32] cursor-pointer"
                  >
                    Buat Soal Lainnya
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {aiModalOpen && generatedSoal && (
        <AiExplanationModal soal={generatedSoal} onClose={() => setAiModalOpen(false)} />
      )}
    </div>
  );
}
