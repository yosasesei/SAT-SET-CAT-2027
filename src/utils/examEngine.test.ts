import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { BankSoalDataset, KodeOpsi } from '../types/cpns';
import {
  filterSoalBank,
  formatTimer,
  hitungSkorTryOut,
  seleksiPaketCat,
  seleksiPaketMini,
} from './examEngine';

const jsonPath = path.resolve(process.cwd(), 'public', 'data', 'soal_cpns_hots_2000.json');
const dataset = JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as BankSoalDataset;

test('bank soal JSON memiliki >= 2000 soal akurat dengan komposisi 600 TWK, 720 TIU, 720 TKP', () => {
  assert.ok(dataset.soal.length >= 2000, `Expected >= 2000 soal, got ${dataset.soal.length}`);
  assert.equal(dataset.soal.length, 2040);
  assert.equal(dataset.metadata.totalSoal, 2040);

  const twk = dataset.soal.filter((s) => s.kategori === 'TWK');
  const tiu = dataset.soal.filter((s) => s.kategori === 'TIU');
  const tkp = dataset.soal.filter((s) => s.kategori === 'TKP');

  assert.equal(twk.length, 600);
  assert.equal(tiu.length, 720);
  assert.equal(tkp.length, 720);

  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();

  for (const s of dataset.soal) {
    assert.ok(!seenIds.has(s.id), `Duplicate id ${s.id}`);
    seenIds.add(s.id);

    const norm = s.pertanyaan.trim().toLowerCase();
    assert.ok(!seenPrompts.has(norm), `Duplicate prompt on ${s.id}`);
    seenPrompts.add(norm);

    assert.equal(s.opsi.length, 5);
    assert.ok(s.pembahasan.length > 15);
    for (const opt of s.opsi) {
      assert.ok(!/Segi-[12]\b/.test(opt.teks), `Degenerate polygon label on ${s.id}: ${opt.teks}`);
    }
    if (s.kategori === 'TKP') {
      const sum = s.opsi.reduce((acc, o) => acc + o.skor, 0);
      assert.equal(sum, 15, `TKP ${s.id} options should sum to 15`);
    } else {
      const keyOpt = s.opsi.find((o) => o.kode === s.kunci);
      assert.equal(keyOpt?.skor, 5, `Objective ${s.id} key mismatch`);
    }
  }
});

test('seleksiPaketCat menghasilkan tepat 110 soal (30 TWK, 35 TIU, 45 TKP) tanpa duplikat', () => {
  const paket1 = seleksiPaketCat(dataset.soal, 1);
  assert.equal(paket1.length, 110);
  assert.equal(paket1.filter((s) => s.kategori === 'TWK').length, 30);
  assert.equal(paket1.filter((s) => s.kategori === 'TIU').length, 35);
  assert.equal(paket1.filter((s) => s.kategori === 'TKP').length, 45);
  assert.equal(new Set(paket1.map((s) => s.id)).size, 110);
});

test('seleksiPaketMini menghormati fokus dan jumlah soal', () => {
  const miniCampuran = seleksiPaketMini(dataset.soal, 'CAMPURAN', 15, 42);
  assert.equal(miniCampuran.length, 15);
  const miniTiu = seleksiPaketMini(dataset.soal, 'TIU', 20, 77);
  assert.equal(miniTiu.length, 20);
  assert.ok(miniTiu.every((s) => s.kategori === 'TIU'));
});

test('hitungSkorTryOut mengevaluasi ambang batas formasi Umum secara akurat (termasuk kasus gagal 1 subtes)', () => {
  const paket = seleksiPaketCat(dataset.soal, 2);

  // Semua benar kecuali TWK hanya 12 benar (60 < 65)
  const jawaban: Record<string, KodeOpsi> = {};
  let twkCount = 0;
  for (const s of paket) {
    if (s.kategori === 'TWK') {
      if (twkCount < 12) {
        jawaban[s.id] = s.kunci;
      } else {
        const wrong = s.opsi.find((o) => o.skor === 0)!;
        jawaban[s.id] = wrong.kode;
      }
      twkCount++;
    } else {
      jawaban[s.id] = s.kunci;
    }
  }

  const hasilGagalTwk = hitungSkorTryOut({
    id: 'test-1',
    mode: 'cat',
    judulPaket: 'Paket 2',
    formasi: 'umum',
    soalList: paket,
    jawaban,
    raguIds: [],
    durasiDetikTerpakai: 4500,
    durasiDetikBatas: 6000,
  });

  assert.equal(hasilGagalTwk.perSubtes.TWK.skor, 60);
  assert.equal(hasilGagalTwk.perSubtes.TIU.skor, 175);
  assert.equal(hasilGagalTwk.perSubtes.TKP.skor, 225);
  assert.equal(hasilGagalTwk.totalSkor, 460);
  assert.equal(hasilGagalTwk.lulusNab, false);

  // Semua kunci benar -> lulus NAB
  const jawabanPenuh: Record<string, KodeOpsi> = {};
  for (const s of paket) {
    jawabanPenuh[s.id] = s.kunci;
  }
  const hasilLulus = hitungSkorTryOut({
    id: 'test-2',
    mode: 'cat',
    judulPaket: 'Paket 2',
    formasi: 'umum',
    soalList: paket,
    jawaban: jawabanPenuh,
    raguIds: [],
    durasiDetikTerpakai: 4200,
    durasiDetikBatas: 6000,
  });
  assert.equal(hasilLulus.totalSkor, 550);
  assert.equal(hasilLulus.lulusNab, true);
});

