import type { KategoriSubtes } from '../types/cpns';

export interface MateriModul {
  id: string;
  kategori: KategoriSubtes;
  judul: string;
  ringkasan: string;
  kisiKisiResmi: string;
  poinKunci: Array<{
    judul: string;
    uraian: string;
  }>;
  contohHots: {
    pertanyaan: string;
    analisis: string;
    jawaban: string;
  };
}

export interface KisiKisiRingkas {
  kategori: KategoriSubtes;
  namaLengkap: string;
  jumlahSoalCat: number;
  nabUmum: number;
  skorMaks: number;
  bobot: string;
  tujuanResmi: string;
  daftarSubMateri: string[];
}

export const KISI_KISI_RESMI: KisiKisiRingkas[] = [
  {
    kategori: 'TWK',
    namaLengkap: 'Tes Wawasan Kebangsaan',
    jumlahSoalCat: 30,
    nabUmum: 65,
    skorMaks: 150,
    bobot: 'Benar +5 · Salah/Kosong 0',
    tujuanResmi:
      'Menilai penguasaan pengetahuan dan kemampuan mengimplementasikan nilai nasionalisme, integritas, bela negara, pilar negara, dan bahasa negara.',
    daftarSubMateri: [
      'Nasionalisme (identitas bangsa, sejarah pergerakan, bebas aktif)',
      'Integritas (kejujuran, antikorupsi, netralitas ASN, benturan kepentingan)',
      'Bela Negara (Sishankamrata, UU 23/2019 PSDN, ancaman nirmiliter)',
      'Pilar Negara (Pancasila, UUD 1945 Amandemen I–IV, NKRI, Bhinneka Tunggal Ika)',
      'Bahasa Negara (EYD Edisi V, kalimat efektif, penalaran wacana)',
    ],
  },
  {
    kategori: 'TIU',
    namaLengkap: 'Tes Inteligensi Umum',
    jumlahSoalCat: 35,
    nabUmum: 80,
    skorMaks: 175,
    bobot: 'Benar +5 · Salah/Kosong 0',
    tujuanResmi:
      'Mengukur kemampuan verbal, numerik, dan figural untuk bernalar logis, analitis, kuantitatif, serta mengenali pola spasial.',
    daftarSubMateri: [
      'Verbal: Analogi kata & analogi kalimat paralel',
      'Verbal: Silogisme (Modus Ponens, Tollens, Kuantor, De Morgan)',
      'Verbal: Penalaran Analitis (urutan, jadwal, seleksi bersyarat)',
      'Numerik: Berhitung cepat, aljabar, eksponen, akar',
      'Numerik: Deret angka (2-larik, tingkat dua, Fibonacci)',
      'Numerik: Perbandingan kuantitatif P dan Q',
      'Numerik: Soal cerita HOTS (kecepatan, proyek, statistika, peluang)',
      'Figural: Analogi gambar, ketidaksamaan, dan serial gambar',
    ],
  },
  {
    kategori: 'TKP',
    namaLengkap: 'Tes Karakteristik Pribadi',
    jumlahSoalCat: 45,
    nabUmum: 166,
    skorMaks: 225,
    bobot: 'Skala berjenjang 1–5 (Kosong 0)',
    tujuanResmi:
      'Mengukur penguasaan karakter pelayanan publik, jejaring kerja, sosial budaya, TIK, profesionalisme, dan anti-radikalisme dalam situasi dilema ASN.',
    daftarSubMateri: [
      'Pelayanan Publik (empati, kepastian SOP, inklusivitas)',
      'Jejaring Kerja (kolaborasi lintas unit, kemitraan, mediasi)',
      'Sosial Budaya (adaptasi daerah baru, toleransi, anti-stereotip)',
      'Teknologi Informasi & Komunikasi (SPBE, UU PDP, anti-hoaks)',
      'Profesionalisme (prioritas tenggat, rahasia jabatan, akuntabilitas)',
      'Anti-Radikalisme (deteksi dini intoleransi, moderasi, kesetiaan Pancasila)',
    ],
  },
];

