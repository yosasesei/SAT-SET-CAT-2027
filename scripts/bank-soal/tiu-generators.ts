import type { SoalCPNS } from '../../src/types/cpns';
import { buildSoalObjective, createRng } from './utils';

const SAGE_STROKE = '#E6CB7A';
const SAGE_FILL = '#D4AF37';
const SAGE_MUTED = '#7F9486';
const BG_PANEL = '#16201C';

function uniqueDistractors(ans: number, candidates: number[], suffix = ''): [string, string, string, string] {
  const seen = new Set<number>([ans]);
  const out: number[] = [];
  for (const c of candidates) {
    if (!seen.has(c) && c > 0) {
      seen.add(c);
      out.push(c);
    }
  }
  let delta = 1;
  while (out.length < 4) {
    for (const cand of [ans + delta, ans - delta]) {
      if (out.length < 4 && !seen.has(cand) && cand > 0) {
        seen.add(cand);
        out.push(cand);
      }
    }
    delta++;
  }
  return out.slice(0, 4).map((n) => `${n}${suffix}`) as [string, string, string, string];
}

function svgWrap(inner: string, width = 120, height = 120): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="100%" role="img" aria-label="Diagram Figural TIU">${inner}</svg>`;
}

function polygonPoints(sides: number, cx: number, cy: number, r: number, rotDeg = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = ((rotDeg + (360 / sides) * i) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function renderShapeTile(opts: {
  sides: number;
  rotDeg: number;
  filled: boolean;
  dotPos: number; // 0=top, 1=right, 2=bottom, 3=left, -1=none
  innerLine: 'none' | 'v' | 'h' | 'diag' | 'cross';
  outerRing?: boolean;
}): string {
  const cx = 60;
  const cy = 60;
  const r = 34;
  const fill = opts.filled ? SAGE_FILL : 'none';
  const stroke = opts.filled ? '#F2E2B1' : SAGE_STROKE;
  const dotOffsets = [
    [60, 14],
    [106, 60],
    [60, 106],
    [14, 60],
  ];

  let shape = '';
  if (opts.sides === 0) {
    shape = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" />`;
  } else {
    shape = `<polygon points="${polygonPoints(opts.sides, cx, cy, r, opts.rotDeg)}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round" />`;
  }

  let inner = '';
  const lineColor = opts.filled ? BG_PANEL : SAGE_MUTED;
  if (opts.innerLine === 'v') {
    inner = `<line x1="60" y1="34" x2="60" y2="86" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" />`;
  } else if (opts.innerLine === 'h') {
    inner = `<line x1="34" y1="60" x2="86" y2="60" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" />`;
  } else if (opts.innerLine === 'diag') {
    inner = `<line x1="40" y1="40" x2="80" y2="80" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" />`;
  } else if (opts.innerLine === 'cross') {
    inner = `<line x1="42" y1="42" x2="78" y2="78" stroke="${lineColor}" stroke-width="2.2" /><line x1="78" y1="42" x2="42" y2="78" stroke="${lineColor}" stroke-width="2.2" />`;
  }

  const dot =
    opts.dotPos >= 0
      ? `<circle cx="${dotOffsets[opts.dotPos % 4][0]}" cy="${dotOffsets[opts.dotPos % 4][1]}" r="5.5" fill="${SAGE_STROKE}" />`
      : '';

  const ring = opts.outerRing
    ? `<circle cx="60" cy="60" r="48" fill="none" stroke="${SAGE_MUTED}" stroke-width="1.5" stroke-dasharray="4 3" />`
    : '';

  return svgWrap(
    `<rect x="2" y="2" width="116" height="116" rx="10" fill="${BG_PANEL}" stroke="rgba(164,184,170,0.22)" stroke-width="1.5" />${ring}${shape}${inner}${dot}`
  );
}