test('hitungSkorTryOut mengevaluasi formasi Cumlaude (TIU >= 85 & Kumulatif >= 311)', () => {
  const paket = seleksiPaketCat(dataset.soal, 3);
  const jawaban: Record<string, KodeOpsi> = {};
  let tiuBenar = 0;
  let twkBenar = 0;
  for (const s of paket) {
    if (s.kategori === 'TIU') {
      if (tiuBenar < 17) {
        jawaban[s.id] = s.kunci; // 17 * 5 = 85
      } else {
        jawaban[s.id] = s.opsi.find((o) => o.skor === 0)!.kode;
      }
      tiuBenar++;
    } else if (s.kategori === 'TWK') {
      if (twkBenar < 10) {
        jawaban[s.id] = s.kunci; // 50 (di bawah 65 umum, tapi Cumlaude pakai kumulatif!)
      } else {
        jawaban[s.id] = s.opsi.find((o) => o.skor === 0)!.kode;
      }
      twkBenar++;
    } else {
      jawaban[s.id] = s.kunci; // 45 * 5 = 225
    }
  }
  // Total = 50 + 85 + 225 = 360 >= 311 dan TIU 85 >= 85
  const hasilCumlaude = hitungSkorTryOut({
    id: 'test-cumlaude',
    mode: 'cat',
    judulPaket: 'Paket 3',
    formasi: 'cumlaude',
    soalList: paket,
    jawaban,
    raguIds: [],
    durasiDetikTerpakai: 5000,
    durasiDetikBatas: 6000,
  });
  assert.equal(hasilCumlaude.totalSkor, 360);
  assert.equal(hasilCumlaude.lulusNab, true);
});

test('formatTimer dan filterSoalBank bekerja presisi', () => {
  assert.equal(formatTimer(6000), '01:40:00');
  assert.equal(formatTimer(65), '00:01:05');
  assert.equal(formatTimer(-5), '00:00:00');

  const figural = filterSoalBank(dataset.soal, 'TIU', 'Figural: Serial Gambar', '');
  assert.equal(figural.length, 72);
});

import {
  extractSpreadsheetId,
  maskEmail,
  rankLeaderboardFromRows,
  validateAppsScriptUrl,
} from './sheetsService';

test('validasi ID Spreadsheet dan URL Google Apps Script berjalan ketat', () => {
  assert.equal(
    extractSpreadsheetId('https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0'),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(extractSpreadsheetId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'), '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
  assert.equal(extractSpreadsheetId('javascript:alert(1)'), null);

  assert.equal(
    validateAppsScriptUrl('https://script.google.com/macros/s/AKfycbx123456789/exec'),
    'https://script.google.com/macros/s/AKfycbx123456789/exec'
  );
  assert.equal(validateAppsScriptUrl('http://localhost:8080/exec'), null);
  assert.equal(validateAppsScriptUrl('https://evil.example.com/macros/s/abc/exec'), null);
  assert.equal(maskEmail('budi.santoso@gmail.com'), 'bu***o@gmail.com');
});

test('rankLeaderboardFromRows menyusun peringkat berdasarkan skor terbaik dan tie-breaker TKP', () => {
  const rows: string[][] = [
    ['Waktu_ISO', 'Email_User', 'Nama_Peserta', 'Paket_Ujian', 'Mode', 'TWK', 'TIU', 'TKP', 'Total_Skor', 'Status_NAB'],
    ['2026-12-09T01:00:00Z', 'andi@mail.com', 'Andi', 'Paket 1', 'CAT', '100', '120', '190', '410', 'LULUS NAB'],
    ['2026-12-09T02:00:00Z', 'andi@mail.com', 'Andi', 'Paket 2', 'CAT', '110', '130', '195', '435', 'LULUS NAB'],
    ['2026-12-09T01:30:00Z', 'citra@mail.com', 'Citra', 'Paket 1', 'CAT', '115', '120', '200', '435', 'LULUS NAB'],
  ];

  const ranked = rankLeaderboardFromRows(rows);
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].nama, 'Citra');
  assert.equal(ranked[0].peringkat, 1);
  assert.equal(ranked[1].nama, 'Andi');
  assert.equal(ranked[1].jumlahSesi, 2);
  assert.equal(ranked[1].totalSkor, 435);
});
