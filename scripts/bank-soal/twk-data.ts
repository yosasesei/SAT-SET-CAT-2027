import type { SoalCPNS, SubMateriTWK } from '../../src/types/cpns';
import { buildSoalObjective, createRng } from './utils';

interface TwkCaseSeed {
  topik: string;
  konteks: string;
  pertanyaan: string;
  benar: string;
  pengecoh: [string, string, string, string];
  pembahasan: string;
}

const NASIONALISME_CORE: TwkCaseSeed[] = [
  {
    topik: 'Budi Utomo & Kebangkitan Nasional',
    konteks: 'Organisasi Budi Utomo (20 Mei 1908) dipandang sebagai tonggak Kebangkitan Nasional Indonesia.',
    pertanyaan: 'Mengapa berdirinya Budi Utomo pada 20 Mei 1908 ditetapkan sebagai Hari Kebangkitan Nasional meskipun ruang geraknya awalnya berfokus pada pendidikan dan budaya Jawa-Madura?',
    benar: 'Karena menjadi pelopor pergerakan nasional modern yang terorganisasi secara kolektif, terpelajar, dan meninggalkan pola perjuangan kedaerahan yang sporadis',
    pengecoh: [
      'Karena secara langsung memproklamasikan kemerdekaan politik seluruh wilayah Hindia Belanda pada tahun 1908',
      'Karena didukung penuh oleh pemerintah kolonial Belanda untuk menggantikan sistem tanam paksa',
      'Karena dipimpin langsung oleh golongan bangsawan keraton dengan basis kekuatan bersenjata',
      'Karena menjadi partai politik pertama yang menuntut pembubaran Volksraad melalui pemogokan massal',
    ],
    pembahasan: 'Budi Utomo menandai lahirnya kesadaran nasional modern melalui organisasi terstruktur, kepemimpinan kaum terpelajar (STOVIA), dan visi kemajuan bangsa tanpa mengandalkan perlawanan fisik lokal yang mudah dipatahkan.',
  },
  {
    topik: 'Sumpah Pemuda 1928',
    konteks: 'Kongres Pemuda II tanggal 28 Oktober 1928 melahirkan ikrar Sumpah Pemuda.',
    pertanyaan: 'Dalam perspektif pembangunan karakter bangsa masa kini, makna strategis butir ketiga Sumpah Pemuda ("menjunjung bahasa persatuan, bahasa Indonesia") bagi aparatur sipil negara adalah ....',
    benar: 'Menjadikan bahasa Indonesia sebagai instrumen pemersatu komunikasi publik dan pelayanan lintas daerah tanpa mematikan eksistensi bahasa daerah',
    pengecoh: [
      'Melarang penggunaan bahasa daerah dalam seluruh aktivitas sosial dan budaya masyarakat setempat',
      'Mengharuskan seluruh istilah teknis administrasi pemerintahan diterjemahkan secara harfiah dari bahasa daerah terbesar',
      'Membatasi pembelajaran bahasa asing di lingkungan instansi pemerintah agar tidak memengaruhi kosa kata baku',
      'Menggantikan seluruh nama adat dan toponimi lokal dengan kosakata serapan baru',
    ],
    pembahasan: 'Sumpah Pemuda memosisikan bahasa Indonesia sebagai bahasa persatuan yang menjembatani keragaman etnik (lingua franca), selaras dengan Pasal 32 ayat (2) UUD 1945 yang tetap menghormati bahasa daerah sebagai kekayaan budaya nasional.',
  },
  {
    topik: 'Deklarasi Djuanda 1957',
    konteks: 'Pada 13 Desember 1957, Perdana Menteri Djuanda Kartawidjaja menyatakan Deklarasi Djuanda.',
    pertanyaan: 'Apa perubahan mendasar kedaulatan wilayah Indonesia setelah Deklarasi Djuanda 1957 diakui secara internasional melalui UNCLOS 1982?',
    benar: 'Laut di antara pulau-pulau tidak lagi berstatus perairan bebas yang memisahkan, melainkan perairan kepulauan yang menyatukan seluruh daratan menjadi satu kesatuan wilayah NKRI',
    pengecoh: [
      'Indonesia memperoleh hak veto mutlak atas seluruh jalur pelayaran internasional di Samudra Hindia dan Pasifik',
      'Batas laut teritorial Indonesia ditetapkan sejauh 200 mil laut dari setiap pantai pulau terluar',
      'Seluruh kapal niaga asing dilarang melintasi alur laut kepulauan Indonesia dalam kondisi apa pun',
      'Wilayah udara di atas zona ekonomi eksklusif sepenuhnya menjadi ruang udara tertutup bagi penerbangan sipil internasional',
    ],
    pembahasan: 'Deklarasi Djuanda menggantikan Ordonansi Laut Teritorial 1939 (3 mil dari tiap pulau) dengan konsep Negara Kepulauan (Archipelagic State), sehingga laut menjadi penghubung integritas wilayah, bukan pemisah. Prinsip ini dikukuhkan dalam UNCLOS 1982.',
  },
  {
    topik: 'Politik Luar Negeri Bebas Aktif',
    konteks: 'Indonesia menganut prinsip politik luar negeri bebas aktif sejak pidato Mohammad Hatta tahun 1948 berjudul "Mendayung di Antara Dua Karang".',
    pertanyaan: 'Jika dua blok kekuatan geopolitik global terlibat konflik dagang dan teknologi yang berdampak pada rantai pasok nasional, sikap diplomatik Indonesia yang paling mencerminkan doktrin bebas aktif adalah ....',
    benar: 'Menjaga kemandirian sikap dengan tidak memihak blok militer mana pun, sambil aktif menginisiasi dialog multilateral dan diversifikasi mitra ekonomi demi kepentingan nasional',
    pengecoh: [
      'Memutuskan hubungan dagang dengan kedua blok agar Indonesia terbebas sepenuhnya dari tekanan ekonomi global',
      'Bergabung ke dalam pakta pertahanan salah satu blok besar demi menjamin perlindungan militer jangka panjang',
      'Bersikap pasif dan menunggu konsensus negara adidaya sebelum menentukan kebijakan perdagangan nasional',
      'Membentuk aliansi eksklusif tertutup yang melarang kerja sama riset dengan negara di luar kawasan Asia Tenggara',
    ],
    pembahasan: '"Bebas" berarti Indonesia menentukan sikap secara mandiri tanpa ikatan pakta militer blok mana pun; "Aktif" berarti proaktif berkontribusi menciptakan ketertiban dunia berdasarkan kemerdekaan, perdamaian abadi, dan keadilan sosial.',
  },
  {
    topik: 'Wawasan Nusantara',
    konteks: 'Pemerintah menerapkan kebijakan Satu Harga BBM dan pembangunan tol laut untuk menjangkau wilayah 3T.',
    pertanyaan: 'Ditinjau dari konsepsi Wawasan Nusantara, kebijakan pemerataan logistik dan harga energi nasional tersebut merupakan implementasi nyata dari asas ....',
    benar: 'Kesatuan ekonomi bahwa kekayaan wilayah Nusantara adalah modal dan milik bersama bangsa untuk pemerataan tingkat hidup yang seimbang',
    pengecoh: [
      'Otonomi khusus fiskal yang mewajibkan setiap provinsi membiayai subsidi energinya secara mandiri',
      'Sentralisasi penuh perdagangan antarwilayah di bawah kendali satu badan usaha milik pemerintah pusat',
      'Proteksionisme daerah yang membatasi peredaran komoditas antarpulau demi stabilitas harga lokal',
      'Kesatuan hukum adat yang menyeragamkan seluruh tata niaga tradisional di Indonesia',
    ],
    pembahasan: 'Wawasan Nusantara mencakup kesatuan politik, ekonomi, sosial-budaya, serta pertahanan-keamanan. Pemerataan akses dan harga barang pokok antarwilayah mewujudkan asas kesatuan ekonomi dan keadilan sosial.',
  },
  {
    topik: 'Perhimpunan Indonesia & Manifesto Politik 1925',
    konteks: 'Perhimpunan Indonesia (PI) di Belanda merumuskan Manifesto Politik 1925 yang memengaruhi pergerakan di tanah air.',
    pertanyaan: 'Gagasan kunci Manifesto Politik 1925 Perhimpunan Indonesia yang menjadi fondasi nasionalisme modern adalah ....',
    benar: 'Persatuan nasional, solidaritas melampaui sekat daerah, nonkooperasi terhadap penjajah, dan kemandirian (swadaya) menuju Indonesia merdeka',
    pengecoh: [
      'Kerja sama bertahap dengan parlemen Belanda untuk memperoleh status negara persemakmuran di bawah mahkota kerajaan',
      'Pembentukan negara federasi berdasarkan batas kerajaan tradisional sebelum kedatangan VOC',
      'Penundaan agenda kemerdekaan sampai tingkat industrialisasi Hindia Belanda menyamai Eropa Barat',
      'Penyerahan mandat diplomasi sepenuhnya kepada organisasi buruh internasional di Jenewa',
    ],
    pembahasan: 'Manifesto Politik 1925 PI menegaskan empat prinsip pokok: kesatuan nasional, solidaritas, nonkooperasi, dan swadaya (percaya pada kekuatan sendiri).',
  },
  {
    topik: 'Konferensi Asia Afrika 1955',
    konteks: 'Indonesia menjadi tuan rumah Konferensi Asia Afrika (KAA) di Bandung pada April 1955 yang melahirkan Dasasila Bandung.',
    pertanyaan: 'Warisan normatif Dasasila Bandung 1955 yang masih relevan dalam kebijakan luar negeri dan nasionalisme Indonesia abad ke-21 adalah ....',
    benar: 'Penghormatan terhadap kedaulatan serta keutuhan wilayah setiap bangsa, penolakan kolonialisme, dan penyelesaian sengketa internasional secara damai',
    pengecoh: [
      'Kewajiban membentuk mata uang tunggal bagi seluruh negara berkembang di Asia dan Afrika',
      'Pembentukan komando militer gabungan Asia-Afrika untuk menggantikan Dewan Keamanan PBB',
      'Penghapusan seluruh perjanjian perdagangan bebas antara negara berkembang dan negara industri',
      'Penyeragaman sistem pemerintahan presidensial di seluruh negara peserta KAA',
    ],
    pembahasan: 'Dasasila Bandung mengukuhkan prinsip penghormatan hak asasi manusia, kedaulatan negara, kesetaraan ras dan bangsa, non-intervensi, serta penyelesaian sengketa damai.',
  },
  {
    topik: 'Nasionalisme Ekonomi & TKDN',
    konteks: 'Instansi pemerintah diwajibkan memprioritaskan penggunaan produk dalam negeri dengan Tingkat Komponen Dalam Negeri (TKDN) tinggi dalam pengadaan barang dan jasa.',
    pertanyaan: 'Bagaimana seorang Pejabat Pembuat Komitmen (PPK) memaknai kewajiban prioritas produk dalam negeri dalam kerangka nasionalisme kontemporer?',
    benar: 'Sebagai instrumen strategis menggerakkan industri nasional, memperluas lapangan kerja UMKM lokal, serta mengurangi ketergantungan impor tanpa mengabaikan kualitas layanan',
    pengecoh: [
      'Sebagai formalitas administratif yang boleh diabaikan apabila barang impor berharga lebih murah 2%',
      'Sebagai alasan untuk menolak inovasi teknologi digital karena seluruh komponen harus diproduksi di desa setempat',
      'Sebagai kebijakan sementara yang hanya berlaku pada saat terjadi defisit neraca perdagangan',
      'Sebagai bentuk pengalihan tanggung jawab mutu barang kepada pelaku UMKM tanpa spesifikasi teknis',
    ],
    pembahasan: 'Nasionalisme ekonomi ASN diwujudkan melalui belanja negara yang berpihak pada kemandirian industri nasional dan UMKM (sejalan dengan Instruksi Presiden tentang P3DN) dengan tetap menjaga akuntabilitas mutu.',
  },
  {
    topik: 'Indische Partij (Tiga Serangkai)',
    konteks: 'Indische Partij didirikan tahun 1912 oleh Douwes Dekker, Tjipto Mangoenkoesoemo, dan Suwardi Suryaningrat.',
    pertanyaan: 'Kontribusi unik Indische Partij terhadap evolusi konsep kebangsaan Indonesia dibandingkan organisasi sebelumnya adalah ....',
    benar: 'Menyuarakan nasionalisme inklusif (Indisch) bagi semua golongan yang mencintai tanah air Hindia serta berani menuntut kemerdekaan politik secara terbuka',
    pengecoh: [
      'Menghimpun dana khusus untuk membangun sekolah kejuruan bagi keluarga bangsawan Jawa saja',
      'Memfokuskan perjuangan pada pemurnian ajaran agama dan kegiatan perdagangan tekstil',
      'Memilih jalur diplomasi rahasia dengan menyetujui perpanjangan kerja paksa perkebunan',
      'Membatasi keanggotaan hanya untuk mahasiswa kedokteran pribumi di Batavia',
    ],
    pembahasan: 'Indische Partij merupakan partai politik pertama yang secara tegas memperjuangkan kemerdekaan penuh dengan konsep kebangsaan inklusif lintas etnis dan golongan.',
  },
  {
    topik: 'Integrasi Nasional & Daerah 3T',
    konteks: 'Seorang ASN muda ditempatkan di wilayah perbatasan yang mengalami kesenjangan akses informasi dan sering terpapar narasi asing yang meragukan manfaat bergabung dengan NKRI.',
    pertanyaan: 'Tindakan paling tepat dan berdaya guna tinggi yang mencerminkan nasionalisme ASN dalam situasi tersebut adalah ....',
    benar: 'Meningkatkan mutu pelayanan publik yang nyata dirasakan warga, memberdayakan tokoh lokal, dan menghadirkan program negara secara inklusif dan bermartabat',
    pengecoh: [
      'Melaporkan seluruh warga yang menyampaikan keluhan infrastruktur sebagai pelaku tindakan makar',
      'Meminta mutasi segera ke kota besar dengan alasan stabilitas daerah perbatasan bukan tugas instansi sipil',
      'Mengadakan upacara seremonial setiap hari tanpa membenahi akses layanan dasar masyarakat',
      'Memblokir seluruh akses komunikasi warga agar narasi dari luar negeri tidak lagi masuk',
    ],
    pembahasan: 'Nasionalisme di daerah perbatasan (beranda depan negara) paling efektif dibangun melalui kehadiran negara yang melayani secara adil, transparan, dan memberdayakan masyarakat lokal.',
  },
];

