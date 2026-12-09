import type { KodeOpsi, OpsiSoal, SoalCPNS, KategoriSubtes, SubMateri } from '../../src/types/cpns';

export const KODE_LIST: KodeOpsi[] = ['A', 'B', 'C', 'D', 'E'];

export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildSoalObjective(params: {
  id: string;
  kategori: 'TWK' | 'TIU';
  subMateri: SubMateri;
  topik: string;
  pertanyaan: string;
  benar: string;
  pengecoh: [string, string, string, string];
  pembahasan: string;
  rng: () => number;
  figuralSvg?: string | null;
  benarSvg?: string;
  pengecohSvg?: [string, string, string, string];
}): SoalCPNS {
  const rawOptions = [
    { teks: params.benar, skor: 5, svg: params.benarSvg },
    ...params.pengecoh.map((teks, idx) => ({
      teks,
      skor: 0,
      svg: params.pengecohSvg ? params.pengecohSvg[idx] : undefined,
    })),
  ];

  const shuffled = shuffleWithRng(rawOptions, params.rng);
  const opsi: OpsiSoal[] = shuffled.map((item, idx) => ({
    kode: KODE_LIST[idx],
    teks: item.teks,
    skor: item.skor,
    ...(item.svg ? { svg: item.svg } : {}),
  }));

  const kunci = opsi.find((o) => o.skor === 5)?.kode ?? 'A';

  return {
    id: params.id,
    kategori: params.kategori,
    subMateri: params.subMateri,
    topik: params.topik,
    tingkat: 'HOTS',
    pertanyaan: params.pertanyaan,
    figuralSvg: params.figuralSvg ?? null,
    opsi,
    kunci,
    pembahasan: params.pembahasan,
  };
}

export function buildSoalTkp(params: {
  id: string;
  subMateri: SubMateri;
  topik: string;
  pertanyaan: string;
  opsiSkor: [
    { teks: string; skor: 5 },
    { teks: string; skor: 4 },
    { teks: string; skor: 3 },
    { teks: string; skor: 2 },
    { teks: string; skor: 1 }
  ];
  pembahasan: string;
  rng: () => number;
}): SoalCPNS {
  const shuffled = shuffleWithRng(params.opsiSkor, params.rng);
  const opsi: OpsiSoal[] = shuffled.map((item, idx) => ({
    kode: KODE_LIST[idx],
    teks: item.teks,
    skor: item.skor,
  }));
  const kunci = opsi.find((o) => o.skor === 5)?.kode ?? 'A';

  return {
    id: params.id,
    kategori: 'TKP' as KategoriSubtes,
    subMateri: params.subMateri,
    topik: params.topik,
    tingkat: 'HOTS',
    pertanyaan: params.pertanyaan,
    figuralSvg: null,
    opsi,
    kunci,
    pembahasan: params.pembahasan,
  };
}
