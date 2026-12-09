import type {
  FormasiType,
  HasilTryOut,
  KategoriSubtes,
  KodeOpsi,
  ModeUjian,
  PassingGradeRule,
  SoalCPNS,
  SubMateriBreakdown,
  SubtesSkor,
} from '../types/cpns';

export const PASSING_GRADE_RULES: Record<FormasiType, PassingGradeRule> = {
  umum: {
    id: 'umum',
    label: 'Kebutuhan Umum (Reguler)',
    deskripsi: 'TWK ≥ 65 · TIU ≥ 80 · TKP ≥ 166 · Durasi 100 menit',
    durasiMenit: 100,
    twkMin: 65,
    tiuMin: 80,
    tkpMin: 166,
    kumulatifMin: null,
  },
  cumlaude: {
    id: 'cumlaude',
    label: 'Lulusan Terbaik (Cumlaude) & Diaspora',
    deskripsi: 'Kumulatif SKD ≥ 311 · TIU ≥ 85 · Durasi 100 menit',
    durasiMenit: 100,
    twkMin: null,
    tiuMin: 85,
    tkpMin: null,
    kumulatifMin: 311,
  },
  khusus_papua: {
    id: 'khusus_papua',
    label: 'Putra/Putri Papua & Daerah Tertinggal',
    deskripsi: 'Kumulatif SKD ≥ 286 · TIU ≥ 60 · Durasi 100 menit',
    durasiMenit: 100,
    twkMin: null,
    tiuMin: 60,
    tkpMin: null,
    kumulatifMin: 286,
  },
  disabilitas_netra: {
    id: 'disabilitas_netra',
    label: 'Penyandang Disabilitas Sensorik Netra',
    deskripsi: 'TWK ≥ 65 · TIU ≥ 80 · TKP ≥ 166 · Durasi 130 menit',
    durasiMenit: 130,
    twkMin: 65,
    tiuMin: 80,
    tkpMin: 166,
    kumulatifMin: null,
  },
};

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed >>> 0;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickProportional(pool: SoalCPNS[], count: number, seed: number): SoalCPNS[] {
  if (pool.length <= count) {
    return seededShuffle(pool, seed);
  }
  const bySub = new Map<string, SoalCPNS[]>();
  for (const q of pool) {
    const list = bySub.get(q.subMateri) ?? [];
    list.push(q);
    bySub.set(q.subMateri, list);
  }
  const subKeys = Array.from(bySub.keys()).sort();
  const shuffledGroups = subKeys.map((k, idx) =>
    seededShuffle(bySub.get(k) ?? [], seed + idx * 97)
  );

  const picked: SoalCPNS[] = [];
  const pickedIds = new Set<string>();
  let round = 0;
  while (picked.length < count) {
    let addedInRound = false;
    for (const group of shuffledGroups) {
      if (picked.length >= count) break;
      if (round < group.length) {
        const item = group[round];
        if (!pickedIds.has(item.id)) {
          picked.push(item);
          pickedIds.add(item.id);
          addedInRound = true;
        }
      }
    }
    if (!addedInRound) break;
    round++;
  }
  return picked;
}

/**
 * Memilih 110 soal CAT SKD resmi (30 TWK, 35 TIU, 45 TKP) secara proporsional per sub-materi.
 */
export function seleksiPaketCat(allSoal: SoalCPNS[], paketNomor = 1): SoalCPNS[] {
  const twkPool = allSoal.filter((s) => s.kategori === 'TWK');
  const tiuPool = allSoal.filter((s) => s.kategori === 'TIU');
  const tkpPool = allSoal.filter((s) => s.kategori === 'TKP');

  const seedBase = paketNomor * 7919 + 101;
  const twk = pickProportional(twkPool, 30, seedBase);
  const tiu = pickProportional(tiuPool, 35, seedBase + 1009);
  const tkp = pickProportional(tkpPool, 45, seedBase + 2027);

  return [...twk, ...tiu, ...tkp];
}

/**
 * Memilih paket soal Mini Try Out sesuai fokus subtes dan jumlah soal.
 */