const INTEGRITAS_CORE: TwkCaseSeed[] = [
  {
    topik: 'Gratifikasi vs Suap (UU Tipikor)',
    konteks: 'Seorang panitia seleksi beasiswa daerah menerima kiriman parsel mewah senilai Rp4.500.000 dari keluarga salah satu pendaftar dua hari sebelum pengumuman hasil.',
    pertanyaan: 'Berdasarkan UU No. 31 Tahun 1999 jo. UU No. 20 Tahun 2001 tentang Pemberantasan Tindak Pidana Korupsi, bagaimana status hukum pemberian tersebut dan langkah yang wajib dilakukan panitia?',
    benar: 'Berpotensi menjadi gratifikasi yang dianggap suap karena berhubungan dengan jabatan; panitia wajib menolak secara tegas atau melaporkannya kepada KPK paling lambat 30 hari kerja sejak diterima',
    pengecoh: [
      'Sah diterima selama tidak disertai perjanjian tertulis untuk meluluskan pendaftar yang bersangkutan',
      'Cukup dibagikan kepada staf kebersihan kantor agar panitia secara pribadi tidak menikmati barang tersebut',
      'Boleh disimpan sementara dan baru dilaporkan pada akhir tahun anggaran bersama LHKPN',
      'Termasuk kategori hadiah sosial budaya yang dikecualikan apabila nilainya di bawah Rp10.000.000',
    ],
    pembahasan: 'Menurut Pasal 12B dan 12C UU No. 20/2001, setiap gratifikasi kepada pegawai negeri/penyelenggara negara dianggap suap apabila berhubungan dengan jabatan dan berlawanan dengan kewajiban, kecuali dilaporkan ke KPK paling lambat 30 hari kerja sejak tanggal penerimaan.',
  },
  {
    topik: 'Konflik Kepentingan Pengadaan',
    konteks: 'Kepala unit pengadaan menemukan bahwa salah satu perusahaan peserta tender yang menawarkan harga paling rendah ternyata dimiliki oleh adik iparnya.',
    pertanyaan: 'Tindakan yang paling mencerminkan integritas dan tata kelola pemerintahan yang bersih dalam situasi tersebut adalah ....',
    benar: 'Menyatakan adanya potensi benturan kepentingan secara tertulis kepada atasan dan mengundurkan diri dari proses evaluasi serta penetapan pemenang tender tersebut',
    pengecoh: [
      'Tetap memimpin proses evaluasi karena perusahaan adik ipar memang menawarkan harga terendah secara objektif',
      'Meminta perusahaan adik ipar mengganti nama direktur di akta sementara agar tidak terdeteksi sistem',
      'Membatalkan seluruh paket pengadaan tanpa alasan teknis agar terhindar dari tuduhan kolusi',
      'Meloloskan perusahaan tersebut secara diam-diam sambil berjanji tidak menerima imbalan finansial',
    ],
    pembahasan: 'Integritas menuntut pencegahan konflik kepentingan (conflict of interest) sejak dini melalui deklarasi terbuka dan penarikan diri (recusal) dari pengambilan keputusan, meskipun penawaran terlihat kompetitif.',
  },
  {
    topik: 'Netralitas ASN dalam Pemilu',
    konteks: 'Menjelang Pilkada, seorang pejabat struktural diajak menghadiri acara deklarasi salah satu bakal pasangan calon kepala daerah dan diminta berfoto mengacungkan simbol nomor urut.',
    pertanyaan: 'Mengacu pada UU No. 20 Tahun 2023 tentang ASN dan asas netralitas birokrasi, sikap paling tepat yang harus diambil pejabat tersebut adalah ....',
    benar: 'Menolak hadir dalam kegiatan politik praktis tersebut serta menjaga sikap netral baik secara luring maupun di ruang digital demi profesionalitas pelayanan publik',
    pengecoh: [
      'Hadir dengan mengenakan pakaian sipil biasa di luar jam kerja dan tetap berfoto sebagai bentuk silaturahmi',
      'Menghadiri deklarasi hanya untuk memantau situasi lalu menyukai unggahan kampanye pasangan calon di media sosial',
      'Mengirimkan staf honorer sebagai perwakilan pribadi agar tidak melanggar ketentuan jam dinas ASN',
      'Mengikuti deklarasi asalkan tidak menyampaikan orasi politik di atas panggung',
    ],
    pembahasan: 'Asas netralitas mewajibkan setiap ASN bebas dari pengaruh dan intervensi semua golongan dan partai politik, termasuk larangan menghadiri deklarasi dukungan maupun memberi simbol dukungan di media sosial.',
  },
  {
    topik: 'Whistleblowing System & Keberanian Moral',
    konteks: 'Seorang analis anggaran menemukan bukti manipulasi kuitansi perjalanan dinas fiktif yang dilakukan oleh atasannya langsung.',
    pertanyaan: 'Langkah berintegritas yang paling akuntabel dan bertanggung jawab untuk menangani temuan tersebut adalah ....',
    benar: 'Mengumpulkan bukti dokumentasi yang sahih dan melaporkannya melalui saluran Sistem Pengaduan Pelanggaran (Whistleblowing System) resmi atau Inspektorat/APIP secara rahasia',
    pengecoh: [
      'Menyebarkan foto kuitansi tersebut ke grup media sosial publik agar langsung mendapat tekanan warganet',
      'Menegosiasikan pengembalian sebagian dana dengan atasan agar kasus diselesaikan secara kekeluargaan tanpa catatan',
      'Membiarkan praktik tersebut karena khawatir penilaian kinerja tahunannya akan dipersulit oleh atasan',
      'Menolak menandatangani berkas apa pun lalu mengajukan pengunduran diri tanpa melaporkan penyimpangan',
    ],
    pembahasan: 'Integritas memadukan keberanian moral dengan kepatuhan prosedur hukum: menyalurkan laporan berbasis bukti melalui kanal Whistleblowing System resmi menjamin perlindungan pelapor sekaligus penegakan akuntabilitas.',
  },
  {
    topik: 'Core Values ASN BerAKHLAK (Akuntabel)',
    konteks: 'Sebuah dinas mengalami kelebihan sisa anggaran perjalanan dinas di akhir triwulan IV, lalu muncul usulan untuk membuat kegiatan seremonial mendadak agar serapan anggaran mencapai 100%.',
    pertanyaan: 'Bagaimana keputusan seorang pegawai berintegritas tinggi menghadapi usulan tersebut?',
    benar: 'Menolak kegiatan fiktif atau pemborosan anggaran yang tidak berdampak pada kinerja substantif dan mengembalikan sisa anggaran ke kas negara sesuai ketentuan',
    pengecoh: [
      'Menyetujui kegiatan seremonial tersebut asalkan laporan pertanggungjawabannya lengkap secara administratif',
      'Mengalihkan sisa anggaran untuk membeli suvenir mewah bagi seluruh pegawai tanpa persetujuan DIPA',
      'Mempercepat pencairan honorarium kegiatan fiktif agar serapan anggaran instansi terlihat tinggi',
      'Memindahkan sisa dana ke rekening pribadi bendahara untuk digunakan pada awal tahun berikutnya',
    ],
    pembahasan: 'Nilai Akuntabel dalam BerAKHLAK menuntut penggunaan kekayaan dan barang milik negara secara bertanggung jawab, efektif, dan efisien—bukan mengejar serapan anggaran melalui program tidak bermanfaat.',
  },
  {
    topik: '9 Nilai Antikorupsi KPK',
    konteks: 'Dalam kondisi beban kerja tinggi, seorang petugas loket pelayanan mempercepat berkas seorang kenalan lama dengan melompati antrean puluhan warga yang sudah menunggu sejak pagi.',
    pertanyaan: 'Tindakan petugas tersebut paling nyata mencederai nilai antikorupsi dan etika publik terutama pada aspek ....',
    benar: 'Keadilan (fairness) dan kejujuran dalam pemberian layanan setara tanpa diskriminasi maupun perlakuan istimewa',
    pengecoh: [
      'Kemandirian dalam menyelesaikan pekerjaan tanpa bantuan rekan sejawat',
      'Kesederhanaan gaya hidup aparatur di luar lingkungan kantor',
      'Kepedulian sosial terhadap kenalan yang sedang membutuhkan bantuan mendesak',
      'Keberanian mengambil diskresi administratif demi efisiensi waktu loket',
    ],
    pembahasan: 'Keadilan (nilai antikorupsi KPK) mewajibkan perlakuan sama atas hak warga tanpa nepotisme atau favoritisme. Memotong antrean merusak kepercayaan publik dan membuka celah korupsi kecil (petty corruption).',
  },
  {
    topik: 'Penyalahgunaan Wewenang & Data Pribadi',
    konteks: 'Seorang operator basis data kependudukan diminta oleh temannya yang bekerja di perusahaan pinjaman komersial untuk mencetak daftar nomor kontak dan alamat warga dengan imbalan komisi.',
    pertanyaan: 'Mengapa permintaan tersebut wajib ditolak tegas dalam perspektif integritas ASN?',
    benar: 'Karena menyalahgunakan akses jabatan untuk kepentingan komersial pribadi sekaligus melanggar kerahasiaan data pribadi warga negara yang dilindungi hukum',
    pengecoh: [
      'Karena komisi yang ditawarkan belum tentu sebanding dengan biaya pencetakan dokumen kantor',
      'Karena data kependudukan hanya boleh dijual apabila mendapat izin lisan dari kepala seksi',
      'Karena informasi alamat warga baru boleh dibuka setelah melewati masa tunggu 5 tahun',
      'Karena perusahaan swasta wajib mengajukan permohonan melalui kelurahan setempat secara langsung',
    ],
    pembahasan: 'Data pribadi warga yang dikelola instansi pemerintah dilindungi oleh UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi serta kode etik ASN. Membocorkannya demi imbalan merupakan pelanggaran integritas berat dan tindak pidana.',
  },
  {
    topik: 'Integritas Akademik & Kompetensi',
    konteks: 'Untuk memenuhi syarat kenaikan pangkat fungsional, seorang pegawai ditawari jasa penulisan karya tulis ilmiah oleh pihak ketiga agar ia tidak perlu melakukan riset sendiri.',
    pertanyaan: 'Sikap yang paling tepat bagi ASN yang menjunjung tinggi integritas profesi adalah ....',
    benar: 'Menolak tawaran joki karya ilmiah tersebut dan menyusun karya tulis secara mandiri berdasarkan pengalaman kerja dan riset yang dapat dipertanggungjawabkan',
    pengecoh: [
      'Menggunakan jasa penulisan tersebut selama data lapangan yang dimasukkan berasal dari unit kerjanya',
      'Membeli naskah siap terbit lalu mencantumkan nama atasan sebagai penulis pendamping',
      'Meminta bawahan menyusun seluruh karya tulis ilmiah tersebut sebagai bagian dari tugas kedinasan',
      'Menunda kenaikan pangkat selamanya agar tidak perlu menulis karya ilmiah sama sekali',
    ],
    pembahasan: 'Integritas berarti keselarasan antara pikiran, perkataan, dan perbuatan. Plagiarisme maupun perjokian karya ilmiah adalah bentuk kecurangan intelektual yang merusak meritokrasi ASN.',
  },
];

