import { CheckCircle2, AlertTriangle, Calculator, BookOpenCheck, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { KISI_KISI_RESMI, MATERI_MODUL_LIST } from '../data/materiCpns';
import type { FormasiType, KategoriSubtes } from '../types/cpns';
import { PASSING_GRADE_RULES } from '../utils/examEngine';
import type { AppRoute } from './Navbar';

interface MateriViewProps {
  onNavigate: (route: AppRoute) => void;
}

export function MateriView({ onNavigate }: MateriViewProps) {
  const [selectedTab, setSelectedTab] = useState<'SEMUA' | KategoriSubtes>('SEMUA');
  const [activeModulId, setActiveModulId] = useState<string>(MATERI_MODUL_LIST[0].id);

  // Interactive Passing Grade Calculator State
  const [simFormasi, setSimFormasi] = useState<FormasiType>('umum');
  const [simTwk, setSimTwk] = useState<number>(85);
  const [simTiu, setSimTiu] = useState<number>(105);
  const [simTkp, setSimTkp] = useState<number>(182);

  const filteredModules =
    selectedTab === 'SEMUA'
      ? MATERI_MODUL_LIST
      : MATERI_MODUL_LIST.filter((m) => m.kategori === selectedTab);

  const activeModul =
    filteredModules.find((m) => m.id === activeModulId) ?? filteredModules[0];

  const rule = PASSING_GRADE_RULES[simFormasi];
  const simTotal = simTwk + simTiu + simTkp;
  const simPass =
    rule.kumulatifMin !== null
      ? simTotal >= rule.kumulatifMin && simTiu >= rule.tiuMin
      : simTwk >= (rule.twkMin ?? 0) &&
        simTiu >= rule.tiuMin &&
        simTkp >= (rule.tkpMin ?? 0);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#A4B8AA]/15 pb-6">
        <div>
          <p className="text-xs font-medium text-[#E6CB7A]">
            Panduan Kurikulum · PermenPAN-RB No. 6/2024 & KepmenPAN-RB No. 321/2024
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[#F2F4EF]">
            Materi Inti & Kisi-Kisi SKD CPNS HOTS
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#B8C7BC]">
            Pahami struktur resmi 110 soal SKD, pelajari rangkuman doktrin serta rumus cepat berstandar HOTS, lalu uji simulasi nilai ambang batas formasi tujuan Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('mini')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#0F1613] hover:bg-[#E6CB7A] transition-colors cursor-pointer"
        >
          <span>Uji Pemahaman di Mini Try Out</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Kisi-kisi Resmi 3 Kolom */}
      <section aria-labelledby="heading-kisi-resmi" className="space-y-4">
        <h2 id="heading-kisi-resmi" className="font-display text-xl font-semibold text-[#F2F4EF]">
          Kisi-Kisi Resmi & Komposisi Bobot Penilaian BKN
        </h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {KISI_KISI_RESMI.map((kisi) => (
            <div
              key={kisi.kategori}
              className="rounded-xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#7F9486]">
                  <span className="text-[#E6CB7A] font-semibold">{kisi.kategori}</span>
                  <span className="font-mono tabular-nums">
                    {kisi.jumlahSoalCat} Soal · Maks {kisi.skorMaks}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-semibold text-[#F2F4EF]">{kisi.namaLengkap}</h3>
                <p className="mt-1 text-xs text-[#C7D4CB]">
                  Ambang Batas Umum: <strong className="font-mono text-[#E6CB7A] tabular-nums">{kisi.nabUmum}</strong> · {kisi.bobot}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#B8C7BC]">{kisi.tujuanResmi}</p>

                <ul className="mt-4 space-y-2 border-t border-[#A4B8AA]/12 pt-4 text-xs text-[#C7D4CB]">
                  {kisi.daftarSubMateri.map((sub) => (
                    <li key={sub} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#D4AF37] mt-0.5">•</span>
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Zone Interactive Study Stage */}
      <section aria-labelledby="heading-modul-belajar" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="heading-modul-belajar" className="font-display text-xl font-semibold text-[#F2F4EF]">
            Pendalaman Materi & Bedah Kasus HOTS
          </h2>

          {/* Functional Segmented Filter */}
          <div className="flex items-center gap-1 rounded-lg border border-[#A4B8AA]/15 bg-[#16201C] p-1" role="tablist" aria-label="Filter subtes materi">
            {(['SEMUA', 'TWK', 'TIU', 'TKP'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selectedTab === tab}
                onClick={() => {
                  setSelectedTab(tab);
                  const first = tab === 'SEMUA' ? MATERI_MODUL_LIST[0] : MATERI_MODUL_LIST.find((m) => m.kategori === tab);
                  if (first) setActiveModulId(first.id);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTab === tab
                    ? 'bg-[#D4AF37] text-[#0F1613]'
                    : 'text-[#B8C7BC] hover:text-[#F2F4EF]'
                }`}
              >
                {tab === 'SEMUA' ? 'Semua Subtes' : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Navigator */}
          <div className="lg:col-span-4 space-y-2">
            {filteredModules.map((mod) => {
              const isSelected = mod.id === activeModul.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModulId(mod.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#D4AF37]/60 bg-[#1E2B25]'
                      : 'border-[#A4B8AA]/15 bg-[#16201C] hover:border-[#A4B8AA]/35'
                  }`}
                >
                  <div className="text-xs font-medium text-[#E6CB7A]">{mod.kategori}</div>
                  <div className="mt-1 text-sm font-semibold text-[#F2F4EF]">{mod.judul}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-[#B8C7BC]">{mod.ringkasan}</p>
                </button>
              );
            })}
          </div>

          {/* Right Concept Stage */}
          <article className="lg:col-span-8 rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#A4B8AA]/12 pb-5">
              <div className="text-xs font-medium text-[#E6CB7A]">{activeModul.kisiKisiResmi}</div>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#F2F4EF]">
                {activeModul.judul}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#C7D4CB]">{activeModul.ringkasan}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {activeModul.poinKunci.map((poin) => (
                <div
                  key={poin.judul}
                  className="rounded-xl border border-[#A4B8AA]/12 bg-[#0F1613]/70 p-4"
                >
                  <h4 className="text-sm font-semibold text-[#E6CB7A]">{poin.judul}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#C7D4CB]">{poin.uraian}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#D4AF37]/30 bg-[#1A2621] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E6CB7A]">
                <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                <span>Contoh Bedah Kasus HOTS</span>
              </div>
              <p className="text-sm font-medium text-[#F2F4EF]">{activeModul.contohHots.pertanyaan}</p>
              <p className="text-xs leading-relaxed text-[#C7D4CB]">{activeModul.contohHots.analisis}</p>
              <p className="text-xs font-semibold text-[#34D399]">
                Kesimpulan Kunci: {activeModul.contohHots.jawaban}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Interactive Passing Grade Simulator */}
      <section aria-labelledby="heading-kalkulator-nab" className="rounded-2xl border border-[#A4B8AA]/15 bg-[#16201C] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#A4B8AA]/12">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#E6CB7A]">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Simulasi Interaktif Nilai Ambang Batas (NAB)</span>
            </div>
            <h2 id="heading-kalkulator-nab" className="mt-1 font-display text-xl font-semibold text-[#F2F4EF]">
              Kalkulator Kelulusan SKD Berdasarkan Formasi
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sim-formasi" className="text-xs font-medium text-[#B8C7BC]">
              Pilih Formasi:
            </label>
            <select
              id="sim-formasi"
              value={simFormasi}
              onChange={(e) => setSimFormasi(e.target.value as FormasiType)}
              className="rounded-lg border border-[#A4B8AA]/25 bg-[#0F1613] px-3 py-2 text-xs font-medium text-[#F2F4EF] focus:border-[#D4AF37] focus:outline-none"
            >
              {Object.values(PASSING_GRADE_RULES).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="slider-twk" className="text-[#E5ECE7]">
                  Skor TWK (Maks 150)
                </label>
                <span className="font-mono tabular-nums text-[#E6CB7A]">
                  {simTwk} {rule.twkMin !== null ? `/ NAB ${rule.twkMin}` : ''}
                </span>
              </div>
              <input
                id="slider-twk"
                type="range"
                min={0}
                max={150}
                step={5}
                value={simTwk}
                onChange={(e) => setSimTwk(Number(e.target.value))}
                className="mt-2 w-full accent-[#D4AF37] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="slider-tiu" className="text-[#E5ECE7]">
                  Skor TIU (Maks 175)
                </label>
                <span className="font-mono tabular-nums text-[#E6CB7A]">
                  {simTiu} / NAB {rule.tiuMin}
                </span>
              </div>
              <input
                id="slider-tiu"
                type="range"
                min={0}
                max={175}
                step={5}
                value={simTiu}
                onChange={(e) => setSimTiu(Number(e.target.value))}
                className="mt-2 w-full accent-[#D4AF37] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium">
                <label htmlFor="slider-tkp" className="text-[#E5ECE7]">
                  Skor TKP (Maks 225)
                </label>
                <span className="font-mono tabular-nums text-[#E6CB7A]">
                  {simTkp} {rule.tkpMin !== null ? `/ NAB ${rule.tkpMin}` : ''}
                </span>
              </div>
              <input
                id="slider-tkp"
                type="range"
                min={0}
                max={225}
                step={1}
                value={simTkp}
                onChange={(e) => setSimTkp(Number(e.target.value))}
                className="mt-2 w-full accent-[#D4AF37] cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#A4B8AA]/15 bg-[#0F1613] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#7F9486]">Total Skor Kumulatif</span>
              <span className="font-mono text-3xl font-semibold text-[#E6CB7A] tabular-nums">
                {simTotal} <span className="text-sm font-normal text-[#7F9486]">/ 550</span>
              </span>
            </div>

            <div className="text-xs text-[#B8C7BC]">
              Ketentuan {rule.label}: {rule.deskripsi}
            </div>

            <div
              className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-semibold ${
                simPass
                  ? 'border-[#34D399]/35 bg-[#34D399]/10 text-[#34D399]'
                  : 'border-[#F87171]/35 bg-[#F87171]/10 text-[#F87171]'
              }`}
            >
              {simPass ? (
                <>
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>MEMENUHI AMBANG BATAS (LULUS NAB)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>BELUM MEMENUHI AMBANG BATAS</span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