// 1. VERBAL: ANALOGI (72 soal)
function generateAnalogi(rng: () => number): SoalCPNS[] {
  const pairs: Array<{
    a: string;
    b: string;
    c: string;
    d: string;
    pengecoh: [string, string, string, string];
    relasi: string;
  }> = [
    { a: 'KONSTITUSI', b: 'NEGARA', c: 'ANGGARAN DASAR', d: 'ORGANISASI', pengecoh: ['PERUSAHAAN : PAJAK', 'UNDANG-UNDANG : HAKIM', 'PEMILU : PARLEMEN', 'DEKRET : PRESIDEN'], relasi: 'Aturan dasar tertinggi yang menjadi pedoman berdirinya entitas.' },
    { a: 'INFLASI', b: 'DAYA BELI', c: 'KORUPSI', d: 'KEPERCAYAAN PUBLIK', pengecoh: ['PAJAK : PENDAPATAN', 'SUBSIDI : EKSPOR', 'INVESTASI : SAHAM', 'DEFLASI : HARGA'], relasi: 'Hubungan sebab-akibat negatif (meningkatnya A menurunkan B).' },
    { a: 'STETOSKOP', b: 'DOKTER', c: 'PALU SIDANG', d: 'HAKIM', pengecoh: ['PENJARA : JAKSA', 'PASAL : PENGACARA', 'BORGOL : TERSANGKA', 'KUHP : POLISI'], relasi: 'Instrumen khas yang digunakan oleh profesi.' },
    { a: 'EPILOG', b: 'DRAMA', c: 'KESIMPULAN', d: 'KARYA ILMIAH', pengecoh: ['PROLOG : NOVEL', 'INDEKS : KAMUS', 'PREAMBULE : PIDATO', 'DAFTAR PUSTAKA : BAB'], relasi: 'Bagian penutup yang merangkum keseluruhan isi.' },
    { a: 'ANTIBIOTIK', b: 'BAKTERI', c: 'PESTISIDA', d: 'HAMA', pengecoh: ['VAKSIN : IMUNITAS', 'VITAMIN : PENYAKIT', 'PUPUK : TANAH', 'ANALGESIK : OBAT'], relasi: 'Zat atau sarana untuk membasmi/mengendalikan organisme pengganggu.' },
    { a: 'OMBAK', b: 'ABRASI', c: 'ANGIN', d: 'DEFLASI GEOLOGIS', pengecoh: ['HUJAN : IRIGASI', 'GEMPA : VULKANISME', 'SUNGAI : REBOISASI', 'BADAI : KONDENSASI'], relasi: 'Agen alamiah dan proses pengikisan yang ditimbulkannya.' },
    { a: 'SEISMOGRAF', b: 'GEMPA BUMI', c: 'ANEMOMETER', d: 'KECEPATAN ANGIN', pengecoh: ['TERMOMETER : TEKANAN', 'BAROMETER : SUHU', 'HIGROMETER : CURAH HUJAN', 'ALTIMETER : KEDALAMAN'], relasi: 'Alat ukur dan besaran fisis yang diukurnya.' },
    { a: 'DEMOKRASI', b: 'KEDAULATAN RAKYAT', c: 'TEOKRASI', d: 'OTORITAS AGAMA', pengecoh: ['MONARKI : PARLEMEN', 'OLIGARKI : MILITER', 'ANARKI : KONSTITUSI', 'FEDERAL : PROVINSI'], relasi: 'Sistem pemerintahan dan sumber legitimasi kekuasaannya.' },
    { a: 'HIPOTESIS', b: 'EKSPERIMEN', c: 'DAKWAAN', d: 'PEMBUKTIAN SIDANG', pengecoh: ['TEORI : ASUMSI', 'VONIS : BANDING', 'PENYIDIKAN : PENANGKAPAN', 'OPINI : REFERENDUM'], relasi: 'Dugaan awal yang harus diuji kebenarannya melalui proses formal.' },
    { a: 'KATALIS', b: 'REAKSI KIMIA', c: 'MEDIATOR', d: 'SENGKETA', pengecoh: ['DOKTER : RESEP', 'AUDITOR : PAJAK', 'KURIR : PAKET', 'NOTARIS : AKTA'], relasi: 'Pihak/zat perantara yang mempercepat penyelesaian tanpa larut dalam konflik/reaksi.' },
    { a: 'FOTOSINTESIS', b: 'KLOROFIL', c: 'RESPIRASI SEL', d: 'MITOKONDRIA', pengecoh: ['PENCERNAAN : ENZIM LAMBUNG', 'PEREDARAN : PARU-PARU', 'EKSKRESI : NEURON', 'TRANSPIRASI : AKAR'], relasi: 'Proses biologis utama dan organel/pigmen tempat berlangsungnya.' },
    { a: 'KARTU KUNING', b: 'PERINGATAN', c: 'SOMASI', d: 'TEGURAN HUKUM', pengecoh: ['VONIS : HUKUMAN', 'GRATIFIKASI : HADIAH', 'BANDING : PENGADILAN', 'SURAT IZIN : PELANGGARAN'], relasi: 'Sanksi atau teguran administratif/hukum sebelum tindakan lebih berat.' },
    { a: 'ARSIPARIS', b: 'DOKUMEN', c: 'PUSTAKAWAN', d: 'KOLEKSI BUKU', pengecoh: ['KURATOR : LELANG', 'KARTUGRAFER : KOMPAS', 'AUDITOR : KEUANGAN', 'AKTUARIS : PAJAK'], relasi: 'Profesi pengelola dan objek yang diklasifikasi/dirawat.' },
    { a: 'DISIPLIN', b: 'KETERATURAN', c: 'TRANSPARANSI', d: 'AKUNTABILITAS', pengecoh: ['KEBEBASAN : ANARKI', 'OTORITAS : KEPATUHAN', 'BIROKRASI : LAMBAT', 'EFISIENSI : PEMBOROSAN'], relasi: 'Sikap atau prinsip kerja yang menghasilkan tata kelola positif.' },
    { a: 'GURUN', b: 'OASE', c: 'KRISIS', d: 'SOLUSI', pengecoh: ['LAUT : PALUNG', 'HUTAN : SAVANA', 'GUNUNG : KAWAH', 'BADAI : TOPAN'], relasi: 'Kondisi sulit/gersang dan titik harapan di tengahnya.' },
    { a: 'SENAT', b: 'UNIVERSITAS', c: 'DEWAN PERWAKILAN', d: 'NEGARA', pengecoh: ['KABINET : PARPOL', 'DIREKSI : KARYAWAN', 'KOMISARIS : KOPERASI', 'MAHKAMAH : KEJAKSAAN'], relasi: 'Badan legislatif/normatif dalam institusi terkait.' },
    { a: 'VAKSINASI', b: 'KEKEBALAN', c: 'LITERASI DIGITAL', d: 'KETAHANAN INFORMASI', pengecoh: ['SENSOR : KETERBUKAAN', 'DISINFORMASI : OPINI', 'ENKRIPSI : KEBOCORAN', 'REGULASI : MONOPOLI'], relasi: 'Upaya preventif untuk membangun daya tahan sistem.' },
    { a: 'AMANDEMEN', b: 'PASAL', c: 'REVISI', d: 'NASKAH', pengecoh: ['PENERBITAN : BUKU', 'KOREKSI : PENALTI', 'DISERTASI : BAB', 'RINGKASAN : KUTIPAN'], relasi: 'Tindakan penyempurnaan/perubahan dan objek tulisnya.' },
    { a: 'OMBUDSMAN', b: 'MALADMINISTRASI', c: 'BPK', d: 'KERUGIAN KEUANGAN NEGARA', pengecoh: ['KPK : PERDATA', 'MK : PIDANA UMUM', 'KY : RANCANGAN UU', 'MA : ANGGARAN DAERAH'], relasi: 'Lembaga pengawas independen dan fokus objek pemeriksaannya.' },
    { a: 'PREVENTIF', b: 'PENCEGAHAN', c: 'REPRESIF', d: 'PENINDAKAN', pengecoh: ['KURATIF : PEMANTAUAN', 'EDUKATIF : PENGHUKUMAN', 'PERSUASIF : PEMAKSAAN', 'NORMATIF : PELANGGARAN'], relasi: 'Istilah pendekatan kebijakan dan padanan makna tepatnya.' },
    { a: 'KRONOLOGIS', b: 'WAKTU', c: 'SPASIAL', d: 'RUANG', pengecoh: ['KAUSAL : AKIBAT', 'TEMATIK : DATA', 'ALFABETIS : ANGKA', 'HIERARKIS : JUMLAH'], relasi: 'Pola pengurutan dan dimensi dasar yang menjadi acuannya.' },
    { a: 'MONOPOLI', b: 'PERSAINGAN', c: 'DOGMATISME', d: 'KRITIK', pengecoh: ['DEMOKRASI : PEMILU', 'KOLABORASI : TIM', 'INOVASI : RISET', 'TOLERANSI : KERAGAMAN'], relasi: 'Kondisi/sikap yang meniadakan atau membatasi pasangannya.' },
    { a: 'AKUNTAN', b: 'NERACA', c: 'KARTOGRAFER', d: 'PETA', pengecoh: ['ARSITEK : SEMEN', 'INSINYUR : TAMBANG', 'EKONOM : INFLASI', 'METEOROLOG : AWAN'], relasi: 'Profesi ahli dan produk representasi teknis yang disusunnya.' },
    { a: 'EMPATI', b: 'KONFLIK SOSIAL', c: 'DIPLOMASI', d: 'KETEGANGAN ANTARNEGARA', pengecoh: ['APATIS : PARTISIPASI', 'SANKSI : INTEGRITAS', 'PROPAGANDA : PERDAMAIAN', 'ISOLASI : PERDAGANGAN'], relasi: 'Pendekatan lunak untuk meredam eskalasi masalah.' },
  ];

  const sentenceAnalogies: Array<{
    pertanyaan: string;
    benar: string;
    pengecoh: [string, string, string, string];
    pembahasan: string;
  }> = [
    {
      pertanyaan: 'Kalimat "Arsitek merancang maket sebelum membangun gedung" memiliki pola hubungan yang setara dengan kalimat ....',
      benar: 'Peneliti menyusun proposal sebelum melaksanakan eksperimen lapangan',
      pengecoh: [
        'Hakim menjatuhkan vonis setelah mendengar tuntutan jaksa',
        'Petani memanen padi setelah musim hujan berakhir',
        'Dokter meresepkan obat karena pasien mengalami demam tinggi',
        'Pustakawan menata buku berdasarkan nomor klasifikasi desimal',
      ],
      pembahasan: 'Hubungan pada kalimat asal adalah [Pelaku] menyusun [rancangan/model awal] sebelum [eksekusi nyata]. Pola tersebut setara dengan peneliti menyusun proposal sebelum eksperimen.',
    },
    {
      pertanyaan: 'Kalimat "Kekeringan panjang menyebabkan gagal panen dan lonjakan harga pangan" sejajar dengan pola ....',
      benar: 'Pemadaman listrik berkepanjangan mengakibatkan terhentinya produksi dan kerugian industri',
      pengecoh: [
        'Hujan deras turun sepanjang malam meskipun prakiraan cuaca cerah',
        'Pemerintah membangun bendungan untuk mengairi lahan pertanian warga',
        'Nelayan melaut pada dini hari agar memperoleh tangkapan lebih segar',
        'Kenaikan upah minimum diumumkan setelah rapat dewan pengupahan selesai',
      ],
      pembahasan: 'Struktur kausalitas berantai: [Gangguan A] menyebabkan [Dampak langsung B] dan [Dampak turunan C].',
    },
    {
      pertanyaan: 'Kalimat "Tanpa koordinasi lintas instansi, penanganan bencana tidak akan berjalan efektif" memiliki hubungan logis setara dengan ....',
      benar: 'Tanpa verifikasi data yang akurat, penyaluran bantuan sosial berisiko salah sasaran',
      pengecoh: [
        'Dengan anggaran besar, proyek infrastruktur dapat diselesaikan lebih cepat',
        'Semua relawan wajib mengikuti pelatihan dasar sebelum diterjunkan',
        'Bantuan logistik dikirim melalui jalur udara karena akses darat terputus',
        'Setiap daerah memiliki peta kerawanan bencana yang diperbarui berkala',
      ],
      pembahasan: 'Keduanya memakai pola syarat perlu negatif: Tanpa [syarat kunci], [tujuan kebijakan] gagal atau berisiko meleset.',
    },
    {
      pertanyaan: 'Kalimat "Semakin tinggi literasi masyarakat terhadap regulasi, semakin kecil peluang terjadinya maladministrasi" berpadanan dengan ....',
      benar: 'Semakin ketat pengawasan internal lembaga, semakin rendah potensi penyimpangan anggaran',
      pengecoh: [
        'Semakin banyak warga melapor, semakin sibuk petugas loket pelayanan',
        'Apabila sistem digital diterapkan, seluruh arsip lama harus dimusnahkan',
        'Petugas pelayanan publik bekerja sesuai jam operasional yang ditetapkan',
        'Pelayanan terpadu satu pintu dibuka untuk memangkas rantai birokrasi',
      ],
      pembahasan: 'Keduanya menyatakan korelasi berbanding terbalik antara penguatan kontrol/literasi dan penurunan pelanggaran.',
    },
    {
      pertanyaan: 'Kalimat "Padi yang kian berisi kian merunduk, sebagaimana ilmuwan sejati yang makin rendah hati" memiliki hubungan analogi yang sama dengan ....',
      benar: 'Akar yang menghujam dalam menopang pohon kokoh, sebagaimana integritas menjaga martabat pemimpin',
      pengecoh: [
        'Air mengalir dari hulu ke hilir mengikuti kemiringan lembah sungai',
        'Bunga mekar pada pagi hari saat sinar matahari mulai hangat',
        'Kapas dan sutra dipintal menjadi benang sebelum ditenun menjadi kain',
        'Lampu mercusuar memancarkan cahaya agar kapal tidak menabrak karang',
      ],
      pembahasan: 'Keduanya membandingkan fenomena alam sebagai metafora sifat luhur manusia (kerendahan hati dan integritas).',
    },
    {
      pertanyaan: 'Kalimat "Sanksi etik diberikan untuk memulihkan marwah profesi, bukan sekadar menghukum individu" sejalan dengan ....',
      benar: 'Audit kinerja dilakukan untuk memperbaiki tata kelola organisasi, bukan mencari kesalahan pegawai',
      pengecoh: [
        'Pegawai yang melanggar disiplin dikenai pemotongan tunjangan kinerja',
        'Evaluasi tahunan dilaksanakan serentak di seluruh unit kerja kementerian',
        'Laporan keuangan disusun berdasarkan standar akuntansi pemerintahan',
        'Rapat koordinasi membahas rencana strategis lima tahun ke depan',
      ],
      pembahasan: 'Keduanya memakai pola koreksi tujuan substantif ("untuk X, bukan sekadar Y").',
    },
  ];

  const contexts = [
    'dalam konteks tata kelola pemerintahan modern',
    'dalam penalaran verbal standar SKD',
    'berdasarkan kedekatan fungsi dan relasi logisnya',
  ];

  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-ANL-${String(i + 1).padStart(3, '0')}`;
    if (i < 24) {
      const p = pairs[i];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Analogi',
          topik: 'Padanan Hubungan Kata',
          pertanyaan: `${p.a} : ${p.b} = ... : ... (${contexts[0]})`,
          benar: `${p.c} : ${p.d}`,
          pengecoh: p.pengecoh,
          pembahasan: `Hubungan antara ${p.a} dan ${p.b}: ${p.relasi} Pasangan yang memiliki hubungan identik dan urutan sejajar adalah ${p.c} : ${p.d}.`,
          rng,
        })
      );
    } else if (i < 48) {
      const p = pairs[i - 24];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Analogi',
          topik: 'Analogi Terbalik & Kontekstual',
          pertanyaan: `Hubungan antara ${p.b} dan ${p.a} ${contexts[1]} setara dengan pasangan ....`,
          benar: `${p.d} : ${p.c}`,
          pengecoh: p.pengecoh.map((x) => {
            const parts = x.split(' : ');
            return `${parts[1]} : ${parts[0]}`;
          }) as [string, string, string, string],
          pembahasan: `Perhatikan urutan dibalik (${p.b} terlebih dahulu lalu ${p.a}). ${p.relasi} Maka padanan dengan urutan sejajar adalah ${p.d} : ${p.c}.`,
          rng,
        })
      );
    } else {
      const idx = i - 48;
      const base = sentenceAnalogies[idx % sentenceAnalogies.length];
      const variant = Math.floor(idx / sentenceAnalogies.length);
      const prefix =
        variant === 0
          ? ''
          : variant === 1
          ? 'Cermati struktur makna berikut. '
          : variant === 2
          ? 'Tentukan padanan relasi antarklausa yang paling tepat. '
          : 'Berdasarkan penalaran verbal HOTS, ';
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Analogi',
          topik: 'Analogi Kalimat HOTS',
          pertanyaan: `${prefix}${base.pertanyaan}`,
          benar: base.benar,
          pengecoh: base.pengecoh,
          pembahasan: base.pembahasan,
          rng,
        })
      );
    }
  }
  return list;
}

// 2. VERBAL: SILOGISME (72 soal)
function generateSilogisme(rng: () => number): SoalCPNS[] {
  const subjects = [
    ['ASN', 'mengikuti diklat kepemimpinan', 'lulus asesmen kompetensi'],
    ['peserta SKD', 'memenuhi nilai ambang batas', 'berhak mengikuti SKB'],
    ['dokumen pengadaan', 'memiliki bukti dukung sah', 'lolos audit inspektorat'],
    ['inovasi layanan publik', 'teruji di proyek percontohan', 'diterapkan secara nasional'],
    ['pegawai berintegritas', 'menolak segala bentuk gratifikasi', 'menjaga kepercayaan masyarakat'],
    ['unit pelayanan terpadu', 'menerapkan standar ISO', 'memperoleh predikat zona integritas'],
    ['rancangan peraturan', 'melewati uji publik', 'disahkan menjadi kebijakan'],
    ['peneliti kebijakan', 'menggunakan data empiris mutakhir', 'menghasilkan rekomendasi akurat'],
    ['pelamar formasi khusus', 'mengunggah ijazah terakreditasi', 'dinyatakan memenuhi syarat administrasi'],
    ['pengelola anggaran', 'menyusun laporan tepat waktu', 'terhindar dari temuan BPK'],
    ['aparatur daerah', 'menguasai teknologi SPBE', 'mempercepat pelayanan warga'],
    ['anggota tim investigasi', 'mematuhi kode etik kerahasiaan', 'dipercaya menangani kasus strategis'],
  ];

  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-SIL-${String(i + 1).padStart(3, '0')}`;
    const [subj, p, q] = subjects[i % subjects.length];
    const mode = i % 6;

    const cycle = Math.floor(i / 12);
    const instansiList = ['Kementerian A', 'Pemda B', 'Badan C', 'Lembaga D', 'Direktorat E', 'Unit Kerja F'];
    const instansi = instansiList[cycle % instansiList.length];
    const namaSet = ['Raka', 'Dina', 'Bima', 'Sari', 'Taufik', 'Laras', 'Fikri', 'Nadia', 'Bagas', 'Wulan', 'Hendra', 'Maya'];
    const nama = namaSet[(i + cycle * 3) % namaSet.length];

    if (mode === 0) {
      // Modus Tollens
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Silogisme',
          topik: 'Modus Tollens',
          pertanyaan: `[${instansi}] Jika seorang ${subj} ${p}, maka ia ${q}. Diketahui bahwa ${nama}, seorang ${subj}, ternyata tidak ${q}. Kesimpulan yang paling sah adalah ....`,
          benar: `${nama} tidak ${p}.`,
          pengecoh: [
            `${nama} tetap ${p}, tetapi terlambat.`,
            `Sebagian ${subj} yang tidak ${q} tetap ${p}.`,
            `${nama} pasti bukan seorang ${subj}.`,
            `Tidak dapat ditarik kesimpulan mengenai ${nama}.`,
          ],
          pembahasan: `Premis 1: P → Q (${p} → ${q}). Premis 2: ~Q (tidak ${q}). Berdasarkan kaidah Modus Tollens, kesimpulan sah adalah ~P (${nama} tidak ${p}).`,
          rng,
        })
      );
    } else if (mode === 1) {
      // Silogisme Hipotetis + Kontraposisi
      const reward = ['apresiasi kinerja', 'sertifikat kompetensi', 'rekomendasi promosi', 'tunjangan prestasi', 'penghargaan tahunan', 'prioritas penugasan'][cycle % 6];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Silogisme',
          topik: 'Silogisme Hipotetis & Kontraposisi',
          pertanyaan: `[${instansi}] Semua ${subj} yang ${p} pasti ${q}. Setiap pihak yang ${q} akan mendapat ${reward}. Kesimpulan yang ekuivalen dengan kedua premis tersebut adalah ....`,
          benar: `Siapa pun yang tidak mendapat ${reward}, bukan merupakan ${subj} yang ${p}.`,
          pengecoh: [
            `Setiap pihak yang mendapat ${reward} pasti seorang ${subj} yang ${p}.`,
            `Sebagian ${subj} yang ${p} tidak mendapat ${reward}.`,
            `Semua pihak yang tidak ${p} tidak akan mendapat ${reward}.`,
            `Jika seseorang bukan ${subj}, maka ia tidak mungkin ${q}.`,
          ],
          pembahasan: `Dari rantai implikasi P → Q → R diperoleh P → R. Kontraposisi yang sah dan ekuivalen secara logika dari P → R adalah ~R → ~P.`,
          rng,
        })
      );
    } else if (mode === 2) {
      // Kuantor Universal + Partikular
      const forum = ['rapat pagi ini', 'forum evaluasi triwulan', 'bimbingan teknis', 'lokakarya nasional', 'sidang tim kerja', 'konsinyering kebijakan'][cycle % 6];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Silogisme',
          topik: 'Penalaran Kuantor',
          pertanyaan: `Semua ${subj} di ${instansi} wajib ${p}. Sebagian peserta ${forum} adalah ${subj} di ${instansi}. Simpulan yang tepat adalah ....`,
          benar: `Sebagian peserta ${forum} wajib ${p}.`,
          pengecoh: [
            `Semua peserta ${forum} wajib ${p}.`,
            `Semua yang wajib ${p} adalah peserta ${forum}.`,
            `Sebagian ${subj} di ${instansi} tidak wajib ${p}.`,
            `Peserta ${forum} yang bukan ${subj} ${instansi} pasti tidak ${p}.`,
          ],
          pembahasan: `Silogisme kategoris Darii (Semua M adalah P; Sebagian S adalah M ⇒ Sebagian S adalah P). Kata "sebagian" mencakup minimal satu hingga seluruh anggota irisan.`,
          rng,
        })
      );
    } else if (mode === 3) {
      // Negasi Implikasi ~(P -> Q) === P ^ ~Q
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Silogisme',
          topik: 'Negasi Pernyataan Implikatif',
          pertanyaan: `[${instansi}] Ingkaran yang tepat dari pernyataan: "Jika ${subj} ${p}, maka ia akan ${q}" adalah ....`,
          benar: `${subj[0].toUpperCase() + subj.slice(1)} ${p}, tetapi ia tidak ${q}.`,
          pengecoh: [
            `Jika ${subj} tidak ${p}, maka ia tidak akan ${q}.`,
            `Jika ${subj} tidak ${q}, maka ia tidak ${p}.`,
            `${subj[0].toUpperCase() + subj.slice(1)} tidak ${p} atau ia ${q}.`,
            `${subj[0].toUpperCase() + subj.slice(1)} tidak ${p} dan ia tidak ${q}.`,
          ],
          pembahasan: `Secara logika proposisional, negasi dari implikasi (P → Q) adalah P ∧ ~Q ("P terjadi, tetapi Q tidak terjadi").`,
          rng,
        })
      );
    } else if (mode === 4) {
      // Silogisme Disjungtif + Implikasi
      const opsiAlt = ['mengikuti pembinaan intensif', 'menjalani penugasan khusus daerah', 'mengulang evaluasi semester berikutnya'][i % 3];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Silogisme',
          topik: 'Silogisme Disjungtif',
          pertanyaan: `[${instansi}] Setiap ${subj} harus ${p} atau ${opsiAlt}. Jika seorang ${subj} ${p}, maka ia ${q}. Ternyata ${nama}, seorang ${subj}, tidak ${q}. Kesimpulan yang sah adalah ....`,
          benar: `${nama} harus ${opsiAlt}.`,
          pengecoh: [
            `${nama} tetap ${p} meskipun tidak ${q}.`,
            `${nama} tidak ${p} dan tidak ${opsiAlt}.`,
            `Jika ${nama} ${opsiAlt}, maka ia pasti ${q}.`,
            `Sebagian ${subj} memilih kedua opsi secara bersamaan.`,
          ],
          pembahasan: `Dari ~Q dan (P → Q) diperoleh ~P (Modus Tollens). Dengan disjungsi (P ∨ R) dan ~P, berdasarkan Silogisme Disjungtif disimpulkan R (${nama} harus ${opsiAlt}).`,
          rng,
        })
      );
    } else {
      // Ekuivalensi De Morgan
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Silogisme',
          topik: 'Hukum De Morgan & Ekuivalensi',
          pertanyaan: `[${instansi}] Pernyataan "Tidak benar bahwa ${subj} boleh mengabaikan etika atau lalai dalam ${p}" setara secara logika dengan ....`,
          benar: `${subj[0].toUpperCase() + subj.slice(1)} tidak boleh mengabaikan etika dan tidak boleh lalai dalam ${p}.`,
          pengecoh: [
            `${subj[0].toUpperCase() + subj.slice(1)} tidak boleh mengabaikan etika atau tidak boleh lalai dalam ${p}.`,
            `Jika ${subj} menjaga etika, maka ia pasti lalai dalam ${p}.`,
            `${subj[0].toUpperCase() + subj.slice(1)} boleh memilih antara menjaga etika atau ${p}.`,
            `Sebagian ${subj} dapat mengabaikan etika asalkan tetap ${p}.`,
          ],
          pembahasan: `Berdasarkan Hukum De Morgan, negasi disjungsi ~(A ∨ B) ekuivalen dengan konjungsi kedua negasinya: ~A ∧ ~B.`,
          rng,
        })
      );
    }
  }
  return list;
}