const BELA_NEGARA_CORE: TwkCaseSeed[] = [
  {
    topik: 'UU No. 23 Tahun 2019 tentang PSDN',
    konteks: 'Sistem Pertahanan dan Keamanan Rakyat Semesta (Sishankamrata) melibatkan seluruh warga dan sumber daya nasional.',
    pertanyaan: 'Berdasarkan UU No. 23 Tahun 2019 tentang Pengelolaan Sumber Daya Nasional untuk Pertahanan Negara, manakah pernyataan yang tepat mengenai kedudukan Komponen Cadangan (Komcad)?',
    benar: 'Komponen Cadangan bersifat sukarela, berasal dari warga negara, sumber daya alam/buatan, dan sarana prasarana yang disiapkan untuk dikerahkan melalui mobilisasi guna memperbesar dan memperkuat kekuatan Komponen Utama (TNI)',
    pengecoh: [
      'Komponen Cadangan merupakan wajib militer permanen yang menggantikan peran TNI dalam operasi tempur harian',
      'Komponen Cadangan berhak melakukan operasi penindakan mandiri di luar komando Presiden dan Panglima TNI',
      'Komponen Cadangan terdiri secara eksklusif atas anggota Polri yang bertugas pada sektor pengamanan perbatasan',
      'Komponen Cadangan hanya dapat dibentuk oleh pemerintah daerah tingkat provinsi tanpa persetujuan DPR',
    ],
    pembahasan: 'Pasal 28–45 UU No. 23/2019 menegaskan Komponen Cadangan bersifat sukarela (bukan wajib militer) dan dikerahkan hanya melalui mobilisasi oleh Presiden atas persetujuan DPR untuk memperbesar dan memperkuat TNI (Komponen Utama).',
  },
  {
    topik: 'Ancaman Nonmiliter & Disinformasi Digital',
    konteks: 'Menjelang agenda nasional, beredar masif konten deepfake dan berita bohong terstruktur yang memicu polarisasi antarumat beragama dan ketidakpercayaan terhadap institusi negara.',
    pertanyaan: 'Dalam perspektif Bela Negara menghadapi ancaman nonmiliter berdimensi siber-sosial, kontribusi paling efektif seorang ASN adalah ....',
    benar: 'Memverifikasi kebenaran informasi sebelum membagikan, menyajikan narasi publik berbasis data akurat, serta mengedukasi literasi digital masyarakat',
    pengecoh: [
      'Membagikan ulang konten tersebut dengan tambahan pertanyaan agar masyarakat menilai sendiri kebenarannya',
      'Membalas akun penyebar disinformasi dengan komentar emosional di forum terbuka',
      'Menghapus seluruh akun media sosial instansi agar tidak menjadi sasaran perundungan digital',
      'Membiarkan disinformasi menyebar karena penindakan ruang siber hanya menjadi kewenangan aparat penegak hukum',
    ],
    pembahasan: 'Ancaman nonmiliter/hibrida berupa perang informasi menuntut ketahanan literasi digital (kesadaran berbangsa dan bernegara serta kemampuan awal bela negara) dari setiap warga negara dan ASN.',
  },
  {
    topik: '5 Nilai Dasar Bela Negara',
    konteks: 'Seorang peneliti ASN di bidang pangan menolak tawaran gaji berlipat dari perusahaan asing yang mensyaratkan pengalihan hak paten benih unggul lokal hasil risetnya menjadi milik eksklusif asing.',
    pertanyaan: 'Sikap peneliti tersebut merupakan wujud nyata dari nilai dasar Bela Negara terutama pada aspek ....',
    benar: 'Rela berkorban untuk bangsa dan negara serta cinta tanah air dengan menjaga kedaulatan kekayaan intelektual dan ketahanan pangan nasional',
    pengecoh: [
      'Kesiapsiagaan fisik dalam latihan baris-berbaris dan ketangkasan militer',
      'Penolakan terhadap seluruh bentuk kerja sama ilmu pengetahuan internasional',
      'Penerapan sistem ekonomi tertutup tanpa pertukaran teknologi dengan negara sahabat',
      'Kepatuhan prosedural semata pada aturan izin cuti pegawai negeri sipil',
    ],
    pembahasan: 'Menempatkan kepentingan kedaulatan pangan nasional di atas keuntungan finansial pribadi mencerminkan nilai rela berkorban untuk bangsa dan negara serta cinta tanah air.',
  },
  {
    topik: 'Ketahanan Energi & Ekonomi Hijau',
    konteks: 'Indonesia mendorong hilirisasi industri mineral strategis dan transisi energi terbarukan untuk mengurangi ketergantungan impor bahan bakar fosil.',
    pertanyaan: 'Mengapa agenda hilirisasi industri dan transisi energi dipandang sebagai bagian integral dari strategi Bela Negara modern?',
    benar: 'Karena memperkuat kemandirian ekonomi, nilai tambah nasional, serta ketahanan pasokan energi strategis dari kerentanan gejolak geopolitik global',
    pengecoh: [
      'Karena secara otomatis meniadakan kebutuhan anggaran pertahanan militer dalam APBN',
      'Karena bertujuan memutus seluruh hubungan ekspor-impor Indonesia dengan negara maju',
      'Karena seluruh proses pertambangan diserahkan pengelolaannya kepada angkatan bersenjata',
      'Karena energi terbarukan hanya digunakan untuk kebutuhan alat utama sistem senjata',
    ],
    pembahasan: 'Dalam konsep pertahanan nirmiliter (UU No. 3/2002 dan UU No. 23/2019), ketahanan ekonomi, energi, dan teknologi merupakan pilar ketahanan nasional terhadap tekanan eksternal.',
  },
  {
    topik: 'Pasal 27 Ayat (3) & Pasal 30 UUD 1945',
    konteks: 'UUD NRI Tahun 1945 membedakan frasa "upaya bela negara" dan "usaha pertahanan dan keamanan negara".',
    pertanyaan: 'Pernyataan yang paling akurat membedakan ketentuan Pasal 27 ayat (3) dan Pasal 30 ayat (1)–(2) UUD NRI Tahun 1945 adalah ....',
    benar: 'Pasal 27 ayat (3) mengatur hak dan kewajiban setiap warga negara dalam upaya pembelaan negara secara luas (termasuk pengabdian profesi), sedangkan Pasal 30 mengatur usaha pertahanan dan keamanan negara melalui Sishankamrata dengan TNI dan Polri sebagai kekuatan utama',
    pengecoh: [
      'Pasal 27 ayat (3) hanya berlaku bagi aparatur sipil negara, sedangkan Pasal 30 hanya berlaku bagi warga sipil berusia di atas 25 tahun',
      'Pasal 27 ayat (3) mewajibkan dinas militer selama dua tahun, sedangkan Pasal 30 hanya mengatur tugas kepolisian daerah',
      'Kedua pasal tersebut sama-sama menempatkan Polri sebagai kekuatan utama pertahanan luar negeri dan TNI sebagai penegak hukum perdata',
      'Pasal 30 ayat (1) menghapus hak warga negara untuk berpartisipasi sebagai komponen pendukung pertahanan',
    ],
    pembahasan: 'Pasal 27 ayat (3) menegaskan hak dan kewajiban tiap warga negara ikut serta dalam upaya pembelaan negara. Pasal 30 ayat (1)-(4) merinci Sishankamrata: TNI (alat negara mempertahankan, melindungi, memelihara keutuhan & kedaulatan) dan Polri (menjaga keamanan & ketertiban masyarakat, menegakkan hukum).',
  },
  {
    topik: 'Kesiapsiagaan Bencana & Solidaritas Sosial',
    konteks: 'Terjadi bencana banjir bandang di kabupaten tetangga yang memutus akses transportasi dan fasilitas kesehatan.',
    pertanyaan: 'Tindakan paling tepat yang merefleksikan nilai Bela Negara bagi unit kerja pemerintah di daerah sekitar adalah ....',
    benar: 'Mengkoordinasikan bantuan logistik terpadu, relawan terlatih, dan dukungan layanan administratif darurat sesuai mekanisme penanggulangan bencana resmi',
    pengecoh: [
      'Menunggu instruksi tertulis selama beberapa minggu agar tidak terjadi tumpang tindih anggaran perjalanan dinas',
      'Mengirimkan tim dokumentasi untuk publikasi pencitraan instansi sebelum melakukan asesmen kebutuhan korban',
      'Menutup perbatasan wilayah kabupaten agar pengungsi tidak membebani fasilitas kesehatan setempat',
      'Mengumpulkan sumbangan secara acak tanpa berkoordinasi dengan posko BPBD setempat',
    ],
    pembahasan: 'Penanganan bencana nonalam/alam secara terkoordinasi adalah wujud kemampuan awal bela negara, solidaritas kebangsaan, dan pengabdian nyata aparatur negara.',
  },
];

