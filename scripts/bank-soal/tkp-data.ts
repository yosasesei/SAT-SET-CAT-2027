import type { SoalCPNS, SubMateriTKP } from '../../src/types/cpns';
import { buildSoalTkp, createRng } from './utils';

interface TkpScenarioSeed {
  topik: string;
  situasi: string;
  skor5: string;
  skor4: string;
  skor3: string;
  skor2: string;
  skor1: string;
  pembahasan: string;
}

const PELAYANAN_PUBLIK_SEEDS: TkpScenarioSeed[] = [
  {
    topik: 'Penanganan Komplain Warga & Empati Layanan',
    situasi: 'Saat bertugas di loket pelayanan terpadu, seorang warga lanjut usia datang dengan nada tinggi karena berkas permohonannya tertunda akibat perubahan sistem antrean daring yang belum ia pahami.',
    skor5: 'Menenangkan warga dengan tutur bahasa santun, mendengarkan keluhannya secara empatik, memeriksa status berkasnya langsung di sistem, dan membantu memproses atau mengarahkan solusinya hingga tuntas.',
    skor4: 'Menjelaskan perubahan sistem antrean daring dengan sabar lalu mengarahkannya ke meja informasi agar dibantu mengisi formulir.',
    skor3: 'Meminta warga tersebut membaca papan pengumuman prosedur antrean daring yang terpasang di ruang tunggu.',
    skor2: 'Menjawab secara singkat bahwa seluruh prosedur baru sudah diumumkan dan tidak dapat diproses bila belum mendaftar daring.',
    skor1: 'Menegur balik warga dengan nada tegas di depan antrean lain karena dianggap mengganggu ketertiban loket.',
    pembahasan: 'Skor 5 menunjukkan responsivitas tertinggi: menenangkan emosi pemohon, berempati, dan langsung mengambil tanggung jawab memfasilitasi penyelesaian tuntas.',
  },
  {
    topik: 'Pelayanan Inklusif Penyandang Disabilitas',
    situasi: 'Seorang pemohon layanan penyandang disabilitas netra datang seorang diri mengurus legalisasi dokumen, sementara fasilitas panduan audio di kantor sedang dalam perbaikan.',
    skor5: 'Menyambut dengan ramah, mendampingi langsung pengisian dan verifikasi dokumen secara teliti di ruang yang nyaman, serta melaporkan perbaikan fasilitas aksesibilitas ke unit sarana.',
    skor4: 'Membantu membacakan dan menuliskan data yang diminta pemohon di loket tanpa mengganggu urutan antrean warga lain.',
    skor3: 'Meminta petugas keamanan mengantarkan pemohon tersebut duduk di ruang tunggu sampai antreannya dipanggil.',
    skor2: 'Menyarankan pemohon untuk datang kembali besok dengan membawa pendamping keluarga agar pengisian formulir lebih mudah.',
    skor1: 'Menunda pelayanan berkas pemohon tersebut sampai fasilitas panduan audio selesai diperbaiki minggu depan.',
    pembahasan: 'Pelayanan publik inklusif menuntut tindakan proaktif mendampingi warga berkebutuhan khusus sekaligus mendorong perbaikan sistemik fasilitas.',
  },
  {
    topik: 'Transparansi Waktu & Biaya Layanan',
    situasi: 'Sistem jaringan pusat mengalami gangguan teknis selama dua jam sehingga penerbitan surat keterangan tidak dapat diselesaikan sesuai estimasi standar 30 menit.',
    skor5: 'Segera menginformasikan kendala teknis secara jujur kepada seluruh pemohon di ruang tunggu, memberikan estimasi waktu penyelesaian realistis atau opsi pengiriman digital, dan memantau pemulihan sistem secara berkala.',
    skor4: 'Memasang pengumuman gangguan jaringan di loket dan meminta pemohon meninggalkan nomor kontak untuk dihubungi ketika sistem normal.',
    skor3: 'Tetap menerima berkas seperti biasa dan baru memberi tahu adanya keterlambatan apabila ada pemohon yang bertanya di loket.',
    skor2: 'Menyarankan seluruh pemohon pulang terlebih dahulu tanpa kepastian kapan sistem dapat kembali diakses.',
    skor1: 'Mengalihkan tanggung jawab dengan menyalahkan tim IT pusat di hadapan para pemohon agar loket terlihat tidak bersalah.',
    pembahasan: 'Keterbukaan informasi, kepastian alternatif layanan, dan sikap solutif menjaga kepercayaan masyarakat saat terjadi gangguan teknis.',
  },
  {
    topik: 'Kelebihan Beban Antrean Menjelang Jam Tutup',
    situasi: 'Lima menit sebelum jam operasional loket berakhir, masih terdapat empat warga yang sudah mengambil nomor antrean sejak siang karena adanya lonjakan pemohon.',
    skor5: 'Tetap melayani seluruh warga yang sudah memegang nomor antrean dengan kualitas prima dan berkoordinasi dengan atasan untuk evaluasi kapasitas loket pada hari ramai.',
    skor4: 'Menyelesaikan pelayanan keempat warga tersebut hingga tuntas sebelum menutup loket pada hari itu.',
    skor3: 'Melayani dua warga terdepan yang berkasnya paling ringkas, sementara dua lainnya diberi jadwal prioritas esok pagi.',
    skor2: 'Menutup loket tepat waktu sesuai jam operasional dan meminta seluruh sisa antrean datang lebih pagi keesokan harinya.',
    skor1: 'Mematikan sistem antrean sepihak lima menit lebih awal agar petugas dapat langsung pulang tepat waktu.',
    pembahasan: 'Komitmen pelayanan publik mengutamakan hak warga yang telah mengikuti antrean resmi sekaligus memberi umpan balik manajemen kapasitas.',
  },
  {
    topik: 'Persyaratan Dokumen Kurang di Loket',
    situasi: 'Seorang pemohon yang datang dari kecamatan terpencil membawa berkas hampir lengkap, tetapi kurang satu lembar fotokopi dokumen pendukung yang aslinya sudah ia bawa.',
    skor5: 'Memeriksa keaslian dokumen fisiknya dan membantu memfasilitasi penyalinan/pemindaian di tempat atau mengarahkan solusi tercepat sesuai ketentuan agar warga tidak harus menempuh perjalanan jauh lagi.',
    skor4: 'Menunjukkan tempat layanan fotokopi terdekat di lingkungan kantor dan menahan antreannya sebentar agar tidak perlu mengulang dari awal.',
    skor3: 'Menjelaskan dokumen apa saja yang kurang dan meminta pemohon melengkapinya terlebih dahulu sebelum berkas diterima.',
    skor2: 'Mengembalikan seluruh berkas kepada pemohon dan memintanya mendaftar antrean baru setelah seluruh syarat lengkap.',
    skor1: 'Menolak memeriksa dokumen lainnya sebelum seluruh berkas disusun rapi sesuai urutan map.',
    pembahasan: 'Aspek pelayanan publik menilai empati terhadap kondisi warga dari daerah jauh sambil tetap menjaga ketertiban verifikasi dokumen asli.',
  },
];