// 3. VERBAL: ANALITIS (72 soal) — verified via permutation solver!
function generateAnalitis(rng: () => number): SoalCPNS[] {
  const nameSets = [
    ['Andi', 'Budi', 'Citra', 'Dewi', 'Eka'],
    ['Fajar', 'Gita', 'Hadi', 'Intan', 'Joko'],
    ['Kiki', 'Lina', 'Made', 'Nadia', 'Oki'],
    ['Putra', 'Qori', 'Rama', 'Sinta', 'Tio'],
  ];

  function permutations<T>(arr: T[]): T[][] {
    if (arr.length <= 1) return [arr];
    const res: T[][] = [];
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const p of permutations(rest)) {
        res.push([arr[i], ...p]);
      }
    }
    return res;
  }

  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-ANA-${String(i + 1).padStart(3, '0')}`;
    const names = nameSets[i % nameSets.length];
    const [A, B, C, D, E] = names;
    const scenarioType = i % 3;

    if (scenarioType === 0) {
      // Linear ranking 1..5 with unique solution verified by permutation solver
      // Target order variations based on i
      const perms = permutations(names);
      const targetIdx = (i * 17 + 5) % perms.length;
      const target = perms[targetIdx];
      // Build constraints satisfied uniquely or determine invariant answer!
      // Construct strong constraints directly from target order:
      // target[0] before target[1], target[1] immediately before target[2], target[3] after target[2], target[4] last, etc.
      const [p1, p2, p3, p4, p5] = target;
      const validOrders = perms.filter((ord) => {
        const pos = (x: string) => ord.indexOf(x);
        return (
          pos(p1) < pos(p2) &&
          pos(p2) + 1 === pos(p3) &&
          pos(p3) < pos(p4) &&
          pos(p4) < pos(p5) &&
          pos(p1) === 0
        );
      });
      // Since p1===0, p2 < p3 (adjacent), p3 < p4 < p5, let's ensure unique order!
      // Actually p1=0, and p2, p3, p4, p5 are strictly ordered: only 1 permutation!
      const askRank = i % 2 === 0 ? 3 : 4; // 1-indexed: ke-3 or ke-4
      const domainDesc =
        i % 4 === 0
          ? 'skor presentasi inovasi dari yang tertinggi (urutan 1) hingga terendah (urutan 5)'
          : 'giliran wawancara kerja dari yang paling awal (urutan 1) hingga paling akhir (urutan 5)';
      const pert = `Lima kandidat (${names.join(', ')}) dinilai dalam ${domainDesc} dengan ketentuan: (1) ${p1} berada pada urutan ke-1; (2) ${p3} tepat satu tingkat setelah ${p2}; (3) ${p4} berada setelah ${p3}, tetapi sebelum ${p5}; (4) ${p2} berada setelah ${p1}. Siapakah yang menempati urutan ke-${askRank}?`;
      const ans = validOrders[0][askRank - 1];
      const others = names.filter((n) => n !== ans) as [string, string, string, string];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Analitis',
          topik: 'Pemeringkatan & Urutan Linier',
          pertanyaan: pert,
          benar: ans,
          pengecoh: others,
          pembahasan: `Susunan tunggal yang memenuhi seluruh syarat dari urutan 1 sampai 5 adalah: ${validOrders[0].join(' → ')}. Jadi urutan ke-${askRank} adalah ${ans}.`,
          rng,
        })
      );
    } else if (scenarioType === 1) {
      // Shift scheduling Mon-Fri (Senin-Jumat)
      const hari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
      const perms = permutations(names);
      const t = perms[(i * 23 + 11) % perms.length];
      const [d0, d1, d2, d3, d4] = t;
      // Constraints:
      // 1. d1 bertugas tepat sehari setelah d0.
      // 2. d3 tidak bertugas pada Senin atau Jumat, dan bertugas sebelum d4.
      // 3. d2 bertugas pada Rabu.
      // 4. d4 bertugas pada hari terakhir (Jumat).
      const valid = perms.filter((ord) => {
        const idx = (x: string) => ord.indexOf(x);
        return (
          idx(d2) === 2 &&
          idx(d4) === 4 &&
          idx(d1) === idx(d0) + 1 &&
          idx(d3) > 0 &&
          idx(d3) < 4
        );
      });
      // Because d2 is at 2 (Rabu) and d4 is at 4 (Jumat), d1=d0+1 forces (d0,d1) to be (0,1), leaving d3 at 3 (Kamis)! Unique!
      const askDayIdx = i % 2 === 0 ? 1 : 3;
      const ans = valid[0][askDayIdx];
      const others = names.filter((n) => n !== ans) as [string, string, string, string];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Verbal: Analitis',
          topik: 'Penjadwalan Bersyarat',
          pertanyaan: `Lima staf (${names.join(', ')}) dijadwalkan piket layanan pengaduan masing-masing satu hari dari Senin hingga Jumat: (1) ${d2} bertugas pada hari Rabu; (2) ${d4} bertugas pada hari Jumat; (3) ${d1} selalu bertugas tepat satu hari setelah ${d0}; (4) ${d3} tidak bertugas pada hari Senin. Siapakah yang bertugas pada hari ${hari[askDayIdx]}?`,
          benar: ans,
          pengecoh: others,
          pembahasan: `Karena ${d2} di Rabu dan ${d4} di Jumat, pasangan berurutan (${d0}–${d1}) hanya bisa mengisi Senin–Selasa. Tersisa hari Kamis untuk ${d3}. Urutan lengkap Senin–Jumat: ${valid[0].join(', ')}. Hari ${hari[askDayIdx]} dijadwalkan untuk ${ans}.`,
          rng,
        })
      );
    } else {
      const perms = permutations(names);
      const [pA, pB, pC, pD, pE] = perms[(i * 19 + 3) % perms.length];
      if (i % 2 === 0) {
        const timLabel = ['Tim Audit', 'Tim Evaluasi', 'Tim Digitalisasi', 'Tim Reformasi', 'Tim Pengawas', 'Tim Riset'][Math.floor(i / 6) % 6];
        list.push(
          buildSoalObjective({
            id,
            kategori: 'TIU',
            subMateri: 'Verbal: Analitis',
            topik: 'Seleksi Tim Bersyarat',
            pertanyaan: `Untuk membentuk ${timLabel} beranggotakan 3 orang dari lima kandidat (${names.join(', ')}): Jika ${pA} dipilih, maka ${pB} tidak boleh dipilih. ${pC} hanya bersedia masuk tim apabila ${pD} juga terpilih. ${pE} dan ${pA} tidak pernah ditempatkan dalam tim yang sama. Jika ${pA} dan ${pD} terpilih, siapakah anggota ketiga yang PASTI melengkapi tim tersebut?`,
            benar: pC,
            pengecoh: [pB, pE, `Bisa ${pB} atau ${pE}`, `Tidak ada kombinasi yang memenuhi`],
            pembahasan: `${pA} terpilih ⇒ ${pB} dan ${pE} gugur. Tersisa ${pC} dan ${pD}. Karena ${pD} terpilih, syarat ${pC} terpenuhi. Jadi anggota ke-3 pasti ${pC}.`,
            rng,
          })
        );
      } else {
        // Clean unique circular/table constraint: 5 chairs 1..5 in a row facing north
        const perms = permutations(names);
        const pick = perms[(i * 31 + 7) % perms.length];
        const [x1, x2, x3, x4, x5] = pick;
        // Fix x3 in center (kursi 3), x1 at ujung kiri (kursi 1), x5 right of x3, x2 adjacent to x1 -> x1,x2,x3,x4,x5 or x1,x2,x3,x5,x4 -> add x4 before x5
        list.push(
          buildSoalObjective({
            id,
            kategori: 'TIU',
            subMateri: 'Verbal: Analitis',
            topik: 'Posisi Duduk Berderet',
            pertanyaan: `Lima pejabat (${names.join(', ')}) duduk sejajar di kursi bernomor 1 sampai 5 dari kiri ke kanan saat rapat: (1) ${x3} duduk di kursi tengah (nomor 3); (2) ${x1} duduk di kursi ujung kiri (nomor 1); (3) ${x2} duduk tepat di sebelah ${x1}; (4) ${x4} duduk di sebelah kiri ${x5}. Siapakah yang duduk di kursi nomor 5?`,
            benar: x5,
            pengecoh: [x1, x2, x3, x4],
            pembahasan: `Kursi 1 = ${x1}, kursi 3 = ${x3}. Karena ${x2} tepat di sebelah ${x1}, maka kursi 2 = ${x2}. Tersisa kursi 4 dan 5; karena ${x4} di kiri ${x5}, maka kursi 4 = ${x4} dan kursi 5 = ${x5}.`,
            rng,
          })
        );
      }
    }
  }
  return list;
}

// 4. NUMERIK: BERHITUNG CEPAT (72 soal)
function generateBerhitung(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-NUM-${String(i + 1).padStart(3, '0')}`;
    const type = i % 4;

    const stepIdx = Math.floor(i / 4);
    if (type === 0) {
      // Difference of squares: (a^2 - b^2) / (a - b) or a^2 - b^2 + c
      const b = 120 + i * 3;
      const d = 15 + (i % 9) * 2;
      const a = b + d;
      const k = 25 + (i % 7) * 5;
      const ans = a + b + k;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Berhitung Cepat',
          topik: 'Faktorisasi Selisih Kuadrat',
          pertanyaan: `Nilai dari (${a}² − ${b}²) / ${d} + ${k} adalah ....`,
          benar: `${ans}`,
          pengecoh: uniqueDistractors(ans, [ans - 10, ans + 10, ans + d, a - b + k]),
          pembahasan: `Gunakan identitas a² − b² = (a − b)(a + b). Karena ${a} − ${b} = ${d}, maka (${a}² − ${b}²) / ${d} = ${a} + ${b} = ${a + b}. Ditambah ${k} menghasilkan ${ans}.`,
          rng,
        })
      );
    } else if (type === 1) {
      // Percentage of fraction: p% dari (m/n × base)
      const bases = [360, 480, 600, 720, 840, 960];
      const base = bases[stepIdx % bases.length];
      const pctList = [15, 20, 25, 30, 35, 40];
      const pct = pctList[Math.floor(stepIdx / 3) % pctList.length];
      const num = 3 + (stepIdx % 3);
      const den = 6;
      const subVal = (num * base) / den;
      const ans = (pct * subVal) / 100;
      const extra = 12 + stepIdx * 4;
      const finalAns = ans + extra;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Berhitung Cepat',
          topik: 'Persentase & Pecahan',
          pertanyaan: `Hasil dari ${pct}% × (${num}/${den} × ${base}) + ${extra} adalah ....`,
          benar: `${finalAns}`,
          pengecoh: uniqueDistractors(finalAns, [finalAns + 12, finalAns - 8, ans, finalAns + 24]),
          pembahasan: `Hitung (${num}/${den} × ${base}) = ${subVal}. Lalu ${pct}% × ${subVal} = ${ans}. Terakhir ${ans} + ${extra} = ${finalAns}.`,
          rng,
        })
      );
    } else if (type === 2) {
      // Radical & exponent simplification: sqrt(x^2) + y^3 / z
      const x = 14 + stepIdx;
      const y = 4 + (stepIdx % 5) * 2;
      const z = 2;
      const xSq = x * x;
      const yCube = y * y * y;
      const ans = x + yCube / z;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Berhitung Cepat',
          topik: 'Akar dan Perpangkatan',
          pertanyaan: `Jika A = √${xSq} dan B = ${y}³ ÷ ${z}, maka nilai A + B adalah ....`,
          benar: `${ans}`,
          pengecoh: uniqueDistractors(ans, [ans + 4, ans - 6, ans + 12, x + y * 3]),
          pembahasan: `√${xSq} = ${x}, sedangkan ${y}³ ÷ ${z} = ${yCube} ÷ ${z} = ${yCube / z}. Maka A + B = ${x} + ${yCube / z} = ${ans}.`,
          rng,
        })
      );
    } else {
      // Algebraic substitution: (mx + ny) / k
      const x = 6 + stepIdx;
      const y = 4 + (stepIdx % 5);
      const a = 3 + (stepIdx % 4);
      const b = 2 + (stepIdx % 3);
      const val = a * x + b * y;
      const mult = 2 + (stepIdx % 3);
      const ans = mult * val;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Berhitung Cepat',
          topik: 'Aljabar Linier Cepat',
          pertanyaan: `Diketahui ${a}p + ${b}q = ${val}. Nilai dari ${a * mult}p + ${b * mult}q − ${mult * 2} adalah ....`,
          benar: `${ans - mult * 2}`,
          pengecoh: uniqueDistractors(ans - mult * 2, [ans, ans + mult * 2, ans - mult, val * (mult + 1)]),
          pembahasan: `Perhatikan bahwa ${a * mult}p + ${b * mult}q = ${mult}(${a}p + ${b}q) = ${mult} × ${val} = ${ans}. Dikurangi ${mult * 2} menghasilkan ${ans - mult * 2}.`,
          rng,
        })
      );
    }
  }
  return list;
}