const PILAR_NEGARA_CORE: TwkCaseSeed[] = [
  {
    topik: 'Pasal 1 & Prinsip Negara Hukum',
    konteks: 'Pasal 1 ayat (2) dan (3) UUD NRI Tahun 1945 hasil amandemen menegaskan kedaulatan rakyat dan prinsip negara hukum.',
    pertanyaan: 'Konsekuensi ketatanegaraan paling mendasar dari perubahan Pasal 1 ayat (2) UUD 1945 ("Kedaulatan berada di tangan rakyat dan dilaksanakan menurut Undang-Undang Dasar") adalah ....',
    benar: 'MPR tidak lagi berkedudukan sebagai lembaga tertinggi negara pemegang kedaulatan penuh rakyat; seluruh lembaga tinggi negara sejajar dan dibatasi kewenangannya oleh UUD 1945 (checks and balances)',
    pengecoh: [
      'Presiden bertanggung jawab langsung secara politik kepada MPR melalui pidato pertanggungjawaban tahunan',
      'Dewan Perwakilan Rakyat memiliki kewenangan tertinggi untuk membatalkan putusan Mahkamah Konstitusi',
      'Setiap warga negara dapat mengesahkan rancangan undang-undang secara langsung tanpa keterlibatan parlemen',
      'Mahkamah Agung berperan sebagai lembaga tertinggi yang membawahi Presiden dan DPR',
    ],
    pembahasan: 'Sebelum amandemen, kedaulatan rakyat "dilakukan sepenuhnya oleh MPR" sehingga MPR menjadi lembaga tertinggi negara. Setelah Amandemen III, kedaulatan dilaksanakan menurut UUD 1945 sehingga berlaku prinsip checks and balances antarlembaga negara.',
  },
  {
    topik: 'Kewenangan Mahkamah Konstitusi (Pasal 24C)',
    konteks: 'Pasal 24C ayat (1) dan (2) UUD NRI Tahun 1945 menetapkan kewenangan dan kewajiban Mahkamah Konstitusi (MK).',
    pertanyaan: 'Manakah perkara yang secara konstitusional BUKAN merupakan kewenangan Mahkamah Konstitusi menurut Pasal 24C UUD 1945?',
    benar: 'Menguji peraturan pemerintah, peraturan presiden, atau peraturan daerah terhadap undang-undang',
    pengecoh: [
      'Menguji undang-undang terhadap Undang-Undang Dasar NRI Tahun 1945 pada tingkat pertama dan terakhir',
      'Memutus sengketa kewenangan lembaga negara yang kewenangannya diberikan oleh UUD 1945',
      'Memutus pembubaran partai politik berdasarkan permohonan pemerintah',
      'Memutus perselisihan tentang hasil pemilihan umum secara final dan mengikat',
    ],
    pembahasan: 'Berdasarkan Pasal 24A ayat (1) UUD 1945, pengujian peraturan perundang-undangan di bawah undang-undang (PP, Perpres, Perda) terhadap undang-undang adalah kewenangan Mahkamah Agung (MA), bukan MK.',
  },
  {
    topik: 'Hak Prerogatif Presiden & Pertimbangan Lembaga (Pasal 14)',
    konteks: 'Pasal 14 UUD NRI Tahun 1945 mengatur hak Presiden dalam memberikan grasi, rehabilitasi, amnesti, dan abolisi.',
    pertanyaan: 'Bagaimana mekanisme konstitusional yang tepat dalam Pasal 14 UUD 1945 hasil Amandemen Pertama?',
    benar: 'Presiden memberi grasi dan rehabilitasi dengan memperhatikan pertimbangan Mahkamah Agung, sedangkan amnesti dan abolisi diberikan dengan memperhatikan pertimbangan DPR',
    pengecoh: [
      'Presiden memberi grasi dan amnesti dengan pertimbangan Mahkamah Konstitusi, sedangkan rehabilitasi dengan pertimbangan DPD',
      'Seluruh hak grasi, rehabilitasi, amnesti, dan abolisi wajib memperoleh persetujuan bersama DPR dan MA sebelum ditandatangani',
      'Presiden memberi grasi dan rehabilitasi atas pertimbangan DPR, sedangkan amnesti dan abolisi atas pertimbangan Mahkamah Agung',
      'Pemberian grasi hanya berlaku bagi tindak pidana politik, sedangkan abolisi khusus bagi pelanggaran administratif ASN',
    ],
    pembahasan: 'Pasal 14 ayat (1): Grasi & Rehabilitasi memperhatikan pertimbangan MA (terkait putusan yudikatif individual). Pasal 14 ayat (2): Amnesti & Abolisi memperhatikan pertimbangan DPR (berdimensi politik hukum/massal).',
  },
  {
    topik: 'Pancasila sebagai Ideologi Terbuka',
    konteks: 'Prof. Moerdiono dan pemikiran ketatanegaraan Indonesia merumuskan tiga dimensi keluwesan Pancasila sebagai ideologi terbuka.',
    pertanyaan: 'Ketika perkembangan kecerdasan buatan (AI) dan ekonomi platform menuntut regulasi perlindungan pekerja digital tanpa mengubah nilai luhur Keadilan Sosial, hal itu mencerminkan dimensi Pancasila pada aspek ....',
    benar: 'Dimensi fleksibilitas/realitas dan normatif yang mampu menjabarkan nilai dasar ke dalam norma hukum serta kebijakan publik yang relevan dengan perkembangan zaman',
    pengecoh: [
      'Dimensi dogmatis yang membatasi inovasi teknologi agar seluruh sistem kerja kembali ke pola agraris tradisional',
      'Dimensi utopis yang menunda penerapan keadilan sosial sampai seluruh sektor industri dikuasai negara',
      'Dimensi perubahan nilai dasar Sila Kelima setiap kali terjadi pergantian kabinet pemerintahan',
      'Dimensi konfrontatif yang menolak seluruh instrumen hukum internasional terkait ekonomi digital',
    ],
    pembahasan: 'Sebagai ideologi terbuka, nilai dasar Pancasila (sila 1–5) bersifat tetap, sedangkan nilai instrumental (UU/kebijakan) dan nilai praksis bersifat dinamis mengikuti tantangan zaman.',
  },
  {
    topik: 'Perubahan UUD 1945 (Pasal 37)',
    konteks: 'Pasal 37 UUD NRI Tahun 1945 mengatur syarat ketat perubahan pasal-pasal Undang-Undang Dasar.',
    pertanyaan: 'Ketentuan mana yang secara eksplisit DIKECUALIKAN atau tidak dapat dilakukan perubahan menurut Pasal 37 ayat (5) UUD NRI Tahun 1945?',
    benar: 'Bentuk Negara Kesatuan Republik Indonesia',
    pengecoh: [
      'Masa jabatan anggota Dewan Perwakilan Daerah dan mekanisme pemilihannya',
      'Jumlah kementerian negara dan tata cara pembentukannya dalam kabinet',
      'Besaran alokasi minimal anggaran pendidikan dalam APBN dan APBD',
      'Komposisi keanggotaan Komisi Yudisial serta tata cara pengangkatannya',
    ],
    pembahasan: 'Pasal 37 ayat (5) UUD 1945 menegaskan secara eksplisit: "Khusus mengenai bentuk Negara Kesatuan Republik Indonesia tidak dapat dilakukan perubahan."',
  },
  {
    topik: 'Demokrasi Ekonomi (Pasal 33 UUD 1945)',
    konteks: 'Pasal 33 ayat (4) UUD 1945 memuat prinsip penyelenggaraan perekonomian nasional.',
    pertanyaan: 'Prinsip penyelenggaraan perekonomian nasional menurut Pasal 33 ayat (4) UUD 1945 memadukan nilai kebersamaan dan efisiensi yang berkeadilan dalam kerangka ....',
    benar: 'Demokrasi ekonomi dengan prinsip kebersamaan, efisiensi berkeadilan, berkelanjutan, berwawasan lingkungan, kemandirian, serta menjaga keseimbangan kemajuan dan kesatuan ekonomi nasional',
    pengecoh: [
      'Liberalisme pasar bebas mutlak tanpa intervensi negara pada sektor sumber daya alam strategis',
      'Ekonomi komando terpusat yang menghapus seluruh hak kepemilikan modal oleh badan usaha swasta dan koperasi',
      'Desentralisasi fiskal mutlak yang membebaskan setiap daerah menentukan bea masuk ekspor-impor masing-masing',
      'Privatisi total seluruh cabang produksi yang menguasai hajat hidup orang banyak kepada investor tunggal',
    ],
    pembahasan: 'Pasal 33 ayat (4) UUD 1945 secara eksplisit menyebut 6 prinsip demokrasi ekonomi: kebersamaan, efisiensi berkeadilan, berkelanjutan, berwawasan lingkungan, kemandirian, dan menjaga keseimbangan kemajuan serta kesatuan ekonomi nasional.',
  },
  {
    topik: 'Bhinneka Tunggal Ika & Kitab Sutasoma',
    konteks: 'Semboyan Bhinneka Tunggal Ika berasal dari kakawin Sutasoma karya Mpu Tantular pada masa Majapahit.',
    pertanyaan: 'Dalam merancang kebijakan tata ruang dan fasilitas ibadah di kawasan permukiman baru yang multikultural, penerapan prinsip Bhinneka Tunggal Ika yang paling tepat adalah ....',
    benar: 'Menjamin akses setara serta ruang dialog antarwarga tanpa mengistimewakan kelompok mayoritas maupun meminggirkan kelompok minoritas (prinsip inklusif dan non-diskriminatif)',
    pengecoh: [
      'Menyeragamkan seluruh bentuk ekspresi arsitektur dan tradisi keagamaan ke dalam satu gaya seragam',
      'Memisahkan blok permukiman secara ketat berdasarkan suku dan agama agar interaksi antarwarga tidak terjadi',
      'Membentuk aturan bahwa fasilitas umum hanya dibangun untuk kelompok yang jumlah warganya melebihi 75%',
      'Melarang kegiatan budaya daerah di ruang terbuka guna mencegah kecemburuan sosial',
    ],
    pembahasan: 'Bhinneka Tunggal Ika bersifat inklusif, pluralis, dan tidak sektarian: mengakui keberagaman sebagai realitas sosial yang disatukan dalam prinsip keadilan dan kesetaraan warga negara.',
  },
  {
    topik: 'Otonomi Daerah (Pasal 18 UUD 1945)',
    konteks: 'UU Pemerintahan Daerah dan Pasal 18 UUD 1945 membagi urusan pemerintahan absolut, konkuren, dan umum.',
    pertanyaan: 'Urusan pemerintahan mana yang sepenuhnya menjadi kewenangan Pemerintah Pusat (urusan pemerintahan absolut) dan tidak didesentralisasikan kepada pemerintah daerah?',
    benar: 'Politik luar negeri, pertahanan, keamanan, yustisi, moneter dan fiskal nasional, serta agama',
    pengecoh: [
      'Pendidikan menengah, kesehatan masyarakat, pekerjaan umum, dan penataan ruang kota',
      'Pengelolaan pariwisata daerah, koperasi, usaha mikro, serta ketenagakerjaan lokal',
      'Pelayanan administrasi kependudukan, persampahan, serta perpustakaan daerah',
      'Pertanian pangan lokal, perhubungan darat kabupaten, dan lingkungan hidup daerah',
    ],
    pembahasan: 'Sesuai Pasal 10 UU No. 23 Tahun 2014 tentang Pemerintahan Daerah (turunan Pasal 18 UUD 1945), terdapat 6 urusan pemerintahan absolut milik Pemerintah Pusat: politik luar negeri, pertahanan, keamanan, yustisi, moneter & fiskal nasional, dan agama.',
  },
];

const BAHASA_CORE: TwkCaseSeed[] = [
  {
    topik: 'EYD V: Penulisan Kata Baku & Serapan',
    konteks: 'Dalam penyusunan naskah dinas resmi pemerintah, ketepatan ejaan sesuai EYD Edisi V dan KBBI mutlak diperlukan.',
    pertanyaan: 'Manakah kalimat dinas berikut yang seluruh kata serapan dan gabungannya ditulis secara BAKU menurut EYD V dan KBBI?',
    benar: 'Kementerian menganalisis efektivitas sistem antrean elektronik sebelum mengoordinasikan peluncuran secara serentak.',
    pengecoh: [
      'Kementerian menganalisa efektifitas sistim antrian elektronik sebelum mengkoordinasikan peluncuran secara serentak.',
      'Kementrian menganalisis efektivitas sistem antrian elektronik sebelum mengoordinasikan peluncuran secara serentak.',
      'Kementerian menganalisis efektifitas sistem antrean elektronik sebelum mengkoordinir peluncuran secara serentak.',
      'Kementerian menganalisa efektivitas sistem antrean elektronik sebelum mengoordinasikan peluncuran secara serentak.',
    ],
    pembahasan: 'Bentuk baku KBBI/EYD V: kementerian (bukan kementrian), analisis (bukan analisa), efektivitas (bukan efektifitas), sistem (bukan sistim), antrean (bukan antrian), dan mengoordinasikan (prefiks meN- meluluhkan konsonan k pada koordinasi).',
  },
  {
    topik: 'EYD V: Tanda Koma & Konjungsi Antarklausa',
    konteks: 'Penggunaan tanda koma sering keliru ketika membedakan konjungsi intrakalimat setara pertentangan dengan konjungsi subordinatif.',
    pertanyaan: 'Manakah penggunaan tanda koma yang PALING TEPAT menurut kaidah EYD Edisi V?',
    benar: 'Rancangan peraturan tersebut sudah disetujui pimpinan, sedangkan lampiran teknisnya masih memerlukan verifikasi tim hukum.',
    pengecoh: [
      'Kepala dinas menandatangani surat edaran itu, karena seluruh unit kerja membutuhkannya segera.',
      'Peserta wajib membawa kartu identitas asli, apabila ingin mengikuti verifikasi berkas fisik.',
      'Laporan keuangan telah diaudit inspektorat namun catatan perbaikannya belum ditindaklanjuti.',
      'Seluruh pegawai mengetahui, bahwa batas akhir pelaporan kinerja adalah hari Jumat.',
    ],
    pembahasan: 'Menurut EYD V, tanda koma dipakai sebelum kata penghubung pertentangan seperti "sedangkan", "melainkan", dan "tetapi". Tanda koma tidak dipakai sebelum "karena", "apabila", atau "bahwa" ketika anak kalimat mengikuti induk kalimat.',
  },
  {
    topik: 'Kalimat Efektif (Bebas Pleonasme & Subjek Jelas)',
    konteks: 'Kesalahan umum naskah dinas adalah penggunaan preposisi di awal kalimat yang menghilangkan fungsi subjek serta pengulangan makna (pleonasme).',
    pertanyaan: 'Perhatikan kalimat: "Dalam rapat koordinasi tersebut membahas tentang upaya peningkatan mutu layanan publik." Perbaikan yang paling tepat agar menjadi kalimat efektif adalah ....',
    benar: 'Rapat koordinasi tersebut membahas upaya peningkatan mutu layanan publik.',
    pengecoh: [
      'Dalam rapat koordinasi tersebut membahas upaya peningkatan mutu layanan publik.',
      'Rapat koordinasi tersebut membahas tentang mengenai upaya peningkatan mutu layanan publik.',
      'Di dalam rapat koordinasi tersebut telah membahas akan upaya peningkatan mutu layanan publik.',
      'Tentang rapat koordinasi tersebut membahas upaya peningkatan mutu layanan publik.',
    ],
    pembahasan: 'Penggunaan preposisi "Dalam" di awal mengubah subjek menjadi keterangan sehingga kalimat kehilangan subjek. Kata kerja transitif "membahas" juga langsung diikuti objek tanpa preposisi "tentang".',
  },
  {
    topik: 'EYD V: Penulisan Partikel "pun" dan Gabungan Kata',
    konteks: 'Partikel "pun" ditulis terpisah dari kata yang mendahuluinya, kecuali pada kelompok kata penghubung yang sudah padu.',
    pertanyaan: 'Manakah penulisan partikel "pun" dan gabungan kata yang BENAR sesuai kaidah EYD V?',
    benar: 'Walaupun beban tugas meningkat, ia tidak pernah mengeluh apa pun kendalanya dan selalu siap membantu rekan mana pun.',
    pengecoh: [
      'Walau pun beban tugas meningkat, ia tidak pernah mengeluh apapun kendalanya di unit kerja.',
      'Meskipun demikian, adapun berkas yang hilang tetap harus dicari oleh siapapun petugasnya.',
      'Bagaimanapun juga, satu kalipun ia tidak pernah melanggar aturan disiplin pegawai.',
      'Kendatipun demikian, dokumen itu tidak boleh disebarluaskan oleh siapapun tanpa izin.',
    ],
    pembahasan: '"Walaupun", "meskipun", "adapun", dan "bagaimanapun" termasuk kata penghubung padu (ditulis serangkai), sedangkan "apa pun", "mana pun", "siapa pun", dan "satu kali pun" ditulis terpisah.',
  },
  {
    topik: 'EYD V: Huruf Kapital Gelar, Jabatan, & Geografi',
    konteks: 'Penulisan huruf kapital pada nama jabatan dan unsur geografis bergantung pada diikuti tidaknya nama orang atau nama diri tempat.',
    pertanyaan: 'Kalimat manakah yang menerapkan kaidah huruf kapital secara PALING TEPAT menurut EYD Edisi V?',
    benar: 'Pelantikan Gubernur Jawa Timur berlangsung di Gedung Negara Grahadi dengan dihadiri sejumlah bupati dari wilayah sekitar.',
    pengecoh: [
      'Pelantikan gubernur Jawa Timur berlangsung di gedung Negara Grahadi dengan dihadiri sejumlah Bupati dari wilayah sekitar.',
      'Kapal patroli itu berlayar menyusuri selat Sunda menuju Pelabuhan Merak di bawah pimpinan seorang Laksamana.',
      'Berdasarkan undang-undang nomor 20 tahun 2023, setiap Pegawai Negeri Sipil wajib menjunjung tinggi etika profesi.',
      'Rapat penyusunan Petunjuk Teknis itu dipimpin langsung oleh direktur jenderal anggaran kementerian keuangan.',
    ],
    pembahasan: '"Gubernur Jawa Timur" memakai huruf kapital karena jabatan diikuti nama wilayah/instansi; "sejumlah bupati" ditulis huruf kecil karena tidak diikuti nama orang atau daerah tertentu.',
  },
  {
    topik: 'Penalaran Wacana & Gagasan Utama Tersirat',
    konteks: 'Bacalah kutipan berikut: "Digitalisasi layanan perizinan terbukti memangkas durasi pengurusan dari empat belas hari menjadi dua hari. Namun, survei kepuasan menunjukkan warga pedesaan masih kesulitan mengakses portal daring karena keterbatasan jaringan dan minimnya pendampingan. Akibatnya, sebagian pemohon kembali menggunakan jasa perantara tidak resmi."',
    pertanyaan: 'Simpulan evaluatif yang paling tepat berdasarkan wacana tersebut adalah ....',
    benar: 'Transformasi digital layanan publik belum menjamin pemerataan akses dan hilangnya perantara apabila tidak disertai penguatan infrastruktur jaringan serta pendampingan pengguna di daerah',
    pengecoh: [
      'Sistem perizinan digital sebaiknya dihentikan dan dikembalikan sepenuhnya ke layanan loket manual konvensional',
      'Durasi pengurusan dua hari merupakan penyebab utama munculnya kembali praktik perantara tidak resmi di desa',
      'Seluruh warga pedesaan menolak penggunaan teknologi informasi dalam pengurusan dokumen administrasi negara',
      'Survei kepuasan membuktikan bahwa percepatan waktu layanan tidak berpengaruh terhadap efisiensi birokrasi',
    ],
    pembahasan: 'Wacana memaparkan kontras antara keberhasilan efisiensi waktu dengan kendala aksesibilitas (infrastruktur & literasi) yang memicu kembalinya perantara. Simpulan yang tepat merangkum hubungan sebab-akibat tersebut tanpa melebih-lebihkan.',
  },
];