export function seleksiPaketMini(
  allSoal: SoalCPNS[],
  fokus: 'CAMPURAN' | KategoriSubtes,
  jumlah: number,
  seed = Date.now()
): SoalCPNS[] {
  if (fokus !== 'CAMPURAN') {
    const pool = allSoal.filter((s) => s.kategori === fokus);
    return pickProportional(pool, jumlah, seed);
  }

  const twkCount = Math.max(1, Math.round((jumlah * 30) / 110));
  const tiuCount = Math.max(1, Math.round((jumlah * 35) / 110));
  const tkpCount = Math.max(1, jumlah - twkCount - tiuCount);

  const twk = pickProportional(
    allSoal.filter((s) => s.kategori === 'TWK'),
    twkCount,
    seed
  );
  const tiu = pickProportional(
    allSoal.filter((s) => s.kategori === 'TIU'),
    tiuCount,
    seed + 503
  );
  const tkp = pickProportional(
    allSoal.filter((s) => s.kategori === 'TKP'),
    tkpCount,
    seed + 997
  );

  return [...twk, ...tiu, ...tkp];
}

export function hitungSkorTryOut(params: {
  id: string;
  mode: ModeUjian;
  judulPaket: string;
  formasi: FormasiType;
  soalList: SoalCPNS[];
  jawaban: Record<string, KodeOpsi>;
  raguIds: string[];
  durasiDetikTerpakai: number;
  durasiDetikBatas: number;
  tanggalIso?: string;
}): HasilTryOut {
  const rule = PASSING_GRADE_RULES[params.formasi];

  const initSubtes = (kategori: KategoriSubtes, ambangBatas: number | null): SubtesSkor => ({
    kategori,
    skor: 0,
    skorMaksimal: 0,
    ambangBatas,
    benar: 0,
    salah: 0,
    kosong: 0,
    totalSoal: 0,
    memenuhiNab: true,
  });

  const perSubtes: Record<KategoriSubtes, SubtesSkor> = {
    TWK: initSubtes('TWK', rule.twkMin),
    TIU: initSubtes('TIU', rule.tiuMin),
    TKP: initSubtes('TKP', rule.tkpMin),
  };

  const subMateriMap = new Map<
    string,
    { kategori: KategoriSubtes; total: number; skorDiperoleh: number; skorMaksimal: number }
  >();

  for (const soal of params.soalList) {
    const st = perSubtes[soal.kategori];
    st.totalSoal += 1;
    st.skorMaksimal += 5;

    const chosenCode = params.jawaban[soal.id];
    let earned = 0;

    if (!chosenCode) {
      st.kosong += 1;
    } else {
      const chosenOpt = soal.opsi.find((o) => o.kode === chosenCode);
      earned = chosenOpt ? chosenOpt.skor : 0;
      st.skor += earned;

      if (soal.kategori === 'TKP') {
        if (earned === 5) st.benar += 1;
        else st.salah += 1;
      } else {
        if (earned === 5) st.benar += 1;
        else st.salah += 1;
      }
    }

    const existingSub = subMateriMap.get(soal.subMateri) ?? {
      kategori: soal.kategori,
      total: 0,
      skorDiperoleh: 0,
      skorMaksimal: 0,
    };
    existingSub.total += 1;
    existingSub.skorDiperoleh += earned;
    existingSub.skorMaksimal += 5;
    subMateriMap.set(soal.subMateri, existingSub);
  }

  const totalSkor = perSubtes.TWK.skor + perSubtes.TIU.skor + perSubtes.TKP.skor;
  const totalSkorMaksimal =
    perSubtes.TWK.skorMaksimal + perSubtes.TIU.skorMaksimal + perSubtes.TKP.skorMaksimal;

  // Evaluate NAB per subtes
  if (rule.twkMin !== null) {
    perSubtes.TWK.memenuhiNab = perSubtes.TWK.skor >= rule.twkMin;
  }
  perSubtes.TIU.memenuhiNab = perSubtes.TIU.skor >= rule.tiuMin;
  if (rule.tkpMin !== null) {
    perSubtes.TKP.memenuhiNab = perSubtes.TKP.skor >= rule.tkpMin;
  }

  let lulusNab = false;
  let alasanKelulusan = '';

  if (params.mode === 'mini') {
    const pct = totalSkorMaksimal > 0 ? Math.round((totalSkor / totalSkorMaksimal) * 100) : 0;
    lulusNab = pct >= 65;
    alasanKelulusan = lulusNab
      ? `Capaian Mini Try Out sangat baik (${pct}% dari skor maksimal). Pertahankan konsistensi menuju simulasi CAT 110 soal.`
      : `Capaian Mini Try Out ${pct}% dari skor maksimal. Pelajari kembali pembahasan butir yang belum optimal sebelum simulasi penuh.`;
  } else if (rule.kumulatifMin !== null) {
    const passTiu = perSubtes.TIU.skor >= rule.tiuMin;
    const passKum = totalSkor >= rule.kumulatifMin;
    lulusNab = passTiu && passKum;
    if (lulusNab) {
      alasanKelulusan = `Memenuhi Nilai Ambang Batas ${rule.label}: Kumulatif ${totalSkor} (≥ ${rule.kumulatifMin}) dan TIU ${perSubtes.TIU.skor} (≥ ${rule.tiuMin}).`;
    } else {
      const kurang: string[] = [];
      if (!passKum) kurang.push(`Kumulatif ${totalSkor} < ${rule.kumulatifMin}`);
      if (!passTiu) kurang.push(`TIU ${perSubtes.TIU.skor} < ${rule.tiuMin}`);
      alasanKelulusan = `Belum memenuhi ambang batas ${rule.label} (${kurang.join('; ')}).`;
    }
  } else {
    const passTwk = perSubtes.TWK.memenuhiNab;
    const passTiu = perSubtes.TIU.memenuhiNab;
    const passTkp = perSubtes.TKP.memenuhiNab;
    lulusNab = passTwk && passTiu && passTkp;
    if (lulusNab) {
      alasanKelulusan = `LULUS seluruh Nilai Ambang Batas SKD (TWK ${perSubtes.TWK.skor} ≥ 65, TIU ${perSubtes.TIU.skor} ≥ 80, TKP ${perSubtes.TKP.skor} ≥ 166).`;
    } else {
      const kurang: string[] = [];
      if (!passTwk) kurang.push(`TWK ${perSubtes.TWK.skor} < 65`);
      if (!passTiu) kurang.push(`TIU ${perSubtes.TIU.skor} < 80`);
      if (!passTkp) kurang.push(`TKP ${perSubtes.TKP.skor} < 166`);
      alasanKelulusan = `Belum memenuhi ambang batas pada subtes: ${kurang.join(', ')}.`;
    }
  }

  const perSubMateri: SubMateriBreakdown[] = Array.from(subMateriMap.entries()).map(
    ([subMateri, v]) => ({
      subMateri,
      kategori: v.kategori,
      total: v.total,
      skorDiperoleh: v.skorDiperoleh,
      skorMaksimal: v.skorMaksimal,
      persentase: v.skorMaksimal > 0 ? Math.round((v.skorDiperoleh / v.skorMaksimal) * 100) : 0,
    })
  );

  return {
    id: params.id,
    tanggalIso: params.tanggalIso ?? new Date().toISOString(),
    mode: params.mode,
    judulPaket: params.judulPaket,
    formasi: params.formasi,
    durasiDetikTerpakai: params.durasiDetikTerpakai,
    durasiDetikBatas: params.durasiDetikBatas,
    totalSkor,
    totalSkorMaksimal,
    lulusNab,
    alasanKelulusan,
    perSubtes,
    perSubMateri,
    soalIds: params.soalList.map((s) => s.id),
    jawaban: params.jawaban,
    raguIds: params.raguIds,
  };
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

export function filterSoalBank(
  allSoal: SoalCPNS[],
  kategori: 'SEMUA' | KategoriSubtes,
  subMateri: string,
  query: string
): SoalCPNS[] {
  const q = query.trim().toLowerCase();
  return allSoal.filter((item) => {
    if (kategori !== 'SEMUA' && item.kategori !== kategori) return false;
    if (subMateri !== 'SEMUA' && item.subMateri !== subMateri) return false;
    if (q.length > 0) {
      const hay = `${item.id} ${item.topik} ${item.subMateri} ${item.pertanyaan}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