// 5. NUMERIK: DERET ANGKA (72 soal)
function generateDeret(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-DER-${String(i + 1).padStart(3, '0')}`;
    const type = i % 4;

    const stepIdx = Math.floor(i / 4);
    if (type === 0) {
      // Tingkat 2 (second-order arithmetic)
      const start = 4 + stepIdx * 2;
      const d0 = 3 + (stepIdx % 5);
      const step = 2 + (stepIdx % 4);
      const seq = [start];
      for (let k = 0; k < 5; k++) {
        seq.push(seq[seq.length - 1] + d0 + k * step);
      }
      const next1 = seq[5] + d0 + 5 * step;
      const next2 = next1 + d0 + 6 * step;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Deret Angka',
          topik: 'Deret Tingkat Dua',
          pertanyaan: `Tentukan dua suku berikutnya dari barisan: ${seq.join(', ')}, ..., ...`,
          benar: `${next1}, ${next2}`,
          pengecoh: [
            `${next1 - 2}, ${next2 - 2}`,
            `${next1 + step}, ${next2 + step}`,
            `${next1}, ${next2 + 4}`,
            `${next1 - step}, ${next2}`,
          ],
          pembahasan: `Selisih antar suku berurutan membentuk barisan aritmetika dengan beda +${step} (mulai dari +${d0}). Selisih berikutnya adalah +${d0 + 5 * step} dan +${d0 + 6 * step}, sehingga diperoleh ${next1} dan ${next2}.`,
          rng,
        })
      );
    } else if (type === 1) {
      // 2-larik selang-seling
      const a0 = 10 + stepIdx * 3;
      const da = 5 + (stepIdx % 4);
      const b0 = 94 - stepIdx * 2;
      const db = -(3 + (stepIdx % 3));
      const seq = [a0, b0, a0 + da, b0 + db, a0 + 2 * da, b0 + 2 * db];
      const nextA = a0 + 3 * da;
      const nextB = b0 + 3 * db;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Deret Angka',
          topik: 'Deret Dua Larik',
          pertanyaan: `Lanjutkan pola bilangan berikut: ${seq.join(', ')}, ..., ...`,
          benar: `${nextA}, ${nextB}`,
          pengecoh: [
            `${nextA + 3}, ${nextB - 3}`,
            `${nextA + da}, ${nextB}`,
            `${nextA}, ${nextB - db}`,
            `${nextA - 2}, ${nextB + 2}`,
          ],
          pembahasan: `Terdapat dua larik selang-seling. Larik ganjil bertambah +${da} (${a0}, ${a0 + da}, ${a0 + 2 * da}, ${nextA}). Larik genap berkurang ${Math.abs(db)} (${b0}, ${b0 + db}, ${b0 + 2 * db}, ${nextB}).`,
          rng,
        })
      );
    } else if (type === 2) {
      // Kali-tambah berpola: ×2 + k
      const s0 = 2 + stepIdx;
      const k = 1 + (stepIdx % 4);
      const seq = [s0];
      for (let m = 0; m < 4; m++) {
        seq.push(seq[seq.length - 1] * 2 + k);
      }
      const next = seq[4] * 2 + k;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Deret Angka',
          topik: 'Deret Operasi Campuran',
          pertanyaan: `Bilangan yang tepat untuk melengkapi deret ${seq.join(', ')}, ... adalah ....`,
          benar: `${next}`,
          pengecoh: uniqueDistractors(next, [next + k, next - 2, seq[4] * 2, next + 4]),
          pembahasan: `Pola setiap suku ke suku berikutnya adalah dikalikan 2 lalu ditambah ${k}. Maka ${seq[4]} × 2 + ${k} = ${next}.`,
          rng,
        })
      );
    } else {
      // Fibonacci variasi (a_n = a_{n-1} + a_{n-2} + offset)
      const f0 = 3 + stepIdx;
      const f1 = 5 + (stepIdx % 5);
      const off = stepIdx % 3;
      const seq = [f0, f1];
      for (let m = 0; m < 4; m++) {
        seq.push(seq[seq.length - 1] + seq[seq.length - 2] + off);
      }
      const next = seq[5] + seq[4] + off;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Deret Angka',
          topik: 'Deret Fibonacci Variatif',
          pertanyaan: `Angka selanjutnya pada barisan ${seq.join(', ')}, ... adalah ....`,
          benar: `${next}`,
          pengecoh: uniqueDistractors(next, [next - 3, next + 3, seq[5] * 2, next + 5]),
          pembahasan: `Setiap suku mulai suku ke-3 diperoleh dengan menjumlahkan dua suku sebelumnya${off > 0 ? ` ditambah ${off}` : ''}. Suku berikutnya = ${seq[4]} + ${seq[5]}${off > 0 ? ` + ${off}` : ''} = ${next}.`,
          rng,
        })
      );
    }
  }
  return list;
}

// 6. NUMERIK: PERBANDINGAN KUANTITATIF (72 soal)
function generatePerbandingan(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-PKU-${String(i + 1).padStart(3, '0')}`;
    const type = i % 4;

    const stepIdx = Math.floor(i / 4);
    if (type === 0) {
      // Aljabar dengan domain tertentu
      const minX = 3 + stepIdx;
      const maxX = minX + 4;
      const multP = 2 + (stepIdx % 3);
      const addP = 5 + (stepIdx % 5);
      const minP = multP * minX + addP;
      const maxP = multP * maxX + addP;
      const qVal = minP - 2; // Guaranteed P > Q for all x in [minX, maxX]
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Perbandingan Kuantitatif',
          topik: 'Pertidaksamaan Aljabar',
          pertanyaan: `Diketahui ${minX} ≤ x ≤ ${maxX}. Jika P = ${multP}x + ${addP} dan Q = ${qVal}, manakah hubungan yang benar antara kuantitas P dan Q?`,
          benar: 'P > Q',
          pengecoh: [
            'P < Q',
            'P = Q',
            '2Q > P',
            'Informasi yang diberikan tidak cukup untuk memutuskan hubungan P dan Q',
          ],
          pembahasan: `Untuk nilai terkecil x = ${minX}, diperoleh P_min = ${multP}(${minX}) + ${addP} = ${minP} (hingga P_max = ${maxP}). Karena ${minP} > ${qVal}, selalu berlaku P > Q.`,
          rng,
        })
      );
    } else if (type === 1) {
      // Ambiguous sign/domain case -> tidak dapat ditentukan
      const k = 4 + stepIdx;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Perbandingan Kuantitatif',
          topik: 'Kecukupan Informasi Kuadrat',
          pertanyaan: `Diketahui x² = ${k * k} dan y = ${k}. Jika P = x + 2 dan Q = y + 2, hubungan yang tepat antara P dan Q adalah ....`,
          benar: 'Informasi yang diberikan tidak cukup untuk memutuskan hubungan P dan Q',
          pengecoh: ['P > Q', 'P < Q', 'P = Q', 'P + Q = 0'],
          pembahasan: `Dari x² = ${k * k} diperoleh dua kemungkinan: x = ${k} (sehingga P = ${k + 2} = Q) atau x = −${k} (sehingga P = ${-k + 2} < Q). Karena tidak ada syarat tanda x, hubungan tidak dapat diputuskan secara tunggal.`,
          rng,
        })
      );
    } else if (type === 2) {
      // Perbandingan persentase naik lalu turun: (1+r)(1-r) = 1 - r^2 < 1
      const base = 100 + stepIdx * 25;
      const r = 10 + (stepIdx % 4) * 5;
      const pAfter = base * (1 + r / 100) * (1 - r / 100);
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Perbandingan Kuantitatif',
          topik: 'Persentase Kenaikan & Penurunan',
          pertanyaan: `Harga awal barang adalah Rp${base}.000. P adalah harga setelah naik ${r}% lalu turun ${r}%. Q adalah harga awal Rp${base}.000. Hubungan antara P dan Q adalah ....`,
          benar: 'P < Q',
          pengecoh: [
            'P > Q',
            'P = Q',
            'P − Q = Rp10.000',
            'Informasi yang diberikan tidak cukup untuk memutuskan hubungan P dan Q',
          ],
          pembahasan: `Kenaikan ${r}% diikuti penurunan ${r}% menghasilkan faktor pengali (1 + ${r / 100})(1 − ${r / 100}) = 1 − ${(r * r) / 10000}. Jadi P = Rp${pAfter.toFixed(2).replace(/\.00$/, '')}.000 yang selalu lebih kecil daripada Q (Rp${base}.000).`,
          rng,
        })
      );
    } else {
      // Geometri perbandingan luas/keliling
      const s = 6 + stepIdx * 2;
      const pArea = s * s; // persegi sisi s
      const rWidth = s + 2;
      const rHeight = s - 2; // keliling sama 4s, luas s^2 - 4
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Perbandingan Kuantitatif',
          topik: 'Perbandingan Geometri Bidang',
          pertanyaan: `Sebuah persegi memiliki panjang sisi ${s} cm dengan luas P cm². Sebuah persegi panjang memiliki ukuran ${rWidth} cm × ${rHeight} cm dengan luas Q cm². Manakah pernyataan yang benar?`,
          benar: 'P > Q',
          pengecoh: [
            'P < Q',
            'P = Q',
            'P = 2Q',
            'Informasi yang diberikan tidak cukup untuk memutuskan hubungan P dan Q',
          ],
          pembahasan: `P = ${s}² = ${pArea} cm², sedangkan Q = ${rWidth} × ${rHeight} = ${rWidth * rHeight} cm². Jadi P > Q (selisih 4 cm²).`,
          rng,
        })
      );
    }
  }
  return list;
}