export const MATERI_MODUL_LIST: MateriModul[] = [
  {
    id: 'twk-pilar-uud',
    kategori: 'TWK',
    judul: 'Pilar Negara: UUD 1945 & Checks and Balances',
    ringkasan:
      'Memahami arsitektur kelembagaan pasca-Amandemen I–IV UUD NRI 1945, hak prerogatif Presiden, serta batas kewenangan MK, MA, KY, DPR, dan DPD.',
    kisiKisiResmi: 'PermenPAN-RB No. 6/2024 — Submateri Pilar Negara',
    poinKunci: [
      {
        judul: 'Pasal 1 ayat (2) & (3): Kedaulatan Rakyat & Negara Hukum',
        uraian:
          'MPR bukan lagi lembaga tertinggi negara. Seluruh lembaga negara (Presiden, DPR, DPD, MA, MK, BPK) berkedudukan sejajar dan saling mengawasi sesuai UUD 1945.',
      },
      {
        judul: 'Pasal 14: Grasi, Rehabilitasi vs Amnesti, Abolisi',
        uraian:
          'Grasi dan rehabilitasi (berdimensi putusan pengadilan individual) memperhatikan pertimbangan MA; amnesti dan abolisi (berdimensi politik hukum/massal) memperhatikan pertimbangan DPR.',
      },
      {
        judul: 'Pasal 24A & 24C: Pemisahan Uji Materi MA dan MK',
        uraian:
          'MK menguji Undang-Undang terhadap UUD 1945, sengketa kewenangan lembaga negara, pembubaran parpol, dan sengketa hasil pemilu. MA menguji peraturan di bawah UU (PP, Perpres, Perda) terhadap UU.',
      },
      {
        judul: 'Pasal 37 ayat (5): Klausul Abadi NKRI',
        uraian:
          'Khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan melalui mekanisme amandemen UUD.',
      },
    ],
    contohHots: {
      pertanyaan:
        'Apabila sebuah Peraturan Daerah dinilai bertentangan dengan Undang-Undang tentang Perlindungan Konsumen, lembaga mana yang berwenang membatalkannya?',
      analisis:
        'Perda berada di bawah Undang-Undang dalam hierarki peraturan (UU 12/2011). Sesuai Pasal 24A ayat (1) UUD 1945, uji materiil peraturan di bawah UU terhadap UU adalah kewenangan Mahkamah Agung, bukan Mahkamah Konstitusi.',
      jawaban: 'Mahkamah Agung melalui mekanisme hak uji materiil (judicial review).',
    },
  },
  {
    id: 'twk-integritas-nasionalisme',
    kategori: 'TWK',
    judul: 'Nasionalisme, Integritas & Bela Negara Modern',
    ringkasan:
      'Analisis penerapan nilai kebangsaan dari Budi Utomo 1908, Deklarasi Djuanda 1957, UU Tipikor (Pasal 12B–12C), hingga UU PSDN No. 23/2019.',
    kisiKisiResmi: 'PermenPAN-RB No. 6/2024 — Nasionalisme, Integritas & Bela Negara',
    poinKunci: [
      {
        judul: 'Gratifikasi & Batas Lapor 30 Hari Kerja',
        uraian:
          'Setiap gratifikasi yang berhubungan dengan jabatan dianggap suap (Pasal 12B UU 20/2001). Sifat pidana hapus apabila penerima melapor ke KPK paling lambat 30 hari kerja sejak diterima (Pasal 12C).',
      },
      {
        judul: 'Deklarasi Djuanda 13 Desember 1957',
        uraian:
          'Mengubah konsep laut pemisah (3 mil tiap pulau) menjadi Negara Kepulauan (Archipelagic State) yang diakui UNCLOS 1982, sehingga laut antar-pulau adalah pemersatu kedaulatan.',
      },
      {
        judul: 'Komponen Cadangan (UU No. 23/2019)',
        uraian:
          'Komcad bersifat sukarela (bukan wajib militer permanen) dan hanya dikerahkan melalui mobilisasi Presiden atas persetujuan DPR untuk memperkuat TNI sebagai Komponen Utama.',
      },
      {
        judul: 'Netralitas ASN (UU No. 20/2023)',
        uraian:
          'ASN wajib bebas dari intervensi politik praktis, termasuk dilarang menghadiri deklarasi paslon, berfoto dengan simbol nomor urut, atau menyukai/membagikan materi kampanye di media sosial.',
      },
    ],
    contohHots: {
      pertanyaan:
        'Mengapa panitia pengadaan tetap wajib melakukan deklarasi benturan kepentingan dan menarik diri (recusal) meskipun perusahaan milik kerabatnya menawarkan harga terendah?',
      analisis:
        'Integritas menuntut pencegahan potensi bias persepsi maupun keputusan. Harga terendah di awal tidak menjamin bebas dari penyimpangan spesifikasi atau adendum kontrak di kemudian hari.',
      jawaban: 'Menjaga objektivitas tata kelola serta mencegah konflik kepentingan (conflict of interest).',
    },
  },
  {
    id: 'twk-bahasa-eyd',
    kategori: 'TWK',
    judul: 'Bahasa Negara: EYD V, Kalimat Efektif & Wacana',
    ringkasan:
      'Kaidah ejaan baku EYD Edisi V (Kepmendikbudristek 2022), peluluhan awalan meN-, penulisan partikel pun, tanda koma konjungsi, dan analisis simpulan paragraf.',
    kisiKisiResmi: 'PermenPAN-RB No. 6/2024 — Submateri Bahasa Negara',
    poinKunci: [
      {
        judul: 'Hukum K-P-T-S pada Awalan meN-',
        uraian:
          'Kata dasar berawalan konsonan tunggal k, p, t, s luluh (koordinasi → mengoordinasikan, pesona → memesona, sosialisasi → menyosialisasikan). Gugus konsonan tidak luluh (kritik → mengkritik, proses → memproses).',
      },
      {
        judul: 'Tanda Koma Sebelum Konjungsi Intrakalimat',
        uraian:
          'Wajib memakai koma sebelum kata pertentangan: sedangkan, melainkan, tetapi. Jangan memakai koma sebelum karena, apabila, atau bahwa saat induk kalimat mendahului anak kalimat.',
      },
      {
        judul: 'Penghilangan Pleonasme & Subjek Hilang',
        uraian:
          'Hindari "Dalam rapat itu membahas tentang..." (preposisi "dalam" menghilangkan subjek; "membahas" tidak diikuti "tentang"). Perbaikan: "Rapat itu membahas..."',
      },
      {
        judul: 'Partikel "pun" Padu vs Terpisah',
        uraian:
          'Ditulis serangkai pada konjungsi padu: walaupun, meskipun, adapun, bagaimanapun. Ditulis terpisah pada selain konjungsi: apa pun, siapa pun, mana pun, satu kali pun.',
      },
    ],
    contohHots: {
      pertanyaan:
        'Manakah bentuk baku: "Kementrian menganalisa efektifitas sistim antrian" atau "Kementerian menganalisis efektivitas sistem antrean"?',
      analisis:
        'Bentuk baku KBBI/EYD V: kementerian (kata dasar menteri), analisis (akhiran -is), efektivitas (-vitas), sistem (bukan sistim), dan antrean (berasal dari kata antre).',
      jawaban: 'Kementerian menganalisis efektivitas sistem antrean.',
    },
  },
  {
    id: 'tiu-logika-numerik',
    kategori: 'TIU',
    judul: 'TIU Verbal & Numerik: Logika Formal dan Trik Hitung',
    ringkasan:
      'Kuasai Modus Tollens, Kontraposisi, Hukum De Morgan, Faktorisasi a² − b², Deret 2-larik, dan Perbandingan Berbalik Nilai tanpa membuang waktu.',
    kisiKisiResmi: 'KepmenPAN-RB No. 321/2024 — TIU Verbal & Numerik',
    poinKunci: [
      {
        judul: 'Kontraposisi & Negasi Implikasi',
        uraian:
          'Pernyataan (P → Q) ekuivalen dengan kontraposisinya (~Q → ~P), bukan dengan invers (~P → ~Q). Negasi dari (P → Q) adalah P ∧ ~Q.',
      },
      {
        judul: 'Identitas Selisih Kuadrat & Persentase Simetris',
        uraian:
          'Gunakan a² − b² = (a − b)(a + b) agar tidak menghitung kuadrat besar. Jika harga naik r% lalu turun r%, harga akhir selalu turun sebesar r²/100 % dari harga awal.',
      },
      {
        judul: 'Proyek Pekerja Terhenti (Berbalik Nilai)',
        uraian:
          'Sisa beban kerja = Pekerja awal × (Total hari − Hari sudah berjalan). Pekerja dibutuhkan = Sisa beban ÷ Sisa hari efektif setelah dipotong hari libur/henti.',
      },
      {
        judul: 'Kecukupan Informasi Kuantitatif P vs Q',
        uraian:
          'Waspadai variabel kuadrat (x² = 16 → x = +4 atau −4) dan ketiadaan syarat bilangan positif/bulat. Jika nilai P bisa lebih besar sekaligus lebih kecil dari Q, jawabannya: informasi tidak cukup.',
      },
    ],
    contohHots: {
      pertanyaan:
        'Jika pegawai berprestasi, ia mendapat penghargaan. Budi tidak mendapat penghargaan. Apakah kesimpulan bahwa "Budi tidak berprestasi" sah?',
      analisis:
        'Dengan memisalkan P = berprestasi dan Q = mendapat penghargaan, kita memiliki P → Q dan ~Q. Menurut Modus Tollens, kesimpulan ~P (Budi tidak berprestasi) 100% sah.',
      jawaban: 'Sah secara logika deduktif (Modus Tollens).',
    },
  },
  {
    id: 'tkp-strategi-skor5',
    kategori: 'TKP',
    judul: 'TKP HOTS: Kunci Memilih Opsi Skor 5 di Semua Aspek',
    ringkasan:
      'Membedakan opsi skor 5 vs skor 4 pada skenario dilema ASN agar konsisten menembus nilai ambang batas 166 dan mendongkrak skor kumulatif 200+.',
    kisiKisiResmi: 'KepmenPAN-RB No. 321/2024 — 6 Aspek TKP',
    poinKunci: [
      {
        judul: 'Pelayanan Publik: Proaktif & Solutif Tuntas',
        uraian:
          'Skor 4 biasanya hanya menjelaskan prosedur atau mengarahkan ke meja lain; skor 5 menenangkan warga secara empatik dan langsung membantu menyelesaikan kendalanya sesuai SOP.',
      },
      {
        judul: 'Jejaring Kerja & Sosial Budaya: Inklusif & Kolaboratif',
        uraian:
          'Hindari opsi yang menyalahkan rekan di depan umum atau menghindar diam. Pilih opsi yang memfasilitasi dialog setara, mediasi netral, dan penghargaan keragaman.',
      },
      {
        judul: 'TIK & Profesionalisme: Inovatif + Patuh Keamanan Data',
        uraian:
          'Prioritaskan perlindungan data pribadi warga, pemanfaatan aplikasi resmi SPBE, penyusunan panduan bantu bagi rekan, serta kejujuran mengakui dan memperbaiki kesalahan data.',
      },
      {
        judul: 'Anti-Radikalisme: Dialogis + Pelaporan Berjenjang Resmi',
        uraian:
          'Skor tertinggi memadukan sikap tegas menolak intoleransi/ujaran kebencian, menjaga ketenangan forum, serta menyalurkan bukti ke unit pengawas internal/pejabat pembina—bukan main hakim sendiri.',
      },
    ],
    contohHots: {
      pertanyaan:
        'Mengapa opsi "membantu mengisikan formulir warga lansia lalu mengevaluasi alur sistem" mengalahkan opsi "menjelaskan papan petunjuk dengan sabar"?',
      analisis:
        'Penilaian TKP memberi skor 5 pada aparatur yang menghadirkan solusi konkret langsung di tempat sekaligus berorientasi perbaikan sistem layanan jangka panjang.',
      jawaban: 'Opsi pertama menggabungkan empati langsung dan inisiatif solusi tuntas (Skor 5).',
    },
  },
];
