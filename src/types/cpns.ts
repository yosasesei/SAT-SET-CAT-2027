export type KategoriSubtes = 'TWK' | 'TIU' | 'TKP';

export type KodeOpsi = 'A' | 'B' | 'C' | 'D' | 'E';

export type FormasiType = 'umum' | 'cumlaude' | 'khusus_papua' | 'disabilitas_netra';

export type ModeUjian = 'mini' | 'cat';

export type SubMateriTWK =
  | 'Nasionalisme'
  | 'Integritas'
  | 'Bela Negara'
  | 'Pilar Negara'
  | 'Bahasa Negara';

export type SubMateriTIU =
  | 'Verbal: Analogi'
  | 'Verbal: Silogisme'
  | 'Verbal: Analitis'
  | 'Numerik: Berhitung Cepat'
  | 'Numerik: Deret Angka'
  | 'Numerik: Perbandingan Kuantitatif'
  | 'Numerik: Soal Cerita'
  | 'Figural: Analogi Gambar'
  | 'Figural: Ketidaksamaan Gambar'
  | 'Figural: Serial Gambar';

export type SubMateriTKP =
  | 'Pelayanan Publik'
  | 'Jejaring Kerja'
  | 'Sosial Budaya'
  | 'Teknologi Informasi dan Komunikasi'
  | 'Profesionalisme'
  | 'Anti-Radikalisme';

export type SubMateri = SubMateriTWK | SubMateriTIU | SubMateriTKP | (string & {});

export interface OpsiSoal {
  kode: KodeOpsi;
  teks: string;
  skor: number; // TWK/TIU: 5 or 0; TKP: 1..5
  svg?: string | null;
}

export interface SoalCPNS {
  id: string;
  kategori: KategoriSubtes;
  subMateri: SubMateri;
  topik: string;
  tingkat: 'HOTS' | 'Analisis' | 'Penalaran';
  pertanyaan: string;
  figuralSvg?: string | null;
  opsi: OpsiSoal[];
  kunci: KodeOpsi;
  pembahasan: string;
}

export interface BankSoalMetadata {
  judul: string;
  versi: string;
  regulasi: string;
  totalSoal: number;
  komposisi: {
    TWK: number;
    TIU: number;
    TKP: number;
  };
  catatan?: string;
  subMateriCount?: Record<string, number>;
  dibuatPada?: string;
}

export interface BankSoalDataset {
  metadata: BankSoalMetadata;
  soal: SoalCPNS[];
}

export interface SubtesSkor {
  kategori: KategoriSubtes;
  skor: number;
  skorMaksimal: number;
  ambangBatas: number | null;
  benar: number;
  salah: number;
  kosong: number;
  totalSoal: number;
  memenuhiNab: boolean;
}

export interface SubMateriBreakdown {
  subMateri: string;
  kategori: KategoriSubtes;
  total: number;
  skorDiperoleh: number;
  skorMaksimal: number;
  persentase: number;
}

export interface HasilTryOut {
  id: string;
  tanggalIso: string;
  mode: ModeUjian;
  judulPaket: string;
  formasi: FormasiType;
  durasiDetikTerpakai: number;
  durasiDetikBatas: number;
  totalSkor: number;
  totalSkorMaksimal: number;
  lulusNab: boolean;
  alasanKelulusan: string;
  perSubtes: Record<KategoriSubtes, SubtesSkor>;
  perSubMateri: SubMateriBreakdown[];
  soalIds: string[];
  jawaban: Record<string, KodeOpsi>;
  raguIds: string[];
}

export interface PassingGradeRule {
  id: FormasiType;
  label: string;
  deskripsi: string;
  durasiMenit: number;
  twkMin: number | null;
  tiuMin: number;
  tkpMin: number | null;
  kumulatifMin: number | null;
}

export interface AuthUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

export interface LeaderboardEntry {
  peringkat?: number;
  uid?: string;
  nama: string;
  email: string;
  paketTerbaik: string;
  twk: number;
  tiu: number;
  tkp: number;
  totalSkor: number;
  lulusNab: boolean;
  jumlahSesi: number;
  tanggalIso?: string;
  updatedAt?: string;
}

export interface SpreadsheetConnection {
  spreadsheetId: string;
  spreadsheetUrl: string;
  judul: string;
  sheetLeaderboard: string;
  sheetRiwayat: string;
  appsScriptUrl?: string;
}