// 7. NUMERIK: SOAL CERITA HOTS (72 soal)
function generateSoalCerita(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  for (let i = 0; i < 72; i++) {
    const id = `TIU-CER-${String(i + 1).padStart(3, '0')}`;
    const type = i % 4;

    const stepIdx = Math.floor(i / 4);
    if (type === 0) {
      const v1 = 40 + (stepIdx % 4) * 10;
      const diff = 20;
      const v2 = v1 + diff;
      const headStartHours = 1 + (stepIdx % 3);
      const distHead = v1 * headStartHours;
      const catchTimeHours = distHead / diff;
      const catchMins = Math.round(catchTimeHours * 60);
      const startHour = 6 + (stepIdx % 4);
      const totalMins = (startHour + headStartHours) * 60 + catchMins;
      const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
      const mm = String(totalMins % 60).padStart(2, '0');
      const bStart = `${String(startHour + headStartHours).padStart(2, '0')}.00`;
      const aStart = `${String(startHour).padStart(2, '0')}.00`;
      const kotaList = ['Bandung', 'Semarang', 'Yogyakarta', 'Surabaya', 'Malang', 'Solo', 'Cirebon', 'Madiun', 'Kediri', 'Purwokerto', 'Tegal', 'Magelang', 'Tasikmalaya', 'Garut', 'Pekalongan', 'Salatiga', 'Klaten', 'Blitar'];
      const kota = kotaList[stepIdx % kotaList.length];

      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Soal Cerita',
          topik: 'Kecepatan & Susul-Menyusul',
          pertanyaan: `[Rute ${kota}] Mobil dinas A berangkat menuju kota ${kota} pukul ${aStart} dengan kecepatan rata-rata ${v1} km/jam. Pada rute yang sama, mobil B berangkat pukul ${bStart} dengan kecepatan ${v2} km/jam. Pada pukul berapakah mobil B menyusul mobil A?`,
          benar: `Pukul ${hh}.${mm}`,
          pengecoh: [
            `Pukul ${String(Math.floor((totalMins - 30) / 60)).padStart(2, '0')}.${String((totalMins - 30) % 60).padStart(2, '0')}`,
            `Pukul ${String(Math.floor((totalMins + 30) / 60)).padStart(2, '0')}.${String((totalMins + 30) % 60).padStart(2, '0')}`,
            `Pukul ${String(Math.floor((totalMins + 60) / 60)).padStart(2, '0')}.${String((totalMins + 60) % 60).padStart(2, '0')}`,
            `Pukul ${String(Math.floor((totalMins - 60) / 60)).padStart(2, '0')}.${String((totalMins - 60) % 60).padStart(2, '0')}`,
          ],
          pembahasan: `Selisih jarak saat B berangkat = ${v1} × ${headStartHours} = ${distHead} km. Waktu susul = ${distHead} / (${v2} − ${v1}) = ${catchTimeHours} jam (${catchMins} menit) setelah pukul ${bStart}, yaitu pukul ${hh}.${mm}.`,
          rng,
        })
      );
    } else if (type === 1) {
      const cleanCases = [
        { w: 12, stop: 4 },
        { w: 15, stop: 5 },
        { w: 18, stop: 8 },
        { w: 20, stop: 4 },
      ];
      const cc = cleanCases[stepIdx % cleanCases.length];
      const mult = 1 + Math.floor(stepIdx / cleanCases.length);
      const dTotal = 30;
      const dWorked = 10;
      const wStart = cc.w * mult;
      const remD = 20 - cc.stop;
      const wNeeded = (wStart * 20) / remD;
      const extraWorkers = wNeeded - wStart;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Soal Cerita',
          topik: 'Perbandingan Berbalik Nilai Proyek',
          pertanyaan: `[Proyek #${stepIdx + 1}] Renovasi gedung arsip ditargetkan selesai dalam ${dTotal} hari oleh ${wStart} pekerja. Setelah bekerja selama ${dWorked} hari, proyek terhenti selama ${cc.stop} hari akibat cuaca ekstrem. Agar proyek tetap selesai tepat waktu, berapa banyak tambahan pekerja yang diperlukan?`,
          benar: `${extraWorkers} orang`,
          pengecoh: uniqueDistractors(extraWorkers, [extraWorkers + 2, wNeeded, extraWorkers + 4, extraWorkers - 1], ' orang'),
          pembahasan: `Sisa beban kerja = ${wStart} × (${dTotal} − ${dWorked}) = ${wStart * 20} hari-orang. Sisa waktu efektif = ${dTotal} − ${dWorked} − ${cc.stop} = ${remD} hari. Pekerja dibutuhkan = ${wStart * 20} ÷ ${remD} = ${wNeeded} orang. Tambahan pekerja = ${wNeeded} − ${wStart} = ${extraWorkers} orang.`,
          rng,
        })
      );
    } else if (type === 2) {
      const cleanMix = [
        { aCount: 10, aAvg: 78, bCount: 5, bAvg: 84 },
        { aCount: 12, aAvg: 75, bCount: 4, bAvg: 83 },
        { aCount: 15, aAvg: 80, bCount: 5, bAvg: 88 },
        { aCount: 18, aAvg: 74, bCount: 6, bAvg: 82 },
      ];
      const m = cleanMix[stepIdx % cleanMix.length];
      const shift = Math.floor(stepIdx / cleanMix.length) * 2;
      const aAvg = m.aAvg + shift;
      const bAvg = m.bAvg + shift;
      const totalAvg = (m.aCount * aAvg + m.bCount * bAvg) / (m.aCount + m.bCount);
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Soal Cerita',
          topik: 'Statistika Rata-Rata Gabungan',
          pertanyaan: `[Evaluasi Kelas #${stepIdx + 1}] Nilai rata-rata ujian TIU ${m.aCount} peserta kelas pagi adalah ${aAvg}. Setelah digabung dengan ${m.bCount} peserta kelas sore yang rata-ratanya ${bAvg}, berapa rata-rata gabungan seluruh peserta?`,
          benar: `${totalAvg}`,
          pengecoh: uniqueDistractors(totalAvg, [(aAvg + bAvg) / 2, totalAvg + 1, totalAvg - 1, totalAvg + 2]),
          pembahasan: `Rata-rata gabungan = [(${m.aCount} × ${aAvg}) + (${m.bCount} × ${bAvg})] ÷ (${m.aCount} + ${m.bCount}) = ${m.aCount * aAvg + m.bCount * bAvg} ÷ ${m.aCount + m.bCount} = ${totalAvg}.`,
          rng,
        })
      );
    } else {
      const pria = 5 + stepIdx;
      const wanita = 4 + (stepIdx % 3);
      const cP = (pria * (pria - 1)) / 2;
      const cW = wanita;
      const totalCara = cP * cW;
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TIU',
          subMateri: 'Numerik: Soal Cerita',
          topik: 'Kombinatorika Tim Kerja',
          pertanyaan: `Dari ${pria} kandidat ASN pria dan ${wanita} kandidat ASN wanita akan dibentuk tim satuan tugas beranggotakan 3 orang yang terdiri atas tepat 2 pria dan 1 wanita. Banyaknya susunan tim berbeda yang dapat dibentuk adalah ....`,
          benar: `${totalCara} susunan`,
          pengecoh: uniqueDistractors(totalCara, [cP + cW, totalCara + 10, totalCara - 8, pria * wanita], ' susunan'),
          pembahasan: `Gunakan aturan kombinasi dan perkalian: C(${pria}, 2) × C(${wanita}, 1) = (${cP}) × (${cW}) = ${totalCara} susunan berbeda.`,
          rng,
        })
      );
    }
  }
  return list;
}