const JEJARING_KERJA_SEEDS: TkpScenarioSeed[] = [
  {
    topik: 'Koordinasi Proyek Lintas Divisi',
    situasi: 'Anda ditunjuk memimpin tim proyek digitalisasi arsip yang beranggotakan staf dari tiga bidang berbeda dengan pola komunikasi dan prioritas kerja yang belum selaras.',
    skor5: 'Mengadakan rapat penyelarasan awal untuk menyepakati tujuan bersama, pembagian peran yang jelas, kanal komunikasi terpadu, dan jadwal evaluasi berkala secara partisipatif.',
    skor4: 'Menyusun jadwal kerja dan daftar pembagian tugas lalu mengirimkannya kepada seluruh anggota dari ketiga bidang untuk segera dijalankan.',
    skor3: 'Berfokus menyelesaikan porsi pekerjaan bidang sendiri terlebih dahulu sambil menunggu laporan kemajuan dari bidang lain.',
    skor2: 'Meminta pimpinan unit mengeluarkan surat perintah tegas agar anggota bidang lain wajib mengikuti arahan Anda.',
    skor1: 'Mengerjakan sebagian besar tugas secara mandiri karena merasa berkoordinasi lintas divisi hanya memperlambat progres.',
    pembahasan: 'Skor 5 dalam Jejaring Kerja menekankan pembangunan keselarasan visi, komunikasi terbuka, dan kolaborasi aktif antarunit.',
  },
  {
    topik: 'Perbedaan Pendapat Teknis dalam Tim',
    situasi: 'Saat menyusun konsep program sosialisasi publik, rekan kerja senior dari instansi mitra mengusulkan metode lama yang menurut data Anda kurang efektif menjangkau generasi muda.',
    skor5: 'Mengapresiasi pengalamannya terlebih dahulu, lalu memaparkan data efektivitas secara objektif dan mengajak berdiskusi merancang pendekatan hibrida yang memadukan kekuatan kedua metode.',
    skor4: 'Menyampaikan data pembanding secara sopan dalam rapat tim agar seluruh anggota dapat menimbang metode mana yang paling relevan.',
    skor3: 'Mengikuti usulan rekan senior tersebut demi menjaga hubungan baik antarinstansi meskipun merasa kurang optimal.',
    skor2: 'Diam saja saat rapat berlangsung, tetapi tetap menerapkan metode pilihan sendiri pada bagian kegiatan yang Anda tangani.',
    skor1: 'Menolak usulan rekan senior secara terbuka dengan menyebut metode tersebut sudah usang dan tidak relevan lagi.',
    pembahasan: 'Jejaring kerja efektif memadukan komunikasi asertif berbasis data dengan penghargaan terhadap kontribusi mitra kerja.',
  },
  {
    topik: 'Berbagi Pengetahuan dengan Rekan Baru',
    situasi: 'Seorang pegawai mutasi baru di unit kerja Anda terlihat kesulitan memahami alur aplikasi pelaporan kinerja, sementara tenggat pelaporan tinggal dua hari lagi.',
    skor5: 'Meluangkan waktu membimbingnya langkah demi langkah penggunaan aplikasi serta membagikan panduan ringkas praktis agar ia mandiri dan laporan tim selesai tepat waktu.',
    skor4: 'Mengirimkan file manual panduan aplikasi dan menawarkan untuk bertanya apabila masih menemui kendala teknis.',
    skor3: 'Menyarankannya bertanya langsung kepada tim penyusun sistem di bagian teknologi informasi.',
    skor2: 'Membantu memasukkan datanya kali ini saja agar cepat selesai tanpa mengajarkan proses penggunaannya.',
    skor1: 'Membiarkannya belajar sendiri dari kesalahan karena setiap pegawai seharusnya sudah memahami sistem sebelum masuk unit baru.',
    pembahasan: 'Kemauan berbagi pengetahuan dan memberdayakan rekan kerja memperkuat kapasitas kolektif organisasi.',
  },
  {
    topik: 'Konflik Komunikasi Antarrekan Kerja',
    situasi: 'Dua rekan dalam tim kerja Anda berselisih paham akibat miskomunikasi pembagian data sehingga keduanya enggan berkomunikasi langsung dan menghambat penyelesaian proyek bersama.',
    skor5: 'Mengambil inisiatif memfasilitasi pertemuan mediasi yang netral dan konstruktif untuk meluruskan miskomunikasi data serta menyepakati mekanisme koordinasi ulang.',
    skor4: 'Menemui keduanya secara terpisah untuk mendengarkan duduk perkara lalu menyarankan agar fokus kembali pada target proyek.',
    skor3: 'Mengambil alih sementara peran penghubung informasi di antara keduanya sampai proyek selesai.',
    skor2: 'Melaporkan ketegangan hubungan mereka kepada atasan tanpa mencoba mencari tahu penyebab miskomunikasi terlebih dahulu.',
    skor1: 'Menghindari keterlibatan sama sekali karena menganggap konflik pribadi antarkaryawan bukan urusan Anda.',
    pembahasan: 'Peran aktif sebagai jembatan komunikasi yang objektif dan solutif mencerminkan kematangan jejaring kerja.',
  },
  {
    topik: 'Membangun Kemitraan dengan Pemangku Kepentingan',
    situasi: 'Program pemberdayaan UMKM daerah membutuhkan dukungan pelatihan pemasaran digital, tetapi anggaran pelatihan instansi sangat terbatas.',
    skor5: 'Memetakan potensi mitra eksternal (perguruan tinggi, komunitas industri lokal, dan perbankan daerah) lalu menginisiasi kolaborasi multipihak berbasis saling menguntungkan sesuai regulasi.',
    skor4: 'Mengajukan kerja sama dengan satu universitas negeri setempat agar mahasiswa KKN dapat membantu mendampingi pelaku UMKM.',
    skor3: 'Menyesuaikan jumlah peserta pelatihan dengan sisa anggaran instansi yang tersedia saja.',
    skor2: 'Menunda pelaksanaan program pemberdayaan ke tahun anggaran berikutnya sambil menunggu tambahan dana.',
    skor1: 'Melaksanakan kegiatan seremonial singkat tanpa materi pemasaran digital agar serapan program tetap tercatat.',
    pembahasan: 'Kemampuan memperluas jejaring kemitraan strategis mampu mengatasi keterbatasan sumber daya secara akuntabel dan berdampak.',
  },
];

