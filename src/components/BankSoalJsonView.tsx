import { Bot, Code2, Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BankSoalMetadata, KategoriSubtes, SoalCPNS } from '../types/cpns';
import { filterSoalBank } from '../utils/examEngine';
import { AiExplanationModal } from './AiExplanationModal';
import { FiguralDiagram } from './FiguralDiagram';

interface BankSoalJsonViewProps {
  allSoal: SoalCPNS[];
  metadata: BankSoalMetadata | null;
}

const PAGE_SIZE = 12;

export function BankSoalJsonView({ allSoal, metadata }: BankSoalJsonViewProps) {
  const [kategori, setKategori] = useState<'SEMUA' | KategoriSubtes>('SEMUA');
  const [subMateri, setSubMateri] = useState<string>('SEMUA');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [showRawJsonId, setShowRawJsonId] = useState<string | null>(null);
  const [aiModalSoal, setAiModalSoal] = useState<SoalCPNS | null>(null);

  const subMateriOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of allSoal) {
      if (kategori === 'SEMUA' || s.kategori === kategori) {
        set.add(s.subMateri);
      }
    }
    return ['SEMUA', ...Array.from(set).sort()];
  }, [allSoal, kategori]);

  const filtered = useMemo(
    () => filterSoalBank(allSoal, kategori, subMateri, searchQuery),
    [allSoal, kategori, subMateri, searchQuery]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header & JSON Download */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#A4B8AA]/15 pb-6">
        <div>
          <p className="text-xs font-medium text-[#E6CB7A]">
            Dataset JSON Terstruktur · {metadata?.regulasi ?? 'KepmenPAN-RB 321/2024'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#F2F4EF]">
            Bank Soal CPNS HOTS ({allSoal.length.toLocaleString('id-ID')} Butir JSON)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#B8C7BC]">
            Telusuri seluruh data JSON soal TWK (600), TIU (720), dan TKP (720), periksa kunci jawaban serta pembahasannya, atau unduh file JSON utuh untuk keperluan arsip maupun pengembangan.
          </p>
        </div>

        <a
          href="/data/soal_cpns_hots_2000.json"
          download="soal_cpns_hots_2000.json"
          className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors shrink-0"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Unduh JSON ({allSoal.length.toLocaleString('id-ID')} Soal)</span>
        </a>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-5 md:grid-cols-12 items-end">
        <div className="md:col-span-4">
          <span className="block text-xs font-medium text-[#B8C7BC] mb-2">Kategori Subtes</span>
          <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#A4B8AA]/15 bg-[#0F1613] p-1">
            {(['SEMUA', 'TWK', 'TIU', 'TKP'] as const).map((kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => {
                  setKategori(kat);
                  setSubMateri('SEMUA');
                  setPage(1);
                }}
                className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  kategori === kat
                    ? 'bg-[#D4AF37] text-[#0F1613]'
                    : 'text-[#B8C7BC] hover:text-[#F2F4EF]'
                }`}
              >
                {kat === 'SEMUA' ? 'Semua' : kat}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="filter-submateri" className="block text-xs font-medium text-[#B8C7BC] mb-2">
            Sub-Materi Kisi-Kisi
          </label>
          <select
            id="filter-submateri"
            value={subMateri}
            onChange={(e) => {
              setSubMateri(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-[#A4B8AA]/20 bg-[#0F1613] px-3 py-2.5 text-xs font-medium text-[#F2F4EF] focus:border-[#D4AF37] focus:outline-none"
          >
            {subMateriOptions.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'SEMUA' ? 'Semua Sub-Materi' : sub}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label htmlFor="search-bank-soal" className="block text-xs font-medium text-[#B8C7BC] mb-2">
            Cari Kata Kunci / ID Soal
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7F9486]" aria-hidden="true" />
            <input
              id="search-bank-soal"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Contoh: Deklarasi Djuanda, Pasal 24C, Silogisme..."
              className="w-full rounded-lg border border-[#A4B8AA]/20 bg-[#0F1613] py-2 pl-9 pr-3 text-xs text-[#F2F4EF] placeholder:text-[#7F9486] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results Count & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#B8C7BC]">
        <span>
          Menampilkan <strong className="font-mono text-[#E6CB7A] tabular-nums">{filtered.length.toLocaleString('id-ID')}</strong> butir soal
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Halaman sebelumnya"
            className="inline-flex items-center gap-1 rounded-lg border border-[#A4B8AA]/20 bg-[#16201C] px-3 py-1.5 text-xs text-[#E5ECE7] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>
          <span className="font-mono tabular-nums px-2">
            Hal {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Halaman berikutnya"
            className="inline-flex items-center gap-1 rounded-lg border border-[#A4B8AA]/20 bg-[#16201C] px-3 py-1.5 text-xs text-[#E5ECE7] disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Question Cards */}
      {pageItems.length === 0 ? (
        <div className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-10 text-center text-sm text-[#B8C7BC]">
          Tidak ada soal yang cocok dengan kata kunci "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {pageItems.map((item) => {
            const isRaw = showRawJsonId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs text-[#A4B8AA]">
                      <span className="font-mono font-semibold text-[#E6CB7A]">{item.id}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.kategori}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.subMateri}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowRawJsonId(isRaw ? null : item.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#A4B8AA]/20 px-2.5 py-1 text-[11px] font-mono text-[#E6CB7A] hover:border-[#D4AF37]/60 cursor-pointer shrink-0"
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isRaw ? 'Lihat Tampilan' : 'Inspect JSON'}</span>
                    </button>
                  </div>

                  {isRaw ? (
                    <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[#A4B8AA]/15 bg-[#0F1613] p-4 font-mono text-[11px] leading-relaxed text-[#C7D4CB]">
                      {JSON.stringify(
                        {
                          ...item,
                          figuralSvg: item.figuralSvg ? '[SVG_VECTOR_DIAGRAM]' : null,
                          opsi: item.opsi.map((o) => ({
                            kode: o.kode,
                            teks: o.teks,
                            skor: o.skor,
                          })),
                        },
                        null,
                        2
                      )}
                    </pre>
                  ) : (
                    <>
                      <p className="text-sm font-medium leading-relaxed text-[#F2F4EF]">
                        {item.pertanyaan}
                      </p>

                      {item.figuralSvg && (
                        <div className="rounded-lg bg-[#0F1613] p-3 flex justify-center">
                          <FiguralDiagram
                            svg={item.figuralSvg}
                            alt={`Diagram ${item.id}`}
                            className="max-h-24 w-auto"
                          />
                        </div>
                      )}

                      <ul className="space-y-1.5 text-xs">
                        {item.opsi.map((o) => (
                          <li
                            key={o.kode}
                            className={`rounded-md px-3 py-1.5 ${
                              o.kode === item.kunci
                                ? 'bg-[#34D399]/10 text-[#34D399] font-medium'
                                : 'text-[#C7D4CB]'
                            }`}
                          >
                            <span className="font-mono font-semibold mr-2">{o.kode}.</span>
                            <span>{o.teks}</span>
                            {item.kategori === 'TKP' && (
                              <span className="ml-2 font-mono text-[#7F9486]">({o.skor} poin)</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                {!isRaw && (
                  <div className="flex items-center justify-between gap-3 border-t border-[#A4B8AA]/12 pt-3">
                    <p className="text-xs leading-relaxed text-[#B8C7BC] flex-1">
                      <strong className="text-[#E6CB7A]">Pembahasan ({item.kunci}):</strong> {item.pembahasan}
                    </p>
                    <button
                      type="button"
                      onClick={() => setAiModalSoal(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#0F1613] px-2.5 py-1.5 text-[11px] font-semibold text-[#E6CB7A] hover:bg-[#1E2B25] cursor-pointer shrink-0"
                    >
                      <Bot className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span>Tanya AI</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      {aiModalSoal && <AiExplanationModal soal={aiModalSoal} onClose={() => setAiModalSoal(null)} />}
    </div>
  );
}