// Additional verified authentic knowledge vectors to expand each TWK subMateri to 120 genuinely distinct HOTS items!
const UUD_ARTICLES: Array<{
  pasal: string;
  isi: string;
  implikasi: string;
  keliru1: string;
  keliru2: string;
  keliru3: string;
  keliru4: string;
}> = [
  {
    pasal: 'Pasal 7A dan 7B UUD NRI 1945',
    isi: 'Pemberhentian Presiden dan/atau Wakil Presiden dalam masa jabatannya oleh MPR atas usul DPR setelah terlebih dahulu mendapat putusan MK mengenai pelanggaran hukum berupa pengkhianatan terhadap negara, korupsi, penyuapan, tindak pidana berat lainnya, perbuatan tercela, atau tidak lagi memenuhi syarat.',
    implikasi: 'Mekanisme pemakzulan bersifat yuridis-konstitusional melalui tiga lembaga (DPR mengajukan, MK memeriksa/memutus secara hukum, MPR memutus secara politik) sehingga Presiden tidak dapat dijatuhkan hanya karena perbedaan kebijakan politik.',
    keliru1: 'Presiden dapat diberhentikan sewaktu-waktu oleh DPR melalui mosi tidak percaya tanpa putusan Mahkamah Konstitusi.',
    keliru2: 'Mahkamah Agung berwenang memberhentikan Presiden secara langsung tanpa sidang paripurna MPR.',
    keliru3: 'MPR dapat memberhentikan Presiden hanya karena realisasi program kerja tahunan tidak mencapai target RPJMN.',
    keliru4: 'Pemakzulan hanya berlaku apabila disetujui melalui referendum nasional oleh seluruh pemilih terdaftar.',
  },
  {
    pasal: 'Pasal 11 UUD NRI 1945',
    isi: 'Presiden dengan persetujuan DPR menyatakan perang, membuat perdamaian dan perjanjian dengan negara lain, serta perjanjian internasional yang menimbulkan akibat luas dan mendasar bagi kehidupan rakyat dan keuangan negara.',
    implikasi: 'Kewenangan eksekutif di bidang perjanjian internasional strategis dibatasi fungsi pengawasan legislatif (DPR) agar tidak membebani kedaulatan maupun keuangan negara tanpa mandat rakyat.',
    keliru1: 'Presiden berhak mengesahkan perjanjian perdagangan bebas yang mengubah undang-undang nasional tanpa melibatkan DPR.',
    keliru2: 'Deklarasi perang cukup disetujui oleh Panglima TNI tanpa persetujuan Dewan Perwakilan Rakyat.',
    keliru3: 'Setiap perjanjian teknis antaruniversitas wajib memperoleh ratifikasi undang-undang dari MPR.',
    keliru4: 'DPR memiliki kewenangan tunggal merundingkan dan menandatangani perjanjian batas wilayah tanpa Presiden.',
  },
  {
    pasal: 'Pasal 18B ayat (1) dan (2) UUD NRI 1945',
    isi: 'Negara mengakui dan menghormati satuan-satuan pemerintahan daerah yang bersifat khusus atau istimewa serta mengakui dan menghormati kesatuan masyarakat hukum adat beserta hak tradisionalnya sepanjang masih hidup dan sesuai perkembangan masyarakat serta prinsip NKRI.',
    implikasi: 'Desentralisasi asimetris (seperti Aceh, DIY, Jakarta, dan Papua) serta perlindungan hak ulayat masyarakat hukum adat memiliki jaminan konstitusional dalam bingkai Negara Kesatuan.',
    keliru1: 'Setiap provinsi berhak membentuk sistem peradilan pidana terpisah dari prinsip Negara Kesatuan Republik Indonesia.',
    keliru2: 'Hukum adat berlaku di atas kedudukan Undang-Undang Dasar apabila bertentangan dengan prinsip hak asasi manusia.',
    keliru3: 'Status kekhususan daerah menghapus kewajiban pemerintah daerah untuk tunduk pada pengawasan pemerintah pusat.',
    keliru4: 'Masyarakat hukum adat harus membubarkan struktur adatnya agar dapat memperoleh pengakuan administratif negara.',
  },
  {
    pasal: 'Pasal 20 ayat (1)–(5) UUD NRI 1945',
    isi: 'DPR memegang kekuasaan membentuk undang-undang; setiap RUU dibahas oleh DPR dan Presiden untuk mendapat persetujuan bersama, dan apabila RUU yang telah disetujui bersama tidak disahkan Presiden dalam 30 hari, RUU tersebut sah menjadi undang-undang dan wajib diundangkan.',
    implikasi: 'Menghindari kebuntuan legislasi (veto mutlak eksekutif) setelah persetujuan bersama tercapai dalam pembahasan DPR dan Presiden.',
    keliru1: 'Presiden dapat memveto RUU yang sudah disetujui bersama DPR sehingga RUU tersebut otomatis batal selamanya.',
    keliru2: 'RUU yang ditolak pada pembicaraan tingkat pertama dapat langsung disahkan Presiden menjadi undang-undang.',
    keliru3: 'Batas waktu pengesahan RUU yang disetujui bersama adalah 90 hari kerja sebelum otomatis berlaku.',
    keliru4: 'DPD memiliki hak veto penuh untuk membatalkan RUU APBN yang sudah disetujui DPR dan Presiden.',
  },
  {
    pasal: 'Pasal 22 ayat (1)–(3) UUD NRI 1945',
    isi: 'Dalam hal ihwal kegentingan yang memaksa, Presiden berhak menetapkan peraturan pemerintah sebagai pengganti undang-undang (Perppu), yang harus mendapat persetujuan DPR dalam persidangan yang berikut; jika tidak mendapat persetujuan, Perppu tersebut harus dicabut.',
    implikasi: 'Presiden memiliki kewenangan darurat konstitusional yang bersifat sementara dan tetap dikontrol penuh oleh DPR pada masa sidang berikutnya.',
    keliru1: 'Perppu langsung berlaku permanen setara UUD 1945 tanpa perlu persetujuan DPR.',
    keliru2: 'Apabila DPR menolak Perppu, Presiden dapat menerbitkan ulang Perppu identik tanpa pembahasan parlemen.',
    keliru3: 'Perppu hanya dapat diterbitkan oleh Mahkamah Konstitusi saat terjadi kekosongan hukum pidana.',
    keliru4: 'Jika Perppu ditolak DPR, seluruh kebijakan yang telah berjalan otomatis berubah menjadi Peraturan Daerah.',
  },
  {
    pasal: 'Pasal 22E UUD NRI 1945',
    isi: 'Pemilihan umum dilaksanakan secara langsung, umum, bebas, rahasia, jujur, dan adil setiap lima tahun sekali oleh suatu komisi pemilihan umum yang bersifat nasional, tetap, dan mandiri.',
    implikasi: 'Penyelenggara pemilu wajib bebas dari intervensi kekuasaan eksekutif maupun partai politik demi menjamin legitimasi demokrasi elektoral.',
    keliru1: 'Komisi pemilihan umum berada di bawah kendali operasional Kementerian Dalam Negeri saat tahapan pemungutan suara.',
    keliru2: 'Asas luber jurdil hanya berlaku pada pemilihan Presiden dan tidak mencakup pemilihan anggota DPRD.',
    keliru3: 'KPU bersifat ad hoc yang dibubarkan enam bulan setelah pelantikan Presiden terpilih.',
    keliru4: 'Peserta pemilu anggota DPD wajib berasal dari utusan partai politik pemenang pemilu sebelumnya.',
  },
  {
    pasal: 'Pasal 24B UUD NRI 1945',
    isi: 'Komisi Yudisial bersifat mandiri yang berwenang mengusulkan pengangkatan hakim agung dan mempunyai wewenang lain dalam rangka menjaga dan menegakkan kehormatan, keluhuran martabat, serta perilaku hakim.',
    implikasi: 'Menciptakan pengawasan eksternal terhadap kode etik perilaku hakim agar kemerdekaan kekuasaan kehakiman tidak disalahgunakan.',
    keliru1: 'Komisi Yudisial berwenang membatalkan putusan kasasi Mahkamah Agung yang dianggap tidak adil.',
    keliru2: 'Komisi Yudisial bertugas mengangkat dan memberhentikan Jaksa Agung serta Kepala Kepolisian RI.',
    keliru3: 'Komisi Yudisial memeriksa langsung materi perkara pidana tindak pidana korupsi pada tingkat banding.',
    keliru4: 'Anggota Komisi Yudisial diangkat oleh Mahkamah Agung tanpa melibatkan persetujuan DPR.',
  },
  {
    pasal: 'Pasal 28J ayat (1) dan (2) UUD NRI 1945',
    isi: 'Setiap orang wajib menghormati hak asasi manusia orang lain dalam tertib kehidupan bermasyarakat, berbangsa, dan bernegara; dalam menjalankan hak dan kebebasannya setiap orang wajib tunduk kepada pembatasan yang ditetapkan dengan undang-undang demi menjamin pengakuan serta penghormatan atas hak orang lain dan memenuhi tuntutan yang adil sesuai pertimbangan moral, nilai-nilai agama, keamanan, dan ketertiban umum.',
    implikasi: 'Kebebasan sipil dalam UUD 1945 bersifat bertanggung jawab dan bukan kebebasan absolut tanpa batas; pembatasan hak hanya sah melalui undang-undang secara proporsional.',
    keliru1: 'Kebebasan berpendapat bersifat mutlak sehingga tidak dapat dibatasi oleh undang-undang meskipun memuat ujaran kebencian.',
    keliru2: 'Pembatasan hak asasi warga negara cukup ditetapkan melalui surat edaran kepala dinas setempat.',
    keliru3: 'Hak asasi warga negara baru berlaku setelah warga tersebut menyelesaikan kewajiban dinas sipil.',
    keliru4: 'Ketertiban umum dapat dijadikan alasan untuk mencabut hak hidup warga negara tanpa proses peradilan.',
  },
  {
    pasal: 'Pasal 31 ayat (4) UUD NRI 1945',
    isi: 'Negara memprioritaskan anggaran pendidikan sekurang-kurangnya dua puluh persen dari anggaran pendapatan dan belanja negara serta dari anggaran pendapatan dan belanja daerah untuk memenuhi kebutuhan penyelenggaraan pendidikan nasional.',
    implikasi: 'Komitmen konstitusional wajib (mandatory spending) di tingkat pusat maupun daerah guna menjamin pemerataan akses dan kualitas sumber daya manusia Indonesia.',
    keliru1: 'Minimal dua puluh persen anggaran pendidikan hanya diwajibkan bagi pemerintah pusat dan tidak berlaku untuk APBD.',
    keliru2: 'Anggaran pendidikan minimal sepuluh persen dari total belanja rutin pegawai kementerian.',
    keliru3: 'Alokasi 20% tersebut hanya boleh digunakan untuk pembangunan gedung sekolah dan tidak mencakup tunjangan guru.',
    keliru4: 'Pemerintah daerah bebas menurunkan anggaran pendidikan di bawah 20% saat terjadi defisit belanja pariwisata.',
  },
  {
    pasal: 'Pasal 34 ayat (1)–(3) UUD NRI 1945',
    isi: 'Fakir miskin dan anak-anak yang terlantar dipelihara oleh negara; negara mengembangkan sistem jaminan sosial bagi seluruh rakyat dan memberdayakan masyarakat yang lemah dan tidak mampu sesuai dengan martabat kemanusiaan; negara bertanggung jawab atas penyediaan fasilitas pelayanan kesehatan dan fasilitas pelayanan umum yang layak.',
    implikasi: 'Landasan negara kesejahteraan (welfare state) Indonesia yang mewajibkan kebijakan perlindungan sosial, layanan kesehatan publik, dan pemberdayaan kelompok rentan secara bermartabat.',
    keliru1: 'Pemeliharaan anak terlantar sepenuhnya menjadi tanggung jawab lembaga amal swasta tanpa kewajiban anggaran negara.',
    keliru2: 'Sistem jaminan sosial nasional hanya ditujukan bagi pegawai negeri dan pekerja sektor formal berpenghasilan tinggi.',
    keliru3: 'Penyediaan fasilitas kesehatan layak merupakan pilihan kebijakan sukarela bagi pemerintah kabupaten/kota.',
    keliru4: 'Pemberdayaan kelompok tidak mampu dilakukan dengan mewajibkan mereka melepaskan hak pilih dalam pemilu.',
  },
];