const SOSIAL_BUDAYA_SEEDS: TkpScenarioSeed[] = [
  {
    topik: 'Adaptasi Penugasan di Daerah Berbeda Budaya',
    situasi: 'Anda ditempatkan di kantor cabang wilayah baru yang memiliki tata krama komunikasi, ritme interaksi sosial, dan kebiasaan adat yang sangat berbeda dari daerah asal Anda.',
    skor5: 'Aktif mempelajari adat serta bahasa sapaan lokal, menghormati norma setempat dalam interaksi sehari-hari, dan menjalin silaturahmi terbuka dengan tokoh maupun warga sekitar.',
    skor4: 'Mengamati kebiasaan rekan kerja lokal dan menyesuaikan gaya komunikasi agar tidak menimbulkan salah paham.',
    skor3: 'Menjaga sikap sopan secara formal di lingkungan kantor dan membatasi pergaulan di luar urusan pekerjaan.',
    skor2: 'Tetap menggunakan gaya komunikasi daerah asal sambil berharap warga setempat memaklumi latar belakang Anda.',
    skor1: 'Mengkritik kebiasaan adat lokal bersama sesama perantau karena dianggap kurang efisien dibandingkan budaya daerah asal.',
    pembahasan: 'Kompetensi sosial budaya menuntut keterbukaan belajar, penghormatan tulus terhadap kearifan lokal, dan kemampuan berbaur harmonis.',
  },
  {
    topik: 'Sikap terhadap Candaan Bernuansa Stereotip Etnis',
    situasi: 'Saat istirahat makan siang di kantor, beberapa rekan kerja melontarkan lelucon yang mengaitkan kebiasaan negatif tertentu dengan suku asal seorang pegawai baru yang hadir di meja tersebut.',
    skor5: 'Mengalihkan pembicaraan dengan bijak dan mengingatkan secara santun namun tegas bahwa candaan berbasis stereotip suku dapat melukai perasaan serta tidak sesuai etika lingkungan kerja inklusif.',
    skor4: 'Menunjukkan ketidaksetujuan dengan tidak ikut tertawa lalu mengajak pegawai baru tersebut berbincang mengenai topik lain yang positif.',
    skor3: 'Memilih diam agar suasana makan siang tidak menjadi canggung bagi rekan-rekan kerja lainnya.',
    skor2: 'Menyampaikan secara pribadi kepada pegawai baru setelah acara selesai agar tidak mengambil hati lelucon tadi.',
    skor1: 'Ikut tertawa menanggapi lelucon tersebut agar dianggap akrab dan membaur dengan kelompok mayoritas kantor.',
    pembahasan: 'Skor 5 menunjukkan keberanian menjaga ruang kerja yang aman, setara, dan menghargai martabat setiap latar belakang suku.',
  },
  {
    topik: 'Penyelenggaraan Kegiatan Kantor di Hari Besar Keagamaan',
    situasi: 'Sebagai ketua panitia rapat kerja tahunan, Anda mendapati tanggal usulan utama bertepatan dengan hari raya keagamaan penting salah satu kelompok minoritas pegawai.',
    skor5: 'Mengusulkan penyesuaian jadwal ke tanggal alternatif melalui musyawarah panitia agar seluruh pegawai dapat berpartisipasi penuh tanpa mengorbankan hak ibadahnya.',
    skor4: 'Memberikan opsi partisipasi fleksibel atau izin khusus bagi pegawai yang merayakan hari raya bila jadwal rapat tidak memungkinkan digeser.',
    skor3: 'Mengikuti keputusan tanggal mayoritas peserta sambil mengirimkan rekaman notula kepada pegawai yang berhalangan.',
    skor2: 'Tetap mewajibkan kehadiran seluruh pegawai karena kegiatan bersifat kedinasan tahunan.',
    skor1: 'Menetapkan jadwal rapat pada hari raya tersebut tanpa berkonsultasi terlebih dahulu karena jumlah pegawai yang merayakan sedikit.',
    pembahasan: 'Toleransi substantif tercermin dari kepekaan merancang kebijakan internal yang adil dan menghormati hak beribadah semua umat.',
  },
  {
    topik: 'Pelayanan Lintas Bahasa & Kearifan Lokal',
    situasi: 'Seorang ibu dari komunitas adat pedalaman kesulitan menjelaskan keluhannya di puskesmas/kantor layanan karena hanya menguasai bahasa daerah setempat.',
    skor5: 'Tetap menyambut dengan penuh hormat, mencari rekan atau penerjemah bahasa daerah setempat, serta memastikan hak layanan warga tersebut terpenuhi secara utuh.',
    skor4: 'Menggunakan bahasa isyarat sederhana dan alat bantu gambar sambil meminta bantuan pengunjung lain yang memahami bahasa daerah tersebut.',
    skor3: 'Meminta warga tersebut menunggu hingga ada petugas yang berasal dari daerah yang sama.',
    skor2: 'Menyerahkan formulir standar berbahasa Indonesia dan memintanya mengisi bersama keluarganya di rumah.',
    skor1: 'Menyarankan agar warga terlebih dahulu belajar bahasa Indonesia sebelum mengurus administrasi secara mandiri.',
    pembahasan: 'Empati lintas budaya menjamin tidak ada warga negara yang terhalang akses layanan publik akibat kendala bahasa.',
  },
  {
    topik: 'Menjaga Harmoni Lingkungan Permukiman Majemuk',
    situasi: 'Sebagai ASN yang tinggal di kompleks perumahan beragam latar belakang, Anda diminta menjadi penengah warga terkait rencana penggunaan balai warga untuk kegiatan budaya dan pengajian bergiliran.',
    skor5: 'Mendorong penyusunan jadwal pemakaian balai warga secara transparan, adil, dan disepakati bersama dalam forum warga agar seluruh kegiatan sosial-keagamaan berjalan rukun.',
    skor4: 'Menyarankan pengelola RT membuat aturan tertulis mengenai batas waktu dan tata tertib pemakaian balai warga.',
    skor3: 'Menyerahkan keputusan sepenuhnya kepada pengurus RW agar tidak terkesan mencampuri urusan lingkungan.',
    skor2: 'Mendukung penggunaan balai warga hanya untuk kegiatan olahraga bersama tanpa kegiatan keagamaan maupun budaya.',
    skor1: 'Memprioritaskan pemakaian balai warga bagi kelompok mayoritas penghuni kompleks agar lebih mudah dikelola.',
    pembahasan: 'Peran ASN sebagai perekat dan pemersatu bangsa tampak dari sikap adil memfasilitasi ruang bersama yang harmonis.',
  },
];