// 8. FIGURAL: ANALOGI GAMBAR (72 soal)
function generateFiguralAnalogi(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  const baseSides = [3, 4, 5, 6];
  const lines: Array<'v' | 'h' | 'diag' | 'cross'> = ['v', 'h', 'diag', 'cross'];

  for (let i = 0; i < 72; i++) {
    const id = `TIU-FAN-${String(i + 1).padStart(3, '0')}`;
    const sA = baseSides[i % baseSides.length];
    const sC = baseSides[(i + 1) % baseSides.length];
    const dotA = i % 4;
    const dotC = (i + 1) % 4;
    const lineA = lines[i % lines.length];
    const lineC = lines[(i + 2) % lines.length];

    // Transformation rule: add 1 polygon side (3->4->5->6->0(circle)->3), invert fill, rotate dot +90deg clockwise
    const nextSide = (s: number) => (s === 6 ? 0 : s === 0 ? 3 : s + 1);
    const sB = nextSide(sA);
    const sD = nextSide(sC);
    const filledA = i % 2 === 0;
    const filledC = i % 3 === 0;
    const dotB = (dotA + 1) % 4;
    const dotD = (dotC + 1) % 4;

    const svgA = renderShapeTile({ sides: sA, rotDeg: -90, filled: filledA, dotPos: dotA, innerLine: lineA });
    const svgB = renderShapeTile({ sides: sB, rotDeg: -90, filled: !filledA, dotPos: dotB, innerLine: lineA });
    const svgC = renderShapeTile({ sides: sC, rotDeg: -90, filled: filledC, dotPos: dotC, innerLine: lineC });

    const promptSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 130" width="100%" height="100%" role="img" aria-label="Analogi Figural A ke B sama dengan C ke D">
      <g transform="translate(5,5)">${svgA.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
      <text x="137" y="72" fill="#E6CB7A" font-size="22" font-family="sans-serif" text-anchor="middle">→</text>
      <g transform="translate(155,5)">${svgB.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
      <text x="290" y="72" fill="#7F9486" font-size="18" font-family="sans-serif" text-anchor="middle">::</text>
      <g transform="translate(310,5)">${svgC.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
      <text x="442" y="72" fill="#E6CB7A" font-size="22" font-family="sans-serif" text-anchor="middle">→</text>
      <rect x="460" y="15" width="52" height="100" rx="8" fill="none" stroke="#D4AF37" stroke-dasharray="5 4" stroke-width="2" />
      <text x="486" y="72" fill="#D4AF37" font-size="24" font-weight="bold" text-anchor="middle">?</text>
    </svg>`;

    const shapeLabel = (s: number) => (s === 0 ? 'Lingkaran' : `Segi-${s}`);
    const dotNames = ['Atas', 'Kanan', 'Bawah', 'Kiri'];

    const optRight = renderShapeTile({ sides: sD, rotDeg: -90, filled: !filledC, dotPos: dotD, innerLine: lineC });
    const optD1 = renderShapeTile({ sides: sD, rotDeg: -90, filled: filledC, dotPos: dotD, innerLine: lineC }); // wrong fill
    const optD2 = renderShapeTile({ sides: sD, rotDeg: -90, filled: !filledC, dotPos: (dotD + 2) % 4, innerLine: lineC }); // wrong dot
    const optD3 = renderShapeTile({ sides: sC, rotDeg: -90, filled: !filledC, dotPos: dotD, innerLine: lineC }); // same sides
    const optD4 = renderShapeTile({ sides: nextSide(sD), rotDeg: -90, filled: !filledC, dotPos: dotD, innerLine: lineC }); // +2 sides

    list.push(
      buildSoalObjective({
        id,
        kategori: 'TIU',
        subMateri: 'Figural: Analogi Gambar',
        topik: 'Transformasi Poligon & Rotasi Titik',
        pertanyaan: `[Analogi Figural #${i + 1}] Perhatikan pola perubahan dari gambar pertama ke gambar kedua. Terapkan aturan transformasi yang identik pada gambar ketiga untuk menentukan gambar keempat.`,
        figuralSvg: promptSvg,
        benar: `${shapeLabel(sD)} (${!filledC ? 'terisi emas' : 'garis tepi'}), titik di ${dotNames[dotD]}`,
        pengecoh: [
          `${shapeLabel(sD)} (${filledC ? 'terisi emas' : 'garis tepi'}), titik di ${dotNames[dotD]}`,
          `${shapeLabel(sD)} (${!filledC ? 'terisi emas' : 'garis tepi'}), titik di ${dotNames[(dotD + 2) % 4]}`,
          `${shapeLabel(sC)} (${!filledC ? 'terisi emas' : 'garis tepi'}), titik di ${dotNames[dotD]}`,
          `${shapeLabel(nextSide(sD))} (${!filledC ? 'terisi emas' : 'garis tepi'}), titik di ${dotNames[dotD]}`,
        ],
        benarSvg: optRight,
        pengecohSvg: [optD1, optD2, optD3, optD4],
        pembahasan: `Aturan transformasi: (1) Jumlah sisi bertambah 1 (${shapeLabel(sC)} → ${shapeLabel(sD)}); (2) Warna isian bangun dibalik (${filledC ? 'terisi → garis tepi' : 'garis tepi → terisi'}); (3) Titik orbit berputar 90° searah jarum jam dari ${dotNames[dotC]} ke ${dotNames[dotD]}.`,
        rng,
      })
    );
  }
  return list;
}

// 9. FIGURAL: KETIDAKSAMAAN GAMBAR (72 soal)
function generateFiguralKetidaksamaan(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  const sideChoices = [3, 4, 5, 6];

  for (let i = 0; i < 72; i++) {
    const id = `TIU-FKT-${String(i + 1).padStart(3, '0')}`;
    const normalFilled = i % 2 === 0;
    const normalRing = i % 3 === 0;
    const lines: Array<'v' | 'h' | 'diag' | 'cross'> = ['v', 'h', 'diag', 'cross'];
    const baseDot = i % 4;

    // 4 images share invariant: dotPos === 0/1/2/3 AND same ring/fill rule, while 1 violates it visibly (e.g., outerRing inverted + dot opposite or extra/missing ring + mismatched fill)
    const makeItem = (sides: number, rot: number, odd: boolean) => {
      const filled = odd ? !normalFilled : normalFilled;
      const ring = odd ? !normalRing : normalRing;
      const dotPos = odd ? (baseDot + 2) % 4 : baseDot;
      const svg = renderShapeTile({
        sides,
        rotDeg: rot,
        filled,
        dotPos,
        innerLine: lines[sides % 4],
        outerRing: ring,
      });
      return {
        svg,
        label: `${sides === 0 ? 'Lingkaran' : `Segi-${sides}`}, ${filled ? 'terisi emas' : 'garis tepi'}, ${ring ? 'bercincin luar' : 'tanpa cincin'}`,
      };
    };

    const s0 = sideChoices[i % 4];
    const s1 = sideChoices[(i + 1) % 4];
    const s2 = sideChoices[(i + 2) % 4];
    const s3 = sideChoices[(i + 3) % 4];

    const oddItem = makeItem(s0, -90 + (i % 3) * 15, true);
    const norm1 = makeItem(s0, -90, false);
    const norm2 = makeItem(s1, -90, false);
    const norm3 = makeItem(s2, -90, false);
    const norm4 = makeItem(s3, -90, false);

    list.push(
      buildSoalObjective({
        id,
        kategori: 'TIU',
        subMateri: 'Figural: Ketidaksamaan Gambar',
        topik: 'Invarian Atribut Geometri',
        pertanyaan: `[Ketidaksamaan Figural #${i + 1}] Amati kelima bangun berikut dengan saksama. Empat gambar memiliki pola atribut yang seragam, sedangkan satu gambar berbeda sendiri. Manakah gambar yang tidak sekelompok?`,
        figuralSvg: null,
        benar: oddItem.label,
        pengecoh: [norm1.label, norm2.label, norm3.label, norm4.label],
        benarSvg: oddItem.svg,
        pengecohSvg: [norm1.svg, norm2.svg, norm3.svg, norm4.svg],
        pembahasan: `Keempat gambar lain mempertahankan pola seragam (${normalFilled ? 'isian emas' : 'tanpa isian'}, ${normalRing ? 'memiliki cincin putus-putus' : 'tanpa cincin'}, dan posisi titik sama), sedangkan satu gambar tersebut menyalahi seluruh invarian atribut tersebut.`,
        rng,
      })
    );
  }
  return list;
}

// 10. FIGURAL: SERIAL GAMBAR (72 soal)
function generateFiguralSerial(rng: () => number): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  const cycleSides = [3, 4, 5, 6, 0];
  const dotNames = ['Atas', 'Kanan', 'Bawah', 'Kiri'];

  for (let i = 0; i < 72; i++) {
    const id = `TIU-FSR-${String(i + 1).padStart(3, '0')}`;
    const startSideIdx = i % cycleSides.length;
    const startDot = i % 4;
    const dotStep = i % 2 === 0 ? 1 : 3; // +90 deg or -90 deg
    const rotStep = 30 + (i % 3) * 15;
    const startFilled = i % 2 === 0;

    const frames = [0, 1, 2, 3].map((step) => {
      const s = cycleSides[(startSideIdx + step) % cycleSides.length];
      const dot = (startDot + step * dotStep) % 4;
      const filled = step % 2 === 0 ? startFilled : !startFilled;
      return renderShapeTile({
        sides: s,
        rotDeg: -90 + step * rotStep,
        filled,
        dotPos: dot,
        innerLine: 'v',
      });
    });

    const promptSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 650 130" width="100%" height="100%" role="img" aria-label="Serial Gambar 4 langkah menuju langkah 5">
      ${frames
        .map(
          (f, idx) =>
            `<g transform="translate(${idx * 130 + 4},5)">${f.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`
        )
        .join('')}
      <rect x="528" y="10" width="114" height="110" rx="10" fill="none" stroke="#D4AF37" stroke-dasharray="5 4" stroke-width="2" />
      <text x="585" y="75" fill="#D4AF37" font-size="28" font-weight="bold" text-anchor="middle">?</text>
    </svg>`;

    const step4Side = cycleSides[(startSideIdx + 4) % cycleSides.length];
    const step4Dot = (startDot + 4 * dotStep) % 4;
    const step4Filled = startFilled;
    const shapeName = (s: number) => (s === 0 ? 'Lingkaran' : `Segi-${s}`);

    const optRight = renderShapeTile({
      sides: step4Side,
      rotDeg: -90 + 4 * rotStep,
      filled: step4Filled,
      dotPos: step4Dot,
      innerLine: 'v',
    });
    const optD1 = renderShapeTile({
      sides: step4Side,
      rotDeg: -90 + 4 * rotStep,
      filled: !step4Filled,
      dotPos: step4Dot,
      innerLine: 'v',
    });
    const optD2 = renderShapeTile({
      sides: step4Side,
      rotDeg: -90 + 4 * rotStep,
      filled: step4Filled,
      dotPos: (step4Dot + 1) % 4,
      innerLine: 'v',
    });
    const optD3 = renderShapeTile({
      sides: cycleSides[(startSideIdx + 3) % cycleSides.length],
      rotDeg: -90 + 4 * rotStep,
      filled: step4Filled,
      dotPos: step4Dot,
      innerLine: 'v',
    });
    const optD4 = renderShapeTile({
      sides: step4Side,
      rotDeg: -90 + 4 * rotStep,
      filled: !step4Filled,
      dotPos: (step4Dot + 2) % 4,
      innerLine: 'v',
    });

    list.push(
      buildSoalObjective({
        id,
        kategori: 'TIU',
        subMateri: 'Figural: Serial Gambar',
        topik: 'Deret Siklik & Pergeseran Orbit',
        pertanyaan: `[Serial Figural #${i + 1}] Tentukan gambar ke-5 yang tepat untuk melanjutkan deret figural berikut berdasarkan pola bangun, isian, dan pergerakan titik orbitnya.`,
        figuralSvg: promptSvg,
        benar: `${shapeName(step4Side)}, ${step4Filled ? 'terisi emas' : 'garis tepi'}, titik di ${dotNames[step4Dot]}`,
        pengecoh: [
          `${shapeName(step4Side)}, ${!step4Filled ? 'terisi emas' : 'garis tepi'}, titik di ${dotNames[step4Dot]}`,
          `${shapeName(step4Side)}, ${step4Filled ? 'terisi emas' : 'garis tepi'}, titik di ${dotNames[(step4Dot + 1) % 4]}`,
          `${shapeName(cycleSides[(startSideIdx + 3) % cycleSides.length])}, ${step4Filled ? 'terisi emas' : 'garis tepi'}, titik di ${dotNames[step4Dot]}`,
          `${shapeName(step4Side)}, ${!step4Filled ? 'terisi emas' : 'garis tepi'}, titik di ${dotNames[(step4Dot + 2) % 4]}`,
        ],
        benarSvg: optRight,
        pengecohSvg: [optD1, optD2, optD3, optD4],
        pembahasan: `Pola berurutan: (1) Bangun bergerak siklik Segi-3 → Segi-4 → Segi-5 → Segi-6 → Lingkaran, sehingga langkah ke-5 adalah ${shapeName(step4Side)}; (2) Warna isian bergantian tiap langkah sehingga kembali ${step4Filled ? 'terisi emas' : 'garis tepi'}; (3) Titik orbit bergeser ${dotStep === 1 ? '90° searah jarum jam' : '90° berlawanan arah jarum jam'} ke posisi ${dotNames[step4Dot]}.`,
        rng,
      })
    );
  }
  return list;
}

export function generateAllTiu(): SoalCPNS[] {
  const rng = createRng(20250101);
  return [
    ...generateAnalogi(rng),
    ...generateSilogisme(rng),
    ...generateAnalitis(rng),
    ...generateBerhitung(rng),
    ...generateDeret(rng),
    ...generatePerbandingan(rng),
    ...generateSoalCerita(rng),
    ...generateFiguralAnalogi(rng),
    ...generateFiguralKetidaksamaan(rng),
    ...generateFiguralSerial(rng),
  ];
}