const SILA_CASES: Array<{
  sila: string;
  butir: string;
  skenario: string;
  benar: string;
  pengecoh: [string, string, string, string];
  pembahasan: string;
}> = [
  {
    sila: 'Sila ke-1: Ketuhanan Yang Maha Esa',
    butir: 'Membina kerukunan hidup di antara sesama umat beragama dan tidak memaksakan suatu agama dan kepercayaan kepada orang lain',
    skenario: 'Di sebuah kantor pelayanan publik, terdapat pemohon layanan yang meminta ruang tenang sementara untuk beribadah di sela waktu tunggu antrean panjang, sementara rekan petugas lain keberatan karena berbeda keyakinan.',
    benar: 'Memfasilitasi ruang ibadah yang layak secara inklusif tanpa mengganggu alur pelayanan publik dan mengedukasi rekan kerja tentang penghormatan kebebasan beribadah',
    pengecoh: [
      'Menolak permintaan tersebut agar seluruh ruangan kantor bebas dari aktivitas keagamaan apa pun',
      'Meminta pemohon tersebut pindah mengurus dokumen di instansi lain yang mayoritas pegawainya seagama',
      'Menghentikan seluruh layanan loket bagi semua warga selama satu jam setiap kali ada yang beribadah',
      'Memberikan prioritas langsung melompati antrean tanpa prosedur hanya karena alasan keyakinan tertentu',
    ],
    pembahasan: 'Pengamalan Sila ke-1 dan Pasal 29 ayat (2) UUD 1945 menjamin penghormatan atas kebebasan menjalankan ibadah secara harmonis tanpa merugikan hak warga lain.',
  },
  {
    sila: 'Sila ke-2: Kemanusiaan yang Adil dan Beradab',
    butir: 'Mengakui persamaan derajat, persamaan hak dan kewajiban asasi setiap manusia tanpa membeda-bedakan suku, keturunan, agama, kedudukan sosial, maupun kondisi disabilitas',
    skenario: 'Seorang warga penyandang tunarungu datang mengurus berkas administrasi, namun kantor belum menyediakan juru bahasa isyarat khusus di loket.',
    benar: 'Melayani dengan sabar dan bermartabat menggunakan media komunikasi tertulis atau alat bantu visual yang mudah dipahami, sambil mengusulkan penyediaan fasilitas layanan inklusif',
    pengecoh: [
      'Meminta warga tersebut pulang dan baru kembali apabila didampingi anggota keluarga',
      'Mengalihkan berkasnya ke antrean terakhir agar tidak memperlambat target waktu layanan harian',
      'Berbicara dengan nada tinggi berulang kali di depan umum hingga warga lain menoleh',
      'Meminta surat keterangan sehat tambahan yang tidak tercantum dalam SOP pelayanan standar',
    ],
    pembahasan: 'Sila ke-2 menuntut perlakuan manusiawi yang adil dan menjunjung tinggi martabat setiap insan, termasuk pemenuhan hak aksesibilitas bagi penyandang disabilitas.',
  },
  {
    sila: 'Sila ke-3: Persatuan Indonesia',
    butir: 'Menempatkan persatuan, kesatuan, serta kepentingan dan keselamatan bangsa dan negara sebagai kepentingan bersama di atas kepentingan pribadi dan golongan',
    skenario: 'Terjadi polemik rencana relokasi pasar tradisional yang memicu sentimen antarkelompok etnis pedagang dan mengancam keharmonisan kota.',
    benar: 'Membuka forum mediasi partisipatif yang adil bagi seluruh perwakilan pedagang berdasarkan kriteria objektif dan mencegah narasi provokatif berbasis identitas golongan',
    pengecoh: [
      'Membagikan kios baru dengan memprioritaskan kelompok pedagang yang memiliki kedekatan kesukuan dengan pejabat daerah',
      'Menutup akses dialog publik dan langsung menggusur pasar secara sepihak di malam hari',
      'Membiarkan konflik horizontal berlangsung agar salah satu kelompok mengundurkan diri sendiri',
      'Membuat kebijakan relokasi terpisah secara permanen berdasarkan latar belakang suku pedagang',
    ],
    pembahasan: 'Pengamalan Sila ke-3 mengutamakan keutuhan sosial dan kepentingan umum melampaui sentimen kesukuan/golongan melalui penyelesaian yang adil dan mempersatukan.',
  },
  {
    sila: 'Sila ke-4: Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan',
    butir: 'Mengutamakan musyawarah untuk mufakat dengan semangat kekeluargaan serta menghormati keputusan yang telah disepakati bersama secara iktikad baik',
    skenario: 'Dalam rapat penyusunan jadwal kerja shift layanan 24 jam, usulan seorang pegawai senior kalah suara dalam musyawarah mufakat yang dihadiri seluruh anggota tim.',
    benar: 'Menerima dan melaksanakan hasil keputusan rapat secara profesional penuh tanggung jawab, serta memberi masukan konstruktif pada evaluasi berkala berikutnya',
    pengecoh: [
      'Menolak menjalankan jadwal baru dan tetap bekerja sesuai jadwal lama sebagai bentuk protes pribadi',
      'Mengajak beberapa pegawai muda memboikot rapat berikutnya karena usulannya tidak dipilih',
      'Mengubah jadwal shift secara sepihak tanpa memberi tahu koordinator tim',
      'Menyebarkan ketidaksetujuan keputusan rapat internal ke pihak eksternal untuk mencari dukungan',
    ],
    pembahasan: 'Sila ke-4 mengajarkan kedewasaan berdemokrasi: menyampaikan pendapat secara bijaksana dalam forum musyawarah dan menghormati serta melaksanakan keputusan bersama dengan penuh tanggung jawab.',
  },
  {
    sila: 'Sila ke-5: Keadilan Sosial bagi Seluruh Rakyat Indonesia',
    butir: 'Menjaga keseimbangan antara hak dan kewajiban, menghormati hak milik orang lain, serta tidak bersikap boros dan bergaya hidup mewah (fleksing) yang mencederai rasa keadilan publik',
    skenario: 'Seorang ASN menerima fasilitas kendaraan dinas operasional untuk memperlancar tugas lapangan pengawasan infrastruktur desa terpencil.',
    benar: 'Menggunakan kendaraan dinas tersebut secara disiplin semata-mata untuk kepentingan dinas dan menjaga perawatannya agar efisien bagi keuangan negara',
    pengecoh: [
      'Menggunakan kendaraan dinas pada akhir pekan untuk liburan keluarga asalkan biaya bahan bakar ditanggung pribadi',
      'Mengganti pelat nomor dinas menjadi pelat hitam pribadi agar bebas dipakai untuk keperluan usaha sampingan',
      'Meminjamkan kendaraan dinas tersebut kepada kerabat sebagai bentuk balas budi keluarga',
      'Membiarkan kendaraan dinas tidak terawat karena biaya perbaikan tetap ditanggung oleh anggaran kantor',
    ],
    pembahasan: 'Sila ke-5 menekankan keseimbangan hak dan kewajiban serta tanggung jawab atas aset publik demi keadilan sosial dan kemanfaatan bersama.',
  },
];

const EYD_PAIRS: Array<{
  salah: string;
  benar: string;
  alasan: string;
}> = [
  { salah: 'apotik, praktek, kwitansi', benar: 'apotek, praktik, kuitansi', alasan: 'Menurut KBBI/EYD V, bentuk baku adalah apotek, praktik, dan kuitansi.' },
  { salah: 'resiko, ijin, kwalitas', benar: 'risiko, izin, kualitas', alasan: 'Kata baku bahasa Indonesia adalah risiko, izin, dan kualitas.' },
  { salah: 'obyek, subyek, jadwal -> jadual', benar: 'objek, subjek, jadwal', alasan: 'Bentuk serapan baku memakai huruf j (objek, subjek) dan w (jadwal).' },
  { salah: 'merubah, menterjemahkan, mensukseskan', benar: 'mengubah, menerjemahkan, menyukseskan', alasan: 'Kata dasar ubah + meN- menjadi mengubah; terjemah menjadi menerjemahkan; sukses luluh menjadi menyukseskan.' },
  { salah: 'nasehat, hakekat, kaedah', benar: 'nasihat, hakikat, kaidah', alasan: 'Bentuk baku dalam KBBI mengikuti vokal i: nasihat, hakikat, dan kaidah.' },
  { salah: 'sekedar, standardisasi -> standarisasi, analisa', benar: 'sekadar, standardisasi, analisis', alasan: 'Bentuk baku: sekadar (dari kadar), standardisasi (bukan standarisasi), analisis (bukan analisa).' },
  { salah: 'aktifitas, kreatip, produktifitas', benar: 'aktivitas, kreatif, produktivitas', alasan: 'Akhiran serapan -tas memakai v (aktivitas, produktivitas), sedangkan kata sifat memakai f (kreatif).' },
  { salah: 'atlit, propinsi, bis', benar: 'atlet, provinsi, bus', alasan: 'Kata baku resmi dalam KBBI adalah atlet, provinsi, dan bus.' },
  { salah: 'diantaranya, disana, daripada itu (tempat)', benar: 'di antaranya, di sana, di atasnya', alasan: 'Kata depan "di" yang menunjukkan tempat/posisi ditulis terpisah dari kata yang mengikutinya.' },
  { salah: 'mensosialisasikan, mengkritik -> mengeritik, mempesona', benar: 'menyosialisasikan, mengkritik, memesona', alasan: 'Konsonan tunggal k, p, t, s luluh (sosialisasi → menyosialisasikan, pesona → memesona), sedangkan gugus konsonan kr tidak luluh (mengkritik).' },
  { salah: 'ekstrim, komplek, tehnologi', benar: 'ekstrem, kompleks, teknologi', alasan: 'Bentuk serapan baku: ekstrem, kompleks, dan teknologi.' },
  { salah: 'cidera, jaman, karir', benar: 'cedera, zaman, karier', alasan: 'Bentuk baku dalam KBBI adalah cedera, zaman, dan karier.' },
];

function expandCoreTo120(
  subMateri: SubMateriTWK,
  prefix: string,
  seeds: TwkCaseSeed[],
  rng: () => number,
  extraBuilder: (idx: number) => TwkCaseSeed
): SoalCPNS[] {
  const list: SoalCPNS[] = [];
  for (let i = 0; i < 120; i++) {
    const id = `${prefix}-${String(i + 1).padStart(3, '0')}`;
    if (i < seeds.length) {
      const s = seeds[i];
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TWK',
          subMateri,
          topik: s.topik,
          pertanyaan: `${s.konteks} ${s.pertanyaan}`,
          benar: s.benar,
          pengecoh: s.pengecoh,
          pembahasan: s.pembahasan,
          rng,
        })
      );
    } else {
      const s = extraBuilder(i - seeds.length);
      list.push(
        buildSoalObjective({
          id,
          kategori: 'TWK',
          subMateri,
          topik: s.topik,
          pertanyaan: s.konteks ? `${s.konteks} ${s.pertanyaan}` : s.pertanyaan,
          benar: s.benar,
          pengecoh: s.pengecoh,
          pembahasan: s.pembahasan,
          rng,
        })
      );
    }
  }
  return list;
}