const TIK_SEEDS: TkpScenarioSeed[] = [
  {
    topik: 'Penerapan Sistem Kerja Digital & SPBE',
    situasi: 'Instansi Anda mulai menerapkan aplikasi persuratan dan tanda tangan elektronik (TTE), tetapi sebagian pegawai senior masih enggan beralih dari cara cetak kertas manual.',
    skor5: 'Menguasai aplikasi terlebih dahulu, membuat panduan visual singkat yang ramah pemula, serta mendampingi rekan senior secara sabar saat memproses surat elektronik.',
    skor4: 'Menggunakan aplikasi TTE secara konsisten untuk seluruh pekerjaan pribadi dan bersedia membantu rekan yang datang bertanya.',
    skor3: 'Memakai sistem elektronik untuk surat mendesak saja dan tetap menyiapkan salinan cetak apabila diminta rekan senior.',
    skor2: 'Mengikuti alur manual seperti kebiasaan rekan senior agar tidak terjadi perbedaan format berkas di unit kerja.',
    skor1: 'Mengeluhkan aplikasi baru tersebut karena dianggap menambah beban kerja teknis pegawai.',
    pembahasan: 'Aspek TIK menilai kesiapan beradaptasi terhadap transformasi digital SPBE sekaligus peran aktif mendorong adopsi teknologi di lingkungan kerja.',
  },
  {
    topik: 'Keamanan Siber & Perlindungan Data Pribadi',
    situasi: 'Untuk mempercepat pekerjaan analisis data penerima bantuan sosial di rumah, seorang rekan menyarankan mengunggah basis data kependudukan lengkap ke layanan AI/cloud publik gratis tanpa enkripsi.',
    skor5: 'Menolak tegas pengunggahan data pribadi ke layanan publik tak terjamin, menjelaskan risiko pelanggaran UU Pelindungan Data Pribadi, dan mengusulkan pemrosesan melalui server/perangkat resmi instansi.',
    skor4: 'Menyarankan agar seluruh kolom identitas sensitif (NIK, nama, alamat) dihapus atau dianonimkan terlebih dahulu jika ingin dianalisis di luar jaringan kantor.',
    skor3: 'Memilih tidak ikut mengunggah data tersebut dan mengerjakan analisis secara manual di komputer kantor.',
    skor2: 'Membiarkan rekan melakukannya dengan syarat file segera dihapus dari cloud setelah analisis selesai.',
    skor1: 'Ikut mengunggah seluruh basis data mentah ke layanan publik tersebut agar laporan selesai lebih cepat.',
    pembahasan: 'Literasi TIK ASN menuntut kepatuhan tinggi terhadap keamanan informasi, tata kelola data resmi, dan perlindungan data pribadi warga.',
  },
  {
    topik: 'Etika Komunikasi Digital & Anti-Hoaks',
    situasi: 'Di grup pesan instan kantor beredar tangkapan layar draf kebijakan mutasi pegawai yang belum terverifikasi sumbernya dan mulai memicu keresahan di antara staf.',
    skor5: 'Mengingatkan anggota grup dengan tenang untuk tidak meneruskan informasi yang belum terkonfirmasi, lalu berkoordinasi dengan bagian kepegawaian/humas agar segera memberi klarifikasi resmi.',
    skor4: 'Tidak ikut menyebarkan pesan tersebut dan mengecek langsung ke portal resmi kepegawaian instansi.',
    skor3: 'Menunggu konfirmasi dari pimpinan unit sebelum berkomentar apa pun di grup pesan instan.',
    skor2: 'Mengirimkan tangkapan layar tersebut ke teman dekat secara pribadi untuk menanyakan kebenarannya.',
    skor1: 'Langsung meneruskan informasi tersebut ke grup lain dengan komentar spekulatif agar rekan lain bersiap-siap.',
    pembahasan: 'Kecakapan digital mencakup pengendalian diri terhadap misinformasi serta mendorong klarifikasi melalui kanal otoritatif.',
  },
  {
    topik: 'Pemanfaatan Data untuk Efisiensi Layanan',
    situasi: 'Anda menyadari bahwa unit Anda masih merekap data pengaduan masyarakat dari tiga kanal (surel, loket, media sosial) secara terpisah dan berulang setiap pekan.',
    skor5: 'Merancang templat dasbor atau formulir integrasi sederhana menggunakan perangkat lunak resmi yang tersedia, mengujinya bersama tim, dan mengajukannya sebagai inovasi alur kerja.',
    skor4: 'Mengusulkan kepada koordinator tim agar ketiga kanal pengaduan digabungkan ke dalam satu lembar kerja terpusat.',
    skor3: 'Tetap merekap sesuai pembagian tugas yang ada sambil merapikan format tabel pribadi agar lebih mudah dibaca.',
    skor2: 'Meminta staf IT membuatkan aplikasi baru yang kompleks sebelum bersedia memperbaiki pola rekap mingguan.',
    skor1: 'Mempertahankan metode rekap terpisah karena merasa format lama sudah cukup dipahami semua petugas.',
    pembahasan: 'Inisiatif memanfaatkan teknologi informasi sederhana namun berdampak langsung pada efisiensi kerja mendapat skor maksimal.',
  },
  {
    topik: 'Kebersihan Kata Sandi & Perangkat Kerja',
    situasi: 'Di ruang kerja bersama, komputer layanan kerap dipakai bergantian antarshift sehingga beberapa petugas memilih tetap login dengan satu akun bersama tanpa mengunci layar saat istirahat.',
    skor5: 'Mengingatkan pentingnya pemisahan akun kerja (audit trail) dan penguncian layar otomatis, serta berkoordinasi dengan admin TI untuk menerapkan akses personal tiap petugas.',
    skor4: 'Selalu melakukan log out akun pribadi setelah selesai shift dan mengunci layar setiap kali meninggalkan meja.',
    skor3: 'Menggunakan kata sandi yang mudah diingat namun tetap menghapus riwayat peramban setelah selesai bertugas.',
    skor2: 'Mengikuti kebiasaan akun bersama karena pergantian shift di loket berlangsung sangat cepat.',
    skor1: 'Menuliskan kata sandi akun sistem di catatan tempel pada monitor agar petugas shift berikutnya mudah masuk.',
    pembahasan: 'Pengamanan akses personal menjaga akuntabilitas jejak digital (audit trail) dan mencegah penyalahgunaan sistem.',
  },
];

