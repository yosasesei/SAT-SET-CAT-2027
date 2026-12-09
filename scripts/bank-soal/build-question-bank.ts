import fs from 'node:fs';
import path from 'node:path';
import type { BankSoalDataset } from '../../src/types/cpns';
import { generateAllTwk } from './twk-data';
import { generateAllTiu } from './tiu-generators';
import { generateAllTkp } from './tkp-data';

const twk = generateAllTwk();
const tiu = generateAllTiu();
const tkp = generateAllTkp();

const allSoal = [...twk, ...tiu, ...tkp];

// Strict validation assertions before writing JSON
const seenIds = new Set<string>();
const seenQuestions = new Set<string>();

for (const s of allSoal) {
  if (seenIds.has(s.id)) {
    throw new Error(`Duplicate ID detected: ${s.id}`);
  }
  seenIds.add(s.id);

  const normalizedPrompt = s.pertanyaan.trim().toLowerCase();
  if (seenQuestions.has(normalizedPrompt)) {
    throw new Error(`Duplicate question prompt detected on ${s.id}: ${s.pertanyaan}`);
  }
  seenQuestions.add(normalizedPrompt);

  if (s.opsi.length !== 5) {
    throw new Error(`Question ${s.id} does not have 5 options`);
  }

  const optTexts = new Set(s.opsi.map((o) => o.teks.trim()));
  if (optTexts.size !== 5) {
    throw new Error(`Question ${s.id} has duplicate option texts`);
  }

  if (s.kategori === 'TKP') {
    const scores = s.opsi.map((o) => o.skor).sort((a, b) => a - b);
    if (scores.join(',') !== '1,2,3,4,5') {
      throw new Error(`TKP ${s.id} has invalid score distribution: ${scores.join(',')}`);
    }
  } else {
    const scores = s.opsi.map((o) => o.skor).sort((a, b) => a - b);
    if (scores.join(',') !== '0,0,0,0,5') {
      throw new Error(`Objective ${s.id} has invalid score distribution: ${scores.join(',')}`);
    }
  }

  if (!s.pembahasan || s.pembahasan.trim().length < 15) {
    throw new Error(`Question ${s.id} missing valid pembahasan`);
  }
}

const dataset: BankSoalDataset = {
  metadata: {
    judul: 'Bank Soal SKD CPNS HOTS Terkurasi (2.040 Butir)',
    regulasi: 'KepmenPAN-RB No. 321 Tahun 2024 & PermenPAN-RB No. 6 Tahun 2024',
    totalSoal: allSoal.length,
    komposisi: {
      TWK: twk.length,
      TIU: tiu.length,
      TKP: tkp.length,
    },
    versi: '2025.1',
    catatan:
      'Setiap butir soal mencakup kisi-kisi resmi TWK (600), TIU (720 termasuk Figural SVG), dan TKP (720 dengan bobot 1-5) serta pembahasan akurat.',
  },
  soal: allSoal,
};

const outDir = path.resolve(process.cwd(), 'public', 'data');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'soal_cpns_hots_2000.json');
fs.writeFileSync(outFile, JSON.stringify(dataset, null, 2), 'utf-8');

const sizeKb = (fs.statSync(outFile).size / 1024).toFixed(1);
console.log(
  `Generated ${allSoal.length} verified CPNS HOTS questions (TWK=${twk.length}, TIU=${tiu.length}, TKP=${tkp.length}) -> ${outFile} (${sizeKb} KB)`
);