export function generateAllTwk(): SoalCPNS[] {
  const rng = createRng(20250202);

  // 1. NASIONALISME (120)
  const nasExtra = (k: number): TwkCaseSeed => {
    const scenarios = [
      {
        topik: 'Sejarah Pergerakan & Persatuan',
        konteks: `Dalam kajian historis pergerakan nasional edisi ke-${k + 1}, perbandingan strategi sebelum dan sesudah 1908 menunjukkan pergeseran fundamental.`,
        pertanyaan: `Mengapa perjuangan bangsa Indonesia pasca-1908 lebih efektif mendorong lahirnya kesadaran berbangsa dibandingkan perlawanan bersenjata sebelum abad ke-20?`,
        benar: `Karena digerakkan melalui organisasi modern berskala lintas daerah, media pers nasional, serta diplomasi intelektual yang menumbuhkan identitas Indonesia bersama`,
        pengecoh: [
          `Karena pemerintah kolonial sepenuhnya menghentikan penangkapan tokoh pergerakan setelah tahun 1908`,
          `Karena seluruh kerajaan Nusantara langsung menyerahkan kedaulatannya kepada satu organisasi pemuda`,
          `Karena persenjataan modern dibagikan secara merata oleh Liga Bangsa-Bangsa kepada organisasi pergerakan`,
          `Karena perlawanan sebelum 1908 tidak pernah melibatkan tokoh masyarakat ataupun ulama daerah`,
        ],
        pembahasan: `Sebelum 1908 perlawanan bersifat kedaerahan dan bergantung pada figur lokal. Pasca-1908 lahir organisasi modern (Budi Utomo, Sarekat Islam, Indische Partij, Perhimpunan Indonesia) yang menyatukan visi kebangsaan.`,
      },
      {
        topik: 'Penerapan Nasionalisme ASN dalam Layanan Publik',
        konteks: `Di unit kerja layanan publik regional #${k + 1}, seorang ASN menghadapi dilema antara mendahulukan permintaan koleganya dari daerah asal atau melayani sesuai antrean digital.`,
        pertanyaan: `Tindakan yang paling tepat menggambarkan jiwa nasionalisme seorang ASN yang bebas dari primordialisme sempit adalah ....`,
        benar: `Memberikan pelayanan yang adil, transparan, dan setara kepada seluruh warga negara berdasarkan sistem antrean resmi tanpa memandang kesamaan suku atau daerah asal`,
        pengecoh: [
          `Mendahulukan kolega satu daerah asal secara diam-diam di luar jam loket agar tidak terlihat warga lain`,
          `Membuat loket khusus berdasarkan asal provinsi pemohon untuk mempercepat verifikasi identitas`,
          `Menolak melayani kolega tersebut sama sekali meskipun ia sudah mengantre secara resmi sejak pagi`,
          `Menyerahkan seluruh berkas pemohon daerah tertentu kepada staf honorer agar tidak menimbulkan kecurigaan`,
        ],
        pembahasan: `Nasionalisme ASN menempatkan kepentingan bangsa dan kesetaraan seluruh warga negara di atas ikatan primordialisme kedaerahan.`,
      },
      {
        topik: 'Diplomasi Budaya & Produk Lokal',
        konteks: `Dalam forum pameran inovasi pelayanan tingkat kabupaten #${k + 1}, panitia menyusun materi promosi daerah dan suvenir resmi instansi.`,
        pertanyaan: `Pendekatan yang paling strategis untuk memadukan nasionalisme budaya dengan penguatan ekonomi rakyat dalam kegiatan tersebut adalah ....`,
        benar: `Menggandeng perajin UMKM lokal dengan menampilkan kekayaan motif serta narasi sejarah daerah yang terhubung dalam identitas Nusantara`,
        pengecoh: [
          `Mengimpor produk massal luar negeri yang diberi stiker logo instansi demi menekan biaya anggaran',`,
          `Mewajibkan seluruh tamu undangan menandatangani surat pernyataan hanya memakai produk daerah setempat`,
          `Menghilangkan ciri khas budaya lokal agar tampilan pameran terlihat seragam dengan standar negara asing`,
          `Menunjuk satu vendor besar dari luar negeri tanpa membuka partisipasi bagi pelaku usaha lokal`,
        ],
        pembahasan: `Mempromosikan karya UMKM lokal dan narasi kebudayaan daerah dalam bingkai persatuan Indonesia menguatkan jati diri bangsa sekaligus menggerakkan ekonomi kerakyatan.`,
      },
      {
        topik: 'Pelestarian Bahasa Daerah & Persatuan',
        konteks: `Seorang penyuluh lapangan ditempatkan pada wilayah adat yang mayoritas penduduk lanjut usianya lebih fasih berkomunikasi menggunakan bahasa daerah setempat (kasus wilayah #${k + 1}).`,
        pertanyaan: `Bagaimana sikap nasionalis yang tepat bagi penyuluh ASN agar materi kebijakan nasional tetap tersampaikan akurat sekaligus menghormati budaya lokal?`,
        benar: `Menyusun dokumen resmi tetap dalam bahasa Indonesia baku, sambil mempelajari ungkapan kunci setempat atau melibatkan penerjemah lokal agar warga memahami substansi kebijakan dengan baik`,
        pengecoh: [
          `Menghapus seluruh istilah lokal dalam sosialisasi lisan dan memaksa warga lanjut usia berbicara bahasa Indonesia baku',`,
          `Mengubah seluruh naskah peraturan resmi pemerintah ke dalam aksara daerah tanpa versi bahasa Indonesia',`,
          `Menghentikan program penyuluhan sampai seluruh warga mengikuti kursus bahasa nasional terlebih dahulu',`,
          `Menyerahkan tugas penyuluhan kepada pihak swasta agar instansi tidak berinteraksi langsung dengan warga`,
        ],
        pembahasan: `Bahasa Indonesia adalah bahasa negara dan persatuan, sementara bahasa daerah dilindungi sebagai kekayaan budaya nasional (Pasal 32 ayat 2 UUD 1945). Komunikasi efektif tetap menghormati warga lokal tanpa mengabaikan standar dokumen negara.`,
      },
      {
        topik: 'Ketahanan Pangan & Kemandirian Bangsa',
        konteks: `Menghadapi fluktuasi harga pangan global (simulasi kebijakan #${k + 1}), dinas pertanian diminta merumuskan langkah pemberdayaan petani lokal.`,
        pertanyaan: `Kebijakan mana yang paling mencerminkan semangat nasionalisme ekonomi dan kemandirian bangsa?`,
        benar: `Memperkuat pendampingan teknologi benih unggul lokal, akses pembiayaan petani, serta penyerapan hasil panen dalam negeri melalui rantai distribusi adil`,
        pengecoh: [
          `Membuka keran impor pangan besar-besaran sepanjang tahun tanpa memperhatikan musim panen petani lokal`,
          `Melarang petani menjual hasil panen ke daerah lain agar stok di satu kecamatan saja tetap murah`,
          `Mengalihkan seluruh lahan pertanian produktif menjadi kawasan industri pergudangan barang impor`,
          `Menghapus penyuluhan pertanian lapangan karena dianggap tidak relevan dengan era perdagangan bebas`,
        ],
        pembahasan: `Kemandirian pangan merupakan wujud kedaulatan ekonomi dan nasionalisme substantif yang berpihak pada kesejahteraan produsen domestik serta ketahanan nasional.`,
      },
    ];
    const base = scenarios[k % scenarios.length];
    return {
      ...base,
      pengecoh: base.pengecoh.map((x) => x.replace(/',$/, '')) as [string, string, string, string],
    };
  };

  // 2. INTEGRITAS (120)
  const intExtra = (k: number): TwkCaseSeed => {
    const cases = [
      {
        topik: 'Manajemen Benturan Kepentingan',
        konteks: `Pada proses seleksi tenaga ahli (skenario evaluasi #${k + 1}), tim penilai mendapati salah satu peserta adalah keponakan dari ketua tim penilai sendiri.`,
        pertanyaan: `Prinsip tata kelola integritas apa yang paling utama diterapkan agar proses seleksi tetap kredibel di mata publik?`,
        benar: `Transparansi deklarasi konflik kepentingan serta pengunduran diri ketua tim dari tahap penilaian peserta yang memiliki hubungan keluarga`,
        pengecoh: [
          `Merahasiakan hubungan keluarga tersebut dan berjanji memberi nilai secara objektif di dalam hati`,
          `Menggugurkan keponakan tersebut pada tahap administrasi meskipun seluruh syarat kompetensinya terpenuhi`,
          `Meminta anggota tim lain menaikkan skor peserta lain secara seragam agar persaingan terasa adil`,
          `Melanjutkan penilaian seperti biasa karena keponakan tidak termasuk anggota keluarga inti satu kartu keluarga`,
        ],
        pembahasan: `Deklarasi benturan kepentingan (conflict of interest) dan mekanisme recusal (menarik diri dari keputusan) mencegah bias sekaligus menjaga kepercayaan publik terhadap objektivitas lembaga.`,
      },
      {
        topik: 'Kejujuran Pelaporan Kinerja',
        konteks: `Menjelang audit kinerja tahunan (studi kasus #${k + 1}), seorang kepala seksi menyadari dua indikator capaian program hanya mencapai 78% dari target 95%.`,
        pertanyaan: `Sikap aparatur yang berintegritas tinggi menghadapi kesenjangan capaian tersebut adalah ....`,
        benar: `Melaporkan angka capaian riil 78% secara jujur disertai analisis akar masalah kendala lapangan serta rencana aksi perbaikan terukur`,
        pengecoh: [
          `Menyesuaikan data dukung laporan agar terlihat mencapai 96% demi mempertahankan predikat kinerja unit kerja',`,
          `Menghapus dua indikator tersebut dari dokumen laporan tahunan sebelum diperiksa tim auditor`,
          `Menyalahkan unit kerja lain di dalam laporan tanpa menyertakan bukti kendala operasional yang valid`,
          `Menunda penyerahan laporan hingga masa audit berakhir agar tidak memperoleh catatan evaluasi`,
        ],
        pembahasan: 'Nilai kejujuran dan tanggung jawab (nilai antikorupsi KPK & BerAKHLAK) menuntut pelaporan berbasis data faktual agar evaluasi kebijakan benar-benar menyentuh akar persoalan.',
      },
      {
        topik: 'Penolakan Pungutan Liar (Saber Pungli)',
        konteks: `Di unit pelayanan perizinan (kasus pengawasan #${k + 1}), seorang pemohon menyelipkan amplop berisi uang tunai di dalam map berkas dengan alasan "uang terima kasih percepatan".`,
        pertanyaan: `Respons paling tepat yang mencerminkan integritas dan kepastian layanan tanpa pungli adalah ....`,
        benar: `Mengembalikan amplop tersebut secara sopan namun tegas di tempat, menjelaskan bahwa seluruh layanan bebas biaya di luar tarif resmi, dan tetap memproses berkas sesuai SOP`,
        pengecoh: [
          `Menerima amplop tersebut lalu memasukkannya ke kas sosial kantor untuk kegiatan rekreasi pegawai`,
          `Menolak berkas permohonan warga tersebut karena dianggap berupaya menyuap petugas loket`,
          `Menyimpan amplop tersebut terlebih dahulu dan baru mengembalikannya setelah izin selesai diterbitkan`,
          `Meminta pemohon mentransfer dana tersebut ke rekening koperasi pegawai agar tidak berbentuk uang tunai`,
        ],
        pembahasan: `Pelayanan berintegritas menuntut penolakan tegas atas imbalan tidak sah tanpa menghambat hak pemohon yang telah memenuhi persyaratan resmi.`,
      },
      {
        topik: 'Etika Penggunaan Aset & Jam Kerja',
        konteks: `Seorang pegawai memiliki usaha daring pribadi yang cukup ramai dan sering memanfaatkan jaringan internet kantor serta jam kerja untuk mengemas pesanan (kasus #${k + 1}).`,
        pertanyaan: `Mengapa perilaku tersebut bertentangan dengan nilai integritas dan disiplin ASN menurut PP No. 94 Tahun 2021?`,
        benar: `Karena mencampuradukkan kepentingan komersial pribadi dengan jam kerja serta fasilitas negara yang dibiayai pajak masyarakat untuk pelayanan publik`,
        pengecoh: [
          `Karena pegawai negeri sipil dilarang keras memiliki anggota keluarga yang berwirausaha di sektor daring`,
          `Karena jaringan internet kantor hanya boleh dipakai apabila kecepatan unduhnya di bawah batas tertentu`,
          `Karena setiap usaha daring pegawai wajib menyetorkan sebagian omzetnya kepada bendahara unit kerja',`,
          `Karena pengemasan barang pribadi di kantor hanya diperbolehkan apabila dilakukan pada hari Senin dan Rabu`,
        ],
        pembahasan: `PP No. 94 Tahun 2021 tentang Disiplin PNS melarang penyalahgunaan wewenang, jam kerja, dan barang milik negara untuk kepentingan pribadi atau pihak lain.`,
      },
    ];
    const base = cases[k % cases.length];
    return {
      ...base,
      pengecoh: base.pengecoh.map((x) => x.replace(/',$/, '')) as [string, string, string, string],
    };
  };

  // 3. BELA NEGARA (120)
  const bnExtra = (k: number): TwkCaseSeed => {
    const cases = [
      {
        topik: 'Ketahanan Siber & Keamanan Informasi',
        konteks: `Dalam simulasi ancaman siber instansi ke-${k + 1}, seorang pegawai menerima surel mencurigakan (phishing) yang meminta verifikasi kata sandi portal kepegawaian nasional.`,
        pertanyaan: `Tindakan paling tepat yang mencerminkan kemampuan awal bela negara pada ranah keamanan siber adalah ....`,
        benar: `Tidak mengeklik tautan mencurigakan, segera melaporkan insiden ke tim CSIRT/pengelola TI instansi, dan memastikan autentikasi dua faktor aktif`,
        pengecoh: [
          `Membuka tautan tersebut melalui ponsel pribadi terlebih dahulu untuk memastikan keaslian tampilannya`,
          `Meneruskan surel tersebut ke grup WhatsApp seluruh pegawai agar setiap orang mencoba masuk masing-masing`,
          `Mengganti kata sandi dengan tanggal lahir agar mudah diingat apabila terjadi peretasan akun`,
          `Membiarkan surel tersebut tanpa melapor karena merasa akun pribadinya belum mengalami kerugian`,
        ],
        pembahasan: `Kewaspadaan terhadap serangan siber (phishing/ransomware) dan pelaporan cepat ke tim keamanan informasi merupakan bagian penting pertahanan nirmiliter di era digital.`,
      },
      {
        topik: 'Pencegahan Narkotika & Ketahanan Generasi',
        konteks: `Meningkatnya peredaran gelap narkotika di kawasan penyangga perkotaan (kasus #${k + 1}) menjadi ancaman serius bagi produktivitas generasi muda.`,
        pertanyaan: `Mengapa pemberantasan dan pencegahan penyalahgunaan narkotika dikategorikan sebagai agenda strategis Bela Negara?',`,
        benar: `Karena narkotika merupakan ancaman nonmiliter berdaya rusak jangka panjang yang melemahkan kualitas sumber daya manusia, ketahanan keluarga, dan daya saing bangsa`,
        pengecoh: [
          `Karena penanggulangan narkotika hanya bertujuan meningkatkan pendapatan denda pidana pengadilan negeri`,
          `Karena seluruh pengguna narkotika secara otomatis kehilangan status kewarganegaraannya menurut UUD 1945',`,
          `Karena rehabilitasi korban narkotika menggantikan tugas TNI dalam menjaga wilayah perbatasan darat`,
          `Karena peredaran narkotika hanya berdampak pada sektor hiburan malam dan tidak memengaruhi sektor publik`,
        ],
        pembahasan: `Ancaman nirmiliter (ancaman berdimensi sosial-kemanusiaan) seperti narkotika merusak ketahanan nasional dari dalam sehingga penanggulangannya memerlukan sinergi negara dan masyarakat.`,
      },
      {
        topik: 'Kesadaran Berbangsa & Ketaatan Pajak',
        konteks: `Seorang konsultan usaha kecil kerap menyarankan kliennya memecah omzet ke beberapa rekening pribadi untuk menghindari kewajiban perpajakan (kasus #${k + 1}).`,
        pertanyaan: `Ditinjau dari prinsip Bela Negara, mengapa kepatuhan membayar pajak secara jujur dan akurat merupakan bentuk bela negara warga sipil?`,
        benar: `Karena pajak merupakan sumber utama pembiayaan kedaulatan negara, pertahanan, infrastruktur publik, pendidikan, dan perlindungan sosial rakyat`,
        pengecoh: [
          `Karena pembayar pajak terbesar berhak menentukan alokasi anggaran pertahanan secara langsung di parlemen',`,
          `Karena pembayaran pajak hanya diwajibkan bagi warga negara yang belum mengikuti program Komponen Cadangan`,
          `Karena seluruh penerimaan pajak negara disimpan di luar negeri sebagai dana cadangan darurat perang',`,
          `Karena tanpa membayar pajak seorang warga dilarang menggunakan bahasa Indonesia dalam dokumen hukum`,
        ],
        pembahasan: `Membayar pajak sesuai ketentuan (Pasal 23A UUD 1945) adalah wujud nyata sadar berbangsa dan bernegara serta rela berkorban mendukung kemandirian pembiayaan negara.`,
      },
      {
        topik: 'Diplomasi & Ketahanan Maritim',
        konteks: `Di wilayah perairan zona ekonomi eksklusif (ZEE) Indonesia (kasus pengawasan maritim #${k + 1}), ditemukan kapal asing melakukan penangkapan ikan ilegal tanpa izin.`,
        pertanyaan: `Landasan hukum internasional dan konstitusional yang memberi hak berdaulat Indonesia mengelola serta menindak pelanggaran sumber daya alam di ZEE (200 mil laut) adalah ....`,
        benar: `Konvensi Hukum Laut PBB (UNCLOS 1982) yang diratifikasi melalui UU No. 17 Tahun 1985 serta prinsip kedaulatan pengelolaan kekayaan alam Pasal 33 ayat (3) UUD 1945`,
        pengecoh: [
          `Ordonansi Laut Teritorial 1939 warisan pemerintah kolonial Belanda tentang batas perairan 3 mil',`,
          `Perjanjian perdagangan bebas regional yang membebaskan kapal negara sahabat mengeksploitasi ZEE tanpa izin`,
          `Keputusan kepala pelabuhan setempat tanpa memerlukan dasar hukum nasional maupun konvensi PBB',`,
          `Hak lintas damai yang mengizinkan kapal asing melakukan penangkapan ikan selama tidak berlabuh di darat`,
        ],
        pembahasan: `Indonesia memiliki hak berdaulat (sovereign rights) untuk mengeksplorasi, mengeksploitasi, mengonservasi, dan mengelola sumber daya alam di ZEE sejauh 200 mil laut sesuai UNCLOS 1982.`,
      },
    ];
    const base = cases[k % cases.length];
    return {
      ...base,
      pertanyaan: base.pertanyaan.replace(/',$/, ''),
      pengecoh: base.pengecoh.map((x) => x.replace(/',$/, '')) as [string, string, string, string],
    };
  };

  // 4. PILAR NEGARA (120) — mixes 10 UUD articles × multiple HOTS lenses + 5 Sila cases × variants
  const pilExtra = (k: number): TwkCaseSeed => {
    if (k < 60) {
      const art = UUD_ARTICLES[k % UUD_ARTICLES.length];
      const lens = Math.floor(k / UUD_ARTICLES.length) % 6;
      const lensPrompts = [
        `Berdasarkan ketentuan ${art.pasal}, analisis ketatanegaraan manakah yang paling akurat?`,
        `Dalam praktik penyelenggaraan negara modern, bagaimana ${art.pasal} menjamin prinsip checks and balances dan kepastian konstitusi?`,
        `Seorang analis kebijakan mengkaji penerapan ${art.pasal} dalam kasus pemerintahan. Manakah pernyataan yang sesuai dengan substansi konstitusi?`,
        `Apabila terjadi perdebatan kewenangan terkait ${art.pasal}, rujukan normatif mana yang benar menurut UUD NRI Tahun 1945?`,
        `Dalam konteks Amandemen UUD NRI Tahun 1945, makna substantif dari ${art.pasal} tergambar pada pernyataan ....`,
        `Manakah simpulan yuridis yang paling tepat mencerminkan amanat ${art.pasal}?`,
      ];
      return {
        topik: art.pasal,
        konteks: `Ketentuan konstitusi menegaskan: "${art.isi}"`,
        pertanyaan: lensPrompts[lens],
        benar: art.implikasi,
        pengecoh: [art.keliru1, art.keliru2, art.keliru3, art.keliru4],
        pembahasan: `Mengacu pada ${art.pasal}, ${art.isi} Oleh karena itu, implikasi yang benar adalah: ${art.implikasi}`,
      };
    } else {
      const s = SILA_CASES[(k - 60) % SILA_CASES.length];
      const variant = Math.floor((k - 60) / SILA_CASES.length) + 1;
      return {
        topik: `${s.sila} (Studi Kasus ${variant})`,
        konteks: `[Konteks Analisis #${variant}] ${s.skenario}`,
        pertanyaan: `Tindakan aparatur yang paling mencerminkan pengamalan butir ${s.sila} ("${s.butir}") adalah ....`,
        benar: s.benar,
        pengecoh: s.pengecoh,
        pembahasan: s.pembahasan,
      };
    }
  };

  // 5. BAHASA NEGARA (120)
  const bahExtra = (k: number): TwkCaseSeed => {
    if (k < 48) {
      const pair = EYD_PAIRS[k % EYD_PAIRS.length];
      const angle = Math.floor(k / EYD_PAIRS.length);
      const contexts = [
        `[Naskah Dinas #${k + 1}] Dalam penyuntingan naskah laporan akhir kementerian,`,
        `[Surat Resmi #${k + 1}] Saat menyusun draf surat dinas resmi antarinstansi,`,
        `[Naskah Akademik #${k + 1}] Pada bagian ringkasan eksekutif naskah akademik peraturan daerah,`,
        `[Modul Pelatihan #${k + 1}] Ketika melakukan koreksi tata bahasa modul pelatihan ASN,`,
      ];
      const bWords = pair.benar.split(', ');
      const sWords = pair.salah.split(', ');
      return {
        topik: 'EYD V & Ketepatan Kata Baku',
        konteks: contexts[angle % contexts.length],
        pertanyaan: `manakah deretan kata baku yang seluruhnya tepat menurut KBBI dan EYD Edisi V?`,
        benar: pair.benar,
        pengecoh: [
          pair.salah,
          `${bWords[0]}, ${sWords[1] || sWords[0]}, ${bWords[2] || bWords[0]}`,
          `${sWords[0]}, ${bWords[1] || bWords[0]}, ${sWords[2] || sWords[0]}`,
          `${bWords[0]}, ${bWords[1] || bWords[0]}, ${sWords[2] || sWords[0]}`,
        ],
        pembahasan: pair.alasan,
      };
    } else {
      const idx = k - 48;
      const texts: TwkCaseSeed[] = [
        {
          topik: 'Ide Pokok & Hubungan Kausalitas Wacana',
          konteks: `Cermati paragraf ke-${idx + 1}: "Penerapan sistem kerja fleksibel berbasis hasil di beberapa instansi percontohan menurunkan biaya operasional gedung sebesar 18% sekaligus meningkatkan ketepatan waktu penyelesaian berkas. Namun, efektivitas skema ini sangat bergantung pada kejelasan indikator kinerja individu dan kesiapan infrastruktur keamanan siber."`,
          pertanyaan: `Gagasan utama yang paling menyeluruh dan akurat mewakili paragraf tersebut adalah ....`,
          benar: `Sistem kerja fleksibel berbasis hasil meningkatkan efisiensi dan ketepatan layanan, tetapi keberhasilannya mensyaratkan indikator kinerja jelas serta keamanan siber`,
          pengecoh: [
            `Seluruh instansi pemerintah wajib memotong anggaran operasional gedung sebesar 18% pada tahun depan`,
            `Keamanan siber merupakan satu-satunya faktor penghambat utama dalam penerapan kerja jarak jauh`,
            `Sistem kerja fleksibel terbukti gagal meningkatkan ketepatan waktu penyelesaian berkas di kantor`,
            `Indikator kinerja individu tidak lagi diperlukan apabila biaya operasional gedung sudah turun`,
          ],
          pembahasan: `Gagasan utama merangkum kalimat pertama (manfaat efisiensi & ketepatan) dan kalimat kedua (syarat keberhasilan: indikator kinerja dan keamanan siber).`,
        },
        {
          topik: 'Kalimat Efektif & Kehematan Kata',
          konteks: `Perhatikan kalimat rancu berikut (butir sunting #${idx + 1}): "Demi untuk meningkatkan kualitas pelayanan publik, maka para seluruh pegawai diharapkan agar supaya hadir tepat waktu."`,
          pertanyaan: `Perbaikan kalimat agar memenuhi syarat kehematan dan ketepatan struktur kalimat efektif adalah ....`,
          benar: `Untuk meningkatkan kualitas pelayanan publik, seluruh pegawai diharapkan hadir tepat waktu.`,
          pengecoh: [
            `Demi untuk meningkatkan kualitas pelayanan publik, seluruh pegawai diharapkan hadir tepat waktu.`,
            `Untuk meningkatkan kualitas pelayanan publik, maka para pegawai diharapkan agar hadir tepat waktu.`,
            `Bagi meningkatkan kualitas pelayanan publik, para seluruh pegawai diharapkan supaya hadir tepat waktu.`,
            `Untuk meningkatkan kualitas pelayanan publik, seluruh pegawai-pegawai diharapkan hadir tepat waktu.`,
          ],
          pembahasan: `Pleonasme harus dihilangkan: pilih salah satu "demi" atau "untuk" (bukan "demi untuk"), hilangkan "maka" setelah keterangan syarat/tujuan, pilih "seluruh" tanpa "para", dan hilangkan "agar supaya".`,
        },
        {
          topik: 'Penalaran Makna Imbuhan & Kalimat Logis',
          konteks: `Dalam dokumen tata naskah dinas (latihan #${idx + 1}), ketepatan pilihan kata (diksi) menentukan kejelasan instruksi hukum.`,
          pertanyaan: `Manakah kalimat yang paling logis dan tepat secara semantik maupun gramatikal?`,
          benar: `Waktu dan tempat kami serahkan kepada narasumber untuk memaparkan materi kebijakan fiskal.`,
          pengecoh: [
            `Waktu dan tempat kami persilakan kepada narasumber untuk memaparkan materi kebijakan fiskal.`,
            `Kepada Bapak Kepala Dinas, waktu dan tempat kami haturkan untuk memberi sambutan.`,
            `Acara berikutnya adalah sambutan sekaligus membuka pelatihan oleh pimpinan, waktu kami persilakan.`,
            `Bagi yang merasa tidak berkepentingan dilarang keras tidak meninggalkan ruang rapat.`,
          ],
          pembahasan: `Kata "mempersilakan" ditujukan kepada manusia (subjek bernyawa), bukan kepada "waktu dan tempat". Waktu dan tempat "diserahkan", sedangkan narasumber "dipersilakan".`,
        },
      ];
      return texts[idx % texts.length];
    }
  };

  return [
    ...expandCoreTo120('Nasionalisme', 'TWK-NAS', NASIONALISME_CORE, rng, nasExtra),
    ...expandCoreTo120('Integritas', 'TWK-INT', INTEGRITAS_CORE, rng, intExtra),
    ...expandCoreTo120('Bela Negara', 'TWK-BEL', BELA_NEGARA_CORE, rng, bnExtra),
    ...expandCoreTo120('Pilar Negara', 'TWK-PIL', PILAR_NEGARA_CORE, rng, pilExtra),
    ...expandCoreTo120('Bahasa Negara', 'TWK-BAH', BAHASA_CORE, rng, bahExtra),
  ];
}