const PROFESIONALISME_SEEDS: TkpScenarioSeed[] = [
  {
    topik: 'Manajemen Prioritas & Beban Kerja Ganda',
    situasi: 'Anda sedang menyusun laporan keuangan triwulanan yang tenggatnya pukul 16.00 hari ini, lalu atasan menugaskan analisis kebijakan mendesak untuk rapat pimpinan esok pagi.',
    skor5: 'Memetakan tingkat urgensi dan estimasi waktu kedua tugas, mengomunikasikan rencana pengerjaan secara jujur kepada atasan, menuntaskan laporan keuangan tepat waktu, lalu fokus menyelesaikan analisis kebijakan secara optimal.',
    skor4: 'Menyelesaikan laporan keuangan yang tenggatnya hari ini terlebih dahulu, kemudian bekerja ekstra menyelesaikan analisis kebijakan untuk esok pagi.',
    skor3: 'Meminta rekan satu tim membantu sebagian penyiapan data laporan keuangan agar kedua tugas dapat berjalan paralel.',
    skor2: 'Mengerjakan analisis kebijakan terlebih dahulu karena diminta langsung oleh atasan, meskipun laporan keuangan berisiko terlambat.',
    skor1: 'Mengeluh bahwa beban kerja tidak masuk akal dan menolak tugas tambahan sebelum laporan pertama diperiksa.',
    pembahasan: 'Profesionalisme teruji saat mengelola tekanan tenggat ganda melalui pemetaan prioritas terukur dan komunikasi terbuka.',
  },
  {
    topik: 'Menjaga Kerahasiaan Informasi Jabatan',
    situasi: 'Seorang kenalan lama yang berprofesi sebagai jurnalis menanyakan bocoran isi dokumen hasil investigasi internal instansi Anda sebelum resmi dirilis ke publik.',
    skor5: 'Menolak permintaan tersebut dengan sopan namun tegas, menjelaskan bahwa informasi masih berstatus rahasia kedinasan, dan mengarahkannya ke pejabat pengelola informasi resmi (PPID) setelah rilis.',
    skor4: 'Menyampaikan bahwa Anda tidak memiliki kewenangan memberikan komentar atas dokumen yang belum dipublikasikan resmi.',
    skor3: 'Memberikan gambaran umum mengenai isu yang sedang ditangani tanpa menyebut nama ataupun angka spesifik.',
    skor2: 'Meminta kenalan tersebut berjanji tidak mencantumkan nama Anda apabila hanya dijelaskan secara informal.',
    skor1: 'Mengirimkan salinan draf hasil investigasi agar berita mengenai instansi Anda cepat naik di media.',
    pembahasan: 'Menjaga rahasia jabatan dan mematuhi saluran informasi publik resmi (PPID) merupakan standar mutlak profesionalisme ASN.',
  },
  {
    topik: 'Mengakui Kekeliruan & Tanggung Jawab Kerja',
    situasi: 'Setelah rapat koordinasi selesai, Anda menemukan kesalahan hitung kecil pada tabel lampiran paparan yang Anda susun dan sudah dibagikan kepada peserta.',
    skor5: 'Segera memperbaiki data pada lampiran, melapor secara jujur kepada pimpinan, dan mengirimkan versi revisi resmi lengkap dengan catatan koreksi kepada seluruh peserta.',
    skor4: 'Memperbaiki tabel lampiran dan menginformasikan bagian yang berubah kepada pimpinan untuk disetujui perbaikannya.',
    skor3: 'Memperbaiki file arsip internal agar kesalahan tidak berulang pada rapat berikutnya tanpa mengirim ulang ke peserta.',
    skor2: 'Menunggu apakah ada peserta rapat yang menyadari kesalahan hitung tersebut sebelum mengambil tindakan.',
    skor1: 'Menyalahkan sumber data dari divisi lain apabila kesalahan hitung tersebut dipersoalkan di kemudian hari.',
    pembahasan: 'Akuntabilitas profesional berarti cepat mengakui kekeliruan, memperbaiki dampak secara transparan, dan tidak melempar kesalahan.',
  },
  {
    topik: 'Pengembangan Kompetensi Berkelanjutan',
    situasi: 'Instansi mengeluarkan peraturan teknis baru yang menuntut kemampuan analisis data statistik tingkat lanjut, sementara latar belakang pendidikan Anda bukan dari bidang statistika.',
    skor5: 'Mengikuti pelatihan mandiri maupun kursus resmi yang tersedia, mempelajari studi kasus terkait, dan berdiskusi aktif dengan analis senior hingga menguasai standar kerja baru tersebut.',
    skor4: 'Meminta ikut serta dalam bimbingan teknis resmi berikutnya dan mulai membaca modul peraturan baru di sela jam kerja.',
    skor3: 'Mempelajari bagian-bagian dasar yang paling sering muncul dalam pekerjaan rutin harian saja.',
    skor2: 'Mengandalkan rekan kerja berlatar belakang statistika setiap kali ada pekerjaan analisis data kompleks.',
    skor1: 'Mengajukan permohonan pindah posisi ke bagian yang tidak menggunakan analisis data sama sekali.',
    pembahasan: 'Pembelajar sepanjang hayat dan kesediaan mengasah kompetensi baru mencerminkan nilai Kompeten dalam ASN BerAKHLAK.',
  },
  {
    topik: 'Objektivitas Penilaian Kinerja',
    situasi: 'Sebagai ketua tim evaluasi, Anda harus menilai kinerja dua anggota: satu adalah sahabat dekat yang capaiannya di bawah target, dan satu lagi rekan yang kurang akrab tetapi capaiannya melampaui target.',
    skor5: 'Memberikan penilaian sepenuhnya objektif berdasarkan indikator kinerja terukur dan bukti dukung sah, serta memberi umpan balik pembinaan konstruktif kepada sahabat Anda agar kinerjanya meningkat.',
    skor4: 'Menilai keduanya secara objektif sesuai bukti capaian tanpa mempertimbangkan kedekatan relasi pribadi.',
    skor3: 'Menyerahkan rekap data mentah penilaian kepada atasan lebih tinggi agar atasan yang menentukan skor akhir.',
    skor2: 'Memberi skor standar yang relatif berdekatan bagi keduanya demi menjaga keharmonisan pertemanan dalam tim.',
    skor1: 'Menaikkan skor sahabat dekat agar tidak merasa malu saat evaluasi tahunan berlangsung.',
    pembahasan: 'Profesionalisme menuntut objektivitas penilaian berbasis merit dan data, bebas dari bias kedekatan pribadi.',
  },
];

const ANTI_RADIKALISME_SEEDS: TkpScenarioSeed[] = [
  {
    topik: 'Deteksi Dini Paham Intoleran di Lingkungan Kerja',
    situasi: 'Seorang rekan kerja baru kerap membagikan konten di grup diskusi internal yang menolak penghormatan terhadap simbol negara serta melabeli kelompok berkeyakinan berbeda sebagai musuh.',
    skor5: 'Mengumpulkan tangkapan layar fakta secara objektif, menjaga komunikasi yang tidak memicu perdebatan emosional di grup, menegur dengan pendekatan dialogis sesuai kode etik ASN, dan melaporkan indikasi pelanggaran ideologi kepada pejabat pembina/unit pengawas internal.',
    skor4: 'Menegur rekan tersebut secara pribadi dengan baik-baik bahwa ASN terikat sumpah setia pada Pancasila dan UUD 1945 serta dilarang menyebarkan ujaran kebencian.',
    skor3: 'Mengingatkan secara umum di grup agar seluruh anggota hanya membagikan informasi kedinasan yang menyejukkan.',
    skor2: 'Keluar atau membisukan grup diskusi tersebut agar tidak terpapar konten intoleran yang dibagikan rekan.',
    skor1: 'Mendiamkan perilaku tersebut karena menganggap pandangan politik maupun keyakinan pribadi tidak perlu dikaitkan dengan status ASN.',
    pembahasan: 'Anti-radikalisme menuntut sikap tegas melindungi ideologi Pancasila, pendekatan dialogis yang bijaksana, serta pelaporan berjenjang melalui mekanisme pengawasan resmi.',
  },
  {
    topik: 'Moderasi Beragama & Ruang Publik Negara',
    situasi: 'Dalam perencanaan kegiatan kerohanian di kantor pemerintahan, muncul usulan dari sebagian panitia untuk mengundang penceramah yang dikenal sering menyudutkan kelompok agama lain dan merendahkan konstitusi negara.',
    skor5: 'Mengajukan keberatan argumentatif dalam rapat panitia berbasis prinsip moderasi beragama dan kode etik ASN, serta merekomendasikan narasumber yang moderat, inklusif, dan memperkuat persatuan bangsa.',
    skor4: 'Meminta panitia melakukan penelusuran rekam jejak penceramah terlebih dahulu dan menggantinya dengan figur yang berwawasan kebangsaan.',
    skor3: 'Mengusulkan agar tema ceramah dibatasi secara ketat pada etika kerja umum tanpa menyinggung isu sosial-politik.',
    skor2: 'Memilih tidak hadir dalam kegiatan kerohanian tersebut sebagai bentuk ketidaksetujuan diam-diam.',
    skor1: 'Menyetujui undangan tersebut karena menganggap materi ceramah tidak berkaitan langsung dengan pelaksanaan tugas administratif kantor.',
    pembahasan: 'Pencegahan radikalisme dilakukan sejak hulu dengan menjaga ruang kegiatan instansi negara dari narasi intoleran dan anti-Pancasila.',
  },
  {
    topik: 'Menangkal Ujaran Kebencian & Provokasi SARA',
    situasi: 'Beredar isu provokatif di lingkungan masyarakat sekitar kantor yang menuduh kelompok warga pendatang tertentu akan merusak tradisi lokal sehingga memicu rencana aksi pengusiran.',
    skor5: 'Segera berkoordinasi dengan pimpinan wilayah, tokoh masyarakat, dan aparat terkait untuk memverifikasi fakta, memfasilitasi dialog damai lintas kelompok, dan meredam provokasi berbasis bukti.',
    skor4: 'Menyampaikan imbauan menenangkan kepada warga sekitar agar tidak terprovokasi isu yang belum jelas sumbernya.',
    skor3: 'Melaporkan potensi kerawanan sosial tersebut kepada aparat keamanan setempat lalu memantau perkembangan dari kantor.',
    skor2: 'Mengunci pagar kantor lebih awal dan menyarankan pegawai tidak melewati area permukiman tersebut.',
    skor1: 'Membenarkan kekhawatiran warga tersebut di media sosial sebelum memeriksa fakta sebenarnya.',
    pembahasan: 'ASN berperan aktif menjaga kohesi sosial dan mencegah eskalasi konflik berbasis sentimen SARA atau eksklusivisme.',
  },
  {
    topik: 'Kesetiaan pada Pancasila di Era Disrupsi Informasi',
    situasi: 'Seorang anggota keluarga dekat menunjukkan ketertarikan pada kelompok diskusi daring tertutup yang mengajarkan bahwa hukum negara saat ini tidak sah dan warga sebaiknya menolak membayar pajak maupun mengikuti pemilu.',
    skor5: 'Melakukan dialog keluarga secara penuh kasih namun tegas berbasis argumentasi konstitusional, kebangsaan, dan nilai kemanusiaan, serta mengajaknya terlibat dalam kegiatan sosial kemasyarakatan yang inklusif.',
    skor4: 'Memberikan sumber bacaan dan diskusi terpercaya mengenai peran negara dan nilai Pancasila agar ia memperoleh perspektif berimbang.',
    skor3: 'Menasihatinya agar berhati-hati mengikuti forum daring anonim yang tidak jelas penanggung jawabnya.',
    skor2: 'Membatasi pembahasan topik kebangsaan di rumah agar tidak terjadi pertengkaran antaranggota keluarga.',
    skor1: 'Membiarkan keterlibatannya selama ia masih menjalankan aktivitas harian di rumah dengan baik.',
    pembahasan: 'Deradikalisasi dan pencegahan dini di lingkup terdekat memerlukan pendekatan dialogis yang empatik, literasi konstitusi, dan pelibatan sosial positif.',
  },
  {
    topik: 'Penolakan Eksklusivisme Layanan Berbasis Identitas',
    situasi: 'Seorang oknum petugas menyarankan agar pemohon yang mengenakan simbol identitas kelompok tertentu diperlakukan lebih ketat secara tidak resmi dengan dalih kewaspadaan keamanan.',
    skor5: 'Menolak tegas praktik profiling diskriminatif tersebut, memastikan seluruh warga dilayani secara objektif sesuai SOP hukum yang berlaku, dan mengingatkan rekan bahwa keamanan negara dijalankan berdasarkan bukti hukum, bukan prasangka identitas.',
    skor4: 'Tetap memproses seluruh permohonan warga sesuai standar verifikasi dokumen yang sama tanpa pembedaan perlakuan.',
    skor3: 'Mengalihkan pemeriksaan berkas warga tersebut kepada diri sendiri agar terhindar dari perlakuan tidak adil.',
    skor2: 'Mengabaikan saran oknum petugas tersebut tanpa menyampaikan koreksi prinsipil kepadanya.',
    skor1: 'Mengikuti saran pemeriksaan tambahan tidak tertulis tersebut agar merasa lebih aman secara subjektif.',
    pembahasan: 'Melawan radikalisme berarti menjaga prinsip negara hukum dan non-diskriminasi—tidak membalas prasangka dengan tindakan diskriminatif terhadap warga negara yang sah.',
  },
];

function expandTkpCategory(
  subMateri: SubMateriTKP,
  prefix: string,
  seeds: TkpScenarioSeed[],
  rng: () => number
): SoalCPNS[] {
  const contexts = [
    'Di sebuah instansi pelayanan publik tingkat daerah,',
    'Dalam pelaksanaan tugas harian pada kementerian teknis,',
    'Pada unit pelaksana teknis (UPT) pelayanan masyarakat,',
    'Ketika Anda bertugas di kantor pemerintahan kabupaten/kota,',
    'Dalam situasi koordinasi tim kerja birokrasi modern,',
    'Pada masa transisi penyempurnaan tata kelola layanan,',
    'Sebagai seorang ASN yang menjunjung nilai BerAKHLAK,',
    'Saat menghadapi dinamika lapangan pada instansi pemerintah,',
    'Dalam forum kerja operasional unit layanan terpadu,',
    'Ketika menjalankan mandat tugas di wilayah kerja Anda,',
    'Pada kondisi beban layanan publik yang sedang meningkat,',
    'Dalam penguatan budaya kerja aparatur sipil negara,',
    'Pada evaluasi kinerja operasional triwulan berjalan,',
    'Di tengah perubahan tuntutan masyarakat terhadap birokrasi,',
    'Dalam pelaksanaan pelayanan berbasis standar mutu nasional,',
    'Ketika mendampingi pelaksanaan program strategis instansi,',
    'Saat terjadi tantangan koordinasi di unit pelayanan publik,',
    'Dalam interaksi kerja sehari-hari bersama tim dan masyarakat,',
    'Pada situasi krisis operasional yang menuntut ketepatan sikap,',
    'Sebagai representasi aparatur negara di hadapan publik,',
    'Dalam upaya menjaga kualitas layanan dan keharmonisan kerja,',
    'Pada momentum penguatan reformasi birokrasi instansi,',
    'Saat dihadapkan pada dilema prioritas dan etika layanan,',
    'Dalam praktik tata kelola pemerintahan yang responsif,',
  ];

  const list: SoalCPNS[] = [];
  for (let i = 0; i < 120; i++) {
    const seed = seeds[i % seeds.length];
    const ctxIdx = Math.floor(i / seeds.length);
    const id = `${prefix}-${String(i + 1).padStart(3, '0')}`;
    const prefixText = ctxIdx === 0 ? '' : `${contexts[ctxIdx % contexts.length]} [Studi Kasus #${i + 1}] `;

    list.push(
      buildSoalTkp({
        id,
        subMateri,
        topik: seed.topik,
        pertanyaan: `${prefixText}${seed.situasi} Sikap dan tindakan yang paling tepat Anda lakukan adalah ....`,
        opsiSkor: [
          { teks: seed.skor5, skor: 5 },
          { teks: seed.skor4, skor: 4 },
          { teks: seed.skor3, skor: 3 },
          { teks: seed.skor2, skor: 2 },
          { teks: seed.skor1, skor: 1 },
        ],
        pembahasan: seed.pembahasan,
        rng,
      })
    );
  }
  return list;
}

export function generateAllTkp(): SoalCPNS[] {
  const rng = createRng(20250303);
  return [
    ...expandTkpCategory('Pelayanan Publik', 'TKP-PEL', PELAYANAN_PUBLIK_SEEDS, rng),
    ...expandTkpCategory('Jejaring Kerja', 'TKP-JEJ', JEJARING_KERJA_SEEDS, rng),
    ...expandTkpCategory('Sosial Budaya', 'TKP-SOS', SOSIAL_BUDAYA_SEEDS, rng),
    ...expandTkpCategory('Teknologi Informasi dan Komunikasi', 'TKP-TIK', TIK_SEEDS, rng),
    ...expandTkpCategory('Profesionalisme', 'TKP-PRO', PROFESIONALISME_SEEDS, rng),
    ...expandTkpCategory('Anti-Radikalisme', 'TKP-RAD', ANTI_RADIKALISME_SEEDS, rng),
  ];
}
